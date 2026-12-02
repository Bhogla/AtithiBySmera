// Draft, to be reviewed before launch (Phase 7 legal pass).
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { CONTACT, BRAND } from '@/data/site';
import { QuoteCta } from '@/components/ui/QuoteCta';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How Atithi by SMERA handles information shared through enquiry and site-visit forms.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <>
      <Container className="pt-12 md:pt-16 pb-10">
        <Kicker>Legal</Kicker>
        <h1 className="mt-3">Privacy.</h1>
        <p className="mt-4 text-[var(--color-ink-muted)]">Last updated: 2026.</p>
      </Container>

      <Container className="pb-12 md:pb-16 max-w-[80ch]">
        <article className="space-y-6 text-[15px] text-[var(--color-ink-muted)] leading-relaxed">
          <section>
            <h2 className="text-[20px]">What we collect</h2>
            <p className="mt-2">When you fill in an enquiry, site-visit or catalogue form on this site, we receive the details you enter: name, phone, email, property type and whatever you share in the message. No account is required to use the site.</p>
          </section>
          <section>
            <h2 className="text-[20px]">How we use it</h2>
            <p className="mt-2">We use these details to call or write back about your project, to prepare a room-wise quotation, and to send the catalogue if you asked for it. We do not sell or share them with unrelated third parties.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Where it is stored</h2>
            <p className="mt-2">Form submissions reach the Atithi team through a Google-managed sheet. Access is limited to the people on the Atithi project team.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Removing your details</h2>
            <p className="mt-2">Write to <a className="text-[var(--color-maroon-700)] underline" href={CONTACT.emailHref}>{CONTACT.email}</a> and we will remove your details from our records.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Cookies and analytics</h2>
            <p className="mt-2">This site does not set non-essential cookies. UTM parameters in a URL that reached us (for example from an ad) are stored with the enquiry so we know where it came from.</p>
          </section>
          <section>
            <h2 className="text-[20px]">Who we are</h2>
            <p className="mt-2">{BRAND.name}, a brand of {BRAND.parent}. Based in {CONTACT.city}.</p>
          </section>
        </article>
      </Container>

      <QuoteCta />
    </>
  );
}
