'use client';
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'span';
};

export function Reveal({ children, delay = 0, y = 12, className, as = 'div' }: Props) {
  const reduce = useReducedMotion();
  const MElem: any = (m as any)[as] ?? m.div;
  return (
    <LazyMotion features={domAnimation}>
      <MElem
        initial={reduce ? false : { opacity: 0, y }}
        whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </MElem>
    </LazyMotion>
  );
}

/** Children stagger-reveal container. */
export function Stagger({
  children,
  step = 0.08,
  className,
  as = 'div',
}: { children: ReactNode; step?: number; className?: string; as?: 'div' | 'ul' | 'ol' }) {
  const reduce = useReducedMotion();
  const MElem: any = (m as any)[as] ?? m.div;
  return (
    <LazyMotion features={domAnimation}>
      <MElem
        initial={reduce ? false : 'hidden'}
        whileInView={reduce ? undefined : 'show'}
        viewport={{ once: true, margin: '-60px' }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: step } },
        }}
        className={className}
      >
        {children}
      </MElem>
    </LazyMotion>
  );
}

export function StaggerItem({ children, className, y = 12 }: { children: ReactNode; className?: string; y?: number }) {
  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y },
        show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}
