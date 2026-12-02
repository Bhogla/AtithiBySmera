// Draft, to be reviewed before launch (Phase 7 legal pass).
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { CONTACT, BRAND } from '@/data/site';
import { QuoteCta } from '@/components/ui/QuoteCta';

export const metadata: Metadata = {
  title: 'Terms',
  description: 'Terms of use for the Atithi by SMERA website.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <>
      <Container className="pt-12 md:pt-16 pb-10">
        <Kicker>Legal</Kicker>
        <h1 className="mt-3">Terms.</h1>
        <p className="mt-4 text-[var(--color-ink-muted)]">Last updated: 2026.</p>
      </Container>

      <Container className="pb-12 md:pb-16 max-w-[80ch]">
        <article className="space-y-6 text-[15px] text-[var(--color-ink-muted)] leading-relaxed">
          <section>
            <h2 className="text-[20px]">What this site is</h2>
            <p className="mt-2">{BRAND.name} is a B2B enquiry site. Images shown as &ldquo;Concept visualisation&rdquo; are concept renders, not photographs of completed projects. Logos shown on the Clients page are clients of our group companies, {BRAND.parent} and {BRAND.sister}.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Quotations</h2>
            <p className="mt-2">Nothing on this site is a priced offer. A quotation is prepared after a site visit or brief exchange and is specific to a property.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Use of the catalogue</h2>
            <p className="mt-2">The catalogue PDF may be downloaded for your own evaluation. It may not be redistributed or republished without our permission.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Changes</h2>
            <p className="mt-2">We may update this page from time to time. Material changes will be noted at the top.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Contact</h2>
            <p className="mt-2">Write to <a className="text-[var(--color-maroon-700)] underline" href={CONTACT.emailHref}>{CONTACT.email}</a> for anything related to these terms.</p>
          </section>
        </article>
      </Container>

      <QuoteCta />
    </>
  );
}
