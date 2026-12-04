'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { X, ChevronDown, ChevronUp, Phone, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { MEGA_PRODUCTS, MEGA_HOTELS } from '@/data/nav';
import { CONTACT } from '@/data/site';
import { WA } from '@/lib/whatsapp';

type Props = { open: boolean; onClose: () => void };

/**
 * Full-height ivory drawer that sits UNDER the header. No grey wash over the
 * header area so the logo stays legible when the panel is open. Large Cormorant
 * links, two expandable groups, primary CTA + phone at the bottom.
 */
export function MobileMenu({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [exp, setExp] = useState<'products' | 'hotels' | null>('products');

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const root = panelRef.current;
        if (!root) return;
        const focusable = root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => panelRef.current?.querySelector<HTMLElement>('button, a')?.focus(), 30);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Main menu"
      data-lenis-prevent
      className="fixed inset-x-0 z-[60] bg-[var(--color-ivory)] lg:hidden
                 overflow-y-auto overscroll-contain flex flex-col
                 top-[var(--header-h-mobile)] md:top-[var(--header-h)]"
      style={{ height: `calc(100dvh - var(--header-h-mobile))` }}
    >
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <Kicker>Menu</Kicker>
        <button
          aria-label="Close menu"
          onClick={onClose}
          className="rounded-full p-2 -m-2 text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] cursor-pointer"
        >
          <X size={24} />
        </button>
      </div>

      <nav className="flex-1 px-1" aria-label="Primary">
        <Expandable
          label="Products"
          count={MEGA_PRODUCTS.length}
          open={exp === 'products'}
          onToggle={() => setExp(exp === 'products' ? null : 'products')}
        >
          <ul data-testid="mobile-products-list" className="pb-2">
            {MEGA_PRODUCTS.map(p => (
              <li key={p.slug}>
                <Link
                  href={p.href}
                  onClick={onClose}
                  className="flex items-baseline gap-4 px-6 py-3 hover:bg-[var(--color-sand)] rounded-md"
                >
                  <span
                    className="text-[var(--color-gold-500)] tabular-nums shrink-0 w-7 text-right"
                    style={{ fontFamily: 'var(--font-label)', fontWeight: 600 }}
                  >
                    {p.number}
                  </span>
                  <span className="min-w-0">
                    <span
                      className="block text-[20px] leading-tight text-[var(--color-walnut-700)]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {p.title}
                    </span>
                    <span className="block text-[12px] text-[var(--color-ink-muted)] mt-0.5 line-clamp-1">
                      {p.oneLine}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Expandable>

        <TopLink href="/process" onClose={onClose}>How we work</TopLink>

        <Expandable
          label="Who we serve"
          count={MEGA_HOTELS.length}
          open={exp === 'hotels'}
          onToggle={() => setExp(exp === 'hotels' ? null : 'hotels')}
        >
          <ul className="pb-2">
            {MEGA_HOTELS.map(h => (
              <li key={h.slug}>
                <Link href={h.href} onClick={onClose}
                  className="block px-6 py-3 hover:bg-[var(--color-sand)] rounded-md">
                  <span
                    className="block text-[18px] leading-tight text-[var(--color-walnut-700)]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {h.title}
                  </span>
                  <span className="block text-[12px] text-[var(--color-ink-muted)] mt-0.5">{h.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Expandable>

        <TopLink href="/design"  onClose={onClose}>Design</TopLink>
        <TopLink href="/clients" onClose={onClose}>Clients</TopLink>
        <TopLink href="/about"   onClose={onClose}>About</TopLink>
        <TopLink href="/contact" onClose={onClose}>Contact</TopLink>
      </nav>

      <div className="mt-auto px-5 py-5 border-t border-[var(--color-line)] bg-[var(--color-sand)]/50 space-y-3">
        <Button href="/quote" className="w-full justify-center" size="lg">Get a quotation</Button>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={CONTACT.phoneHref}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-[10px] border border-[var(--color-line)] text-sm font-semibold text-[var(--color-walnut-700)] hover:bg-[var(--color-ivory)]"
          >
            <Phone size={14} aria-hidden /> {CONTACT.phone}
          </a>
          <a
            href={WA.general()}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-[10px] border border-[var(--color-line)] text-sm font-semibold text-[var(--color-walnut-700)] hover:bg-[var(--color-ivory)]"
          >
            <MessageCircle size={14} aria-hidden /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function TopLink({ href, children, onClose }: { href: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <Link href={href} onClick={onClose}
      className="block mx-3 px-3 py-4 text-[20px] text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] border-t border-[var(--color-line)]"
      style={{ fontFamily: 'var(--font-display)' }}>
      {children}
    </Link>
  );
}

function Expandable({ label, count, open, onToggle, children }: {
  label: string; count: number; open: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div className="border-t border-[var(--color-line)] mx-3">
      <button
        className="w-full flex items-center justify-between px-3 py-4 cursor-pointer text-left"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="text-[20px] text-[var(--color-walnut-700)]" style={{ fontFamily: 'var(--font-display)' }}>
          {label} <span className="text-[13px] text-[var(--color-ink-muted)] align-middle">({count})</span>
        </span>
        {open ? <ChevronUp size={18} aria-hidden /> : <ChevronDown size={18} aria-hidden />}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}
