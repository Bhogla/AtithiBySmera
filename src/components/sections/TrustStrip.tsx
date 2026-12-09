import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { Kicker } from '@/components/ui/Kicker';
import { visibleClients, CLIENTS_DISCLAIMERS } from '@/data/clients';

export function TrustStrip() {
  const clients = visibleClients();
  const doubled = [...clients, ...clients];

  return (
    <section className="band-sand border-y border-[var(--color-line)]">
      <Container className="py-12 md:py-16">
        <div className="flex items-center gap-3 mb-2">
          <span className="rule-gold" />
          <Kicker>Group-company references</Kicker>
        </div>
        <p className="text-[14px] md:text-[15px] text-[var(--color-ink-muted)] max-w-[52ch] mb-8 md:mb-10">
          Hospitality brands that have worked with our group companies, SMERA and Aasna Urza{' '}<span className="whitespace-nowrap" style={{ opacity: 0.7 }}>(sister concerns)</span>. Atithi brings the same team and standards to hospitality interiors.
        </p>
      </Container>

      <div className="relative overflow-hidden pb-12 md:pb-16">
        {/* Edge fade masks */}
        <div className="absolute inset-y-0 left-0 w-16 md:w-28 z-10 pointer-events-none bg-gradient-to-r from-[var(--color-sand)] to-transparent" />
        <div className="absolute inset-y-0 right-0 w-16 md:w-28 z-10 pointer-events-none bg-gradient-to-l from-[var(--color-sand)] to-transparent" />

        <div className="marquee-track flex w-max items-center gap-14 md:gap-20">
          {doubled.map((c, i) => (
            <div
              key={`${c.slug}-${i}`}
              className="shrink-0 relative h-[48px] md:h-[56px] w-[130px] md:w-[160px]"
            >
              <Image
                src={c.src}
                alt={`${c.name} logo`}
                fill
                sizes="160px"
                className="object-contain opacity-50 hover:opacity-90 transition-opacity duration-300"
              />
            </div>
          ))}
        </div>

        <Container>
          <p className="mt-8 text-[11px] text-[var(--color-ink-muted)]/70">
            Logos are trademarks of their respective owners and are shown as clients of SMERA and Aasna Urza.
          </p>
        </Container>
      </div>
    </section>
  );
}
