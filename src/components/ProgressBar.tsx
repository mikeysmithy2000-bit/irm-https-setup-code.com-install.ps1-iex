import React from "react";
import {
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SAFE, WIDTH } from "../theme";

/**
 * Thin watch-time-boosting progress bar pinned to the top of the safe area.
 * Fills 0 -> 100% across the whole composition.
 */
export const ProgressBar: React.FC<{
  color: string;
  trackColor: string;
}> = ({ color, trackColor }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top - 34,
        left: SAFE.left,
        width: WIDTH - SAFE.left - SAFE.right,
        height: 8,
        borderRadius: 999,
        background: trackColor,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: "100%",
          borderRadius: 999,
          background: color,
        }}
      />
    </div>
  );
};
