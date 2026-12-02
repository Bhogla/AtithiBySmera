// Options and labels for the Room Quote Planner (built in Phase 5).
import { CATEGORIES } from './categories';
import { SEGMENTS } from './segments';

export const ROOM_TYPES = ['Standard', 'Deluxe', 'Suite'] as const;
export type RoomType = typeof ROOM_TYPES[number];

export const PROJECT_TYPES = ['New build', 'Renovation'] as const;
export type ProjectType = typeof PROJECT_TYPES[number];

export const FINISH_LEVELS = ['Essential', 'Premium', 'Luxury'] as const;
export type FinishLevel = typeof FINISH_LEVELS[number];

export const QUOTE_STEPS = [
  { number: '01', title: 'Property',  line: 'Name, type, city, new build or renovation.' },
  { number: '02', title: 'Rooms',     line: 'Number of rooms per type and approximate room size.' },
  { number: '03', title: 'Scope',     line: 'Tick the categories you need and the finish level.' },
  { number: '04', title: 'Timeline',  line: 'Target opening date and whether drawings are ready.' },
  { number: '05', title: 'Contact',   line: 'Name, role, phone and email. We call back with a plan.' },
] as const;

// Category labels for the scope step, all ticked by default.
export const QUOTE_CATEGORY_OPTIONS = CATEGORIES.map(c => ({
  slug: c.slug,
  title: `${c.number} ${c.title}`,
  default: true,
}));

export const QUOTE_SEGMENT_OPTIONS = SEGMENTS.map(s => ({ slug: s.slug, title: s.title }));
