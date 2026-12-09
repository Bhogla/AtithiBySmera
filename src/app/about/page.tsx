import type { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { ArchImage } from '@/components/ui/ArchImage';
import { QuoteCta } from '@/components/ui/QuoteCta';
import { BRAND } from '@/data/site';

export const metadata: Metadata = {
  title: 'About · Atithi Devo Bhava, in practice',
  description:
    'Atithi means guest. The phrase means the guest is god. Our vision, mission and values, and how we fit inside SMERA.',
  alternates: { canonical: '/about' },
};

const SITE = 'https://example.com';
function breadcrumbLd() {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',  item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'About', item: `${SITE}/about` },
    ],
  };
}

const VALUES = [
  'Guest-first thinking',
  'Honest timelines',
  'Durable quality',
  'Responsible sourcing',
  'Long-term partnership',
];

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd()) }} />

      {/* Hero / story */}
      <section className="band-ivory">
        <Container className="pt-12 md:pt-16 pb-10 md:pb-12 grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div>
            <Kicker>About Atithi</Kicker>
            <h1 className="mt-3 max-w-[18ch]">Atithi Devo Bhava, in practice.</h1>
            <p className="mt-5 text-[17px] text-[var(--color-ink-muted)] max-w-[56ch]">
              Atithi means guest. From Atithi Devo Bhava, the phrase that treats the guest as god. It is how we think about every room we furnish.
            </p>
            <p className="mt-3 text-[15px] text-[var(--color-ink-muted)] max-w-[60ch]">
              {BRAND.intro}
            </p>
          </div>
          <div className="relative">
            <ArchImage
              src="/images/concepts/mountain-resort-suite.webp"
              alt="Concept of a guest suite with a mountain view through the window."
              concept aspect={4/5}
            />
          </div>
        </Container>
      </section>

      {/* Vision */}
      <section className="band-sand">
        <Container className="py-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <Kicker>Vision</Kicker>
              <h2 className="mt-3">To be the partner hospitality projects across India trust.</h2>
              <p className="mt-4 text-[16px] text-[var(--color-ink-muted)] max-w-[52ch]">
                To make every room guest-ready, beautifully and on time, from Dehradun outward.
              </p>
            </div>
            <div>
              <Kicker>Mission</Kicker>
              <h2 className="mt-3">Complete room interiors from a single source.</h2>
              <p className="mt-4 text-[16px] text-[var(--color-ink-muted)] max-w-[52ch]">
                Supply and install hospitality-grade room interiors built to each property&apos;s drawings, budget and opening date.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="band-ivory">
        <Container className="py-12 md:py-16">
          <SectionHeader kicker="Values" title="Five words we hold ourselves to." />
          <ol className="mt-8 grid gap-3 md:grid-cols-5">
            {VALUES.map((v, i) => (
              <li key={v} className="rounded-[10px] border border-[var(--color-line)] p-5">
                <div className="text-[var(--color-gold-500)] text-[18px]" style={{ fontFamily: 'var(--font-label)' }}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="mt-2 text-[17px]" style={{ fontFamily: 'var(--font-display)' }}>{v}</div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Part of SMERA */}
      <section className="band-maroon">
        <Container className="py-12 md:py-16 text-center">
          <Kicker className="!text-[var(--color-gold-300)]">A brand of {BRAND.parent}</Kicker>
          <h2 className="mt-4 max-w-[26ch] mx-auto text-[var(--color-ivory)]">
            Part of {BRAND.parent}. Sister to {BRAND.sister}.
          </h2>
          <p className="mt-5 max-w-[60ch] mx-auto text-[16px] text-[var(--color-ivory)]/85">
            Atithi brings the same team and standards to hospitality interiors.
          </p>
        </Container>
      </section>

      <QuoteCta title="Let's plan your next opening." />
    </>
  );
}
