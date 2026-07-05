import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/**
 * Never-a-dead-frame background: a slow Ken-Burns drift on soft accent glows
 * plus a faint moving grid. Colour-agnostic — glows use element opacity so any
 * palette colour string works (hex, rgb, hsl…).
 */
export const BackgroundFX: React.FC<{
  background: string;
  accent: string;
}> = ({ background, accent }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Global slow zoom so the whole stage is always subtly breathing.
  const scale = interpolate(frame, [0, durationInFrames], [1, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Two glows drifting on offset sine paths.
  const gx1 = 30 + Math.sin(frame / 90) * 14;
  const gy1 = 34 + Math.cos(frame / 110) * 10;
  const gx2 = 74 + Math.cos(frame / 130) * 12;
  const gy2 = 68 + Math.sin(frame / 100) * 12;

  return (
    <AbsoluteFill style={{ backgroundColor: background, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <Glow color={accent} x={gx1} y={gy1} size={760} opacity={0.34} />
        <Glow color={accent} x={gx2} y={gy2} size={620} opacity={0.18} />
      </AbsoluteFill>

      {/* Faint drifting grid for texture / motion. */}
      <AbsoluteFill
        style={{
          opacity: 0.05,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)," +
            "linear-gradient(90deg, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          transform: `translateY(${(frame % 90) - 45}px)`,
        }}
      />

      {/* Vignette to push the eye to centre. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(70% 55% at 50% 42%, transparent 40%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Glow: React.FC<{
  color: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
}> = ({ color, x, y, size, opacity }) => (
  <div
    style={{
      position: "absolute",
      left: `${x}%`,
      top: `${y}%`,
      width: size,
      height: size,
      background: color,
      borderRadius: "50%",
      filter: "blur(170px)",
      opacity,
      transform: "translate(-50%, -50%)",
    }}
  />
);
