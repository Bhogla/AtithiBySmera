import { cn } from '@/lib/cn';

/** Small gold-outlined pill reading "Concept visualisation". Used on every AI/3D render. */
export function ConceptChip({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1',
        'bg-[rgba(248,243,234,0.92)] text-[var(--color-maroon-700)]',
        'border border-[var(--color-gold-500)]',
        'text-[10px] font-semibold tracking-[0.08em] uppercase',
        'backdrop-blur-[2px]',
        className,
      )}
      style={{ fontFamily: 'var(--font-label)' }}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[var(--color-gold-500)]" />
      Concept visualisation
    </span>
  );
}
