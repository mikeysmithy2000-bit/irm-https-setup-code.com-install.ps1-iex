import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { videoSchema } from "./schema";
import { defaultProps } from "./defaultProps";
import { FPS, WIDTH, HEIGHT } from "./theme";

/**
 * Registers the single data-driven composition. durationInFrames is derived
 * from props.durationSeconds via calculateMetadata, so timing lives in one
 * place and changing the prop file resizes the whole video.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Video"
      component={Video}
      schema={videoSchema}
      defaultProps={defaultProps}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      // Placeholder; overwritten by calculateMetadata below.
      durationInFrames={Math.round(defaultProps.durationSeconds * FPS)}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(1, Math.round(props.durationSeconds * FPS)),
      })}
    />
  );
};
