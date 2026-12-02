import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { SEGMENTS } from '@/data/segments';
import { CATEGORIES } from '@/data/categories';
import { PROCESS } from '@/data/process';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { CategoryFaqs } from '@/components/category/CategoryFaqs';
import { QuoteCta } from '@/components/ui/QuoteCta';

export function generateStaticParams() {
  return SEGMENTS.map(s => ({ type: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  const s = SEGMENTS.find(x => x.slug === type);
  if (!s) return {};
  return {
    title: `${s.title} · ${s.line}`,
    description: s.intro,
    alternates: { canonical: `/hotels/${s.slug}` },
    openGraph: { title: s.title, description: s.line, images: [s.image], type: 'website' },
  };
}

const SITE = 'https://example.com'; // TODO(client): production domain
function breadcrumbLd(title: string, slug: string) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',         item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Who we serve', item: `${SITE}/hotels` },
      { '@type': 'ListItem', position: 3, name: title,          item: `${SITE}/hotels/${slug}` },
    ],
  };
}

export default async function SegmentPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const s = SEGMENTS.find(x => x.slug === type);
  if (!s) notFound();

  const suggested = s.suggestedCategories
    .map(slug => CATEGORIES.find(c => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => !!c);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(s.title, s.slug)) }} />

      {/* Breadcrumb */}
      <Container className="pt-6">
        <nav aria-label="Breadcrumb" className="text-[12px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]" style={{ fontFamily: 'var(--font-label)' }}>
          <ol className="flex items-center gap-2">
            <li><Link href="/" className="hover:text-[var(--color-maroon-700)]">Home</Link></li>
            <li aria-hidden><ChevronRight size={12} /></li>
            <li className="text-[var(--color-walnut-700)]">Who we serve · {s.title}</li>
          </ol>
        </nav>
      </Container>

      {/* Hero */}
      <section className="band-ivory">
        <Container className="pt-8 md:pt-12 pb-10 md:pb-12 grid gap-10 md:grid-cols-[1fr_1fr] md:items-center">
          <div>
            <Kicker>Who we serve</Kicker>
            <h1 className="mt-3 max-w-[18ch]">{s.title}</h1>
            <p className="mt-4 text-[17px] text-[var(--color-ink-muted)] max-w-[52ch]">{s.line}</p>
            <p className="mt-4 text-[15px] text-[var(--color-ink-muted)] max-w-[60ch]">{s.intro}</p>
          </div>
          <div className="relative aspect-[4/3] rounded-[14px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
            <Image src={s.image} alt={`Concept visualisation for ${s.title.toLowerCase()}.`} fill priority sizes="(min-width:1024px) 540px, 92vw" className="object-cover" />
            <div className="absolute left-3 bottom-3"><ConceptChip /></div>
          </div>
        </Container>
      </section>

      {/* Needs */}
      <section className="band-sand">
        <Container className="py-12 md:py-16">
          <SectionHeader kicker="What these properties need" title="Where we focus first." />
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {s.needs.map((n, i) => (
              <li key={i} className="flex items-start gap-3 rounded-[10px] bg-[var(--color-ivory)] border border-[var(--color-line)] p-4">
                <span
                  className="shrink-0 w-7 h-7 rounded-full bg-[var(--color-sand)] text-[var(--color-maroon-700)] flex items-center justify-center text-[12px] font-semibold"
                  style={{ fontFamily: 'var(--font-label)' }}
                >{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[15px] text-[var(--color-walnut-700)]">{n}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Suggested categories */}
      <section className="band-ivory">
        <Container className="py-12 md:py-16">
          <SectionHeader kicker="Suggested categories" title="Where we usually start." lead={`The four Atithi categories we lean on for ${s.title.toLowerCase()}.`} />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {suggested.map(c => (
              <li key={c.slug}>
                <Link href={`/products/${c.slug}`} className="group block rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-rise)] transition-shadow">
                  <div className="relative aspect-[4/3] bg-[var(--color-sand)]">
                    <Image src={c.heroImage} alt="" aria-hidden fill sizes="(min-width:1024px) 240px, 46vw" className="object-cover" />
                  </div>
                  <div className="p-4">
                    <span className="text-[var(--color-gold-500)] text-[12px]" style={{ fontFamily: 'var(--font-label)' }}>{c.number}</span>
                    <h3 className="text-[18px] leading-tight mt-1">{c.title}</h3>
                    <p className="mt-2 text-[12px] text-[var(--color-ink-muted)] line-clamp-2">{c.oneLine}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Mini process strip */}
      <section className="band-sand">
        <Container className="py-12 md:py-16">
          <SectionHeader kicker="How we work" title="Six steps, one team." lead="A quick look at the process we follow for every property." />
          <ol className="mt-8 grid gap-4 md:grid-cols-6">
            {PROCESS.map(p => (
              <li key={p.slug} className="rounded-[10px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-4">
                <div className="text-[18px] text-[var(--color-gold-500)]" style={{ fontFamily: 'var(--font-label)' }}>{p.number}</div>
                <div className="mt-1 text-[14px]" style={{ fontFamily: 'var(--font-display)' }}>{p.title}</div>
              </li>
            ))}
          </ol>
          <div className="mt-6 text-[13px]">
            <Link href="/process" className="text-[var(--color-maroon-700)] font-semibold hover:text-[var(--color-maroon-900)]">See the full process →</Link>
          </div>
        </Container>
      </section>

      {/* FAQ (only answered) */}
      <section className="band-ivory">
        <Container className="py-12 md:py-16">
          <CategoryFaqs faqs={s.faqs} title={`${s.title}: frequently asked`} />
        </Container>
      </section>

      <QuoteCta
        title={`Plan a ${s.title.toLowerCase()} project.`}
        lead="We open the brief with your room count, brand standards and opening date."
        prefillPropertyType={s.title}
      />
    </>
  );
}
