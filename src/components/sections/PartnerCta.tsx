'use client';
import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { EnquiryModal } from '@/components/layout/EnquiryModal';
import { PARTNER } from '@/data/partner';
import { WA } from '@/lib/whatsapp';

export function PartnerCta() {
  const [open, setOpen] = useState(false);
  return (
    <section className="band-ivory">
      <Container className="py-12 md:py-16">
        <SectionHeader kicker="Partner with us" title="Let's plan your next opening together." lead="Share your room count and opening date. We come back with room layouts, material options and a clear plan." />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {PARTNER.map(p => (
            <li key={p.number} className="rounded-[12px] border border-[var(--color-line)] p-6 bg-[var(--color-ivory)] shadow-[var(--shadow-soft)]">
              <div className="text-[36px] leading-none text-[var(--color-gold-500)]" style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>
                {p.number}
              </div>
              <h3 className="mt-3 text-[20px]">{p.title}</h3>
              <p className="mt-2 text-[14px] text-[var(--color-ink-muted)]">{p.line}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={() => setOpen(true)} size="lg">Request a quotation</Button>
          <Button href={WA.quote()} variant="secondary" size="lg">Book a site visit on WhatsApp</Button>
        </div>
      </Container>
      <EnquiryModal open={open} onClose={() => setOpen(false)} source="quote" />
    </section>
  );
}
