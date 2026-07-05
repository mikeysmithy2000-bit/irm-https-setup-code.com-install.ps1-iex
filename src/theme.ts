/**
 * Brand tokens + composition constants in one place.
 * Colours themselves live in props (props.palette) so the template is
 * fully data-driven — these are the fixed structural tokens.
 */

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/**
 * Raw TikTok UI danger zones in px. Nothing important should live here:
 * - top: search / live pill
 * - bottom: caption text + sound bar
 * - right: like / comment / share / avatar column
 */
export const DANGER = {
  top: 140,
  bottom: 320,
  right: 180,
} as const;

/**
 * Content padding used by <SafeArea>. Slightly more generous than the raw
 * danger zones so text never kisses the edge of a UI element.
 * Content box ≈ 790 × 1360, centred in the safe ~1080×1350 zone.
 */
export const SAFE = {
  top: 200,
  bottom: 360,
  left: 80,
  right: 210,
} as const;

export const SPACING = {
  xs: 8,
  sm: 16,
  md: 28,
  lg: 44,
  xl: 72,
} as const;

/**
 * Type scale. Hook is intentionally huge (squint-test on a phone in daylight).
 */
export const TYPE = {
  hook: 128,
  itemTitle: 92,
  itemSubtitle: 42,
  cta: 78,
  ctaSub: 40,
  caption: 78,
  handle: 34,
  badge: 62,
} as const;
