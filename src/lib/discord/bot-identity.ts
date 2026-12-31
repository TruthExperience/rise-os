// syncGuildBotNickname — sets the bot's nickname in a league's Discord server
// to the league name, so the bot appears under the league's brand there.
// Discord keeps bot usernames global per application; the per-guild nickname
// is the supported way to show a different name in each league's server.
// Server-only.

import { botNickname, whiteLabelBotName } from "./white-label";

const DISCORD_API = "https://discord.com/api/v10";
const REQUEST_TIMEOUT_MS = 8000;
const NICKNAME_TTL_MS = 60 * 60 * 1000;

const syncedNicknames = new Map<string, { nickname: string; at: number }>();

export interface BotIdentityResult {
  ok: boolean;
  nickname: string;
  status?: number;
  error?: string;
  cached?: boolean;
}

export function resetBotNicknameCache(): void {
  syncedNicknames.clear();
}

/**
 * Set the bot's nickname in one guild to the league name.
 * Cached in memory per guild for an hour so commands do not PATCH Discord
 * on every interaction. Pass force to rewrite even when the cache is warm.
 */
export async function syncGuildBotNickname(
  guildId: string,
  leagueName: unknown,
  opts: { force?: boolean } = {}
): Promise<BotIdentityResult> {
  const nickname = botNickname(leagueName);
  const cached = syncedNicknames.get(guildId);
  if (
    !opts.force &&
    cached &&
    cached.nickname === nickname &&
    Date.now() - cached.at < NICKNAME_TTL_MS
  ) {
    return { ok: true, nickname, cached: true };
  }

  const token = process.env.PITBOSS_DISCORD_BOT_TOKEN?.trim();
  if (!token) {
    return {
      ok: false,
      nickname,
      error: "PITBOSS_DISCORD_BOT_TOKEN is not set",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${DISCORD_API}/guilds/${guildId}/members/@me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nick: nickname }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error(
        "[bot-identity] nickname sync failed:",
        res.status,
        text.slice(0, 200)
      );
      return {
        ok: false,
        nickname,
        status: res.status,
        error: `Discord returned ${res.status}`,
      };
    }

    syncedNicknames.set(guildId, { nickname, at: Date.now() });
    return { ok: true, nickname };
  } catch (err) {
    console.error("[bot-identity] nickname sync threw:", err);
    return {
      ok: false,
      nickname,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

export { whiteLabelBotName };
