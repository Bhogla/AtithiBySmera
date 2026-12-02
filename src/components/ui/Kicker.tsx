import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

/** IBM Plex Sans 600, uppercase, wide-tracked label. Blueprint Part 3. */
export function Kicker({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-block text-[11px] md:text-[12px] uppercase',
        'tracking-[0.18em] font-semibold text-[var(--color-maroon-700)]',
        className,
      )}
      style={{ fontFamily: 'var(--font-label)' }}
    >
      {children}
    </span>
  );
}
