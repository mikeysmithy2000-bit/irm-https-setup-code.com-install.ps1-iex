import React from "react";
import {
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../fonts";
import { SAFE, TYPE } from "../theme";
import type { CaptionWord, Palette } from "../schema";

/**
 * TikTok-style karaoke captions. Shows a small window of words (1–3 on screen);
 * the current word scales up + flips to the accent colour, neighbours dim.
 * Consumes a `words: {text, startFrame, endFrame}[]` array so any transcript
 * timing pastes straight in. Renders nothing when disabled or empty.
 */
export const KaraokeCaption: React.FC<{
  words: CaptionWord[];
  palette: Palette;
  windowSize?: number;
}> = ({ words, palette, windowSize = 3 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!words.length) {
    return null;
  }

  // Active word = the one whose [start,end) contains the frame; otherwise the
  // most recent word that has started (so captions don't disappear in gaps).
  let activeIndex = -1;
  for (let i = 0; i < words.length; i++) {
    if (frame >= words[i].startFrame && frame < words[i].endFrame) {
      activeIndex = i;
      break;
    }
    if (frame >= words[i].startFrame) {
      activeIndex = i;
    }
  }
  if (activeIndex === -1) {
    return null;
  }

  const half = Math.floor(windowSize / 2);
  const start = Math.max(0, activeIndex - half);
  const visible = words.slice(start, start + windowSize);

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        right: SAFE.right,
        bottom: SAFE.bottom - 40,
        display: "flex",
        flexWrap: "wrap",
        gap: 16,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {visible.map((w, i) => {
        const globalIndex = start + i;
        const isActive = globalIndex === activeIndex;

        // Pop the current word as it becomes active.
        const t = interpolate(
          frame,
          [w.startFrame, w.startFrame + Math.round(fps * 0.12)],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        const scale = isActive ? interpolate(t, [0, 1], [1, 1.15]) : 0.96;

        return (
          <span
            key={`${globalIndex}-${w.text}`}
            style={{
              fontFamily: FONTS.heading,
              fontWeight: 900,
              fontSize: TYPE.caption,
              lineHeight: 1,
              color: isActive ? palette.accent : palette.text,
              opacity: isActive ? 1 : 0.5,
              transform: `scale(${scale})`,
              textShadow:
                "0 3px 0 rgba(0,0,0,0.9), 0 8px 26px rgba(0,0,0,0.7)",
              WebkitTextStroke: "2px rgba(0,0,0,0.85)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
