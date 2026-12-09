import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { WHY } from '@/data/why';
import {
  UserRound, Ruler, Shield, CalendarCheck, FileSpreadsheet, Wrench,
} from 'lucide-react';

const ICONS = [UserRound, Ruler, Shield, CalendarCheck, FileSpreadsheet, Wrench];

export function WhyAtithi() {
  return (
    <section className="band-ivory">
      <Container className="py-12 md:py-16">
        <SectionHeader kicker="Why Atithi" title="Why hospitality projects choose Atithi by SMERA." />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map((r, i) => {
            const Icon = ICONS[i] ?? UserRound;
            return (
              <li key={r.number} className="rounded-[12px] border border-[var(--color-line)] p-6 bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-rise)] transition-shadow duration-300">
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="text-[28px] leading-none text-[var(--color-gold-500)]"
                    style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
                  >
                    {r.number}
                  </span>
                  <span className="shrink-0 w-10 h-10 rounded-full bg-[var(--color-maroon-100)] flex items-center justify-center text-[var(--color-maroon-700)]">
                    <Icon size={18} aria-hidden />
                  </span>
                </div>
                <h3 className="mt-4 text-[20px]">{r.title}</h3>
                <p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">{r.line}</p>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
