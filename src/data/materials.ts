// Six material tiles from brochure p.25. Captions are set in Cormorant on the site;
// the images themselves contain only the object on ivory.

export type Material = { slug: string; title: string; line: string; image: string };

export const MATERIALS: Material[] = [
  { slug: 'walnut-oak',   title: 'Walnut & Oak',   line: 'Warm wood for headboards, panelling and wardrobes.',       image: '/images/materials/transparent/wall.webp' },
  { slug: 'marble-stone', title: 'Marble & Stone', line: 'Stone slabs and veneers for bathrooms and feature walls.', image: '/images/materials/transparent/tiles.webp' },
  { slug: 'brushed-gold', title: 'Brushed Gold',   line: 'Fixtures and accents with a soft, matte finish.',           image: '/images/materials/transparent/decorative-lighting.webp' },
  { slug: 'linen-velvet', title: 'Linen & Velvet', line: 'Curtains, cushions and upholstery that soften every room.', image: '/images/materials/transparent/curtain.webp' },
  { slug: 'wool-weave',   title: 'Wool & Weave',   line: 'Carpets and rugs that wear well through heavy daily use.',   image: '/images/materials/transparent/carpets-rugs.webp' },
  { slug: 'warm-light',   title: 'Warm Light',     line: 'Low-colour-temperature lamps that make evenings feel like home.', image: '/images/materials/transparent/lamps.webp' },
];
