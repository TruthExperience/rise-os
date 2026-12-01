// src/lib/dynasty/store.ts
//
// Data access for the dynasty backbone. Every function talks to
// rise_os.dynasties / dynasty_teams / dynasty_coaches through the service-role
// client and returns a plain result object rather than throwing, because each
// one is answering a slash command and the message has to be useful.
//
// The client is untyped (`as any`) for the same reason roles.ts does it: these
// tables are created by a SQL migration, not by generated types, and columns
// are written by computed key in a couple of places.

import { createAdminClient } from "@/lib/supabase/server";
import { normalizeGameValue } from "@/lib/games/titles";
import {
  roleRank,
  type CoachWithTeam,
  type Dynasty,
  type DynastyCoach,
  type DynastyRole,
  type DynastyState,
  type DynastyTeam,
} from "./types";

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

export interface LeagueRow {
  id: string;
  name: string;
  sport: string | null;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export async function getLeague(leagueId: string): Promise<LeagueRow | null> {
  const { data } = await db()
    .from("leagues")
    .select("id, name, sport")
    .eq("id", leagueId)
    .maybeSingle();
  return (data as LeagueRow | null) ?? null;
}

export async function getDynasty(leagueId: string): Promise<Dynasty | null> {
  const { data } = await db()
    .from("dynasties")
    .select("*")
    .eq("league_id", leagueId)
    .maybeSingle();
  return (data as Dynasty | null) ?? null;
}

// ─── Dynasty ────────────────────────────────────────────────────────────

export async function createDynasty(input: {
  leagueId: string;
  name: string;
  gameTitle?: string | null;
  timezone?: string | null;
  discordId: string;
  displayName?: string | null;
}): Promise<Result<Dynasty>> {
  const gameTitle = input.gameTitle ? normalizeGameValue(input.gameTitle) : null;

  const { data, error } = await db()
    .from("dynasties")
    .insert({
      league_id: input.leagueId,
      name: input.name,
      game_title: gameTitle,
      timezone: input.timezone?.trim() || "America/New_York",
      phase: "setup",
      created_by_discord_id: input.discordId,
    })
    .select("*")
    .single();

  if (error || !data) {
    // 23505 = unique violation on league_id: someone created it a moment ago.
    if (error?.code === "23505") {
      return { ok: false, error: "This league already has a dynasty." };
    }
    console.error("[dynasty] create failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't create the dynasty." };
  }

  // The creator becomes its first commissioner. If that write fails the
  // dynasty is deleted again, so a retry isn't blocked by a league with a
  // dynasty nobody can administer.
  const { error: coachError } = await db().from("dynasty_coaches").insert({
    dynasty_id: (data as Dynasty).id,
    discord_id: input.discordId,
    display_name: input.displayName ?? null,
    role: "commissioner",
    status: "active",
  });

  if (coachError) {
    await db().from("dynasties").delete().eq("id", (data as Dynasty).id);
    console.error("[dynasty] commissioner insert failed:", coachError);
    return { ok: false, error: coachError.message };
  }

  return { ok: true, value: data as Dynasty };
}

// ─── Season state ───────────────────────────────────────────────────────

/**
 * Writes a new week/season state, but only while the row still reads the way
 * the caller saw it.
 *
 * Two commissioners running `/advance` at the same moment would otherwise each
 * compute from the same week and the second write would land on top of the
 * first — a week silently skipped, or a phase change made twice. Matching the
 * row's current season, week and phase turns that into a refusal instead, and
 * the retry then works from the state the first advance left behind.
 */
export async function applyDynastyState(input: {
  dynastyId: string;
  expected: DynastyState;
  next: DynastyState;
  settings?: Record<string, unknown>;
}): Promise<Result<Dynasty>> {
  const patch: Record<string, unknown> = {
    season_number: input.next.season_number,
    week: input.next.week,
    phase: input.next.phase,
  };
  if (input.settings) patch.settings = input.settings;

  const { data, error } = await db()
    .from("dynasties")
    .update(patch)
    .eq("id", input.dynastyId)
    .eq("season_number", input.expected.season_number)
    .eq("week", input.expected.week)
    .eq("phase", input.expected.phase)
    .select("*");

  if (error) {
    console.error("[dynasty] state write failed:", error);
    return { ok: false, error: error.message };
  }

  const rows = (data ?? []) as Dynasty[];
  if (rows.length === 0) {
    return {
      ok: false,
      error:
        "The dynasty moved while that was running — someone else advanced it. Run `/season status` and try again.",
    };
  }

  return { ok: true, value: rows[0] };
}

// ─── Coaches ────────────────────────────────────────────────────────────

export async function getCoach(
  dynastyId: string,
  discordId: string
): Promise<DynastyCoach | null> {
  const { data } = await db()
    .from("dynasty_coaches")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .eq("discord_id", discordId)
    .maybeSingle();
  return (data as DynastyCoach | null) ?? null;
}

export async function countActiveCoaches(
  dynastyId: string,
  role?: DynastyRole
): Promise<number> {
  let query = db()
    .from("dynasty_coaches")
    .select("id", { count: "exact", head: true })
    .eq("dynasty_id", dynastyId)
    .eq("status", "active");
  if (role) query = query.eq("role", role);
  const { count } = await query;
  return count ?? 0;
}

export async function listCoaches(dynastyId: string): Promise<CoachWithTeam[]> {
  const { data, error } = await db()
    .from("dynasty_coaches")
    .select("*, team:dynasty_teams(id, name, emoji)")
    .eq("dynasty_id", dynastyId)
    .eq("status", "active");

  if (error) {
    console.error("[dynasty] list coaches failed:", error);
    return [];
  }

  return ((data ?? []) as any[])
    .map((row) => {
      const team = Array.isArray(row.team) ? row.team[0] : row.team;
      return {
        ...(row as DynastyCoach),
        team: team ? { id: team.id, name: team.name, emoji: team.emoji } : null,
      };
    })
    .sort(
      (a, b) =>
        roleRank(a.role) - roleRank(b.role) ||
        (a.display_name ?? a.discord_id).localeCompare(b.display_name ?? b.discord_id)
    );
}

/**
 * Self-service join. Re-activates an existing row (someone who left before)
 * instead of inserting a second one, which is what the unique constraint
 * would refuse anyway.
 */
export async function joinDynasty(input: {
  dynastyId: string;
  discordId: string;
  displayName?: string | null;
}): Promise<Result<{ coach: DynastyCoach; restored: boolean }>> {
  const existing = await getCoach(input.dynastyId, input.discordId);

  if (existing?.status === "active") {
    return { ok: false, error: "You're already a coach in this dynasty." };
  }

  if (existing) {
    const { data, error } = await db()
      .from("dynasty_coaches")
      .update({
        status: "active",
        display_name: input.displayName ?? existing.display_name,
        joined_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select("*")
      .single();
    if (error || !data) {
      console.error("[dynasty] rejoin failed:", error);
      return { ok: false, error: error?.message ?? "Couldn't rejoin the dynasty." };
    }
    return { ok: true, value: { coach: data as DynastyCoach, restored: true } };
  }

  const { data, error } = await db()
    .from("dynasty_coaches")
    .insert({
      dynasty_id: input.dynastyId,
      discord_id: input.discordId,
      display_name: input.displayName ?? null,
      role: "coach",
      status: "active",
    })
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] join failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't join the dynasty." };
  }

  return { ok: true, value: { coach: data as DynastyCoach, restored: false } };
}

/** Coordinator adding someone who hasn't run /dynasty join themselves. */
export async function addCoach(input: {
  dynastyId: string;
  discordId: string;
  displayName?: string | null;
  role?: DynastyRole;
}): Promise<Result<DynastyCoach>> {
  const existing = await getCoach(input.dynastyId, input.discordId);
  if (existing?.status === "active") {
    return { ok: false, error: "That person is already a coach in this dynasty." };
  }

  const role = input.role ?? "coach";

  if (existing) {
    const { data, error } = await db()
      .from("dynasty_coaches")
      .update({
        status: "active",
        role,
        display_name: input.displayName ?? existing.display_name,
        joined_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select("*")
      .single();
    if (error || !data) {
      console.error("[dynasty] add coach (restore) failed:", error);
      return { ok: false, error: error?.message ?? "Couldn't add that coach." };
    }
    return { ok: true, value: data as DynastyCoach };
  }

  const { data, error } = await db()
    .from("dynasty_coaches")
    .insert({
      dynasty_id: input.dynastyId,
      discord_id: input.discordId,
      display_name: input.displayName ?? null,
      role,
      status: "active",
    })
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] add coach failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't add that coach." };
  }

  return { ok: true, value: data as DynastyCoach };
}

const LAST_COMMISSIONER =
  "The dynasty needs at least one commissioner — promote someone else first.";

export async function setCoachRole(
  dynastyId: string,
  discordId: string,
  role: DynastyRole
): Promise<Result<DynastyCoach>> {
  const coach = await getCoach(dynastyId, discordId);
  if (!coach || coach.status !== "active") {
    return { ok: false, error: "That person isn't an active coach in this dynasty." };
  }

  if (coach.role === "commissioner" && role !== "commissioner") {
    const commissioners = await countActiveCoaches(dynastyId, "commissioner");
    if (commissioners <= 1) return { ok: false, error: LAST_COMMISSIONER };
  }

  const { data, error } = await db()
    .from("dynasty_coaches")
    .update({ role })
    .eq("id", coach.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] set role failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't change that role." };
  }
  return { ok: true, value: data as DynastyCoach };
}

/**
 * Removes a coach from the dynasty without deleting the row: status becomes
 * 'removed' and the team is released, so the name survives in history and the
 * team can be taken by someone else.
 */
export async function removeCoach(
  dynastyId: string,
  discordId: string
): Promise<Result<DynastyCoach>> {
  const coach = await getCoach(dynastyId, discordId);
  if (!coach || coach.status !== "active") {
    return { ok: false, error: "That person isn't an active coach in this dynasty." };
  }

  if (coach.role === "commissioner") {
    const commissioners = await countActiveCoaches(dynastyId, "commissioner");
    if (commissioners <= 1) return { ok: false, error: LAST_COMMISSIONER };
  }

  const { data, error } = await db()
    .from("dynasty_coaches")
    .update({ status: "removed", team_id: null })
    .eq("id", coach.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] remove coach failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't remove that coach." };
  }
  return { ok: true, value: data as DynastyCoach };
}

export async function leaveDynasty(
  dynastyId: string,
  discordId: string
): Promise<Result<DynastyCoach>> {
  const coach = await getCoach(dynastyId, discordId);
  if (!coach || coach.status !== "active") {
    return { ok: false, error: "You're not an active coach in this dynasty." };
  }

  if (coach.role === "commissioner") {
    const commissioners = await countActiveCoaches(dynastyId, "commissioner");
    if (commissioners <= 1) return { ok: false, error: LAST_COMMISSIONER };
  }

  const { data, error } = await db()
    .from("dynasty_coaches")
    .update({ status: "left", team_id: null })
    .eq("id", coach.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] leave failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't leave the dynasty." };
  }
  return { ok: true, value: data as DynastyCoach };
}

// ─── Teams ──────────────────────────────────────────────────────────────

export async function listTeams(dynastyId: string): Promise<DynastyTeam[]> {
  const { data, error } = await db()
    .from("dynasty_teams")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("[dynasty] list teams failed:", error);
    return [];
  }
  return (data ?? []) as DynastyTeam[];
}

/** Splits "Alabama, Georgia; Ohio State\nOregon" into clean names. */
export function parseTeamNames(input: string): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const raw of input.split(/[,;\n]+/)) {
    const name = raw.replace(/\s+/g, " ").trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

/**
 * Adds teams; existing names (case-insensitive) are reported back as skipped
 * rather than rewritten, so re-running setup after a realignment adds only the
 * new schools and never renames or resets the ones already there.
 */
export async function setupTeams(
  dynastyId: string,
  names: string[],
  options: { conference?: string | null; division?: string | null } = {}
): Promise<Result<{ created: string[]; skipped: string[] }>> {
  if (names.length === 0) {
    return { ok: false, error: "Give me at least one team name." };
  }

  const { data: existingRows, error: readError } = await db()
    .from("dynasty_teams")
    .select("name, sort_order")
    .eq("dynasty_id", dynastyId);
  if (readError) {
    console.error("[dynasty] team read failed:", readError);
    return { ok: false, error: readError.message };
  }

  const existing = new Set<string>(
    ((existingRows ?? []) as { name: string }[]).map((r) => r.name.toLowerCase())
  );
  const startOrder = ((existingRows ?? []) as { sort_order: number }[]).reduce(
    (max, r) => Math.max(max, r.sort_order ?? 0),
    0
  );

  const skipped: string[] = [];
  const toInsert: Record<string, unknown>[] = [];
  names.forEach((name, index) => {
    if (existing.has(name.toLowerCase())) {
      skipped.push(name);
      return;
    }
    toInsert.push({
      dynasty_id: dynastyId,
      name,
      conference: options.conference?.trim() || null,
      division: options.division?.trim() || null,
      sort_order: startOrder + index + 1,
    });
  });

  if (toInsert.length === 0) {
    return { ok: true, value: { created: [], skipped } };
  }

  const { data, error } = await db()
    .from("dynasty_teams")
    .insert(toInsert)
    .select("name");
  if (error) {
    console.error("[dynasty] team insert failed:", error);
    return { ok: false, error: error.message };
  }

  return {
    ok: true,
    value: { created: ((data ?? []) as { name: string }[]).map((r) => r.name), skipped },
  };
}

/** Exact name, then abbreviation, then a unique case-insensitive prefix. */
export async function resolveTeam(
  dynastyId: string,
  query: string
): Promise<Result<DynastyTeam>> {
  const teams = await listTeams(dynastyId);
  if (teams.length === 0) {
    return {
      ok: false,
      error: "This dynasty has no teams yet. A commissioner can add them with `/teams setup`.",
    };
  }

  const q = query.replace(/\s+/g, " ").trim().toLowerCase();
  const exact = teams.find((t) => t.name.toLowerCase() === q);
  if (exact) return { ok: true, value: exact };

  const byAbbr = teams.find((t) => (t.abbreviation ?? "").toLowerCase() === q);
  if (byAbbr) return { ok: true, value: byAbbr };

  const partial = teams.filter((t) => t.name.toLowerCase().startsWith(q));
  if (partial.length === 1) return { ok: true, value: partial[0] };

  const contains = teams.filter((t) => t.name.toLowerCase().includes(q));
  if (contains.length === 1) return { ok: true, value: contains[0] };

  const sample = teams.slice(0, 12).map((t) => t.name).join(", ");
  return {
    ok: false,
    error:
      contains.length > 1
        ? `"${query}" matches ${contains.map((t) => t.name).join(", ")}. Use the full name.`
        : `No team called "${query}". Teams: ${sample}${teams.length > 12 ? `, … (${teams.length} total)` : ""}`,
  };
}

export async function setTeamEmoji(
  dynastyId: string,
  teamId: string,
  emoji: string
): Promise<Result<DynastyTeam>> {
  const { data, error } = await db()
    .from("dynasty_teams")
    .update({ emoji: emoji.trim() || null })
    .eq("dynasty_id", dynastyId)
    .eq("id", teamId)
    .select("*")
    .single();
  if (error || !data) {
    console.error("[dynasty] team emoji failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save that emoji." };
  }
  return { ok: true, value: data as DynastyTeam };
}

/**
 * Puts a coach on a team. Anyone else currently holding that team is released
 * first (they stay a coach, just without a team) — the partial unique index
 * only allows one active holder.
 */
export async function assignTeam(
  dynastyId: string,
  discordId: string,
  team: DynastyTeam
): Promise<Result<{ coach: DynastyCoach; released: string | null }>> {
  const coach = await getCoach(dynastyId, discordId);
  if (!coach || coach.status !== "active") {
    return {
      ok: false,
      error: "That person isn't an active coach. They need `/dynasty join` (or `/dynasty add`).",
    };
  }

  const { data: holders } = await db()
    .from("dynasty_coaches")
    .select("id, discord_id, display_name")
    .eq("dynasty_id", dynastyId)
    .eq("team_id", team.id)
    .eq("status", "active");

  const others = ((holders ?? []) as { id: string; discord_id: string; display_name: string | null }[])
    .filter((h) => h.discord_id !== discordId);
  for (const other of others) {
    await db().from("dynasty_coaches").update({ team_id: null }).eq("id", other.id);
  }

  const { data, error } = await db()
    .from("dynasty_coaches")
    .update({ team_id: team.id })
    .eq("id", coach.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] assign team failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't assign that team." };
  }

  const releasedName = others.length
    ? others[0].display_name ?? `<@${others[0].discord_id}>`
    : null;
  return { ok: true, value: { coach: data as DynastyCoach, released: releasedName } };
}
