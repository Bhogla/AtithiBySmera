'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, ChevronDown, ChevronUp, Phone, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { MEGA_PRODUCTS, MEGA_HOTELS } from '@/data/nav';
import { CONTACT } from '@/data/site';
import { WA } from '@/lib/whatsapp';

type Props = { open: boolean; onClose: () => void };

export function MobileMenu({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [exp, setExp] = useState<'products' | 'hotels' | null>('products');

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    // simple focus trap: focus first link after mount
    const t = setTimeout(() => panelRef.current?.querySelector<HTMLElement>('a, button')?.focus(), 30);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); clearTimeout(t); };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Main menu"
      className="fixed inset-0 z-[90] bg-[rgba(42,30,26,0.45)] md:hidden"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        data-lenis-prevent
        className="absolute right-0 top-0 h-full w-[88vw] max-w-[380px] bg-[var(--color-ivory)]
                   shadow-[var(--shadow-rise)] overflow-y-auto overscroll-contain"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between h-[68px] px-5 border-b border-[var(--color-line)]">
          <Kicker>Menu</Kicker>
          <button
            aria-label="Close menu"
            onClick={onClose}
            className="rounded-full p-2 -m-2 text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] cursor-pointer"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="py-2">
          <Expandable
            label="Products"
            open={exp === 'products'}
            onToggle={() => setExp(exp === 'products' ? null : 'products')}
          >
            <ul className="pl-3">
              {MEGA_PRODUCTS.map(p => (
                <li key={p.slug}>
                  <Link href={p.href} onClick={onClose}
                    className="flex gap-3 py-2.5 px-2 rounded-md hover:bg-[var(--color-sand)]">
                    <span className="w-10 h-10 shrink-0 rounded-md overflow-hidden bg-[var(--color-sand)] relative">
                      <Image src={p.thumb} alt="" aria-hidden fill sizes="40px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-[var(--font-display)] text-[16px] text-[var(--color-walnut-700)]">
                        <span className="text-[var(--color-gold-500)] mr-2">{p.number}</span>{p.title}
                      </span>
                      <span className="block text-[12px] text-[var(--color-ink-muted)] line-clamp-1">{p.oneLine}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Expandable>

          <PlainLink href="/process" onClose={onClose}>How we work</PlainLink>

          <Expandable
            label="Who we serve"
            open={exp === 'hotels'}
            onToggle={() => setExp(exp === 'hotels' ? null : 'hotels')}
          >
            <ul className="pl-3">
              {MEGA_HOTELS.map(h => (
                <li key={h.slug}>
                  <Link href={h.href} onClick={onClose}
                    className="block py-2.5 px-2 rounded-md hover:bg-[var(--color-sand)] text-[var(--color-walnut-700)] font-semibold">
                    {h.title}
                    <span className="block text-[12px] font-normal text-[var(--color-ink-muted)]">{h.line}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Expandable>

          <PlainLink href="/design"  onClose={onClose}>Design</PlainLink>
          <PlainLink href="/clients" onClose={onClose}>Clients</PlainLink>
          <PlainLink href="/about"   onClose={onClose}>About</PlainLink>
          <PlainLink href="/contact" onClose={onClose}>Contact</PlainLink>
        </nav>

        <div className="p-5 border-t border-[var(--color-line)] space-y-3">
          <Button href="/quote" className="w-full justify-center" onClick={onClose as any}>Get a quotation</Button>
          <div className="grid grid-cols-2 gap-2">
            <Button href={CONTACT.phoneHref} variant="secondary" size="sm" className="justify-center">
              <Phone size={14} aria-hidden /> Call
            </Button>
            <Button href={WA.general()} variant="secondary" size="sm" className="justify-center">
              <MessageCircle size={14} aria-hidden /> WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlainLink({ href, children, onClose }: { href: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <Link href={href} onClick={onClose}
      className="block px-5 py-3 text-[15px] font-semibold text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] border-t border-[var(--color-line)]">
      {children}
    </Link>
  );
}

function Expandable({ label, open, onToggle, children }: {
  label: string; open: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div className="border-t border-[var(--color-line)]">
      <button
        className="w-full flex items-center justify-between px-5 py-3 text-[15px] font-semibold text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] cursor-pointer"
        onClick={onToggle}
        aria-expanded={open}
      >
        {label}
        {open ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
      </button>
      {open && <div className="pb-2 px-3">{children}</div>}
    </div>
  );
}
