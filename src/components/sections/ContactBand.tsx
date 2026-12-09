import { Phone, MessageCircle, Mail, MapPin } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CONTACT, WA_MESSAGES } from '@/data/site';

const hasTodo = (s: string) => typeof s === 'string' && s.startsWith('TODO(client)');

export function ContactBand() {
  const showAddress = !hasTodo(CONTACT.address);
  const showMap = !hasTodo(CONTACT.mapUrl);
  return (
    <section className="band-ivory">
      <Container className="py-12 md:py-16">
        <SectionHeader kicker="Contact" title="Talk to Atithi." lead="We call back the same working day." />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT.phones.map(p => (
            <ContactItem key={`call-${p.label}`} icon={<Phone size={18} />} label="Call" href={p.tel} value={p.display} />
          ))}
          {CONTACT.phones.map(p => (
            <ContactItem key={`wa-${p.label}`} icon={<MessageCircle size={18} />} label="WhatsApp" href={`https://wa.me/${p.whatsapp}?text=${encodeURIComponent(WA_MESSAGES.general)}`} value={p.display} />
          ))}
          <ContactItem icon={<Mail size={18} />}   label="Email" href={CONTACT.emailHref} value={CONTACT.email} />
          <ContactItem icon={<MapPin size={18} />}  label="Visit" value={CONTACT.city} href={showMap ? CONTACT.mapUrl : undefined} />
        </ul>
        {showAddress && (
          <p className="mt-6 text-[14px] text-[var(--color-ink-muted)]">{CONTACT.address}</p>
        )}
      </Container>
    </section>
  );
}

function ContactItem({ icon, label, value, href }:
  { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const Inner = (
    <>
      <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[var(--color-gold-500)]" style={{ fontFamily: 'var(--font-label)' }}>
        <span className="text-[var(--color-maroon-700)]">{icon}</span> {label}
      </span>
      <span className="block mt-2 text-[16px] font-semibold text-[var(--color-walnut-700)]">{value}</span>
    </>
  );
  return (
    <li className="rounded-[12px] border border-[var(--color-line)] p-5 bg-[var(--color-ivory)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-rise)] transition-shadow duration-300">
      {href ? <a href={href} className="block" target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}>{Inner}</a> : <div>{Inner}</div>}
    </li>
  );
}
