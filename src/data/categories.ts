// The nine categories. Hotspot (x, y) coordinates are percentages of the cutaway
// image after the Phase 0.5b crop. They land at the leader-line endpoints of the
// original brochure illustrations and are marked TODO(review) so they can be nudged.

export type Variant = string;

export type ProductGroup = {
  slug: string;
  name: string;
  variants: Variant[];
  image: string; // path under /public/images/categories/<catSlug>/
};

export type Hotspot = {
  slug: string;        // product-group slug, matches groups[].slug
  label: string;       // name shown in the pin tooltip
  x: number;           // percent of image width
  y: number;           // percent of image height
  review?: boolean;    // TODO(review) flag for Phase 2 nudge
};

export type Faq = { q: string; a: string; todo?: boolean };

export type Zone = 'floor' | 'ceiling-walls' | 'room' | 'bath';

export type Category = {
  id: number;
  number: string;      // "01" … "09", for the maroon panel display
  slug: string;        // route slug, kebab-case
  title: string;
  oneLine: string;
  zone: Zone;          // filter chip: 01 floor, 02-03 ceiling-walls, 04-06 room, 07 bath, 08-09 room
  heroImage: string;
  cutaway: { image: string; hotspots: Hotspot[] };
  groups: ProductGroup[];
  faqs: Faq[];
};

export const ZONES: { id: Zone | 'all'; label: string }[] = [
  { id: 'all',           label: 'All' },
  { id: 'floor',         label: 'Floor' },
  { id: 'ceiling-walls', label: 'Ceiling and walls' },
  { id: 'room',          label: 'Room' },
  { id: 'bath',          label: 'Bath' },
];

// Baseline FAQ set per category. Known answers (supply + install, custom sizes)
// come from the brochure; lead-time stays TODO(client) until confirmed, so it
// never appears on the site.
const todoFaqs: Faq[] = [
  { q: 'Do you install, or only supply?',
    a: 'Both. Supply and installation are part of every category quotation. The Atithi crew handles the install on site.' },
  { q: 'Can you match custom sizes and finishes?',
    a: 'Yes. Furniture is made to your room drawings, and sizes, finishes and branding are set per room type.' },
  { q: 'What is the typical lead time for 20 rooms in this category?',
    a: 'TODO(client): typical timeline.', todo: true },
];

export const CATEGORIES: Category[] = [
  {
    id: 1, number: '01', slug: 'flooring', title: 'Flooring',
    oneLine: 'Floors that look right on day one and stay that way through thousands of check-ins.',
    zone: 'floor' as const,
    heroImage: '/images/categories/01-flooring/hero.webp',
    cutaway: {
      image: '/images/categories/01-flooring/hero.webp',
      hotspots: [
        { slug: 'tiles',         label: 'Tiles',           x: 25, y: 65, review: true },
        { slug: 'wooden',        label: 'Wooden flooring', x: 58, y: 60, review: true },
        { slug: 'carpets-rugs',  label: 'Carpets & rugs',  x: 36, y: 55, review: true },
        { slug: 'floor-heating', label: 'Floor heating',   x: 58, y: 84, review: true },
      ],
    },
    groups: [
      { slug: 'tiles',         name: 'Tiles',           variants: ['Vitrified', 'Ceramic', 'Marble-look slabs', 'Anti-skid bathroom tiles'], image: '/images/categories/01-flooring/tiles.webp' },
      { slug: 'wooden',        name: 'Wooden flooring', variants: ['Engineered wood', 'Laminate', 'SPC / vinyl planks'],                     image: '/images/categories/01-flooring/wooden.webp' },
      { slug: 'carpets-rugs',  name: 'Carpets & rugs',  variants: ['Wall-to-wall', 'Carpet tiles', 'Area rugs', 'Corridor runners'],         image: '/images/categories/01-flooring/carpets-rugs.webp' },
      { slug: 'floor-heating', name: 'Floor heating',   variants: ['Electric heating mats', 'Heating cables'],                                image: '/images/categories/01-flooring/floor-heating.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 2, number: '02', slug: 'ceilings', title: 'Ceilings',
    oneLine: 'Ceilings that set the mood of every room and hide what guests should never see.',
    zone: 'ceiling-walls' as const,
    heroImage: '/images/categories/02-ceilings/hero.webp',
    cutaway: {
      image: '/images/categories/02-ceilings/hero.webp',
      hotspots: [
        { slug: 'wooden',             label: 'Wooden ceiling',       x: 17, y: 16, review: true },
        { slug: 'armstrong',          label: 'Armstrong ceiling',    x: 30, y: 12, review: true },
        { slug: 'metal',              label: 'Metal ceiling',        x: 42, y: 12, review: true },
        { slug: 'aluminium',          label: 'Aluminium ceiling',    x: 55, y: 12, review: true },
        { slug: 'gypsum',             label: 'Gypsum ceiling',       x: 72, y: 18, review: true },
        { slug: 'cornices-mouldings', label: 'Cornices & mouldings', x: 80, y: 23, review: true },
      ],
    },
    groups: [
      { slug: 'wooden',             name: 'Wooden ceiling',       variants: ['Solid wood', 'Veneer planks', 'Slatted'],                   image: '/images/categories/02-ceilings/wooden.webp' },
      { slug: 'armstrong',          name: 'Armstrong ceiling',    variants: ['Mineral fibre grid tiles', 'Acoustic tiles'],               image: '/images/categories/02-ceilings/armstrong.webp' },
      { slug: 'metal',              name: 'Metal ceiling',        variants: ['Clip-in tiles', 'Perforated panels'],                       image: '/images/categories/02-ceilings/metal.webp' },
      { slug: 'aluminium',          name: 'Aluminium ceiling',    variants: ['Linear strips', 'Baffles', 'Open cell'],                    image: '/images/categories/02-ceilings/aluminium.webp' },
      { slug: 'gypsum',             name: 'Gypsum ceiling',       variants: ['Tray ceilings', 'Cove lighting', 'Plain'],                  image: '/images/categories/02-ceilings/gypsum.webp' },
      { slug: 'cornices-mouldings', name: 'Cornices & mouldings', variants: ['Ceiling cornices', 'Ceiling roses', 'Borders'],             image: '/images/categories/02-ceilings/cornices-mouldings.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 3, number: '03', slug: 'walls', title: 'Walls',
    oneLine: 'Wall finishes that give every room its character and stand up to daily guest-room use.',
    zone: 'ceiling-walls' as const,
    heroImage: '/images/categories/03-walls/hero.webp',
    cutaway: {
      image: '/images/categories/03-walls/hero.webp',
      hotspots: [
        { slug: 'panelling',              label: 'Wall panelling',          x: 12, y: 32, review: true },
        { slug: 'finishes',               label: 'Wall finishes',           x: 30, y: 30, review: true },
        { slug: 'stone-marble-cladding',  label: 'Stone & marble cladding', x: 56, y: 32, review: true },
        { slug: 'acoustic-panels',        label: 'Acoustic panels',         x: 80, y: 30, review: true },
      ],
    },
    groups: [
      { slug: 'panelling',              name: 'Wall panelling',          variants: ['Fluted wood', 'WPC panels', 'Upholstered panels'], image: '/images/categories/03-walls/panelling.webp' },
      { slug: 'finishes',               name: 'Wall finishes',           variants: ['Wallpaper', 'Textured paint', 'Feature walls'],    image: '/images/categories/03-walls/finishes.webp' },
      { slug: 'stone-marble-cladding',  name: 'Stone & marble cladding', variants: ['Marble', 'Granite', 'Stone veneer'],               image: '/images/categories/03-walls/stone-marble-cladding.webp' },
      { slug: 'acoustic-panels',        name: 'Acoustic panels',         variants: ['Fabric panels', 'Wooden slat panels'],             image: '/images/categories/03-walls/acoustic-panels.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 4, number: '04', slug: 'lighting-electricals', title: 'Lighting & Electricals',
    oneLine: 'Warm, layered lighting and simple controls that guests understand at a glance.',
    zone: 'room' as const,
    heroImage: '/images/categories/04-lighting-electricals/hero.webp',
    cutaway: {
      image: '/images/categories/04-lighting-electricals/hero.webp',
      hotspots: [
        { slug: 'decorative-lighting', label: 'Decorative lighting', x: 50, y: 24, review: true },
        { slug: 'lamps',               label: 'Lamps',               x: 32, y: 48, review: true },
        { slug: 'fans',                label: 'Fans',                x: 48, y: 15, review: true },
        { slug: 'switches-controls',   label: 'Switches & controls', x: 15, y: 45, review: true },
      ],
    },
    groups: [
      { slug: 'decorative-lighting', name: 'Decorative lighting', variants: ['Chandeliers (jhumar)', 'Pendants', 'Wall sconces'],       image: '/images/categories/04-lighting-electricals/decorative-lighting.webp' },
      { slug: 'lamps',               name: 'Lamps',               variants: ['Bedside', 'Table', 'Floor'],                               image: '/images/categories/04-lighting-electricals/lamps.webp' },
      { slug: 'fans',                name: 'Fans',                variants: ['Ceiling', 'Decorative', 'Exhaust'],                        image: '/images/categories/04-lighting-electricals/fans.webp' },
      { slug: 'switches-controls',   name: 'Switches & controls', variants: ['Modular switches', 'USB sockets', 'Key-card energy savers'], image: '/images/categories/04-lighting-electricals/switches-controls.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 5, number: '05', slug: 'furniture', title: 'Furniture',
    oneLine: 'Guest-room furniture made to your drawings and built for heavy daily use.',
    zone: 'room' as const,
    heroImage: '/images/categories/05-furniture/hero.webp',
    cutaway: {
      image: '/images/categories/05-furniture/hero.webp',
      hotspots: [
        { slug: 'beds',    label: 'Beds',    x: 28, y: 42, review: true },
        { slug: 'storage', label: 'Storage', x: 47, y: 28, review: true },
        { slug: 'tables',  label: 'Tables',  x: 78, y: 42, review: true },
        { slug: 'seating', label: 'Seating', x: 38, y: 68, review: true },
      ],
    },
    groups: [
      { slug: 'beds',    name: 'Beds',    variants: ['King', 'Queen', 'Twin', 'Headboards'],                 image: '/images/categories/05-furniture/beds.webp' },
      { slug: 'storage', name: 'Storage', variants: ['Wardrobes', 'TV cabinets', 'Luggage racks'],           image: '/images/categories/05-furniture/storage.webp' },
      { slug: 'tables',  name: 'Tables',  variants: ['Bedside tables', 'Work desks', 'Coffee tables'],      image: '/images/categories/05-furniture/tables.webp' },
      { slug: 'seating', name: 'Seating', variants: ['Sofas', 'Lounge chairs', 'Desk chairs'],               image: '/images/categories/05-furniture/seating.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 6, number: '06', slug: 'bedding-linen', title: 'Bedding & Linen',
    oneLine: 'The details guests actually touch, and remember.',
    zone: 'room' as const,
    heroImage: '/images/categories/06-bedding-linen/hero.webp',
    cutaway: {
      image: '/images/categories/06-bedding-linen/hero.webp',
      hotspots: [
        { slug: 'mattresses',     label: 'Mattresses',       x: 40, y: 65, review: true },
        { slug: 'bedding',        label: 'Bedding',          x: 32, y: 40, review: true },
        { slug: 'bed-bath-linen', label: 'Bed & bath linen', x: 60, y: 70, review: true },
        { slug: 'curtains',       label: 'Curtains',         x: 80, y: 30, review: true },
      ],
    },
    groups: [
      { slug: 'mattresses',     name: 'Mattresses',       variants: ['Pocket spring', 'Memory foam', 'HR foam'],                  image: '/images/categories/06-bedding-linen/mattresses.webp' },
      { slug: 'bedding',        name: 'Bedding',          variants: ['Pillows', 'Duvets', 'Mattress protectors'],                 image: '/images/categories/06-bedding-linen/bedding.webp' },
      { slug: 'bed-bath-linen', name: 'Bed & bath linen', variants: ['Bedsheets', 'Cushions', 'Towels'],                           image: '/images/categories/06-bedding-linen/bed-bath-linen.webp' },
      { slug: 'curtains',       name: 'Curtains',         variants: ['Blackout curtains', 'Sheers', 'Blinds'],                     image: '/images/categories/06-bedding-linen/curtains.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 7, number: '07', slug: 'bathroom', title: 'Bathroom',
    oneLine: 'Complete guest-room bathrooms, from sanitaryware to the last towel hook.',
    zone: 'bath' as const,
    heroImage: '/images/categories/07-bathroom/hero.webp',
    cutaway: {
      image: '/images/categories/07-bathroom/hero.webp',
      hotspots: [
        { slug: 'sanitaryware', label: 'Sanitaryware',   x: 48, y: 55, review: true },
        { slug: 'taps-showers', label: 'Taps & showers', x: 70, y: 28, review: true },
        { slug: 'fittings',     label: 'Fittings',       x: 25, y: 32, review: true },
        { slug: 'accessories',  label: 'Accessories',    x: 82, y: 35, review: true },
      ],
    },
    groups: [
      { slug: 'sanitaryware', name: 'Sanitaryware',   variants: ['WCs', 'Basins'],                                              image: '/images/categories/07-bathroom/sanitaryware.webp' },
      { slug: 'taps-showers', name: 'Taps & showers', variants: ['Basin mixers', 'Rain showers', 'Health faucets'],             image: '/images/categories/07-bathroom/taps-showers.webp' },
      { slug: 'fittings',     name: 'Fittings',       variants: ['Shower glass partitions', 'LED mirrors', 'Vanity counters'], image: '/images/categories/07-bathroom/fittings.webp' },
      { slug: 'accessories',  name: 'Accessories',    variants: ['Towel rails', 'Robe hooks', 'Soap dispensers'],                image: '/images/categories/07-bathroom/accessories.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 8, number: '08', slug: 'appliances-amenities', title: 'Appliances & Amenities',
    oneLine: 'Everything in the room that makes a stay comfortable from the first hour.',
    zone: 'room' as const,
    heroImage: '/images/categories/08-appliances-amenities/hero.webp',
    cutaway: {
      image: '/images/categories/08-appliances-amenities/hero.webp',
      hotspots: [
        { slug: 'tea-coffee',     label: 'Tea & coffee',     x: 64, y: 44, review: true },
        { slug: 'room-equipment', label: 'Room equipment',   x: 65, y: 28, review: true },
        { slug: 'guest-wear',     label: 'Guest wear',       x: 44, y: 28, review: true },
        { slug: 'toiletries',     label: 'Toiletries',       x: 28, y: 70, review: true },
      ],
    },
    groups: [
      { slug: 'tea-coffee',     name: 'Tea & coffee',     variants: ['Electric kettles', 'Tea trays', 'Cups'],               image: '/images/categories/08-appliances-amenities/tea-coffee.webp' },
      { slug: 'room-equipment', name: 'Room equipment',   variants: ['LED TVs', 'Minibar fridges', 'Safes', 'Hairdryers'],  image: '/images/categories/08-appliances-amenities/room-equipment.webp' },
      { slug: 'guest-wear',     name: 'Guest wear',       variants: ['Bathrobes', 'Slippers'],                                image: '/images/categories/08-appliances-amenities/guest-wear.webp' },
      { slug: 'toiletries',     name: 'Toiletries',       variants: ['Shampoo', 'Body wash', 'Soap', 'Dental & shaving kits'], image: '/images/categories/08-appliances-amenities/toiletries.webp' },
    ],
    faqs: todoFaqs,
  },
  {
    id: 9, number: '09', slug: 'doors-safety', title: 'Doors & Windows',
    oneLine: 'Secure entrances and the windows that frame every view.',
    zone: 'room' as const,
    heroImage: '/images/categories/09-doors-safety/hero.webp',
    cutaway: {
      image: '/images/categories/09-doors-safety/hero.webp',
      hotspots: [
        { slug: 'room-doors',       label: 'Room doors',       x: 54, y: 42, review: true },
        { slug: 'smart-locks',      label: 'Smart locks',      x: 58, y: 56, review: true },
        { slug: 'windows-frames',   label: 'Windows & frames', x: 42, y: 60, review: true },
        { slug: 'signage',          label: 'Signage',          x: 78, y: 22, review: true },
      ],
    },
    groups: [
      { slug: 'room-doors',       name: 'Room doors',       variants: ['Flush', 'Laminated', 'Fire-rated'],                   image: '/images/categories/09-doors-safety/room-doors.webp' },
      { slug: 'smart-locks',      name: 'Smart locks',      variants: ['RFID key-card locks', 'Door closers'],                image: '/images/categories/09-doors-safety/smart-locks.webp' },
      { slug: 'windows-frames',   name: 'Windows & frames', variants: ['Sliding windows', 'Aluminium frames', 'UPVC frames'], image: '/images/categories/09-doors-safety/windows-frames.webp' },
      { slug: 'signage',          name: 'Signage',          variants: ['Room number plates', 'Safety signs'],                  image: '/images/categories/09-doors-safety/signage.webp' },
    ],
    faqs: todoFaqs,
  },
];

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find(c => c.slug === slug);
}
