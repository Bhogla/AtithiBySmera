import type { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { QuoteCta } from '@/components/ui/QuoteCta';
import { CLIENTS_HEADER, CLIENTS_DISCLAIMERS, visibleClients } from '@/data/clients';
import { BRAND } from '@/data/site';

export const metadata: Metadata = {
  title: 'Clients · Group-company references',
  description:
    'Hospitality brands that worked with our group companies, SMERA and Aasna Urza. Atithi brings the same team and standards to hospitality interiors.',
  alternates: { canonical: '/clients' },
};

const SITE = 'https://example.com';
function breadcrumbLd() {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',    item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Clients', item: `${SITE}/clients` },
    ],
  };
}

export default function ClientsPage() {
  const clients = visibleClients();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd()) }} />

      <section className="band-ivory">
        <Container className="pt-12 md:pt-16 pb-8">
          <div className="flex items-center gap-3 mb-5">
            <span className="rule-gold" />
            <Kicker>Our clients</Kicker>
          </div>
          <h1 className="max-w-[26ch]">{CLIENTS_HEADER}.</h1>
          <div className="mt-5 max-w-[70ch] space-y-3 text-[15px] text-[var(--color-ink-muted)]">
            {CLIENTS_DISCLAIMERS.map((s, i) => <p key={i}>{s}</p>)}
          </div>
        </Container>
      </section>

      {/* Logo grid */}
      <section className="band-sand">
        <Container className="py-12 md:py-16">
          <ul className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
            {clients.map(c => (
              <li key={c.slug} className="rounded-[10px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-4">
                <div className="relative h-[72px]">
                  <Image src={c.src} alt={`${c.name} logo`} fill sizes="200px" className="object-contain mix-blend-multiply" />
                </div>
                <p className="mt-2 text-[12px] text-center text-[var(--color-ink-muted)]" style={{ fontFamily: 'var(--font-label)' }}>{c.name}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* How Atithi relates */}
      <section className="band-ivory">
        <Container className="py-12 md:py-16">
          <SectionHeader kicker="How Atithi relates" title={`Part of ${BRAND.parent}, with ${BRAND.sister} as a sister company.`} />
          <p className="mt-6 max-w-[70ch] text-[16px] text-[var(--color-ink-muted)]">
            Atithi brings the same team and standards to hospitality interiors.
          </p>
          <p className="mt-3 max-w-[70ch] text-[13px] text-[var(--color-ink-muted)]">
            {/* TODO(client): expand the Atithi / SMERA / Aasna Urza relationship with an exact client-approved line */}
            More on the Atithi, {BRAND.parent} and {BRAND.sister} relationship is on the About page.
          </p>
        </Container>
      </section>

      <QuoteCta title="Partner with Atithi." lead="We open the brief with your room count, brand standards and opening date." />
    </>
  );
}
