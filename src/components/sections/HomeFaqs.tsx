'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { cn } from '@/lib/cn';
import { HOME_FAQS } from '@/data/faqs';

export function HomeFaqs() {
  const answered = HOME_FAQS.filter(f => !f.todo);
  const [open, setOpen] = useState<number | null>(answered.length ? 0 : null);
  if (!answered.length) return null;
  return (
    <section className="band-sand">
      <Container className="py-12 md:py-16">
        <SectionHeader kicker="Frequently asked" title="What property owners ask first." />
        <ul className="mt-8 divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
          {answered.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={i}>
                <button
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full text-left py-5 flex items-start justify-between gap-4 cursor-pointer"
                >
                  <span className="font-semibold text-[var(--color-walnut-700)]">{f.q}</span>
                  <ChevronDown aria-hidden size={18} className={cn('shrink-0 mt-1 transition-transform', isOpen && 'rotate-180')} />
                </button>
                {isOpen && <p className="pb-6 text-[15px] text-[var(--color-ink-muted)]">{f.a}</p>}
              </li>
            );
          })}
        </ul>
      </Container>
      {/* FAQPage JSON-LD for answered FAQs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: answered.map(f => ({
              '@type': 'Question', name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />
    </section>
  );
}
