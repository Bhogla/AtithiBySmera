import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { Card } from '@/components/ui/Card';
import { CATEGORIES } from '@/data/categories';

export const metadata = {
  title: 'Products · 9 categories, floor to ceiling',
  description: 'The Atithi catalogue: nine categories of hotel room interiors, supplied and installed.',
};

export default function ProductsIndex() {
  return (
    <Container className="py-16 md:py-24">
      <SectionHeader kicker="Catalogue · 9 categories" title="One partner, nine categories." />
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map(c => (
          <li key={c.slug}>
            <Link href={`/products/${c.slug}`} className="block focus:outline-none">
              <Card className="overflow-hidden h-full cursor-pointer">
                <div className="relative aspect-[4/3] bg-[var(--color-sand)]">
                  <Image src={c.heroImage} alt="" aria-hidden fill sizes="(min-width:1024px) 380px, 46vw" className="object-cover" />
                </div>
                <div className="p-5">
                  <Kicker className="!text-[var(--color-gold-500)]">{c.number}</Kicker>
                  <h3 className="mt-1 text-[22px]">{c.title}</h3>
                  <p className="mt-2 text-[14px] text-[var(--color-ink-muted)] line-clamp-2">{c.oneLine}</p>
                  <p className="mt-3 text-[12px] text-[var(--color-ink-muted)] uppercase tracking-[0.08em]">
                    {c.groups.map(g => g.name).join(' · ')}
                  </p>
                </div>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
