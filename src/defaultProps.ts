import type { VideoProps } from "./schema";

/**
 * Default props = the filled-in brief. Kept in sync with props.example.json.
 * Concept: "5 signs you're playing too small" — bold/punchy, goal = follows.
 */
export const defaultProps: VideoProps = {
  durationSeconds: 60,
  showSafeZones: false,
  palette: {
    background: "#0A0A0A",
    accent: "#CCFF00",
    accentText: "#0A0A0A",
    text: "#FFFFFF",
    muted: "#8A8A8A",
  },
  handle: "@yourhandle",
  hook: {
    kicker: "SAVE THIS",
    line: "5 signs you're playing too small",
  },
  items: [
    {
      title: "You wait to feel ready",
      subtitle: "Ready is a myth. Start ugly, fix it live.",
    },
    {
      title: "You keep your goals secret",
      subtitle: "Silence protects your comfort, not your dream.",
    },
    {
      title: "You're the smartest in the room",
      subtitle: "If you never feel behind, you've stopped growing.",
    },
    {
      title: "You call it “being realistic”",
      subtitle: "That's just fear wearing a suit and tie.",
    },
    {
      title: "You're addicted to almost",
      subtitle: "Almost ready. Almost started. Almost isn't it.",
    },
  ],
  cta: {
    line: "Comment “BIG” and I'll send the reset",
    sub: "Follow for a daily rep →",
  },
  music: {
    src: "",
    volume: 0.15,
  },
  caption: {
    enabled: false,
    words: [],
  },
};
