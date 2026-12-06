import type Lenis from 'lenis';

/**
 * LenisProvider owns the single Lenis instance for the page; this just exposes a
 * reference to it so other hooks (useFrameSequence) can read lenis.scroll/velocity/
 * direction without forcing their own getBoundingClientRect() reflow every tick, and
 * without threading the instance through props/context.
 */
export const lenisRef: { current: Lenis | null } = { current: null };
