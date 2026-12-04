export type HeroPin = {
  categoryNumber: string;
  label: string;
  href: string;
  x: number; // % of desktop frame width
  y: number; // % of desktop frame height
  review?: boolean;
};

export type HeroChapter = {
  id: string;
  label: string;
  time: number;
  frame: number;
  holdShare: number;
  kicker?: string;
  heading?: string;
  line?: string;
  showButtons?: boolean;
  closingLine?: string;
  pins: HeroPin[];
};

export const HERO_ARIA_LABEL =
  'Concept visualisation: a walk from the hotel entrance through the lobby and a guest room to the bathroom';

export const HERO_CHAPTERS: HeroChapter[] = [
  {
    id: 'k1',
    label: 'Hotel overview',
    time: 0,
    frame: 1,
    holdShare: 0.08,
    kicker: 'ATITHI BY SMERA · HOTEL ROOM INTERIORS',
    heading: 'Every room, ready for the best.',
    line: 'We supply and install everything a hotel room needs, from floor to ceiling.',
    showButtons: true,
    pins: [],
  },
  {
    id: 'k2',
    label: 'Entrance',
    time: 4.5,
    frame: 69,
    holdShare: 0.04,
    line: 'Atithi means guest.',
    pins: [],
  },
  {
    id: 'k3',
    label: 'Lobby',
    time: 7.5,
    frame: 114,
    holdShare: 0.14,
    heading: 'One partner, nine categories.',
    pins: [
      { categoryNumber: '01', label: 'Flooring',              href: '/products/flooring',              x: 50, y: 88, review: true }, // TODO(review) marble floor with inlay
      { categoryNumber: '02', label: 'Ceilings',              href: '/products/ceilings',              x: 50, y: 10, review: true }, // TODO(review) cove lit ceiling
      { categoryNumber: '03', label: 'Walls',                 href: '/products/walls',                 x: 52, y: 45, review: true }, // TODO(review) walnut and marble feature wall
      { categoryNumber: '04', label: 'Lighting & Electricals', href: '/products/lighting-electricals', x: 48, y: 22, review: true }, // TODO(review) chandelier
      { categoryNumber: '05', label: 'Furniture',             href: '/products/furniture',             x: 42, y: 65, review: true }, // TODO(review) sofa and armchairs
    ],
  },
  {
    id: 'k4',
    label: 'Corridor and door',
    time: 13.5,
    frame: 204,
    holdShare: 0.08,
    line: 'One team, one schedule, one point of responsibility.',
    pins: [
      { categoryNumber: '09', label: 'Room doors',   href: '/products/doors-safety', x: 48, y: 55, review: true }, // TODO(review) the door
      { categoryNumber: '09', label: 'Smart locks',  href: '/products/doors-safety', x: 56, y: 52, review: true }, // TODO(review) key-card lock
      { categoryNumber: '09', label: 'Fire safety',  href: '/products/doors-safety', x: 68, y: 12, review: true }, // TODO(review) smoke detector
      { categoryNumber: '09', label: 'Signage',      href: '/products/doors-safety', x: 48, y: 28, review: true }, // TODO(review) exit sign and number plate
    ],
  },
  {
    id: 'k5',
    label: 'Premium room',
    time: 17.5,
    frame: 264,
    holdShare: 0.12,
    line: 'Built to your drawings.',
    pins: [
      { categoryNumber: '05', label: 'Furniture',          href: '/products/furniture',         x: 32, y: 55, review: true }, // TODO(review) bed and headboard
      { categoryNumber: '06', label: 'Bedding & Linen',    href: '/products/bedding-linen',     x: 38, y: 68, review: true }, // TODO(review) bedding, runner, curtains
      { categoryNumber: '08', label: 'Appliances & Amenities', href: '/products/appliances-amenities', x: 72, y: 42, review: true }, // TODO(review) tea tray, TV, robe
    ],
  },
  {
    id: 'k6',
    label: 'Bathroom',
    time: 21,
    frame: 316,
    holdShare: 0.10,
    line: 'Hotel-grade materials, chosen for heavy daily use.',
    closingLine: "Let's get your rooms guest-ready.",
    showButtons: true,
    pins: [
      { categoryNumber: '07', label: 'Sanitaryware',    href: '/products/bathroom', x: 50, y: 60, review: true }, // TODO(review) basin
      { categoryNumber: '07', label: 'Taps & showers',  href: '/products/bathroom', x: 22, y: 45, review: true }, // TODO(review) rain shower
      { categoryNumber: '07', label: 'Fittings',        href: '/products/bathroom', x: 50, y: 30, review: true }, // TODO(review) arched LED mirror, vanity
      { categoryNumber: '07', label: 'Accessories',     href: '/products/bathroom', x: 82, y: 35, review: true }, // TODO(review) towel rail and robe
    ],
  },
];

export const PROGRESS_DOTS = HERO_CHAPTERS.map(ch => ({
  id: ch.id,
  label: ch.label,
  number: HERO_CHAPTERS.indexOf(ch) + 1,
}));
