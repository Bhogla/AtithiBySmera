/**
 * Single source of truth for the lg+ "notched frame" hero/header layout.
 * Below LG_BREAKPOINT everything here is unused -- header and hero keep their
 * existing (pre-notch) geometry untouched.
 */

export const LG_BREAKPOINT = 1024; // matches Tailwind's `lg:` prefix
export const HEADER_H_MOBILE = 64; // below 768px, matches --header-h-mobile
export const HEADER_H_TABLET = 80; // 768-1023px, matches --header-h

// lg+: the header overlays the hero (fixed, no flow height), so the hero's sticky box
// is no longer offset by header height. Instead both the header and the hero frame are
// inset by this same margin on all four sides -- keeping them in sync without either one
// measuring the other.
export const HERO_FRAME_MARGIN = 14;

/**
 * Returns the total vertical inset to feed into the hero scroll math (useFrameSequence's
 * `headerHeight` param): below lg, the real header height (it occupies flow space above
 * the hero); at lg+, top+bottom frame margins (the header overlays the hero, consuming no
 * flow space, but the sticky box is still inset top+bottom by the frame margin).
 */
export function getHeroViewportInset(viewportWidth: number): number {
  if (viewportWidth >= LG_BREAKPOINT) return HERO_FRAME_MARGIN * 2;
  return viewportWidth < 768 ? HEADER_H_MOBILE : HEADER_H_TABLET;
}
