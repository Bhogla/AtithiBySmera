'use client';
import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { useFrameSequence } from '@/lib/useFrameSequence';
import { HERO_CHAPTERS, HERO_ARIA_LABEL, PROGRESS_DOTS } from '@/data/heroJourney';
import { HeroPins, HeroPinDebugOverlay } from './HeroPins';

import manifestData from '../../../public/room-build/manifest.json';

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
  const [headerHeight, setHeaderHeight] = useState(76);

  useEffect(() => {
    setHeaderHeight(window.innerWidth < 768 ? 68 : 76);
    try { setDebug(new URLSearchParams(window.location.search).get('debug') === 'pins'); } catch {}
  }, []);

  const chapters = useMemo(() => HERO_CHAPTERS.map(ch => ({ id: ch.id, holdShare: ch.holdShare, focusY: ch.focusY })), []);
  const { activeChapter, progress, isMobile, coverTransform } = useFrameSequence({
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

  const srcDims = isMobile
    ? { w: manifestData.mobile.width, h: manifestData.mobile.height }
    : { w: manifestData.desktop.width, h: manifestData.desktop.height };

  return (
    <div
      ref={wrapperRef}
      style={{ height: isMobile ? WRAPPER_HEIGHT_MOBILE : WRAPPER_HEIGHT_DESKTOP }}
      className="relative"
    >
      {/* Sticky hero box: starts right below the header, fills the rest of the viewport */}
      <div
        className="sticky w-full overflow-hidden relative"
        style={{
          top: `var(--header-h)`,
          height: `calc(100svh - var(--header-h))`,
        }}
      >
        {/* Poster fallback */}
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

        {/* Canvas — fills the entire sticky box */}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={HERO_ARIA_LABEL}
          className="absolute inset-0 w-full h-full"
        />

        {/* Scrims — start at the very top of the box */}
        <div className="absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-[rgba(42,30,26,0.50)] via-[rgba(42,30,26,0.18)] to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[rgba(42,30,26,0.50)] to-transparent pointer-events-none" />

        {/* Concept chip — keep out of right safe zone */}
        <div className="absolute top-3 z-20 hidden md:block" style={{ right: '96px' }}>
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
            visible={!showClosing}
            isMobile={isMobile}
            mobileCrop={manifestData.mobile.crop}
            coverTransform={coverTransform}
            srcWidth={srcDims.w}
            srcHeight={srcDims.h}
          />
        )}

        {/* Debug overlay */}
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
              Chapter: {activeChapter + 1} ({currentChapter.id}) | Progress: {(progress * 100).toFixed(1)}% | Mobile: {String(isMobile)}
            </div>
          </>
        )}

        {/* Progress dots — keep out of right safe zone */}
        <ProgressDots
          active={activeChapter}
          onSelect={scrollToChapter}
        />

        {/* Skip intro — bottom-left, above chapter text */}
        <button
          onClick={skipToContent}
          className="absolute bottom-6 left-6 z-20 text-[11px] font-semibold text-[var(--color-ivory)] bg-[var(--color-walnut-700)]/60 backdrop-blur-sm px-3 py-1.5 rounded-full hover:bg-[var(--color-walnut-700)]/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] flex items-center gap-1.5"
        >
          Skip intro <span aria-hidden>&#8595;</span>
        </button>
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
        isMobile ? 'top-4 left-0 right-[88px]' : 'top-[6%] left-0 right-[88px]',
      )}>
        <div className="max-w-2xl">
          {chapter.kicker && (
            <div className="flex items-center gap-3 mb-4">
              <span className="rule-gold" />
              <Kicker className="!text-[var(--color-gold-300)]">{chapter.kicker}</Kicker>
            </div>
          )}
          <h1 className="text-[clamp(1.75rem,4.5vw,3.25rem)] leading-[1.1] font-[var(--font-display)] text-[#3E100F] drop-shadow-[0_1px_6px_rgba(248,243,234,0.4)] max-w-[16ch]">
            {chapter.heading}
          </h1>
          {chapter.line && (
            <p className="mt-3 text-[clamp(0.9rem,1.8vw,1.1rem)] text-[var(--color-walnut-700)] drop-shadow-[0_1px_3px_rgba(248,243,234,0.3)] max-w-[48ch]">
              {chapter.line}
            </p>
          )}
          {chapter.showButtons && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/contact" size="lg">Get a quotation</Button>
              <Button href="/catalogue" variant="outline-light" size="lg">Download catalogue</Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'absolute z-10 transition-opacity duration-500',
      isMobile ? 'bottom-20 left-4 right-[88px]' : 'bottom-16 left-8 right-[96px]',
    )}>
      {showClosing && isK6 ? (
        <div className={isMobile ? '' : ''}>
          <p className="font-[var(--font-display)] text-[var(--color-ivory)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]" style={{ fontSize: 'clamp(1.25rem, 3vw, 2rem)' }}>
            {chapter.closingLine}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button href="/contact" size="lg">Get a quotation</Button>
            <Button href="/catalogue" variant="outline-light" size="lg">Download catalogue</Button>
          </div>
        </div>
      ) : (
        <div>
          {chapter.heading && (
            <p className="font-[var(--font-display)] text-[var(--color-ivory)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.5rem)' }}>
              {chapter.heading}
            </p>
          )}
          {chapter.line && !chapter.heading && (
            <p className="font-[var(--font-display)] text-[var(--color-ivory)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.5rem)' }}>
              {chapter.line}
            </p>
          )}
          {chapter.line && chapter.heading && (
            <p className="mt-1 text-[clamp(0.85rem, 1.4vw, 1rem)] text-[var(--color-ivory)]/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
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
      className="absolute top-1/2 -translate-y-1/2 z-20 flex flex-col gap-4"
      style={{ right: '96px' }}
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
              'group relative flex items-center justify-center transition-all duration-300 cursor-pointer',
              'focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2',
              isActive ? 'w-8 h-8' : 'w-3.5 h-3.5',
            )}
          >
            {isActive ? (
              <span className="w-8 h-8 rounded-full bg-[var(--color-gold-500)] shadow-[0_2px_8px_rgba(0,0,0,0.3)] flex items-center justify-center text-[11px] font-bold text-[var(--color-maroon-900)]" style={{ fontFamily: 'var(--font-label)' }}>
                {dot.number}
              </span>
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-[var(--color-ivory)] bg-[var(--color-ivory)]/30 shadow-[0_1px_4px_rgba(0,0,0,0.3)] group-hover:bg-[var(--color-gold-300)] group-hover:border-[var(--color-gold-300)] transition-colors" />
            )}
          </button>
        );
      })}
    </nav>
  );
}

function buildSimpleProgress(chapters: { id: string; holdShare: number; focusY: number }[], manifest: typeof manifestData) {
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
