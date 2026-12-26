import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { isSimRacing } from "@/lib/games/titles";
import { getDynasty } from "@/lib/dynasty/store";
import { readBubbleTeams } from "@/lib/dynasty/types";

// Keeps the leaderboard readable inside a single Discord embed field
// (Discord field values cap at 1024 chars) — /standings limit can ask
// for more, up to 25, but this is the default when omitted.
const DEFAULT_ROWS = 15;
const MAX_ROWS = 25;

/**
 * PATCH (2026-09-14): standings is now computed live from pitboss.results
 * instead of reading pitboss.driver_standings. That rollup table has 0
 * rows platform-wide — nothing (no trigger, no job) ever wrote to it, so
 * /standings was silently empty for every league regardless of how many
 * results had been recorded. Computing live from results avoids needing
 * a separate rollup/aggregation pipeline; if per-season result volume
 * grows large enough that this gets slow, revisit with a maintained
 * rollup table + trigger instead.
 *
 * PATCH (season admin): pitboss.standings_adjustments rows (written by
 * /set-standings) are added on top of the live results totals, so an
 * owner can set a driver's total directly without editing results. A
 * driver with only an adjustment and no results still appears.
 */

/**
 * Resolves the season to show when the caller doesn't pass one —
 * defaults to the highest season that has any results recorded for this
 * league, so a freshly-created season with no results yet doesn't
 * silently render as an empty leaderboard by default.
 */
async function resolveDefaultSeason(leagueId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("results")
    .select("season")
    .eq("league_id", leagueId)
    .order("season", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return { error: error.message } as const;
  if (!data) return { error: "No results recorded yet for this league." } as const;
  return { season: data.season as string } as const;
}

interface StandingsRow {
  position: number;
  name: string;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  dnfs: number;
}

/**
 * Fixed-width monospace table rendered inside a code block — same
 * approach Discord bots commonly use for tabular data since embeds
 * don't support real tables. Name is truncated to keep every row (and
 * the whole block, at MAX_ROWS) comfortably under the 1024-char field
 * limit.
 */
function formatStandingsTable(rows: StandingsRow[]): string {
  const header = `#  Driver              Pts  Wins  Pod  Pole  DNF`;
  const lines = rows.map((r) => {
    const pos = `${r.position}`.padStart(2, " ");
    const name =
      r.name.length > 16 ? r.name.slice(0, 15) + "…" : r.name.padEnd(16, " ");
    const pts = `${r.points}`.padStart(4, " ");
    const wins = `${r.wins}`.padStart(4, " ");
    const pod = `${r.podiums}`.padStart(4, " ");
    const pole = `${r.poles}`.padStart(4, " ");
    const dnf = `${r.dnfs}`.padStart(4, " ");
    return `${pos} ${name} ${pts} ${wins} ${pod} ${pole} ${dnf}`;
  });
  return ["```", header, ...lines, "```"].join("\n");
}

interface TeamStandingRow {
  name: string;
  abbreviation: string | null;
  wins: number | null;
  losses: number | null;
  championships: number | null;
}

/**
 * Team-sport standings (Rise Dynasty bot): every franchise in the league, best
 * record first, with the data shown on the app's Franchise page.
 */
async function teamStandings(
  supabase: ReturnType<typeof createAdminClient>,
  leagueId: string,
  leagueName: string,
  limit: number
) {
  const { data, error } = await supabase
    .schema("rise_os")
    .from("franchises")
    .select("name, abbreviation, wins, losses, championships")
    .eq("league_id", leagueId);

  if (error) {
    console.error("[standings] team lookup failed:", error.message);
    return {
      content: `Something went wrong pulling standings: ${error.message}`,
      ephemeral: true,
    };
  }

  const rows = ((data ?? []) as TeamStandingRow[]).slice().sort((a, b) => {
    const winDiff = (b.wins ?? 0) - (a.wins ?? 0);
    if (winDiff !== 0) return winDiff;
    const lossDiff = (a.losses ?? 0) - (b.losses ?? 0);
    if (lossDiff !== 0) return lossDiff;
    return a.name.localeCompare(b.name);
  });

  if (rows.length === 0) {
    return { content: "No franchises in this league yet.", ephemeral: true };
  }

  const lines = rows.slice(0, limit).map((row, index) => {
    const abbr = row.abbreviation ? ` (${row.abbreviation})` : "";
    const titles =
      row.championships && row.championships > 0 ? ` · ${row.championships} 🏆` : "";
    return `**${index + 1}.** ${row.name}${abbr} — ${row.wins ?? 0}–${row.losses ?? 0}${titles}`;
  });

  // Bubble teams are set with /dynasty bubble; show them under the table.
  const dynastyResult = await getDynasty(leagueId);
  const bubble =
    dynastyResult.ok && dynastyResult.value
      ? readBubbleTeams(dynastyResult.value.settings)
      : [];
  const bubbleLine = bubble.length > 0 ? `\n\n🫧 **On the bubble** — ${bubble.join(", ")}` : "";

  const embed = {
    title: `🏆 ${leagueName} — Team Standings`,
    description: `${lines.join("\n")}${bubbleLine}`,
    color: 0xe10600,
    footer: {
      text: `Showing top ${lines.length}${rows.length > limit ? ` of ${rows.length}` : ""} teams — W–L`,
    },
  };

  return { embeds: [embed], ephemeral: false };
}

registerCommand("standings", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();

  const limitInput = ctx.options.limit as number | undefined;
  const limit =
    limitInput && limitInput > 0 ? Math.min(Math.floor(limitInput), MAX_ROWS) : DEFAULT_ROWS;

  // Team-sport leagues (Rise Dynasty bot): the standings are the league's
  // franchises with their records. Racing leagues fall through to the driver
  // standings below.
  const { data: riseLeague, error: riseLeagueError } = await supabase
    .schema("rise_os")
    .from("leagues")
    .select("name, sport")
    .eq("id", leagueId)
    .maybeSingle();

  if (riseLeagueError) {
    console.error("[standings] league lookup failed:", riseLeagueError.message);
    return {
      content: `Something went wrong pulling standings: ${riseLeagueError.message}`,
      ephemeral: true,
    };
  }

  if (riseLeague && !isSimRacing(riseLeague.sport)) {
    return teamStandings(supabase, leagueId, riseLeague.name, limit);
  }

  const { data: league, error: leagueError } = await supabase
    .schema("pitboss")
    .from("leagues")
    .select("name, logo_url")
    .eq("id", leagueId)
    .single();

  if (leagueError || !league) {
    return { content: "Couldn't find this league's details.", ephemeral: true };
  }

  let season = ctx.options.season as string | undefined;
  if (!season) {
    const seasonResult = await resolveDefaultSeason(leagueId);
    if ("error" in seasonResult) {
      return { content: seasonResult.error, ephemeral: true };
    }
    season = seasonResult.season;
  }

  // Pull every result row for the season and aggregate per driver here,
  // rather than reading a maintained rollup table (see PATCH note above).
  const { data, error } = await supabase
    .schema("pitboss")
    .from("results")
    .select(
      "driver_id, finish_position, dnf, qualifying_position, points_earned, sprint_points_earned, drivers(discord_username, display_name)"
    )
    .eq("league_id", leagueId)
    .eq("season", season);

  if (error) {
    console.error("[standings] lookup failed:", error);
    return { content: `Something went wrong pulling results: ${error.message}`, ephemeral: true };
  }

  interface Accumulator {
    name: string;
    points: number;
    wins: number;
    podiums: number;
    poles: number;
    dnfs: number;
  }

  const byDriver = new Map<string, Accumulator>();

  for (const row of data ?? []) {
    const driver = row.drivers as unknown as
      | { discord_username: string; display_name: string | null }
      | null;
    const name = driver?.display_name ?? driver?.discord_username ?? "Unknown";

    const existing = byDriver.get(row.driver_id) ?? {
      name,
      points: 0,
      wins: 0,
      podiums: 0,
      poles: 0,
      dnfs: 0,
    };

    existing.points += (row.points_earned ?? 0) + (row.sprint_points_earned ?? 0);
    if (!row.dnf && row.finish_position === 1) existing.wins += 1;
    if (!row.dnf && row.finish_position != null && row.finish_position <= 3) existing.podiums += 1;
    if (row.qualifying_position === 1) existing.poles += 1;
    if (row.dnf) existing.dnfs += 1;

    byDriver.set(row.driver_id, existing);
  }

  // Manual adjustments from /set-standings, added on top of the results
  // totals. A failure here is logged but doesn't blank the leaderboard.
  const { data: adjustments, error: adjustmentsError } = await supabase
    .schema("pitboss")
    .from("standings_adjustments")
    .select("driver_id, points_delta, drivers(discord_username, display_name)")
    .eq("league_id", leagueId)
    .eq("season", season);

  if (adjustmentsError) {
    console.error("[standings] adjustments lookup failed:", adjustmentsError);
  }

  for (const adj of adjustments ?? []) {
    const driver = adj.drivers as unknown as
      | { discord_username: string; display_name: string | null }
      | null;
    const name = driver?.display_name ?? driver?.discord_username ?? "Unknown";

    const existing = byDriver.get(adj.driver_id) ?? {
      name,
      points: 0,
      wins: 0,
      podiums: 0,
      poles: 0,
      dnfs: 0,
    };

    existing.points += Number(adj.points_delta ?? 0);
    byDriver.set(adj.driver_id, existing);
  }

  if (byDriver.size === 0) {
    return { content: `No results recorded for season ${season}.`, ephemeral: true };
  }

  const sorted = [...byDriver.values()].sort((a, b) => b.points - a.points);
  const limited = sorted.slice(0, limit);

  const rows: StandingsRow[] = limited.map((r, i) => ({
    position: i + 1,
    name: r.name,
    points: Math.round(r.points * 100) / 100,
    wins: r.wins,
    podiums: r.podiums,
    poles: r.poles,
    dnfs: r.dnfs,
  }));

  const embed = {
    title: `🏆 ${league.name} — Season ${season} Standings`,
    description: formatStandingsTable(rows),
    thumbnail: league.logo_url ? { url: league.logo_url } : undefined,
    color: 0xe10600,
    footer: {
      text: `Showing top ${rows.length}${sorted.length > limit ? " — use limit to see more" : ""}`,
    },
  };

  return { embeds: [embed], ephemeral: false };
});
