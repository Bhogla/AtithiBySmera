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
          lead="Warm woods, natural stone, brushed gold and soft textiles. A palette that feels Indian, calm and premium, and wears well in busy hospitality spaces."
        />
        <ul className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-5">
          {MATERIALS.map(m => (
            <li key={m.slug} className="material-card rounded-[12px] overflow-hidden bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] transition-transform duration-300 hover:scale-[1.03] motion-reduce:hover:scale-100">
              <div className="relative aspect-[4/3] flex items-center justify-center material-card-frame">
                <div className="relative w-[78%] h-[78%]">
                  <Image
                    src={m.image}
                    alt={`${m.title} material.`}
                    fill
                    sizes="(min-width:1024px) 320px, (min-width:640px) 32vw, 46vw"
                    className="object-contain drop-shadow-[0_4px_8px_rgba(42,30,26,0.12)]"
                  />
                </div>
              </div>
              <div className="px-4 pb-4 pt-3">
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
