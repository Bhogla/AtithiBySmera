'use client';
import { useRef, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { useFrameSequence } from '@/lib/useFrameSequence';
import { HERO_CHAPTERS, HERO_ARIA_LABEL, PROGRESS_DOTS } from '@/data/heroJourney';
import { HeroPins, HeroPinDebugOverlay } from './HeroPins';

import manifestData from '../../../public/room-build/manifest.json';

const HEADER_HEIGHT_DESKTOP = 76;
const HEADER_HEIGHT_MOBILE = 68;
const WRAPPER_HEIGHT_DESKTOP = '800vh';
const WRAPPER_HEIGHT_MOBILE = '700vh';

export function RoomJourneyHero() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [jsReady, setJsReady] = useState(false);

  useEffect(() => {
    setJsReady(true);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (!jsReady || reducedMotion) {
    return <HomeHeroStatic />;
  }

  return <ScrollHero />;
}

function ScrollHero() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [debug, setDebug] = useState(false);
  const [debugCoords, setDebugCoords] = useState<string | null>(null);
  const [headerHeight, setHeaderHeight] = useState(HEADER_HEIGHT_DESKTOP);

  useEffect(() => {
    setHeaderHeight(window.innerWidth < 768 ? HEADER_HEIGHT_MOBILE : HEADER_HEIGHT_DESKTOP);
    try { setDebug(new URLSearchParams(window.location.search).get('debug') === 'pins'); } catch {}
  }, []);

  const chapters = HERO_CHAPTERS.map(ch => ({ id: ch.id, holdShare: ch.holdShare }));
  const { activeChapter, progress, isMobile } = useFrameSequence({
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
    const segments = buildSimpleProgress(chapters, manifestData);
    // Find the hold segment for this chapter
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
  const showClosing = activeChapter === HERO_CHAPTERS.length - 1 && progress > 0.92;

  return (
    <div
      ref={wrapperRef}
      style={{ height: isMobile ? WRAPPER_HEIGHT_MOBILE : WRAPPER_HEIGHT_DESKTOP }}
      className="relative"
    >
      <div
        className="sticky top-0 w-full overflow-hidden relative"
        style={{ height: `100svh` }}
      >
        {/* Poster fallback shown before canvas draws */}
        <div className="absolute inset-0">
          <Image
            src={isMobile ? '/room-build/poster-mobile.webp' : '/room-build/poster-desktop.webp'}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        {/* Canvas */}
        <div
          className="absolute left-0 right-0 bottom-0"
          style={{ top: `${headerHeight}px` }}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={HERO_ARIA_LABEL}
            className="w-full h-full object-cover"
          />

          {/* Concept chip */}
          <div className="absolute right-3 top-3 z-20">
            <ConceptChip />
          </div>

          {/* Chapter text overlay */}
          <ChapterOverlay
            chapter={currentChapter}
            showClosing={showClosing}
            isMobile={isMobile}
          />

          {/* Pins */}
          {currentChapter.pins.length > 0 && (
            <HeroPins
              pins={currentChapter.pins}
              visible={true}
              isMobile={isMobile}
              mobileCrop={manifestData.mobile.crop}
            />
          )}

          {/* Debug overlay */}
          {debug && (
            <>
              <HeroPinDebugOverlay onCapture={(x, y) => setDebugCoords(`x: ${x.toFixed(1)}, y: ${y.toFixed(1)}`)} />
              {debugCoords && (
                <div className="absolute top-12 left-3 bg-black text-white px-2 py-1 text-xs rounded z-50">
                  Copied: {debugCoords}
                </div>
              )}
              <div className="absolute bottom-12 left-3 bg-black/80 text-white px-2 py-1 text-xs rounded z-50">
                Chapter: {activeChapter + 1} ({currentChapter.id}) | Progress: {(progress * 100).toFixed(1)}% | Mobile: {String(isMobile)}
              </div>
            </>
          )}

          {/* Progress dots */}
          <ProgressDots
            active={activeChapter}
            onSelect={scrollToChapter}
          />

          {/* Skip intro */}
          <button
            onClick={skipToContent}
            className="absolute bottom-4 right-4 z-20 text-[11px] font-semibold text-[var(--color-ivory)] bg-[var(--color-walnut-700)]/60 backdrop-blur-sm px-3 py-1.5 rounded-full hover:bg-[var(--color-walnut-700)]/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)]"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}

function ChapterOverlay({
  chapter,
  showClosing,
  isMobile,
}: {
  chapter: (typeof HERO_CHAPTERS)[0];
  showClosing: boolean;
  isMobile: boolean;
}) {
  const isK1 = chapter.id === 'k1';
  const isK6 = chapter.id === 'k6';

  if (isK1) {
    return (
      <div className={cn(
        'absolute z-10 px-5 md:px-10 transition-opacity duration-500',
        isMobile ? 'top-4 left-0 right-0' : 'top-[8%] left-0 right-0',
      )}>
        {/* Light scrim behind text in the sky area */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[rgba(255,255,255,0.35)] to-transparent rounded-xl" />
        <div className="max-w-2xl">
          {chapter.kicker && (
            <div className="flex items-center gap-3 mb-4">
              <span className="rule-gold" />
              <Kicker>{chapter.kicker}</Kicker>
            </div>
          )}
          <h1 className="text-[clamp(1.75rem,4.5vw,3.25rem)] leading-[1.1] font-[var(--font-display)] text-[#3E100F] max-w-[16ch]">
            {chapter.heading}
          </h1>
          {chapter.line && (
            <p className="mt-3 text-[clamp(0.9rem,1.8vw,1.1rem)] text-[var(--color-walnut-700)] max-w-[48ch]">
              {chapter.line}
            </p>
          )}
          {chapter.showButtons && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/contact" size="lg">Get a quotation</Button>
              <Button href="/catalogue" variant="secondary" size="lg">Download catalogue</Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'absolute z-10 transition-opacity duration-500',
      isMobile ? 'bottom-16 left-4 right-4' : 'bottom-20 left-8 right-8',
    )}>
      {showClosing && isK6 ? (
        <div className="text-center">
          <p className="text-[clamp(1.25rem,3vw,2rem)] font-[var(--font-display)] text-[var(--color-ivory)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
            {chapter.closingLine}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 justify-center">
            <Button href="/contact" size="lg">Get a quotation</Button>
            <Button href="/catalogue" variant="secondary" size="lg">Download catalogue</Button>
          </div>
        </div>
      ) : (
        <div>
          {chapter.heading && (
            <p className="text-[clamp(1.1rem,2.5vw,1.75rem)] font-[var(--font-display)] text-[var(--color-ivory)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
              {chapter.heading}
            </p>
          )}
          {chapter.line && !chapter.heading && (
            <p className="text-[clamp(0.85rem,1.6vw,1.1rem)] text-[var(--color-ivory)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] font-medium">
              {chapter.line}
            </p>
          )}
          {chapter.line && chapter.heading && (
            <p className="mt-1 text-[clamp(0.8rem,1.4vw,0.95rem)] text-[var(--color-ivory)]/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
              {chapter.line}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ProgressDots({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  return (
    <nav
      aria-label="Hero chapters"
      className="absolute right-3 md:right-5 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3"
    >
      {PROGRESS_DOTS.map((dot, i) => (
        <button
          key={dot.id}
          onClick={() => onSelect(i)}
          aria-label={`${dot.number}. ${dot.label}`}
          aria-current={active === i ? 'step' : undefined}
          title={dot.label}
          className={cn(
            'w-2.5 h-2.5 rounded-full border transition-all duration-300 cursor-pointer',
            'focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2',
            active === i
              ? 'bg-[var(--color-gold-500)] border-[var(--color-gold-500)] scale-125'
              : 'bg-[var(--color-ivory)]/50 border-[var(--color-ivory)]/70 hover:bg-[var(--color-gold-300)]',
          )}
        />
      ))}
    </nav>
  );
}

// Helper to build progress segments (duplicated from hook for scrollToChapter)
function buildSimpleProgress(chapters: { id: string; holdShare: number }[], manifest: typeof manifestData) {
  const totalHold = chapters.reduce((s, c) => s + c.holdShare, 0);
  const chapterFrames = manifest.chapters;
  const segments: { scrollStart: number; scrollEnd: number; isHold: boolean }[] = [];
  let scrollPos = 0;

  for (let i = 0; i < chapterFrames.length; i++) {
    const ch = chapters[i];
    const mch = chapterFrames[i];
    const nextMch = chapterFrames[i + 1];

    segments.push({ scrollStart: scrollPos, scrollEnd: scrollPos + ch.holdShare, isHold: true });
    scrollPos += ch.holdShare;

    if (nextMch) {
      const transFrameCount = nextMch.frame - mch.frame;
      const totalTransFrames = chapterFrames.slice(0, -1).reduce((s, a, j) => {
        const b = chapterFrames[j + 1];
        return s + (b ? b.frame - a.frame : 0);
      }, 0);
      const transShare = totalTransFrames > 0
        ? (1 - totalHold) * (transFrameCount / totalTransFrames)
        : 0.01;
      segments.push({ scrollStart: scrollPos, scrollEnd: scrollPos + transShare, isHold: false });
      scrollPos += transShare;
    }
  }

  const scale = 1 / scrollPos;
  for (const seg of segments) {
    seg.scrollStart *= scale;
    seg.scrollEnd *= scale;
  }
  return segments;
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
