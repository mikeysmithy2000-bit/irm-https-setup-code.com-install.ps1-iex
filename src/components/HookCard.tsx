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
 * The scroll-stopper. Frame 0 is already loud (no fade from black); the hook
 * pops in on a fast spring (scale 0.9 -> 1) and is fully readable by ~frame 8.
 */
export const HookCard: React.FC<{
  kicker: string;
  line: string;
  palette: Palette;
}> = ({ kicker, line, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 130, mass: 0.6 },
  });
  const scale = interpolate(pop, [0, 1], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slides in fast but is already visible at frame 0 so the very first frame
  // (the thumbnail / loop point) still carries the loud accent chip.
  const kickerReveal = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 200, mass: 0.5 },
  });
  const kickerX = interpolate(kickerReveal, [0, 1], [-40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kickerOpacity = interpolate(frame, [0, 4], [0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        height: "100%",
        gap: 30,
      }}
    >
      <div
        style={{
          transform: `translateX(${kickerX}px) rotate(-2deg)`,
          opacity: kickerOpacity,
          background: palette.accent,
          color: palette.accentText,
          fontFamily: FONTS.heading,
          fontWeight: 900,
          fontSize: 40,
          letterSpacing: 3,
          padding: "10px 24px",
          borderRadius: 14,
          textTransform: "uppercase",
        }}
      >
        {kicker}
      </div>

      <div
        style={{
          transform: `scale(${scale}) rotate(-2deg)`,
          transformOrigin: "left center",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.heading,
            fontWeight: 900,
            fontSize: TYPE.hook,
            lineHeight: 1.02,
            color: palette.text,
            textShadow: "0 8px 40px rgba(0,0,0,0.75)",
            display: "block",
            textWrap: "balance",
          }}
        >
          {line}
        </span>
      </div>
    </div>
  );
};
