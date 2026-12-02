import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';

export default function NotFound() {
  return (
    <Container className="py-20 md:py-28 text-center">
      <Kicker>404</Kicker>
      <h1 className="mt-4">That page is not here.</h1>
      <p className="mt-4 text-[var(--color-ink-muted)] mx-auto max-w-[56ch]">
        The link might be old, or we moved it. From here you can keep looking, or jump straight to a quotation.
      </p>
      <ul className="mt-8 flex flex-wrap justify-center gap-3">
        <li><Button href="/products" variant="secondary">Products</Button></li>
        <li><Button href="/process"  variant="secondary">How we work</Button></li>
        <li><Button href="/design"   variant="secondary">Design</Button></li>
        <li><Button href="/">Back to home</Button></li>
        <li><Button href="/quote">Get a quotation</Button></li>
      </ul>
    </Container>
  );
}
