// Clients of SMERA and Aasna Urza. Brochure p.27 disclaimer sentences are kept verbatim.
// Lemon Tree is hidden because the source logo is 237x139 (too low-res to display cleanly).

export type ClientLogo = {
  slug: string;
  name: string;
  src: string;
  hidden?: boolean;
  todo?: string;
};

export const CLIENTS: ClientLogo[] = [
  { slug: 'taj',           name: 'Taj',              src: '/images/clients/transparent/taj.webp' },
  { slug: 'marriott',      name: 'Marriott',         src: '/images/clients/transparent/marriot.webp' },
  { slug: 'hyatt',         name: 'Hyatt',            src: '/images/clients/transparent/hyatt.webp' },
  { slug: 'sarron',        name: 'Sarron',           src: '/images/clients/transparent/sarron.webp' },
  { slug: 'itc-hotels',    name: 'ITC Hotels',       src: '/images/clients/transparent/itc hotels.webp' },
  { slug: 'holiday-inn',   name: 'Holiday Inn',      src: '/images/clients/transparent/holiday inn.webp' },
  { slug: 'lemon-tree',    name: 'Lemon Tree',       src: '/images/clients/transparent/lemon tree.webp' },
  { slug: 'club-mahindra', name: 'Club Mahindra',    src: '/images/clients/transparent/club.webp' },
  { slug: 'leisure',       name: 'Leisure Hotels',   src: '/images/clients/transparent/leisure.webp' },
  { slug: 'himachal',      name: 'Himachal Tourism',  src: '/images/clients/transparent/himachal .webp' },
];

export const visibleClients = () => CLIENTS.filter(c => !c.hidden);

// Clients page uses this header plus the two verbatim brochure sentences underneath.
export const CLIENTS_HEADER =
  'Hotels that worked with our group companies, SMERA and Aasna Urza';

// Verbatim from brochure p.27.
export const CLIENTS_DISCLAIMERS = [
  'Hotels that have worked with our group companies, SMERA and Aasna Urza. Atithi brings the same team and standards to hotel room interiors.',
  'Logos are trademarks of their respective owners and are shown as clients of SMERA and Aasna Urza.',
];
