import { z } from "zod";
import { zColor } from "@remotion/zod-types";

/**
 * The entire video is described by this schema. Every piece of text, colour,
 * timing value and asset path is a prop — batch-render variations by swapping
 * a props JSON file only, with zero code edits.
 */

export const captionWordSchema = z.object({
  text: z.string(),
  startFrame: z.number().min(0),
  endFrame: z.number().min(0),
});

export const listItemSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
});

export const paletteSchema = z.object({
  /** Near-black stage colour. */
  background: zColor(),
  /** Loud brand accent (badges, progress bar, glow, highlighted words). */
  accent: zColor(),
  /** Text colour that sits ON the accent (must be high-contrast vs accent). */
  accentText: zColor(),
  /** Primary text colour on the background. */
  text: zColor(),
  /** Dimmed secondary text (subtitles, previous caption words). */
  muted: zColor(),
});

export const videoSchema = z.object({
  /** Single source of truth for total length. durationInFrames is derived from this. */
  durationSeconds: z.number().min(3).max(120),

  /** Dev-only: overlay the TikTok UI danger zones in translucent red. */
  showSafeZones: z.boolean(),

  palette: paletteSchema,

  /** Persistent @handle shown top-left, inside the safe area. */
  handle: z.string(),

  hook: z.object({
    /** Tiny loud chip above the hook, e.g. "SAVE THIS". */
    kicker: z.string(),
    /** The scroll-stopper. Max ~8 words. Biggest type in the video. */
    line: z.string(),
  }),

  /** List items. Number badges (N/total) are generated automatically. */
  items: z.array(listItemSchema).min(1).max(8),

  cta: z.object({
    line: z.string(),
    sub: z.string(),
  }),

  /**
   * Optional background music. Leave src "" for a silent video (recommended —
   * add trending audio natively in the TikTok app for reach). The video must
   * work silent either way.
   */
  music: z.object({
    /** Path relative to /public, e.g. "music.mp3". Empty = no audio. */
    src: z.string(),
    volume: z.number().min(0).max(1),
  }),

  /**
   * Optional TikTok-style karaoke captions. Paste any transcript timing into
   * words[]. Disabled by default (silent programmatic build).
   */
  caption: z.object({
    enabled: z.boolean(),
    words: z.array(captionWordSchema),
  }),
});

export type VideoProps = z.infer<typeof videoSchema>;
export type ListItem = z.infer<typeof listItemSchema>;
export type Palette = z.infer<typeof paletteSchema>;
export type CaptionWord = z.infer<typeof captionWordSchema>;
