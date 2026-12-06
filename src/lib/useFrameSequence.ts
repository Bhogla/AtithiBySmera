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

function focusAt(progress: number, segments: Segment[], chapters: Chapter[]) {
  const p = Math.max(0, Math.min(1, progress));
  let holdIdx = -1;
  for (const seg of segments) {
    if (seg.isHold) holdIdx++;
    if (p >= seg.scrollStart && p <= seg.scrollEnd) {
      const from = chapters[holdIdx]?.focusY ?? 0.5;
      if (seg.isHold) return from;
      const to = chapters[holdIdx + 1]?.focusY ?? from;
      const t = (p - seg.scrollStart) / (seg.scrollEnd - seg.scrollStart || 1);
      const e = t * t * (3 - 2 * t);
      return from + (to - from) * e;
    }
  }
  return chapters[chapters.length - 1]?.focusY ?? 0.5;
}

function textChapterAt(progress: number, segments: Segment[], margin = 0.12) {
  const p = Math.max(0, Math.min(1, progress));
  let holdIdx = -1;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!seg.isHold) continue;
    holdIdx++;
    const prev = segments[i - 1];
    const next = segments[i + 1];
    const start = seg.scrollStart - (prev ? (prev.scrollEnd - prev.scrollStart) * margin : 0);
    const end = seg.scrollEnd + (next ? (next.scrollEnd - next.scrollStart) * margin : 0);
    if (p >= start && p <= end) return holdIdx;
  }
  return -1;
}

const MAX_DPR = 1.5;

// How many decoded bitmaps to keep resident around the current frame before evicting
// the rest (closed + nulled). Desktop frames are ~8MB decoded (1920x1080 RGBA), mobile
// frames ~2.6MB (720x900 RGBA) -- holding all ~490 decoded bitmaps at once would be
// several GB, so we only ever keep a window around playback position.
const CACHE_WINDOW_DESKTOP = 140;
const CACHE_WINDOW_MOBILE = 80;

export function useFrameSequence({ manifest, chapters, wrapperRef, canvasRef, headerHeight = 80 }: FrameSequenceOptions) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [frameSet, setFrameSet] = useState<'desktop' | 'mobile' | null>(null);
  const [textChapter, setTextChapter] = useState(0);
  const [coverTransform, setCoverTransform] = useState<CoverTransform>({
    scale: 1, offsetX: 0, offsetY: 0, drawWidth: 0, drawHeight: 0,
  });

  const framesRef = useRef<(ImageBitmap | null)[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  // In-flight decode promises, keyed by frame index, so we never double-decode the same frame.
  const pendingRef = useRef<Map<number, Promise<void>>>(new Map());
  const rafRef = useRef<number>(0);
  const currentFrameRef = useRef(0);
  const interpolatedFrameRef = useRef(0);
  const activeChapterRef = useRef(0);
  const progressRef = useRef(0);
  const isMobileRef = useRef(false);
  const focusRef = useRef(chapters[0]?.focusY ?? 0.5);
  const coverRef = useRef<CoverTransform>({ scale: 1, offsetX: 0, offsetY: 0, drawWidth: 0, drawHeight: 0 });
  // Cached canvas context -- obtained once on resize, never in the hot path
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  // Cached canvas physical dimensions
  const canvasDimsRef = useRef({ w: 0, h: 0, dpr: 1 });
  // Precomputed draw rectangle (updated on resize and when focusY changes)
  const drawRectRef = useRef({ dx: 0, dy: 0, dw: 0, dh: 0 });

  const segments = useMemo(() => buildPiecewiseCurve(chapters, manifest), [chapters, manifest]);
  const chaptersRef = useRef(chapters);
  chaptersRef.current = chapters;

  const getFramePath = (index: number, mobile: boolean) => {
    const num = String(index + 1).padStart(4, '0');
    return `/room-build/${mobile ? 'mobile' : 'desktop'}/frame_${num}.webp`;
  };

  const updateDrawRect = (focusY: number) => {
    const { w, h, dpr } = canvasDimsRef.current;
    if (w <= 0 || h <= 0) return;
    const dstW = w / dpr;
    const dstH = h / dpr;
    const mobile = isMobileRef.current;
    const srcW = mobile ? manifest.mobile.width : manifest.desktop.width;
    const srcH = mobile ? manifest.mobile.height : manifest.desktop.height;
    const transform = computeCoverTransform(srcW, srcH, dstW, dstH, focusY);
    drawRectRef.current = {
      dx: transform.offsetX * dpr,
      dy: transform.offsetY * dpr,
      dw: transform.drawWidth * dpr,
      dh: transform.drawHeight * dpr,
    };
    coverRef.current = transform;
  };

  const drawFrame = (frameIdx: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { w, h } = canvasDimsRef.current;
    if (w <= 0 || h <= 0) return;

    let drawImg = framesRef.current[frameIdx];
    if (!drawImg) {
      // Not resident in memory right now -- kick off a decode for it and fall back to the
      // nearest bitmap we do have, so the canvas is never blank while scrubbing fast.
      decodeFrame(frameIdx, isMobileRef.current);
      let nearest = -1;
      for (let d = 1; d < manifest.frameCount; d++) {
        if (frameIdx - d >= 0 && framesRef.current[frameIdx - d]) { nearest = frameIdx - d; break; }
        if (frameIdx + d < manifest.frameCount && framesRef.current[frameIdx + d]) { nearest = frameIdx + d; break; }
      }
      if (nearest === -1) return;
      drawImg = framesRef.current[nearest];
      if (!drawImg) return;
    }

    const { dx, dy, dw, dh } = drawRectRef.current;
    ctx.drawImage(drawImg, dx, dy, dw, dh);
  };

  // Decode a single frame (fetch -> createImageBitmap) and store it, resolving once resident.
  // Safe to call repeatedly: in-flight decodes for the same frame are shared.
  const decodeFrame = (idx: number, mobile: boolean): Promise<void> => {
    if (loadedRef.current[idx]) return Promise.resolve();
    const pending = pendingRef.current.get(idx);
    if (pending) return pending;

    const p = fetch(getFramePath(idx, mobile))
      .then((res) => res.blob())
      .then((blob) => createImageBitmap(blob))
      .then((bitmap) => {
        framesRef.current[idx] = bitmap;
        loadedRef.current[idx] = true;
        if (idx === currentFrameRef.current) drawFrame(idx);
      })
      .catch(() => {})
      .finally(() => {
        pendingRef.current.delete(idx);
      });

    pendingRef.current.set(idx, p);
    return p;
  };

  // Close and release bitmaps far from the current frame so we never hold more than a
  // bounded window of decoded images in memory at once.
  const evictFarFrames = (centerIdx: number, mobile: boolean) => {
    const half = (mobile ? CACHE_WINDOW_MOBILE : CACHE_WINDOW_DESKTOP) / 2;
    const frames = framesRef.current;
    for (let i = 0; i < frames.length; i++) {
      if (!frames[i]) continue;
      if (Math.abs(i - centerIdx) > half) {
        frames[i]?.close();
        frames[i] = null;
        loadedRef.current[i] = false;
      }
    }
  };

  // Load frames with createImageBitmap: poster is already on screen, so here we load the
  // first 15% of frames immediately, then chapter keyframes, then the rest progressively
  // in scroll order during idle time. evictFarFrames (run from the RAF loop) keeps the
  // resident set bounded regardless of how much we've fetched.
  useEffect(() => {
    if (!frameSet) return;
    const mobile = frameSet === 'mobile';
    let cancelled = false;
    const count = manifest.frameCount;
    framesRef.current = new Array(count).fill(null);
    loadedRef.current = new Array(count).fill(false);
    pendingRef.current.clear();

    const load = (idx: number) => cancelled ? Promise.resolve() : decodeFrame(idx, mobile);

    const runBatched = async (indices: number[], batchSize: number, idleBetween: boolean) => {
      let i = 0;
      const step = async () => {
        if (cancelled) return;
        const batch = indices.slice(i, i + batchSize);
        i += batchSize;
        await Promise.all(batch.map(load));
        if (cancelled || i >= indices.length) return;
        if (idleBetween && 'requestIdleCallback' in window) {
          (window as any).requestIdleCallback(step, { timeout: 200 });
        } else if (idleBetween) {
          setTimeout(step, 16);
        } else {
          await step();
        }
      };
      await step();
    };

    (async () => {
      // Phase 1: first 15% of frames, immediately.
      const immediateCount = Math.max(1, Math.round(count * 0.15));
      const phase1 = Array.from({ length: immediateCount }, (_, i) => i);
      await runBatched(phase1, 12, false);
      if (cancelled) return;

      // Phase 2: chapter keyframes (so jumping via progress dots is instant).
      const chapterFrames = manifest.chapters.map((c) => c.frame - 1).filter((f) => f >= immediateCount);
      await runBatched(chapterFrames, 6, false);
      if (cancelled) return;

      // Phase 3: everything else, in scroll (ascending) order, during idle time.
      const remaining: number[] = [];
      for (let i = immediateCount; i < count; i++) {
        if (!loadedRef.current[i]) remaining.push(i);
      }
      await runBatched(remaining, 8, true);
    })();

    return () => {
      cancelled = true;
      // Release every resident bitmap (e.g. switching between mobile/desktop frame sets).
      for (const bmp of framesRef.current) bmp?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest, frameSet]);

  // Single RAF render loop
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let lastChapter = -1;
    let lastTextChapter: number | null = null;
    let lastFocus = focusRef.current;
    let lastEvictFrame = -1;
    const EVICT_STRIDE = 20; // re-run eviction every ~20 frames of movement, not every tick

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

        const focus = focusAt(rawProgress, segments, chaptersRef.current);
        const focusChanged = Math.abs(focus - lastFocus) > 0.001;
        if (focusChanged) {
          lastFocus = focus;
          focusRef.current = focus;
          updateDrawRect(focus);
        }

        const textIdx = textChapterAt(rawProgress, segments);
        if (textIdx !== lastTextChapter) {
          lastTextChapter = textIdx;
          setTextChapter(textIdx);
        }

        if (frameIdx !== currentFrameRef.current || focusChanged) {
          currentFrameRef.current = frameIdx;
          drawFrame(Math.max(0, Math.min(manifest.frameCount - 1, frameIdx)));
        }

        if (Math.abs(frameIdx - lastEvictFrame) >= EVICT_STRIDE) {
          lastEvictFrame = frameIdx;
          evictFarFrames(frameIdx, isMobileRef.current);
        }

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

  // Resize handler -- sizes canvas, caches context, precomputes draw rect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let resizeTimer: ReturnType<typeof setTimeout>;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (!container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const w = container.clientWidth;
      const h = container.clientHeight;
      const mobile = window.innerWidth < 768;
      isMobileRef.current = mobile;
      setIsMobile(mobile);
      setFrameSet(mobile ? 'mobile' : 'desktop');

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      // Cache the context (re-acquire after resize since canvas dimensions changed)
      ctxRef.current = canvas.getContext('2d', { desynchronized: true });
      if (ctxRef.current) {
        ctxRef.current.imageSmoothingEnabled = true;
        ctxRef.current.imageSmoothingQuality = 'medium';
      }

      canvasDimsRef.current = { w: canvas.width, h: canvas.height, dpr };

      focusRef.current = focusAt(progressRef.current, segments, chaptersRef.current);
      updateDrawRect(focusRef.current);

      const targetFrame = scrollToFrame(progressRef.current, segments, manifest.frameCount);
      currentFrameRef.current = targetFrame;
      interpolatedFrameRef.current = targetFrame;
      drawFrame(Math.max(0, Math.min(manifest.frameCount - 1, targetFrame)));
      setCoverTransform(coverRef.current);
    };

    resizeCanvas();

    const debouncedResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 100);
    };

    window.addEventListener('resize', debouncedResize);
    return () => {
      window.removeEventListener('resize', debouncedResize);
      clearTimeout(resizeTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments, manifest]);

  return { activeChapter, progress, isMobile, coverTransform, textChapter };
}
