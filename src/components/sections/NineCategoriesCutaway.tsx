'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { CATEGORIES } from '@/data/categories';

/**
 * Nine tabs (01 to 09) over one isometric room. Hotspot pins on the shown image
 * link to that category's page. Mobile falls back to a plain list of groups.
 */
export function NineCategoriesCutaway() {
  const [idx, setIdx] = useState(0);
  const c = CATEGORIES[idx];

  return (
    <section className="band-ivory">
      <Container className="py-12 md:py-16">
        <SectionHeader
          kicker="One partner, nine categories"
          title="Everything the room needs, under one isometric roof."
          lead="Flip through all nine. Each pin opens that category page."
        />

        <div className="mt-8 flex flex-wrap gap-2 scroll-x-hidden-bar" role="tablist" aria-label="Choose a category">
          {CATEGORIES.map((cat, i) => {
            const active = i === idx;
            return (
              <button
                key={cat.slug}
                role="tab"
                aria-selected={active}
                onClick={() => setIdx(i)}
                className={cn(
                  'min-h-[40px] px-3 rounded-full text-sm font-semibold cursor-pointer transition-colors',
                  'border border-[var(--color-line)]',
                  active
                    ? 'bg-[var(--color-maroon-700)] text-[var(--color-ivory)] border-[var(--color-maroon-700)]'
                    : 'bg-[var(--color-ivory)] text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] hover:border-[var(--color-gold-500)]'
                )}
                style={{ fontFamily: 'var(--font-label)', letterSpacing: '0.04em' }}
              >
                <span className="text-[var(--color-gold-500)] mr-1.5">{cat.number}</span>
                {cat.title}
              </button>
            );
          })}
        </div>

        {/* Desktop/tablet: cutaway image + overlay link-pins. */}
        <div className="mt-6 hidden sm:block relative rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
          <div className="relative aspect-[16/9]">
            <Image src={c.cutaway.image} alt={`Isometric cutaway of a hotel room ${c.title.toLowerCase()}.`} fill priority sizes="(min-width:1024px) 1000px, 92vw" className="object-cover" />
            <div className="absolute left-3 bottom-3 z-10"><ConceptChip /></div>

            {c.cutaway.hotspots.map(h => (
              <Link
                key={h.slug}
                href={`/products/${c.slug}`}
                aria-label={`${c.title}: ${h.label} — open category page`}
                className="absolute group"
                style={{ left: `${h.x}%`, top: `${h.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--color-ivory)] border-2 border-[var(--color-gold-500)] shadow-[0_2px_6px_rgba(0,0,0,0.15)] transition-transform group-hover:scale-110">
                  <span className="block w-1.5 h-1.5 rounded-full bg-[var(--color-maroon-700)]" />
                </span>
                <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-8 whitespace-nowrap rounded-md bg-[var(--color-ink)] text-[var(--color-ivory)] text-[11px] px-2 py-1 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  {h.label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile: list fallback — image + tappable groups. */}
        <div className="mt-6 sm:hidden">
          <div className="relative aspect-[16/10] rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
            <Image src={c.cutaway.image} alt={`Isometric cutaway for ${c.title}.`} fill sizes="92vw" className="object-cover" />
            <div className="absolute left-3 bottom-3 z-10"><ConceptChip /></div>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {c.groups.map(g => (
              <li key={g.slug}>
                <Link
                  href={`/products/${c.slug}#group-${g.slug}`}
                  className="block rounded-[10px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-3 text-[14px] text-[var(--color-walnut-700)]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {g.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Kicker className="!text-[var(--color-ink-muted)]">Showing {c.number} {c.title}</Kicker>
          <Button href={`/products/${c.slug}`} variant="secondary">Open {c.title} →</Button>
        </div>
      </Container>
    </section>
  );
}
