'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { cn } from '@/lib/cn';
import type { Hotspot, ProductGroup } from '@/data/categories';
import { X } from 'lucide-react';

type Props = {
  image: string;
  alt: string;
  hotspots: Hotspot[];
  groups: ProductGroup[];
  /** Scroll to this id on "See in the range". */
  rangeId: string;
};

export function RoomCutaway({ image, alt, hotspots, groups, rangeId }: Props) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [debug, setDebug] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Enable debug mode via ?debug=pins. Shows pin coordinates and lets you click
  // the image to copy new x/y values to the clipboard.
  useEffect(() => {
    try { setDebug(new URLSearchParams(window.location.search).get('debug') === 'pins'); } catch { /* noop */ }
  }, []);

  useEffect(() => {
    if (!openSlug) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenSlug(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSlug]);

  // Close when clicking outside the open card (but keep pin clicks working).
  useEffect(() => {
    if (!openSlug) return;
    const onDown = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const t = e.target as Node;
      const insideCard = (t as HTMLElement).closest?.('[data-pin-card]');
      const onPin      = (t as HTMLElement).closest?.('[data-pin]');
      if (!insideCard && !onPin) setOpenSlug(null);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [openSlug]);

  const groupBySlug = (slug: string) => groups.find(g => g.slug === slug);

  const seeInRange = (slug: string) => {
    setOpenSlug(null);
    try {
      const el = document.getElementById(`group-${slug}`);
      if (!el) return;
      const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80;
      const y = el.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } catch { /* noop */ }
  };

  const copyPinCoords = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (!debug) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1);
    const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1);
    const text = `x: ${x}, y: ${y}`;
    try { await navigator.clipboard.writeText(text); } catch { /* noop */ }
    // eslint-disable-next-line no-console
    console.info('[pin-debug]', text);
  };

  return (
    <>
      {/* Desktop/tablet: cutaway with pins, md+ only. */}
      <div
        ref={containerRef}
        className="relative hidden sm:block rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]"
      >
        <div className="relative aspect-[16/9] cursor-crosshair" onClick={copyPinCoords}>
          <Image src={image} alt={alt} fill priority sizes="(min-width:1024px) 960px, 92vw" className="object-contain" />
          <div className="absolute left-3 bottom-3 z-10"><ConceptChip /></div>

          {hotspots.map(h => {
            const group = groupBySlug(h.slug);
            const open = openSlug === h.slug;
            return (
              <div key={h.slug}
                   className="absolute"
                   style={{ left: `${h.x}%`, top: `${h.y}%`, transform: 'translate(-50%, -50%)' }}>
                <button
                  data-pin
                  aria-label={`${h.label}: open card`}
                  aria-expanded={open}
                  onClick={(e) => { e.stopPropagation(); setOpenSlug(open ? null : h.slug); }}
                  className={cn(
                    'relative flex items-center justify-center rounded-full',
                    'w-5 h-5 md:w-6 md:h-6 cursor-pointer transition-transform',
                    'bg-[var(--color-ivory)] border-2 border-[var(--color-gold-500)] shadow-[0_2px_6px_rgba(0,0,0,0.15)]',
                    'hover:scale-110 focus-visible:scale-110',
                    open && 'bg-[var(--color-maroon-700)] border-[var(--color-ivory)]'
                  )}
                >
                  <span className={cn('block w-1.5 h-1.5 rounded-full', open ? 'bg-[var(--color-gold-500)]' : 'bg-[var(--color-maroon-700)]')} />
                </button>

                {open && group && (
                  <div
                    data-pin-card
                    role="dialog"
                    aria-label={`${h.label} details`}
                    className="absolute left-1/2 top-[22px] -translate-x-1/2 w-[260px] p-4 rounded-[10px]
                               bg-[var(--color-ivory)] border border-[var(--color-line)] shadow-[var(--shadow-rise)]
                               z-20"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div style={{ fontFamily: 'var(--font-label)' }} className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-gold-500)]">
                          Hotspot
                        </div>
                        <h4 className="text-[18px] leading-tight mt-0.5">{group.name}</h4>
                      </div>
                      <button
                        aria-label="Close card"
                        onClick={(e) => { e.stopPropagation(); setOpenSlug(null); }}
                        className="shrink-0 -m-2 p-2 rounded-full hover:bg-[var(--color-sand)] cursor-pointer"
                      >
                        <X size={14} aria-hidden />
                      </button>
                    </div>
                    <p className="mt-2 text-[12px] text-[var(--color-ink-muted)]">
                      {group.variants.slice(0, 3).join(' · ')}
                    </p>
                    <button
                      onClick={() => seeInRange(h.slug)}
                      className="mt-3 text-[12px] font-semibold text-[var(--color-maroon-700)] hover:text-[var(--color-maroon-900)] cursor-pointer"
                    >
                      See in the range →
                    </button>
                  </div>
                )}

                {debug && (
                  <span className="absolute left-5 top-5 bg-[var(--color-ink)] text-[var(--color-ivory)] text-[10px] px-1.5 py-0.5 rounded">
                    {h.x},{h.y}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <div id={rangeId} aria-hidden="true" />
        {debug && (
          <p className="absolute left-3 top-3 z-10 bg-[var(--color-ink)]/85 text-[var(--color-ivory)] text-[11px] px-2 py-1 rounded">
            debug=pins · click anywhere to copy x,y%
          </p>
        )}
      </div>

      {/* Mobile fallback: static image + tappable product group list, below 640 px. */}
      <div className="sm:hidden">
        <div className="relative aspect-[16/10] rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
          <Image src={image} alt={alt} fill priority sizes="92vw" className="object-contain" />
          <div className="absolute left-3 bottom-3 z-10"><ConceptChip /></div>
        </div>
        <p className="mt-3 text-[12px] text-[var(--color-ink-muted)]">Tap a product group to jump to it in the range.</p>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {groups.map(g => (
            <li key={g.slug}>
              <button
                onClick={() => seeInRange(g.slug)}
                className="w-full text-left rounded-[10px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-3 cursor-pointer hover:bg-[var(--color-sand)]"
              >
                <span className="block font-[var(--font-display)] text-[16px] text-[var(--color-walnut-700)]">{g.name}</span>
                <span className="block text-[11px] text-[var(--color-ink-muted)] mt-0.5 line-clamp-1">{g.variants.join(' · ')}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
