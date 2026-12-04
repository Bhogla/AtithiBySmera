import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { visibleClients, CLIENTS_DISCLAIMERS } from '@/data/clients';

export function TrustStrip() {
  const clients = visibleClients();
  return (
    <section className="band-sand border-y border-[var(--color-line)]">
      <Container className="py-10 md:py-12">
        <div className="flex items-center gap-3 mb-6">
          <span className="rule-gold" />
          <Kicker>Group-company references</Kicker>
        </div>
        <ul className="flex flex-wrap items-center justify-between gap-y-6 gap-x-6 md:gap-x-8">
          {clients.map(c => (
            <li key={c.slug} className="shrink-0">
              <div className="relative h-[30px] md:h-[40px] w-[100px] md:w-[130px]">
                <Image
                  src={c.src}
                  alt={`${c.name} logo`}
                  fill sizes="140px"
                  className="object-contain mix-blend-multiply opacity-50 hover:opacity-100 transition duration-300"
                />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-1.5 text-[12px] text-[var(--color-ink-muted)] max-w-[80ch]">
          {CLIENTS_DISCLAIMERS.map((s, i) => <p key={i}>{s}</p>)}
        </div>
      </Container>
    </section>
  );
}
