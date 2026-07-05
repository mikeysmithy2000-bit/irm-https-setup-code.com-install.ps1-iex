import React from "react";
import { AbsoluteFill } from "remotion";
import { SAFE, DANGER, WIDTH, HEIGHT } from "../theme";
import { FONTS } from "../fonts";

/**
 * Enforces TikTok safe zones with padding. Wrap every scene's content in this.
 * Set `showZones` to overlay the danger zones in translucent red (dev only).
 */
export const SafeArea: React.FC<{
  children?: React.ReactNode;
  showZones?: boolean;
  style?: React.CSSProperties;
}> = ({ children, showZones = false, style }) => {
  return (
    <>
      <AbsoluteFill
        style={{
          paddingTop: SAFE.top,
          paddingBottom: SAFE.bottom,
          paddingLeft: SAFE.left,
          paddingRight: SAFE.right,
          ...style,
        }}
      >
        {children}
      </AbsoluteFill>
      {showZones ? <SafeZoneOverlay /> : null}
    </>
  );
};

/** Dev-only guides drawn in raw pixel coordinates (independent of padding). */
export const SafeZoneOverlay: React.FC = () => {
  const zone: React.CSSProperties = {
    position: "absolute",
    background: "rgba(255,0,60,0.22)",
    borderColor: "rgba(255,0,60,0.7)",
    borderStyle: "dashed",
    borderWidth: 2,
    color: "rgba(255,255,255,0.9)",
    fontFamily: FONTS.body,
    fontWeight: 700,
    fontSize: 26,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textTransform: "uppercase",
    letterSpacing: 2,
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ ...zone, top: 0, left: 0, right: 0, height: DANGER.top }}>
        top UI · {DANGER.top}px
      </div>
      <div
        style={{
          ...zone,
          bottom: 0,
          left: 0,
          right: 0,
          height: DANGER.bottom,
        }}
      >
        caption + sound bar · {DANGER.bottom}px
      </div>
      <div
        style={{
          ...zone,
          top: DANGER.top,
          bottom: DANGER.bottom,
          right: 0,
          width: DANGER.right,
          writingMode: "vertical-rl",
        }}
      >
        icons · {DANGER.right}px
      </div>
      {/* safe content outline */}
      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          left: SAFE.left,
          width: WIDTH - SAFE.left - SAFE.right,
          height: HEIGHT - SAFE.top - SAFE.bottom,
          border: "2px solid rgba(0,255,120,0.7)",
        }}
      />
    </AbsoluteFill>
  );
};
