import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { visibleClients, CLIENTS_DISCLAIMERS } from '@/data/clients';

/**
 * Quiet row of group-company client logos. We NEVER claim these hotels are
 * Atithi's clients — the brochure's two disclaimer sentences sit beneath.
 */
export function TrustStrip() {
  const clients = visibleClients();
  return (
    <section className="band-sand border-y border-[var(--color-line)]">
      <Container className="py-10 md:py-12">
        <div className="flex items-center gap-3 mb-6">
          <span className="rule-gold" />
          <Kicker>Group-company references</Kicker>
        </div>
        <ul className="flex flex-wrap items-center justify-between gap-y-6 gap-x-4">
          {clients.map(c => (
            <li key={c.slug} className="shrink-0">
              <div className="relative h-[42px] md:h-[52px] w-[120px] md:w-[140px]">
                <Image
                  src={c.src}
                  alt={`${c.name} logo`}
                  fill sizes="140px"
                  className="object-contain grayscale opacity-75 hover:grayscale-0 hover:opacity-100 transition duration-200"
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
