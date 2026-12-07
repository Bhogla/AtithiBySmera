import type Lenis from 'lenis';

/**
 * LenisProvider owns the single Lenis instance for the page; this just exposes a
 * reference to it so other hooks (useFrameSequence) can read lenis.scroll/velocity/
 * direction without forcing their own getBoundingClientRect() reflow every tick, and
 * without threading the instance through props/context.
 */
export const lenisRef: { current: Lenis | null } = { current: null };

/**
 * Per-frame subscribers. LenisProvider runs them in the SAME requestAnimationFrame,
 * right AFTER lenis.raf(), so subscribers always read this frame's scroll value.
 * (Two separate rAF loops made the hero read last frame's scroll -> uneven frame steps.)
 */
type Tick = (time: number) => void;
const ticks = new Set<Tick>();
export function subscribeLenisTick(fn: Tick) {
  ticks.add(fn);
  return () => { ticks.delete(fn); };
}
export function runLenisTicks(time: number) {
  ticks.forEach((fn) => fn(time));
}
