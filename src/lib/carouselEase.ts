// Cubic bezier (0.51, 0, 0, 0.98) evaluated by bisection, plus its inverse for drag release.
const P1X = 0.51, P1Y = 0;
const P2X = 0, P2Y = 0.98;

function bezierX(t: number) {
  const mt = 1 - t;
  return 3 * mt * mt * t * P1X + 3 * mt * t * t * P2X + t * t * t;
}
function bezierY(t: number) {
  const mt = 1 - t;
  return 3 * mt * mt * t * P1Y + 3 * mt * t * t * P2Y + t * t * t;
}

/** x in [0,1] (progress through the duration) -> eased y in [0,1]. */
export function ease(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 24; i++) {
    t = (lo + hi) / 2;
    const bx = bezierX(t);
    if (bx < x) lo = t; else hi = t;
  }
  return bezierY(t);
}

/** y in [0,1] -> x, the inverse of ease(). Used to resume the curve mid-flight on drag release. */
export function inverseEase(y: number): number {
  if (y <= 0) return 0;
  if (y >= 1) return 1;
  let lo = 0, hi = 1, t = y;
  for (let i = 0; i < 24; i++) {
    t = (lo + hi) / 2;
    const by = bezierY(t);
    if (by < y) lo = t; else hi = t;
  }
  return bezierX(t);
}

export const TRANSITION_MS = 1400;
