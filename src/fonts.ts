/**
 * Fonts are loaded via @remotion/google-fonts so they render deterministically
 * on any machine (never rely on system fonts). Max 2 families.
 *   heading -> Montserrat (Black / ExtraBold) for hooks, titles, captions
 *   body    -> Inter for small meta text (handle, subtitles)
 */
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const montserrat = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
});

const inter = loadInter("normal", {
  weights: ["500", "600", "700"],
});

export const FONTS = {
  heading: montserrat.fontFamily,
  body: inter.fontFamily,
} as const;
