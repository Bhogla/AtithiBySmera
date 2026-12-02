import type { Metadata } from 'next';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { Button } from '@/components/ui/Button';
import { QuoteCta } from '@/components/ui/QuoteCta';
import { CatalogueCapture } from '@/components/catalogue/CatalogueCapture';

export const metadata: Metadata = {
  title: 'Download the catalogue',
  description: 'The Atithi by SMERA brochure, 30 pages, PDF. Nine product categories, process, concepts and materials.',
  alternates: { canonical: '/catalogue' },
  openGraph: { title: 'Atithi catalogue', images: ['/images/catalogue/cover.webp'] },
};

const SITE = 'https://example.com';
function breadcrumbLd() {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',      item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Catalogue', item: `${SITE}/catalogue` },
    ],
  };
}

export default function CataloguePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd()) }} />

      <section className="band-ivory">
        <Container className="pt-12 md:pt-16 pb-10 md:pb-14 grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div className="relative aspect-[3/4] rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
            <Image src="/images/catalogue/cover.webp" alt="Atithi by SMERA catalogue cover." fill priority sizes="(min-width:1024px) 480px, 92vw" className="object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="rule-gold" />
              <Kicker>Catalogue</Kicker>
            </div>
            <h1 className="max-w-[18ch]">The Atithi catalogue.</h1>
            <p className="mt-5 max-w-[56ch] text-[17px] text-[var(--color-ink-muted)]">
              Thirty pages. All nine categories, the six-step process, three concept rooms, the materials palette and how to partner with Atithi.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/catalogue/atithi-catalogue.pdf" size="lg">Download the PDF</Button>
              <Button href="/quote" variant="secondary" size="lg">Get a quotation</Button>
            </div>
            <p className="mt-3 text-[12px] text-[var(--color-ink-muted)]">
              PDF, about 12 MB. Opens in a new tab.
            </p>
          </div>
        </Container>
      </section>

      {/* Optional capture */}
      <section className="band-sand">
        <Container className="py-12 md:py-16">
          <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-start">
            <SectionHeader kicker="Optional" title="Share who is downloading." lead="You can download without filling this in. If you share your name and phone, we will reach out to see if we can be useful for the project." />
            <CatalogueCapture />
          </div>
        </Container>
      </section>

      <QuoteCta />
    </>
  );
}
