import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { BRAND, CONTACT } from '@/data/site';
import { FOOTER_SECTIONS } from '@/data/nav';

/**
 * Walnut footer. Every anchor explicitly gets an ivory/sand colour so the base
 * a {} rule (maroon on ivory) does not leak dark red text onto the brown band.
 * Gold is reserved for section headings and the thin top rule.
 */
export function Footer() {
  // Link + text classes with contrast verified against walnut-700 at AA.
  const linkCls =
    'text-[var(--color-ivory)] opacity-90 hover:opacity-100 hover:text-[var(--color-gold-300)] transition-colors';
  const metaCls = 'text-[var(--color-ivory)] opacity-85';

  return (
    <footer className="bg-[var(--color-walnut-700)] text-[var(--color-ivory)] mt-20">
      <Container className="py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.1fr_1fr_1fr_1fr]">
          <div>
            <Image
              src="/images/logo/atithi.png"
              alt={BRAND.name}
              width={160} height={56}
              className="h-11 w-auto brightness-0 invert opacity-95"
            />
            <p className="mt-5 text-[14px] leading-relaxed text-[var(--color-ivory)] opacity-90 max-w-[36ch]">
              {BRAND.intro}
            </p>
            <p className="mt-4 text-[12px] text-[var(--color-ivory)] opacity-85">
              A brand of {BRAND.parent}. Sister company: {BRAND.sister}.
            </p>
          </div>

          {FOOTER_SECTIONS.map(section => (
            <nav key={section.title} aria-labelledby={`footer-${section.title}`}>
              <Kicker className="!text-[var(--color-gold-500)]" >
                <span id={`footer-${section.title}`}>{section.title}</span>
              </Kicker>
              <ul className="mt-4 space-y-2.5">
                {section.links.map(l => (
                  <li key={l.href}>
                    <Link href={l.href} className={`text-[14px] ${linkCls}`}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 pt-5 border-t border-[var(--color-ivory)]/15 grid gap-4 md:grid-cols-2">
          <div className={`text-[13px] ${metaCls}`}>
            {CONTACT.city}
            {CONTACT.phones.map((p, i) => (
              <span key={p.label}>{' · '}<a className={linkCls} href={p.tel}>{p.display}</a></span>
            ))}
            {' · '}
            <a className={linkCls} href={CONTACT.emailHref}>{CONTACT.email}</a>
          </div>
          <div className={`md:text-right text-[12px] ${metaCls} flex flex-wrap md:justify-end gap-x-4 gap-y-1`}>
            <span>© {new Date().getFullYear()} {BRAND.name}</span>
            <Link href="/privacy" className={linkCls}>Privacy</Link>
            <Link href="/terms"   className={linkCls}>Terms</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
