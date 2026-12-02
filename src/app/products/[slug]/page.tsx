import Image from 'next/image';
import { notFound } from 'next/navigation';
import { CATEGORIES, getCategoryBySlug } from '@/data/categories';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { Button } from '@/components/ui/Button';
import { ConceptChip } from '@/components/ui/ConceptChip';

export function generateStaticParams() {
  return CATEGORIES.map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCategoryBySlug(slug);
  if (!c) return {};
  return {
    title: `${c.title} · Hotel ${c.title.toLowerCase()}, supplied and installed`,
    description: c.oneLine,
  };
}

export default async function CategoryPlaceholder({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCategoryBySlug(slug);
  if (!c) notFound();

  return (
    <>
      <Container className="py-16 md:py-20">
        <Kicker>{c.number} · Category</Kicker>
        <h1 className="mt-3 max-w-[18ch]">{c.title}</h1>
        <p className="mt-5 max-w-[56ch] text-[17px] text-[var(--color-ink-muted)]">{c.oneLine}</p>

        <div className="relative mt-10 rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-sand)]">
          <div className="relative aspect-[16/10]">
            <Image src={c.cutaway.image} alt={`Isometric cutaway for ${c.title}`} fill priority sizes="(min-width:1024px) 960px, 92vw" className="object-contain" />
          </div>
          <div className="absolute left-3 bottom-3"><ConceptChip /></div>
        </div>
        <p className="mt-4 text-[12px] text-[var(--color-ink-muted)]">
          Hotspots and the room-wise quote planner land in Phase 2. Pin positions sit at the brochure leader-line endpoints and are marked for review.
        </p>
      </Container>

      <Container className="py-10 md:py-16">
        <SectionHeader kicker="Product range" title="Supplied & installed by Atithi" />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.groups.map(g => (
            <li key={g.slug} className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-ivory)] overflow-hidden">
              <div className="relative aspect-[4/3] bg-[var(--color-sand)]">
                <Image src={g.image} alt="" aria-hidden fill sizes="(min-width:1024px) 320px, 46vw" className="object-cover" />
              </div>
              <div className="p-5">
                <h3 className="text-[20px]">{g.name}</h3>
                <p className="mt-2 text-[13px] text-[var(--color-ink-muted)]">{g.variants.join(' · ')}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <Button href="/quote">Add this to my quotation</Button>
        </div>
      </Container>
    </>
  );
}
