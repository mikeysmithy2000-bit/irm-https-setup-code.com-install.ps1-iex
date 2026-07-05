import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../fonts";
import { TYPE } from "../theme";
import type { Palette } from "../schema";

/**
 * Closing CTA card: spring in, then hold. The accent card echoes the hook's
 * kicker chip so the last beat rhymes with frame 0 (loop-friendly).
 */
export const CTAEnd: React.FC<{
  line: string;
  sub: string;
  handle: string;
  palette: Palette;
}> = ({ line, sub, handle, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 120, mass: 0.7 },
  });
  const scale = interpolate(enter, [0, 1], [0.82, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(enter, [0, 1], [60, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subReveal = spring({ frame: frame - 8, fps, config: { damping: 200 } });

  // Gentle pulse on the loop hint so the last second still moves.
  const pulse = 1 + Math.sin(frame / 8) * 0.03;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100%",
        gap: 34,
        textAlign: "center",
      }}
    >
      <div
        style={{
          transform: `translateY(${y}px) scale(${scale})`,
          background: palette.accent,
          color: palette.accentText,
          fontFamily: FONTS.heading,
          fontWeight: 900,
          fontSize: TYPE.cta,
          lineHeight: 1.05,
          padding: "36px 44px",
          borderRadius: 28,
          boxShadow: "0 24px 70px rgba(0,0,0,0.5)",
          textWrap: "balance",
        }}
      >
        {line}
      </div>

      <div
        style={{
          opacity: subReveal,
          fontFamily: FONTS.heading,
          fontWeight: 800,
          fontSize: TYPE.ctaSub,
          color: palette.text,
        }}
      >
        {sub}
      </div>

      <div
        style={{
          opacity: subReveal * 0.9,
          transform: `scale(${pulse})`,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 1,
          color: palette.muted,
        }}
      >
        ↻ watch again · {handle}
      </div>
    </div>
  );
};
