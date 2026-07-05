import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SafeArea } from "../components/SafeArea";
import { NumberBadge } from "../components/NumberBadge";
import { FONTS } from "../fonts";
import { TYPE } from "../theme";
import type { ListItem, Palette } from "../schema";

/**
 * One list item. Each item enters from a distinct spring direction (by index)
 * so nothing feels copy-pasted. Title rotates slightly off-grid on purpose.
 */
const ENTER_DIRECTIONS = [
  { x: 0, y: 130 },
  { x: -180, y: 0 },
  { x: 180, y: 0 },
  { x: 0, y: 150 },
  { x: -150, y: 70 },
  { x: 150, y: -70 },
  { x: 0, y: -140 },
  { x: 200, y: 40 },
] as const;

export const ListItemScene: React.FC<{
  index: number; // 0-based
  total: number;
  item: ListItem;
  palette: Palette;
}> = ({ index, total, item, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dir = ENTER_DIRECTIONS[index % ENTER_DIRECTIONS.length];

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 110, mass: 0.8 },
  });
  const tx = interpolate(enter, [0, 1], [dir.x, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(enter, [0, 1], [dir.y, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subReveal = spring({
    frame: frame - 10,
    fps,
    config: { damping: 200 },
  });
  const subY = interpolate(subReveal, [0, 1], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rotate = index % 2 === 0 ? -1.5 : 1.5;

  return (
    <SafeArea>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          height: "100%",
          gap: 38,
        }}
      >
        <NumberBadge index={index + 1} total={total} palette={palette} />

        <div
          style={{
            transform: `translate(${tx}px, ${ty}px) rotate(${rotate}deg)`,
            opacity: titleOpacity,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.heading,
              fontWeight: 900,
              fontSize: TYPE.itemTitle,
              lineHeight: 1.04,
              color: palette.text,
              textShadow: "0 6px 34px rgba(0,0,0,0.7)",
              display: "block",
              textWrap: "balance",
            }}
          >
            {item.title}
          </span>
        </div>

        <div
          style={{
            transform: `translateY(${subY}px)`,
            opacity: subReveal,
            borderLeft: `6px solid ${palette.accent}`,
            paddingLeft: 22,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.body,
              fontWeight: 600,
              fontSize: TYPE.itemSubtitle,
              lineHeight: 1.25,
              color: palette.muted,
              display: "block",
              maxWidth: 720,
            }}
          >
            {item.subtitle}
          </span>
        </div>
      </div>
    </SafeArea>
  );
};
