import type { Metadata } from 'next';
import { Phone, MessageCircle, Mail, MapPin } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Kicker } from '@/components/ui/Kicker';
import { SiteVisitForm } from '@/components/contact/SiteVisitForm';
import { CONTACT, BRAND, WA_MESSAGES } from '@/data/site';
import { localBusinessLd } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Contact · Dehradun, Uttarakhand',
  description: 'Call, WhatsApp, email or request a site visit. We call back the same working day.',
  alternates: { canonical: '/contact' },
};

const SITE = 'https://example.com';
function breadcrumbLd() {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',    item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE}/contact` },
    ],
  };
}

const hasTodo = (s: string) => typeof s === 'string' && s.startsWith('TODO(client)');

export default function ContactPage() {
  const showFullAddress = !hasTodo(CONTACT.address);
  // TODO(client): drop in an embedded map once a map pin URL is confirmed in site.ts
  const showMap = !hasTodo(CONTACT.mapUrl);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbLd(), localBusinessLd()]) }} />

      <section className="band-ivory">
        <Container className="pt-12 md:pt-16 pb-10 md:pb-12 grid gap-10 md:grid-cols-[1fr_1fr] md:items-start">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="rule-gold" />
              <Kicker>Contact Atithi</Kicker>
            </div>
            <h1 className="max-w-[18ch]">Talk to Atithi.</h1>
            <p className="mt-5 text-[17px] text-[var(--color-ink-muted)] max-w-[52ch]">
              We call back the same working day with next steps.
            </p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {CONTACT.phones.map(p => (
                <Item key={`call-${p.label}`} icon={<Phone size={18} />} label="Call" href={p.tel} value={p.display} />
              ))}
              {CONTACT.phones.map(p => (
                <Item key={`wa-${p.label}`} icon={<MessageCircle size={18} />} label="WhatsApp" href={`https://wa.me/${p.whatsapp}?text=${encodeURIComponent(WA_MESSAGES.general)}`} value={p.display} external />
              ))}
              <Item icon={<Mail size={18} />}          label="Email"    href={CONTACT.emailHref}  value={CONTACT.email} />
              <Item icon={<MapPin size={18} />}        label="Visit"    href={showMap ? CONTACT.mapUrl : undefined} value={CONTACT.city} external />
            </ul>
            {showFullAddress && (
              <p className="mt-5 text-[14px] text-[var(--color-ink-muted)]">{CONTACT.address}</p>
            )}
            <p className="mt-6 text-[12px] text-[var(--color-ink-muted)]">
              {BRAND.name} is a brand of {BRAND.parent}, sister to {BRAND.sister}.
            </p>
          </div>

          <SiteVisitForm />
        </Container>
      </section>

      {/* If no map pin exists yet, skip the map section entirely. */}
      {showMap && (
        <section className="band-sand">
          <Container className="py-12 md:py-16">
            <SectionHeader kicker="Find us" title="Our studio in Dehradun." />
            {/* TODO(client): embed Google Maps iframe pointing at CONTACT.mapUrl */}
          </Container>
        </section>
      )}
    </>
  );
}

function Item({ icon, label, value, href, external }:
  { icon: React.ReactNode; label: string; value: string; href?: string; external?: boolean }) {
  const inner = (
    <>
      <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[var(--color-gold-500)]" style={{ fontFamily: 'var(--font-label)' }}>
        <span className="text-[var(--color-maroon-700)]">{icon}</span> {label}
      </span>
      <span className="block mt-2 text-[16px] font-semibold text-[var(--color-walnut-700)]">{value}</span>
    </>
  );
  return (
    <li className="rounded-[12px] border border-[var(--color-line)] p-5 bg-[var(--color-ivory)]">
      {href ? (
        <a href={href} className="block" target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{inner}</a>
      ) : (<div>{inner}</div>)}
    </li>
  );
}
