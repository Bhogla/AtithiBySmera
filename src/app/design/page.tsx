import type { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';

import { ArchImage } from '@/components/ui/ArchImage';
import { QuoteCta } from '@/components/ui/QuoteCta';
import { CONCEPTS } from '@/data/concepts';
import { MATERIALS } from '@/data/materials';

export const metadata: Metadata = {
  title: 'Design · Concepts and materials',
  description: 'Rooms we are ready to build and the materials we design with.',
  alternates: { canonical: '/design' },
  openGraph: { title: 'Design · Atithi by SMERA', images: ['/images/concepts/mountain-resort-suite.webp'] },
};

const SITE = 'https://example.com';
function breadcrumbLd() {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',   item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Design', item: `${SITE}/design` },
    ],
  };
}

const PALETTE = [
  { name: 'Atithi Maroon', swatch: '#5D1918' },
  { name: 'Antique Gold',  swatch: '#CF964A' },
  { name: 'Walnut',        swatch: '#5B3A24' },
  { name: 'Warm Ivory',    swatch: '#F8F3EA' },
  { name: 'Soft Sand',     swatch: '#EFE5D6' },
];

export default function DesignPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd()) }} />

      <section className="band-ivory">
        <Container className="pt-12 md:pt-16 pb-8">
          <div className="flex items-center gap-3 mb-5">
            <span className="rule-gold" />
            <Kicker>Design concepts</Kicker>
          </div>
          <h1 className="max-w-[18ch]">Rooms we are ready to build.</h1>
          <p className="mt-5 max-w-[62ch] text-[17px] text-[var(--color-ink-muted)]">
            Concept visualisations created by Atithi to show our design direction.
          </p>
        </Container>
      </section>

      {/* Three concept arches */}
      <section className="band-ivory">
        <Container className="pb-12 md:pb-16">
          <ul className="grid gap-10 md:gap-12 md:grid-cols-3">
            {CONCEPTS.map(c => (
              <li key={c.slug} className="flex flex-col">
                <ArchImage src={c.image} alt={`Concept visualisation: ${c.title.toLowerCase()}.`} concept aspect={4/5} />
                <h2 className="mt-5 text-[22px]">{c.title}</h2>
                <p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">{c.line}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Materials */}
      <section className="band-sand">
        <Container className="py-12 md:py-16">
          <SectionHeader
            kicker="Design inspiration"
            title="Materials we design with."
            lead="Warm woods, natural stone, brushed gold and soft textiles. A palette that feels Indian, calm and premium, and wears well in busy hospitality spaces."
          />
          <ul className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-5">
            {MATERIALS.map(m => (
              <li key={m.slug} className="material-card rounded-[12px] overflow-hidden bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] transition-transform duration-300 hover:scale-[1.03] motion-reduce:hover:scale-100">
                <div className="relative aspect-[4/3] flex items-center justify-center material-card-frame">
                  <div className="relative w-[78%] h-[78%]">
                    <Image src={m.image} alt={`${m.title} material.`} fill sizes="(min-width:1024px) 320px, 46vw" className="object-contain drop-shadow-[0_4px_8px_rgba(42,30,26,0.12)]" />
                  </div>
                </div>
                <div className="px-4 pb-4 pt-3">
                  <h3 className="text-[18px] leading-tight">{m.title}</h3>
                  <p className="mt-1 text-[13px] text-[var(--color-ink-muted)]">{m.line}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Palette row — names only, no hex */}
      <section className="band-ivory">
        <Container className="py-12 md:py-16">
          <SectionHeader kicker="The palette" title="Five colours that run every room." />
          <ul className="mt-10 grid grid-cols-2 sm:grid-cols-5 gap-4">
            {PALETTE.map(p => (
              <li key={p.name} className="rounded-[10px] overflow-hidden border border-[var(--color-line)]">
                <div className="h-28" style={{ background: p.swatch }} aria-hidden />
                <div className="p-3 bg-[var(--color-ivory)]">
                  <div className="text-[14px] text-[var(--color-walnut-700)]" style={{ fontFamily: 'var(--font-display)' }}>{p.name}</div>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <QuoteCta title="Build this look in your rooms." lead="We translate the look into a room-wise quotation for your property." />
    </>
  );
}
