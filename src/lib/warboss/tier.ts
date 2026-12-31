import type { CSSProperties } from "react";
import type { Tier } from "./types";

export const TIER_ORDER: Record<Tier, number> = {
  S: 0,
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  U: 5,
};

export function tierBadgeStyle(tier: Tier, accent: string): CSSProperties {
  if (tier === "S") {
    return {
      borderColor: accent,
      backgroundColor: accent,
      color: "#090B08",
    };
  }

  if (tier === "A") {
    return {
      borderColor: "rgba(191, 227, 255, 0.4)",
      backgroundColor: "rgba(191, 227, 255, 0.08)",
      color: "#D6EEFF",
    };
  }

  if (tier === "B") {
    return {
      borderColor: "rgba(244, 213, 141, 0.32)",
      backgroundColor: "rgba(244, 213, 141, 0.06)",
      color: "#F4D58D",
    };
  }

  if (tier === "C") {
    return {
      borderColor: "rgba(255, 255, 255, 0.2)",
      backgroundColor: "rgba(255, 255, 255, 0.04)",
      color: "rgba(255, 255, 255, 0.72)",
    };
  }

  if (tier === "U") {
    return {
      borderColor: "rgba(255, 255, 255, 0.18)",
      backgroundColor: "rgba(255, 255, 255, 0.03)",
      color: "rgba(255, 255, 255, 0.5)",
    };
  }

  return {
    borderColor: "rgba(255, 155, 138, 0.32)",
    backgroundColor: "rgba(255, 155, 138, 0.07)",
    color: "#FFB0A3",
  };
}
