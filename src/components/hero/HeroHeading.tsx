'use client';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { HERO_CHAPTERS } from '@/data/heroJourney';
import type { HeroChapter } from '@/data/heroJourney';

function chapterCopy(chapter: HeroChapter) {
  const isLast = chapter.id === HERO_CHAPTERS[HERO_CHAPTERS.length - 1].id;
  const closing = isLast && chapter.closingLine;
  return {
    title: closing ? chapter.closingLine : chapter.heading ?? chapter.line,
    sub: closing ? chapter.line : chapter.heading ? chapter.line : undefined,
  };
}

/* K1 keeps its original top-center dark-maroon-on-sky style. */
const K1_HEADING: React.CSSProperties = {
  fontFamily: 'var(--font-display)',
  fontWeight: 600,
  fontSize: 'clamp(2rem, 3.5vw, 3.25rem)',
  letterSpacing: '-0.005em',
  color: '#3E100F',
  textShadow: '0 0 22px rgba(248,243,234,0.95), 0 0 6px rgba(248,243,234,0.8)',
};

const K1_SUB: React.CSSProperties = {
  fontSize: 'clamp(0.95rem, 1.2vw, 1.1rem)',
  color: 'var(--color-walnut-700)',
  textShadow: '0 0 22px rgba(248,243,234,0.95), 0 0 6px rgba(248,243,234,0.8)',
};

const K1_KICKER: React.CSSProperties = {
  fontFamily: 'var(--font-label)',
  color: 'var(--color-maroon-700)',
  textShadow: '0 0 22px rgba(248,243,234,0.95), 0 0 6px rgba(248,243,234,0.8)',
};

/* K2-K6: ivory on maroon scrim, bottom-left. */
const HEADING_STYLE: React.CSSProperties = {
  fontFamily: 'var(--font-display)',
  fontWeight: 600,
  fontSize: 'clamp(2rem, 3.5vw, 3.25rem)',
  letterSpacing: '-0.005em',
  color: 'var(--color-ivory)',
  textShadow: '0 2px 18px rgba(62,16,15,.45)',
  maxWidth: '18ch',
};

const SUB_STYLE: React.CSSProperties = {
  fontSize: 'clamp(0.95rem, 1.2vw, 1.1rem)',
  color: 'rgba(248,243,234,0.88)',
  textShadow: '0 1px 10px rgba(62,16,15,.4)',
  maxWidth: '32ch',
};

const KICKER_STYLE: React.CSSProperties = {
  fontFamily: 'var(--font-label)',
  textShadow: '0 1px 8px rgba(62,16,15,.5)',
};

export function HeroHeading({ chapter, visible }: { chapter: HeroChapter; visible: boolean }) {
  const isFirst = chapter.id === HERO_CHAPTERS[0].id;
  const isLast = chapter.id === HERO_CHAPTERS[HERO_CHAPTERS.length - 1].id;
  const { title, sub } = chapterCopy(chapter);
  const Tag = isFirst ? 'h1' : 'p';

  if (isFirst) {
    return (
      <div
        aria-hidden={!visible}
        data-hero-heading={chapter.id}
        className={cn(
          'absolute z-10 flex flex-col items-center text-center',
          'top-[3%] lg:top-[104px] inset-x-0 mx-auto max-w-[min(860px,80vw)] px-6',
          'transition-[opacity,transform] duration-[400ms] ease-out',
          visible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-3 pointer-events-none',
        )}
      >
        {chapter.kicker && (
          <p
            className="mb-2 text-[11px] font-semibold tracking-[0.22em] uppercase"
            style={K1_KICKER}
          >
            {chapter.kicker}
          </p>
        )}
        <Tag
          className="hero-heading leading-[1.08] text-balance"
          style={K1_HEADING}
        >
          {title}
        </Tag>
        {sub && (
          <p className="mt-1.5 font-medium max-w-[72ch]" style={K1_SUB}>
            {sub}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button href="/contact" size="md">Get a quotation</Button>
          <Button href="/catalogue" variant="secondary" size="md">Download catalogue</Button>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden={!visible}
      data-hero-heading={chapter.id}
      className={cn(
        'absolute z-10 flex flex-col items-start text-left',
        'left-12 bottom-[72px]',
        'transition-[opacity,transform] duration-[400ms] ease-out',
        visible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-3 pointer-events-none',
      )}
    >
      {chapter.kicker && (
        <p
          className="mb-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--color-gold-300)]"
          style={KICKER_STYLE}
        >
          {chapter.kicker}
        </p>
      )}
      <Tag
        className="hero-heading leading-[1.08] text-balance"
        style={HEADING_STYLE}
      >
        {title}
      </Tag>
      {sub && (
        <p className="mt-2 font-medium" style={SUB_STYLE}>
          {sub}
        </p>
      )}
      {isLast && (
        <div className="mt-5 flex flex-wrap gap-3">
          <Button href="/contact" size="lg">Get a quotation</Button>
          <Button href="/catalogue" variant="outline-light" size="lg">Download catalogue</Button>
        </div>
      )}
    </div>
  );
}

export function HeroScrim({ chapter, visible }: { chapter: HeroChapter; visible: boolean }) {
  if (chapter.id === HERO_CHAPTERS[0].id) return null;

  const s = chapter.scrim ?? 0.7;
  const c = (a: number) => `rgba(62,16,15,${(a * s).toFixed(3)})`;

  return (
    <div
      className={cn(
        'absolute inset-0 z-[5] pointer-events-none transition-opacity duration-[400ms] ease-out',
        visible ? 'opacity-100' : 'opacity-0',
      )}
      style={{
        background: [
          `radial-gradient(ellipse 65% 60% at 0% 100%, ${c(0.9)} 0%, ${c(0.65)} 25%, ${c(0.3)} 55%, transparent 100%)`,
          `linear-gradient(to top, ${c(0.8)} 0%, ${c(0.55)} 12%, ${c(0.25)} 30%, ${c(0.08)} 45%, transparent 55%)`,
        ].join(', '),
      }}
    />
  );
}
