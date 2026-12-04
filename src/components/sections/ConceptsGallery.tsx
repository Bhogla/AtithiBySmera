import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { Button } from '@/components/ui/Button';
import { CONCEPTS } from '@/data/concepts';

export function ConceptsGallery() {
  return (
    <section className="band-sand">
      <Container className="py-12 md:py-16">
        <SectionHeader kicker="Design concepts" title="Rooms we are ready to build." lead="Concept visualisations created by Atithi to show our design direction." />
        <ul className="mt-10 grid gap-5 md:grid-cols-3 auto-rows-fr">
          {CONCEPTS.map((c, i) => (
            <li key={c.slug} className={i === 0 ? 'md:col-span-1' : ''}>
              <article className="h-full rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-rise)] transition-shadow duration-300">
                <div className="relative aspect-[4/3] bg-[var(--color-sand)]">
                  <Image
                    src={c.image}
                    alt={`Concept visualisation: ${c.title.toLowerCase()}.`}
                    fill
                    sizes="(min-width:1024px) 380px, (min-width:640px) 46vw, 92vw"
                    className="object-cover"
                  />
                  <div className="absolute left-3 bottom-3"><ConceptChip /></div>
                </div>
                <div className="p-5">
                  <h3 className="text-[20px]">{c.title}</h3>
                  <p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">{c.line}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <Button href="/design" variant="secondary">See the design page</Button>
        </div>
      </Container>
    </section>
  );
}
