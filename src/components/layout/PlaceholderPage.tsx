import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';

type Props = { kicker: string; title: string; lead: string; cta?: { href: string; label: string } };

export function PlaceholderPage({ kicker, title, lead, cta }: Props) {
  return (
    <Container className="py-20 md:py-28">
      <SectionHeader kicker={kicker} title={title} lead={lead} />
      <div className="mt-8 flex gap-3">
        {cta && <Button href={cta.href} variant="secondary">{cta.label}</Button>}
        <Button href="/quote">Get a quotation</Button>
      </div>
    </Container>
  );
}
