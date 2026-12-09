import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { CATEGORIES } from '@/data/categories';
import { CONTACT } from '@/data/site';
import { ProductsIndex } from '@/components/category/ProductsIndex';

export const metadata: Metadata = {
  title: 'Products · One partner, nine categories',
  description:
    'Nine categories of hospitality interiors, supplied and installed by Atithi by SMERA. Browse by room zone: floor, ceiling and walls, room, bath.',
  alternates: { canonical: '/products' },
};

export default function ProductsPage() {
  return (
    <>
      <Container className="pt-16 md:pt-24 pb-10">
        <div className="flex items-center gap-3 mb-5">
          <span className="rule-gold" />
          <Kicker>The catalogue</Kicker>
        </div>
        <h1 className="max-w-[18ch]">One partner, nine categories.</h1>
        <p className="mt-5 max-w-[56ch] text-[17px] text-[var(--color-ink-muted)]">
          Everything a guest room needs after construction, through one team. Browse by room zone, or open any category.
        </p>
      </Container>

      <ProductsIndex categories={CATEGORIES} />

      <section className="band-sand">
        <Container className="py-16 md:py-20 text-center">
          <h2 className="mx-auto">Not sure where to start?</h2>
          <p className="mx-auto mt-4 text-[var(--color-ink-muted)]">We walk your rooms, share material options and come back with a clear room-wise quotation.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/quote" size="lg">Get a quotation</Button>
            <Button href={CONTACT.phoneHref} variant="secondary" size="lg">Call Atithi</Button>
          </div>
        </Container>
      </section>
    </>
  );
}
