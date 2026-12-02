import Link from 'next/link';
import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { SEGMENTS } from '@/data/segments';

export function SegmentsSection() {
  return (
    <section className="band-sand">
      <Container className="py-16 md:py-24">
        <SectionHeader kicker="Who we serve" title="Built for every kind of stay." />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 auto-rows-fr">
          {SEGMENTS.map(s => (
            <li key={s.slug} className="h-full">
              <Link
                href={`/hotels/${s.slug}`}
                className="group flex h-full flex-col rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-rise)] transition-shadow"
              >
                <div className="relative aspect-[4/3] bg-[var(--color-sand)]">
                  <Image
                    src={s.image}
                    alt={`Concept render of a ${s.title.toLowerCase()} room.`}
                    fill sizes="(min-width:1280px) 220px, (min-width:1024px) 300px, 46vw"
                    className="object-cover"
                  />
                  <div className="absolute left-2 bottom-2"><ConceptChip /></div>
                </div>
                <div className="p-4 flex-1">
                  <h3 className="text-[18px] leading-tight">{s.title}</h3>
                  <p className="mt-1 text-[13px] text-[var(--color-ink-muted)]">{s.line}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
