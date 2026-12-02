// Concept rooms: brochure p.24. Each image carries a "Concept visualisation" chip on the site.

export type Concept = { slug: string; title: string; line: string; image: string };

export const CONCEPTS: Concept[] = [
  {
    slug: 'mountain-resort-suite',
    title: 'Mountain resort suite',
    line: 'Daytime suite with a window onto the valley. Warm wood, sand textiles, soft gold accents.',
    image: '/images/concepts/mountain-resort-suite.webp',
  },
  {
    slug: 'evening-suite-lighting',
    title: 'Evening suite lighting',
    line: 'Dusk twin room. Layered lamps, quiet walnut headboards, curtains drawn back to the hills.',
    image: '/images/concepts/evening-suite-lighting.webp',
  },
  {
    slug: 'boutique-hotel-lobby',
    title: 'Boutique hotel lobby',
    line: 'Lobby lounge with a ring chandelier, cream seating and travertine floor.',
    image: '/images/concepts/boutique-hotel-lobby.webp',
  },
];
