'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { Button } from '@/components/ui/Button';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { BRAND } from '@/data/site';

/**
 * Static arch hero. The right half is intentionally isolated so that Phase 6
 * can swap the <HeroArt /> block for the room-build scroll canvas without
 * touching the left-hand copy column.
 */
export function HomeHero() {
  return (
    <section className="band-ivory">
      <Container className="pt-14 md:pt-20 pb-14 md:pb-24 grid gap-10 md:gap-14 md:grid-cols-[1.08fr_1fr] md:items-center">
        <div>
          <div className="flex items-center gap-3 mb-5">
            <span className="rule-gold" />
            <Kicker>Atithi by SMERA · Hotel room interiors</Kicker>
          </div>
          <h1 className="max-w-[16ch]">From bare walls to the first guest.</h1>
          <p className="mt-5 text-[17px] text-[var(--color-ink-muted)] max-w-[52ch]">
            {BRAND.intro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/quote" size="lg">Get a quotation</Button>
            <Button href="/catalogue/atithi-catalogue.pdf" variant="secondary" size="lg">Download catalogue</Button>
          </div>
        </div>

        {/* Right half, Phase-6 swappable */}
        <HeroArt />
      </Container>
    </section>
  );
}

function HeroArt() {
  return (
    <div className="relative">
      <HeroArch />
    </div>
  );
}

/** Image inside an arch frame with a gold stroke that draws itself on load. */
function HeroArch() {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const len = el.getTotalLength();
    el.style.strokeDasharray = `${len}`;
    el.style.strokeDashoffset = reduce ? '0' : `${len}`;
    if (reduce) return;
    requestAnimationFrame(() => {
      el.style.transition = 'stroke-dashoffset 1800ms cubic-bezier(.22,1,.36,1) 180ms';
      el.style.strokeDashoffset = '0';
    });
  }, []);

  return (
    <div className="relative" style={{ aspectRatio: '4 / 5' }}>
      {/* Arch image */}
      <div className="arch-frame absolute inset-0 overflow-hidden bg-[var(--color-sand)] ring-1 ring-[var(--color-line)]">
        <Image
          src="/images/concepts/mountain-resort-suite.webp"
          alt="Concept of a hotel suite with a mountain view through the window, warm wood and soft gold accents."
          fill priority
          sizes="(min-width:1024px) 520px, (min-width:640px) 64vw, 92vw"
          className="object-cover"
        />
        <div className="absolute left-3 bottom-3 z-10"><ConceptChip /></div>
      </div>
      {/* Thin gold arch outline, drawn on load */}
      <svg
        viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden
        className="absolute -inset-[6px] w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none"
      >
        <path
          ref={pathRef}
          d="M 2 125 L 2 37 C 2 18 24 2 50 2 C 76 2 98 18 98 37 L 98 125"
          fill="none"
          stroke="var(--color-gold-500)"
          strokeWidth="0.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
