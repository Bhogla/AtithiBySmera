import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { CATEGORIES, getCategoryBySlug } from '@/data/categories';
import { PARTNER } from '@/data/partner';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { ArchImage } from '@/components/ui/ArchImage';
import { Button } from '@/components/ui/Button';
import { RoomCutaway } from '@/components/category/RoomCutaway';
import { AddToQuote } from '@/components/category/AddToQuote';
import { StickyQuoteBar } from '@/components/category/StickyQuoteBar';
import { CategoryFaqs } from '@/components/category/CategoryFaqs';

const SITE = 'https://example.com'; // TODO(client): domain
const RANGE_ID = 'range';

export function generateStaticParams() {
  return CATEGORIES.map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCategoryBySlug(slug);
  if (!c) return {};
  const title = `${c.title} · Hospitality ${c.title.toLowerCase()}, supplied and installed`;
  return {
    title,
    description: c.oneLine,
    alternates: { canonical: `/products/${c.slug}` },
    openGraph: { title, description: c.oneLine, images: [c.heroImage], type: 'website' },
  };
}

function jsonLd(c: ReturnType<typeof getCategoryBySlug>, slug: string) {
  if (!c) return null;
  const ld: Record<string, unknown>[] = [];
  // BreadcrumbList
  ld.push({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',     item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE}/products` },
      { '@type': 'ListItem', position: 3, name: c.title,    item: `${SITE}/products/${slug}` },
    ],
  });
  // Service
  const service: Record<string, unknown> = {
    '@context': 'https://schema.org', '@type': 'Service',
    name: `${c.title} for hospitality projects`,
    provider: { '@type': 'Organization', name: 'Atithi by SMERA' },
    description: c.oneLine,
    serviceType: c.title,
  };
  // areaServed omitted while TODO(client)
  ld.push(service);
  // FAQPage, only answered
  const answered = c.faqs.filter(f => !f.todo);
  if (answered.length) {
    ld.push({
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: answered.map(f => ({
        '@type': 'Question', name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return ld;
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCategoryBySlug(slug);
  if (!c) notFound();

  const idx = CATEGORIES.findIndex(x => x.slug === slug);
  const prev = idx > 0 ? CATEGORIES[idx - 1] : null;
  const next = idx < CATEGORIES.length - 1 ? CATEGORIES[idx + 1] : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(c, slug)) }} />

      {/* Breadcrumb */}
      <Container className="pt-6">
        <nav aria-label="Breadcrumb" className="text-[12px] uppercase tracking-[0.12em]" style={{ fontFamily: 'var(--font-label)' }}>
          <ol className="flex items-center gap-2 text-[var(--color-ink-muted)]">
            <li><Link href="/" className="hover:text-[var(--color-maroon-700)]">Home</Link></li>
            <li aria-hidden><ChevronRight size={12} /></li>
            <li><Link href="/products" className="hover:text-[var(--color-maroon-700)]">Products</Link></li>
            <li aria-hidden><ChevronRight size={12} /></li>
            <li className="text-[var(--color-walnut-700)]">{c.title}</li>
          </ol>
        </nav>
      </Container>

      {/* 1. Hero split panel + arch image — maroon panel centres its content vertically */}
      <Container className="pt-6 md:pt-10 pb-10">
        <div className="grid gap-8 md:grid-cols-[1.05fr_1fr] md:items-stretch">
          <div className="bg-[var(--color-maroon-700)] text-[var(--color-ivory)] rounded-[14px] p-7 md:p-10 flex flex-col justify-center">
            <div
              className="text-[64px] md:text-[80px] leading-none text-[var(--color-gold-500)]"
              style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
            >
              {c.number}
            </div>
            <h1 className="mt-3 text-[var(--color-ivory)]">{c.title}</h1>
            <p className="mt-4 max-w-[46ch] text-[16px] text-[var(--color-ivory)]/85">{c.oneLine}</p>
            <ol className="mt-6 space-y-2">
              {c.groups.map((g, i) => (
                <li key={g.slug} className="flex items-baseline gap-3">
                  <span className="text-[var(--color-gold-300)] text-[12px] tabular-nums" style={{ fontFamily: 'var(--font-label)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[17px]" style={{ fontFamily: 'var(--font-display)' }}>{g.name}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <AddToQuote slug={c.slug} size="lg" />
              <Button href="/quote" variant="secondary" size="lg">Get a quotation</Button>
            </div>
          </div>
          <div className="relative">
            <ArchImage
              src={c.heroImage}
              alt={`Concept of a guest room showing ${c.title.toLowerCase()}.`}
              concept
              aspect={4/5}
            />
          </div>
        </div>
      </Container>

      {/* 2. RoomCutaway */}
      <Container className="py-10">
        <Kicker>Where it lives</Kicker>
        <h2 className="mt-2 max-w-[22ch]">The isometric view.</h2>
        <p className="mt-3 max-w-[56ch] text-[var(--color-ink-muted)]">Hover or tap a pin to see the product group. On a phone the groups are listed below.</p>
        <div className="mt-6">
          <RoomCutaway
            image={c.cutaway.image}
            alt={`Isometric cutaway of a guest room ${c.title.toLowerCase()}.`}
            hotspots={c.cutaway.hotspots}
            groups={c.groups}
            rangeId={RANGE_ID}
          />
        </div>
      </Container>

      {/* 3. Product range */}
      <section className="band-sand">
        <Container className="py-16 md:py-20" id={RANGE_ID}>
          <div className="flex items-center gap-3 mb-4">
            <span className="rule-gold" />
            <Kicker>Product range</Kicker>
          </div>
          <h2 className="max-w-[22ch]">Supplied & installed by Atithi.</h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.groups.map(g => (
              <li key={g.slug} id={`group-${g.slug}`} className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-ivory)] overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={g.image}
                    alt={`${g.name} for guest rooms, supplied and installed by Atithi.`}
                    fill loading="eager"
                    sizes="(min-width:1024px) 320px, (min-width:640px) 46vw, 92vw"
                    className="object-contain p-3"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-[22px]">{g.name}</h3>
                  <p className="mt-2 text-[13px] text-[var(--color-ink-muted)]">{g.variants.join(' · ')}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 4. Partner strip */}
      <Container className="py-16 md:py-20">
        <div className="flex items-center gap-3 mb-6">
          <span className="rule-gold" />
          <Kicker>Supplied and installed by Atithi</Kicker>
        </div>
        <ul className="grid gap-5 md:grid-cols-3">
          {PARTNER.map(p => (
            <li key={p.number} className="rounded-[12px] border border-[var(--color-line)] p-6">
              <div className="text-[36px] leading-none text-[var(--color-gold-500)]" style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>
                {p.number}
              </div>
              <h3 className="mt-3 text-[20px]">{p.title}</h3>
              <p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">{p.line}</p>
            </li>
          ))}
        </ul>
      </Container>

      {/* 5. FAQ */}
      <section className="band-sand">
        <Container className="py-16 md:py-20">
          <CategoryFaqs faqs={c.faqs} title={`${c.title}: frequently asked`} />
        </Container>
      </section>

      {/* 6. Prev / Next */}
      <Container className="py-14">
        <div className="grid gap-4 md:grid-cols-2">
          {prev ? <NavCard dir="prev" href={`/products/${prev.slug}`} number={prev.number} title={prev.title} /> : <div />}
          {next ? <NavCard dir="next" href={`/products/${next.slug}`} number={next.number} title={next.title} /> : <div />}
        </div>
      </Container>

      <StickyQuoteBar />
    </>
  );
}

function NavCard({ dir, href, number, title }: { dir: 'prev' | 'next'; href: string; number: string; title: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-[12px] border border-[var(--color-line)] p-5 hover:border-[var(--color-gold-500)] hover:bg-[var(--color-sand)]/60 transition-colors"
    >
      <span className="text-[12px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]" style={{ fontFamily: 'var(--font-label)' }}>
        {dir === 'prev' ? 'Previous' : 'Next'}
      </span>
      <span className="flex items-center gap-3">
        <span className="text-[var(--color-gold-500)] text-[20px]" style={{ fontFamily: 'var(--font-display)' }}>{number}</span>
        <span className="font-[var(--font-display)] text-[18px] text-[var(--color-walnut-700)] group-hover:text-[var(--color-maroon-700)]">{title}</span>
      </span>
    </Link>
  );
}
