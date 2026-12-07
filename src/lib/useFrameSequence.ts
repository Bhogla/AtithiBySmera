'use client';
import { useEffect, useRef, useState, useMemo } from 'react';
import { lenisRef, subscribeLenisTick } from '@/lib/lenisSingleton';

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

export type Segment = { scrollStart: number; scrollEnd: number; frameStart: number; frameEnd: number; isHold: boolean };

// During a chapter "hold" the film keeps creeping forward a few frames instead of freezing,
// so there is never a dead scroll zone where the wheel moves but the picture doesn't.
const HOLD_DRIFT_FRAMES_PER_SHARE = 330; // ~55% of the normal frames-per-scroll rate

export function buildHeroSegments(chapters: Chapter[], manifest: Manifest): Segment[] {
  const totalHold = chapters.reduce((s, c) => s + c.holdShare, 0);
  const chapterFrames = manifest.chapters;
  const segments: Segment[] = [];
  let scrollPos = 0;

  for (let i = 0; i < chapterFrames.length; i++) {
    const ch = chapters[i];
    const mch = chapterFrames[i];
    const nextMch = chapterFrames[i + 1];

    const kf = mch.frame - 1;
    const room = nextMch ? nextMch.frame - 1 - kf - 1 : manifest.frameCount - 1 - kf;
    const drift = Math.max(0, Math.min(Math.round(ch.holdShare * HOLD_DRIFT_FRAMES_PER_SHARE), room));

    segments.push({
      scrollStart: scrollPos,
      scrollEnd: scrollPos + ch.holdShare,
      frameStart: kf,
      frameEnd: kf + drift,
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
        frameStart: kf + drift,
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

function smoothstep(x: number) {
  return x * x * (3 - 2 * x);
}

function scrollToFramePos(progress: number, segments: Segment[], frameCount: number) {
  const p = Math.max(0, Math.min(1, progress));
  for (const seg of segments) {
    if (p >= seg.scrollStart && p <= seg.scrollEnd) {
      // Linear everywhere: Lenis already eases the scroll value, extra easing here made
      // the picture slow to a crawl at every chapter edge ("needs another scroll").
      const span = seg.scrollEnd - seg.scrollStart || 1;
      const t = (p - seg.scrollStart) / span;
      return seg.frameStart + t * (seg.frameEnd - seg.frameStart);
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
      const e = smoothstep(t);
      return from + (to - from) * e;
    }
  }
  return chapters[chapters.length - 1]?.focusY ?? 0.5;
}

function textChapterAt(progress: number, segments: Segment[], margin = 0.25) {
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

const MAX_DPR_DESKTOP = 1.25;
const MAX_DPR_MOBILE = 1;
const CANVAS_MAX_WIDTH = 1280;

const WINDOW_DESKTOP = { ahead: 60, behind: 30 };
const WINDOW_MOBILE = { ahead: 35, behind: 15 };
const WINDOW_SLACK = 10;

const MAX_DECODE_CONCURRENT = 6;
const MAX_WARM_CONCURRENT = 3;
const FIRST_SCREEN_FRAMES = 6;
const CROSSFADE_THRESHOLD = 0.02;

type HeroStats = {
  drawn: number;
  fallbackDraws: number;
  missedFrames: number;
  queueLength: number;
  residentBitmaps: number;
  loadedFiles: number;
};

declare global {
  interface Window {
    __heroStats?: HeroStats;
  }
}

export function useFrameSequence({ manifest, chapters, wrapperRef, canvasRef, headerHeight = 80 }: FrameSequenceOptions) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [frameSet, setFrameSet] = useState<'desktop' | 'mobile' | null>(null);
  const [textChapter, setTextChapter] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);
  const [frameFailed, setFrameFailed] = useState(false);
  const [coverTransform, setCoverTransform] = useState<CoverTransform>({
    scale: 1, offsetX: 0, offsetY: 0, drawWidth: 0, drawHeight: 0,
  });

  const bitmapsRef = useRef<(ImageBitmap | null)[]>([]);
  const fetchedRef = useRef<boolean[]>([]);
  const decodedRef = useRef<boolean[]>([]);
  const queuedSetRef = useRef<Set<number>>(new Set());
  const queueOrderRef = useRef<number[]>([]);
  const decodingCountRef = useRef(0);
  const abortersRef = useRef<Map<number, AbortController>>(new Map());
  const decodeTargetSizeRef = useRef({ w: 0, h: 0 });
  const firstScreenReadyRef = useRef(false);
  const statsRef = useRef<HeroStats>({ drawn: 0, fallbackDraws: 0, missedFrames: 0, queueLength: 0, residentBitmaps: 0, loadedFiles: 0 });
  const perfDebugRef = useRef(false);

  const rafRef = useRef<number>(0);
  const currentFrameRef = useRef(0);
  const directionRef = useRef<1 | -1>(1);
  const activeChapterRef = useRef(0);
  const progressRef = useRef(0);
  const isMobileRef = useRef(false);
  const focusRef = useRef(chapters[0]?.focusY ?? 0.5);
  const coverRef = useRef<CoverTransform>({ scale: 1, offsetX: 0, offsetY: 0, drawWidth: 0, drawHeight: 0 });
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const canvasDimsRef = useRef({ w: 0, h: 0, dpr: 1 });
  const drawRectRef = useRef({ dx: 0, dy: 0, dw: 0, dh: 0 });

  // Cached by ResizeObserver — never read offsetHeight/getBoundingClientRect in the rAF loop
  const wrapperTopRef = useRef(0);
  const wrapperHeightRef = useRef(0);

  const segments = useMemo(() => buildHeroSegments(chapters, manifest), [chapters, manifest]);
  const chaptersRef = useRef(chapters);
  chaptersRef.current = chapters;

  useEffect(() => {
    try { perfDebugRef.current = new URLSearchParams(window.location.search).get('debug') === 'perf'; } catch {}
  }, []);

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

  // --- Decode queue ---

  const windowFor = (center: number, dir: 1 | -1, mobile: boolean) => {
    const w = mobile ? WINDOW_MOBILE : WINDOW_DESKTOP;
    return dir >= 0
      ? [center - w.behind, center + w.ahead]
      : [center - w.ahead, center + w.behind];
  };

  const priorityDistance = (idx: number) => {
    const cur = currentFrameRef.current;
    const dir = directionRef.current;
    const delta = idx - cur;
    const alongDirection = dir >= 0 ? delta : -delta;
    return alongDirection >= 0 ? alongDirection : Math.abs(delta) + 1000;
  };

  const dropFromQueue = (idx: number) => {
    queuedSetRef.current.delete(idx);
    const i = queueOrderRef.current.indexOf(idx);
    if (i !== -1) queueOrderRef.current.splice(i, 1);
  };

  const startDecode = (idx: number, mobile: boolean) => {
    decodingCountRef.current++;
    const controller = new AbortController();
    abortersRef.current.set(idx, controller);
    const { w, h } = decodeTargetSizeRef.current;

    fetch(getFramePath(idx, mobile), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          if (idx === 0) {
            console.error(`[hero] First frame failed to load (${res.status}): ${getFramePath(idx, mobile)}`);
            setFrameFailed(true);
          }
          throw new Error(`Frame ${idx}: ${res.status}`);
        }
        return res.blob();
      })
      .then((blob) => {
        fetchedRef.current[idx] = true;
        const opts: ImageBitmapOptions =
          w > 0 && h > 0 ? { resizeWidth: w, resizeHeight: h, resizeQuality: 'medium' } : {};
        return createImageBitmap(blob, opts);
      })
      .then((bitmap) => {
        bitmapsRef.current[idx]?.close();
        bitmapsRef.current[idx] = bitmap;
        decodedRef.current[idx] = true;
        if (!firstScreenReadyRef.current) checkFirstScreenReady();
      })
      .catch(() => {})
      .finally(() => {
        abortersRef.current.delete(idx);
        decodingCountRef.current--;
        processQueue(isMobileRef.current);
      });
  };

  const processQueue = (mobile: boolean) => {
    while (decodingCountRef.current < MAX_DECODE_CONCURRENT && queueOrderRef.current.length > 0) {
      queueOrderRef.current.sort((a, b) => priorityDistance(a) - priorityDistance(b));
      const idx = queueOrderRef.current.shift()!;
      queuedSetRef.current.delete(idx);
      startDecode(idx, mobile);
    }
  };

  const enqueueDecode = (idx: number, mobile: boolean) => {
    if (idx < 0 || idx >= manifest.frameCount) return;
    if (decodedRef.current[idx] || queuedSetRef.current.has(idx) || abortersRef.current.has(idx)) return;
    queuedSetRef.current.add(idx);
    queueOrderRef.current.push(idx);
    queueMicrotask(() => processQueue(mobile));
  };

  const checkFirstScreenReady = () => {
    let count = 0;
    const need = Math.min(FIRST_SCREEN_FRAMES, manifest.frameCount);
    for (let i = 0; i < need; i++) {
      if (decodedRef.current[i]) count++;
    }
    if (count >= need) {
      firstScreenReadyRef.current = true;
      setCanvasReady(true);
    }
  };

  const reconcileWindow = (mobile: boolean) => {
    const [lo, hi] = windowFor(currentFrameRef.current, directionRef.current, mobile);
    const loSlack = lo - WINDOW_SLACK;
    const hiSlack = hi + WINDOW_SLACK;

    for (let i = Math.max(0, lo); i <= Math.min(manifest.frameCount - 1, hi); i++) {
      enqueueDecode(i, mobile);
    }

    for (let i = queueOrderRef.current.length - 1; i >= 0; i--) {
      const idx = queueOrderRef.current[i];
      if (idx < loSlack || idx > hiSlack) dropFromQueue(idx);
    }

    abortersRef.current.forEach((controller, idx) => {
      if (idx < loSlack || idx > hiSlack) controller.abort();
    });

    for (let i = 0; i < bitmapsRef.current.length; i++) {
      if (!bitmapsRef.current[i]) continue;
      if (i < loSlack || i > hiSlack) queueEviction(i);
    }
  };

  const MAX_EVICT_PER_TICK = 4;
  const evictionQueueRef = useRef<number[]>([]);
  const evictionSetRef = useRef<Set<number>>(new Set());

  const queueEviction = (idx: number) => {
    if (evictionSetRef.current.has(idx)) return;
    evictionSetRef.current.add(idx);
    evictionQueueRef.current.push(idx);
  };

  const processEvictions = (mobile: boolean) => {
    const [lo, hi] = windowFor(currentFrameRef.current, directionRef.current, mobile);
    const loSlack = lo - WINDOW_SLACK;
    const hiSlack = hi + WINDOW_SLACK;
    let n = 0;
    while (n < MAX_EVICT_PER_TICK && evictionQueueRef.current.length > 0) {
      const idx = evictionQueueRef.current.shift()!;
      evictionSetRef.current.delete(idx);
      if (idx < loSlack || idx > hiSlack) {
        bitmapsRef.current[idx]?.close();
        bitmapsRef.current[idx] = null;
        decodedRef.current[idx] = false;
      }
      n++;
    }
  };

  let lastSmoothingQuality: 'low' | 'medium' | null = null;

  const drawFrame = (posFloat: number, speed: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { w, h } = canvasDimsRef.current;
    if (w <= 0 || h <= 0) return;

    const wantQuality = speed >= 2 ? 'low' : 'medium';
    if (wantQuality !== lastSmoothingQuality) {
      ctx.imageSmoothingQuality = wantQuality;
      lastSmoothingQuality = wantQuality;
    }

    const count = manifest.frameCount;
    const clamp = (i: number) => Math.max(0, Math.min(count - 1, i));
    const base = clamp(Math.floor(posFloat));
    const frac = posFloat - Math.floor(posFloat);
    const { dx, dy, dw, dh } = drawRectRef.current;

    let img = bitmapsRef.current[base];
    if (img) {
      ctx.drawImage(img, dx, dy, dw, dh);
      statsRef.current.drawn++;
      if (frac > CROSSFADE_THRESHOLD && speed < 2) {
        const next = clamp(base + 1);
        const imgNext = bitmapsRef.current[next];
        if (imgNext && next !== base) {
          ctx.globalAlpha = frac;
          ctx.drawImage(imgNext, dx, dy, dw, dh);
          ctx.globalAlpha = 1;
        }
      }
      return;
    }

    let nearest = -1;
    for (let d = 1; d <= 30; d++) {
      if (base - d >= 0 && bitmapsRef.current[base - d]) { nearest = base - d; break; }
      if (base + d < count && bitmapsRef.current[base + d]) { nearest = base + d; break; }
    }
    if (nearest !== -1) {
      ctx.drawImage(bitmapsRef.current[nearest]!, dx, dy, dw, dh);
      statsRef.current.drawn++;
      statsRef.current.fallbackDraws++;
    } else {
      statsRef.current.missedFrames++;
    }
    enqueueDecode(base, isMobileRef.current);
  };

  // --- HTTP cache warmer: defer start and limit bandwidth usage ---
  useEffect(() => {
    if (!frameSet) return;
    const mobile = frameSet === 'mobile';
    let cancelled = false;
    let active = 0;

    const remaining = () => {
      const chapterFrames = new Set(manifest.chapters.map((c) => c.frame - 1));
      const list: number[] = [];
      for (let i = 0; i < manifest.frameCount; i++) {
        if (!fetchedRef.current[i]) list.push(i);
      }
      list.sort((a, b) => {
        const aKey = chapterFrames.has(a) ? 0 : 1;
        const bKey = chapterFrames.has(b) ? 0 : 1;
        if (aKey !== bKey) return aKey - bKey;
        return Math.abs(a - currentFrameRef.current) - Math.abs(b - currentFrameRef.current);
      });
      return list;
    };

    const warmOne = async (idx: number) => {
      active++;
      try {
        await fetch(getFramePath(idx, mobile)).then((r) => r.blob());
        fetchedRef.current[idx] = true;
        statsRef.current.loadedFiles++;
      } catch {}
      active--;
    };

    const tick = async () => {
      if (cancelled) return;
      const todo = remaining();
      if (todo.length === 0) return;
      const batch = todo.slice(0, Math.max(0, MAX_WARM_CONCURRENT - active));
      await Promise.all(batch.map(warmOne));
      if (cancelled) return;
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(tick, { timeout: 500 });
      } else {
        setTimeout(tick, 200);
      }
    };

    fetchedRef.current = new Array(manifest.frameCount).fill(false);
    // Delay warm start so it doesn't compete with initial page load
    const delay = setTimeout(tick, 2000);
    return () => { cancelled = true; clearTimeout(delay); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest, frameSet]);

  // --- Bootstrap: decode first frames ---
  useEffect(() => {
    if (!frameSet) return;
    const mobile = frameSet === 'mobile';
    bitmapsRef.current = new Array(manifest.frameCount).fill(null);
    decodedRef.current = new Array(manifest.frameCount).fill(false);
    queuedSetRef.current.clear();
    queueOrderRef.current = [];
    abortersRef.current.forEach((c) => c.abort());
    abortersRef.current.clear();
    firstScreenReadyRef.current = false;
    setCanvasReady(false);

    // Decode first screen frames + all chapter keyframes immediately
    const priority = new Set<number>();
    for (let i = 0; i < Math.min(FIRST_SCREEN_FRAMES, manifest.frameCount); i++) priority.add(i);
    for (const ch of manifest.chapters) priority.add(ch.frame - 1);
    for (const idx of priority) enqueueDecode(idx, mobile);

    return () => {
      for (const bmp of bitmapsRef.current) bmp?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest, frameSet]);

  // --- Single RAF render loop: direct scroll-to-frame mapping (no extra smoothing) ---
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let lastChapter = -1;
    let lastTextChapter: number | null = null;
    let lastFocus = focusRef.current;
    let lastWindowCenter = -9999;
    let lastWindowDir: 1 | -1 = 1;
    let lastDrawnBase = -1;
    let lastDrawnFrac = -1;

    const tick = () => {
      const wrapperH = wrapperHeightRef.current;
      const viewH = window.innerHeight - headerHeight;
      const scrollRange = wrapperH - viewH;

      if (scrollRange > 0) {
        const lenis = lenisRef.current;
        const scrollY = lenis ? lenis.scroll : window.scrollY;
        const dir: 1 | -1 = lenis ? (lenis.direction >= 0 ? 1 : -1) : directionRef.current;
        directionRef.current = dir;

        const scrolled = scrollY - wrapperTopRef.current + headerHeight;
        const rawProgress = Math.max(0, Math.min(1, scrolled / scrollRange));
        progressRef.current = rawProgress;

        // Direct mapping — Lenis already smooths the scroll value
        const posFloat = scrollToFramePos(rawProgress, segments, manifest.frameCount);
        const base = Math.max(0, Math.min(manifest.frameCount - 1, Math.floor(posFloat)));
        const frac = posFloat - base;
        currentFrameRef.current = base;

        const speed = Math.abs(base - lastDrawnBase) + Math.abs(frac - lastDrawnFrac);

        const activeIdx = getActiveChapter(rawProgress, segments, chapters.length);
        activeChapterRef.current = activeIdx;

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

        // Draw only when the visible frame changed
        const baseChanged = base !== lastDrawnBase;
        const fracChanged = Math.abs(frac - lastDrawnFrac) > CROSSFADE_THRESHOLD;
        if (firstScreenReadyRef.current && (baseChanged || fracChanged || focusChanged)) {
          lastDrawnBase = base;
          lastDrawnFrac = frac;
          drawFrame(posFloat, speed);
        }

        // Window reconciliation — only when position moved meaningfully
        const centerMoved = Math.abs(currentFrameRef.current - lastWindowCenter) >= 2;
        const dirChanged = dir !== lastWindowDir;
        if (centerMoved || dirChanged) {
          lastWindowCenter = currentFrameRef.current;
          lastWindowDir = dir;
          reconcileWindow(isMobileRef.current);
        }
        processEvictions(isMobileRef.current);

        if (perfDebugRef.current) {
          statsRef.current.queueLength = queueOrderRef.current.length;
          statsRef.current.residentBitmaps = bitmapsRef.current.filter(Boolean).length;
          window.__heroStats = { ...statsRef.current };
        }

        // React state updates — only on chapter change
        if (activeIdx !== lastChapter) {
          lastChapter = activeIdx;
          setActiveChapter(activeIdx);
          setProgress(rawProgress);
          setCoverTransform(coverRef.current);
        }
      }

    };

    // Driven by LenisProvider's rAF (after lenis.raf) so we never read a stale scroll value.
    const unsubscribe = subscribeLenisTick(tick);
    // Safety net: if Lenis isn't running (reduced motion / failed init) drive from our own rAF.
    const fallback = () => {
      if (!lenisRef.current) tick();
      rafRef.current = requestAnimationFrame(fallback);
    };
    rafRef.current = requestAnimationFrame(fallback);
    return () => { unsubscribe(); cancelAnimationFrame(rafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments, manifest, headerHeight, canvasReady]);

  // --- Resize: ResizeObserver for wrapper dims, debounced canvas resize ---
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    let resizeTimer: ReturnType<typeof setTimeout>;

    const cacheWrapperLayout = () => {
      const rect = wrapper.getBoundingClientRect();
      wrapperTopRef.current = rect.top + window.scrollY;
      wrapperHeightRef.current = wrapper.offsetHeight;
    };

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const mobile = window.innerWidth < 768;
      const maxDpr = mobile ? MAX_DPR_MOBILE : MAX_DPR_DESKTOP;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr, CANVAS_MAX_WIDTH / w);
      isMobileRef.current = mobile;
      setIsMobile(mobile);
      setFrameSet(mobile ? 'mobile' : 'desktop');

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      ctxRef.current = canvas.getContext('2d', { alpha: false, desynchronized: true });
      if (ctxRef.current) {
        ctxRef.current.imageSmoothingEnabled = true;
        ctxRef.current.imageSmoothingQuality = 'medium';
      }

      canvasDimsRef.current = { w: canvas.width, h: canvas.height, dpr };

      const srcW = mobile ? manifest.mobile.width : manifest.desktop.width;
      const srcH = mobile ? manifest.mobile.height : manifest.desktop.height;
      const targetW = Math.max(1, Math.min(srcW, Math.round(canvas.width)));
      const targetH = Math.round((targetW * srcH) / srcW);
      decodeTargetSizeRef.current = { w: targetW, h: targetH };

      cacheWrapperLayout();

      focusRef.current = focusAt(progressRef.current, segments, chaptersRef.current);
      updateDrawRect(focusRef.current);

      const target = scrollToFramePos(progressRef.current, segments, manifest.frameCount);
      currentFrameRef.current = Math.round(target);
      if (firstScreenReadyRef.current) drawFrame(target, 0);
      setCoverTransform(coverRef.current);
    };

    resizeCanvas();

    const ro = new ResizeObserver(() => {
      cacheWrapperLayout();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 100);
    });
    ro.observe(wrapper);

    return () => {
      ro.disconnect();
      clearTimeout(resizeTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments, manifest]);

  return { activeChapter, progress, isMobile, coverTransform, textChapter, canvasReady, frameFailed };
}
