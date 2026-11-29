// Team logos on the check-in embed's team lines.
//
// Discord cannot put an image inside a field's text: the only image that can sit
// beside a team name there is a custom emoji. So each team's logo is uploaded to
// the server once under a deterministic name, reused from then on, and the team
// block is headed with it:
//
//   <:teamc_aston_martin_aram_x7k2:1234> **Aston Martin Aramco F1 Team (1)**
//
// The colour logo is uploaded as-is on a transparent canvas, so it looks the same
// on Discord's dark and light themes. The "teamc_" prefix is what keeps these
// apart from the first version, which uploaded the white logo on a dark chip.
//
// Uploading needs CREATE_GUILD_EXPRESSIONS. Without it, or without a bot token,
// every call returns no marks and the lines stay exactly as they were — a
// check-in must never fail because an emoji could not be added.
import { ImageResponse } from "next/og";
import { fetchTeamLogo, type TeamLogoImage } from "./team-logo";

const DISCORD_API = "https://discord.com/api/v10";
// Discord's own emoji limit is 256 KiB; stay well under it.
const EMOJI_MAX_BYTES = 200_000;
// The guild's emoji list is re-read at most this often per warm instance; each
// card re-render is one cheap GET rather than one per team.
const EMOJI_LIST_TTL_MS = 10 * 60 * 1000;

type EmojiList = { at: number; byName: Map<string, string> };
const guildEmojiCache = new Map<string, EmojiList>();

export type TeamLogoRow = { name: string; logo_url: string | null };

function botToken(): string {
  return process.env.PITBOSS_DISCORD_BOT_TOKEN || "";
}

/**
 * Stable emoji name for a team: letters, digits and underscores, 2-32 chars.
 * A short hash of the full name keeps two teams whose names share a prefix from
 * colliding, and a rename creates a new emoji rather than reusing the old one.
 */
export function teamEmojiName(teamName: string): string {
  const slug = teamName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 19);
  let hash = 0;
  for (let i = 0; i < teamName.length; i++) hash = (hash * 31 + teamName.charCodeAt(i)) | 0;
  const suffix = (hash >>> 0).toString(36).slice(-4).padStart(4, "0");
  return `teamc_${slug}_${suffix}`;
}

/**
 * Discord shows a custom emoji at roughly the text height, with the image's own
 * aspect ratio, so a 200x46 wordmark still reads. The logo is drawn as-is on a
 * transparent square-free canvas: no background box, no recolouring.
 */
async function emojiImage(logo: TeamLogoImage): Promise<string | null> {
  const H = 96;
  const W = Math.min(256, Math.max(48, Math.round((H * logo.w) / logo.h)));
  try {
    const image = new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            width: W,
            height: H,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo.src} width={W} height={H} style={{ objectFit: "contain" }} />
        </div>
      ),
      { width: W, height: H }
    );
    const buf = Buffer.from(await image.arrayBuffer());
    if (buf.length > EMOJI_MAX_BYTES) return null;
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch (err) {
    console.error("[checkin] emoji image render failed:", err);
    return null;
  }
}

async function guildEmojiList(guildId: string, token: string): Promise<Map<string, string>> {
  const cached = guildEmojiCache.get(guildId);
  if (cached && Date.now() - cached.at < EMOJI_LIST_TTL_MS) return cached.byName;

  try {
    const res = await fetch(`${DISCORD_API}/guilds/${guildId}/emojis`, {
      headers: { Authorization: `Bot ${token}` },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.error(`[checkin] guild emoji list failed: ${res.status}`);
      return cached?.byName ?? new Map();
    }
    const list = (await res.json().catch(() => [])) as { id?: string; name?: string }[];
    const byName = new Map<string, string>();
    for (const e of Array.isArray(list) ? list : []) {
      if (e?.id && e?.name) byName.set(e.name, `<:${e.name}:${e.id}>`);
    }
    guildEmojiCache.set(guildId, { at: Date.now(), byName });
    return byName;
  } catch (err) {
    console.error("[checkin] guild emoji list failed:", err);
    return cached?.byName ?? new Map();
  }
}

/**
 * Team name -> `<:name:id>` markup, uploading a logo emoji for any team that
 * does not have one yet. Never throws: any failure just leaves that team's line
 * without a logo.
 *
 * `ensure: false` uses only the emoji the server already has, without fetching or
 * uploading anything. Check-in buttons render inside Discord's 3-second window,
 * so they pass false: a click must never wait on a logo upload. Posts and
 * reminders (which run with time to spare) pass nothing and create them.
 */
export async function teamEmojiMarks(
  guildId: string | null | undefined,
  teams: TeamLogoRow[],
  opts?: { ensure?: boolean }
): Promise<Record<string, string>> {
  const token = botToken();
  if (!guildId || !token || teams.length === 0) return {};

  const out: Record<string, string> = {};
  const byName = await guildEmojiList(guildId, token);

  for (const team of teams) {
    const emojiName = teamEmojiName(team.name);
    const existing = byName.get(emojiName);
    if (existing) {
      out[team.name] = existing;
      continue;
    }
    if (opts?.ensure === false) continue;
    if (!team.logo_url) continue;

    const logo = await fetchTeamLogo(team.logo_url);
    if (!logo) continue;
    const image = await emojiImage(logo);
    if (!image) continue;

    try {
      const res = await fetch(`${DISCORD_API}/guilds/${guildId}/emojis`, {
        method: "POST",
        headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: emojiName, image }),
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        console.error(
          `[checkin] team emoji upload failed for ${team.name}: ${res.status} ${detail}`.slice(0, 400)
        );
        continue;
      }
      const created = (await res.json().catch(() => null)) as { id?: string; name?: string } | null;
      if (!created?.id) continue;
      const mark = `<:${created.name ?? emojiName}:${created.id}>`;
      byName.set(emojiName, mark);
      out[team.name] = mark;
    } catch (err) {
      console.error(`[checkin] team emoji upload failed for ${team.name}:`, err);
    }
  }

  return out;
}
