'use client';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import { CONTACT } from '@/data/site';

/**
 * Mobile-only sticky bar at the bottom of category pages. Does not cover the
 * floating WhatsApp button — the FloatingCta is at bottom-right with a 52px
 * footprint; this bar reserves right-padding so WhatsApp stays tappable.
 */
export function StickyQuoteBar() {
  return (
    <div className="fixed left-0 right-0 bottom-0 z-30 sm:hidden pointer-events-none">
      <div className="mx-3 mb-3 pointer-events-auto flex items-center gap-2 rounded-[14px] bg-[var(--color-ivory)]
                      shadow-[var(--shadow-rise)] border border-[var(--color-line)] p-2 pr-[72px]">
        <Link
          href="/quote"
          className="flex-1 inline-flex items-center justify-center min-h-[44px] rounded-[10px] bg-[var(--color-maroon-700)] text-[var(--color-ivory)] text-sm font-semibold hover:bg-[var(--color-maroon-900)]"
        >
          Get a quotation
        </Link>
        <a
          href={CONTACT.phoneHref}
          aria-label="Call Atithi"
          className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-[10px] border border-[var(--color-line)] text-[var(--color-maroon-700)] hover:bg-[var(--color-sand)]"
        >
          <Phone size={18} aria-hidden />
        </a>
      </div>
    </div>
  );
}
