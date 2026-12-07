// One accent colour per category, used as the carousel section's background wash.
// TODO(review): brand approval -- these are a first pass, not final brand colours.
export const CAROUSEL_COLORS: Record<string, string> = {
  flooring: '#5B3A24',
  ceilings: '#5D1918',
  walls: '#7A3426',
  'lighting-electricals': '#7A5A1E',
  furniture: '#4F2A3A',
  'bedding-linen': '#7A2B45',
  bathroom: '#234A4A',
  'appliances-amenities': '#3F4A55',
  'doors-safety': '#2F4A36',
};

const IVORY = { r: 248, g: 243, b: 234 };

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex({ r, g, b }: { r: number; g: number; b: number }) {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** amount < 0 shades toward black by (1+amount); amount > 0 mixes toward ivory by amount. */
function tint(hex: string, amount: number): string {
  const c = hexToRgb(hex);
  if (amount < 0) {
    const f = 1 + amount;
    return rgbToHex({ r: c.r * f, g: c.g * f, b: c.b * f });
  }
  const f = amount;
  return rgbToHex({
    r: c.r + (IVORY.r - c.r) * f,
    g: c.g + (IVORY.g - c.g) * f,
    b: c.b + (IVORY.b - c.b) * f,
  });
}

// Frame rows (0 = section top, 860 = section bottom). Saturated at top, pale under the image row.
const STOPS_ROWS = [0, 70, 120, 200, 248, 300, 380, 450, 530, 610, 700, 860];
const STOPS_AMOUNTS = [-0.34, -0.26, -0.2, -0.08, 0, 0.08, 0.21, 0.36, 0.53, 0.66, 0.755, 0.82];

/** Builds a `linear-gradient(...)` background string for one category colour. */
export function buildGradient(hex: string): string {
  const stops = STOPS_ROWS.map((row, i) => {
    const pct = (row / 860) * 100;
    return `${tint(hex, STOPS_AMOUNTS[i])} ${pct.toFixed(2)}%`;
  });
  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

export const CAROUSEL_GRADIENTS: Record<string, string> = Object.fromEntries(
  Object.entries(CAROUSEL_COLORS).map(([slug, hex]) => [slug, buildGradient(hex)]),
);
