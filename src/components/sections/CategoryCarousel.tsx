'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Play, Pause, ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { CAROUSEL_COLORS, CAROUSEL_GRADIENTS } from '@/data/carouselColors';
import { ease, inverseEase, TRANSITION_MS } from '@/lib/carouselEase';
import { Kicker } from '@/components/ui/Kicker';
import { cn } from '@/lib/cn';

const N = CATEGORIES.length;
const REST_MS = 2000;
const FIRST_DELAY_MS = 3000;
const SIDE_SCALE = 0.62;
const GROUND_RISE = 70;

const mod = (n: number, m: number) => ((n % m) + m) % m;

const CAROUSEL_IMG: Record<string, string> = {
  flooring: 'flooring',
  ceilings: 'ceiling',
  walls: 'walls',
  'lighting-electricals': 'lights',
  furniture: 'furniture',
  'bedding-linen': 'bedding',
  bathroom: 'bathroom',
  'appliances-amenities': 'appliences',
  'doors-safety': 'door',
};

function imgWFromH(h: number, aspect: number) { return h * aspect; }

export function CategoryCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sharpImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const blurImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const bgCurrentRef = useRef<HTMLDivElement>(null);
  const bgNextRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [isShort, setIsShort] = useState(false);
  const readyRef = useRef(false);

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
  const autoplayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverPanelRef = useRef(false);
  const focusedRef = useRef(false);
  const sizeRef = useRef({ w: 1440, h: 600 });
  const lastBgIdxRef = useRef(-1);
  const userChangedRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const h = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);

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

  useEffect(() => {
    const check = () => {
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h') || '80');
      setIsShort(window.innerHeight - headerH < 680);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  function clearAutoplay() {
    if (autoplayTimerRef.current) { clearTimeout(autoplayTimerRef.current); autoplayTimerRef.current = null; }
  }
  function scheduleAutoplay(delay: number) {
    clearAutoplay();
    if (reduced || paused) return;
    autoplayTimerRef.current = setTimeout(() => {
      if (!draggingRef.current && !hoverPanelRef.current && !focusedRef.current && !paused) goBy(1, false);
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
    if (movingRef.current) { queuedRef.current = delta; return; }
    startMotion(Math.round(posRef.current) + delta, userInitiated);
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

      const { w } = sizeRef.current;
      const mobile = w < 768;
      const stage = stageRef.current;
      let stageH = 0;
      if (stage) stageH = stage.offsetHeight;

      let slotW: number, slotH: number, groundY: number, step: number;

      if (mobile) {
        slotW = w * 0.94;
        slotH = w * 0.68;
        groundY = slotH;
        const sideW = SIDE_SCALE * slotW;
        step = w / 2 + sideW / 2 - 0.08 * w;
        if (stage) stage.style.height = `${groundY + 8}px`;
      } else {
        const imgH = Math.max(stageH - 12, 0);
        const imgAspect = 5 / 3;
        const isTablet = w < 1024;
        const widthCap = w * (isTablet ? 0.78 : 0.62);
        slotW = Math.min(imgWFromH(imgH, imgAspect), widthCap, 1000);
        slotH = slotW / imgAspect;
        groundY = stageH - 6;
        const sideW = SIDE_SCALE * slotW;
        step = w / 2 + sideW / 2 - 0.12 * w;
      }

      const pos = posRef.current;
      const reach = Math.ceil((w / 2 + step) / step) + 1;
      const activeIdx = mod(Math.round(pos), N);

      for (let k = -reach; k <= reach; k++) {
        const i = mod(Math.round(pos) + k, N);
        const o = Math.round(pos) + k - pos;
        const absO = Math.min(1, Math.abs(o));
        const slide = slideRefs.current[i];
        const blurImg = blurImgRefs.current[i];
        const sharpImg = sharpImgRefs.current[i];
        if (!slide) continue;

        const x = w / 2 + o * step;
        if (x < -slotW * 2 || x > w + slotW * 2) { slide.style.display = 'none'; continue; }
        const s = 1 + (SIDE_SCALE - 1) * absO;
        const scaleFactor = mobile ? w / 1440 : Math.min(slotW / 1000, slotH / 600);
        const yLift = absO * GROUND_RISE * scaleFactor;
        const y = groundY - yLift;
        slide.style.width = `${slotW}px`;
        slide.style.height = `${slotH}px`;
        slide.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%) scale(${s})`;
        slide.style.zIndex = String(100 - Math.round(absO * 10));
        slide.style.willChange = absO < 2 ? 'transform' : 'auto';
        slide.style.display = '';
        slide.style.visibility = 'visible';
        if (blurImg) blurImg.style.opacity = String(absO);
        if (sharpImg) sharpImg.style.opacity = '1';
      }

      if (!readyRef.current) {
        readyRef.current = true;
        if (stage) requestAnimationFrame(() => { stage.dataset.ready = 'true'; });
      }

      if (bgCurrentRef.current && bgNextRef.current) {
        const baseIdx = mod(Math.floor(pos), N);
        const frac = pos - Math.floor(pos);
        if (baseIdx !== lastBgIdxRef.current) {
          lastBgIdxRef.current = baseIdx;
          bgCurrentRef.current.style.background = CAROUSEL_GRADIENTS[CATEGORIES[baseIdx].slug] ?? '';
        }
        const nextIdx = mod(baseIdx + 1, N);
        bgNextRef.current.style.background = CAROUSEL_GRADIENTS[CATEGORIES[nextIdx].slug] ?? '';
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
      pointerId = e.pointerId; primed = true;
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
        const mobile = w < 768;
        let step: number;
        if (mobile) {
          const slotW = w * 0.94;
          step = w / 2 + SIDE_SCALE * slotW / 2 - 0.08 * w;
        } else {
          const imgH = Math.max(h - 12, 0);
          const isTablet = w < 1024;
          const widthCap = w * (isTablet ? 0.78 : 0.62);
          const slotW = Math.min(imgWFromH(imgH, 5 / 3), widthCap, 1000);
          step = w / 2 + SIDE_SCALE * slotW / 2 - 0.12 * w;
        }
        posRef.current = dragStartPosRef.current - dx / step;
        trailRef.current.push({ t: performance.now(), x: e.clientX });
        if (trailRef.current.length > 8) trailRef.current.shift();
      }
    };
    const release = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      primed = false; pointerId = null;
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const trail = trailRef.current;
      let speed = 0;
      if (trail.length >= 2) {
        const a = trail[0], b = trail[trail.length - 1];
        speed = (b.x - a.x) / ((b.t - a.t) || 1);
      }
      let target = Math.round(posRef.current);
      if (Math.abs(speed) > 0.45) {
        target = speed < 0 ? Math.ceil(posRef.current) : Math.floor(posRef.current);
        if (target === Math.round(posRef.current)) target += speed < 0 ? 1 : -1;
      }
      fromRef.current = posRef.current;
      targetRef.current = target;
      const x0 = inverseEase(1 - (target === fromRef.current ? 1 : 0));
      startRef.current = performance.now() - x0 * TRANSITION_MS;
      movingRef.current = true;
      userChangedRef.current = true;
      clearAutoplay(); scheduleAutoplay(REST_MS);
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

  useEffect(() => {
    if (paused) clearAutoplay(); else restartAutoplayIfIdle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const [eagerSlugs, setEagerSlugs] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!visible) return;
    setEagerSlugs(new Set([CATEGORIES[0].slug, CATEGORIES[mod(-1, N)].slug, CATEGORIES[mod(1, N)].slug]));
    const idle = (cb: () => void) => 'requestIdleCallback' in window ? (window as any).requestIdleCallback(cb) : setTimeout(cb, 200);
    idle(() => setEagerSlugs(new Set(CATEGORIES.map((c) => c.slug))));
  }, [visible]);

  useEffect(() => { const t = setTimeout(() => setLoaded(true), 6000); return () => clearTimeout(t); }, []);
  useEffect(() => { if (visible) { const t = setTimeout(() => setLoaded(true), 50); return () => clearTimeout(t); } }, [visible]);

  const padZero = (n: number) => String(n).padStart(2, '0');

  /*
   * Layout strategy:
   * The <section> itself becomes a CSS grid on md+ (via .carousel-section).
   * Grid rows: [title] [stage] [controls] [panel]
   * On mobile (<768), the section is NOT a grid — just normal flow.
   * All children are always rendered; we toggle visibility per breakpoint.
   */

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Nine product categories"
      className="carousel-section relative overflow-hidden isolate"
    >
      {/* Background gradient + dot grid — always rendered, absolute */}
      <div ref={bgCurrentRef} className="absolute inset-0" />
      <div ref={bgNextRef} className="absolute inset-0" style={{ opacity: 0 }} />
      <div className="carousel-dot-grid absolute inset-x-0 top-0 h-[40%] pointer-events-none" aria-hidden />

      {/* ── ROW 1: TITLE (desktop) ── */}
      <div
        className={cn(
          'carousel-title-row hidden md:flex relative z-[110] px-8 lg:px-12 items-center justify-between transition-[opacity,transform] duration-[850ms]',
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        )}
        style={{ transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)', paddingTop: 'clamp(16px, 2.4vh, 28px)' }}
      >
        <div className="max-w-[900px]">
          <div className="flex items-center gap-3">
            <span className="h-px w-14 bg-[var(--color-gold-500)]" />
            <Kicker className="!text-[rgba(248,243,234,0.85)]">One partner, nine categories</Kicker>
          </div>
          <h2 className="carousel-h2 text-[var(--color-ivory)] [text-wrap:balance] font-[var(--font-display)] mt-1.5">
            Everything the room needs, from one partner.
          </h2>
        </div>
      </div>

      {/* ── MOBILE TITLE ── */}
      <div
        className={cn(
          'md:hidden relative z-[110] px-5 pt-5 transition-[opacity,transform] duration-[850ms]',
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        )}
        style={{ transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)' }}
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="h-px w-14 bg-[var(--color-gold-500)]" />
          <Kicker className="!text-[rgba(248,243,234,0.85)]">One partner, nine categories</Kicker>
        </div>
        <h2 className="text-[var(--color-ivory)] text-[22px] max-w-[760px] [text-wrap:balance] font-[var(--font-display)]">
          Everything the room needs, from one partner.
        </h2>
      </div>

      {/* ── ROW 2: STAGE (shared, always rendered) ── */}
      <div
        ref={stageRef}
        className="carousel-stage relative z-10 overflow-x-clip min-h-0"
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
                if (curIdx !== i) { e.preventDefault(); goToIndex(i, true); }
              }}
              className="carousel-slide-link relative block w-full h-full"
            >
              <img
                ref={(el) => { sharpImgRefs.current[i] = el; }}
                src={eagerSlugs.has(c.slug) ? `/images/carousel/${CAROUSEL_IMG[c.slug]}.webp` : undefined}
                alt={`Isometric cutaway: ${c.title}`}
                decoding="async"
                className="absolute inset-0 w-full h-full object-contain object-bottom"
              />
              <img
                ref={(el) => { blurImgRefs.current[i] = el; }}
                src={eagerSlugs.has(c.slug) ? `/images/carousel/${CAROUSEL_IMG[c.slug]}-blur.webp` : undefined}
                alt="" aria-hidden decoding="async"
                className="absolute inset-0 w-full h-full object-contain object-bottom"
                style={{ opacity: 0 }}
              />
            </Link>
          </div>
        ))}

        {/* Desktop arrows */}
        <button
          type="button" aria-label="Previous category"
          onClick={() => goBy(-1, true)}
          onFocus={() => { focusedRef.current = true; }}
          onBlur={() => { focusedRef.current = false; }}
          className="carousel-arrow carousel-arrow-desktop absolute z-[120] left-6 lg:left-8 top-1/2 -translate-y-1/2"
        >
          <ChevronLeft size={22} aria-hidden />
        </button>
        <button
          type="button" aria-label="Next category"
          onClick={() => goBy(1, true)}
          onFocus={() => { focusedRef.current = true; }}
          onBlur={() => { focusedRef.current = false; }}
          className="carousel-arrow carousel-arrow-desktop absolute z-[120] top-1/2 -translate-y-1/2"
          style={{ right: 'max(80px, 6%)' }}
        >
          <ChevronRight size={22} aria-hidden />
        </button>
      </div>

      {/* ── ROW 3: DESKTOP CONTROLS ── */}
      <div className="carousel-controls-row hidden md:flex relative z-[120] items-center justify-center gap-4 h-11">
        <button
          type="button"
          aria-label={paused ? 'Play category carousel' : 'Pause category carousel'}
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="flex items-center justify-center w-11 h-11 rounded-full bg-[var(--color-ivory)]/90 text-[var(--color-maroon-700)] hover:bg-[var(--color-ivory)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-2"
        >
          {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
        </button>
        <div role="tablist" aria-label="Choose a category" className="flex items-center gap-2">
          {CATEGORIES.map((c, i) => {
            const active = i === activeIndex;
            return (
              <button
                key={c.slug} role="tab" aria-selected={active}
                aria-label={`${c.number} ${c.title}`}
                onClick={() => goToIndex(i, true)}
                onFocus={() => { focusedRef.current = true; }}
                onBlur={() => { focusedRef.current = false; }}
                className="relative flex items-center justify-center w-6 h-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-[3px] rounded-full"
              >
                <span className={cn(
                  'block transition-all duration-300',
                  active ? 'w-6 h-2 rounded-full bg-[var(--color-gold-500)]' : 'w-2 h-2 rounded-full bg-[var(--color-ivory)]/45'
                )} />
              </button>
            );
          })}
        </div>
        <span className="text-[var(--color-ivory)]/70 text-sm font-[var(--font-label)] tabular-nums tracking-wide select-none">
          {padZero(activeIndex + 1)} / {padZero(N)}
        </span>
      </div>

      {/* ── MOBILE CONTROLS ── */}
      <div className="carousel-mobile-controls md:hidden relative z-[120] flex items-center justify-center gap-1.5 px-2 py-3">
        <button type="button" aria-label="Previous category" onClick={() => goBy(-1, true)} onFocus={() => { focusedRef.current = true; }} onBlur={() => { focusedRef.current = false; }} className="carousel-arrow carousel-mobile-arrow flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-2">
          <ChevronLeft size={16} aria-hidden />
        </button>
        <div role="tablist" aria-label="Choose a category" className="flex items-center gap-0.5">
          {CATEGORIES.map((c, i) => {
            const active = i === activeIndex;
            return (
              <button
                key={c.slug} role="tab" aria-selected={active}
                aria-label={`${c.number} ${c.title}`}
                onClick={() => goToIndex(i, true)}
                className="carousel-mobile-dot relative flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-[2px] rounded-full"
              >
                <span className={cn('block rounded-full transition-all duration-300', active ? 'w-2 h-2 bg-[var(--color-ivory)]' : 'w-[6px] h-[6px] bg-[var(--color-ivory)]/45')} />
              </button>
            );
          })}
        </div>
        <button type="button" aria-label="Next category" onClick={() => goBy(1, true)} onFocus={() => { focusedRef.current = true; }} onBlur={() => { focusedRef.current = false; }} className="carousel-arrow carousel-mobile-arrow flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-2">
          <ChevronRight size={16} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={paused ? 'Play category carousel' : 'Pause category carousel'}
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--color-ivory)]/90 text-[var(--color-maroon-700)] hover:bg-[var(--color-ivory)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ivory)] focus-visible:outline-offset-2 ml-1"
        >
          {paused ? <Play size={11} aria-hidden /> : <Pause size={11} aria-hidden />}
        </button>
      </div>

      {/* ── ROW 4: DESKTOP PANEL ── */}
      <div
        onMouseEnter={() => { hoverPanelRef.current = true; }}
        onMouseLeave={() => { hoverPanelRef.current = false; }}
        className={cn(
          'carousel-panel carousel-panel-desktop hidden md:block relative z-[130] mx-auto w-[min(100%-48px,1200px)]',
          'rounded-[16px] bg-[rgba(248,243,234,0.94)] border border-[var(--color-line)] shadow-[var(--shadow-soft)]',
          'transition-[opacity,transform] duration-[850ms]',
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        )}
        style={{ transitionDelay: '150ms', transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)' }}
      >
        <div key={activeCategory.slug} className="carousel-panel-fade">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex items-baseline gap-3 flex-1">
              <p className="font-[var(--font-display)] text-[20px] text-[var(--color-walnut-700)] leading-tight whitespace-nowrap shrink-0">
                <span className="text-[var(--color-gold-500)] mr-1.5">{activeCategory.number}</span>
                {activeCategory.title}
              </p>
              {!isShort && (
                <p className="text-[13px] text-[var(--color-ink-muted)] truncate min-w-0">{activeCategory.oneLine}</p>
              )}
            </div>
            <Link
              href={`/products/${activeCategory.slug}`}
              className="header-cta shrink-0 inline-flex items-center justify-center gap-2 rounded-[10px] bg-[var(--color-maroon-700)] text-[var(--color-ivory)] text-sm font-semibold px-5 h-11 hover:bg-[var(--color-maroon-900)] transition-colors cursor-pointer"
            >
              Open {activeCategory.title}
              <span aria-hidden className="header-cta-chip"><ArrowUpRight size={13} strokeWidth={2.5} /></span>
            </Link>
          </div>
          <div className="carousel-panel-groups-wrap mt-3 pt-3 border-t border-[var(--color-line)]">
            <ul className="carousel-groups flex gap-x-6 overflow-hidden">
              {activeCategory.groups.map((g) => (
                <li key={g.slug} className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-[var(--color-walnut-700)] truncate">{g.name}</span>
                  {!isShort && (
                    <span className="block text-[12px] text-[var(--color-ink-muted)] truncate">{g.variants.slice(0, 2).join(', ')}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── MOBILE PANEL ── */}
      <div
        onMouseEnter={() => { hoverPanelRef.current = true; }}
        onMouseLeave={() => { hoverPanelRef.current = false; }}
        className={cn(
          'carousel-panel md:hidden relative z-[130] mx-3 mb-6',
          'rounded-[17px] bg-[rgba(248,243,234,0.94)] p-4 transition-[opacity,transform] duration-[850ms]',
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        )}
        style={{ transitionDelay: '150ms', transitionTimingFunction: 'cubic-bezier(.22,1,.36,1)' }}
      >
        <div key={activeCategory.slug} className="carousel-panel-fade">
          <p className="font-[var(--font-display)] text-[20px] text-[var(--color-walnut-700)] leading-tight">
            <span className="text-[var(--color-gold-500)] mr-2">{activeCategory.number}</span>
            {activeCategory.title}
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-ink-muted)] line-clamp-2">{activeCategory.oneLine}</p>
          <Link
            href={`/products/${activeCategory.slug}`}
            className="mt-3 flex items-center justify-center gap-2 rounded-[10px] bg-[var(--color-maroon-700)] text-[var(--color-ivory)] text-sm font-semibold h-12 hover:bg-[var(--color-maroon-900)] transition-colors cursor-pointer"
          >
            Open {activeCategory.title}
            <span aria-hidden className="header-cta-chip"><ArrowUpRight size={13} strokeWidth={2.5} /></span>
          </Link>
        </div>
      </div>

      {/* Mobile bottom padding */}
      <div className="md:hidden pb-6" />

      <ul className="sr-only">
        {CATEGORIES.map((c) => (
          <li key={c.slug}><Link href={`/products/${c.slug}`}>{c.number} {c.title}</Link></li>
        ))}
      </ul>
      <div ref={liveRef} aria-live="polite" className="sr-only" />
    </section>
  );
}
