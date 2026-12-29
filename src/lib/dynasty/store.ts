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
import type { LeagueHistoryKind } from "./league-tools";
import {
  roleRank,
  type CoachWithTeam,
  type Dynasty,
  type DynastyCoach,
  type DynastyPhase,
  type DynastyRole,
  type DynastyState,
  type DynastyTeam,
} from "./types";
import { parseBackupSnapshot } from "./recovery-tools";

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

/**
 * Why reads return a Result instead of a bare value: every command below asks
 * "does this league have a dynasty?", and a swallowed query error used to answer
 * "no" — so a 42501 or a timeout told the commissioner their league had no
 * dynasty and sent them to `/dynasty create`. A failure now carries the
 * database's own message and is never confused with an empty result.
 */
function readFailed(
  what: string,
  error: { message?: string; code?: string } | null
): { ok: false; error: string } {
  console.error(`[dynasty] ${what} failed:`, error);
  const detail = error?.message ?? "unknown database error";
  return {
    ok: false,
    error: `Couldn't read the dynasty database (${detail}). Try again; if it keeps failing, this is a permissions or connection problem, not a missing league.`,
  };
}

export interface LeagueRow {
  id: string;
  name: string;
  sport: string | null;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export async function getLeague(leagueId: string): Promise<Result<LeagueRow | null>> {
  const { data, error } = await db()
    .from("leagues")
    .select("id, name, sport")
    .eq("id", leagueId)
    .maybeSingle();
  if (error) return readFailed("league read", error);
  return { ok: true, value: (data as LeagueRow | null) ?? null };
}

export interface LeagueConnectionRow {
  id: string;
  name: string;
  slug: string;
  sport: string | null;
  discord_server_id: string | null;
}

/** The league fields shown by /dynasty connection. */
export async function getLeagueConnection(
  leagueId: string
): Promise<Result<LeagueConnectionRow | null>> {
  const { data, error } = await db()
    .from("leagues")
    .select("id, name, slug, sport, discord_server_id")
    .eq("id", leagueId)
    .maybeSingle();
  if (error) return readFailed("league connection read", error);
  return { ok: true, value: (data as LeagueConnectionRow | null) ?? null };
}

/** Leagues matching an exact slug or part of the name, for /dynasty connection link. */
export async function findLeaguesByNameOrSlug(
  query: string
): Promise<Result<LeagueConnectionRow[]>> {
  const q = query.trim().toLowerCase();
  if (!q) return { ok: true, value: [] };

  const { data: exact, error: exactError } = await db()
    .from("leagues")
    .select("id, name, slug, sport, discord_server_id")
    .eq("slug", q)
    .maybeSingle();
  if (exactError) return readFailed("league lookup", exactError);
  if (exact) return { ok: true, value: [exact as LeagueConnectionRow] };

  const { data, error } = await db()
    .from("leagues")
    .select("id, name, slug, sport, discord_server_id")
    .ilike("name", `%${q}%`)
    .order("name", { ascending: true })
    .limit(20);
  if (error) return readFailed("league lookup", error);
  return { ok: true, value: (data ?? []) as LeagueConnectionRow[] };
}

/**
 * Links a league to a Discord server, or clears the link with null. Refuses to
 * take a server that is already linked to a different league, because the
 * resolver expects one league per server.
 */
export async function setLeagueDiscordServer(
  leagueId: string,
  guildId: string | null
): Promise<Result<LeagueConnectionRow>> {
  if (guildId) {
    const { data: taken, error: takenError } = await db()
      .from("leagues")
      .select("id, name")
      .eq("discord_server_id", guildId)
      .neq("id", leagueId)
      .limit(1);
    if (takenError) return readFailed("league link check", takenError);
    const other = (taken ?? [])[0] as { name: string } | undefined;
    if (other) {
      return {
        ok: false,
        error: `This Discord server is already linked to **${other.name}**. Unlink it there first.`,
      };
    }
  }

  const { data, error } = await db()
    .from("leagues")
    .update({ discord_server_id: guildId, updated_at: new Date().toISOString() })
    .eq("id", leagueId)
    .select("id, name, slug, sport, discord_server_id")
    .single();
  if (error || !data) {
    console.error("[dynasty] league link write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save the Discord server link." };
  }
  return { ok: true, value: data as LeagueConnectionRow };
}

export async function getDynasty(leagueId: string): Promise<Result<Dynasty | null>> {
  const { data, error } = await db()
    .from("dynasties")
    .select("*")
    .eq("league_id", leagueId)
    .maybeSingle();
  if (error) return readFailed("dynasty read", error);
  return { ok: true, value: (data as Dynasty | null) ?? null };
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

/** Set the advance timezone (caller validates the IANA name first). */
export async function setDynastyTimezone(
  dynastyId: string,
  timezone: string
): Promise<Result<Dynasty>> {
  const { data, error } = await db()
    .from("dynasties")
    .update({ timezone: timezone.trim() })
    .eq("id", dynastyId)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] timezone write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save the advance timezone." };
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
  /**
   * Only write while the row's settings still read the way the caller saw them.
   *
   * A settings write replaces the whole bag, so a caller that computed one from
   * a read — the token a preview keeps, say — would otherwise put back the bowl
   * names, the playoff field or the season length someone else wrote in the
   * meantime. Compared as jsonb, so key order doesn't matter.
   */
  expectedSettings?: Record<string, unknown>;
}): Promise<Result<Dynasty>> {
  const patch: Record<string, unknown> = {
    season_number: input.next.season_number,
    week: input.next.week,
    phase: input.next.phase,
  };
  if (input.settings) patch.settings = input.settings;

  let write = db()
    .from("dynasties")
    .update(patch)
    .eq("id", input.dynastyId)
    .eq("season_number", input.expected.season_number)
    .eq("week", input.expected.week)
    .eq("phase", input.expected.phase);

  if (input.expectedSettings) {
    write = write.eq("settings", JSON.stringify(input.expectedSettings));
  }

  const { data, error } = await write.select("*");

  if (error) {
    console.error("[dynasty] state write failed:", error);
    return { ok: false, error: error.message };
  }

  const rows = (data ?? []) as Dynasty[];
  if (rows.length === 0) {
    return {
      ok: false,
      error: input.expectedSettings
        ? "The dynasty's settings changed while that was running — try again."
        : "The dynasty moved while that was running — someone else advanced it. Run `/season status` and try again.",
    };
  }

  return { ok: true, value: rows[0] };
}

// ─── Coaches ────────────────────────────────────────────────────────────

export async function getCoach(
  dynastyId: string,
  discordId: string
): Promise<Result<DynastyCoach | null>> {
  const { data, error } = await db()
    .from("dynasty_coaches")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .eq("discord_id", discordId)
    .maybeSingle();
  if (error) return readFailed("coach read", error);
  return { ok: true, value: (data as DynastyCoach | null) ?? null };
}

export async function countActiveCoaches(
  dynastyId: string,
  role?: DynastyRole
): Promise<Result<number>> {
  let query = db()
    .from("dynasty_coaches")
    .select("id", { count: "exact", head: true })
    .eq("dynasty_id", dynastyId)
    .eq("status", "active");
  if (role) query = query.eq("role", role);
  const { count, error } = await query;
  if (error) return readFailed("coach count", error);
  return { ok: true, value: count ?? 0 };
}

export async function listCoaches(dynastyId: string): Promise<Result<CoachWithTeam[]>> {
  const { data, error } = await db()
    .from("dynasty_coaches")
    .select("*, team:dynasty_teams(id, name, emoji)")
    .eq("dynasty_id", dynastyId)
    .eq("status", "active");

  if (error) return readFailed("coach list", error);

  const coaches = ((data ?? []) as any[])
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

  return { ok: true, value: coaches };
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
  const existingResult = await getCoach(input.dynastyId, input.discordId);
  if (!existingResult.ok) return existingResult;
  const existing = existingResult.value;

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
  const existingResult = await getCoach(input.dynastyId, input.discordId);
  if (!existingResult.ok) return existingResult;
  const existing = existingResult.value;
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
  const found = await getCoach(dynastyId, discordId);
  if (!found.ok) return found;
  const coach = found.value;
  if (!coach || coach.status !== "active") {
    return { ok: false, error: "That person isn't an active coach in this dynasty." };
  }

  if (coach.role === "commissioner" && role !== "commissioner") {
    const commissioners = await countActiveCoaches(dynastyId, "commissioner");
    if (!commissioners.ok) return commissioners;
    if (commissioners.value <= 1) return { ok: false, error: LAST_COMMISSIONER };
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
  const found = await getCoach(dynastyId, discordId);
  if (!found.ok) return found;
  const coach = found.value;
  if (!coach || coach.status !== "active") {
    return { ok: false, error: "That person isn't an active coach in this dynasty." };
  }

  if (coach.role === "commissioner") {
    const commissioners = await countActiveCoaches(dynastyId, "commissioner");
    if (!commissioners.ok) return commissioners;
    if (commissioners.value <= 1) return { ok: false, error: LAST_COMMISSIONER };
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
  const found = await getCoach(dynastyId, discordId);
  if (!found.ok) return found;
  const coach = found.value;
  if (!coach || coach.status !== "active") {
    return { ok: false, error: "You're not an active coach in this dynasty." };
  }

  if (coach.role === "commissioner") {
    const commissioners = await countActiveCoaches(dynastyId, "commissioner");
    if (!commissioners.ok) return commissioners;
    if (commissioners.value <= 1) return { ok: false, error: LAST_COMMISSIONER };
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

export async function listTeams(dynastyId: string): Promise<Result<DynastyTeam[]>> {
  const { data, error } = await db()
    .from("dynasty_teams")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) return readFailed("team list", error);
  return { ok: true, value: (data ?? []) as DynastyTeam[] };
}

export interface TeamSyncReport {
  franchises: number;
  added: string[];
  updated: string[];
  unchanged: number;
  /** Teams in the dynasty that no franchise in the league matches. Never deleted. */
  notInFranchises: string[];
  coachesLinked: number;
  maxTeams: number;
}

/**
 * Pulls the dynasty's team list from the league's rise_os.franchises — the same
 * rows the Rise OS app shows as Franchises.
 *
 * Adds franchises that have no team yet, updates the abbreviation, division,
 * colour and GM flag when the app's copy differs, and puts a coach on the team
 * whose franchise names them as GM. It never deletes a team: a dynasty team
 * added with `/teams setup` is not a franchise, and deleting it would silently
 * release somebody's team. Teams that no franchise matches are reported instead.
 *
 * Safe to run repeatedly: unchanged rows are left untouched and reported as
 * such, so the message says how much actually moved.
 */
export async function syncTeamsFromFranchises(
  dynastyId: string,
  leagueId: string
): Promise<Result<TeamSyncReport>> {
  const { data: franchiseRows, error: franchiseError } = await db()
    .from("franchises")
    .select("id, name, abbreviation, division, primary_color, gm_id")
    .eq("league_id", leagueId)
    .order("name", { ascending: true });

  if (franchiseError) return readFailed("franchise list", franchiseError);

  const franchises = ((franchiseRows ?? []) as {
    id: string;
    name: string | null;
    abbreviation: string | null;
    division: string | null;
    primary_color: string | null;
    gm_id: string | null;
  }[]).filter((f): f is typeof f & { name: string } => !!f.name && f.name.trim() !== "");

  if (franchises.length === 0) {
    return {
      ok: false,
      error:
        "This league has no franchises in Rise OS yet. Add them in the app, then run `/teams sync` again.",
    };
  }

  const existingResult = await listTeams(dynastyId);
  if (!existingResult.ok) return existingResult;
  const existing = existingResult.value;
  const byName = new Map(existing.map((team) => [team.name.trim().toLowerCase(), team]));
  const startOrder = existing.reduce((max, team) => Math.max(max, team.sort_order ?? 0), 0);

  const added: string[] = [];
  const updated: string[] = [];
  const unchanged: string[] = [];
  const toInsert: Record<string, unknown>[] = [];
  const changes: { id: string; name: string; patch: Record<string, unknown> }[] = [];

  franchises.forEach((franchise, index) => {
    const name = franchise.name.trim();
    const key = name.toLowerCase();
    const current = byName.get(key);

    if (!current) {
      toInsert.push({
        dynasty_id: dynastyId,
        name,
        abbreviation: franchise.abbreviation,
        division: franchise.division,
        color: franchise.primary_color,
        is_user_controlled: !!franchise.gm_id,
        sort_order: startOrder + index + 1,
      });
      return;
    }

    const patch: Record<string, unknown> = {};
    if ((current.abbreviation ?? null) !== (franchise.abbreviation ?? null)) {
      patch.abbreviation = franchise.abbreviation;
    }
    if ((current.division ?? null) !== (franchise.division ?? null)) {
      patch.division = franchise.division;
    }
    if ((current.color ?? null) !== (franchise.primary_color ?? null)) {
      patch.color = franchise.primary_color;
    }
    if (current.is_user_controlled !== !!franchise.gm_id) {
      patch.is_user_controlled = !!franchise.gm_id;
    }

    if (Object.keys(patch).length > 0) {
      changes.push({ id: current.id, name: current.name, patch });
    } else {
      unchanged.push(current.name);
    }
  });

  if (toInsert.length > 0) {
    const { data, error } = await db()
      .from("dynasty_teams")
      .insert(toInsert)
      .select("name");
    if (error) {
      console.error("[dynasty] team sync insert failed:", error);
      return { ok: false, error: `Couldn't add the new teams: ${error.message}` };
    }
    added.push(...((data ?? []) as { name: string }[]).map((row) => row.name));
  }

  for (const change of changes) {
    const { error } = await db()
      .from("dynasty_teams")
      .update(change.patch)
      .eq("id", change.id);
    if (error) {
      console.error("[dynasty] team sync update failed:", error);
      return { ok: false, error: `Couldn't update ${change.name}: ${error.message}` };
    }
    updated.push(change.name);
  }

  const maxTeams = existing.length + added.length;
  if (maxTeams > 0) {
    const { error } = await db()
      .from("dynasties")
      .update({ max_teams: maxTeams })
      .eq("id", dynastyId);
    if (error) {
      console.error("[dynasty] team sync max_teams failed:", error);
      return { ok: false, error: `Couldn't update the team limit: ${error.message}` };
    }
  }

  // Which franchises name a GM, and which Discord account that GM is. users
  // lives in public, so this goes through the client rather than the rise_os
  // schema this module's db() is pinned to.
  const gmIds = franchises
    .map((franchise) => franchise.gm_id)
    .filter((id): id is string => typeof id === "string" && id.length > 0);
  const discordByUser = new Map<string, string>();
  if (gmIds.length > 0) {
    const { data: gmUsers, error: gmError } = await (createAdminClient() as any)
      .from("users")
      .select("id, discord_id")
      .in("id", gmIds);
    if (gmError) {
      console.error("[dynasty] team sync gm read failed:", gmError);
    } else {
      for (const user of (gmUsers ?? []) as { id: string; discord_id: string | null }[]) {
        if (user.discord_id) discordByUser.set(user.id, user.discord_id);
      }
    }
  }

  const [teamsAfter, coachesAfter] = await Promise.all([
    listTeams(dynastyId),
    listCoaches(dynastyId),
  ]);
  if (!teamsAfter.ok) return teamsAfter;
  if (!coachesAfter.ok) return coachesAfter;

  const teamByName = new Map(
    teamsAfter.value.map((team) => [team.name.trim().toLowerCase(), team])
  );
  const coachByDiscord = new Map(coachesAfter.value.map((coach) => [coach.discord_id, coach]));
  const claimed = new Set(
    coachesAfter.value
      .map((coach) => coach.team_id)
      .filter((id): id is string => typeof id === "string")
  );

  let coachesLinked = 0;
  for (const franchise of franchises) {
    if (!franchise.gm_id) continue;
    const discordId = discordByUser.get(franchise.gm_id);
    if (!discordId) continue;

    const coach = coachByDiscord.get(discordId);
    if (!coach || coach.team_id) continue;

    const team = teamByName.get(franchise.name.trim().toLowerCase());
    if (!team || claimed.has(team.id)) continue;

    const { error } = await db()
      .from("dynasty_coaches")
      .update({ team_id: team.id })
      .eq("id", coach.id);
    if (error) {
      console.error("[dynasty] team sync coach link failed:", error);
      continue;
    }
    claimed.add(team.id);
    coachesLinked += 1;
  }

  const franchiseNames = new Set(franchises.map((f) => f.name.trim().toLowerCase()));
  const notInFranchises = teamsAfter.value
    .filter((team) => !franchiseNames.has(team.name.trim().toLowerCase()))
    .map((team) => team.name);

  return {
    ok: true,
    value: {
      franchises: franchises.length,
      added,
      updated,
      unchanged: unchanged.length,
      notInFranchises,
      coachesLinked,
      maxTeams,
    },
  };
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
  const teamsResult = await listTeams(dynastyId);
  if (!teamsResult.ok) return teamsResult;
  const teams = teamsResult.value;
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

/** Sets or clears the conference shown for one registered dynasty team. */
export async function setTeamConference(input: {
  dynastyId: string;
  teamId: string;
  conference: string | null;
}): Promise<Result<DynastyTeam>> {
  const { data, error } = await db()
    .from("dynasty_teams")
    .update({ conference: input.conference, updated_at: new Date().toISOString() })
    .eq("dynasty_id", input.dynastyId)
    .eq("id", input.teamId)
    .select("*")
    .single();
  if (error || !data) {
    console.error("[dynasty] team conference failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save that conference." };
  }
  return { ok: true, value: data as DynastyTeam };
}

/** Clears one coach row's team link (used by /teams repair). */
export async function clearCoachTeam(coachId: string): Promise<Result<null>> {
  const { error } = await db()
    .from("dynasty_coaches")
    .update({ team_id: null })
    .eq("id", coachId);
  if (error) {
    console.error("[dynasty] clear coach team failed:", error);
    return { ok: false, error: error.message };
  }
  return { ok: true, value: null };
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
  const foundCoach = await getCoach(dynastyId, discordId);
  if (!foundCoach.ok) return foundCoach;
  const coach = foundCoach.value;
  if (!coach || coach.status !== "active") {
    return {
      ok: false,
      error: "That person isn't an active coach. They need `/dynasty join` (or `/dynasty add`).",
    };
  }

  const { data: holders, error: holdersError } = await db()
    .from("dynasty_coaches")
    .select("id, discord_id, display_name")
    .eq("dynasty_id", dynastyId)
    .eq("team_id", team.id)
    .eq("status", "active");
  if (holdersError) return readFailed("team holder read", holdersError);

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

// ─── Coach timezone ─────────────────────────────────────────────────────

/** Set one active coach's own timezone (caller validates the IANA name). */
export async function setCoachTimezone(
  dynastyId: string,
  discordId: string,
  timezone: string
): Promise<Result<DynastyCoach>> {
  const found = await getCoach(dynastyId, discordId);
  if (!found.ok) return found;
  const coach = found.value;
  if (!coach || coach.status !== "active") {
    return {
      ok: false,
      error: "You're not an active coach in this dynasty. Run `/dynasty join` first.",
    };
  }

  const { data, error } = await db()
    .from("dynasty_coaches")
    .update({ timezone: timezone.trim() })
    .eq("id", coach.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] coach timezone write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save your timezone." };
  }
  return { ok: true, value: data as DynastyCoach };
}

// ─── Ready checks ───────────────────────────────────────────────────────

export interface DynastyReadyRow {
  id: string;
  dynasty_id: string;
  league_id: string;
  discord_id: string;
  display_name: string | null;
  season_number: number;
  week: number;
  phase: string;
  ready: boolean;
  note: string | null;
  updated_at: string;
  created_at: string;
}

/** Ready marks for one season, week and phase. */
export async function listReady(
  dynastyId: string,
  seasonNumber: number,
  week: number,
  phase: string
): Promise<Result<DynastyReadyRow[]>> {
  const { data, error } = await db()
    .from("dynasty_ready")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .eq("season_number", seasonNumber)
    .eq("week", week)
    .eq("phase", phase);

  if (error) return readFailed("ready read", error);
  return { ok: true, value: (data ?? []) as DynastyReadyRow[] };
}

/**
 * Marks one coach ready or not ready for the next advance. One row per coach,
 * season, week and phase: marking again replaces the earlier answer.
 */
export async function setReady(input: {
  dynastyId: string;
  leagueId: string;
  discordId: string;
  displayName?: string | null;
  seasonNumber: number;
  week: number;
  phase: string;
  ready: boolean;
  note?: string | null;
}): Promise<Result<DynastyReadyRow>> {
  const { data, error } = await db()
    .from("dynasty_ready")
    .upsert(
      {
        dynasty_id: input.dynastyId,
        league_id: input.leagueId,
        discord_id: input.discordId,
        display_name: input.displayName ?? null,
        season_number: input.seasonNumber,
        week: input.week,
        phase: input.phase,
        ready: input.ready,
        note: input.note ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "dynasty_id,discord_id,season_number,week,phase" }
    )
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] ready write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save your ready mark." };
  }
  return { ok: true, value: data as DynastyReadyRow };
}

// ─── Audit log ──────────────────────────────────────────────────────────

export interface DynastyAuditRow {
  id: string;
  dynasty_id: string;
  league_id: string;
  action: string;
  summary: string;
  details: Record<string, unknown>;
  actor_discord_id: string | null;
  actor_name: string | null;
  created_at: string;
}

/**
 * Records one change for `/league audit-log`.
 *
 * Never throws and never blocks the change it describes: a failed audit write
 * is logged and the command still reports its own result.
 */
export async function logDynastyChange(input: {
  dynastyId: string;
  leagueId: string;
  action: string;
  summary: string;
  details?: Record<string, unknown>;
  actorDiscordId?: string | null;
  actorName?: string | null;
}): Promise<void> {
  try {
    const { error } = await db()
      .from("dynasty_audit_log")
      .insert({
        dynasty_id: input.dynastyId,
        league_id: input.leagueId,
        action: input.action.slice(0, 60),
        summary: input.summary.slice(0, 1000),
        details: input.details ?? {},
        actor_discord_id: input.actorDiscordId ?? null,
        actor_name: input.actorName ?? null,
      });
    if (error) console.error("[dynasty] audit log write failed:", error);
  } catch (err) {
    console.error("[dynasty] audit log write threw:", err);
  }
}

/** Recent recorded changes for one dynasty, newest first. */
export async function listDynastyAudit(
  dynastyId: string,
  limit: number
): Promise<Result<DynastyAuditRow[]>> {
  const { data, error } = await db()
    .from("dynasty_audit_log")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return readFailed("audit log read", error);
  return { ok: true, value: (data ?? []) as DynastyAuditRow[] };
}

// ─── Backups ────────────────────────────────────────────────────────────

export interface DynastyBackupMeta {
  id: string;
  dynasty_id: string;
  league_id: string;
  label: string | null;
  team_count: number;
  coach_count: number;
  ready_count: number;
  created_by_discord_id: string | null;
  created_by_name: string | null;
  created_at: string;
}

/**
 * Saves a timestamped copy of all dynasty data — the dynasty row, its teams,
 * every coach row (active or not) and its ready rows — into
 * rise_os.dynasty_backups. Nothing existing is changed.
 */
export async function createDynastyBackup(input: {
  dynasty: Dynasty;
  actorDiscordId?: string | null;
  actorName?: string | null;
  label?: string | null;
}): Promise<Result<DynastyBackupMeta>> {
  const { dynasty } = input;

  const [teamsResult, coachRows, readyRows] = await Promise.all([
    listTeams(dynasty.id),
    db().from("dynasty_coaches").select("*").eq("dynasty_id", dynasty.id),
    db().from("dynasty_ready").select("*").eq("dynasty_id", dynasty.id),
  ]);

  if (!teamsResult.ok) return teamsResult;
  if (coachRows.error) return readFailed("backup coach read", coachRows.error);
  if (readyRows.error) return readFailed("backup ready read", readyRows.error);

  const teams = teamsResult.value;
  const coaches = (coachRows.data ?? []) as DynastyCoach[];
  const ready = (readyRows.data ?? []) as DynastyReadyRow[];
  const label = (input.label ?? "").trim().slice(0, 80) || null;

  const snapshot = {
    version: 1,
    taken_at: new Date().toISOString(),
    dynasty,
    teams,
    coaches,
    ready,
  };

  const { data, error } = await db()
    .from("dynasty_backups")
    .insert({
      dynasty_id: dynasty.id,
      league_id: dynasty.league_id,
      label,
      snapshot,
      team_count: teams.length,
      coach_count: coaches.length,
      ready_count: ready.length,
      created_by_discord_id: input.actorDiscordId ?? null,
      created_by_name: input.actorName ?? null,
    })
    .select(
      "id, dynasty_id, league_id, label, team_count, coach_count, ready_count, created_by_discord_id, created_by_name, created_at"
    )
    .single();

  if (error || !data) {
    console.error("[dynasty] backup write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save the backup." };
  }
  return { ok: true, value: data as DynastyBackupMeta };
}

/** Recent backups for one dynasty, newest first. */
export async function listDynastyBackups(
  dynastyId: string,
  limit: number
): Promise<Result<DynastyBackupMeta[]>> {
  const { data, error } = await db()
    .from("dynasty_backups")
    .select(
      "id, dynasty_id, league_id, label, team_count, coach_count, ready_count, created_by_discord_id, created_by_name, created_at"
    )
    .eq("dynasty_id", dynastyId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return readFailed("backup list read", error);
  return { ok: true, value: (data ?? []) as DynastyBackupMeta[] };
}

export interface DynastyBackupDetail extends DynastyBackupMeta {
  snapshot: unknown;
}

/** One backup with its full snapshot, found by id or unique id prefix. */
export async function findDynastyBackup(
  dynastyId: string,
  idQuery: string
): Promise<Result<DynastyBackupDetail>> {
  const query = idQuery.trim().toLowerCase();
  if (!query) {
    return { ok: false, error: "Give a backup id from `/league backup-list`." };
  }
  const { data, error } = await db()
    .from("dynasty_backups")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) return readFailed("backup read", error);
  const rows = (data ?? []) as DynastyBackupDetail[];
  const matches = rows.filter((row) => row.id.toLowerCase().startsWith(query));
  if (matches.length === 0) {
    return {
      ok: false,
      error: `No backup in this dynasty matches \`${idQuery}\`. \`/league backup-list\` shows recent ids.`,
    };
  }
  if (matches.length > 1) {
    return {
      ok: false,
      error: `\`${idQuery}\` matches ${matches.length} backups. Give more of the id.`,
    };
  }
  return { ok: true, value: matches[0] };
}

export interface RestoreReport {
  backupId: string;
  backupCreatedAt: string;
  safetyBackupId: string;
  teams: number;
  coaches: number;
  ready: number;
  state: DynastyState;
}

export interface DynastyReadySummaryRow {
  season_number: number;
  week: number;
  phase: string;
  ready: boolean;
}

/** Every ready mark for one dynasty (used by /database-recovery verify). */
export async function listReadyRows(
  dynastyId: string
): Promise<Result<DynastyReadySummaryRow[]>> {
  const { data, error } = await db()
    .from("dynasty_ready")
    .select("season_number, week, phase, ready")
    .eq("dynasty_id", dynastyId);

  if (error) return readFailed("ready list", error);
  return { ok: true, value: (data ?? []) as DynastyReadySummaryRow[] };
}

/**
 * Restores one dynasty from a saved backup. A safety copy of the current state
 * is always saved first, so a restore can itself be undone.
 *
 * All changes run in one database transaction through the
 * rise_os.restore_dynasty_backup function (migration
 * 20261228_04_restore_dynasty_transaction.sql). If any step fails, the whole
 * restore rolls back, so the dynasty is never left half-restored.
 *
 * Teams and coaches are upserted by id, and rows that are not in the snapshot
 * are removed, so existing ids survive (other tables that point at a team keep
 * their link). Ready marks are replaced wholesale. The dynasty row keeps its
 * id and league; its name, game title, settings and season state come from the
 * snapshot.
 */
export async function restoreDynastyBackup(input: {
  dynasty: Dynasty;
  backup: DynastyBackupDetail;
  actorDiscordId?: string | null;
  actorName?: string | null;
}): Promise<Result<RestoreReport>> {
  const { dynasty, backup } = input;
  const parsed = parseBackupSnapshot(backup.snapshot, dynasty.id);
  if (!parsed.ok) {
    return { ok: false, error: `This backup cannot be restored: ${parsed.error}` };
  }
  const snapshot = parsed.value;

  const safety = await createDynastyBackup({
    dynasty,
    actorDiscordId: input.actorDiscordId,
    actorName: input.actorName,
    label: "Pre-restore safety copy",
  });
  if (!safety.ok) {
    return {
      ok: false,
      error: `Couldn't save a safety copy first, so nothing was changed. ${safety.error}`,
    };
  }
  const safetyId = safety.value.id;
  const safetyNote = `The safety copy of the old state is \`${safetyId.slice(0, 8)}\`.`;

  const { error: restoreError } = await db().rpc("restore_dynasty_backup", {
    p_dynasty_id: dynasty.id,
    p_snapshot: backup.snapshot,
  });
  if (restoreError) {
    console.error("[dynasty] restore failed:", restoreError);
    return {
      ok: false,
      error: `Couldn't restore the backup (${restoreError.message}). The restore runs as one transaction, so nothing was changed. ${safetyNote}`,
    };
  }

  const restoredDynasty = snapshot.dynasty as Partial<Dynasty>;
  return {
    ok: true,
    value: {
      backupId: backup.id,
      backupCreatedAt: backup.created_at,
      safetyBackupId: safetyId,
      teams: snapshot.teams.length,
      coaches: snapshot.coaches.length,
      ready: snapshot.ready.length,
      state: {
        season_number: restoredDynasty.season_number ?? dynasty.season_number,
        week: restoredDynasty.week ?? dynasty.week,
        phase: (restoredDynasty.phase ?? dynasty.phase) as DynastyPhase,
      },
    },
  };
}

// ─── League history ──────────────────────────────────────────────────────

export interface LeagueHistoryRow {
  id: string;
  dynasty_id: string;
  league_id: string;
  kind: LeagueHistoryKind;
  season_number: number;
  label: string;
  team: string;
  runner_up: string | null;
  record: string | null;
  notes: string | null;
  created_by_discord_id: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
}

/** History records for one dynasty, newest season first. */
export async function listLeagueHistory(
  dynastyId: string,
  seasonNumber?: number | null
): Promise<Result<LeagueHistoryRow[]>> {
  let query = db()
    .from("league_history")
    .select("*")
    .eq("dynasty_id", dynastyId);
  if (typeof seasonNumber === "number") {
    query = query.eq("season_number", seasonNumber);
  }
  const { data, error } = await query
    .order("season_number", { ascending: false })
    .order("kind", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) return readFailed("league history read", error);
  return { ok: true, value: (data ?? []) as LeagueHistoryRow[] };
}

/**
 * Adds or updates one history record. The key is dynasty, kind, season and
 * label: recording a season's champion again replaces it instead of adding a
 * second row, while two conference winners in one season keep their labels.
 */
export async function saveLeagueHistoryRecord(input: {
  dynastyId: string;
  leagueId: string;
  kind: LeagueHistoryKind;
  seasonNumber: number;
  label?: string | null;
  team: string;
  runnerUp?: string | null;
  record?: string | null;
  notes?: string | null;
  actorDiscordId?: string | null;
  actorName?: string | null;
}): Promise<Result<LeagueHistoryRow>> {
  const { data, error } = await db()
    .from("league_history")
    .upsert(
      {
        dynasty_id: input.dynastyId,
        league_id: input.leagueId,
        kind: input.kind,
        season_number: input.seasonNumber,
        label: (input.label ?? "").trim(),
        team: input.team.trim(),
        runner_up: input.runnerUp?.trim() || null,
        record: input.record?.trim() || null,
        notes: input.notes?.trim() || null,
        created_by_discord_id: input.actorDiscordId ?? null,
        created_by_name: input.actorName ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "dynasty_id,kind,season_number,label" }
    )
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] league history write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save the history record." };
  }
  return { ok: true, value: data as LeagueHistoryRow };
}

// ─── Coach careers ──────────────────────────────────────────────────────

export interface CoachCareerRow {
  id: string;
  dynasty_id: string;
  league_id: string;
  coach_discord_id: string;
  coach_name: string | null;
  team: string;
  seasons: string | null;
  wins: number;
  losses: number;
  titles: number;
  notes: string | null;
  created_by_discord_id: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
}

/** Every recorded coach career tenure for one dynasty. */
export async function listCoachCareers(dynastyId: string): Promise<Result<CoachCareerRow[]>> {
  const { data, error } = await db()
    .from("league_coach_careers")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .order("created_at", { ascending: true });

  if (error) return readFailed("coach career read", error);
  return { ok: true, value: (data ?? []) as CoachCareerRow[] };
}

/** Adds or updates one coach's tenure with one team. */
export async function saveCoachCareer(input: {
  dynastyId: string;
  leagueId: string;
  coachDiscordId: string;
  coachName?: string | null;
  team: string;
  seasons?: string | null;
  wins: number;
  losses: number;
  titles: number;
  notes?: string | null;
  actorDiscordId?: string | null;
  actorName?: string | null;
}): Promise<Result<CoachCareerRow>> {
  const { data, error } = await db()
    .from("league_coach_careers")
    .upsert(
      {
        dynasty_id: input.dynastyId,
        league_id: input.leagueId,
        coach_discord_id: input.coachDiscordId,
        coach_name: input.coachName ?? null,
        team: input.team.trim(),
        seasons: input.seasons?.trim() || null,
        wins: input.wins,
        losses: input.losses,
        titles: input.titles,
        notes: input.notes?.trim() || null,
        created_by_discord_id: input.actorDiscordId ?? null,
        created_by_name: input.actorName ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "dynasty_id,coach_discord_id,team" }
    )
    .select("*")
    .single();

  if (error || !data) {
    console.error("[dynasty] coach career write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save the coach career." };
  }
  return { ok: true, value: data as CoachCareerRow };
}

// ─── Coach profiles (read side for the panel) ────────────────────────────

export interface CoachProfileRow {
  discord_id: string;
  offense_scheme: string | null;
  defense_scheme: string | null;
  notes: string | null;
}

export async function listCoachProfiles(dynastyId: string): Promise<Result<CoachProfileRow[]>> {
  const { data, error } = await db()
    .from("sportsboss_coach_profiles")
    .select("discord_id, offense_scheme, defense_scheme, notes")
    .eq("dynasty_id", dynastyId);

  if (error) return readFailed("coach profile read", error);
  return { ok: true, value: (data ?? []) as CoachProfileRow[] };
}

// ─── Saved Discord panels ───────────────────────────────────────────────

export interface LeaguePanelRow {
  league_id: string;
  panel_kind: string;
  channel_id: string;
  message_id: string;
}

/** The saved Discord message for one league panel kind, or null. */
export async function getLeaguePanel(
  leagueId: string,
  panelKind: string
): Promise<Result<LeaguePanelRow | null>> {
  const { data, error } = await db()
    .from("sportsboss_discord_panels")
    .select("league_id, panel_kind, channel_id, message_id")
    .eq("league_id", leagueId)
    .eq("panel_kind", panelKind)
    .maybeSingle();

  if (error) return readFailed("panel read", error);
  return { ok: true, value: (data as LeaguePanelRow | null) ?? null };
}

/** Every saved Discord panel for one league, ordered by kind. */
export async function listLeaguePanels(leagueId: string): Promise<Result<LeaguePanelRow[]>> {
  const { data, error } = await db()
    .from("sportsboss_discord_panels")
    .select("league_id, panel_kind, channel_id, message_id")
    .eq("league_id", leagueId)
    .order("panel_kind");

  if (error) return readFailed("panel list", error);
  return { ok: true, value: (data ?? []) as LeaguePanelRow[] };
}

/** Saves where one league panel lives, so a refresh edits the same message. */
export async function saveLeaguePanel(input: {
  leagueId: string;
  panelKind: string;
  channelId: string;
  messageId: string;
  actorDiscordId?: string | null;
  actorName?: string | null;
}): Promise<Result<LeaguePanelRow>> {
  const { data, error } = await db()
    .from("sportsboss_discord_panels")
    .upsert(
      {
        league_id: input.leagueId,
        panel_kind: input.panelKind,
        channel_id: input.channelId,
        message_id: input.messageId,
        updated_by: input.actorDiscordId ?? null,
        updated_by_name: input.actorName ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "league_id,panel_kind" }
    )
    .select("league_id, panel_kind, channel_id, message_id")
    .single();

  if (error || !data) {
    console.error("[dynasty] panel write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save the panel location." };
  }
  return { ok: true, value: data as LeaguePanelRow };
}

// ─── Franchise records (standings and rankings panels) ───────────────────

export interface FranchiseRecordRow {
  id: string;
  name: string;
  abbreviation: string | null;
  wins: number | null;
  losses: number | null;
  championships: number | null;
}

/** Every franchise in the league with the records the app shows. */
export async function listFranchiseRecords(leagueId: string): Promise<Result<FranchiseRecordRow[]>> {
  const { data, error } = await db()
    .from("franchises")
    .select("id, name, abbreviation, wins, losses, championships")
    .eq("league_id", leagueId);

  if (error) return readFailed("franchise records read", error);
  return { ok: true, value: (data ?? []) as FranchiseRecordRow[] };
}

// ─── Score reports ───────────────────────────────────────────────────────

export interface ScoreReportRow {
  id: string;
  league_id: string;
  dynasty_id: string | null;
  report_number: number;
  season_number: number | null;
  week: number;
  home_franchise_id: string | null;
  away_franchise_id: string | null;
  home_team: string;
  away_team: string;
  home_score: number;
  away_score: number;
  notes: string | null;
  status: "pending" | "approved" | "rejected";
  submitted_by_discord_id: string | null;
  submitted_by_name: string | null;
  reviewed_by_discord_id: string | null;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  game_id: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Saves a pending score report. Report numbers are sequential per league
 * (`R-001`, `R-002`, ...); a rare race on the number is retried.
 */
export async function createScoreReport(input: {
  leagueId: string;
  dynastyId?: string | null;
  seasonNumber?: number | null;
  week: number;
  homeFranchiseId?: string | null;
  awayFranchiseId?: string | null;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  notes?: string | null;
  submittedByDiscordId?: string | null;
  submittedByName?: string | null;
}): Promise<Result<ScoreReportRow>> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data: latest, error: numberError } = await db()
      .from("sportsboss_score_reports")
      .select("report_number")
      .eq("league_id", input.leagueId)
      .order("report_number", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (numberError) return readFailed("score report number read", numberError);

    const reportNumber = ((latest?.report_number as number | undefined) ?? 0) + 1;
    const { data, error } = await db()
      .from("sportsboss_score_reports")
      .insert({
        league_id: input.leagueId,
        dynasty_id: input.dynastyId ?? null,
        report_number: reportNumber,
        season_number: input.seasonNumber ?? null,
        week: input.week,
        home_franchise_id: input.homeFranchiseId ?? null,
        away_franchise_id: input.awayFranchiseId ?? null,
        home_team: input.homeTeam.trim(),
        away_team: input.awayTeam.trim(),
        home_score: input.homeScore,
        away_score: input.awayScore,
        notes: input.notes?.trim() || null,
        status: "pending",
        submitted_by_discord_id: input.submittedByDiscordId ?? null,
        submitted_by_name: input.submittedByName ?? null,
      })
      .select("*")
      .single();

    if (!error && data) return { ok: true, value: data as ScoreReportRow };
    if (error?.code === "23505") continue;
    console.error("[dynasty] score report write failed:", error);
    return { ok: false, error: error?.message ?? "Couldn't save the score report." };
  }
  return { ok: false, error: "Couldn't save the score report — try again." };
}

/** One score report by its per-league number, or null. */
export async function getScoreReport(
  leagueId: string,
  reportNumber: number
): Promise<Result<ScoreReportRow | null>> {
  const { data, error } = await db()
    .from("sportsboss_score_reports")
    .select("*")
    .eq("league_id", leagueId)
    .eq("report_number", reportNumber)
    .maybeSingle();
  if (error) return readFailed("score report read", error);
  return { ok: true, value: (data as ScoreReportRow | null) ?? null };
}

/** Recent score reports, newest first, optionally by status. */
export async function listScoreReports(
  leagueId: string,
  options: { status?: string | null; limit?: number } = {}
): Promise<Result<ScoreReportRow[]>> {
  let query = db()
    .from("sportsboss_score_reports")
    .select("*")
    .eq("league_id", leagueId);
  if (options.status) query = query.eq("status", options.status);
  const { data, error } = await query
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(options.limit ?? 20, 1), 50));
  if (error) return readFailed("score report list read", error);
  return { ok: true, value: (data ?? []) as ScoreReportRow[] };
}

/** Marks a pending score report approved or rejected and saves the reviewer. */
export async function reviewScoreReport(input: {
  id: string;
  status: "approved" | "rejected";
  reviewerDiscordId?: string | null;
  reviewerName?: string | null;
  reviewNote?: string | null;
  gameId?: string | null;
}): Promise<Result<ScoreReportRow>> {
  const { data, error } = await db()
    .from("sportsboss_score_reports")
    .update({
      status: input.status,
      reviewed_by_discord_id: input.reviewerDiscordId ?? null,
      reviewed_by_name: input.reviewerName ?? null,
      reviewed_at: new Date().toISOString(),
      review_note: input.reviewNote?.trim() || null,
      game_id: input.gameId ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id)
    .eq("status", "pending")
    .select("*")
    .maybeSingle();

  if (error) return readFailed("score report review write", error);
  if (!data) {
    return { ok: false, error: "That report was already reviewed by someone else." };
  }
  return { ok: true, value: data as ScoreReportRow };
}
