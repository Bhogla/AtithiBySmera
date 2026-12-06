'use client';
import { useState, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Menu, ChevronDown, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { cn } from '@/lib/cn';
import { CONTACT, BRAND } from '@/data/site';
import { PRIMARY_NAV, MEGA_PRODUCTS, MEGA_HOTELS } from '@/data/nav';
import { MobileMenu } from './MobileMenu';

function matches(pathname: string, item: { href?: string; mega?: string }) {
  if (item.href) return pathname === item.href || pathname.startsWith(item.href + '/');
  if (item.mega === 'products') return pathname.startsWith('/products');
  if (item.mega === 'hotels')   return pathname.startsWith('/hotels');
  return false;
}

export function Header() {
  const [open, setOpen] = useState<'products' | 'hotels' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMega = useCallback(() => setOpen(null), []);
  const pathname = usePathname() || '/';

  // "Notched frame" header skin: only on the home page, only at lg+ (gated in CSS by a
  // media query, so below 1024px this state is simply never rendered differently), only
  // while the hero wrapper is in view. RoomJourneyHero exposes its wrapper via
  // [data-hero-wrapper] so this stays decoupled from the hero's own implementation.
  const [heroInView, setHeroInView] = useState(false);
  const notched = pathname === '/' && heroInView;

  useEffect(() => {
    if (pathname !== '/') { setHeroInView(false); return; }
    const target = document.querySelector('[data-hero-wrapper]');
    if (!target) return;
    const obs = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.01 },
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, [pathname]);

  return (
    <header
      data-hero={notched ? 'in' : 'out'}
      className="header-root sticky top-0 z-50 bg-[var(--color-ivory)] border-b border-[var(--color-line)]"
    >
      <div className="header-row mx-auto w-full max-w-[1200px] px-5 md:px-8 flex items-center justify-between h-[var(--header-h-mobile)] md:h-[var(--header-h)]">
        <div className="header-cell header-cell-logo flex items-center shrink-0">
          <Link href="/" aria-label={`${BRAND.name} home`} className="flex items-center shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2">
            <Image
              src="/images/logo/atithi.png"
              alt=""
              aria-hidden
              width={142} height={48}
              className="h-[36px] md:h-[48px] w-auto"
              priority
            />
            <span className="sr-only">{BRAND.name}</span>
          </Link>
        </div>

        {/* Desktop nav */}
        <nav className="header-cell header-cell-nav hidden lg:flex items-center gap-1 relative" onMouseLeave={closeMega}>
          {PRIMARY_NAV.map(item => {
            const active = matches(pathname, item);
            const base = 'px-2.5 lg:px-4 py-2 text-[14px] lg:text-[16px] font-semibold transition-colors rounded-md border-b-2 focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2';
            const link = cn(
              base,
              active
                ? 'text-[var(--color-maroon-700)] border-[var(--color-gold-500)]'
                : 'text-[var(--color-walnut-700)] border-transparent hover:text-[var(--color-maroon-700)] hover:border-[var(--color-gold-300)]',
            );
            return item.mega ? (
              <button
                key={item.label}
                aria-current={active ? 'page' : undefined}
                className={cn(link, 'flex items-center gap-1.5 cursor-pointer')}
                onMouseEnter={() => setOpen(item.mega as 'products' | 'hotels')}
                onFocus={() => setOpen(item.mega as 'products' | 'hotels')}
                onClick={() => setOpen(open === item.mega ? null : (item.mega as 'products' | 'hotels'))}
                aria-expanded={open === item.mega}
                aria-haspopup="true"
              >
                {item.label} <ChevronDown size={16} aria-hidden />
              </button>
            ) : (
              <Link
                key={item.label}
                href={item.href!}
                aria-current={active ? 'page' : undefined}
                className={link}
                onMouseEnter={closeMega}
              >
                {item.label}
              </Link>
            );
          })}
          {open && <MegaMenu which={open} onClose={closeMega} />}
        </nav>

        {/* Right cluster */}
        <div className="header-cell header-cell-right flex items-center gap-2 md:gap-3">
          <a
            href={CONTACT.phoneHref}
            className="header-phone hidden xl:flex items-center gap-2 text-[15px] font-semibold text-[var(--color-walnut-700)] hover:text-[var(--color-maroon-700)] transition-colors rounded-md focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2"
          >
            <Phone size={18} aria-hidden /> {CONTACT.phone}
          </a>
          <Button href="/quote" size="md" className="header-cta hidden sm:inline-flex">
            Get a quotation
            <span aria-hidden className="header-cta-chip">
              <ArrowUpRight size={13} strokeWidth={2.5} />
            </span>
          </Button>
          <a
            href={CONTACT.phoneHref}
            aria-label={`Call ${CONTACT.phone}`}
            className="header-icon-btn hidden items-center justify-center w-[44px] h-[44px] shrink-0 rounded-full bg-[var(--color-maroon-700)] text-[var(--color-ivory)] hover:bg-[var(--color-maroon-900)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2"
          >
            <Phone size={17} aria-hidden />
          </a>
          <button
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden flex items-center justify-center w-[44px] h-[44px] rounded-md text-[var(--color-walnut-700)] hover:bg-[var(--color-sand)] cursor-pointer"
          >
            <Menu size={22} aria-hidden />
          </button>
        </div>
      </div>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}

function MegaMenu({ which, onClose }: { which: 'products' | 'hotels'; onClose: () => void }) {
  const items = which === 'products' ? MEGA_PRODUCTS : MEGA_HOTELS;
  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[min(96vw,1120px)]
                 rounded-[14px] border border-[var(--color-line)] bg-[var(--color-ivory)]
                 shadow-[var(--shadow-rise)] p-5 md:p-7"
      onMouseLeave={onClose}
      role="menu"
    >
      <div className="flex items-center gap-3 mb-5">
        <Kicker>{which === 'products' ? '01 — 09 · Catalogue' : '5 segments · Who we serve'}</Kicker>
        <span className="rule-gold" />
      </div>
      <ul className={which === 'products' ? 'grid grid-cols-3 gap-3' : 'grid grid-cols-5 gap-3'}>
        {items.map((it: any) => (
          <li key={it.slug}>
            <Link
              href={it.href}
              className="group flex gap-3 rounded-[10px] border border-transparent hover:border-[var(--color-line)] hover:bg-[var(--color-sand)]/60 p-2.5 transition-colors cursor-pointer"
              onClick={onClose}
              role="menuitem"
            >
              <div className="relative shrink-0 w-[72px] h-[72px] overflow-hidden rounded-[8px] bg-[var(--color-sand)]">
                <Image src={it.thumb} alt="" aria-hidden fill sizes="80px" className="object-contain p-1" />
              </div>
              <div className="min-w-0">
                {it.number && <Kicker className="!text-[11px] !tracking-[0.14em] text-[var(--color-gold-500)]">{it.number}</Kicker>}
                <div className="font-[var(--font-display)] text-[18px] text-[var(--color-walnut-700)] group-hover:text-[var(--color-maroon-700)] transition-colors">
                  {it.title}
                </div>
                <p className="text-[13px] text-[var(--color-ink-muted)] leading-snug mt-0.5 line-clamp-2">
                  {it.oneLine ?? it.line}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
