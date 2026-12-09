import { BRAND, CONTACT } from '@/data/site';

/** Minimal Organization JSON-LD. Full schema is added per-page in later phases. */
export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND.name,
    parentOrganization: { '@type': 'Organization', name: BRAND.parent },
    telephone: CONTACT.phones.map(p => p.display),
    email: CONTACT.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dehradun',
      addressRegion: 'Uttarakhand',
      addressCountry: 'IN',
    },
  };
}

/** LocalBusiness JSON-LD for /contact. */
export function localBusinessLd() {
  return {
    ...organizationLd(),
    '@type': 'LocalBusiness',
    priceRange: 'TODO(client)',
  };
}
