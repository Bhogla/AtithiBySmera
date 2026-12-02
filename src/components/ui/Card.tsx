import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'rounded-[10px] bg-[var(--color-ivory)] border border-[var(--color-line)]',
        'shadow-[var(--shadow-soft)] transition-shadow duration-200',
        'hover:shadow-[var(--shadow-rise)]',
        className,
      )}
    >
      {children}
    </div>
  );
}
