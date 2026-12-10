import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { PROCESS } from '@/data/process';

/** Horizontal gold line with 6 numbered steps on desktop; vertical on mobile.
 *  Step 3 (Mock-up room) is highlighted in a maroon card. */
export function ProcessTimeline() {
  return (
    <section className="band-ivory">
      <Container className="py-12 md:py-16">
        <SectionHeader kicker="How we work" title="From drawing to handover." lead="Six steps, one team. Checkpoints at every stage." />

        {/* Desktop: horizontal line + 6 cards */}
        <div className="mt-12 hidden md:block">
          <div className="relative">
            <div className="absolute left-0 right-0 top-[18px] h-px bg-[var(--color-gold-500)]" aria-hidden />
            <ol className="relative grid grid-cols-6 gap-4">
              {PROCESS.map(step => {
                const isHero = step.number === '03';
                return (
                  <li key={step.slug}>
                    <div className="relative flex flex-col">
                      <span
                        className="z-10 w-9 h-9 rounded-full flex items-center justify-center bg-[var(--color-ivory)] border border-[var(--color-gold-500)] text-[var(--color-maroon-700)]"
                        style={{ fontFamily: 'var(--font-label)', fontWeight: 600, fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum" 1, "tnum" 0' }}
                      >
                        {step.number}
                      </span>
                      <h3 className="mt-4 text-[17px] leading-snug">{step.title}</h3>
                      <p className="mt-1.5 text-[13px] text-[var(--color-ink-muted)] line-clamp-3">{step.line}</p>
                      {isHero && (
                        <div className="mt-3 rounded-[10px] bg-[var(--color-maroon-700)] text-[var(--color-ivory)] p-3 text-[12px]">
                          Why this matters: approve a finished sample room before full production begins.
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Mobile: vertical timeline */}
        <ol className="mt-10 md:hidden relative ml-[18px] pl-[30px]">
          <span aria-hidden className="absolute left-0 top-0 bottom-0 w-px bg-[var(--color-gold-500)]" />
          {PROCESS.map(step => {
            const isHero = step.number === '03';
            return (
              <li key={step.slug} className="relative pb-8 last:pb-0">
                <span
                  className="absolute -left-[48px] top-0 w-9 h-9 rounded-full flex items-center justify-center bg-[var(--color-ivory)] border-2 border-[var(--color-gold-500)] text-[var(--color-maroon-700)]"
                  style={{ fontFamily: 'var(--font-label)', fontWeight: 600, fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum" 1, "tnum" 0' }}
                >
                  {step.number}
                </span>
                <h3 className="text-[17px] leading-snug pt-1.5">{step.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--color-ink-muted)]">{step.line}</p>
                {isHero && (
                  <div className="mt-3 rounded-[10px] bg-[var(--color-maroon-700)] text-[var(--color-ivory)] px-4 py-3 text-[13px] leading-relaxed">
                    Why this matters: approve a finished sample room before full production begins.
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-10">
          <Button href="/process" variant="secondary">See how we work</Button>
        </div>
      </Container>
    </section>
  );
}
