import React from "react";
import { SafeArea } from "../components/SafeArea";
import { CTAEnd } from "../components/CTAEnd";
import type { Palette } from "../schema";

export const CTAScene: React.FC<{
  line: string;
  sub: string;
  handle: string;
  palette: Palette;
}> = ({ line, sub, handle, palette }) => {
  return (
    <SafeArea>
      <CTAEnd line={line} sub={sub} handle={handle} palette={palette} />
    </SafeArea>
  );
};
