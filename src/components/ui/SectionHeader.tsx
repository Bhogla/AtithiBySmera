import { cn } from '@/lib/cn';
import { Kicker } from './Kicker';

type Props = {
  kicker?: string;
  title: string;
  lead?: string;
  align?: 'left' | 'center';
  className?: string;
};

export function SectionHeader({ kicker, title, lead, align = 'left', className }: Props) {
  return (
    <header
      className={cn(
        'max-w-[720px]',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className,
      )}
    >
      {kicker && (
        <div className="mb-4 flex items-center gap-3">
          {align === 'center' && <span className="rule-gold" />}
          <Kicker>{kicker}</Kicker>
          <span className="rule-gold" />
        </div>
      )}
      <h2 className="font-[var(--font-display)]">{title}</h2>
      {lead && <p className="mt-4 text-[var(--color-ink-muted)] text-[17px] leading-relaxed">{lead}</p>}
    </header>
  );
}
