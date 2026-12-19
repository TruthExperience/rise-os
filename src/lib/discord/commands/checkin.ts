import { registerCommand } from "./registry";
import { buildCardUrl } from "../card-url";
import { createAdminClient } from "@/lib/supabase/server";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { resolveDriverRole } from "../driver-role";
import { divisionLabelsMatch } from "../division-label";
import { seasonYearFor } from "../season-year";
import {
  buildCheckinEmbed,
  buildCheckinComponents,
  isCheckinLocked,
  roundLabel,
  fetchTeamLabels,
  fetchLeagueTeamNames,
  fetchTeamEmojiMarks,
  fetchDriverNames,
  groupedDiscordIds,
  CHECKIN_STATUSES,
  type CheckinStatus,
} from "./checkin-embed";

// ── Race-time helpers (check-in auto-post) ───────────────────────────
// Divisions store a wall-clock default start time + IANA timezone
// (rise_os.league_divisions.default_race_time / race_timezone), e.g.
// 19:45 Europe/London. These convert between that and a UTC instant,
// DST-safe, so the same logic matches pitboss.dispatch_checkin_autopost().
const DEFAULT_RACE_TZ = "Europe/London";

function zoneOffsetMs(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** "2026-11-04" + "18:00" in an IANA zone -> UTC ISO string. */
function localToUtcIso(date: string, time: string, timeZone: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  const off1 = zoneOffsetMs(wall, timeZone);
  let utc = wall - off1;
  const off2 = zoneOffsetMs(utc, timeZone);
  if (off2 !== off1) utc = wall - off2; // crossed a DST change
  return new Date(utc).toISOString();
}

/** UTC ISO string -> "HH:MM" wall-clock time in an IANA zone. */
function localTimeOfDay(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get("hour")}:${get("minute")}`;
}

// Tables now confirmed against live schema:
//   rise_os.calendar_rounds    (was guessed as pitboss.race_rounds)
//   pitboss.round_checkins     (was guessed as pitboss.race_checkins)
//   pitboss.round_grid_entries (was guessed as pitboss.race_grids)
//   rise_os.league_divisions   (new — added for per-division check-in channels)
//   pitboss.round_checkin_posts (new — tracks the posted embed per round+division)
//
// round_checkins.status is now exactly confirmed / declined / reserve, and
// round_checkins has a division_id column (FK -> rise_os.league_divisions) so a
// response is scoped to D1 or D2. The old tentative / healer / damage values
// were mapped by migration 20261214_01_checkin_three_statuses.sql (tentative ->
// reserve, healer and damage -> declined).
//
// division_id now exists on calendar_rounds too, and D1/D2 rows reuse the
// same round_number (e.g. two separate "round 5" rows with different
// race_date/circuit). Any resolveRound() call that doesn't pass a
// divisionId is ambiguous once both divisions have rows for that round —
// every command below resolves a division first and threads it through.
//
// PATCH (2026-09-03): franchise_rosters (pitboss schema) and franchises
// (rise_os schema) live in different exposed PostgREST schemas.
// PostgREST's multi-schema (db-schemas) support builds relationship
// visibility per exposed schema rather than as one merged graph, so
// resource-embedding shorthand across schemas (`franchises(name)`) fails
// with "could not find a relationship in the schema cache" even though
// the FK (franchise_rosters_franchise_id_fkey -> rise_os.franchises.id)
// is completely valid at the Postgres level, and regardless of schema
// cache freshness. generate-grid now fetches franchise_rosters and
// franchises as two separate queries and joins them client-side. Do not
// reintroduce an embedded `franchises(...)` select on franchise_rosters.
//
// PATCH (2026-09-04): round_checkin_posts gained track_override /
// country_override / flag_override (all nullable text) so /checkin-create
// can post a check-in with a manually-typed track instead of only ever
// trusting calendar_rounds.circuit/country/flag_emoji. Used for late venue
// swaps or rounds where the calendar row hasn't been fixed yet. See
// buildCheckinEmbed in checkin-embed.ts for the override precedence.
//
// PATCH (2026-09-04 cont'd): round_checkin_posts also gained
// dm_reminder_sent_at / channel_reminder_sent_at, populated by the
// pg_cron-driven pitboss.dispatch_checkin_reminders() function (3hr DM
// ping / 1hr channel ping, delivered via
// src/app/api/pitboss/checkin/reminders/route.ts). checkin-create now
// resets both stamps to null whenever race_time actually changes on a
// re-run (e.g. a reschedule), so the automated reminders fire again
// against the new time instead of staying silently "already sent".
//
// PATCH (2026-09-04 cont'd 2): ctx.leagueId is optional (CommandContext),
// so every handler below resolves it into a narrowed `leagueId` local up
// front and bails with a friendly error if it's missing, instead of
// passing the optional value straight into functions that expect a
// required string. Same pattern used in cap.ts — see notes there for why
// the earlier non-null-assertion / optional-chaining attempts got reverted.
//
// PATCH (2026-09-04 cont'd 3): ctx.channelId is also optional on
// CommandContext (same refactor as leagueId above), so every call site
// that resolves a division by channel now narrows it into a local
// `channelId` up front and bails with a friendly error if it's missing,
// rather than passing the optional value straight into
// resolveDivisionByChannel (which requires a plain string). Fixes a
// build-time type error at the call sites in checkin, checkin-status,
// checkin-remind, and generate-grid.

const ADMIN_FLAGS = [
  "is_owner",
  "is_co_owner",
  "is_commissioner",
  "is_team_principal",
  "is_head_steward",
  "is_steward",
] as const;

const DISCORD_API_BASE = "https://discord.com/api/v10";

export async function getOrCreateDriver(
  discordId: string,
  resolvedUsername: string | undefined
) {
  const supabase = createAdminClient();
  let { data: driver } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", discordId)
    .maybeSingle();

  if (!driver) {
    const { data: created, error } = await supabase
      .schema("pitboss")
      .from("drivers")
      .insert({ discord_id: discordId, discord_username: resolvedUsername ?? discordId })
      .select("id")
      .single();
    if (error || !created) {
      return { error: error?.message ?? "unknown error creating driver" } as const;
    }
    driver = created;
  }
  return { driver } as const;
}

// What a driver or admin can type in `round` to mean the preseason test round.
const PRESEASON_INPUT = /^(pre|pre-?season|preseason testing|testing|test)$/i;

/**
 * Resolves a round from a free-text `round` option (matched against
 * round_number if numeric, `pre`/`preseason` for the preseason test round,
 * else name), or falls back to the next
 * upcoming round for the league/season if none was given.
 *
 * Pass `divisionId` whenever it's known — D1 and D2 rows share
 * round_number values (and can share names/dates ranges), so an
 * unscoped lookup can silently return the wrong division's round once
 * both divisions have calendars loaded. `divisionId` is optional only
 * to support leagues that haven't set up divisions at all.
 *
 * NOTE: calendar_rounds lives in the rise_os schema, not pitboss.
 */
export async function resolveRound(
  leagueId: string,
  roundInput: string | undefined,
  seasonInput: string | undefined,
  divisionId?: string
) {
  const supabase = createAdminClient();
  let query = supabase
    .schema("rise_os")
    .from("calendar_rounds")
    .select("id, season_number, round_number, name, race_date, circuit, country, flag_emoji, division_id")
    .eq("league_id", leagueId);

  if (divisionId) {
    // Rounds with no division_id belong to the whole league (e.g. VRC's
    // calendar, or a shared preseason test), so they match every division.
    // A division's own row is preferred when both exist for the same round
    // (see the ordering below).
    query = query
      .or(`division_id.eq.${divisionId},division_id.is.null`)
      .order("division_id", { ascending: true, nullsFirst: false });
  }

  if (seasonInput) {
    const seasonNum = Number(seasonInput);
    query = Number.isFinite(seasonNum)
      ? query.eq("season_number", seasonNum)
      : query; // ignore malformed season input rather than erroring silently
  }

  if (roundInput) {
    const trimmed = roundInput.trim();
    const asNumber = Number(trimmed);
    if (PRESEASON_INPUT.test(trimmed)) {
      // "pre" / "preseason" / "testing" -> the preseason test round (type
      // "testing", no round_number). Newest season first when no season given.
      query = query
        .eq("type", "testing")
        .order("season_number", { ascending: false })
        .order("race_date", { ascending: true, nullsFirst: false });
    } else {
      query = Number.isFinite(asNumber)
        ? query.eq("round_number", asNumber)
        : query.ilike("name", `%${trimmed}%`);
    }
    const { data, error } = await query.limit(1).maybeSingle();
    if (error) return { error: error.message } as const;
    if (!data) return { error: `No round matching "${roundInput}" found.` } as const;
    return { round: data } as const;
  }

  const { data, error } = await query
    .gte("race_date", new Date().toISOString())
    .order("race_date", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) return { error: error.message } as const;
  if (!data) return { error: "No upcoming round scheduled — specify one with `round`." } as const;
  return { round: data } as const;
}

/**
 * Resolves a division (D1/D2/etc.) for the league, case-insensitively,
 * from an explicit division code. Used by admin commands (checkin-create)
 * where the invoking channel isn't necessarily the division's own channel.
 * A league with no rows in league_divisions has no per-division
 * check-in channels set up yet — surfaced as an error rather than a
 * silent fallback.
 */
async function resolveDivision(leagueId: string, divisionInput: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select("id, division_code, discord_checkin_channel_id, default_race_time, race_timezone, default_ping_delivery")
    .eq("league_id", leagueId)
    .ilike("division_code", divisionInput)
    .maybeSingle();

  if (error) return { error: error.message } as const;
  if (!data) return { error: `No division "${divisionInput}" set up for this league.` } as const;
  if (!data.discord_checkin_channel_id) {
    return { error: `Division ${data.division_code} has no check-in channel configured.` } as const;
  }
  return { division: data } as const;
}

/**
 * Resolves a division by matching the invoking channel against
 * league_divisions.discord_checkin_channel_id. Used by the
 * driver/general-purpose commands (checkin, checkin-status,
 * checkin-remind, generate-grid), which don't take a division option —
 * running them in a division's check-in channel is what scopes them.
 * Returns an error if the channel isn't registered to any division,
 * rather than falling back to an ambiguous league-wide lookup.
 */
async function resolveDivisionByChannel(leagueId: string, channelId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select("id, division_code, discord_checkin_channel_id")
    .eq("league_id", leagueId)
    .eq("discord_checkin_channel_id", channelId)
    .maybeSingle();

  if (error) return { error: error.message } as const;
  if (!data) {
    return {
      error: "This command needs to be run in a division's check-in channel — couldn't match this channel to a division.",
    } as const;
  }
  return { division: data } as const;
}

/**
 * A driver may only respond for the division they belong to. The check-in
 * commands and buttons scope a division from the channel/message they came
 * from, not from the caller (see resolveDivisionByChannel), so without this a
 * driver sitting in another division's channel files a response against that
 * division. Membership is pitboss.division_members, whose only writer is
 * /division assign (one active division per driver per league).
 *
 * Reserves belong to a division too — pitboss.division_reserves, which allows
 * a driver to reserve for several divisions — and stand in for that division's
 * teams, so an active reserve row for the division being checked in for is
 * enough on its own. Their team label still comes from franchise_rosters, so
 * they appear under their team on the card like any other driver.
 *
 * Returns a message rather than a bare boolean so both the slash command and
 * the check-in buttons can hand the caller something actionable: which
 * division they are in, or that an admin still has to assign them at all.
 *
 * A league with a single division (W11 runs T1 only) has nothing to
 * disambiguate: its driver role is what puts a driver in that division, and it
 * is the role the check-in channel admits. Holding it is enough — see the last
 * fallback in the body.
 */
export async function checkDivisionMembership(
  driverId: string,
  leagueId: string,
  divisionId: string,
  divisionCode: string,
  caller?: { guildId?: string | null; discordUserId?: string }
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("division_members")
    .select("division_id")
    .eq("driver_id", driverId)
    .eq("league_id", leagueId)
    .eq("active", true)
    .order("assigned_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("[checkin] division membership lookup failed:", error);
    return { ok: false, message: `Something went wrong checking your division: ${error.message}` };
  }

  if (data?.division_id === divisionId) return { ok: true };

  // Reserves are checked separately: an active reserve row for this division
  // lets the driver check in here even when their main seat is elsewhere.
  const { data: reserve, error: reserveError } = await supabase
    .schema("pitboss")
    .from("division_reserves")
    .select("division_id")
    .eq("driver_id", driverId)
    .eq("league_id", leagueId)
    .eq("division_id", divisionId)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (reserveError) {
    console.error("[checkin] division reserve lookup failed:", reserveError);
    return { ok: false, message: `Something went wrong checking your division: ${reserveError.message}` };
  }

  if (reserve) return { ok: true };

  // Holding this division's own Discord role is membership. The role is what
  // admits a driver to the division's check-in channel (W11 F2: "Friday
  // Pitlane Driver"), so a driver who has it can check in even when their main
  // seat or reserve row is in another division, or they were never written to
  // division_members. Check Discord live first: a role granted since the last
  // /roles sync is not in driver_leagues.discord_roles yet.
  const { data: thisDivision } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select("division_code, series_label, discord_checkin_role_id")
    .eq("id", divisionId)
    .maybeSingle();
  const divisionRoleId = (thisDivision?.discord_checkin_role_id as string | null) ?? null;
  if (divisionRoleId) {
    const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
    if (token && caller?.guildId && caller?.discordUserId) {
      try {
        const res = await fetch(
          `https://discord.com/api/v10/guilds/${caller.guildId}/members/${caller.discordUserId}`,
          { headers: { Authorization: `Bot ${token}` } }
        );
        if (res.ok) {
          const member = (await res.json()) as { roles?: string[] };
          if ((member.roles ?? []).includes(divisionRoleId)) return { ok: true };
        }
      } catch (err) {
        console.error("[checkin] guild member division role lookup failed:", err);
      }
    }
    const { data: synced } = await supabase
      .schema("pitboss")
      .from("driver_leagues")
      .select("discord_roles")
      .eq("driver_id", driverId)
      .eq("league_id", leagueId)
      .maybeSingle();
    const syncedRoles = (synced?.discord_roles ?? []) as { id?: string }[] | null;
    if (Array.isArray(syncedRoles) && syncedRoles.some((r) => r?.id === divisionRoleId)) {
      return { ok: true };
    }
  }

  if (data?.division_id) {
    const { data: other } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("division_code")
      .eq("id", data.division_id)
      .maybeSingle();
    const otherCode = other?.division_code ?? "another division";
    return {
      ok: false,
      message: `You're in Division **${otherCode}** — check in there, not in Division **${divisionCode}**.`,
    };
  }

  // Not a main driver anywhere: point a reserve of another division at the
  // channel they can actually use (a driver can reserve for more than one).
  const { data: otherReserve } = await supabase
    .schema("pitboss")
    .from("division_reserves")
    .select("division_id")
    .eq("driver_id", driverId)
    .eq("league_id", leagueId)
    .eq("active", true)
    .order("assigned_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (otherReserve?.division_id) {
    const { data: other } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("division_code")
      .eq("id", otherReserve.division_id)
      .maybeSingle();
    return {
      ok: false,
      message: `You're a reserve for Division **${other?.division_code ?? "another division"}**, not Division **${divisionCode}** — check in there.`,
    };
  }

  // Rostered, but never given a division. /division assign is the only writer of
  // division_members, so a league whose teams were set up without it refused
  // every driver but the assigned one: W11 has 33 active roster rows and a single
  // membership row, so 32 drivers could not check in at all. An active roster
  // row is proof they race in this league, so allow it when their team carries
  // no division label (the common case) or carries this division's own; a team
  // labelled for another division still falls through to the message below.
  //
  // Teams name their division by car group (W11: "F1_26"), while a division
  // is named by tier code ("T1") plus series label ("F1"). Compare through
  // the same label parser the check-in card uses so those two vocabularies
  // match; a plain string compare never matched and refused new signings.
  const { data: roster } = await supabase
    .schema("pitboss")
    .from("franchise_rosters")
    .select("franchise_id")
    .eq("driver_id", driverId)
    .eq("league_id", leagueId)
    .is("released_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (roster?.franchise_id) {
    const { data: franchise } = await supabase
      .schema("rise_os")
      .from("franchises")
      .select("division")
      .eq("id", roster.franchise_id)
      .maybeSingle();
    const teamDivision = (franchise?.division ?? "").trim();
    if (!teamDivision) return { ok: true };
    const seasonYear = await seasonYearFor(leagueId);
    const divisionLabels = [
      divisionCode,
      (thisDivision?.division_code as string | null) ?? null,
      (thisDivision?.series_label as string | null) ?? null,
    ];
    if (
      divisionLabels.some(
        (label) => !!label && divisionLabelsMatch(teamDivision, label, seasonYear)
      )
    ) {
      return { ok: true };
    }
  }

  // A league with one division has no second seat to confuse a driver with: the
  // league's driver role (W11: "Saturday pitlane drivers") *is* that division's
  // membership, and it is the role the check-in channel admits. Demanding
  // /division assign on top of it locked out drivers who race every week but
  // never got a division_members row. Check the role live, because a driver
  // who was only just given it has not been through /roles sync yet, then fall
  // back to the synced flag when the API call is not available.
  const { data: leagueDivisions } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select("id")
    .eq("league_id", leagueId);

  if (leagueDivisions?.length === 1 && leagueDivisions[0].id === divisionId) {
    const { roleId: driverRoleId } = await resolveDriverRole(leagueId);
    const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
    if (driverRoleId && token && caller?.guildId && caller?.discordUserId) {
      try {
        const res = await fetch(
          `https://discord.com/api/v10/guilds/${caller.guildId}/members/${caller.discordUserId}`,
          { headers: { Authorization: `Bot ${token}` } }
        );
        if (res.ok) {
          const member = (await res.json()) as { roles?: string[] };
          if ((member.roles ?? []).includes(driverRoleId)) return { ok: true };
        }
      } catch (err) {
        console.error("[checkin] guild member role lookup failed:", err);
      }
    }

    const { data: leagueDriver } = await supabase
      .schema("pitboss")
      .from("driver_leagues")
      .select("is_driver")
      .eq("driver_id", driverId)
      .eq("league_id", leagueId)
      .maybeSingle();
    if (leagueDriver?.is_driver) return { ok: true };
  }

  return {
    ok: false,
    message: `You're not assigned to Division **${divisionCode}** yet, so you can't check in for it. An admin needs to run \`/division assign\` first.`,
  };
}

/**
 * Pulls every response for a round+division, grouped by status, as
 * discord_id arrays — the shape buildCheckinEmbed expects.
 */
async function fetchGroupedCheckins(roundId: string, divisionId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("round_checkins")
    .select("status, drivers(discord_id)")
    .eq("round_id", roundId)
    .eq("division_id", divisionId);

  if (error) return { error: error.message } as const;

  const grouped: Partial<Record<CheckinStatus, string[]>> = {};
  for (const row of data ?? []) {
    const discordId = (row as any).drivers?.discord_id;
    const status = row.status as CheckinStatus;
    if (!discordId || !CHECKIN_STATUSES.includes(status)) continue;
    grouped[status] = grouped[status] ?? [];
    grouped[status]!.push(discordId);
  }
  return { grouped } as const;
}

registerCommand("checkin", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be used in a division's check-in channel.", ephemeral: true };
  }

  const status = ctx.options.status as CheckinStatus;
  if (!status) {
    return { content: "status is required.", ephemeral: true };
  }
  // The choices are confirmed / declined / reserve. Discord can cache an older
  // choice list after a deploy, so old values are refused here instead of
  // reaching the narrowed DB check constraint.
  if (!CHECKIN_STATUSES.includes(status)) {
    return {
      content: "status must be `confirmed`, `declined` or `reserve`.",
      ephemeral: true,
    };
  }

  const divisionResult = await resolveDivisionByChannel(leagueId, channelId);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Something went wrong resolving the division.", ephemeral: true };
  }
  const division = divisionResult.division;

  const roundResult = await resolveRound(
    leagueId,
    ctx.options.round as string | undefined,
    ctx.options.season as string | undefined,
    division.id
  );
  if ("error" in roundResult) {
    return { content: roundResult.error ?? "Something went wrong resolving the round.", ephemeral: true };
  }
  const round = roundResult.round;

  const driverResult = await getOrCreateDriver(ctx.discordUserId, ctx.resolvedUsers[ctx.discordUserId]?.username);
  if ("error" in driverResult) {
    return { content: `Couldn't resolve your driver record: ${driverResult.error}`, ephemeral: true };
  }

  // The channel scoped the division, not the caller: refuse a response for a
  // division this driver isn't assigned to.
  const memberCheck = await checkDivisionMembership(
    driverResult.driver.id,
    leagueId,
    division.id,
    division.division_code,
    { guildId: ctx.guildId, discordUserId: ctx.discordUserId }
  );
  if (!memberCheck.ok) {
    return { content: memberCheck.message, ephemeral: true };
  }

  const supabase = createAdminClient();

  // Lockout: no responses from 15 minutes before the race.
  const { data: lockPost } = await supabase
    .schema("pitboss")
    .from("round_checkin_posts")
    .select("race_time")
    .eq("round_id", round.id)
    .eq("division_id", division.id)
    .maybeSingle();
  if (isCheckinLocked(lockPost?.race_time)) {
    return {
      content: "🔒 Check-in is locked — it closes 15 minutes before the race. Ask a steward if you need a change.",
      ephemeral: true,
    };
  }

  const { error: upsertError } = await supabase
    .schema("pitboss")
    .from("round_checkins")
    .upsert(
      {
        round_id: round.id,
        division_id: division.id,
        driver_id: driverResult.driver.id,
        league_id: leagueId,
        status,
        checked_in_at: new Date().toISOString(),
      },
      { onConflict: "round_id,driver_id" }
    );

  if (upsertError) {
    console.error("[checkin] upsert failed:", upsertError);
    return { content: `Something went wrong saving your check-in: ${upsertError.message}`, ephemeral: true };
  }

  return { content: `Checked in as **${status}** for ${roundLabel(round)}.`, ephemeral: true };
});

registerCommand("checkin-status", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be used in a division's check-in channel.", ephemeral: true };
  }

  const membership = await getLeagueMembership(ctx.discordUserId, leagueId);
  if (!hasAnyFlag(membership, [...ADMIN_FLAGS])) {
    return { content: "You don't have permission to view check-in status.", ephemeral: true };
  }

  const divisionResult = await resolveDivisionByChannel(leagueId, channelId);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Something went wrong resolving the division.", ephemeral: true };
  }
  const division = divisionResult.division;

  const roundResult = await resolveRound(
    leagueId,
    ctx.options.round as string | undefined,
    ctx.options.season as string | undefined,
    division.id
  );
  if ("error" in roundResult) {
    return { content: roundResult.error ?? "Something went wrong resolving the round.", ephemeral: true };
  }
  const round = roundResult.round;

  const supabase = createAdminClient();
  const { data: checkins, error } = await supabase
    .schema("pitboss")
    .from("round_checkins")
    .select("status, driver_id, drivers(discord_id)")
    .eq("round_id", round.id)
    .eq("division_id", division.id);

  if (error) {
    console.error("[checkin-status] lookup failed:", error);
    return { content: `Something went wrong pulling check-ins: ${error.message}`, ephemeral: true };
  }

  const byStatus: Record<CheckinStatus, string[]> = {
    confirmed: [],
    declined: [],
    reserve: [],
  };
  for (const row of checkins ?? []) {
    const discordId = (row as any).drivers?.discord_id;
    if (discordId && row.status in byStatus) {
      byStatus[row.status as CheckinStatus].push(`<@${discordId}>`);
    }
  }

  const lines = [
    `**Check-in status — ${roundLabel(round)} — Division ${division.division_code}**`,
    `Confirmed (${byStatus.confirmed.length}): ${byStatus.confirmed.join(", ") || "none"}`,
    `Declined (${byStatus.declined.length}): ${byStatus.declined.join(", ") || "none"}`,
    `Reserve (${byStatus.reserve.length}): ${byStatus.reserve.join(", ") || "none"}`,
  ];

  return { content: lines.join("\n"), ephemeral: true };
});

registerCommand("checkin-remind", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be used in a division's check-in channel.", ephemeral: true };
  }

  const membership = await getLeagueMembership(ctx.discordUserId, leagueId);
  if (!hasAnyFlag(membership, [...ADMIN_FLAGS])) {
    return { content: "You don't have permission to send check-in reminders.", ephemeral: true };
  }

  const divisionResult = await resolveDivisionByChannel(leagueId, channelId);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Something went wrong resolving the division.", ephemeral: true };
  }
  const division = divisionResult.division;

  return {
    defer: true,
    ephemeral: false,
    background: async () => {
      const roundResult = await resolveRound(
        leagueId,
        ctx.options.round as string | undefined,
        ctx.options.season as string | undefined,
        division.id
      );
      if ("error" in roundResult) {
        return { content: roundResult.error ?? "Something went wrong resolving the round." };
      }
      const round = roundResult.round;
      const supabase = createAdminClient();

      // franchise_rosters.season is TEXT, calendar_rounds.season_number is an
      // integer — cast for the comparison.
      //
      // Reserves of this division are part of its check-in roster too: the
      // automated reminders (pitboss._checkin_roster_ids) already count them,
      // so the manual reminder does the same in every league, not just where
      // a reserve happens to also hold a franchise roster seat.
      const [
        { data: rostered, error: rosterErr },
        { data: reserves, error: reserveErr },
      ] = await Promise.all([
        supabase
          .schema("pitboss")
          .from("franchise_rosters")
          .select("driver_id, drivers(discord_id)")
          .eq("league_id", leagueId)
          .eq("season", String(round.season_number))
          .is("released_at", null),
        supabase
          .schema("pitboss")
          .from("division_reserves")
          .select("driver_id, drivers(discord_id)")
          .eq("division_id", division.id)
          .eq("league_id", leagueId)
          .eq("active", true),
      ]);

      if (rosterErr) {
        console.error("[checkin-remind] roster lookup failed:", rosterErr);
        return { content: `Something went wrong pulling the roster: ${rosterErr.message}` };
      }

      if (reserveErr) {
        console.error("[checkin-remind] reserve lookup failed:", reserveErr);
        return { content: `Something went wrong pulling the reserves: ${reserveErr.message}` };
      }

      const { data: checkins, error: checkinErr } = await supabase
        .schema("pitboss")
        .from("round_checkins")
        .select("driver_id")
        .eq("round_id", round.id)
        .eq("division_id", division.id);

      if (checkinErr) {
        console.error("[checkin-remind] check-in lookup failed:", checkinErr);
        return { content: `Something went wrong pulling check-ins: ${checkinErr.message}` };
      }

      const checkedIn = new Set((checkins ?? []).map((c) => c.driver_id));

      // One entry per driver, whether the seat is a main one or a reserve one,
      // so a driver who is both is only reminded once.
      const roster = new Map<string, string | null>();
      for (const row of [...(rostered ?? []), ...(reserves ?? [])] as any[]) {
        roster.set(row.driver_id, row.drivers?.discord_id ?? roster.get(row.driver_id) ?? null);
      }

      const missing: string[] = [];
      for (const [driverId, discordId] of roster) {
        if (discordId && !checkedIn.has(driverId)) missing.push(discordId);
      }

      if (missing.length === 0) {
        return { content: "Everyone's already checked in — nothing to remind." };
      }

      const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
      if (!token) {
        return { content: "PITBOSS_DISCORD_BOT_TOKEN not set — can't post the reminder." };
      }

      const mentions = missing.map((id: string) => `<@${id}>`).join(" ");
      const res = await fetch(`${DISCORD_API_BASE}/channels/${channelId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bot ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: `${mentions} — please \`/checkin\` for ${roundLabel(round)}.` }),
      });

      if (!res.ok) {
        console.error("[checkin-remind] channel post failed:", res.status, await res.text());
        return { content: `Reminder failed to post (${res.status}).` };
      }

      return { content: `Reminded ${missing.length} driver(s) who hadn't checked in for ${roundLabel(round)}.` };
    },
  };
});

/**
 * Admin command: posts the rich check-in embed (track/weather/ping
 * delivery/countdown + 5 status buttons) to a division's dedicated
 * check-in channel. One post per round+division — re-running this
 * for the same round/division EDITS the existing check-in in place: the
 * stored row is updated and the already-posted Discord message is
 * patched (same message, same buttons, drivers' responses kept), so
 * there is nothing to delete and redo. Only the options you pass change;
 * everything else keeps its current value. Pass "-" for weather / track /
 * country / flag to clear one. If the old message is gone (deleted by
 * hand) or the division's check-in channel changed, a fresh message is
 * posted instead.
 *
 * Options: round (optional, defaults to next upcoming), season
 * (optional), division (required: e.g. "D1"), weather (optional free
 * text), ping_delivery (optional free text, defaults to "Channel
 * only"), race_time (optional ISO 8601 datetime — if omitted, falls
 * back to the round's race_date at 15:00 UTC so the countdown still
 * has something to render against).
 *
 * track / country / flag (all optional free text) — manual override
 * for the track line, for when calendar_rounds.circuit/country/
 * flag_emoji is missing or wrong for this round (e.g. a late venue
 * swap that hasn't been fixed on the calendar yet). When set, these
 * win over the round's own circuit/country/flag_emoji in the posted
 * embed — see buildCheckinEmbed's override precedence. `flag` should
 * be a flag emoji (e.g. 🇯🇵) if you want the flag CDN image to still
 * render; a plain country name there will just skip the image.
 *
 * Division is resolved from the `division` option, not the invoking
 * channel — this command is typically run from an admin/mod channel,
 * not the division's own check-in channel, so it uses resolveDivision
 * (explicit code) rather than resolveDivisionByChannel.
 *
 * If race_time actually changes on a re-run (a reschedule), the
 * automated dm_reminder_sent_at / channel_reminder_sent_at stamps are
 * reset to null so pitboss.dispatch_checkin_reminders() fires the 3hr
 * DM / 1hr channel reminders again against the new time instead of
 * treating them as already sent.
 */
registerCommand("checkin-create", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const membership = await getLeagueMembership(ctx.discordUserId, leagueId);
  if (!hasAnyFlag(membership, [...ADMIN_FLAGS])) {
    return { content: "You don't have permission to create a check-in.", ephemeral: true };
  }

  const divisionInput = ctx.options.division as string | undefined;
  if (!divisionInput) {
    return { content: "division is required (e.g. \"D1\").", ephemeral: true };
  }

  const divisionResult = await resolveDivision(leagueId, divisionInput);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Something went wrong resolving the division.", ephemeral: true };
  }
  const division = divisionResult.division;

  const roundResult = await resolveRound(
    leagueId,
    ctx.options.round as string | undefined,
    ctx.options.season as string | undefined,
    division.id
  );
  if ("error" in roundResult) {
    return { content: roundResult.error ?? "Something went wrong resolving the round.", ephemeral: true };
  }
  const round = roundResult.round;

  const supabase = createAdminClient();

  // Always read the existing row first: unpassed options keep their stored
  // value (edit-in-place), and we need the stored Discord message to patch.
  const { data: existingPost } = await supabase
    .schema("pitboss")
    .from("round_checkin_posts")
    .select(
      "race_time, weather_text, ping_delivery, lineup_text, track_override, country_override, flag_override, discord_channel_id, discord_message_id"
    )
    .eq("round_id", round.id)
    .eq("division_id", division.id)
    .maybeSingle();

  // option not passed -> keep what is stored; "-" -> clear; otherwise set.
  const pick = (input: unknown, stored: string | null | undefined): string | null => {
    if (input === undefined || input === null) return stored ?? null;
    const v = String(input).trim();
    if (v === "-") return null;
    return v === "" ? stored ?? null : v;
  };

  const weatherText = pick(ctx.options.weather, existingPost?.weather_text);
  const pingDelivery =
    pick(ctx.options.ping_delivery, existingPost?.ping_delivery) ??
    division.default_ping_delivery ??
    "Channel only";
  // LINEUP cell on the card header: "Open social race", "Closed grid", …
  // Null falls back to the division name when the card renders.
  const lineupText = pick(ctx.options.lineup, existingPost?.lineup_text);
  const trackOverride = pick(ctx.options.track, existingPost?.track_override);
  const countryOverride = pick(ctx.options.country, existingPost?.country_override);
  const flagOverride = pick(ctx.options.flag, existingPost?.flag_override);

  // race_time: passed value wins, then the stored one (so an edit that
  // doesn't mention the time never resets it), then the calendar's
  // race_date at 15:00 UTC for a brand-new check-in.
  // Fallback order: passed -> stored -> the division's remembered default
  // start time on the round's date -> 15:00 UTC (legacy last resort).
  const raceTimezone = division.race_timezone ?? DEFAULT_RACE_TZ;
  const raceTime =
    (ctx.options.race_time as string | undefined) ??
    existingPost?.race_time ??
    (round.race_date && division.default_race_time
      ? localToUtcIso(round.race_date, String(division.default_race_time).slice(0, 5), raceTimezone)
      : null) ??
    (round.race_date ? `${round.race_date}T15:00:00Z` : null);

  // race_time changed (a reschedule) -> re-arm every automated milestone
  // against the new time. Left untouched on any other edit (e.g. just
  // weather) so nothing is sent twice for the same race time.
  const raceTimeChanged =
    existingPost != null &&
    (existingPost.race_time ? new Date(existingPost.race_time).getTime() : null) !==
      (raceTime ? new Date(raceTime).getTime() : null);

  const upsertPayload: Record<string, unknown> = {
    round_id: round.id,
    division_id: division.id,
    discord_channel_id: division.discord_checkin_channel_id,
    weather_text: weatherText,
    ping_delivery: pingDelivery,
    lineup_text: lineupText,
    race_time: raceTime,
    track_override: trackOverride,
    country_override: countryOverride,
    flag_override: flagOverride,
    updated_at: new Date().toISOString(),
  };
  if (raceTimeChanged) {
    // Every milestone re-arms against the new time (3h, 1h, 30m, lockout,
    // T-5m flag, lights out).
    upsertPayload.dm_reminder_sent_at = null;
    upsertPayload.channel_reminder_sent_at = null;
    upsertPayload.reminder_30m_sent_at = null;
    upsertPayload.lockout_sent_at = null;
    upsertPayload.race_flag_sent_at = null;
    upsertPayload.lights_out_sent_at = null;
  }

  const { data: post, error: postError } = await supabase
    .schema("pitboss")
    .from("round_checkin_posts")
    .upsert(upsertPayload, { onConflict: "round_id,division_id" })
    .select("id, weather_text, ping_delivery, race_time, track_override, country_override, flag_override")
    .single();

  if (postError || !post) {
    console.error("[checkin-create] post upsert failed:", postError);
    return { content: `Something went wrong saving the check-in post: ${postError?.message ?? "unknown error"}`, ephemeral: true };
  }

  // First check-in for a division that has no default start time yet:
  // remember this one's wall-clock time so later check-ins (and the
  // auto-post job) reuse it. A one-off time on a later round never
  // overwrites an existing default.
  if (ctx.options.race_time && !division.default_race_time && raceTime) {
    const { error: defaultTimeError } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .update({ default_race_time: localTimeOfDay(raceTime, raceTimezone) })
      .eq("id", division.id);
    if (defaultTimeError) {
      console.error("[checkin-create] failed to remember default race time:", defaultTimeError);
    }
  }

  const groupedResult = await fetchGroupedCheckins(round.id, division.id);
  if ("error" in groupedResult) {
    return { content: `Something went wrong pulling existing check-ins: ${groupedResult.error}`, ephemeral: true };
  }

  const checkedInIds = groupedDiscordIds(groupedResult.grouped);
  const [teams, allTeams, teamEmoji, driverNames] = await Promise.all([
    fetchTeamLabels(leagueId, checkedInIds),
    fetchLeagueTeamNames(leagueId, division.division_code, round.season_number),
    fetchTeamEmojiMarks(leagueId, division.division_code, round.season_number),
    fetchDriverNames(checkedInIds),
  ]);

  const embed = buildCheckinEmbed({
    round,
    divisionCode: division.division_code,
    post,
    grouped: groupedResult.grouped,
    teams,
    allTeams,
    teamEmoji,
    driverNames,
    // A fresh cache-buster per render, so a click that changes the list also
    // changes the image URL and Discord fetches the new board.
    cardUrl: buildCardUrl(
      {
        kind: "checkin",
        league_id: leagueId,
        season: String(round.season_number ?? ""),
        round: round.id,
        division: division.division_code,
      },
      Date.now()
    ),
  });
  const components = buildCheckinComponents(post.id, post.race_time);

  const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
  if (!token) {
    return { content: "PITBOSS_DISCORD_BOT_TOKEN not set — can't post the check-in.", ephemeral: true };
  }

  const headers = {
    Authorization: `Bot ${token}`,
    "Content-Type": "application/json",
  };

  // ── Edit in place ──────────────────────────────────────────────
  // Same channel as before and we know the message -> PATCH it. Anything
  // that fails (message deleted, no access) falls through to a new post.
  if (
    existingPost?.discord_message_id &&
    existingPost.discord_channel_id === division.discord_checkin_channel_id
  ) {
    const patchRes = await fetch(
      `${DISCORD_API_BASE}/channels/${existingPost.discord_channel_id}/messages/${existingPost.discord_message_id}`,
      {
        method: "PATCH",
        headers,
        // content: "" clears text left by an older build (it unfurled into
        // link previews under the card).
        body: JSON.stringify({ content: "", embeds: [embed], components }),
      }
    );

    if (patchRes.ok) {
      return {
        content: `Check-in updated in place for ${roundLabel(round)} — Division ${division.division_code}.`,
        ephemeral: true,
      };
    }
    console.error("[checkin-create] in-place edit failed, reposting:", patchRes.status, await patchRes.text());
  }

  // ── New post ───────────────────────────────────────────────────
  const res = await fetch(`${DISCORD_API_BASE}/channels/${division.discord_checkin_channel_id}/messages`, {
    method: "POST",
    headers,
    // content: "" clears text left by an older build (it unfurled into
        // link previews under the card).
        body: JSON.stringify({ content: "", embeds: [embed], components }),
  });

  if (!res.ok) {
    console.error("[checkin-create] channel post failed:", res.status, await res.text());
    return { content: `Check-in post failed to send (${res.status}).`, ephemeral: true };
  }

  const posted = await res.json();
  const { error: msgIdError } = await supabase
    .schema("pitboss")
    .from("round_checkin_posts")
    .update({ discord_message_id: posted.id })
    .eq("id", post.id);

  if (msgIdError) {
    console.error("[checkin-create] failed to save discord_message_id:", msgIdError);
    // Not fatal to the user — the message posted fine, buttons still work
    // (they carry the post id, not the message id). Logged for follow-up.
  }

  return {
    content: `Check-in posted for ${roundLabel(round)} — Division ${division.division_code}.`,
    ephemeral: true,
  };
});

registerCommand("generate-grid", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be used in a division's check-in channel.", ephemeral: true };
  }

  const membership = await getLeagueMembership(ctx.discordUserId, leagueId);
  if (!hasAnyFlag(membership, [...ADMIN_FLAGS])) {
    return { content: "You don't have permission to generate the grid.", ephemeral: true };
  }

  const divisionResult = await resolveDivisionByChannel(leagueId, channelId);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Something went wrong resolving the division.", ephemeral: true };
  }
  const division = divisionResult.division;

  const regenerate = Boolean(ctx.options.regenerate);

  const roundResult = await resolveRound(
    leagueId,
    ctx.options.round as string | undefined,
    ctx.options.season as string | undefined,
    division.id
  );
  if ("error" in roundResult) {
    return { content: roundResult.error ?? "Something went wrong resolving the round.", ephemeral: true };
  }
  const round = roundResult.round;
  const supabase = createAdminClient();

  if (!regenerate) {
    const { data: existing } = await supabase
      .schema("pitboss")
      .from("round_grid_entries")
      .select("id")
      .eq("round_id", round.id)
      .limit(1);
    if (existing && existing.length > 0) {
      return {
        content: "A grid already exists for this round. Re-run with `regenerate: true` to rebuild it.",
        ephemeral: true,
      };
    }
  }

  const { data: confirmed, error: confirmedErr } = await supabase
    .schema("pitboss")
    .from("round_checkins")
    .select("driver_id, drivers(discord_id)")
    .eq("round_id", round.id)
    .eq("division_id", division.id)
    .eq("status", "confirmed");

  if (confirmedErr) {
    console.error("[generate-grid] confirmed check-ins lookup failed:", confirmedErr);
    return { content: `Something went wrong pulling confirmed check-ins: ${confirmedErr.message}`, ephemeral: true };
  }
  if (!confirmed || confirmed.length === 0) {
    return { content: "No confirmed check-ins for this round yet.", ephemeral: true };
  }

  const driverIds = confirmed.map((c) => c.driver_id);
  const { data: rosters, error: rosterErr } = await supabase
    .schema("pitboss")
    .from("franchise_rosters")
    .select("driver_id, franchise_id, tier")
    .eq("league_id", leagueId)
    .eq("season", String(round.season_number))
    .is("released_at", null)
    .in("driver_id", driverIds);

  if (rosterErr) {
    console.error("[generate-grid] roster lookup failed:", rosterErr);
    return { content: `Something went wrong pulling rosters: ${rosterErr.message}`, ephemeral: true };
  }

  // franchise_rosters (pitboss) and franchises (rise_os) live in
  // different exposed PostgREST schemas — cross-schema embeds
  // (`franchises(name)`) aren't resolvable via the schema cache even
  // though the FK is valid, so franchise names are fetched separately
  // and joined in-memory below. See PATCH note at top of file.
  const franchiseIds = [...new Set((rosters ?? []).map((r) => r.franchise_id))];
  const { data: franchises, error: franchiseErr } = await supabase
    .schema("rise_os")
    .from("franchises")
    .select("id, name")
    .in("id", franchiseIds);

  if (franchiseErr) {
    console.error("[generate-grid] franchise lookup failed:", franchiseErr);
    return { content: `Something went wrong pulling franchise names: ${franchiseErr.message}`, ephemeral: true };
  }
  const franchiseNameById = new Map((franchises ?? []).map((f) => [f.id, f.name]));

  if (regenerate) {
    await supabase.schema("pitboss").from("round_grid_entries").delete().eq("round_id", round.id);
  }

  // franchise_id is NOT NULL on round_grid_entries — any confirmed driver
  // without an active roster row is silently dropped here rather than
  // inserted with a null franchise_id. Surface that gap to the caller.
  const rows = (rosters ?? []).map((r) => ({
    round_id: round.id,
    league_id: leagueId,
    driver_id: r.driver_id,
    franchise_id: r.franchise_id,
    tier: r.tier,
    generated_by: ctx.discordUserId,
  }));

  const { error: insertErr } = await supabase.schema("pitboss").from("round_grid_entries").insert(rows);
  if (insertErr) {
    console.error("[generate-grid] grid insert failed:", insertErr);
    return { content: `Something went wrong saving the grid: ${insertErr.message}`, ephemeral: true };
  }

  const skipped = confirmed.length - rows.length;
  const lines = [`**Grid — ${roundLabel(round)} — Division ${division.division_code}** (${rows.length} drivers)`];
  for (const r of rosters ?? []) {
    const discordId = (confirmed.find((c) => c.driver_id === r.driver_id) as any)?.drivers?.discord_id;
    const franchiseName = franchiseNameById.get(r.franchise_id) ?? "Unknown";
    lines.push(`${franchiseName}: ${discordId ? `<@${discordId}>` : r.driver_id}`);
  }
  if (skipped > 0) {
    lines.push(`_${skipped} confirmed driver(s) skipped — no active roster entry for season ${round.season_number}._`);
  }

  return { content: lines.join("\n"), ephemeral: false };
});

// Side-effect import: registers the roster_* commands.
import "./roster";
// Side-effect import: registers the kb_* commands.
import "./kb";
// Side-effect import: registers the steward_* commands.
import "./steward";
// Side-effect import: registers the appeal_* commands.
import "./appeal";
// Side-effect import: registers the kick/ban/lockdown/endlockdown commands.
import "./moderation";
// Side-effect import: registers the sign-driver/release-driver commands.
import "./driver";
