// Brand, contact, socials, WhatsApp pre-filled messages.
// Unknowns are left as TODO(client) strings (not empty) so UI never shows "undefined".

export const BRAND = {
  name: 'Atithi by SMERA',
  short: 'Atithi',
  parent: 'SMERA',
  sister: 'Aasna Urza',
  tagline: 'Every room, ready for the guest.',
  tagline2: 'From bare walls to the first guest.',
  tagline3: 'From floor to ceiling.',
  intro:
    'Atithi by SMERA supplies and installs everything a hospitality project needs once construction is complete. One team, one schedule, one point of responsibility, from room layout to handover.',
  nameMeaning:
    'Atithi means guest. From Atithi Devo Bhava, the guest is god. It is how we think about every room we furnish.',
  owner: 'Siddharth',
};

export type ContactPhone = {
  label: string;
  display: string;
  tel: string;
  whatsapp: string;
};

export const PHONES: ContactPhone[] = [
  { label: 'primary',  display: '+91 97192 95383', tel: 'tel:+919719295383', whatsapp: '919719295383' },
  { label: 'secondary', display: '+91 81264 75070', tel: 'tel:+918126475070', whatsapp: '918126475070' },
];

export const CONTACT = {
  city: 'Dehradun, Uttarakhand',
  address: 'TODO(client): full postal address',
  mapUrl: 'TODO(client): Google Maps pin URL',
  phones: PHONES,
  phone: PHONES[0].display,
  phoneHref: PHONES[0].tel,
  whatsapp: PHONES[0].display,
  whatsappNumber: PHONES[0].whatsapp,
  email: 'info@atithibysmera.com',
  emailHref: 'mailto:info@atithibysmera.com',
  domain: 'TODO(client): final domain',
  hours: 'TODO(client): business hours',
};

export const SOCIALS: { label: string; href: string }[] = [
  // TODO(client): confirm handles before publishing
];

/**
 * Pre-filled WhatsApp openers. The whatsapp helper appends a short context (page, UTM)
 * so the right lead source lands in Google Sheets.
 */
export const WA_MESSAGES = {
  general:
    "Hello Atithi team, I would like to discuss a hospitality interiors project. My property is in __________.",
  quote:
    "Hello Atithi team, I would like a room-wise quotation. Property type: __________. Rooms: __________.",
  category: (title: string) =>
    `Hello Atithi team, I would like to know more about ${title} for a hospitality project.`,
  catalogue:
    "Hello Atithi team, I would like to receive the Atithi catalogue by WhatsApp.",
};
