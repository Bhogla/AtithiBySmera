'use client';
import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Play, Pause, ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { CAROUSEL_COLORS, CAROUSEL_GRADIENTS, CAROUSEL_WORD } from '@/data/carouselColors';
import { ease, inverseEase, TRANSITION_MS } from '@/lib/carouselEase';
import { Kicker } from '@/components/ui/Kicker';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { cn } from '@/lib/cn';

const N = CATEGORIES.length;
const REST_MS = 2000;
const FIRST_DELAY_MS = 3000;
const STEP_DESIGN = 800; // design units, centre-to-centre
const SIDE_SCALE = 0.62;
const GROUND_RISE = 70; // design units a side image lifts off the ground line
const ARROW_FRAC = 0.4; // x = W/2 +/- ARROW_FRAC * W

const mod = (n: number, m: number) => ((n % m) + m) % m;

export function CategoryCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sharpImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const blurImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const bgCurrentRef = useRef<HTMLDivElement>(null);
  const bgNextRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const readyRef = useRef(false);

  // Motion state lives in refs -- the rAF loop never touches React state per frame.
  const posRef = useRef(0);
  const fromRef = useRef(0);
  const targetRef = useRef(0);
  const startRef = useRef(0);
  const movingRef = useRef(false);
  const queuedRef = useRef<1 | -1 | null>(null);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const trailRef = useRef<{ t: number; x: number }[]>([]);
  const restAtRef = useRef(0);
  const autoplayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverPanelRef = useRef(false);
  const focusedRef = useRef(false);
  const sizeRef = useRef({ w: 1440, h: 860 });
  const lastBgIdxRef = useRef(-1);
  const userChangedRef = useRef(false);

  const prefersReduced = useCallback(() => reduced, [reduced]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const h = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);

  // Lazy-load: fire early so images start loading before the section is in view.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { rootMargin: '600px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Autoplay: only start when at least 50% of the section is visible.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!reduced) scheduleAutoplay(FIRST_DELAY_MS);
        } else {
          clearAutoplay();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    const onVis = () => { if (document.hidden) clearAutoplay(); else restartAutoplayIfIdle(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clearAutoplay() {
    if (autoplayTimerRef.current) { clearTimeout(autoplayTimerRef.current); autoplayTimerRef.current = null; }
  }
  function scheduleAutoplay(delay: number) {
    clearAutoplay();
    if (reduced || paused) return;
    autoplayTimerRef.current = setTimeout(() => {
      if (!draggingRef.current && !hoverPanelRef.current && !focusedRef.current && !paused) {
        goBy(1, false);
      }
      scheduleAutoplay(REST_MS);
    }, delay);
  }
  function restartAutoplayIfIdle() {
    if (!movingRef.current && !draggingRef.current) scheduleAutoplay(REST_MS);
  }

  const activeCategory = CATEGORIES[mod(Math.round(posRef.current), N)];

  function startMotion(to: number, userInitiated: boolean) {
    fromRef.current = posRef.current;
    targetRef.current = to;
    startRef.current = performance.now();
    movingRef.current = true;
    if (userInitiated) userChangedRef.current = true;
  }

  function goBy(delta: 1 | -1, userInitiated: boolean) {
    if (draggingRef.current) return;
    if (movingRef.current) {
      queuedRef.current = delta;
      return;
    }
    const target = Math.round(posRef.current) + delta;
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('debug')) {
      // eslint-disable-next-line no-console
      console.log('[carousel]', { pos: posRef.current, target, direction: delta > 0 ? 'next(left)' : 'prev(right)', userInitiated, time: performance.now().toFixed(0) });
    }
    startMotion(target, userInitiated);
    if (userInitiated) { clearAutoplay(); scheduleAutoplay(REST_MS); }
  }

  function goToIndex(i: number, userInitiated: boolean) {
    const cur = Math.round(posRef.current);
    const curMod = mod(cur, N);
    let delta = i - curMod;
    if (delta > N / 2) delta -= N;
    if (delta < -N / 2) delta += N;
    startMotion(cur + delta, userInitiated);
    if (userInitiated) { clearAutoplay(); scheduleAutoplay(REST_MS); }
  }

  // --- rAF render loop ---
  useEffect(() => {
    let raf = 0;
    let lastActive = -1;

    const tick = (now: number) => {
      // Resolve motion
      if (movingRef.current && !draggingRef.current) {
        const t = reduced ? 1 : Math.min(1, (now - startRef.current) / TRANSITION_MS);
        const e = reduced ? 1 : ease(t);
        posRef.current = fromRef.current + (targetRef.current - fromRef.current) * e;
        if (t >= 1) {
          posRef.current = targetRef.current;
          movingRef.current = false;
          if (queuedRef.current !== null) {
            const q = queuedRef.current;
            queuedRef.current = null;
            startMotion(Math.round(posRef.current) + q, true);
          }
        }
      }

      const { w, h } = sizeRef.current;
      const u = Math.min(w / 1440, h / 860);
      const step = STEP_DESIGN * u;
      const slotH = 540 * u;
      const groundY = 650 * u;
      const pos = posRef.current;
      const reach = Math.ceil((w / 2 + ARROW_FRAC * w) / step) + 1;

      if (sectionRef.current) {
        sectionRef.current.style.setProperty('--carousel-ground-y', `${groundY}px`);
        sectionRef.current.style.setProperty('--carousel-arrow-y', `${groundY - slotH / 2}px`);
      }

      const activeIdx = mod(Math.round(pos), N);

      for (let k = -reach; k <= reach; k++) {
        const i = mod(Math.round(pos) + k, N);
        const o = Math.round(pos) + k - pos;
        const absO = Math.min(1, Math.abs(o));
        const slide = slideRefs.current[i];
        const sharpImg = sharpImgRefs.current[i];
        const blurImg = blurImgRefs.current[i];
        if (!slide) continue;

        const x = w / 2 + o * step;
        if (x < -slotH * 2 || x > w + slotH * 2) {
          slide.style.display = 'none';
          continue;
        }
        const s = 1 + (SIDE_SCALE - 1) * absO;
        const yLift = absO * GROUND_RISE * u;
        const y = groundY - yLift;
        slide.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%) scale(${s})`;
        slide.style.zIndex = String(100 - Math.round(absO * 10));
        slide.style.willChange = absO < 2 ? 'transform' : 'auto';
        // Set transform/z-index BEFORE making visible — prevents flash at top-left
        slide.style.display = '';
        slide.style.visibility = 'visible';
        if (blurImg) blurImg.style.opacity = String(absO);
        if (sharpImg) sharpImg.style.opacity = '1';
      }

      // Mark stage ready after the first geometry pass has positioned every slide
      if (!readyRef.current) {
        readyRef.current = true;
        const stage = stageRef.current;
        if (stage) requestAnimationFrame(() => { stage.dataset.ready = 'true'; });
      }

      // Background crossfade: current category's gradient layer opacity = fractional part
      if (bgCurrentRef.current && bgNextRef.current) {
        const baseIdx = mod(Math.floor(pos), N);
        const frac = pos - Math.floor(pos);
        if (baseIdx !== lastBgIdxRef.current) {
          lastBgIdxRef.current = baseIdx;
          const cur = CATEGORIES[baseIdx];
          bgCurrentRef.current.style.background = CAROUSEL_GRADIENTS[cur.slug] ?? '';
        }
        const nextIdx = mod(baseIdx + 1, N);
        const next = CATEGORIES[nextIdx];
        bgNextRef.current.style.background = CAROUSEL_GRADIENTS[next.slug] ?? '';
        bgNextRef.current.style.opacity = String(frac);
      }

      if (activeIdx !== lastActive) {
        lastActive = activeIdx;
        setActiveIndex(activeIdx);
        if (userChangedRef.current) {
          userChangedRef.current = false;
          if (liveRef.current) {
            const c = CATEGORIES[activeIdx];
            liveRef.current.textContent = `${c.title}, ${activeIdx + 1} of ${N}`;
          }
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // --- Resize observer ---
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      sizeRef.current = { w: entry.contentRect.width, h: entry.contentRect.height };
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // --- Pointer drag / swipe ---
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let pointerId: number | null = null;
    let primed = false;

    const onDown = (e: PointerEvent) => {
      pointerId = e.pointerId;
      primed = true;
      draggingRef.current = false;
      dragStartXRef.current = e.clientX;
      dragStartPosRef.current = posRef.current;
      trailRef.current = [{ t: performance.now(), x: e.clientX }];
    };
    const onMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId || !primed) return;
      const dx = e.clientX - dragStartXRef.current;
      if (!draggingRef.current && Math.abs(dx) > 5) {
        draggingRef.current = true;
        movingRef.current = false;
        queuedRef.current = null;
        el.setPointerCapture(e.pointerId);
      }
      if (draggingRef.current) {
        const { w, h } = sizeRef.current;
        const u = Math.min(w / 1440, h / 860);
        const step = STEP_DESIGN * u;
        posRef.current = dragStartPosRef.current - dx / step;
        trailRef.current.push({ t: performance.now(), x: e.clientX });
        if (trailRef.current.length > 8) trailRef.current.shift();
      }
    };
    const release = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      primed = false;
      pointerId = null;
      if (!draggingRef.current) return;
      draggingRef.current = false;

      const trail = trailRef.current;
      let speed = 0;
      if (trail.length >= 2) {
        const a = trail[0], b = trail[trail.length - 1];
        const dt = b.t - a.t || 1;
        speed = (b.x - a.x) / dt; // px/ms
      }
      const nearest = Math.round(posRef.current);
      let target = nearest;
      if (Math.abs(speed) > 0.45) {
        target = speed < 0 ? Math.ceil(posRef.current) : Math.floor(posRef.current);
        if (target === Math.round(posRef.current)) target += speed < 0 ? 1 : -1;
      }
      fromRef.current = posRef.current;
      targetRef.current = target;
      // Resume the shared easing curve from wherever the finger let go, remapped so the
      // remaining distance still follows ease() without a jump.
      const remaining = target === fromRef.current ? 1 : 0;
      const x0 = inverseEase(1 - remaining);
      startRef.current = performance.now() - x0 * TRANSITION_MS;
      movingRef.current = true;
      userChangedRef.current = true;
      clearAutoplay();
      scheduleAutoplay(REST_MS);
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', release);
      el.removeEventListener('pointercancel', release);
      el.removeEventListener('lostpointercapture', release);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard: Left/Right arrows navigate the carousel.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goBy(1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goBy(-1, true); }
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause toggle freezes autoplay entirely (not just "restarts the rest timer").
  useEffect(() => {
    if (paused) clearAutoplay();
    else restartAutoplayIfIdle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  // --- Lazy image loading ---
  const [eagerSlugs, setEagerSlugs] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!visible) return;
    const centre = CATEGORIES[0];
    const left = CATEGORIES[mod(-1, N)];
    const right = CATEGORIES[mod(1, N)];
    setEagerSlugs(new Set([centre.slug, left.slug, right.slug]));
    const idle = (cb: () => void) =>
      'requestIdleCallback' in window ? (window as any).requestIdleCallback(cb) : setTimeout(cb, 200);
    idle(() => setEagerSlugs(new Set(CATEGORIES.map((c) => c.slug))));
  }, [visible]);

  // Failsafe reveal
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 6000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => setLoaded(true), 50);
      return () => clearTimeout(t);
    }
  }, [visible]);

  // Word font-size: fit to ~94% of stage width (single line "ONE PARTNER" at lg+,
  // the shorter stacked "PARTNER" line below lg since that's what actually wraps).
  const [wordSize, setWordSize] = useState(140);
  useEffect(() => {
    const el = stageRef.current;
    const wordEl = wordRef.current;
    if (!el || !wordEl) return;
    let cancelled = false;

    const measure = () => {
      if (cancelled) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      // Canvas font strings don't resolve CSS custom properties -- read the actual
      // resolved font-family off the rendered word element instead.
      const resolvedFamily = getComputedStyle(wordEl).fontFamily || 'serif';
      const probe = 100;
      ctx.font = `700 ${probe}px ${resolvedFamily}`;
      const isMobile = window.innerWidth < 1024;
      const measureText = isMobile ? 'PARTNER' : CAROUSEL_WORD;
      const textW = ctx.measureText(measureText).width || 1;
      const target = w * 0.94;
      const fitted = (probe * target) / textW;
      // Sane clamp regardless of measurement: never more than ~34% of stage height
      // (single line) or ~22% (stacked two lines), so a measurement hiccup can't
      // blow the word up past the stage again.
      const cap = h * (isMobile ? 0.22 : 0.34);
      setWordSize(Math.max(28, Math.min(fitted, cap)));
    };

    if (document.fonts?.ready) document.fonts.ready.then(measure);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { cancelled = true; ro.disconnect(); };
  }, []);

  // At lg+ the info panel is absolutely positioned over the stage and its height
  // varies with content (group-row count), so the dots pager anchors to the
  // panel's measured height instead of a fixed offset -- a static offset can't
  // guarantee clearance for every category/viewport combination.
  useEffect(() => {
    const panelEl = panelRef.current;
    const sectionEl = sectionRef.current;
    if (!panelEl || !sectionEl) return;
    const update = () => {
      sectionEl.style.setProperty('--carousel-dots-bottom', `${panelEl.offsetHeight + 28 + 20}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(panelEl);
    return () => ro.disconnect();
  }, []);

  const groupCols = useMemo(() => Math.min(6, Math.max(2, activeCategory.groups.length)), [activeCategory]);

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Nine product categories"
      className="relative overflow-hidden isolate flex flex-col lg:block pt-7"
    >
      {/* Stage wrapper: fixed-height "stage" (word + slides + arrows + dots + chip) so the
          section can be h-auto below lg (panel flows as a normal card underneath it), while
          staying a clamp()'d viewport-relative height at lg+ (panel absolute over the stage). */}
      <div className="relative overflow-hidden h-[62svh] min-h-[460px] lg:min-h-0 lg:h-[clamp(720px,calc(100svh-var(--header-h)),920px)]">
        <div ref={bgCurrentRef} className="absolute inset-0" />
        <div ref={bgNextRef} className="absolute inset-0" style={{ opacity: 0 }} />
        <div className="carousel-dot-grid absolute inset-x-0 top-0 h-1/2 pointer-events-none" aria-hidden />

        {/* Top-left kicker + heading */}
        <div
          className={cn(
            'relative z-[110] max-w-[620px] px-5 md:px-8 pt-6 md:pt-10 lg:pt-12 transition-[opacity,transform] duration-[850ms]',
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
          )}
          style={{ transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)' }}
        >
          <div className="flex items-center gap-3 mb-2 lg:mb-4">
            <span className="h-px w-14 bg-[var(--color-gold-500)]" />
            <Kicker className="!text-[rgba(248,243,234,0.85)]">One partner, nine categories</Kicker>
          </div>
          <h2 className="text-[var(--color-ivory)] text-[22px] md:text-[28px] lg:text-[36px] max-w-[760px] [text-wrap:balance]">Everything the room needs, from one partner.</h2>
        </div>

        {/* Giant word, behind the images -- stacked two lines below lg */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 z-0 flex justify-center pointer-events-none select-none"
          style={{ paddingTop: 'min(190px, 20svh)' }}
        >
          <span
            ref={wordRef}
            className="font-[var(--font-display)] font-bold uppercase text-[var(--color-ivory)] text-center leading-[0.88]"
            style={{ fontSize: wordSize }}
          >
            ONE<br className="lg:hidden" />{' '}PARTNER
          </span>
        </div>

        {/* Stage: slides + arrows */}
        <div
          ref={stageRef}
        className="absolute inset-0 z-10"
        style={{ touchAction: 'pan-y' }}
      >
        {CATEGORIES.map((c, i) => (
          <div
            key={c.slug}
            ref={(el) => { slideRefs.current[i] = el; }}
            className={cn(
              'absolute left-0 top-0 transition-opacity duration-[850ms]',
              loaded ? 'opacity-100' : 'opacity-0',
            )}
            style={{ transformOrigin: '50% 100%', visibility: 'hidden', transform: 'translate3d(0,0,0)', transitionDelay: `${60 + i * 10}ms`, transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)' }}
          >
            <Link
              href={`/products/${c.slug}`}
              aria-label={`${c.number} ${c.title}`}
              draggable={false}
              onClick={(e) => {
                const curIdx = mod(Math.round(posRef.current), N);
                if (curIdx !== i) {
                  e.preventDefault();
                  goToIndex(i, true);
                }
              }}
              className="relative block w-[260px] h-[180px] sm:w-[420px] sm:h-[280px] md:w-[560px] md:h-[380px]"
            >
              <img
                ref={(el) => { sharpImgRefs.current[i] = el; }}
                src={eagerSlugs.has(c.slug) ? `/images/categories/${c.number}-${c.slug}/hero-carousel.webp` : undefined}
                alt={`Isometric cutaway: ${c.title}`}
                decoding="async"
                className="absolute inset-0 w-full h-full object-contain object-bottom"
              />
              <img
                ref={(el) => { blurImgRefs.current[i] = el; }}
                src={eagerSlugs.has(c.slug) ? `/images/categories/${c.number}-${c.slug}/hero-blur.webp` : undefined}
                alt=""
                aria-hidden
                decoding="async"
                className="absolute inset-0 w-full h-full object-contain object-bottom"
                style={{ opacity: 0 }}
              />
            </Link>
          </div>
        ))}

        <button
          type="button"
          aria-label="Previous category"
          onClick={() => goBy(-1, true)}
          onFocus={() => { focusedRef.current = true; }}
          onBlur={() => { focusedRef.current = false; }}
          className="carousel-arrow absolute z-[120] left-[max(16px,calc(10%-22px))]"
          style={{ top: 'calc(var(--carousel-arrow-y, 50%) - 22px)' }}
        >
          <ChevronLeft size={22} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next category"
          onClick={() => goBy(1, true)}
          onFocus={() => { focusedRef.current = true; }}
          onBlur={() => { focusedRef.current = false; }}
          className="carousel-arrow absolute z-[120] right-[max(16px,calc(10%-22px))]"
          style={{ top: 'calc(var(--carousel-arrow-y, 50%) - 22px)' }}
        >
          <ChevronRight size={22} aria-hidden />
        </button>
      </div>

      <div className="absolute top-4 right-4 md:top-6 md:right-8 z-[120]"><ConceptChip /></div>

      {/* Dots pager + pause toggle */}
      <div
        className="carousel-dots-anchor absolute left-1/2 -translate-x-1/2 z-[120] flex items-center gap-2"
        style={{ top: 'calc(var(--carousel-ground-y, 60%) + 28px)' }}
      >
        <button
          type="button"
          aria-label={paused ? 'Play category carousel' : 'Pause category carousel'}
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-ivory)]/90 text-[var(--color-maroon-700)] hover:bg-[var(--color-ivory)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-2 mr-1"
        >
          {paused ? <Play size={13} aria-hidden /> : <Pause size={13} aria-hidden />}
        </button>
        <div
          role="tablist"
          aria-label="Choose a category"
          className="flex items-center gap-2"
        >
          {CATEGORIES.map((c, i) => {
            const active = i === activeIndex;
            return (
              <button
                key={c.slug}
                role="tab"
                aria-selected={active}
                aria-label={`${c.number} ${c.title}`}
                onClick={() => goToIndex(i, true)}
                onFocus={() => { focusedRef.current = true; }}
                onBlur={() => { focusedRef.current = false; }}
                className="relative flex items-center justify-center w-6 h-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-[3px] rounded-full"
              >
                <span
                  className={cn(
                    'block rounded-full transition-all duration-300',
                    active ? 'w-2.5 h-2.5 bg-[var(--color-ivory)]' : 'w-[10px] h-[10px] bg-[var(--color-ivory)]/45',
                  )}
                />
              </button>
            );
          })}
        </div>
        <span className="sr-only">{activeIndex + 1} of {N}</span>
      </div>
      </div>
      {/* ^ end stage wrapper */}

      {/* Info panel: normal-flow card under the stage below lg, absolute over it at lg+ */}
      <div
        ref={panelRef}
        onMouseEnter={() => { hoverPanelRef.current = true; }}
        onMouseLeave={() => { hoverPanelRef.current = false; }}
        className={cn(
          'relative z-[130] mx-4 -mt-6 mb-6 md:mx-8 lg:mx-0 lg:mb-0 lg:mt-0 lg:bottom-7',
          'lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:w-[min(100%-96px,1313px)]',
          'w-auto rounded-[17px] bg-[rgba(248,243,234,0.94)] p-4 lg:px-7 lg:py-4 transition-[opacity,transform] duration-[850ms]',
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        )}
        style={{ transitionDelay: '150ms', transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)' }}
      >
        <div key={activeCategory.slug} className="carousel-panel-fade">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-[var(--font-display)] text-[22px] text-[var(--color-walnut-700)] leading-tight">
                <span className="text-[var(--color-gold-500)] mr-2">{activeCategory.number}</span>
                {activeCategory.title}
              </p>
              <p className="mt-0.5 text-[14px] text-[var(--color-ink-muted)] max-w-[52ch] line-clamp-1">{activeCategory.oneLine}</p>
            </div>
            <Link
              href={`/products/${activeCategory.slug}`}
              className="header-cta shrink-0 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[var(--color-maroon-700)] text-[var(--color-ivory)] text-sm font-semibold px-5 py-2.5 hover:bg-[var(--color-maroon-900)] transition-colors cursor-pointer"
            >
              Open {activeCategory.title}
              <span aria-hidden className="header-cta-chip"><ArrowUpRight size={13} strokeWidth={2.5} /></span>
            </Link>
          </div>

          <ul
            className="carousel-groups mt-4 grid grid-cols-2 gap-x-5 gap-y-2"
            style={{ ['--carousel-cols' as any]: groupCols }}
          >
            {activeCategory.groups.map((g) => (
              <li key={g.slug} className="flex items-center gap-2.5 pt-2 border-t border-[rgba(29,34,43,0.11)] min-w-0">
                <span className="relative shrink-0 w-8 h-8 rounded-[6px] overflow-hidden bg-[var(--color-sand)]">
                  <Image src={g.image} alt="" aria-hidden fill sizes="32px" className="object-contain" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-[var(--color-walnut-700)] truncate">{g.name}</span>
                  <span className="block text-[12.5px] text-[var(--color-ink-muted)] truncate">{g.variants.slice(0, 2).join(', ')}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Crawlers / keyboard: full list of category links */}
      <ul className="sr-only">
        {CATEGORIES.map((c) => (
          <li key={c.slug}><Link href={`/products/${c.slug}`}>{c.number} {c.title}</Link></li>
        ))}
      </ul>
      <div ref={liveRef} aria-live="polite" className="sr-only" />
    </section>
  );
}
