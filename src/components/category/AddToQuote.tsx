'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { useQuoteSelection } from '@/lib/useQuoteSelection';
import { Check } from 'lucide-react';

export function AddToQuote({ slug, size = 'md' }: { slug: string; size?: 'sm' | 'md' | 'lg' }) {
  const { has, add, ready } = useQuoteSelection(slug);
  if (!ready) {
    return <Button size={size} disabled>Add this to my quotation</Button>;
  }
  if (has) {
    return (
      <Link
        href="/quote"
        className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-[10px] border border-[var(--color-gold-500)] bg-[var(--color-maroon-100)] text-[var(--color-maroon-900)] text-sm font-semibold hover:bg-[var(--color-maroon-700)] hover:text-[var(--color-ivory)] transition-colors cursor-pointer"
      >
        <Check size={16} aria-hidden /> Added. Review your quotation
      </Link>
    );
  }
  return <Button size={size} onClick={add}>Add this to my quotation</Button>;
}
