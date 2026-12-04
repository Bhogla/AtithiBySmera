'use client';
import { Phone, MessageCircle } from 'lucide-react';
import { CONTACT } from '@/data/site';
import { WA } from '@/lib/whatsapp';

export function FloatingCta() {
  return (
    <div className="floating-cta fixed right-4 bottom-4 md:right-6 md:bottom-6 z-40 flex flex-col gap-3">
      <a
        href={WA.general()}
        aria-label="Chat on WhatsApp"
        target="_blank" rel="noopener noreferrer"
        className="inline-flex h-[52px] w-[52px] md:h-[56px] md:w-[56px] items-center justify-center
                   rounded-full bg-[#25D366] text-white shadow-[var(--shadow-rise)]
                   hover:scale-[1.03] transition-transform cursor-pointer"
      >
        <MessageCircle size={22} aria-hidden />
      </a>
      <a
        href={CONTACT.phoneHref}
        aria-label="Call Atithi"
        className="inline-flex h-[52px] w-[52px] md:h-[56px] md:w-[56px] items-center justify-center
                   rounded-full bg-[var(--color-maroon-700)] text-[var(--color-ivory)]
                   shadow-[var(--shadow-rise)] hover:bg-[var(--color-maroon-900)]
                   transition-colors cursor-pointer"
      >
        <Phone size={20} aria-hidden />
      </a>
    </div>
  );
}
