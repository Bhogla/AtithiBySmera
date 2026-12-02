'use client';
import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EnquiryModal } from '@/components/layout/EnquiryModal';
import { WA } from '@/lib/whatsapp';

/** Shared bottom-of-page CTA band. Opens the enquiry modal and offers WhatsApp. */
export function QuoteCta({ title = "Let's plan your next opening together.", lead, prefillPropertyType }:
  { title?: string; lead?: string; prefillPropertyType?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="band-sand">
      <Container className="py-14 md:py-20 text-center">
        <SectionHeader kicker="Partner with us" title={title} lead={lead ?? "Share your room count and opening date. We come back with room layouts, material options and a plan."} align="center" className="mx-auto" />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => setOpen(true)} size="lg">Request a quotation</Button>
          <Button href={WA.quote()} variant="secondary" size="lg">Book a site visit on WhatsApp</Button>
        </div>
      </Container>
      <EnquiryModal open={open} onClose={() => setOpen(false)} source="quote" prefillPropertyType={prefillPropertyType} />
    </section>
  );
}
