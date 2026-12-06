'use client';
import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { useFrameSequence, buildHeroSegments } from '@/lib/useFrameSequence';
import { HERO_CHAPTERS, HERO_ARIA_LABEL, PROGRESS_DOTS } from '@/data/heroJourney';
import { getHeroViewportInset, LG_BREAKPOINT } from '@/lib/heroLayout';
import { HeroPinDebugOverlay } from './HeroPins';
import { HeroHeading, HeroScrim } from './HeroHeading';

import manifestData from '../../../public/room-build/manifest.json';

// Tuned (not the brief's ballpark 900vh/650vh) so the worst-case tested viewport
// (1440x700 desktop, 390x844 mobile) stays at or under ~10 frames per 100px of scroll --
// see scratch/frame-density.mjs for the full per-viewport breakdown.
const WRAPPER_HEIGHT_DESKTOP = '950vh';
const WRAPPER_HEIGHT_MOBILE = '850vh';

export function RoomJourneyHero() {
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (reducedMotion) return <HomeHeroStatic />;

  return <ScrollHero />;
}

function ScrollHero() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [debug, setDebug] = useState(false);
  const [debugCoords, setDebugCoords] = useState<string | null>(null);
  const [headerHeight, setHeaderHeight] = useState(80);

  const [perfDebug, setPerfDebug] = useState(false);
  const [perfStats, setPerfStats] = useState<typeof window.__heroStats>(undefined);

  useEffect(() => {
    const updateInset = () => setHeaderHeight(getHeroViewportInset(window.innerWidth));
    updateInset();
    window.addEventListener('resize', updateInset);
    try {
      const d = new URLSearchParams(window.location.search).get('debug');
      setDebug(d === 'pins');
      setPerfDebug(d === 'perf');
    } catch {}
    return () => window.removeEventListener('resize', updateInset);
  }, []);

  useEffect(() => {
    if (!perfDebug) return;
    const id = setInterval(() => setPerfStats(window.__heroStats ? { ...window.__heroStats } : undefined), 300);
    return () => clearInterval(id);
  }, [perfDebug]);

  const chapters = useMemo(() => HERO_CHAPTERS.map(ch => ({ id: ch.id, holdShare: ch.holdShare, focusY: ch.focusY })), []);
  const { activeChapter, progress, isMobile, coverTransform, textChapter, canvasReady } = useFrameSequence({
    manifest: manifestData,
    chapters,
    wrapperRef,
    canvasRef,
    headerHeight,
  });

  const skipToContent = useCallback(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const target = wrapper.offsetTop + wrapper.offsetHeight;
    window.scrollTo({ top: target, behavior: 'smooth' });
  }, []);

  const scrollToChapter = useCallback((chapterIdx: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const viewH = window.innerHeight - headerHeight;
    const scrollRange = wrapper.offsetHeight - viewH;
    const segments = buildHeroSegments(chapters, manifestData);
    let holdIdx = 0;
    for (const seg of segments) {
      if (seg.isHold) {
        if (holdIdx === chapterIdx) {
          const targetScroll = wrapper.offsetTop - headerHeight + seg.scrollStart * scrollRange;
          window.scrollTo({ top: targetScroll, behavior: 'smooth' });
          return;
        }
        holdIdx++;
      }
    }
  }, [chapters, headerHeight]);

  const currentChapter = HERO_CHAPTERS[activeChapter];

  const srcDims = isMobile
    ? { w: manifestData.mobile.width, h: manifestData.mobile.height }
    : { w: manifestData.desktop.width, h: manifestData.desktop.height };

  // Hide floating CTA buttons on mobile while the hero is in view
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const cls = 'hero-active';
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) document.body.classList.add(cls);
        else document.body.classList.remove(cls);
      },
      { threshold: 0.01 },
    );
    obs.observe(wrapper);
    return () => { obs.disconnect(); document.body.classList.remove(cls); };
  }, []);

  return (
    <div
      ref={wrapperRef}
      data-hero-wrapper
      style={{ height: isMobile ? WRAPPER_HEIGHT_MOBILE : WRAPPER_HEIGHT_DESKTOP }}
      className="hero-wrapper relative"
    >
      {/*
        Below lg: sticky box starts right below the header (unchanged from before).
        At lg+: the header overlays the hero (see .hero-wrapper's negative margin in
        globals.css), so this box becomes the "frame" -- ivory, rounded, padded, inset
        from the viewport edge -- with the actual media living in the inner box below it.
      */}
      <div
        className={cn(
          'sticky w-full overflow-hidden relative',
          'bg-[var(--color-maroon-900)]',
          'top-[var(--header-h)] h-[calc(100svh-var(--header-h))]',
          'lg:top-0 lg:h-[calc(100svh-var(--hero-frame-margin))]',
          'lg:w-[calc(100%-2*var(--hero-frame-margin))] lg:mx-[var(--hero-frame-margin)]',
          'lg:bg-[var(--color-ivory)] lg:rounded-[var(--hero-frame-radius)] lg:p-[var(--hero-frame-pad)]',
        )}
        style={{ willChange: 'transform', contain: 'layout paint size', transform: 'translateZ(0)' }}
      >
        {/* Inner media box: everything below is positioned relative to THIS, not the
            outer frame, so the 10px frame padding at lg+ is respected automatically. */}
        <div className="relative w-full h-full overflow-hidden bg-[var(--color-maroon-900)] lg:rounded-[var(--hero-media-radius)]">
          {/* Media area: full box on desktop; top 58% on phones */}
          <div className="absolute inset-x-0 top-0 h-[58%] md:inset-0 md:h-full">
            <div className="absolute inset-0">
              <Image
                src={isMobile ? '/room-build/poster-mobile.webp' : '/room-build/poster-desktop.webp'}
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: `center ${(HERO_CHAPTERS[0].focusY * 100)}%` }}
              />
            </div>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={HERO_ARIA_LABEL}
              className={cn(
                'absolute inset-0 w-full h-full transition-opacity duration-300',
                canvasReady ? 'opacity-100' : 'opacity-0',
              )}
              style={{ willChange: 'transform', contain: 'layout paint size', transform: 'translateZ(0)' }}
            />
            {/* Concept chip: below the right tab at lg+ (the tab occupies the top 80px) */}
            <div className="absolute top-3 left-3 z-20 md:left-auto md:right-6 lg:right-6 lg:top-[92px]">
              <ConceptChip />
            </div>
          </div>

          {/* Desktop: maroon scrim + shared heading */}
          <div className="hidden md:block">
            {HERO_CHAPTERS.map((ch, i) => (
              <HeroScrim key={`scrim-${ch.id}`} chapter={ch} visible={textChapter === i} />
            ))}
            {HERO_CHAPTERS.map((ch, i) => (
              <HeroHeading key={ch.id} chapter={ch} visible={textChapter === i} />
            ))}
          </div>

          {/* Phone: solid text panel under the video */}
          <MobileChapterPanel chapter={currentChapter} index={activeChapter} />

          {/* Debug overlay (?debug=pins) */}
          {debug && (
            <>
              <HeroPinDebugOverlay
                onCapture={(x, y) => setDebugCoords(`x: ${x.toFixed(1)}, y: ${y.toFixed(1)}`)}
                coverTransform={coverTransform}
                srcWidth={srcDims.w}
                srcHeight={srcDims.h}
              />
              {debugCoords && (
                <div className="absolute top-12 left-3 bg-black text-white px-2 py-1 text-xs rounded z-50">
                  Copied: {debugCoords}
                </div>
              )}
              <div className="absolute bottom-12 left-3 bg-black/80 text-white px-2 py-1 text-xs rounded z-50">
                Ch: {activeChapter + 1} ({currentChapter.id}) | Pr: {(progress * 100).toFixed(1)}% | Txt: {textChapter} | Mob: {String(isMobile)}
              </div>
            </>
          )}

          {/* Perf debug overlay (?debug=perf) */}
          {perfDebug && perfStats && (
            <div className="absolute top-12 left-3 z-50 bg-black/80 text-white px-2 py-1.5 text-[11px] leading-snug rounded font-mono">
              drawn {perfStats.drawn} · fallback {perfStats.fallbackDraws} · missed {perfStats.missedFrames}
              <br />
              queue {perfStats.queueLength} · resident {perfStats.residentBitmaps} · fetched {perfStats.loadedFiles}
            </div>
          )}

          {/* Progress dots: desktop only */}
          <ProgressDots active={activeChapter} onSelect={scrollToChapter} />

          {/* Skip intro: desktop only, bottom-left */}
          <button
            onClick={skipToContent}
            className="absolute bottom-6 left-6 z-20 hidden md:flex text-[11px] font-semibold text-[var(--color-ivory)] bg-[var(--color-walnut-700)]/75 px-3 py-1.5 rounded-full hover:bg-[var(--color-walnut-700)]/90 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] items-center gap-1.5"
          >
            Skip intro <span aria-hidden>&#8595;</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Shared text helper ───────────────────────────────────────────────── */

type Chapter = (typeof HERO_CHAPTERS)[0];

function chapterCopy(chapter: Chapter, isLast: boolean) {
  const closing = isLast && chapter.closingLine;
  return {
    title: closing ? chapter.closingLine : chapter.heading ?? chapter.line,
    sub: closing ? chapter.line : chapter.heading ? chapter.line : undefined,
  };
}

function MobileChapterPanel({ chapter, index }: { chapter: Chapter; index: number }) {
  const isFirst = index === 0;
  const isLast = index === HERO_CHAPTERS.length - 1;
  const { title, sub } = chapterCopy(chapter, isLast);
  const Title = isFirst ? 'h1' : 'p';

  return (
    <div className="absolute inset-x-0 bottom-0 h-[42%] md:hidden bg-[var(--color-maroon-900)] px-5 pt-4 pb-5 flex flex-col">
      {/* progress bar */}
      <div className="flex items-center gap-3 mb-3" aria-hidden>
        <div className="flex flex-1 gap-1.5">
          {HERO_CHAPTERS.map((c, i) => (
            <span
              key={c.id}
              className={cn(
                'h-[3px] flex-1 rounded-full transition-colors duration-300',
                i <= index ? 'bg-[var(--color-gold-500)]' : 'bg-white/20',
              )}
            />
          ))}
        </div>
        <span
          className="text-[10px] font-semibold tracking-[0.18em] text-[var(--color-gold-300)] shrink-0"
          style={{ fontFamily: 'var(--font-label)' }}
        >
          {String(index + 1).padStart(2, '0')} / {String(HERO_CHAPTERS.length).padStart(2, '0')}
        </span>
      </div>

      <div key={chapter.id} className="hero-panel-in min-w-0">
        {chapter.kicker && (
          <p
            className="mb-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--color-gold-300)]"
            style={{ fontFamily: 'var(--font-label)' }}
          >
            {chapter.kicker}
          </p>
        )}
        <Title className="font-[var(--font-display)] text-[var(--color-ivory)] leading-[1.12] text-[clamp(1.4rem,5vw,1.7rem)]">
          {title}
        </Title>
        {sub && <p className="mt-1.5 text-[0.88rem] leading-relaxed text-[var(--color-ivory)]/85 line-clamp-2">{sub}</p>}
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button href="/contact" size="md">Get a quotation</Button>
          {isLast && <Button href="/catalogue" variant="outline-light" size="md">Catalogue</Button>}
        </div>
      </div>
    </div>
  );
}

function ProgressDots({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  return (
    <nav
      aria-label="Hero chapters"
      className="absolute top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col items-center gap-3 right-5 lg:right-8"
    >
      {PROGRESS_DOTS.map((dot, i) => {
        const isActive = active === i;
        return (
          <button
            key={dot.id}
            onClick={() => onSelect(i)}
            aria-label={`${dot.number}. ${dot.label}`}
            aria-current={isActive ? 'step' : undefined}
            title={dot.label}
            className={cn(
              'group relative flex items-center justify-center cursor-pointer',
              'focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2',
              'w-5 h-5',
            )}
          >
            <span
              className={cn(
                'block rounded-full transition-all duration-300',
                isActive
                  ? 'w-2 h-2 bg-[var(--color-ivory)] shadow-[0_0_6px_rgba(248,243,234,0.6)]'
                  : 'w-1.5 h-1.5 bg-[var(--color-ivory)]/40 group-hover:bg-[var(--color-ivory)]/70',
              )}
            />
          </button>
        );
      })}
    </nav>
  );
}

export function HomeHeroStatic() {
  return (
    <section className="band-ivory">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-11 md:pt-16 pb-11 md:pb-16 grid gap-10 md:gap-14 md:grid-cols-[1.08fr_1fr] md:items-center">
        <div>
          <div className="flex items-center gap-3 mb-5">
            <span className="rule-gold" />
            <Kicker>Atithi by SMERA · Hotel room interiors</Kicker>
          </div>
          <h1 className="max-w-[16ch]">Every room, ready for the best.</h1>
          <p className="mt-5 text-[17px] text-[var(--color-ink-muted)] max-w-[52ch]">
            We supply and install everything a hotel room needs, from floor to ceiling.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact" size="lg">Get a quotation</Button>
            <Button href="/catalogue" variant="secondary" size="lg">Download catalogue</Button>
          </div>
        </div>
        <div className="relative" style={{ aspectRatio: '16 / 9' }}>
          <Image
            src="/room-build/poster-desktop.webp"
            alt="Concept visualisation: a hotel at dusk, warm lighting, mountain backdrop."
            fill
            priority
            sizes="(min-width:1024px) 520px, (min-width:640px) 64vw, 92vw"
            className="object-cover rounded-[14px]"
          />
          <div className="absolute left-3 bottom-3 z-10"><ConceptChip /></div>
        </div>
      </div>
    </section>
  );
}
