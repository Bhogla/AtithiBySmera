import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { ProductsIndex } from '@/components/category/ProductsIndex';
import { CATEGORIES } from '@/data/categories';

/**
 * Home-page grid of the 9 categories. Reuses ProductsIndex (which carries its
 * own zone-filter), so visitors can slice the catalogue right from home.
 */
export function CategoryGridSection() {
  return (
    <section className="band-sand">
      <Container className="pt-12 md:pt-16 pb-8">
        <SectionHeader kicker="The catalogue" title="From floor to ceiling." lead="Nine categories, supplied and installed by one team." />
      </Container>
      <ProductsIndex categories={CATEGORIES} />
      <Container className="pb-12 md:pb-16 flex justify-start">
        <Button href="/products" variant="secondary">Open the full catalogue</Button>
      </Container>
    </section>
  );
}
