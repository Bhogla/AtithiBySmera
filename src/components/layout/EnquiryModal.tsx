'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { sendLead } from '@/lib/lead';
import { Button } from '@/components/ui/Button';
import { Kicker } from '@/components/ui/Kicker';
import { SEGMENTS } from '@/data/segments';
import { X } from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
  source?: 'enquiry' | 'quote' | 'catalogue' | 'contact';
  prefillPropertyType?: string;
};

export function EnquiryModal({ open, onClose, source = 'enquiry', prefillPropertyType }: Props) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => firstFieldRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const submit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setSending(true);
    await sendLead({
      source,
      name: String(data.get('name') || ''),
      phone: String(data.get('phone') || ''),
      email: String(data.get('email') || ''),
      propertyType: String(data.get('propertyType') || ''),
      message: String(data.get('message') || ''),
    });
    setSending(false);
    setSent(true);
  }, [source]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-title"
      className="fixed inset-0 z-[80] flex items-end md:items-center justify-center bg-[rgba(42,30,26,0.45)] p-0 md:p-6"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        data-lenis-prevent
        className="w-full md:max-w-[560px] max-h-[92vh] overflow-y-auto overscroll-contain
                   bg-[var(--color-ivory)] rounded-t-[16px] md:rounded-[14px] shadow-[var(--shadow-rise)]
                   border border-[var(--color-line)]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between p-6 md:p-7 pb-0">
          <div>
            <Kicker>Enquiry</Kicker>
            <h3 id="enquiry-title" className="mt-2 text-2xl md:text-[28px]">Tell us about the project</h3>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">We call back the same working day with next steps.</p>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="rounded-full p-2 -m-2 text-[var(--color-ink-muted)] hover:text-[var(--color-maroon-700)] hover:bg-[var(--color-sand)] transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {sent ? (
          <div className="p-6 md:p-7">
            <div className="rule-gold mb-4" />
            <h4 className="text-xl">Thank you.</h4>
            <p className="mt-2 text-[var(--color-ink-muted)]">We have your details. The Atithi team will reach out shortly.</p>
            <div className="mt-6">
              <Button variant="secondary" onClick={onClose}>Close</Button>
            </div>
          </div>
        ) : (
          <form className="p-6 md:p-7 grid gap-4" onSubmit={submit}>
            <Field label="Your name" name="name" type="text" required inputRef={firstFieldRef} />
            <Field label="Phone"      name="phone" type="tel" required />
            <Field label="Email (optional)" name="email" type="email" />
            <div>
              <label htmlFor="propertyType" className="block text-sm font-semibold text-[var(--color-walnut-700)] mb-1.5">Property type</label>
              <select
                id="propertyType" name="propertyType"
                className="w-full min-h-[44px] rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] px-3 text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2 cursor-pointer"
                defaultValue={prefillPropertyType ?? ''}
              >
                <option value="" disabled>Select…</option>
                {SEGMENTS.map(s => <option key={s.slug} value={s.title}>{s.title}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-semibold text-[var(--color-walnut-700)] mb-1.5">Message</label>
              <textarea
                id="message" name="message" rows={3}
                className="w-full rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] p-3 text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2"
                placeholder="Room count, opening date, anything you want us to know"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={sending}>
                {sending ? 'Sending…' : 'Send enquiry'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, name, type, required, inputRef }:
  { label: string; name: string; type: string; required?: boolean; inputRef?: React.RefObject<HTMLInputElement | null> }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-[var(--color-walnut-700)] mb-1.5">
        {label}{required && <span aria-hidden className="text-[var(--color-maroon-700)]"> *</span>}
      </label>
      <input
        ref={inputRef as any}
        id={name} name={name} type={type} required={required}
        className="w-full min-h-[44px] rounded-[8px] border border-[var(--color-line)] bg-[var(--color-ivory)] px-3 text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--color-gold-500)] focus-visible:outline-offset-2"
      />
    </div>
  );
}
