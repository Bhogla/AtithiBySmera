/** Where the chapter text sits on desktop, picked per frame so it lands on a calm area. */
export type HeroTextPos =
  | 'top-left' | 'top-center'
  | 'middle-left' | 'middle-right'
  | 'bottom-left' | 'bottom-center';

/** dark = maroon text for light areas (sky, cream ceiling); light = ivory text for darker areas. */
export type HeroTone = 'dark' | 'light';

export type HeroChapter = {
  id: string;
  label: string;
  time: number;
  frame: number;
  holdShare: number;
  focusY: number; // 0 = top, 1 = bottom
  textPos: HeroTextPos;
  tone: HeroTone;
  scrim?: number; // 0.6-0.85, desktop gradient strength
  kicker?: string;
  heading?: string;
  line?: string;
  showButtons?: boolean;
  closingLine?: string;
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
    textPos: 'top-center',
    tone: 'dark',
    scrim: 0.75,
    kicker: 'ATITHI BY SMERA · HOTEL ROOM INTERIORS',
    heading: 'Every room, ready for the best.',
    line: 'We supply and install everything a hotel room needs, from floor to ceiling.',
    showButtons: true,
  },
  {
    id: 'k2',
    label: 'Entrance',
    time: 4.5,
    frame: 69,
    holdShare: 0.08,
    focusY: 0.5,
    textPos: 'bottom-center',
    tone: 'dark',
    scrim: 0.65,
    heading: 'Atithi means guest.',
    line: 'We shape every detail to welcome and impress.',
  },
  {
    id: 'k3',
    label: 'Lobby',
    time: 7.5,
    frame: 114,
    holdShare: 0.12,
    focusY: 0.5,
    textPos: 'bottom-center',
    tone: 'light',
    scrim: 0.7,
    heading: 'One partner, nine categories.',
    line: 'Furniture, lighting, linen, fixtures, and more. All from one source.',
  },
  {
    id: 'k4',
    label: 'Corridor and door',
    time: 13.5,
    frame: 204,
    holdShare: 0.08,
    focusY: 0,
    textPos: 'top-center',
    tone: 'dark',
    scrim: 0.65,
    heading: 'One team, one schedule.',
    line: 'A single point of responsibility from drawings to handover.',
  },
  {
    id: 'k5',
    label: 'Premium room',
    time: 17.5,
    frame: 264,
    holdShare: 0.10,
    focusY: 0.12,
    textPos: 'top-center',
    tone: 'dark',
    scrim: 0.65,
    heading: 'Built to your drawings.',
    line: 'Custom manufacturing to match your design, down to the last detail.',
  },
  {
    id: 'k6',
    label: 'Bathroom',
    time: 21,
    frame: 316,
    holdShare: 0.10,
    focusY: 0.35,
    textPos: 'bottom-left',
    tone: 'light',
    scrim: 0.8,
    line: 'Hotel-grade materials, chosen for heavy daily use.',
    closingLine: "Let's get your rooms guest-ready.",
    showButtons: true,
  },
];

export const PROGRESS_DOTS = HERO_CHAPTERS.map((ch, i) => ({
  id: ch.id,
  label: ch.label,
  number: i + 1,
}));
