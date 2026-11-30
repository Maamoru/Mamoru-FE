import type { LeaderboardPeriod } from "@/types";

export const queryKeys = {
  health: ["health"] as const,
  authSession: ["auth", "session"] as const,
  authCapabilities: ["auth", "capabilities"] as const,
  children: ["children"] as const,
  leaderboard: (period: LeaderboardPeriod) => ["leaderboard", period] as const,
  settings: ["settings"] as const,
  deviceStatus: ["games", "device-status"] as const,
};
