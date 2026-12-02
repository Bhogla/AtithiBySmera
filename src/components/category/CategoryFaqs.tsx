'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Faq } from '@/data/categories';

/**
 * Accordion FAQ. Only answered FAQs (todo !== true) render on the page.
 * Unanswered FAQs stay in the data for later — they drive what we ask the client.
 */
export function CategoryFaqs({ faqs, title = 'Frequently asked' }: { faqs: Faq[]; title?: string }) {
  const answered = faqs.filter(f => !f.todo);
  const [open, setOpen] = useState<number | null>(answered.length ? 0 : null);
  if (!answered.length) return null;

  return (
    <div>
      <h2 className="mb-6">{title}</h2>
      <ul className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
        {answered.map((f, i) => {
          const isOpen = open === i;
          return (
            <li key={i}>
              <button
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full text-left py-4 flex items-start justify-between gap-4 cursor-pointer"
              >
                <span className="font-semibold text-[var(--color-walnut-700)]">{f.q}</span>
                <ChevronDown aria-hidden size={18} className={cn('shrink-0 mt-1 transition-transform', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <p className="pb-5 text-[15px] text-[var(--color-ink-muted)]">{f.a}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
