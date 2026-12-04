import { Container } from '@/components/ui/Container';

export function DevoBhavaBand() {
  return (
    <section className="band-maroon relative overflow-hidden">
      {/* Decorative gold line accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-px bg-[var(--color-gold-500)]" />
      <Container className="py-16 md:py-24 text-center">
        <p
          className="text-[14px] uppercase tracking-[0.22em] text-[var(--color-gold-500)]"
          style={{ fontFamily: 'var(--font-label)', fontWeight: 600 }}
        >
          Atithi Devo Bhava
        </p>
        <p className="mx-auto mt-5 max-w-[32ch] text-[28px] md:text-[36px] leading-tight text-[var(--color-ivory)]" style={{ fontFamily: 'var(--font-display)' }}>
          Atithi means guest. The phrase means the guest is god.
        </p>
        <p className="mx-auto mt-5 max-w-[46ch] text-[16px] text-[var(--color-ivory)]/85">
          It is how we plan every room. One team, one schedule, one point of responsibility, from room layout to handover.
        </p>
      </Container>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-px bg-[var(--color-gold-500)]" />
    </section>
  );
}
