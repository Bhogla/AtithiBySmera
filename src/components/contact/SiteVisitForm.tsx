'use client';
import { useState } from 'react';
import { sendLead } from '@/lib/lead';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { SEGMENTS } from '@/data/segments';

const MONTHS = ['This month', '1 to 3 months', '3 to 6 months', '6 to 12 months', '12+ months'];

/**
 * Site visit request. Posts via lib/lead.ts to NEXT_PUBLIC_LEAD_ENDPOINT.
 * On unset endpoint, lead.ts logs to console and we still show the thank-you.
 */
export function SiteVisitForm() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSending(true);
    await sendLead({
      source: 'contact',
      name:  String(data.get('name') || ''),
      phone: String(data.get('phone') || ''),
      email: String(data.get('email') || ''),
      propertyType: String(data.get('propertyType') || ''),
      message: [
        `Property: ${String(data.get('propertyName') || '')}`,
        `City: ${String(data.get('city') || '')}`,
        `Preferred month: ${String(data.get('preferredMonth') || '')}`,
        '',
        String(data.get('message') || ''),
      ].join('\n'),
    });
    setSending(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-6 md:p-8">
        <Kicker>Thank you</Kicker>
        <h3 className="mt-3 text-[24px]">We have your site visit request.</h3>
        <p className="mt-3 text-[var(--color-ink-muted)]">The Atithi team will call back the same working day to confirm a time.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-6 md:p-8 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name"      name="name"         type="text" required />
        <Field label="Phone"          name="phone"        type="tel"  required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email (optional)"  name="email"         type="email" />
        <Field label="Property name"     name="propertyName"  type="text" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="City"              name="city"          type="text" required />
        <Select label="Property type"    name="propertyType" required options={SEGMENTS.map(s => s.title)} />
      </div>
      <Select label="Preferred month for the site visit" name="preferredMonth" required options={MONTHS} />
      <div>
        <label htmlFor="message" className="block text-sm font-semibold text-[var(--color-walnut-700)] mb-1.5">Anything else</label>
        <textarea id="message" name="message" rows={3}
          className="w-full rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-3 text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2"
          placeholder="Room count, opening date, anything you want us to know"
        />
      </div>
      <div className="flex items-center justify-end pt-1">
        <Button type="submit" size="lg" disabled={sending}>
          {sending ? 'Sending…' : 'Request a site visit'}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, name, type, required }: { label: string; name: string; type: string; required?: boolean }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-[var(--color-walnut-700)] mb-1.5">
        {label}{required && <span aria-hidden className="text-[var(--color-maroon-700)]"> *</span>}
      </label>
      <input id={name} name={name} type={type} required={required}
        className="w-full min-h-[44px] rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] px-3 text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2"
      />
    </div>
  );
}

function Select({ label, name, options, required }: { label: string; name: string; options: readonly string[]; required?: boolean }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-[var(--color-walnut-700)] mb-1.5">
        {label}{required && <span aria-hidden className="text-[var(--color-maroon-700)]"> *</span>}
      </label>
      <select id={name} name={name} required={required} defaultValue=""
        className="w-full min-h-[44px] rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] px-3 text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2 cursor-pointer">
        <option value="" disabled>Select…</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
