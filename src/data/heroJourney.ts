export type HeroPin = {
  categoryNumber: string;
  label: string;
  href: string;
  x: number; // % of frame width (before cover crop)
  y: number; // % of frame height (before cover crop)
  side?: 'left' | 'right' | 'top' | 'bottom';
  review?: boolean;
};

export type HeroChapter = {
  id: string;
  label: string;
  time: number;
  frame: number;
  holdShare: number;
  focusY: number; // 0 = top, 1 = bottom — controls which part of the frame stays visible under cover crop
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
    focusY: 0.6,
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
    focusY: 0.5,
    line: 'Atithi means guest.',
    pins: [],
  },
  {
    id: 'k3',
    label: 'Lobby',
    time: 7.5,
    frame: 114,
    holdShare: 0.14,
    focusY: 0.5,
    heading: 'One partner, nine categories.',
    pins: [
      { categoryNumber: '02', label: 'Ceilings',              href: '/products/ceilings',              x: 50, y: 8,  side: 'bottom', review: true }, // TODO(review) cove-lit ceiling above the chandelier
      { categoryNumber: '04', label: 'Lighting & Electricals', href: '/products/lighting-electricals',  x: 48, y: 22, side: 'left',   review: true }, // TODO(review) chandelier
      { categoryNumber: '03', label: 'Walls',                  href: '/products/walls',                 x: 25, y: 42, side: 'right',  review: true }, // TODO(review) marble arch and walnut fluted wall
      { categoryNumber: '05', label: 'Furniture',              href: '/products/furniture',              x: 40, y: 62, side: 'right',  review: true }, // TODO(review) sofa and armchairs
      { categoryNumber: '01', label: 'Flooring',               href: '/products/flooring',              x: 50, y: 88, side: 'top',    review: true }, // TODO(review) marble floor with inlay
    ],
  },
  {
    id: 'k4',
    label: 'Corridor and door',
    time: 13.5,
    frame: 204,
    holdShare: 0.08,
    focusY: 0.3,
    line: 'One team, one schedule, one point of responsibility.',
    pins: [
      { categoryNumber: '09', label: 'Room doors',   href: '/products/doors-safety', x: 46, y: 58, side: 'left',   review: true }, // TODO(review) door panel
      { categoryNumber: '09', label: 'Smart locks',   href: '/products/doors-safety', x: 54, y: 50, side: 'right',  review: true }, // TODO(review) key-card lock
      { categoryNumber: '09', label: 'Signage',       href: '/products/doors-safety', x: 46, y: 30, side: 'right',  review: true }, // TODO(review) gold number plate
      { categoryNumber: '09', label: 'Fire safety',   href: '/products/doors-safety', x: 68, y: 10, side: 'left',   review: true }, // TODO(review) smoke detector on ceiling
    ],
  },
  {
    id: 'k5',
    label: 'Premium room',
    time: 17.5,
    frame: 264,
    holdShare: 0.12,
    focusY: 0.55,
    line: 'Built to your drawings.',
    pins: [
      { categoryNumber: '05', label: 'Furniture',              href: '/products/furniture',              x: 30, y: 50, side: 'right',  review: true }, // TODO(review) headboard and bed
      { categoryNumber: '06', label: 'Bedding & Linen',        href: '/products/bedding-linen',          x: 38, y: 65, side: 'right',  review: true }, // TODO(review) bed runner and pillows
      { categoryNumber: '08', label: 'Appliances & Amenities', href: '/products/appliances-amenities',   x: 72, y: 40, side: 'left',   review: true }, // TODO(review) bathrobe and tea tray
      { categoryNumber: '08', label: 'TV',                     href: '/products/appliances-amenities',   x: 12, y: 35, side: 'right',  review: true }, // TODO(review) TV on wall
    ],
  },
  {
    id: 'k6',
    label: 'Bathroom',
    time: 21,
    frame: 316,
    holdShare: 0.10,
    focusY: 0.5,
    line: 'Hotel-grade materials, chosen for heavy daily use.',
    closingLine: "Let's get your rooms guest-ready.",
    showButtons: true,
    pins: [
      { categoryNumber: '07', label: 'Taps & showers',  href: '/products/bathroom', x: 20, y: 42, side: 'right',  review: true }, // TODO(review) rain shower head
      { categoryNumber: '07', label: 'Fittings',         href: '/products/bathroom', x: 50, y: 28, side: 'bottom', review: true }, // TODO(review) arched LED mirror frame
      { categoryNumber: '07', label: 'Sanitaryware',     href: '/products/bathroom', x: 50, y: 62, side: 'top',    review: true }, // TODO(review) basin
      { categoryNumber: '07', label: 'Accessories',      href: '/products/bathroom', x: 80, y: 38, side: 'left',   review: true }, // TODO(review) towel rail and robe
    ],
  },
];

export const PROGRESS_DOTS = HERO_CHAPTERS.map(ch => ({
  id: ch.id,
  label: ch.label,
  number: HERO_CHAPTERS.indexOf(ch) + 1,
}));
