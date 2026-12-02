'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { cn } from '@/lib/cn';
import { CATEGORIES, ZONES, type Category, type Zone } from '@/data/categories';

type ZoneFilter = Zone | 'all';

export function ProductsIndex({ categories }: { categories: Category[] }) {
  const [zone, setZone] = useState<ZoneFilter>('all');

  // Keep the URL in sync. Reads ?zone=xxx on mount; updates on change.
  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      const q = p.get('zone') as ZoneFilter | null;
      if (q && ZONES.some(z => z.id === q)) setZone(q);
    } catch { /* storage or url unavailable */ }
  }, []);

  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      if (zone === 'all') p.delete('zone'); else p.set('zone', zone);
      const url = p.toString() ? `?${p.toString()}` : window.location.pathname;
      window.history.replaceState(null, '', url);
    } catch { /* noop */ }
  }, [zone]);

  const visible = useMemo(() => zone === 'all' ? categories : categories.filter(c => c.zone === zone), [zone, categories]);

  return (
    <Container className="pb-16 md:pb-20">
      {/* Filter chips */}
      <div role="tablist" aria-label="Filter categories by room zone" className="flex flex-wrap gap-2 mb-10">
        {ZONES.map(z => {
          const active = zone === z.id;
          return (
            <button
              key={z.id}
              role="tab"
              aria-selected={active}
              onClick={() => setZone(z.id as ZoneFilter)}
              className={cn(
                'min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors',
                'border border-[var(--color-line)]',
                active
                  ? 'bg-[var(--color-maroon-700)] text-[var(--color-ivory)] border-[var(--color-maroon-700)]'
                  : 'bg-[var(--color-ivory)] text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] hover:border-[var(--color-gold-500)]'
              )}
              style={{ fontFamily: 'var(--font-label)', letterSpacing: '0.04em' }}
            >
              {z.label}
            </button>
          );
        })}
      </div>

      {/* Grid — equal row heights via items-stretch + full-height card chain */}
      <ul data-testid="category-grid" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr items-stretch">
        {visible.map(c => (
          <li key={c.slug} className="h-full">
            <Link
              href={`/products/${c.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--color-line)] bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-rise)] transition-shadow"
            >
              <div className="relative">
                <div className="relative aspect-[4/3] bg-[var(--color-sand)]">
                  <Image
                    src={c.heroImage}
                    alt={`Concept render of a hotel room ${c.title.toLowerCase()}.`}
                    fill
                    sizes="(min-width:1024px) 380px, (min-width:640px) 46vw, 92vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="absolute left-3 bottom-3"><ConceptChip /></div>
              </div>

              {/* Split-style band: maroon number panel on the left, title + line + groups on the right. */}
              <div className="grid grid-cols-[88px_1fr] flex-1 items-stretch">
                <div className="bg-[var(--color-maroon-700)] text-[var(--color-ivory)] flex items-center justify-center py-5">
                  <span
                    className="text-[42px] leading-none text-[var(--color-gold-500)]"
                    style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
                  >
                    {c.number}
                  </span>
                </div>
                <div className="p-5 flex flex-col">
                  <h3 className="text-[22px]">{c.title}</h3>
                  <p className="mt-1 text-[13px] text-[var(--color-ink-muted)] line-clamp-2">{c.oneLine}</p>
                  <p
                    className="mt-3 text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink-muted)] line-clamp-2"
                    style={{ fontFamily: 'var(--font-label)' }}
                    title={c.groups.map(g => g.name).join(' · ')}
                  >
                    {c.groups.map(g => g.name).join(' · ')}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="text-[var(--color-ink-muted)] text-sm">No categories in that zone yet.</p>
      )}
    </Container>
  );
}
