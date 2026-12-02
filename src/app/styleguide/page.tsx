'use client';
import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ConceptChip } from '@/components/ui/ConceptChip';
import { ArchImage } from '@/components/ui/ArchImage';
import { EnquiryModal } from '@/components/layout/EnquiryModal';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';

const TOKENS: { name: string; hex: string; use?: string }[] = [
  { name: 'maroon-900', hex: '#3E100F', use: 'band deep' },
  { name: 'maroon-700', hex: '#5D1918', use: 'primary buttons' },
  { name: 'maroon-500', hex: '#7E2A26' },
  { name: 'maroon-100', hex: '#F3E3E0' },
  { name: 'gold-500',   hex: '#CF964A', use: 'rules, icons, numbers' },
  { name: 'gold-300',   hex: '#E3BC85' },
  { name: 'walnut-700', hex: '#5B3A24', use: 'headings, footer' },
  { name: 'ivory',      hex: '#F8F3EA', use: 'canvas' },
  { name: 'sand',       hex: '#EFE5D6', use: 'alt sections' },
  { name: 'line',       hex: '#D9CBB4' },
  { name: 'ink',        hex: '#2A1E1A', use: 'body' },
  { name: 'ink-muted',  hex: '#6B5B52' },
];

export default function Styleguide() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Container className="py-16 md:py-20">
        <Kicker>Design system</Kicker>
        <h1 className="mt-3">Styleguide</h1>
        <p className="mt-4 max-w-[60ch] text-[var(--color-ink-muted)]">
          Tokens, type scale and every primitive. Use this page to check contrast, focus, and that gold never carries body text.
        </p>
      </Container>

      {/* Colours */}
      <Container className="pb-10">
        <SectionHeader kicker="Tokens · Colour" title="Palette" />
        <ul className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {TOKENS.map(t => (
            <li key={t.name} className="rounded-[10px] overflow-hidden border border-[var(--color-line)]">
              <div style={{ background: t.hex }} className="h-20" />
              <div className="p-3">
                <div className="text-[13px] font-semibold">{t.name}</div>
                <div className="text-[11px] text-[var(--color-ink-muted)] font-mono">{t.hex}</div>
                {t.use && <div className="text-[11px] text-[var(--color-ink-muted)] mt-1">{t.use}</div>}
              </div>
            </li>
          ))}
        </ul>
      </Container>

      {/* Typography */}
      <section className="band-sand">
        <Container className="py-12">
          <SectionHeader kicker="Tokens · Type" title="Type scale" />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h1>Display heading h1</h1>
              <h2>Section heading h2</h2>
              <h3>Sub-heading h3</h3>
              <p>Body paragraph in Open Sans. The three fonts are self-hosted as WOFF2 via next/font/local, then exposed as --font-display, --font-sans and --font-label.</p>
              <Kicker>IBM Plex Sans · Label kicker</Kicker>
            </div>
            <div className="space-y-4">
              <div className="rule-gold" />
              <div style={{ fontFamily: 'var(--font-display)' }} className="text-[64px] leading-[1.02] text-[var(--color-walnut-700)]">01</div>
              <div style={{ fontFamily: 'var(--font-display)' }} className="text-[40px] leading-tight text-[var(--color-walnut-700)]">Every room, ready for the guest.</div>
              <div style={{ fontFamily: 'var(--font-sans)' }} className="text-[15px] text-[var(--color-ink)]">Open Sans body copy, 15px, line-height 1.6.</div>
              <div style={{ fontFamily: 'var(--font-label)' }} className="text-[12px] tracking-[0.18em] uppercase text-[var(--color-maroon-700)]">01 · FLOORING · PRODUCT RANGE</div>
            </div>
          </div>
        </Container>
      </section>

      {/* Buttons */}
      <Container className="py-12">
        <SectionHeader kicker="Primitives" title="Buttons" />
        <div className="mt-6 flex flex-wrap gap-3 items-center">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
          <Button onClick={() => setOpen(true)}>Open enquiry modal</Button>
        </div>
      </Container>

      {/* Cards and chips */}
      <Container className="py-6">
        <SectionHeader kicker="Primitives" title="Cards, badges, concept chip" />
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Card className="p-5"><Badge>Catalogue</Badge><h3 className="mt-3 text-[20px]">Card title</h3><p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">Card body. Warm ivory canvas, line border, soft shadow.</p></Card>
          <Card className="p-5"><ConceptChip /><h3 className="mt-3 text-[20px]">AI render card</h3><p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">Use the concept chip whenever an image is AI or 3D.</p></Card>
          <Card className="p-5"><Kicker>Kicker</Kicker><div className="rule-gold my-3" /><h3 className="text-[20px]">Thin gold rule</h3><p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">Rules carry section counters and separators.</p></Card>
        </div>
      </Container>

      {/* Arch image */}
      <Container className="py-12">
        <SectionHeader kicker="Primitives" title="Arch image" />
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1.2fr] items-center">
          <ArchImage src="/images/concepts/mountain-resort-suite.webp" alt="Concept: mountain resort suite" concept />
          <div>
            <p className="text-[var(--color-ink-muted)]">Arch frame by border-radius so the mask is consistent across browsers. The concept chip pins to the bottom-left over the image.</p>
            <ul className="mt-4 text-[14px] list-disc pl-5 text-[var(--color-ink-muted)] space-y-1">
              <li>aspect defaults to 4/5</li>
              <li>uses next/image with fill</li>
              <li>concept chip is a prop</li>
            </ul>
          </div>
        </div>
      </Container>

      {/* Motion wrapper demo */}
      <section className="band-sand">
        <Container className="py-12">
          <SectionHeader kicker="Primitives" title="Reveal and stagger" lead="Everything respects prefers-reduced-motion." />
          <Stagger className="mt-8 grid gap-4 md:grid-cols-3">
            {[1,2,3].map(i => (
              <StaggerItem key={i}>
                <Card className="p-5"><Kicker>0{i}</Kicker><h3 className="mt-2 text-[18px]">Stagger item {i}</h3><p className="mt-2 text-[13px] text-[var(--color-ink-muted)]">Items fade and lift in sequence.</p></Card>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-8">
            <Reveal><p className="text-[var(--color-ink-muted)]">A single reveal, for prose or one feature image.</p></Reveal>
          </div>
        </Container>
      </section>

      <EnquiryModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
