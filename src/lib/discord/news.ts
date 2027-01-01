// Server side of the league news webhook: token management, bot posting and
// a log row for each post in rise_os.league_news.
//
// The bot posts with its own token, so the message shows under the league's
// white-label bot name in that server.

import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/server";
import { leagueBotName } from "./white-label";
import {
  buildDiscordNewsMessage,
  matchNewsDivision,
  type NewsDivisionRow,
  type NewsSubmission,
} from "./news-tools";

const DISCORD_API = process.env.DISCORD_API_BASE ?? "https://discord.com/api/v10";

export function newNewsWebhookToken(): string {
  return randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
}

/** Return the league's webhook token, creating one the first time it is needed. */
export async function ensureNewsWebhookToken(
  leagueId: string
): Promise<{ token: string | null; error?: string }> {
  try {
    const supabase = createAdminClient();
    const { data: league, error } = await supabase
      .schema("rise_os")
      .from("leagues")
      .select("id, news_webhook_token")
      .eq("id", leagueId)
      .maybeSingle();
    if (error) return { token: null, error: error.message };
    if (!league) return { token: null, error: "League not found" };
    const existing = (league as { news_webhook_token?: string | null }).news_webhook_token;
    if (existing) return { token: existing };

    const token = newNewsWebhookToken();
    const { error: updateError } = await supabase
      .schema("rise_os")
      .from("leagues")
      .update({ news_webhook_token: token })
      .eq("id", leagueId);
    if (updateError) return { token: null, error: updateError.message };
    return { token };
  } catch (err) {
    console.error("[news] ensure token failed:", err);
    return { token: null, error: err instanceof Error ? err.message : String(err) };
  }
}

// Reads the channel's name from Discord. Null when the lookup fails, so the
// post still goes out.
async function fetchChannelName(channelId: string, botToken: string): Promise<string | null> {
  try {
    const res = await fetch(`${DISCORD_API}/channels/${channelId}`, {
      headers: { Authorization: `Bot ${botToken}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = (await res.json().catch(() => null)) as { name?: unknown } | null;
    const name = typeof json?.name === "string" ? json.name.trim() : "";
    return name || null;
  } catch {
    return null;
  }
}

export type PostNewsResult =
  | {
      ok: true;
      leagueId: string;
      leagueName: string;
      channelId: string;
      messageId: string | null;
    }
  | { ok: false; status: number; error: string };

/** Post one news item to the league's news channel, using its webhook token. */
export async function postLeagueNews(
  token: string,
  submission: NewsSubmission
): Promise<PostNewsResult> {
  const supabase = createAdminClient();
  const { data: league, error } = await supabase
    .schema("rise_os")
    .from("leagues")
    .select(
      "id, name, bot_name, discord_news_channel_id, news_webhook_token"
    )
    .eq("news_webhook_token", token.trim())
    .maybeSingle();

  if (error) {
    console.error("[news] league lookup failed:", error);
    return { ok: false, status: 500, error: "Could not look up the league" };
  }
  if (!league) {
    return { ok: false, status: 401, error: "Invalid news webhook token" };
  }

  let channelId = (league as { discord_news_channel_id?: string | null })
    .discord_news_channel_id;

  // A "division" value (e.g. T2, F2, D2) sends the post to that division's
  // news channel. Without one, the league-wide news channel is used.
  const divisionInput = typeof submission.division === "string" ? submission.division.trim() : "";
  if (divisionInput) {
    const { data: divisionRows, error: divisionError } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("id, division_code, division_name, discord_news_channel_id")
      .eq("league_id", league.id);
    if (divisionError) {
      console.error("[news] division lookup failed:", divisionError);
      return { ok: false, status: 500, error: "Could not look up the divisions" };
    }
    const matched = matchNewsDivision(
      (divisionRows ?? []) as NewsDivisionRow[],
      divisionInput
    );
    if (!matched) {
      return {
        ok: false,
        status: 400,
        error: `Unknown division "${divisionInput}". Use a division code such as T2 or F2.`,
      };
    }
    if (!matched.discord_news_channel_id) {
      return {
        ok: false,
        status: 409,
        error: `No news channel is set for division ${matched.division_code ?? divisionInput}.`,
      };
    }
    channelId = matched.discord_news_channel_id;
  }

  if (!channelId) {
    return {
      ok: false,
      status: 409,
      error:
        "No news channel is set for this league. Save one in the setup dashboard or with /setup news_channel:.",
    };
  }

  const botToken =
    process.env.PITBOSS_DISCORD_BOT_TOKEN ?? process.env.DISCORD_BOT_TOKEN ?? null;
  if (!botToken) {
    return { ok: false, status: 503, error: "The Discord bot token is not set on the server" };
  }

  // The news post shows the news channel's own name as the poster name, so it
  // reads like the channel's news bot. Fall back to the league bot name when
  // the channel lookup fails.
  const channelName = await fetchChannelName(channelId, botToken);

  const built = buildDiscordNewsMessage(submission, leagueBotName(league), {
    authorName: channelName ?? undefined,
  });
  if (!built.ok) return { ok: false, status: 400, error: built.error };

  let ok = false;
  let messageId: string | null = null;
  let errorText: string | null = null;
  try {
    const res = await fetch(`${DISCORD_API}/channels/${channelId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${botToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(built.payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      errorText = `Discord returned HTTP ${res.status}${body ? `: ${body.slice(0, 300)}` : ""}`;
    } else {
      ok = true;
      const msg = (await res.json().catch(() => null)) as { id?: string } | null;
      messageId = msg?.id ?? null;
    }
  } catch (err) {
    errorText = err instanceof Error ? err.message : String(err);
  }

  try {
    await supabase.schema("rise_os").from("league_news").insert({
      league_id: league.id,
      title: built.title,
      body: built.content,
      url: built.url,
      image_url: built.imageUrl,
      source: built.source,
      discord_channel_id: channelId,
      discord_message_id: messageId,
      ok,
      error: errorText,
    });
  } catch (logErr) {
    console.error("[news] could not log the news post:", logErr);
  }

  if (!ok) {
    return {
      ok: false,
      status: 502,
      error: errorText ?? "Discord rejected the news message",
    };
  }

  return {
    ok: true,
    leagueId: league.id,
    leagueName: league.name,
    channelId,
    messageId,
  };
}
