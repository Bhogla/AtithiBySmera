import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { MATERIALS } from '@/data/materials';

export function MaterialsStrip() {
  return (
    <section className="band-ivory">
      <Container className="py-12 md:py-16">
        <SectionHeader
          kicker="Design inspiration"
          title="Materials we design with."
          lead="Warm woods, natural stone, brushed gold and soft textiles. A palette that feels Indian, calm and premium, and wears well in busy hotels."
        />
        <ul className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-5">
          {MATERIALS.map(m => (
            <li key={m.slug} className="rounded-[12px] overflow-hidden border border-[var(--color-line)] bg-[var(--color-ivory)] shadow-[var(--shadow-soft)]">
              <div className="relative aspect-[4/3]">
                <Image
                  src={m.image}
                  alt={`${m.title} material.`}
                  fill
                  sizes="(min-width:1024px) 320px, (min-width:640px) 32vw, 46vw"
                  className="object-contain p-4 mix-blend-multiply"
                />
              </div>
              <div className="p-4 border-t border-[var(--color-line)]">
                <h3 className="text-[18px] leading-tight">{m.title}</h3>
                <p className="mt-1 text-[13px] text-[var(--color-ink-muted)]">{m.line}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
