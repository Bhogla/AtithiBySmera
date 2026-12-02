// Main-nav structure. Used by Header + Mobile menu + Footer.
import { CATEGORIES } from './categories';
import { SEGMENTS } from './segments';

export type NavItem = {
  label: string;
  href?: string;
  mega?: 'products' | 'hotels';
};

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Products',      mega: 'products' },
  { label: 'How we work',   href: '/process' },
  { label: 'Who we serve',  mega: 'hotels' },
  { label: 'Design',        href: '/design' },
  { label: 'About',         href: '/about' },
];

export const MEGA_PRODUCTS = CATEGORIES.map(c => ({
  slug: c.slug,
  number: c.number,
  title: c.title,
  oneLine: c.oneLine,
  href: `/products/${c.slug}`,
  thumb: c.heroImage,
}));

export const MEGA_HOTELS = SEGMENTS.map(s => ({
  slug: s.slug,
  title: s.title,
  line: s.line,
  href: `/hotels/${s.slug}`,
  thumb: s.image,
}));

export const FOOTER_SECTIONS = [
  {
    title: 'Products',
    links: CATEGORIES.map(c => ({ label: c.title, href: `/products/${c.slug}` })),
  },
  {
    title: 'Who we serve',
    links: SEGMENTS.map(s => ({ label: s.title, href: `/hotels/${s.slug}` })),
  },
  {
    title: 'Atithi',
    links: [
      { label: 'How we work', href: '/process' },
      { label: 'Design',      href: '/design' },
      { label: 'Clients',     href: '/clients' },
      { label: 'About',       href: '/about' },
      { label: 'Get a quotation', href: '/quote' },
      { label: 'Contact',     href: '/contact' },
      { label: 'Download catalogue', href: '/catalogue/atithi-catalogue.pdf' },
    ],
  },
];
