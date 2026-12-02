import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';

export default function NotFound() {
  return (
    <Container className="py-24 md:py-32 text-center">
      <Kicker>404</Kicker>
      <h1 className="mt-4">That page is not here.</h1>
      <p className="mt-4 text-[var(--color-ink-muted)] mx-auto">
        The link might be old, or we moved it. From here you can return home or start a quotation.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Button href="/">Back to home</Button>
        <Button href="/quote" variant="secondary">Get a quotation</Button>
      </div>
    </Container>
  );
}
