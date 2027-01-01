// White-label bot naming helpers (pure, testable, client-safe).
// Each league's bot appears under the league's own name in its Discord server.

export const DEFAULT_BOT_NAME = "PitBoss";

/** Discord caps guild nicknames at 32 characters. */
export const DISCORD_NICKNAME_MAX = 32;

export function cleanLeagueName(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

/** The bot name for a league: the league name, or PitBoss as the fallback. */
export function whiteLabelBotName(leagueName: unknown): string {
  const name = cleanLeagueName(leagueName);
  if (!name || name.toLowerCase() === DEFAULT_BOT_NAME.toLowerCase()) {
    return DEFAULT_BOT_NAME;
  }
  return name;
}

/** Pick the league's custom bot name, falling back to its league name. */
export function leagueBotName(
  league: { bot_name?: unknown; name?: unknown } | null | undefined
): string {
  const custom = cleanLeagueName(league?.bot_name);
  return whiteLabelBotName(custom || league?.name);
}

/** Guild nickname for a league, trimmed to Discord's limit. */
export function botNickname(leagueName: unknown): string {
  const name = whiteLabelBotName(leagueName);
  if (name.length <= DISCORD_NICKNAME_MAX) return name;
  return name.slice(0, DISCORD_NICKNAME_MAX).trim();
}

/** Replace the platform name in bot copy with the league's name. */
export function brandBotText(text: string, leagueName: unknown): string {
  const brand = whiteLabelBotName(leagueName);
  return text.replace(/\bPitBoss\b/g, brand);
}
