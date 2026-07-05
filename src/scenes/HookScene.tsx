import React from "react";
import { SafeArea } from "../components/SafeArea";
import { HookCard } from "../components/HookCard";
import type { Palette } from "../schema";

export const HookScene: React.FC<{
  kicker: string;
  line: string;
  palette: Palette;
}> = ({ kicker, line, palette }) => {
  return (
    <SafeArea>
      <HookCard kicker={kicker} line={line} palette={palette} />
    </SafeArea>
  );
};
