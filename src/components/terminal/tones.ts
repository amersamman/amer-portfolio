import type { Tone } from "@/lib/terminal/commands";

export const toneClass: Record<Tone, string> = {
  default: "text-fg",
  muted: "text-fg-muted",
  accent: "text-accent",
  dir: "text-info",
  error: "text-danger",
  warn: "text-warn",
  heading: "text-fg font-semibold",
};
