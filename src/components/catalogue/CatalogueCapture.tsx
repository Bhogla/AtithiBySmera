'use client';
import { useState } from 'react';
import { sendLead } from '@/lib/lead';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';

/**
 * Small optional capture that NEVER blocks the download. The download link is
 * always visible; the form posts to the lead endpoint with source=catalogue
 * and shows a thank-you state if filled.
 */
export function CatalogueCapture() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSending(true);
    await sendLead({
      source: 'catalogue',
      name:  String(data.get('name') || ''),
      phone: String(data.get('phone') || ''),
    });
    setSending(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-[12px] border border-[var(--color-gold-500)] bg-[var(--color-maroon-100)] p-5">
        <Kicker>Thank you</Kicker>
        <p className="mt-2 text-[14px] text-[var(--color-maroon-900)]">We will reach out about your project. The catalogue should already be downloading.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-5 grid gap-3">
      <Kicker>Tell us who is downloading (optional)</Kicker>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name"  type="text" placeholder="Your name"
          className="min-h-[44px] rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] px-3 text-sm focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)]" />
        <input name="phone" type="tel" placeholder="Phone"
          className="min-h-[44px] rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] px-3 text-sm focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)]" />
      </div>
      <div className="flex items-center justify-end">
        <Button type="submit" variant="secondary" disabled={sending}>
          {sending ? 'Sending…' : 'Share with Atithi'}
        </Button>
      </div>
    </form>
  );
}
