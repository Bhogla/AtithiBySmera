import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1',
        'bg-[var(--color-maroon-100)] text-[var(--color-maroon-900)]',
        'text-[11px] font-semibold tracking-[0.06em] uppercase',
        className,
      )}
      style={{ fontFamily: 'var(--font-label)' }}
    >
      {children}
    </span>
  );
}
