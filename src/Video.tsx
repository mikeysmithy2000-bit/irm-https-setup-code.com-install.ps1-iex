import React from "react";
import {
  AbsoluteFill,
  Audio,
  Series,
  staticFile,
  useVideoConfig,
} from "remotion";
import type { VideoProps } from "./schema";
import { BackgroundFX } from "./components/BackgroundFX";
import { ProgressBar } from "./components/ProgressBar";
import { KaraokeCaption } from "./components/KaraokeCaption";
import { HookScene } from "./scenes/HookScene";
import { ListItemScene } from "./scenes/ListItemScene";
import { CTAScene } from "./scenes/CTAScene";
import { SafeArea } from "./components/SafeArea";
import { FONTS } from "./fonts";
import { SAFE, TYPE } from "./theme";

/**
 * Master composition. Splits the total duration (derived from durationSeconds)
 * into hook -> N items -> CTA, and layers persistent overlays (progress bar,
 * @handle, captions, music) on top so they carry across every scene.
 */
export const Video: React.FC<VideoProps> = ({
  showSafeZones,
  palette,
  handle,
  hook,
  items,
  cta,
  music,
  caption,
}) => {
  const { durationInFrames } = useVideoConfig();

  // --- Timing, all derived from a single total so it stays editable in one place ---
  const hookD = Math.round(durationInFrames * 0.085);
  const ctaTarget = Math.round(durationInFrames * 0.16);
  const itemD = Math.max(
    1,
    Math.floor((durationInFrames - hookD - ctaTarget) / items.length),
  );
  // Give any rounding remainder to the CTA so the Series fills the composition exactly.
  const ctaD = durationInFrames - hookD - itemD * items.length;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.background }}>
      <BackgroundFX background={palette.background} accent={palette.accent} />

      <Series>
        <Series.Sequence durationInFrames={hookD}>
          <HookScene kicker={hook.kicker} line={hook.line} palette={palette} />
        </Series.Sequence>

        {items.map((item, i) => (
          <Series.Sequence key={i} durationInFrames={itemD}>
            <ListItemScene
              index={i}
              total={items.length}
              item={item}
              palette={palette}
            />
          </Series.Sequence>
        ))}

        <Series.Sequence durationInFrames={ctaD}>
          <CTAScene
            line={cta.line}
            sub={cta.sub}
            handle={handle}
            palette={palette}
          />
        </Series.Sequence>
      </Series>

      {/* Persistent overlays across all scenes */}
      <ProgressBar color={palette.accent} trackColor="rgba(255,255,255,0.14)" />

      <div
        style={{
          position: "absolute",
          top: SAFE.top - 30,
          right: SAFE.right,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: TYPE.handle,
          color: palette.text,
          opacity: 0.85,
          textShadow: "0 2px 12px rgba(0,0,0,0.7)",
        }}
      >
        {handle}
      </div>

      {caption.enabled ? (
        <KaraokeCaption words={caption.words} palette={palette} />
      ) : null}

      {showSafeZones ? <SafeArea showZones /> : null}

      {music.src ? (
        <Audio
          src={staticFile(music.src)}
          volume={(f) =>
            duckedVolume({
              frame: f,
              base: music.volume,
              caption,
            })
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Duck the music under voiceover: drop to 45% while a caption word is active,
 * otherwise play at base volume. Returns base when captions are off.
 */
function duckedVolume({
  frame,
  base,
  caption,
}: {
  frame: number;
  base: number;
  caption: VideoProps["caption"];
}): number {
  if (!caption.enabled || caption.words.length === 0) {
    return base;
  }
  const speaking = caption.words.some(
    (w) => frame >= w.startFrame && frame < w.endFrame,
  );
  return speaking ? base * 0.45 : base;
}
