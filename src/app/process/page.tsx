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
  openGraph: { title: 'How we work · Atithi by SMERA', images: ['/images/process/install-handover.webp'] },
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

const STEP_IMAGES: Record<string, string | undefined> = {
  'manufacture-sourcing': '/images/process/manufacture-sourcing.webp',
  'install-handover':     '/images/process/install-handover.webp',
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
          <ol className="space-y-12 md:space-y-14">
            {PROCESS.map((step, i) => {
              const isHero = step.number === '03'; // Mock-up room
              const img = STEP_IMAGES[step.slug];
              const reverse = i % 2 === 1;
              return (
                <li key={step.slug} id={`step-${step.number}`}>
                  <div className={`grid gap-6 md:gap-10 md:grid-cols-2 md:items-center ${reverse ? 'md:[&>*:first-child]:order-2' : ''}`}>
                    <div>
                      <div
                        className="text-[56px] md:text-[72px] leading-none text-[var(--color-gold-500)]"
                        style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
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
                    <div>
                      {img ? (
                        <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
                          <Image src={img} alt={`Concept visualisation of ${step.title.toLowerCase()}.`} fill sizes="(min-width:1024px) 520px, 92vw" className="object-cover" />
                          <div className="absolute left-3 bottom-3"><ConceptChip /></div>
                        </div>
                      ) : (
                        <div className="relative aspect-[4/3] rounded-[12px] border border-[var(--color-line)] bg-[var(--color-sand)] flex items-center justify-center">
                          <span
                            className="text-[120px] text-[var(--color-gold-500)]/70 leading-none"
                            style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
                          >
                            {step.number}
                          </span>
                        </div>
                      )}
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
                  style={{ fontFamily: 'var(--font-label)' }}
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
