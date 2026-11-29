// FILE: src/app/api/pitboss/card/route.tsx   (new file)
// Renders a results / standings card as a PNG, styled like the app's
// results and standings pages. The Discord bot attaches these to its posts.
// Public (all of /api skips the login redirect) but every URL must carry a
// valid signature from src/lib/discord/card-url.ts.
import { ImageResponse } from "next/og";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verifyCard, type CardKind } from "@/lib/discord/card-url";
import { loadDriverLabels, labelFull } from "@/lib/discord/driver-labels";
import { computeExtraStats } from "@/lib/pitboss/driver-stats";
import { standingsThrough } from "@/lib/pitboss/standings-through";
import { scopeToDivision } from "@/lib/discord/division-label";
import { seasonYearFor } from "@/lib/discord/season-year";
import { renderCheckinBoard } from "@/lib/pitboss/checkin-board";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const W = 1000;
const ROW = 64;
const MAX_ROWS = 40;
const KINDS: CardKind[] = ["race", "sprint", "quali", "drivers", "teams", "stats", "stats2", "checkin"];

type Line = { pos: string; name: string; sub: string; right: string; gap?: string };

const num = (v: unknown) => String(Number(v ?? 0));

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


// ---- Full driver stats (same numbers as the app's "Full stats" table) ------
// Too many columns for one readable image, so it is split in two cards:
// "stats" = points / podium / race-control columns, "stats2" = finish and
// qualifying averages. [key, label, column width]
const STATS_A: [string, string, number][] = [
  ["points", "PTS", 84], ["gain", "GAIN", 90], ["interval", "INT", 84], ["gap", "GAP", 84],
  ["p1", "P1", 64], ["p2", "P2", 64], ["p3", "P3", 64], ["top5", "TOP 5", 90], ["top10", "TOP 10", 100],
  ["poles", "POLE", 84], ["fastest_laps", "FL", 64], ["rds_led", "RDS LED", 120], ["dnfs", "DNF", 76], ["events", "EVENTS", 110],
];
const STATS_B: [string, string, number][] = [
  ["points", "PTS", 84], ["best_r", "BEST R", 110], ["worst_r", "WORST R", 124], ["avg_r", "AVG R", 100],
  ["best_q", "BEST Q", 110], ["worst_q", "WORST Q", 124], ["avg_q", "AVG Q", 100],
  ["avg_gain", "AVG GAIN", 130], ["avg_pts", "AVG PTS", 120], ["scr_pct", "SCR %", 100],
];
const statCell = (row: any, key: string) => {
  const v = row[key];
  if (v == null) return "–";
  if (key === "scr_pct") return `${v}%`;
  if (["best_r", "worst_r", "avg_r", "best_q", "worst_q", "avg_q"].includes(key)) return `P${v}`;
  if (["gain", "interval", "gap"].includes(key)) return Number(v) > 0 ? `+${v}` : "";
  return String(v);
};

// Intrinsic pixel size of a PNG, GIF or JPEG, read from its header. The check-in
// board draws a logo at a fixed height and needs the width that height implies;
// without it every logo had to fit a square box, which shrank a wide F1 logo to
// a sliver with dead space between it and the team name.
function imageSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.length > 24 && buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length > 10 && buf.toString("ascii", 0, 3) === "GIF") {
    return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let o = 2;
    while (o + 9 < buf.length) {
      if (buf[o] !== 0xff) {
        o += 1;
        continue;
      }
      const marker = buf[o + 1];
      const len = buf.readUInt16BE(o + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { w: buf.readUInt16BE(o + 7), h: buf.readUInt16BE(o + 5) };
      }
      o += 2 + len;
    }
  }
  return null;
}

// satori cannot decode webp, and every team logo on media.formula1.com and
// Cloudinary is one. Both hosts serve a PNG variant when the path extension is
// swapped (checked against live F1 and F2 URLs), so ask for that. A webp URL
// used to be dropped outright by the check below, so this only ever adds logos
// — nothing that rendered before renders differently.
async function logoImage(
  url?: string | null
): Promise<{ src: string; w: number; h: number } | null> {
  if (!url || !/^https?:\/\//.test(url)) return null;
  const png = url.replace(/\.webp(\?.*)?$/i, ".png$1");

  // Cloudinary (media.formula1.com and res.cloudinary.com) serves every team
  // logo on a square canvas with transparent padding, so the mark itself only
  // filled part of its box and looked small and detached from the team name.
  // e_trim crops that padding. Hosts that don't take the transform, or reject
  // it, fall back to the plain URL so a logo is never lost over it.
  const trimmed = /\/image\/upload\/[^/]*[a-z]_[^/]*\//.test(png)
    ? png.replace(/\/image\/upload\/([^/]+)\//, "/image/upload/$1,e_trim/")
    : null;

  for (const src of trimmed ? [trimmed, png] : [png]) {
    try {
      const res = await fetch(src, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) continue;
      const type = (res.headers.get("content-type") ?? "").split(";")[0];
      if (!/^image\/(png|jpe?g|gif)$/.test(type)) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 1_500_000) continue;
      const size = imageSize(buf);
      if (!size?.w || !size?.h) continue;
      return {
        src: `data:${type};base64,${buf.toString("base64")}`,
        w: size.w,
        h: size.h,
      };
    } catch {
      // try the next URL
    }
  }
  return null;
}

async function logoData(url?: string | null): Promise<string | null> {
  return (await logoImage(url))?.src ?? null;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const kind = sp.get("kind") as CardKind | null;
  const leagueId = sp.get("league_id");
  // Empty string rather than null: the check-in card carries no season (it is
  // division-scoped), and every other kind still requires a non-empty value.
  const season = sp.get("season") ?? "";
  const roundRaw = sp.get("round");
  // Standings/stats cards pinned to "after round N" when a round is given.
  const upTo = Number.isInteger(Number(roundRaw)) && Number(roundRaw) > 0 ? Number(roundRaw) : null;
  const afterRound = upTo != null ? ` · after round ${upTo}` : "";

  const division = sp.get("division");
  if (!kind || !KINDS.includes(kind) || !leagueId) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  // The check-in card is a division's team strip, so it is scoped by division
  // and has no season of its own; every other kind still needs one.
  if (kind !== "checkin" && !season) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const params = { kind, league_id: leagueId, season, round: roundRaw, division };
  if (!verifyCard(params, sp.get("sig"))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = createAdminClient();
  const pb = supabase.schema("pitboss");
  const { data: league } = await pb.from("leagues").select("name, logo_url").eq("id", leagueId).single();

  // ---- Check-in board ----------------------------------------------------
  // Every team in one division with its logo and the drivers who have
  // responded, shown as the image on a division's check-in card. Discord
  // embeds hold a single image and no per-field icons, so a logo beside each
  // team line is only possible as a rendered board like this. Falls back to
  // the whole league when the league's franchises carry no matching division
  // label (nothing to scope by).
  if (kind === "checkin") {
    const { data: teamRows } = await supabase
      .schema("rise_os")
      .from("franchises")
      .select("id, name, abbreviation, logo_url, division")
      .eq("league_id", leagueId)
      .order("name");

    type TeamRow = { id: string; name: string; abbreviation: string | null; logo_url: string | null; division: string | null };
    // Year-less franchise labels ("F1") are placed in the round's season when
    // the URL carries one, otherwise the league's active season. Reading the
    // clock here would unpick TRL's "F1" from "T1 F1 26" once the calendar
    // turned. See season-year.ts.
    const seasonYear = await seasonYearFor(leagueId, kind === "checkin" ? season : undefined);
    const teams = scopeToDivision(
      (teamRows ?? []) as TeamRow[],
      division,
      (t) => t.division,
      seasonYear
    ).filter((t) => !!(t.name ?? "").trim());

    const COLS = 4;
    const CELL_W = 236;
    const CELL_H = 150;
    const PAD = 28;
    const HEAD = 128;
    const rows = Math.max(1, Math.ceil(teams.length / COLS));
    const width = COLS * CELL_W + PAD * 2;
    const height = HEAD + rows * CELL_H + PAD;
    const logos = await Promise.all(teams.map((t) => logoImage(t.logo_url)));
    const label = (t: { name: string; abbreviation: string | null }) => {
      const raw = (t.abbreviation || t.name || "").trim();
      return raw.length > 22 ? `${raw.slice(0, 21)}…` : raw;
    };

    // ---- Driver board ------------------------------------------------------
    // The check-in URL carries the calendar round id, so the card can put every
    // checked-in driver beside their team's logo. The embed's text fields can't
    // hold an image per line, which is why this is rendered here. A URL without
    // a round (a post from before this existed) falls back to the plain strip
    // below, so old signatures keep working.
    const roundId =
      roundRaw && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roundRaw)
        ? roundRaw
        : null;

    type BoardDriver = { name: string; status: string };
    type BoardTeam = {
      name: string;
      logo: { src: string; w: number; h: number } | null;
      drivers: BoardDriver[];
    };

    let board: BoardTeam[] | null = null;
    let roundLine: string | null = null;

    if (roundId) {
      const [{ data: divisionRow }, { data: roundRow }] = await Promise.all([
        supabase
          .schema("rise_os")
          .from("league_divisions")
          .select("id")
          .eq("league_id", leagueId)
          .eq("division_code", division ?? "")
          .maybeSingle(),
        supabase
          .schema("rise_os")
          .from("calendar_rounds")
          .select("name, round_number")
          .eq("id", roundId)
          .maybeSingle(),
      ]);

      if (divisionRow && roundRow) {
        const { data: checkins } = await supabase
          .schema("pitboss")
          .from("round_checkins")
          .select("status, driver_id, drivers(display_name, discord_username)")
          .eq("round_id", roundId)
          .eq("division_id", divisionRow.id);

        const rows = (checkins ?? []) as any[];
        const driverIds = [...new Set(rows.map((r) => r.driver_id as string))];
        const { data: rosterRows } = driverIds.length
          ? await supabase
              .schema("pitboss")
              .from("franchise_rosters")
              .select("driver_id, franchise_id, created_at")
              .eq("league_id", leagueId)
              .is("released_at", null)
              .in("driver_id", driverIds)
              .order("created_at", { ascending: false })
          : { data: [] as any[] };

        // Newest roster row wins if a driver somehow has more than one, the
        // same rule the embed's team labels use.
        const franchiseByDriver = new Map<string, string>();
        for (const r of (rosterRows ?? []) as any[]) {
          if (!franchiseByDriver.has(r.driver_id)) franchiseByDriver.set(r.driver_id, r.franchise_id);
        }

        const byTeam = new Map<string, BoardDriver[]>();
        const noTeam: BoardDriver[] = [];
        for (const r of rows) {
          const driver = r.drivers as any;
          const name = String(driver?.display_name || driver?.discord_username || "Driver").trim();
          const franchiseId = franchiseByDriver.get(r.driver_id as string);
          const teamName = franchiseId ? teams.find((t) => t.id === franchiseId)?.name : undefined;
          const entry = { name, status: String(r.status) };
          if (teamName) {
            const list = byTeam.get(teamName) ?? [];
            list.push(entry);
            byTeam.set(teamName, list);
          } else {
            noTeam.push(entry);
          }
        }

        const statusRank = (status: string) => {
          const i = ["confirmed", "tentative", "healer", "damage", "declined"].indexOf(status);
          return i === -1 ? 99 : i;
        };
        const sortDrivers = (list: BoardDriver[]) =>
          [...list].sort((a, b) => statusRank(a.status) - statusRank(b.status) || a.name.localeCompare(b.name));

        const blocks: BoardTeam[] = teams.map((t, i) => ({
          name: t.name,
          logo: logos[i],
          drivers: sortDrivers(byTeam.get(t.name) ?? []),
        }));
        // A whole-league fallback (a division whose teams carry no matching
        // label) can be dozens of teams; past 18 rows the board shows only the
        // teams that actually have responses.
        const shown = blocks.length <= 18 ? blocks : blocks.filter((b) => b.drivers.length > 0);
        if (noTeam.length > 0) {
          shown.push({ name: "No team", logo: null, drivers: sortDrivers(noTeam) });
        }
        board = shown.slice(0, 24);
        roundLine = `Round ${roundRow.round_number ?? "—"} — ${roundRow.name}`;
      }
    }

    if (board) {
      return renderCheckinBoard({
        leagueName: league?.name ?? "League",
        division,
        roundLine,
        teams: board,
      });
    }

    return new ImageResponse(
      (
        <div
          style={{
            width,
            height,
            display: "flex",
            flexDirection: "column",
            background: "#07070b",
            color: "#ffffff",
            padding: PAD,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", height: HEAD, marginBottom: 0 }}>
            <div style={{ fontSize: 20, color: "#8b93a1", letterSpacing: 2 }}>CHECK-IN</div>
            <div style={{ fontSize: 40, fontWeight: 700, marginTop: 6 }}>
              {league?.name ?? "League"}
            </div>
            <div style={{ fontSize: 22, color: "#9aa4b2", marginTop: 4 }}>Division {division}</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", width: COLS * CELL_W }}>
            {teams.map((t, i) => (
              <div
                key={i}
                style={{
                  width: CELL_W,
                  height: CELL_H,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {logos[i] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={(logos[i] as { src: string }).src} width={96} height={96} style={{ objectFit: "contain" }} />
                ) : (
                  <div style={{ width: 96, height: 96, display: "flex" }} />
                )}
                <div style={{ fontSize: 15, color: "#d5d9e0", marginTop: 10, textAlign: "center" }}>
                  {label(t)}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
      { width, height }
    );
  }


  // ---- Full driver stats cards -------------------------------------------
  if (kind === "stats" || kind === "stats2") {
    let base: any[];
    let raw: any[] | null;
    if (upTo != null) {
      const st = await standingsThrough(pb, leagueId, season, upTo, "driver");
      base = st.rows;
      raw = st.raw;
    } else {
      const { data: live } = await pb
        .from("driver_standings_live")
        .select("driver_id, wins, top3, top5, top10, poles, fastest_laps, dnfs, points")
        .eq("league_id", leagueId)
        .eq("season", season);
      const { data: seeded } = await pb
        .from("driver_standings")
        .select("driver_id")
        .eq("league_id", leagueId)
        .eq("season", season);
      const have = new Set((live ?? []).map((r: any) => r.driver_id));
      base = [...(live ?? [])];
      for (const d of seeded ?? []) {
        if (!have.has(d.driver_id)) {
          base.push({ driver_id: d.driver_id, wins: 0, top3: 0, top5: 0, top10: 0, poles: 0, fastest_laps: 0, dnfs: 0, points: 0 });
        }
      }
      const { data: rawAll } = await pb
        .from("results_with_team")
        .select("driver_id, round, finish_position, qualifying_position, dnf, points_earned, sprint_points_earned")
        .eq("league_id", leagueId)
        .eq("season", season)
        .limit(10000);
      raw = rawAll ?? [];
    }
    const extra = computeExtraStats((raw ?? []) as any[]);
    const labels = await loadDriverLabels(pb, leagueId, base.map((r: any) => r.driver_id) as string[]);

    const rows = base
      .map((r: any) => ({ ...r, ...(extra[r.driver_id] ?? {}), points: Number(r.points) }))
      .sort((a: any, b: any) => b.points - a.points || b.wins - a.wins || b.top3 - a.top3);
    const cols = kind === "stats" ? STATS_A : STATS_B;
    const shownRows = rows.slice(0, MAX_ROWS);
    const hiddenRows = rows.length - shownRows.length;
    const logo = await logoData(league?.logo_url);
    const ROW2 = 54;
    const POS_W = 64;
    const NAME_W = 380;
    const width = 56 + 48 + POS_W + NAME_W + cols.reduce((sum, c) => sum + c[2], 0);
    const height = 200 + (Math.max(shownRows.length, 1) + 1) * ROW2 + (hiddenRows > 0 ? 40 : 0) + 40;

    return new ImageResponse(
      (
        <div style={{ width, height, display: "flex", flexDirection: "column", background: "#07070b", color: "#ffffff", padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", height: 144, marginBottom: 28 }}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} width={112} height={112} style={{ borderRadius: 56, marginRight: 28 }} />
            ) : null}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>{league?.name ?? "League"}</div>
              <div style={{ display: "flex", fontSize: 22, color: "#e8284a", letterSpacing: 2, marginTop: 8 }}>
                {kind === "stats" ? "DRIVER STATS" : "DRIVER STATS · FINISH & QUALIFYING"}
              </div>
              <div style={{ display: "flex", fontSize: 20, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>
                Season {season}{afterRound}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", height: ROW2, padding: "0 24px", background: "rgba(255,255,255,0.08)" }}>
              <div style={{ display: "flex", width: POS_W + NAME_W, fontSize: 18, fontWeight: 700, color: "rgba(255,255,255,0.5)" }}>DRIVER</div>
              {cols.map(([key, label, w]) => (
                <div key={key} style={{ display: "flex", width: w, justifyContent: "center", fontSize: 18, fontWeight: 700, color: "rgba(255,255,255,0.5)" }}>
                  {label}
                </div>
              ))}
            </div>
            {shownRows.length === 0 ? (
              <div style={{ display: "flex", height: ROW2, alignItems: "center", padding: "0 24px", fontSize: 22, color: "rgba(255,255,255,0.5)" }}>
                No results yet.
              </div>
            ) : (
              shownRows.map((r: any, i: number) => (
                <div
                  key={r.driver_id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    height: ROW2,
                    padding: "0 24px",
                    background: i % 2 === 0 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.02)",
                    borderTop: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <div style={{ display: "flex", width: POS_W, fontSize: 24, fontWeight: 800, color: i === 0 ? "#e8284a" : "rgba(255,255,255,0.55)" }}>
                    {i + 1}
                  </div>
                  <div style={{ display: "flex", width: NAME_W, fontSize: 23, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", paddingRight: 12 }}>
                    {labelFull(labels[r.driver_id])}
                  </div>
                  {cols.map(([key, , w]) => (
                    <div
                      key={key}
                      style={{
                        display: "flex",
                        width: w,
                        justifyContent: "center",
                        fontSize: key === "points" ? 26 : 22,
                        fontWeight: key === "points" ? 800 : 500,
                        color: key === "points" ? "#ffffff" : "rgba(255,255,255,0.8)",
                      }}
                    >
                      {statCell(r, key)}
                    </div>
                  ))}
                </div>
              ))
            )}
            {hiddenRows > 0 ? (
              <div style={{ display: "flex", height: 40, alignItems: "center", padding: "0 24px", fontSize: 18, color: "rgba(255,255,255,0.4)" }}>
                +{hiddenRows} more
              </div>
            ) : null}
          </div>
        </div>
      ),
      { width, height, headers: { "Cache-Control": "public, max-age=300" } }
    );
  }

  let lines: Line[] = [];
  let title = "";
  let subtitle = "";

  if (kind === "race" || kind === "quali" || kind === "sprint") {
    const roundNum = Number(roundRaw);
    if (!Number.isInteger(roundNum)) return NextResponse.json({ error: "Bad round" }, { status: 400 });
    const { data: rows } = await pb
      .from("results_with_team")
      .select("driver_id, team_id, track, qualifying_position, finish_position, dnf, fastest_lap, best_lap_seconds, points_earned, quali_time_seconds, race_time_seconds, sprint_qualifying_position, sprint_finish_position, sprint_dnf, sprint_fastest_lap, sprint_points_earned")
      .eq("league_id", leagueId)
      .eq("season", season)
      .eq("round", roundNum)
      .limit(500);
    const ids = [...new Set((rows ?? []).map((r: any) => r.driver_id))];
    const labels = await loadDriverLabels(pb, leagueId, ids as string[]);
    const names = Object.fromEntries(Object.entries(labels).map(([id, l]) => [id, labelFull(l)]));
    const track = (rows ?? []).find((r: any) => r.track)?.track;
    title = kind === "race" ? "RACE RESULTS" : kind === "sprint" ? "SPRINT RESULTS" : "QUALIFYING";
    subtitle = `Season ${season} · Round ${roundNum}${track ? ` · ${track}` : ""}`;

    const list = [...(rows ?? [])]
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
    // Gap reference = pole lap; falls back to the quickest lap if pole has no time.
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
    lines = list.map((r: any, i: number) =>
      kind === "sprint"
        ? {
            pos: r.sprint_dnf ? "DNF" : String(r.sprint_finish_position ?? i + 1),
            name: names[r.driver_id] ?? "Unknown",
            sub: [
              r.sprint_qualifying_position != null ? `G${r.sprint_qualifying_position}` : "",
              r.sprint_fastest_lap ? "FL" : "",
            ]
              .filter(Boolean)
              .join(" · "),
            right: num(r.sprint_points_earned),
          }
        : kind === "quali"
        ? {
            pos: String(r.qualifying_position),
            name: names[r.driver_id] ?? "Unknown",
            sub: "",
            gap:
              r.quali_time_seconds != null && poleTime != null && Number(r.quali_time_seconds) - poleTime > 0
                ? `+${(Number(r.quali_time_seconds) - poleTime).toFixed(3)}`
                : "",
            right: fmtLap(r.quali_time_seconds),
          }
        : {
            pos: r.dnf ? "DNF" : String(r.finish_position ?? i + 1),
            name: names[r.driver_id] ?? "Unknown",
            sub: [
              r.qualifying_position != null ? `Q${r.qualifying_position}` : "",
              r.fastest_lap ? `FL${fmtLap(r.best_lap_seconds) ? ` ${fmtLap(r.best_lap_seconds)}` : ""}` : "",
              raceTimeLabel(r, winnerTime),
            ]
              .filter(Boolean)
              .join(" · "),
            right: num(r.points_earned),
          }
    );
  } else {
    const byPoints = (a: any, b: any) =>
      Number(b.points) - Number(a.points) || b.wins - a.wins || b.top3 - a.top3;
    if (kind === "drivers") {
      const live =
        upTo != null
          ? (await standingsThrough(pb, leagueId, season, upTo, "driver")).rows
          : (
              await pb
                .from("driver_standings_live")
                .select("driver_id, wins, top3, points, poles, fastest_laps, dnfs")
                .eq("league_id", leagueId)
                .eq("season", season)
            ).data;
      const ids = (live ?? []).map((r: any) => r.driver_id);
      const labels = await loadDriverLabels(pb, leagueId, ids as string[]);
      const names = Object.fromEntries(Object.entries(labels).map(([id, l]) => [id, labelFull(l)]));
      title = "DRIVERS' CHAMPIONSHIP";
      lines = [...(live ?? [])].sort(byPoints).map((r: any, i: number) => ({
        pos: String(i + 1),
        name: names[r.driver_id] ?? "Unknown",
        sub: `${r.wins} win${r.wins === 1 ? "" : "s"} · ${r.top3 ?? 0} podium${r.top3 === 1 ? "" : "s"} · ${r.poles ?? 0} pole${r.poles === 1 ? "" : "s"} · ${r.fastest_laps ?? 0} FL · ${r.dnfs ?? 0} DNF`,
        right: num(r.points),
      }));
    } else {
      const live =
        upTo != null
          ? (await standingsThrough(pb, leagueId, season, upTo, "team")).rows
          : (
              await pb
                .from("constructor_standings_live")
                .select("franchise_id, wins, top3, points, poles, fastest_laps, dnfs")
                .eq("league_id", leagueId)
                .eq("season", season)
            ).data;
      const ids = (live ?? []).map((r: any) => r.franchise_id);
      const { data: teams } = ids.length
        ? await supabase.schema("rise_os").from("franchises").select("id, name").in("id", ids)
        : { data: [] as any[] };
      const names = Object.fromEntries((teams ?? []).map((t: any) => [t.id, t.name]));
      title = "CONSTRUCTORS' CHAMPIONSHIP";
      lines = [...(live ?? [])].sort(byPoints).map((r: any, i: number) => ({
        pos: String(i + 1),
        name: names[r.franchise_id] ?? "Unknown team",
        sub: `${r.wins} win${r.wins === 1 ? "" : "s"} · ${r.top3 ?? 0} podium${r.top3 === 1 ? "" : "s"} · ${r.poles ?? 0} pole${r.poles === 1 ? "" : "s"} · ${r.fastest_laps ?? 0} FL · ${r.dnfs ?? 0} DNF`,
        right: num(r.points),
      }));
    }
    subtitle = `Season ${season}${afterRound}`;
  }

  const shown = lines.slice(0, MAX_ROWS);
  const hidden = lines.length - shown.length;
  const logo = await logoData(league?.logo_url);
  const headH = 200;
  const bodyH = Math.max(shown.length, 1) * ROW + (hidden > 0 ? 40 : 0);
  const height = headH + bodyH + 40;

  return new ImageResponse(
    (
      <div
        style={{
          width: W,
          height,
          display: "flex",
          flexDirection: "column",
          background: "#07070b",
          color: "#ffffff",
          padding: 28,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", height: 144, marginBottom: 28 }}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} width={112} height={112} style={{ borderRadius: 56, marginRight: 28 }} />
          ) : null}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>{league?.name ?? "League"}</div>
            <div style={{ display: "flex", fontSize: 22, color: "#e8284a", letterSpacing: 2, marginTop: 8 }}>
              {title}
            </div>
            <div style={{ display: "flex", fontSize: 20, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>
              {subtitle}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 20,
            overflow: "hidden",
          }}
        >
          {shown.length === 0 ? (
            <div style={{ display: "flex", height: ROW, alignItems: "center", padding: "0 24px", fontSize: 22, color: "rgba(255,255,255,0.5)" }}>
              No results yet.
            </div>
          ) : (
            shown.map((l, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: ROW,
                  padding: "0 24px",
                  background: i % 2 === 0 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.02)",
                  borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: 72,
                    fontSize: 26,
                    fontWeight: 800,
                    color: l.pos === "1" ? "#e8284a" : "rgba(255,255,255,0.55)",
                  }}
                >
                  {l.pos}
                </div>
                <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", paddingRight: 16 }}>
                  <div style={{ display: "flex", fontSize: 25, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {l.name}
                  </div>
                  {l.sub ? (
                    <div style={{ display: "flex", fontSize: 17, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>
                      {l.sub}
                    </div>
                  ) : null}
                </div>
                {l.gap !== undefined ? (
                  <div style={{ display: "flex", justifyContent: "flex-end", width: 150, marginRight: 24, fontSize: 24, fontWeight: 700, color: "#e8284a" }}>
                    {l.gap}
                  </div>
                ) : null}
                <div style={{ display: "flex", fontSize: 30, fontWeight: 800 }}>{l.right}</div>
              </div>
            ))
          )}
          {hidden > 0 ? (
            <div style={{ display: "flex", height: 40, alignItems: "center", padding: "0 24px", fontSize: 18, color: "rgba(255,255,255,0.4)" }}>
              +{hidden} more
            </div>
          ) : null}
        </div>
      </div>
    ),
    {
      width: W,
      height,
      headers: { "Cache-Control": "public, max-age=300" },
    }
  );
}
