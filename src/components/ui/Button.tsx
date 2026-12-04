'use client';
import { cn } from '@/lib/cn';
import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline-light';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-sans font-semibold ' +
  'rounded-[10px] transition-colors duration-200 cursor-pointer select-none ' +
  'focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-3 ' +
  'disabled:opacity-60 disabled:cursor-not-allowed';

const variants: Record<Variant, string> = {
  primary:
    'bg-[var(--color-maroon-700)] text-[var(--color-ivory)] ' +
    'hover:bg-[var(--color-maroon-900)]',
  secondary:
    'bg-[var(--color-ivory)] text-[var(--color-maroon-700)] border border-[var(--color-line)] ' +
    'hover:bg-[var(--color-sand)] hover:border-[var(--color-gold-500)]',
  ghost:
    'bg-transparent text-[var(--color-maroon-700)] ' +
    'hover:text-[var(--color-maroon-900)] hover:bg-[var(--color-maroon-100)]',
  'outline-light':
    'bg-transparent text-[var(--color-ivory)] border border-[var(--color-ivory)]/60 ' +
    'hover:bg-[var(--color-ivory)]/15 hover:border-[var(--color-ivory)]',
};

const sizes: Record<Size, string> = {
  sm: 'min-h-[40px] px-3.5 text-[13px]',
  md: 'min-h-[44px] px-5 text-sm',
  lg: 'min-h-[52px] px-6 text-[15px]',
};

export type ButtonProps =
  (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
  | ({ href: string; onClick?: () => void; children?: ReactNode; className?: string;
       variant?: Variant; size?: Size; });

export function Button(props: any) {
  const { variant = 'primary', size = 'md', className, children, href, ...rest } = props;
  const cls = cn(base, variants[variant as Variant], sizes[size as Size], className);
  if (href) {
    const external = /^https?:\/\//.test(href);
    return external ? (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>
    ) : (
      <Link href={href} className={cls}>{children}</Link>
    );
  }
  return <button className={cls} {...rest}>{children}</button>;
}
