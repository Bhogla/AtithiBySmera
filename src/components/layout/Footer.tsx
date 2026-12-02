import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { BRAND, CONTACT } from '@/data/site';
import { FOOTER_SECTIONS } from '@/data/nav';

export function Footer() {
  return (
    <footer className="bg-[var(--color-walnut-700)] text-[var(--color-ivory)] mt-24">
      <Container className="py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1.1fr_1fr_1fr_1fr]">
          <div>
            <Image
              src="/images/logo/atithi.png"
              alt={BRAND.name}
              width={140} height={52}
              className="h-10 w-auto brightness-0 invert opacity-90"
            />
            <p className="mt-5 text-[14px] leading-relaxed text-[var(--color-ivory)]/85 max-w-[36ch]">
              {BRAND.intro}
            </p>
            <p className="mt-4 text-[12px] text-[var(--color-ivory)]/70">
              A brand of {BRAND.parent}. Sister company: {BRAND.sister}.
            </p>
          </div>

          {FOOTER_SECTIONS.map(section => (
            <div key={section.title}>
              <Kicker className="!text-[var(--color-gold-500)]">{section.title}</Kicker>
              <ul className="mt-4 space-y-2.5">
                {section.links.map(l => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-[14px] text-[var(--color-ivory)]/85 hover:text-[var(--color-gold-300)] transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 grid gap-4 md:grid-cols-2">
          <div className="text-[13px] text-[var(--color-ivory)]/75">
            {CONTACT.city} · <a className="hover:text-[var(--color-gold-300)]" href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            {' · '}
            <a className="hover:text-[var(--color-gold-300)]" href={CONTACT.emailHref}>{CONTACT.email}</a>
          </div>
          <div className="md:text-right text-[12px] text-[var(--color-ivory)]/60 flex flex-wrap md:justify-end gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} {BRAND.name}</span>
            <Link href="/privacy" className="hover:text-[var(--color-gold-300)]">Privacy</Link>
            <Link href="/terms"   className="hover:text-[var(--color-gold-300)]">Terms</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
