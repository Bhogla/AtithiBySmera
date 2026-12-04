'use client';
import { useEffect, useRef, useState, useMemo } from 'react';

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
  focusY: number;
};

type FrameSequenceOptions = {
  manifest: Manifest;
  chapters: Chapter[];
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  headerHeight?: number;
};

export type CoverTransform = {
  scale: number;
  offsetX: number;
  offsetY: number;
  drawWidth: number;
  drawHeight: number;
};

export function computeCoverTransform(
  srcW: number, srcH: number,
  dstW: number, dstH: number,
  focusY: number,
): CoverTransform {
  const srcAspect = srcW / srcH;
  const dstAspect = dstW / dstH;
  let scale: number, drawWidth: number, drawHeight: number, offsetX: number, offsetY: number;

  if (dstAspect > srcAspect) {
    scale = dstW / srcW;
    drawWidth = dstW;
    drawHeight = srcH * scale;
    offsetX = 0;
    const maxOffset = drawHeight - dstH;
    offsetY = -maxOffset * focusY;
  } else {
    scale = dstH / srcH;
    drawWidth = srcW * scale;
    drawHeight = dstH;
    offsetX = -(drawWidth - dstW) * 0.5;
    offsetY = 0;
  }

  return { scale, offsetX, offsetY, drawWidth, drawHeight };
}

type Segment = { scrollStart: number; scrollEnd: number; frameStart: number; frameEnd: number; isHold: boolean };

function buildPiecewiseCurve(chapters: Chapter[], manifest: Manifest): Segment[] {
  const totalHold = chapters.reduce((s, c) => s + c.holdShare, 0);
  const chapterFrames = manifest.chapters;
  const segments: Segment[] = [];
  let scrollPos = 0;

  for (let i = 0; i < chapterFrames.length; i++) {
    const ch = chapters[i];
    const mch = chapterFrames[i];
    const nextMch = chapterFrames[i + 1];

    segments.push({
      scrollStart: scrollPos,
      scrollEnd: scrollPos + ch.holdShare,
      frameStart: mch.frame - 1,
      frameEnd: mch.frame - 1,
      isHold: true,
    });
    scrollPos += ch.holdShare;

    if (nextMch) {
      const transFrameCount = nextMch.frame - mch.frame;
      const transitionShare = 1 - totalHold;
      const totalTransNorm = chapters.slice(0, -1).reduce((s, _, j) => {
        const a = chapterFrames[j];
        const b = chapterFrames[j + 1];
        return s + (b ? (b.frame - a.frame) / (manifest.frameCount - 1) : 0);
      }, 0) || 1;
      const transShare = ((transFrameCount / (manifest.frameCount - 1)) * transitionShare) / totalTransNorm;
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

  if (scrollPos > 0) {
    const scale = 1 / scrollPos;
    for (const seg of segments) {
      seg.scrollStart *= scale;
      seg.scrollEnd *= scale;
    }
  }

  return segments;
}

function scrollToFrame(progress: number, segments: Segment[], frameCount: number) {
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

function getActiveChapter(progress: number, segments: Segment[], chapterCount: number) {
  const p = Math.max(0, Math.min(1, progress));
  let holdIdx = 0;
  for (const seg of segments) {
    if (seg.isHold) {
      if (p >= seg.scrollStart && p <= seg.scrollEnd) return holdIdx;
      holdIdx++;
    }
  }
  let hIdx = 0;
  for (const seg of segments) {
    if (seg.isHold) hIdx++;
    else if (p >= seg.scrollStart && p <= seg.scrollEnd) return hIdx - 1;
  }
  return chapterCount - 1;
}

export function useFrameSequence({ manifest, chapters, wrapperRef, canvasRef, headerHeight = 76 }: FrameSequenceOptions) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [coverTransform, setCoverTransform] = useState<CoverTransform>({
    scale: 1, offsetX: 0, offsetY: 0, drawWidth: 0, drawHeight: 0,
  });

  // Stable refs for hot-path values
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const rafRef = useRef<number>(0);
  const currentFrameRef = useRef(0);
  const interpolatedFrameRef = useRef(0);
  const activeChapterRef = useRef(0);
  const progressRef = useRef(0);
  const isMobileRef = useRef(false);
  const coverRef = useRef<CoverTransform>({ scale: 1, offsetX: 0, offsetY: 0, drawWidth: 0, drawHeight: 0 });

  // Memoize segments so they don't change on every render
  const segments = useMemo(() => buildPiecewiseCurve(chapters, manifest), [chapters, manifest]);
  const chaptersRef = useRef(chapters);
  chaptersRef.current = chapters;

  const getFramePath = (index: number, mobile: boolean) => {
    const num = String(index + 1).padStart(4, '0');
    return `/room-build/${mobile ? 'mobile' : 'desktop'}/frame_${num}.webp`;
  };

  const drawFrame = (frameIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let drawImg = framesRef.current[frameIdx];
    if (!drawImg || !drawImg.complete || !drawImg.naturalWidth) {
      let nearest = frameIdx;
      for (let d = 1; d < manifest.frameCount; d++) {
        if (frameIdx - d >= 0 && loadedRef.current[frameIdx - d]) { nearest = frameIdx - d; break; }
        if (frameIdx + d < manifest.frameCount && loadedRef.current[frameIdx + d]) { nearest = frameIdx + d; break; }
      }
      drawImg = framesRef.current[nearest];
      if (!drawImg || !drawImg.complete || !drawImg.naturalWidth) return;
    }

    if (canvas.width <= 0 || canvas.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dstW = canvas.width / dpr;
    const dstH = canvas.height / dpr;
    const srcW = drawImg.naturalWidth;
    const srcH = drawImg.naturalHeight;

    const chapIdx = activeChapterRef.current;
    const focusY = chaptersRef.current[chapIdx]?.focusY ?? 0.5;
    const transform = computeCoverTransform(srcW, srcH, dstW, dstH, focusY);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(drawImg, transform.offsetX * dpr, transform.offsetY * dpr, transform.drawWidth * dpr, transform.drawHeight * dpr);

    coverRef.current = transform;
  };

  // Preload frames
  useEffect(() => {
    const mobile = isMobileRef.current;
    const count = manifest.frameCount;
    framesRef.current = new Array(count).fill(null);
    loadedRef.current = new Array(count).fill(false);

    const loadFrame = (idx: number): Promise<void> => {
      return new Promise((resolve) => {
        const img = new window.Image();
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

    const firstBatch = Math.min(24, count);
    const promises: Promise<void>[] = [];
    for (let i = 0; i < firstBatch; i++) {
      promises.push(loadFrame(i));
    }

    Promise.all(promises).then(async () => {
      const chapterFrames = manifest.chapters.map(c => c.frame - 1);
      for (const f of chapterFrames) {
        if (f >= firstBatch && !loadedRef.current[f]) {
          await loadFrame(f);
        }
      }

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest]);

  // Scroll + animation loop — single rAF, no setState in hot path
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let lastChapter = -1;

    const tick = () => {
      const rect = wrapper.getBoundingClientRect();
      const wrapperH = wrapper.offsetHeight;
      const viewH = window.innerHeight - headerHeight;
      const scrollRange = wrapperH - viewH;

      if (scrollRange > 0) {
        const scrolled = -rect.top + headerHeight;
        const rawProgress = Math.max(0, Math.min(1, scrolled / scrollRange));
        progressRef.current = rawProgress;

        const targetFrame = scrollToFrame(rawProgress, segments, manifest.frameCount);
        const activeIdx = getActiveChapter(rawProgress, segments, chapters.length);
        activeChapterRef.current = activeIdx;

        const diff = targetFrame - interpolatedFrameRef.current;
        interpolatedFrameRef.current += diff * 0.3;
        const frameIdx = Math.round(interpolatedFrameRef.current);

        if (frameIdx !== currentFrameRef.current) {
          currentFrameRef.current = frameIdx;
          drawFrame(Math.max(0, Math.min(manifest.frameCount - 1, frameIdx)));
        }

        // Sync to React state only when chapter changes
        if (activeIdx !== lastChapter) {
          lastChapter = activeIdx;
          setActiveChapter(activeIdx);
          setProgress(rawProgress);
          setCoverTransform(coverRef.current);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments, manifest, headerHeight]);

  // Resize handler — stable, no state deps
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
      isMobileRef.current = mobile;
      setIsMobile(mobile);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      const targetFrame = scrollToFrame(progressRef.current, segments, manifest.frameCount);
      currentFrameRef.current = targetFrame;
      interpolatedFrameRef.current = targetFrame;
      drawFrame(Math.max(0, Math.min(manifest.frameCount - 1, targetFrame)));
      setCoverTransform(coverRef.current);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments, manifest]);

  return { activeChapter, progress, isMobile, coverTransform };
}
