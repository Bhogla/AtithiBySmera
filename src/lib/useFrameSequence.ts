'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

type Manifest = {
  fps: number;
  frameCount: number;
  desktop: { width: number; height: number };
  mobile: { width: number; height: number; crop: { x: number; width: number; sourceWidth: number } };
  chapters: { id: string; label: string; time: number; frame: number }[];
};

type Chapter = {
  id: string;
  holdShare: number;
};

type FrameSequenceOptions = {
  manifest: Manifest;
  chapters: Chapter[];
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  headerHeight?: number;
};

function buildPiecewiseCurve(chapters: Chapter[], manifest: Manifest) {
  const totalHold = chapters.reduce((s, c) => s + c.holdShare, 0);
  const transitionShare = 1 - totalHold;
  const chapterFrames = manifest.chapters;

  const segments: { scrollStart: number; scrollEnd: number; frameStart: number; frameEnd: number; isHold: boolean }[] = [];
  let scrollPos = 0;

  for (let i = 0; i < chapterFrames.length; i++) {
    const ch = chapters[i];
    const mch = chapterFrames[i];
    const nextMch = chapterFrames[i + 1];

    const holdFrameStart = mch.frame - 1;
    const holdFrameEnd = mch.frame - 1;

    segments.push({
      scrollStart: scrollPos,
      scrollEnd: scrollPos + ch.holdShare,
      frameStart: holdFrameStart,
      frameEnd: holdFrameEnd,
      isHold: true,
    });
    scrollPos += ch.holdShare;

    if (nextMch) {
      const transFrameCount = nextMch.frame - mch.frame;
      const transShare = (transFrameCount / (manifest.frameCount - 1)) * transitionShare /
        (chapters.slice(0, -1).reduce((s, _, j) => {
          const a = chapterFrames[j];
          const b = chapterFrames[j + 1];
          return s + (b ? (b.frame - a.frame) / (manifest.frameCount - 1) : 0);
        }, 0) || 1);
      const clampedShare = Math.max(0.01, Math.min(transShare, transitionShare));

      segments.push({
        scrollStart: scrollPos,
        scrollEnd: scrollPos + clampedShare,
        frameStart: mch.frame - 1,
        frameEnd: nextMch.frame - 1,
        isHold: false,
      });
      scrollPos += clampedShare;
    }
  }

  // Normalize to 0..1
  if (scrollPos > 0) {
    const scale = 1 / scrollPos;
    for (const seg of segments) {
      seg.scrollStart *= scale;
      seg.scrollEnd *= scale;
    }
  }

  return segments;
}

function scrollToFrame(progress: number, segments: ReturnType<typeof buildPiecewiseCurve>, frameCount: number) {
  const p = Math.max(0, Math.min(1, progress));
  for (const seg of segments) {
    if (p >= seg.scrollStart && p <= seg.scrollEnd) {
      if (seg.isHold) return seg.frameStart;
      const t = (p - seg.scrollStart) / (seg.scrollEnd - seg.scrollStart || 1);
      return Math.round(seg.frameStart + t * (seg.frameEnd - seg.frameStart));
    }
  }
  return frameCount - 1;
}

function getActiveChapter(progress: number, segments: ReturnType<typeof buildPiecewiseCurve>, chapters: Chapter[]) {
  const p = Math.max(0, Math.min(1, progress));
  let holdIdx = 0;
  for (const seg of segments) {
    if (seg.isHold) {
      if (p >= seg.scrollStart && p <= seg.scrollEnd) return holdIdx;
      holdIdx++;
    }
  }
  // In a transition, return the chapter we're leaving
  let hIdx = 0;
  for (const seg of segments) {
    if (seg.isHold) hIdx++;
    else if (p >= seg.scrollStart && p <= seg.scrollEnd) return hIdx - 1;
  }
  return chapters.length - 1;
}

export function useFrameSequence({ manifest, chapters, wrapperRef, canvasRef, headerHeight = 76 }: FrameSequenceOptions) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const rafRef = useRef<number>(0);
  const currentFrameRef = useRef(0);
  const interpolatedFrameRef = useRef(0);
  const segmentsRef = useRef(buildPiecewiseCurve(chapters, manifest));

  const getFramePath = useCallback((index: number, mobile: boolean) => {
    const num = String(index + 1).padStart(4, '0');
    return `/room-build/${mobile ? 'mobile' : 'desktop'}/frame_${num}.webp`;
  }, []);

  const drawFrame = useCallback((frameIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = framesRef.current[frameIdx];
    if (!img || !img.complete || !img.naturalWidth) {
      // Find nearest loaded frame
      let nearest = frameIdx;
      for (let d = 1; d < manifest.frameCount; d++) {
        if (frameIdx - d >= 0 && loadedRef.current[frameIdx - d]) { nearest = frameIdx - d; break; }
        if (frameIdx + d < manifest.frameCount && loadedRef.current[frameIdx + d]) { nearest = frameIdx + d; break; }
      }
      const fallback = framesRef.current[nearest];
      if (fallback && fallback.complete && fallback.naturalWidth && canvas.width > 0 && canvas.height > 0) {
        ctx.drawImage(fallback, 0, 0, canvas.width, canvas.height);
      }
      return;
    }

    if (canvas.width > 0 && canvas.height > 0) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
  }, [canvasRef, manifest.frameCount]);

  // Preload frames
  useEffect(() => {
    const mobile = isMobile;
    const count = manifest.frameCount;
    framesRef.current = new Array(count).fill(null);
    loadedRef.current = new Array(count).fill(false);

    const loadFrame = (idx: number): Promise<void> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          framesRef.current[idx] = img;
          loadedRef.current[idx] = true;
          if (idx === currentFrameRef.current) drawFrame(idx);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = getFramePath(idx, mobile);
      });
    };

    // Load first 24 frames immediately
    const firstBatch = Math.min(24, count);
    const promises: Promise<void>[] = [];
    for (let i = 0; i < firstBatch; i++) {
      promises.push(loadFrame(i));
    }

    // Then load chapter key frames
    Promise.all(promises).then(async () => {
      const chapterFrames = manifest.chapters.map(c => c.frame - 1);
      for (const f of chapterFrames) {
        if (f >= firstBatch && !loadedRef.current[f]) {
          await loadFrame(f);
        }
      }

      // Then load the rest in order using requestIdleCallback
      const remaining: number[] = [];
      for (let i = 0; i < count; i++) {
        if (!loadedRef.current[i]) remaining.push(i);
      }

      let rIdx = 0;
      const loadBatch = () => {
        const batchEnd = Math.min(rIdx + 8, remaining.length);
        const batch = [];
        for (; rIdx < batchEnd; rIdx++) {
          batch.push(loadFrame(remaining[rIdx]));
        }
        if (rIdx < remaining.length) {
          Promise.all(batch).then(() => {
            if ('requestIdleCallback' in window) {
              (window as any).requestIdleCallback(loadBatch, { timeout: 200 });
            } else {
              setTimeout(loadBatch, 16);
            }
          });
        }
      };
      loadBatch();
    });
  }, [isMobile, manifest, drawFrame, getFramePath]);

  // Scroll handler
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const segments = segmentsRef.current;

    const onScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const wrapperH = wrapper.offsetHeight;
      const viewH = window.innerHeight - headerHeight;
      const scrollRange = wrapperH - viewH;
      if (scrollRange <= 0) return;

      const scrolled = -rect.top + headerHeight;
      const rawProgress = Math.max(0, Math.min(1, scrolled / scrollRange));

      setProgress(rawProgress);
      const targetFrame = scrollToFrame(rawProgress, segments, manifest.frameCount);
      const activeIdx = getActiveChapter(rawProgress, segments, chapters);
      setActiveChapter(activeIdx);

      // Smooth interpolation
      const diff = targetFrame - interpolatedFrameRef.current;
      interpolatedFrameRef.current += diff * 0.3;
      const frameIdx = Math.round(interpolatedFrameRef.current);

      if (frameIdx !== currentFrameRef.current) {
        currentFrameRef.current = frameIdx;
        drawFrame(Math.max(0, Math.min(manifest.frameCount - 1, frameIdx)));
      }
    };

    const tick = () => {
      onScroll();
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [wrapperRef, canvasRef, manifest, chapters, headerHeight, drawFrame]);

  // Resize handler
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (!container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = container.clientWidth;
      const h = container.clientHeight;
      const mobile = w / h < 1.2;
      setIsMobile(mobile);

      const dim = mobile ? manifest.mobile : manifest.desktop;
      canvas.width = dim.width * dpr;
      canvas.height = dim.height * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      const ctx = canvas.getContext('2d');
      if (ctx) ctx.scale(dpr, dpr);

      // Rescale frame index
      const targetFrame = scrollToFrame(progress, segmentsRef.current, manifest.frameCount);
      currentFrameRef.current = targetFrame;
      interpolatedFrameRef.current = targetFrame;
      drawFrame(Math.max(0, Math.min(manifest.frameCount - 1, targetFrame)));
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [canvasRef, manifest, progress, drawFrame]);

  return { activeChapter, progress, isMobile };
}
