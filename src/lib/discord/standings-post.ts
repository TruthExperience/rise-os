// FILE: src/lib/discord/standings-post.ts   (new file)
// Keeps one "driver standings", one "team standings" and one "full driver
// stats" message per league up to date in Discord. Channels live in pitboss.standings_discord_sync
// (one row per league; stats_channel_id = full driver stats); leagues without
// a row are skipped. The message is
// edited in place (not re-posted) and nothing is sent when results haven't
// changed since the last sync, so it is cheap to call after any standings
// change. Never throws.
import { createAdminClient } from "@/lib/supabase/server";
import { buildCardUrl } from "@/lib/discord/card-url";
import { loadDriverLabels, labelPlain, type DriverLabel } from "@/lib/discord/driver-labels";

const API = "https://discord.com/api/v10";
const MAX_DESC = 3500;

type Row = {
  name: string;
  wins: number;
  podiums?: number;
  poles?: number;
  fl?: number;
  dnfs?: number;
  points: number;
  flag?: string | null;
};

// League logo shown in the top-left of each embed (needs a public https URL).
function authorOf(league: any) {
  const url = league?.logo_url;
  return url && /^https?:\/\//.test(url) ? { name: league?.name ?? "League", icon_url: url } : undefined;
}

const fmtLap = (s: unknown) => {
  if (s == null) return "";
  const n = Number(s);
  if (!Number.isFinite(n)) return "";
  const m = Math.floor(n / 60);
  return `${m}:${(n - m * 60).toFixed(3).padStart(6, "0")}`;
};
const fmtRace = (s: number) => {
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(3).padStart(6, "0")}`;
};
// Winner shows total time; everyone else shows the gap to the winner.
const raceTimeLabel = (r: any, winnerTime: number | null) => {
  if (r.dnf || r.race_time_seconds == null) return "";
  const t = Number(r.race_time_seconds);
  if (winnerTime == null || t === winnerTime) return fmtRace(t);
  return `+${(t - winnerTime).toFixed(3)}`;
};
// A suspended race has no winner's total time, so fall back to the stored gap
// to the leader the timing tower recorded.
const raceGapLabel = (r: any) => {
  if (r.dnf || r.gap_seconds == null) return "";
  const g = Number(r.gap_seconds);
  return g > 0 ? `+${g.toFixed(3)}` : "";
};
// Race-level estimate, in whole minutes and seconds.
const fmtEstimate = (seconds: number | null) => {
  if (seconds == null) return "";
  const total = Math.round(seconds);
  return `≈${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

function pad(s: string, n: number) {
  return s.length >= n ? s.slice(0, n) : s + " ".repeat(n - s.length);
}

function table(rows: Row[]) {
  const w = Math.min(22, Math.max(8, ...rows.map((r) => r.name.length)));
  const lines = rows.map((r, i) => {
    const pos = String(i + 1).padStart(2, " ");
    const pts = String(Number(r.points)).padStart(4, " ");
    const n = (v: number | undefined) => String(v ?? 0).padStart(2, " ");
    return `${pos}  ${pad(r.name, w)}  ${n(r.wins)}W ${n(r.podiums)}P ${n(r.poles)}PL ${n(r.fl)}FL ${n(r.dnfs)}D ${pts}${r.flag ? `  ${r.flag}` : ""}`;
  });
  let body = "```\n" + lines.join("\n") + "\n```";
  while (body.length > MAX_DESC && lines.length > 1) {
    lines.pop();
    body = "```\n" + lines.join("\n") + "\n```";
  }
  return body;
}

// Standings embed body: the app-styled card image when its URL is built and
// the card route answers with a valid image, otherwise the plain text table.
function standingsBody(rows: Row[], imageUrl: string | null) {
  const description = rows.length ? table(rows) : "No results yet.";
  return imageUrl ? { image: { url: imageUrl } } : { description };
}

// Check that the card route really renders before posting it. If it does not,
// the caller posts the plain text table instead so the data is never blank.
async function cardImageOk(url: string | null): Promise<boolean> {
  if (!url) return false;
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!res.ok) return false;
    if (!(res.headers.get("content-type") ?? "").startsWith("image/")) return false;
    const bytes = await res.arrayBuffer();
    return bytes.byteLength > 0;
  } catch {
    return false;
  }
}

async function send(token: string, channelId: string, messageId: string | null, payload: object) {
  const headers = { Authorization: `Bot ${token}`, "Content-Type": "application/json" };
  if (messageId) {
    const res = await fetch(`${API}/channels/${channelId}/messages/${messageId}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(payload),
    });
    if (res.ok) return messageId;
    if (res.status !== 404) {
      console.error("[standings-post] edit failed", res.status, await res.text());
      return messageId;
    }
    // Message was deleted: fall through and post a fresh one.
  }
  const res = await fetch(`${API}/channels/${channelId}/messages`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    console.error("[standings-post] post failed", res.status, await res.text());
    return messageId;
  }
  const msg = await res.json();
  return (msg.id as string) ?? messageId;
}

export async function syncStandingsToDiscord(
  leagueId: string,
  opts: { force?: boolean; round?: number; backfill?: boolean } = {}
): Promise<void> {
  try {
    const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
    if (!token) return;

    const supabase = createAdminClient();
    const pb = supabase.schema("pitboss");

    const { data: cfg } = await pb
      .from("standings_discord_sync")
      .select("*")
      .eq("league_id", leagueId)
      .maybeSingle();
    if (!cfg || (!cfg.driver_channel_id && !cfg.team_channel_id && !cfg.stats_channel_id)) return;

    const { data: seasonRows } = await pb
      .from("results_last_change")
      .select("season, last_change, row_count")
      .eq("league_id", leagueId);
    const sorted = [...(seasonRows ?? [])].sort((a: any, b: any) => {
      const na = Number(a.season), nb = Number(b.season);
      return Number.isNaN(na) || Number.isNaN(nb) ? String(b.season).localeCompare(String(a.season)) : nb - na;
    });
    const latest: any = sorted[0];
    if (!latest) return;
    const season = String(latest.season);
    const version = `${season}:${latest.row_count}:${latest.last_change}`;
    if (!opts.force && !opts.backfill && cfg.last_version === version) return;

    const { data: league } = await pb.from("leagues").select("name, logo_url").eq("id", leagueId).single();
    const { data: roundRows } = await pb
      .from("results")
      .select("round")
      .eq("league_id", leagueId)
      .eq("season", season)
      .limit(5000);
    const lastRound = opts.round ?? Math.max(0, ...(roundRows ?? []).map((r: any) => Number(r.round) || 0));
    const footer = {
      text: `Season ${season}${lastRound ? ` · after round ${lastRound}` : ""}`,
    };
    const byPoints = (a: any, b: any) =>
      Number(b.points) - Number(a.points) || b.wins - a.wins || b.top3 - a.top3;

    let driverMsg: string | null = cfg.driver_message_id ?? null;
    let teamMsg: string | null = cfg.team_message_id ?? null;
    let statsMsg: string | null = cfg.stats_message_id ?? null;

    // Driver and team standings keep one message per round (like race/quali
    // results) so earlier weeks stay in the channel. The card URL is pinned to
    // the round, so an old card keeps showing that round's standings. The
    // first sync after this change adopts the existing message as the current
    // round's post instead of posting a duplicate.
    const pin = lastRound > 0 ? lastRound : null;
    const postFor = async (kind: "drivers" | "teams", channelId: string, legacyId: string | null) => {
      if (pin == null) return legacyId;
      // Backfill never adopts the existing message: it posts a fresh card per round.
      const { data: row } = await pb
        .from("round_results_discord")
        .select("message_id, channel_id")
        .eq("league_id", leagueId)
        .eq("season", season)
        .eq("round", pin)
        .eq("kind", kind)
        .maybeSingle();
      if (row) return row.channel_id === channelId ? row.message_id : null;
      const { count } = await pb
        .from("round_results_discord")
        .select("round", { count: "exact", head: true })
        .eq("league_id", leagueId)
        .eq("season", season)
        .eq("kind", kind);
      return (count ?? 0) === 0 && !opts.backfill ? legacyId : null;
    };
    const savePost = async (kind: "drivers" | "teams", channelId: string, messageId: string | null) => {
      if (pin == null || !messageId) return;
      await pb.from("round_results_discord").upsert({
        league_id: leagueId,
        season,
        round: pin,
        kind,
        channel_id: channelId,
        message_id: messageId,
        updated_at: new Date().toISOString(),
      });
    };

    // Driver rows are shared by the standings post and the stats text fallback.
    let driverRows: Row[] | null = null;
    const loadDriverRows = async (): Promise<Row[]> => {
      if (driverRows) return driverRows;
      const { data: live } = await pb
        .from("driver_standings_live")
        .select("driver_id, wins, top3, points, poles, fastest_laps, dnfs")
        .eq("league_id", leagueId)
        .eq("season", season);
      const ids = (live ?? []).map((r: any) => r.driver_id);
      const labels: Record<string, DriverLabel> = await loadDriverLabels(pb, leagueId, ids as string[]);
      driverRows = [...(live ?? [])]
        .sort(byPoints)
        .map((r: any) => ({
          name: labelPlain(labels[r.driver_id]),
          flag: labels[r.driver_id]?.flag ?? null,
          wins: r.wins,
          podiums: r.top3,
          poles: r.poles,
          fl: r.fastest_laps,
          dnfs: r.dnfs,
          points: r.points,
        }));
      return driverRows;
    };

    if (cfg.driver_channel_id) {
      const rows = await loadDriverRows();
      const built = buildCardUrl({ kind: "drivers", league_id: leagueId, season, round: pin });
      const imageUrl = (await cardImageOk(built)) ? built : null;
      driverMsg = await send(token, cfg.driver_channel_id, await postFor("drivers", cfg.driver_channel_id, driverMsg), {
        embeds: [
          {
            author: authorOf(league),
            title: `${league?.name ?? "League"} — Drivers' Championship`,
            ...standingsBody(rows, imageUrl),
            color: 0xe8284a,
            footer,
            timestamp: new Date().toISOString(),
          },
        ],
        allowed_mentions: { parse: [] },
      });
      await savePost("drivers", cfg.driver_channel_id, driverMsg);
    }

    if (cfg.team_channel_id) {
      const { data: live } = await pb
        .from("constructor_standings_live")
        .select("franchise_id, wins, top3, points, poles, fastest_laps, dnfs")
        .eq("league_id", leagueId)
        .eq("season", season);
      const ids = (live ?? []).map((r: any) => r.franchise_id);
      const { data: teams } = ids.length
        ? await supabase.schema("rise_os").from("franchises").select("id, name").in("id", ids)
        : { data: [] as any[] };
      const names = Object.fromEntries((teams ?? []).map((t: any) => [t.id, t.name]));
      const rows: Row[] = [...(live ?? [])]
        .sort(byPoints)
        .map((r: any) => ({
          name: names[r.franchise_id] ?? "Unknown team",
          wins: r.wins,
          podiums: r.top3,
          poles: r.poles,
          fl: r.fastest_laps,
          dnfs: r.dnfs,
          points: r.points,
        }));
      const builtTeam = buildCardUrl({ kind: "teams", league_id: leagueId, season, round: pin });
      const teamImageUrl = (await cardImageOk(builtTeam)) ? builtTeam : null;
      teamMsg = await send(token, cfg.team_channel_id, await postFor("teams", cfg.team_channel_id, teamMsg), {
        embeds: [
          {
            author: authorOf(league),
            title: `${league?.name ?? "League"} — Constructors' Championship`,
            ...standingsBody(rows, teamImageUrl),
            color: 0xe8284a,
            footer,
            timestamp: new Date().toISOString(),
          },
        ],
        allowed_mentions: { parse: [] },
      });
      await savePost("teams", cfg.team_channel_id, teamMsg);
    }

    // Full driver stats: two card images in one message (points/podiums and
    // finish/quali averages). Falls back to the plain standings table when
    // card URLs can't be built.
    if (cfg.stats_channel_id && !opts.backfill) {
      const builtA = buildCardUrl({ kind: "stats", league_id: leagueId, season, round: pin });
      const builtB = buildCardUrl({ kind: "stats2", league_id: leagueId, season, round: pin });
      const [okA, okB] = await Promise.all([cardImageOk(builtA), cardImageOk(builtB)]);
      const cardA = okA ? builtA : null;
      const cardB = okB ? builtB : null;
      const title = `${league?.name ?? "League"} — Driver Stats`;
      const rows = await loadDriverRows();
      const embeds =
        cardA && cardB
          ? [
              {
                author: authorOf(league),
                title,
                image: { url: cardA },
                color: 0xe8284a,
                footer,
                timestamp: new Date().toISOString(),
              },
              { image: { url: cardB }, color: 0xe8284a },
            ]
          : [
              {
                author: authorOf(league),
                title,
                ...standingsBody(rows, null),
                color: 0xe8284a,
                footer,
                timestamp: new Date().toISOString(),
              },
            ];
      statsMsg = await send(token, cfg.stats_channel_id, statsMsg, {
        embeds,
        allowed_mentions: { parse: [] },
      });
    }

    // A backfill posts old rounds; it must not overwrite the latest message ids.
    if (opts.backfill) return;
    await pb
      .from("standings_discord_sync")
      .update({
        driver_message_id: driverMsg,
        team_message_id: teamMsg,
        stats_message_id: statsMsg,
        last_version: version,
        updated_at: new Date().toISOString(),
      })
      .eq("league_id", leagueId);
  } catch (err) {
    console.error("[standings-post] sync failed", err);
  }
}

// One-off: post a pinned standings card for every round already in the
// database, oldest first, so the driver/team channels read round 1, 2, 3...
// Run it BEFORE the normal sync adopts the existing message, and delete the
// old live messages afterwards (the backfill leaves them untouched).
export async function backfillStandingsToDiscord(leagueId: string): Promise<number[]> {
  const pb = createAdminClient().schema("pitboss");
  const { data: seasonRows } = await pb.from("results_last_change").select("season").eq("league_id", leagueId);
  const seasons = (seasonRows ?? []).map((r: any) => String(r.season));
  const season = seasons.sort((a, b) => Number(b) - Number(a) || b.localeCompare(a))[0];
  if (!season) return [];
  const { data: rr } = await pb.from("results").select("round").eq("league_id", leagueId).eq("season", season).limit(5000);
  const rounds = [...new Set((rr ?? []).map((r: any) => Number(r.round)).filter((n: number) => n > 0))].sort((a, b) => a - b);
  for (const r of rounds) await syncStandingsToDiscord(leagueId, { backfill: true, round: r });
  return rounds;
}

// ---------------------------------------------------------------------------
// Round results (race + qualifying) -> Discord
// Channels: standings_discord_sync.race_channel_id / quali_channel_id.
// One message per round and kind, edited in place when results change
// (steward edit, penalty, appeal). Never throws.
// ---------------------------------------------------------------------------
export async function postRoundResultsToDiscord(
  leagueId: string,
  season: string | number,
  round: number | string
): Promise<void> {
  try {
    const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
    if (!token) return;
    const seasonKey = String(season);
    const roundNum = Number(round);
    if (!Number.isInteger(roundNum)) return;

    const supabase = createAdminClient();
    const pb = supabase.schema("pitboss");

    const { data: cfg } = await pb
      .from("standings_discord_sync")
      .select("race_channel_id, quali_channel_id")
      .eq("league_id", leagueId)
      .maybeSingle();
    if (!cfg || (!cfg.race_channel_id && !cfg.quali_channel_id)) return;

    const { data: rows } = await pb
      .from("results_with_team")
      .select("driver_id, team_id, track, qualifying_position, finish_position, dnf, dnf_reason, fastest_lap, best_lap_seconds, points_earned, quali_time_seconds, race_time_seconds, gap_seconds, estimated_race_seconds, sprint_qualifying_position, sprint_finish_position, sprint_dnf, sprint_fastest_lap, sprint_points_earned")
      .eq("league_id", leagueId)
      .eq("season", seasonKey)
      .eq("round", roundNum)
      .limit(500);
    if (!rows || rows.length === 0) return;

    const driverIds = [...new Set(rows.map((r: any) => r.driver_id))];
    const teamIds = [...new Set(rows.map((r: any) => r.team_id).filter(Boolean))];
    const [labels, { data: teams }, { data: league }] = await Promise.all([
      loadDriverLabels(pb, leagueId, driverIds as string[]),
      teamIds.length
        ? supabase.schema("rise_os").from("franchises").select("id, name").in("id", teamIds)
        : Promise.resolve({ data: [] as any[] }),
      pb.from("leagues").select("name, logo_url").eq("id", leagueId).single(),
    ]);
    const dName = Object.fromEntries(Object.entries(labels).map(([id, l]) => [id, labelPlain(l)]));
    const dFlag = Object.fromEntries(Object.entries(labels).map(([id, l]) => [id, l.flag ? `  ${l.flag}` : ""]));
    const tName = Object.fromEntries((teams ?? []).map((t: any) => [t.id, t.name]));
    const track = rows.find((r: any) => r.track)?.track ?? null;
    const heading = `${league?.name ?? "League"} — Season ${seasonKey}, Round ${roundNum}${track ? ` · ${track}` : ""}`;
    // Race-level estimate for a race abandoned before the finish: read it from
    // whichever row carries it.
    const foundEstimate = Number(
      rows.find((r: any) => r.estimated_race_seconds != null)?.estimated_race_seconds
    );
    const raceEstimate = Number.isFinite(foundEstimate) ? foundEstimate : null;

    const build = (kind: "race" | "sprint" | "quali") => {
      const list = [...rows]
        .filter((r: any) =>
          kind === "race"
            ? true
            : kind === "sprint"
              ? r.sprint_finish_position != null || r.sprint_dnf
              : r.qualifying_position != null
        )
        .sort((a: any, b: any) => {
          if (kind === "quali") return a.qualifying_position - b.qualifying_position;
          if (kind === "sprint") {
            if (!!a.sprint_dnf !== !!b.sprint_dnf) return a.sprint_dnf ? 1 : -1;
            return (a.sprint_finish_position ?? 999) - (b.sprint_finish_position ?? 999);
          }
          if (a.dnf !== b.dnf) return a.dnf ? 1 : -1;
          return (a.finish_position ?? 999) - (b.finish_position ?? 999);
        });
      const qualiTimes = list.map((r: any) => Number(r.quali_time_seconds)).filter((t: number) => Number.isFinite(t) && t > 0);
      const poleRow = list.find((r: any) => r.qualifying_position === 1);
      const poleTime =
        poleRow?.quali_time_seconds != null
          ? Number(poleRow.quali_time_seconds)
          : qualiTimes.length
            ? Math.min(...qualiTimes)
            : null;
      const winner = list.find((r: any) => !r.dnf && r.race_time_seconds != null);
      const winnerTime = winner ? Number(winner.race_time_seconds) : null;
      const w = Math.min(20, Math.max(8, ...list.map((r: any) => (dName[r.driver_id] ?? "Unknown").length)));
      const lines = list.map((r: any, i: number) => {
        const name = pad(dName[r.driver_id] ?? "Unknown", w);
        const team = tName[r.team_id] ? `  ${tName[r.team_id]}` : "";
        if (kind === "quali") {
          const t = fmtLap(r.quali_time_seconds).padStart(8, " ");
          const d = r.quali_time_seconds != null && poleTime != null ? Number(r.quali_time_seconds) - poleTime : 0;
          const gap = (d > 0 ? `+${d.toFixed(3)}` : "").padStart(8, " ");
          return `${String(r.qualifying_position).padStart(2, " ")}  ${name}  ${t}  ${gap}${team}${dFlag[r.driver_id] ?? ""}`;
        }
        if (kind === "sprint") {
          const sPos = r.sprint_dnf ? "DNF" : String(r.sprint_finish_position ?? i + 1).padStart(3, " ");
          const sFl = r.sprint_fastest_lap ? " FL" : "";
          return `${sPos}  ${name}  ${String(Number(r.sprint_points_earned ?? 0)).padStart(3, " ")}pts${sFl}${team}${dFlag[r.driver_id] ?? ""}`;
        }
        const pos = r.dnf ? "DNF" : String(r.finish_position ?? i + 1).padStart(3, " ");
        const fl = r.fastest_lap ? ` FL${fmtLap(r.best_lap_seconds) ? ` ${fmtLap(r.best_lap_seconds)}` : ""}` : "";
        const timeLabel = raceTimeLabel(r, winnerTime) || raceGapLabel(r);
        return `${pos}  ${name}  ${String(Number(r.points_earned ?? 0)).padStart(3, " ")}pts  ${timeLabel.padStart(10, " ")}${fl}${team}${dFlag[r.driver_id] ?? ""}`;
      });
      let body = "```\n" + lines.join("\n") + "\n```";
      while (body.length > MAX_DESC && lines.length > 1) {
        lines.pop();
        body = "```\n" + lines.join("\n") + "\n```";
      }
      return body;
    };

    // Sprint goes to the race channel, posted ahead of the main race.
    for (const kind of ["sprint", "race", "quali"] as const) {
      const channelId = kind === "quali" ? cfg.quali_channel_id : cfg.race_channel_id;
      if (!channelId) continue;
      if (kind === "quali" && !rows.some((r: any) => r.qualifying_position != null)) continue;
      if (kind === "sprint" && !rows.some((r: any) => r.sprint_finish_position != null || r.sprint_dnf)) continue;

      const { data: prev } = await pb
        .from("round_results_discord")
        .select("message_id, channel_id")
        .eq("league_id", leagueId)
        .eq("season", seasonKey)
        .eq("round", roundNum)
        .eq("kind", kind)
        .maybeSingle();

      const builtCard = buildCardUrl({ kind, league_id: leagueId, season: seasonKey, round: roundNum });
      const cardUrl = (await cardImageOk(builtCard)) ? builtCard : null;
      const messageId = await send(
        token,
        channelId,
        prev && prev.channel_id === channelId ? prev.message_id : null,
        {
          embeds: [
            {
              author: authorOf(league),
              title: kind === "race" ? "Race Results" : kind === "sprint" ? "Sprint Results" : "Qualifying Results",
              description: cardUrl
                ? `**${heading}**`
                : [
                    `**${heading}**`,
                    kind === "race" && raceEstimate != null
                      ? `Race estimate ${fmtEstimate(raceEstimate)} — an estimate for the abandoned race, not a driver's time.`
                      : "",
                    build(kind),
                  ]
                    .filter(Boolean)
                    .join("\n"),
              ...(cardUrl ? { image: { url: cardUrl } } : {}),
              color: 0xe8284a,
              timestamp: new Date().toISOString(),
            },
          ],
          allowed_mentions: { parse: [] },
        }
      );

      await pb.from("round_results_discord").upsert({
        league_id: leagueId,
        season: seasonKey,
        round: roundNum,
        kind,
        channel_id: channelId,
        message_id: messageId,
        updated_at: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error("[standings-post] round results post failed", err);
  }
}
