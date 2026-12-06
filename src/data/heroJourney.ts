import manifestData from '../../public/room-build/manifest.json';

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

/**
 * Visual/text metadata per chapter, keyed by id. time and frame are NOT duplicated here --
 * they come from public/room-build/manifest.json (the output of scripts/extract-hero-frames.mjs)
 * so the two can never drift apart.
 */
const CHAPTER_META: Record<string, Omit<HeroChapter, 'id' | 'label' | 'time' | 'frame'>> = {
  k1: {
    holdShare: 0.02,
    focusY: 0.6,
    textPos: 'top-center',
    tone: 'dark',
    scrim: 0.75,
    kicker: 'ATITHI BY SMERA · HOTEL ROOM INTERIORS',
    heading: 'Every room, ready for the best.',
    line: 'We supply and install everything a hotel room needs, from floor to ceiling.',
    showButtons: true,
  },
  k2: {
    holdShare: 0.02,
    focusY: 0.5,
    textPos: 'bottom-center',
    tone: 'dark',
    scrim: 0.65,
    heading: 'Atithi means guest.',
    line: 'We shape every detail to welcome and impress.',
  },
  k3: {
    holdShare: 0.09,
    focusY: 0.45,
    textPos: 'bottom-center',
    tone: 'light',
    scrim: 0.75,
    heading: 'One partner, nine categories.',
    line: 'Furniture, lighting, linen, fixtures, and more. All from one source.',
  },
  k4: {
    holdShare: 0.05,
    focusY: 0.45,
    textPos: 'top-center',
    tone: 'dark',
    scrim: 0.65,
    heading: 'One team, one schedule.',
    line: 'A single point of responsibility from drawings to handover.',
  },
  k5: {
    holdShare: 0.08,
    focusY: 0.5,
    textPos: 'top-center',
    tone: 'dark',
    scrim: 0.65,
    heading: 'Built to your drawings.',
    line: 'Custom manufacturing to match your design, down to the last detail.',
  },
  k6: {
    holdShare: 0.06,
    focusY: 0.45,
    textPos: 'bottom-left',
    tone: 'light',
    scrim: 0.8,
    line: 'Hotel-grade materials, chosen for heavy daily use.',
    closingLine: "Let's get your rooms guest-ready.",
    showButtons: true,
  },
};

export const HERO_CHAPTERS: HeroChapter[] = manifestData.chapters.map((mch) => ({
  id: mch.id,
  label: mch.label,
  time: mch.time,
  frame: mch.frame,
  ...CHAPTER_META[mch.id],
}));

export const PROGRESS_DOTS = HERO_CHAPTERS.map((ch, i) => ({
  id: ch.id,
  label: ch.label,
  number: i + 1,
}));
