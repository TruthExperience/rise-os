// src/lib/discord/commands/checkin-embed.ts
//
// Shared check-in embed + button builders. Imported by:
//   - commands/checkin.ts            (checkin-create, roundLabel in replies)
//   - components/router.ts           (checkin_btn:<postId>:<status> clicks)
//   - api/pitboss/checkin/reminders  (T-5m race_time_flag re-render)
//
// Everything returned here is a plain JSON object (no discord.js builders)
// so it can go straight into a Discord REST body or an interaction response.

import { createAdminClient } from "@/lib/supabase/server";
import { scopeToDivision } from "../division-label";
import { seasonYearFor } from "../season-year";
import { teamEmojiMarks } from "../team-emojis";
import { whiteLabelBotName } from "../white-label";

// Three statuses, as on the Race Director card. Tentative, healer and damage
// were raid-bot leftovers: the migration 20261214_01 maps old rows and narrows
// the DB CHECK to exactly these three.
export const CHECKIN_STATUSES = ["confirmed", "declined", "reserve"] as const;

export type CheckinStatus = (typeof CHECKIN_STATUSES)[number];

// Minimal shapes. Callers pass wider rows (extra columns are fine).
export interface CheckinRound {
  /** Calendar round id: lets the card board show the drivers per team. */
  id?: string;
  name: string;
  round_number: number | null;
  season_number?: number | null;
  circuit: string | null;
  country: string | null;
  flag_emoji: string | null;
}

export interface CheckinPost {
  weather_text: string | null;
  ping_delivery: string | null;
  /** LINEUP cell of the card header; null shows the division name. */
  lineup_text?: string | null;
  race_time: string | null;
  track_override?: string | null;
  country_override?: string | null;
  flag_override?: string | null;
}

export type GroupedCheckins = Partial<Record<CheckinStatus, string[]>>;

/** discord_id -> team name; the embed groups mentions under each team. */
export type TeamLabels = Record<string, string>;

/**
 * Team name for each given Discord user, from their active
 * franchise_rosters row in this league (the same source grid generation
 * and reminders use). Drivers with no active roster row are left out.
 * Never throws: a failed lookup just means the embed shows no team names.
 *
 * franchise_rosters (pitboss) and franchises (rise_os) are queried
 * separately — embedded cross-schema selects don't resolve (see the
 * PATCH note in checkin.ts).
 */
export async function fetchTeamLabels(
  leagueId: string,
  discordIds: string[]
): Promise<TeamLabels> {
  const out: TeamLabels = {};
  try {
    const ids = [...new Set(discordIds)];
    if (ids.length === 0) return out;
    const supabase = createAdminClient();

    const { data: drivers } = await supabase
      .schema("pitboss")
      .from("drivers")
      .select("id, discord_id")
      .in("discord_id", ids);
    const discordByDriver = new Map(
      (drivers ?? []).map((d: any) => [d.id as string, d.discord_id as string])
    );
    if (discordByDriver.size === 0) return out;

    const { data: rosters } = await supabase
      .schema("pitboss")
      .from("franchise_rosters")
      .select("driver_id, franchise_id, created_at")
      .eq("league_id", leagueId)
      .is("released_at", null)
      .in("driver_id", [...discordByDriver.keys()])
      .order("created_at", { ascending: false });
    if (!rosters || rosters.length === 0) return out;

    const franchiseIds = [...new Set(rosters.map((r: any) => r.franchise_id as string))];
    const { data: franchises } = await supabase
      .schema("rise_os")
      .from("franchises")
      .select("id, name")
      .in("id", franchiseIds);
    const nameById = new Map((franchises ?? []).map((f: any) => [f.id as string, f.name as string]));

    // Newest roster row wins if a driver somehow has more than one.
    for (const r of rosters as any[]) {
      const discordId = discordByDriver.get(r.driver_id);
      const name = nameById.get(r.franchise_id);
      if (discordId && name && !out[discordId]) out[discordId] = name;
    }
  } catch (err) {
    console.error("[checkin] team label lookup failed:", err);
  }
  return out;
}

/**
 * Every team (franchise) in one division, A-Z, so the Confirmed list can show
 * teams that have no driver checked in yet. Never throws: on failure the
 * embed just lists the teams that do have drivers.
 *
 * The division is not cosmetic. A league running F1 and F2 has the same shape
 * of franchise rows for both, and passing no division used to list all 43 TRL
 * teams on every card — an F2 check-in showed F1 teams and vice versa. When
 * the league's franchises carry no matching division label (some leagues leave
 * it null, and VRC names its tiers differently from them) the whole league's
 * teams are returned, which is the old behaviour.
 *
 * `seasonNumber` is the round's season, which is what places the year-less
 * franchise labels ("F1") next to the divisions that spell the year out
 * ("T1 F1 26"). Without it the league's active season is used; see
 * season-year.ts for why the season, not the clock, supplies that year.
 */
type LeagueTeam = { name: string; logo_url: string | null };

/** Every team in the division with its logo, A-Z — same scoping as the names. */
export async function fetchLeagueTeams(
  leagueId: string,
  divisionCode?: string | null,
  seasonNumber?: number | string | null
): Promise<LeagueTeam[]> {
  try {
    const supabase = createAdminClient();
    const seasonYear = await seasonYearFor(leagueId, seasonNumber);
    const { data } = await supabase
      .schema("rise_os")
      .from("franchises")
      .select("name, division, logo_url")
      .eq("league_id", leagueId);

    const rows = ((data ?? []) as { name: string | null; division: string | null; logo_url: string | null }[]).filter(
      (f) => !!f.name
    );
    const scoped = scopeToDivision(rows, divisionCode, (f) => f.division, seasonYear);
    const seen = new Set<string>();
    const teams: LeagueTeam[] = [];
    for (const f of scoped) {
      const name = f.name as string;
      if (seen.has(name)) continue;
      seen.add(name);
      teams.push({ name, logo_url: f.logo_url ?? null });
    }
    return teams.sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error("[checkin] league team lookup failed:", err);
    return [];
  }
}

export async function fetchLeagueTeamNames(
  leagueId: string,
  divisionCode?: string | null,
  seasonNumber?: number | string | null
): Promise<string[]> {
  return (await fetchLeagueTeams(leagueId, divisionCode, seasonNumber)).map((t) => t.name);
}

/**
 * Team name -> `<:name:id>` for the embed's team lines, from the league's own
 * Discord server. Discord cannot put an image in field text, so the team's logo
 * is uploaded once as a server emoji and prefixed to its line. Empty when the
 * league has no server linked or the bot cannot add emoji — the lines then look
 * exactly as before.
 */
/**
 * Discord id -> display name, for the check-in lists. A driver with no display
 * name falls back to their Discord username, and the caller falls back to a
 * mention for anyone missing here.
 */
export async function fetchDriverNames(discordIds: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const ids = [...new Set(discordIds)];
  if (ids.length === 0) return out;
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .schema("pitboss")
      .from("drivers")
      .select("discord_id, display_name, discord_username")
      .in("discord_id", ids);
    for (const d of (data ?? []) as {
      discord_id: string | null;
      display_name: string | null;
      discord_username: string | null;
    }[]) {
      const name = (d.display_name || d.discord_username || "").trim();
      if (d.discord_id && name) out[d.discord_id] = name;
    }
  } catch (err) {
    console.error("[checkin] driver name lookup failed:", err);
  }
  return out;
}

export async function fetchTeamEmojiMarks(
  leagueId: string,
  divisionCode?: string | null,
  seasonNumber?: number | string | null,
  opts?: { ensure?: boolean }
): Promise<Record<string, string>> {
  try {
    const supabase = createAdminClient();
    const [{ data: league }, teams] = await Promise.all([
      supabase
        .schema("pitboss")
        .from("leagues")
        .select("discord_server_id")
        .eq("id", leagueId)
        .maybeSingle(),
      fetchLeagueTeams(leagueId, divisionCode, seasonNumber),
    ]);
    const guildId = (league as { discord_server_id?: string | null } | null)?.discord_server_id;
    return await teamEmojiMarks(guildId, teams, opts);
  } catch (err) {
    console.error("[checkin] team emoji lookup failed:", err);
    return {};
  }
}

/** Every Discord id in a grouped check-in, for fetchTeamLabels. */
export function groupedDiscordIds(grouped: GroupedCheckins): string[] {
  return CHECKIN_STATUSES.flatMap((s) => grouped[s] ?? []);
}

const STATUS_META: Record<
  CheckinStatus,
  { label: string; emoji: string; style: 1 | 2 | 3 | 4 }
> = {
  confirmed: { label: "Confirmed", emoji: "✅", style: 3 }, // success
  declined: { label: "Declined", emoji: "❌", style: 4 }, // danger
  reserve: { label: "Reserve", emoji: "🔁", style: 1 }, // primary (blue)
};

/** "Round 5 — Japanese Grand Prix" (falls back to just the name). */
export function roundLabel(round: Pick<CheckinRound, "name" | "round_number">): string {
  return round.round_number != null
    ? `Round ${round.round_number} — ${round.name}`
    : round.name;
}

// ── Flags ──────────────────────────────────────────────────────────

const COUNTRY_TO_CODE: Record<string, string> = {
  australia: "au", austria: "at", azerbaijan: "az", bahrain: "bh",
  belgium: "be", brazil: "br", canada: "ca", china: "cn", france: "fr",
  germany: "de", hungary: "hu", italy: "it", japan: "jp", mexico: "mx",
  monaco: "mc", netherlands: "nl", portugal: "pt", qatar: "qa",
  "saudi arabia": "sa", singapore: "sg", spain: "es", turkey: "tr",
  uae: "ae", "united arab emirates": "ae", uk: "gb",
  "united kingdom": "gb", "great britain": "gb", usa: "us",
  "united states": "us", "united states of america": "us",
};

function codeToFlagEmoji(code: string): string {
  return [...code.toUpperCase()]
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
}

/** 🇯🇵 -> "jp" (null if the string isn't a regional-indicator pair). */
function flagEmojiToCode(emoji: string | null | undefined): string | null {
  if (!emoji) return null;
  const pts = [...emoji.trim()].map((c) => c.codePointAt(0)!);
  if (
    pts.length === 2 &&
    pts.every((p) => p >= 0x1f1e6 && p <= 0x1f1ff)
  ) {
    return pts.map((p) => String.fromCharCode(p - 0x1f1e6 + 97)).join("");
  }
  return null;
}

function resolveFlag(
  flagEmoji: string | null,
  country: string | null
): { emoji: string | null; code: string | null } {
  const code =
    flagEmojiToCode(flagEmoji) ??
    (country ? COUNTRY_TO_CODE[country.trim().toLowerCase()] ?? null : null);
  return { emoji: code ? codeToFlagEmoji(code) : null, code };
}

// ── Race state / five lights ───────────────────────────────────────

const MIN = 60 * 1000;

/** Check-in locks this long before race_time (buttons + /checkin). */
export const CHECKIN_LOCKOUT_MS = 15 * MIN;

/**
 * One light per milestone, same schedule as the automated pings:
 *   T-3h · T-1h · T-30m · T-15m (lockout) · T-5m (formation)
 * All five lit = formation lap. At race_time they go green: lights out.
 */
const LIGHT_MILESTONES_MS = [180 * MIN, 60 * MIN, 30 * MIN, 15 * MIN, 5 * MIN];
const LIGHTS_TOTAL = LIGHT_MILESTONES_MS.length;

type RaceState = "open" | "locked" | "formation" | "started";

/** True from 15 minutes before race_time onward. No race_time = never locked. */
export function isCheckinLocked(
  raceTime: string | null | undefined,
  now = Date.now()
): boolean {
  if (!raceTime) return false;
  const ms = Date.parse(raceTime);
  if (Number.isNaN(ms)) return false;
  return ms - now <= CHECKIN_LOCKOUT_MS;
}

function raceState(
  raceTimeMs: number | null,
  now = Date.now()
): { state: RaceState; lit: number } {
  if (raceTimeMs == null) return { state: "open", lit: 0 };
  const remaining = raceTimeMs - now;
  if (remaining <= 0) return { state: "started", lit: LIGHTS_TOTAL };
  const lit = LIGHT_MILESTONES_MS.filter((m) => remaining <= m).length;
  if (remaining <= 5 * MIN) return { state: "formation", lit };
  if (remaining <= CHECKIN_LOCKOUT_MS) return { state: "locked", lit };
  return { state: "open", lit };
}

function lightsRow(state: RaceState, lit: number): string {
  if (state === "started") return "🟢".repeat(LIGHTS_TOTAL);
  return "🔴".repeat(lit) + "⚫".repeat(LIGHTS_TOTAL - lit);
}

const STATE_DISPLAY: Record<RaceState, { text: string; color: number }> = {
  open: { text: "Check-in open", color: 0x5865f2 },
  locked: { text: "🔒 Check-in locked — race starts soon", color: 0xe67e22 },
  formation: { text: "🔒 Formation lap — get to the lobby", color: 0xf1c40f },
  started: { text: "🏁 GREEN FLAG — lights out, race underway", color: 0x2ecc71 },
};

// ── Embed ──────────────────────────────────────────────────────────

/** Public app origin for the footer links. Never throws. */
function appUrl(): string {
  const env = process.env;
  const prod = (env.VERCEL_PROJECT_PRODUCTION_URL || "").trim();
  if (prod) return `https://${prod.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  const explicit = (env.NEXT_PUBLIC_APP_URL || "").trim();
  if (explicit) {
    return (/^https?:\/\//.test(explicit) ? explicit : `https://${explicit}`).replace(/\/+$/, "");
  }
  return "https://rise-os-gules.vercel.app";
}

const CHECKIN_HINT =
  "Confirmed to race · Declined to sit out · Reserve to be on standby · Clear to undo your response.";

/**
 * Footer text. Discord footers are plain text — no markdown and no clickable
 * links — so the URLs are written out to be copied, and the circuit data
 * credit rides along with them (the outlines in track-maps.ts are MIT from
 * github.com/bacinger/f1-circuits).
 */
function footerText(locked: boolean, brandName?: string): string {
  const base = appUrl();
  const brand = whiteLabelBotName(brandName);
  const lines = [
    CHECKIN_HINT,
    `WebUI ${base}/pitboss · Website ${base} · Circuit map: github.com/bacinger/f1-circuits (MIT) · Powered by ${brand}`,
  ];
  if (locked) lines.push("🔒 Check-in is locked — a steward can still change a response with Manage.");
  return lines.join("\n");
}

/** Discord field values cap at 1024 chars; keep a margin. */
const FIELD_LIMIT = 1000;

/** Pack whole blocks into as many field values as it takes. Nothing is cut. */
function packBlocks(blocks: string[]): string[] {
  const out: string[] = [];
  let cur = "";
  for (const block of blocks) {
    const next = cur ? `${cur}\n\n${block}` : block;
    if (next.length > FIELD_LIMIT && cur) {
      out.push(cur);
      cur = block;
    } else {
      cur = next;
    }
  }
  if (cur) out.push(cur);
  return out.length > 0 ? out : ["—"];
}

/**
 * One block per team: the team's logo emoji beside its bold name (with how
 * many drivers it lists), then each driver on its own indented line, or "-"
 * when nobody is in it. The logo can only be an emoji here — Discord has no
 * images in field text (see team-emojis.ts, which uploads and caches them).
 * Every team and every driver is kept; a long list spills into more fields.
 */
function teamBlocks(
  groups: { label: string; lines: string[] }[],
  teamEmoji?: Record<string, string>
): string[] {
  const blocks: string[] = [];
  for (const g of groups) {
    const mark = teamEmoji?.[g.label];
    const head = `${mark ? `${mark} ` : ""}**${g.label}${g.lines.length > 0 ? ` (${g.lines.length})` : ""}**`;
    const body = g.lines.length > 0 ? g.lines.map((l) => `> ${l}`).join("\n") : "-";
    blocks.push(`${head}\n${body}`);
  }
  return packBlocks(blocks);
}

function mentionFieldValues(
  ids: string[],
  teams?: TeamLabels,
  allTeams?: string[],
  teamEmoji?: Record<string, string>,
  driverNames?: Record<string, string>
): string[] {
  const scoped = (allTeams?.length ?? 0) > 0;
  const withTeams = scoped || ids.some((id) => !!teams?.[id]);
  if (ids.length === 0 && !scoped) return ["—"];

  // No team data: compact mention list, as before. Everyone is shown, even
  // when the list needs more than one field.
  if (!withTeams) {
    const out: string[] = [];
    let cur = "";
    for (const id of ids) {
      const m = `<@${id}>`;
      const next = cur ? `${cur} ${m}` : m;
      if (next.length > FIELD_LIMIT && cur) {
        out.push(cur);
        cur = m;
      } else {
        cur = next;
      }
    }
    if (cur) out.push(cur);
    return out.length > 0 ? out : ["—"];
  }

  // Team-first: one block per team. Teams are ordered A-Z; drivers without a
  // team go last.
  const byTeam = new Map<string, string[]>();
  const noTeam: string[] = [];
  // Every team gets a line, even with nobody in it (shown as "-").
  for (const t of allTeams ?? []) byTeam.set(t, []);
  for (const id of ids) {
    // A team outside this division's list would not match the card's team
    // list, so it is treated as no team.
    const listed = teams?.[id];
    const team = listed && (!scoped || allTeams!.includes(listed)) ? listed : undefined;
    const line = driverNames?.[id] ?? `<@${id}>`;
    if (!team) {
      noTeam.push(line);
      continue;
    }
    const list = byTeam.get(team);
    if (list) list.push(line);
    else byTeam.set(team, [line]);
  }

  const groups = [
    ...[...byTeam.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([label, lines]) => ({ label, lines })),
    ...(noTeam.length > 0 ? [{ label: "No team", lines: noTeam }] : []),
  ];
  return teamBlocks(groups, teamEmoji);
}

/** Drivers with no response yet, grouped by team the same way. */
function pendingFieldValues(
  pending: { name: string; team: string }[],
  teamEmoji?: Record<string, string>
): string[] {
  const byTeam = new Map<string, string[]>();
  const noTeam: string[] = [];
  for (const p of pending) {
    if (p.team && p.team !== "No team") {
      const list = byTeam.get(p.team);
      if (list) list.push(p.name);
      else byTeam.set(p.team, [p.name]);
    } else {
      noTeam.push(p.name);
    }
  }
  const groups = [
    ...[...byTeam.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([label, lines]) => ({ label, lines })),
    ...(noTeam.length > 0 ? [{ label: "No team", lines: noTeam }] : []),
  ];
  return teamBlocks(groups, teamEmoji);
}

export function buildCheckinEmbed(args: {
  round: CheckinRound;
  divisionCode: string;
  post: CheckinPost;
  grouped: GroupedCheckins;
  /** Optional team names (see fetchTeamLabels). */
  teams?: TeamLabels;
  /** Every team in the division (see fetchLeagueTeamNames); all shown under Confirmed. */
  allTeams?: string[];
  /** Team name -> `<:name:id>`, prefixed to its team line (see fetchTeamEmojiMarks). */
  teamEmoji?: Record<string, string>;
  /** Discord id -> display name, shown under the team instead of a mention. */
  driverNames?: Record<string, string>;
  /** Active roster seats and reserves with no response yet. */
  pending?: { name: string; team: string }[];
  /** League name plus series label, e.g. "W11 Racing Series F2". */
  seriesName?: string;
  /** League name for white-label branding (footer). */
  brandName?: string;
  /** Signed URL of the circuit outline drawn under the card. */
  trackMapUrl?: string | null;
}): Record<string, unknown> {
  const {
    round,
    divisionCode,
    post,
    grouped,
    teams,
    allTeams,
    teamEmoji,
    driverNames,
    pending = [],
    seriesName,
    brandName,
    trackMapUrl,
  } = args;

  // Override precedence: manual /checkin-create values win over the calendar.
  const track = post.track_override ?? round.circuit ?? round.name;
  const country = post.country_override ?? round.country;
  const flag = resolveFlag(post.flag_override ?? round.flag_emoji, country);

  const raceMs = post.race_time ? Date.parse(post.race_time) : NaN;
  const raceTimeMs = Number.isNaN(raceMs) ? null : raceMs;
  const { state: raceStateName, lit } = raceState(raceTimeMs);
  const state = STATE_DISPLAY[raceStateName];
  const locked = raceStateName !== "open";

  const trackLine = [flag.emoji, `**${track}**`, country ? `· ${country}` : null]
    .filter(Boolean)
    .join(" ");

  const fields: Record<string, unknown>[] = [
    {
      name: "🕒 Race time",
      // <t:..:R> counts down client-side, so it stays live between re-renders.
      // The lockout line flips to "locked" on the T-15m re-render.
      value:
        raceTimeMs != null
          ? `<t:${Math.floor(raceTimeMs / 1000)}:F>\n<t:${Math.floor(raceTimeMs / 1000)}:R>\n` +
            (locked
              ? "🔒 Check-in locked"
              : `⏳ Check-in closes <t:${Math.floor((raceTimeMs - CHECKIN_LOCKOUT_MS) / 1000)}:R>`)
          : "TBC",
      inline: true,
    },
    { name: "🌦️ Weather", value: post.weather_text || "TBC", inline: true },
    { name: "📣 Pings", value: post.ping_delivery || "Channel only", inline: true },
  ];

  // LINEUP only appears when /checkin-create set it.
  if (post.lineup_text && post.lineup_text.trim()) {
    fields.push({ name: "📋 Lineup", value: post.lineup_text.trim(), inline: true });
  }

  for (const status of CHECKIN_STATUSES) {
    const ids = grouped[status] ?? [];
    const meta = STATUS_META[status];
    const values = mentionFieldValues(
      ids,
      teams,
      status === "confirmed" ? allTeams : undefined,
      teamEmoji,
      driverNames
    );
    values.forEach((value, i) => {
      fields.push({
        name:
          i === 0
            ? `${meta.emoji} ${meta.label} (${ids.length})`
            : `${meta.emoji} ${meta.label} (cont. ${i + 1}/${values.length})`,
        value,
        // Team blocks read across the full width of the embed.
        inline: false,
      });
    });
  }

  // Everyone on the roster with no response yet, grouped by team.
  if (pending.length > 0) {
    const values = pendingFieldValues(pending, teamEmoji);
    values.forEach((value, i) => {
      fields.push({
        name:
          i === 0
            ? `⏳ No Answer Yet (${pending.length})`
            : `⏳ No Answer Yet (cont. ${i + 1}/${values.length})`,
        value,
        inline: false,
      });
    });
  }

  const confirmedCount = (grouped.confirmed ?? []).length;
  const declinedCount = (grouped.declined ?? []).length;
  const reserveCount = (grouped.reserve ?? []).length;
  const totals =
    `✅ ${confirmedCount} confirmed · ❌ ${declinedCount} declined · 🔁 ${reserveCount} reserve` +
    (pending.length > 0 ? ` · ⏳ ${pending.length} no answer` : "");

  const embed: Record<string, unknown> = {
    title: `${roundLabel(round)} — Division ${divisionCode}`,
    description: [
      trackLine,
      `${lightsRow(raceStateName, lit)} ${state.text}`,
      seriesName ? `${seriesName} · Division ${divisionCode}` : `Division ${divisionCode}`,
      totals,
    ].join("\n"),
    color: state.color,
    fields,
    footer: {
      text: footerText(locked, brandName),
    },
  };

  if (flag.code) {
    embed.thumbnail = { url: `https://flagcdn.com/w160/${flag.code}.png` };
  }

  // Circuit outline at the bottom of the card. Rendered by /api/pitboss/card
  // as a small PNG, so it loads where the full attendance board did not.
  if (trackMapUrl) {
    embed.image = { url: trackMapUrl };
  }

  return embed;
}

// ── Buttons ────────────────────────────────────────────────────────

/**
 * Two button rows:
 *   1. Confirmed (green) · Declined (red) · Reserve (blue)
 *   2. Clear (grey) · Manage (blurple, stewards only — checked by the handler)
 *
 * Buttons cannot be hidden per user, so Manage is always drawn and the handler
 * refuses anyone without a steward flag. The three status buttons and Clear
 * grey out once check-in locks; Manage stays live because a steward can still
 * correct a response after the lock.
 *
 * custom_id formats are parsed by components/router.ts:
 *   checkin_btn:<postId>:<status>   checkin_clear:<postId>   checkin_manage:<postId>
 */
export function buildCheckinComponents(
  postId: string,
  /** Pass the post's race_time so the buttons grey out once check-in locks. */
  raceTime?: string | null
): Record<string, unknown>[] {
  const disabled = isCheckinLocked(raceTime);
  const statusButton = (status: CheckinStatus) => ({
    type: 2, // button
    style: STATUS_META[status].style,
    label: STATUS_META[status].label,
    emoji: { name: STATUS_META[status].emoji },
    custom_id: `checkin_btn:${postId}:${status}`,
    ...(disabled ? { disabled: true } : {}),
  });
  return [
    {
      type: 1, // action row (max 5 buttons)
      components: CHECKIN_STATUSES.map(statusButton),
    },
    {
      type: 1,
      components: [
        {
          type: 2,
          style: 2, // secondary (grey)
          label: "Clear",
          emoji: { name: "🗑️" },
          custom_id: `checkin_clear:${postId}`,
          ...(disabled ? { disabled: true } : {}),
        },
        {
          type: 2,
          style: 1, // primary (blurple)
          label: "Manage",
          emoji: { name: "🛠️" },
          custom_id: `checkin_manage:${postId}`,
        },
      ],
    },
  ];
}
