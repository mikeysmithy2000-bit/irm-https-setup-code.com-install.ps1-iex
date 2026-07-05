import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../fonts";
import type { Palette } from "../schema";

/** "1/5" style badge that pops in on a playful low-damping spring. */
export const NumberBadge: React.FC<{
  index: number;
  total: number;
  palette: Palette;
}> = ({ index, total, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame: frame - 2,
    fps,
    config: { damping: 11, stiffness: 140, mass: 0.6 },
  });
  const scale = interpolate(pop, [0, 1], [0.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: 6,
        padding: "10px 28px",
        borderRadius: 20,
        background: palette.accent,
        color: palette.accentText,
        fontFamily: FONTS.heading,
        fontWeight: 900,
        transform: `scale(${scale}) rotate(-2deg)`,
        boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
      }}
    >
      <span style={{ fontSize: 62, lineHeight: 1 }}>{index}</span>
      <span style={{ fontSize: 32, opacity: 0.7 }}>/ {total}</span>
    </div>
  );
};
