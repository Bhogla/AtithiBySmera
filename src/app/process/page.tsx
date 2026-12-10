import type { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { ConceptChip } from '@/components/ui/ConceptChip';

import { QuoteCta } from '@/components/ui/QuoteCta';
import { PROCESS } from '@/data/process';

export const metadata: Metadata = {
  title: 'How we work · From drawing to handover',
  description: 'Six steps from site visit to handover. One team, one schedule, one point of responsibility.',
  alternates: { canonical: '/process' },
  openGraph: {
    title: 'How we work · Atithi by SMERA',
    images: [{
      url: '/images/process/og-process.webp',
      width: 1200,
      height: 630,
      alt: 'Finished hotel room ready for handover, with a key card and checklist on the desk tray, concept visualisation.',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    images: [{
      url: '/images/process/og-process.webp',
      width: 1200,
      height: 630,
      alt: 'Finished hotel room ready for handover, with a key card and checklist on the desk tray, concept visualisation.',
    }],
  },
};

const SITE = 'https://example.com'; // TODO(client): production domain

function breadcrumbLd() {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',          item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'How we work',   item: `${SITE}/process` },
    ],
  };
}

const STEP_IMAGES: Record<string, { src: string; alt: string; blur: string }> = {
  'site-visit-brief': {
    src: '/images/process/site-visit-brief.webp',
    alt: 'Empty hotel room with a plan table, tape measure and tablet ready for a site visit, concept visualisation.',
    blur: 'data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAABQAwCdASoYABIAPzmMwVcvKSejqAqp4CcJZQCsABXcv7LsAAD+5MYLEir4rl2qKsqs7b2My4SFWCz4Fos35Sm1SzzrzMVUAAA=',
  },
  'room-layout-materials': {
    src: '/images/process/room-layout-materials.webp',
    alt: 'Room layout drawing with walnut, marble, fabric and brass material samples on a desk, concept visualisation.',
    blur: 'data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAADwAwCdASoYABIAPzmOuFcvKaSjqA1R4CcJZQC7AAoHHAISam181DYAAP5vkJCqewMczxHNydYMNqMxKnj57nAJwGjFujmiDBfa7SgR37k7fuAA',
  },
  'mock-up-room': {
    src: '/images/process/mock-up-room.webp',
    alt: 'Finished sample hotel room with a swatch stand by the door, concept visualisation.',
    blur: 'data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAwCdASoYABIAPzmKvVavKSYjsBgIAeAnCWMAnQANaxuAThIgagwA9Q9O3w0hLumvD6X957SIQQm7DK0bLIvqDsutUEfKepTHgVV0EAA=',
  },
  'manufacture-sourcing': {
    src: '/images/process/manufacture-sourcing.webp',
    alt: 'Walnut woodworking workshop with a half-finished fluted headboard on the bench, concept visualisation.',
    blur: 'data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADQAwCdASoYABIAPzmOvlevKaYjqAqp4CcJY2fkVLMJR855fCCVMzgA+FZlM4vCVgmzQfRu9qKfMXS9bD3MJRNr7fz9fezKa3BKFBsgQwAAAA==',
  },
  'room-wise-delivery': {
    src: '/images/process/room-wise-delivery.webp',
    alt: 'Hotel corridor with cartons and wrapped mattresses labelled by room number outside each door, concept visualisation.',
    blur: 'data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAAAQBACdASoYABIAPzmKvVavKSYjsBgIAeAnCWUAw3AVL81TxugLUIG6AAD+kztL4aVc2JgnL3LRSKwZbbEvyJAfiNwkdjlsCC5O+XrrMcAAAA==',
  },
  'install-handover': {
    src: '/images/process/install-handover.webp',
    alt: 'Finished hotel room ready for handover, with a key card and checklist on the desk tray, concept visualisation.',
    blur: 'data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAABQBACdASoYABIAPzmCvFcvJ6WjsBgIAeAnCUAToAIdnLIbD9jNvDfcGKKAAODEsjhXl1QjFDwWUAm1j/J0Es/uhGL/r+98qdoFA5mI6hQ30AAA',
  },
};

const liningNums: React.CSSProperties = {
  fontFamily: 'var(--font-display)',
  fontWeight: 600,
  fontVariantNumeric: 'lining-nums',
  fontFeatureSettings: '"lnum" 1, "tnum" 0',
};

const WHAT_WE_NEED = [
  'Room count by room type (standard, deluxe, suite).',
  'Brand standards, if the property follows a chain.',
  'A budget band for the FF&E scope.',
  'Target opening or re-opening date.',
  'Drawings or floor plans, if available.',
];

const HAS_TIMELINE = false; // TODO(client): set true once timelines are confirmed

export default function ProcessPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd()) }} />

      {/* Hero */}
      <section className="band-ivory">
        <Container className="pt-12 md:pt-16 pb-8">
          <div className="flex items-center gap-3 mb-5">
            <span className="rule-gold" />
            <Kicker>How we work</Kicker>
          </div>
          <h1 className="max-w-[18ch]">From drawing to handover.</h1>
          <p className="mt-5 max-w-[62ch] text-[17px] text-[var(--color-ink-muted)]">
            Six steps. One team, one schedule, one point of responsibility. Every step ends with something you approve.
          </p>
        </Container>
      </section>

      {/* Steps — alternating image/text rows */}
      <section className="band-ivory">
        <Container className="pb-10">
          <ol className="space-y-14 md:space-y-14">
            {PROCESS.map((step, i) => {
              const isHero = step.number === '03'; // Mock-up room
              const imgData = STEP_IMAGES[step.slug];
              const reverse = i % 2 === 1;
              return (
                <li key={step.slug} id={`step-${step.number}`}>
                  <div className={`grid gap-4 md:gap-10 md:grid-cols-2 md:items-center ${reverse ? 'md:[&>*:first-child]:order-2' : ''}`}>
                    <div>
                      <div
                        className="text-[56px] md:text-[72px] leading-none text-[var(--color-gold-500)]"
                        style={liningNums}
                      >
                        {step.number}
                      </div>
                      <h2 className="mt-2">{step.title}</h2>
                      <p className="mt-4 text-[var(--color-ink-muted)]">{step.detail}</p>
                      <p className="mt-3 text-[13px] text-[var(--color-ink-muted)] uppercase tracking-[0.08em]"
                         style={{ fontFamily: 'var(--font-label)' }}>
                        At a glance: {step.line}
                      </p>
                    </div>
                    <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
                      {imgData && (
                        <Image
                          src={imgData.src}
                          alt={imgData.alt}
                          fill
                          sizes="(min-width: 1024px) 548px, 92vw"
                          className="object-cover object-center"
                          placeholder="blur"
                          blurDataURL={imgData.blur}
                        />
                      )}
                      <ConceptChip className="absolute bottom-3 left-3 z-10" />
                    </div>
                  </div>

                  {/* Step 3 — Mock-up room highlight */}
                  {isHero && (
                    <div className="mt-8 rounded-[14px] bg-[var(--color-maroon-700)] text-[var(--color-ivory)] p-6 md:p-8">
                      <Kicker className="!text-[var(--color-gold-300)]">Why this comes first</Kicker>
                      <h3 className="mt-3 text-[var(--color-ivory)]">The mock-up room, in one line.</h3>
                      <p className="mt-3 max-w-[62ch] text-[var(--color-ivory)]/90">
                        A mock-up room is one finished sample room, built in your property to the exact material and
                        finish choices for a room type. You walk it before anything else goes into production.
                        That one room sets the standard for every room that follows.
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      {/* What we need from you */}
      <section className="band-sand">
        <Container className="py-12 md:py-16">
          <SectionHeader kicker="What we need from you" title="To start the brief." lead="Nothing you don't already have." />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {WHAT_WE_NEED.map((item, i) => (
              <li key={i} className="flex items-start gap-3 rounded-[10px] bg-[var(--color-ivory)] border border-[var(--color-line)] p-4">
                <span
                  className="shrink-0 w-7 h-7 rounded-full bg-[var(--color-sand)] text-[var(--color-maroon-700)] flex items-center justify-center text-[12px] font-semibold"
                  style={{ fontFamily: 'var(--font-label)', fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum" 1, "tnum" 0' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[15px] text-[var(--color-walnut-700)]">{item}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Typical timeline — rendered only when data is confirmed */}
      {HAS_TIMELINE && (
        <section className="band-ivory">
          <Container className="py-12 md:py-16">
            <SectionHeader kicker="Typical timeline" title="How long this usually takes." />
            {/* TODO(client): populate once typical timelines by room count are confirmed */}
          </Container>
        </section>
      )}

      <QuoteCta />
    </>
  );
}
