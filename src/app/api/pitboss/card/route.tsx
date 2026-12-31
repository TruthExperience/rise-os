// FILE: src/app/api/pitboss/card/route.tsx   (new file)
// Renders a results / standings card as a PNG, styled like the app's
// results and standings pages. The Discord bot attaches these to its posts.
// Public (all of /api skips the login redirect) but every URL must carry a
// valid signature from src/lib/discord/card-url.ts.
import { ImageResponse } from "next/og";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verifyCard, type CardKind } from "@/lib/discord/card-url";
import { loadDriverLabels, labelPlain } from "@/lib/discord/driver-labels";
import { computeExtraStats } from "@/lib/pitboss/driver-stats";
import { standingsThrough } from "@/lib/pitboss/standings-through";
import { scopeToDivision } from "@/lib/discord/division-label";
import { seasonYearFor } from "@/lib/discord/season-year";
import {
  renderCheckinBoard,
  type BoardLine,
  type BoardLogo,
  type BoardTeam,
  type BoardTime,
} from "@/lib/pitboss/checkin-board";
import { trackMapFor, type TrackMap } from "@/lib/pitboss/track-maps";
import { fetchTeamLogo } from "@/lib/discord/team-logo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const W = 1000;
const ROW = 64;
const MAX_ROWS = 40;
const KINDS: CardKind[] = ["race", "sprint", "quali", "drivers", "teams", "stats", "stats2", "checkin", "trackmap"];

type Line = { pos: string; name: string; sub: string; right: string; gap?: string };

const num = (v: unknown) => String(Number(v ?? 0));

// Satori fetches every emoji glyph from a remote CDN (jsDelivr) while it
// renders. A card with a flag on every driver asks for about twenty files at
// once; if one fetch fails the whole render fails, the route returns 500 and
// Discord shows an embed with no image. Card text is therefore stripped of
// emoji before it is laid out.
const EMOJI_RE = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{200D}\u{20E3}]/gu;
const noEmoji = (value: unknown) =>
  String(value ?? "").replace(EMOJI_RE, "").replace(/\s+/g, " ").trim();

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
// A suspended race has no total times, so the card shows the gap to the leader
// the timing tower recorded (results.gap_seconds) instead.
const raceGap = (r: any) => {
  const g = Number(r.gap_seconds);
  return r.dnf || r.gap_seconds == null || !(g > 0) ? undefined : `+${g.toFixed(3)}`;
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

const DISCORD_API = process.env.DISCORD_API_BASE ?? "https://discord.com/api/v10";

/**
 * Names for the roles in ping_delivery, which stores raw mentions such as
 * "<@&1234>". A role id means nothing on the card, so the REMINDERS cell shows
 * the names. Returns [] when the token, the server or the role is missing, and
 * the caller then falls back to "Role ping".
 */
async function roleNames(leagueId: string, raw: string): Promise<string[]> {
  const ids = [...new Set([...raw.matchAll(/<@&(\d+)>/g)].map((m) => m[1]))];
  const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
  if (ids.length === 0 || !token) return [];
  try {
    const { data: row } = await createAdminClient()
      .schema("rise_os")
      .from("leagues")
      .select("discord_server_id")
      .eq("id", leagueId)
      .maybeSingle();
    const guild = (row as { discord_server_id?: string | null } | null)?.discord_server_id;
    if (!guild) return [];
    const res = await fetch(`${DISCORD_API}/guilds/${guild}/roles`, {
      headers: { Authorization: `Bot ${token}` },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const roles = (await res.json()) as { id: string; name: string }[];
    return ids
      .map((id) => roles.find((r) => r.id === id)?.name)
      .filter((n): n is string => Boolean(n));
  } catch (err) {
    console.error("[card] role name lookup failed:", err);
    return [];
  }
}

const normTeamName = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * The team a role name names, among one division's teams. A Discord team role
 * is often shorter than the franchise name ("Prema" for "PREMA Racing", "ART"
 * for "ART Grand Prix"), so a role matches when the names are equal, or when
 * one is the other plus extra words at either end.
 */
function teamForRoleName(
  roleName: string,
  teams: { name: string; abbreviation: string | null }[]
): { name: string; abbreviation: string | null } | null {
  const r = normTeamName(roleName);
  if (!r) return null;
  const namesOf = (t: { name: string; abbreviation: string | null }) =>
    [normTeamName(t.name), normTeamName(t.abbreviation ?? "")].filter(Boolean);
  const exact = teams.find((t) => namesOf(t).includes(r));
  if (exact) return exact;
  return (
    teams.find((t) =>
      namesOf(t).some(
        (n) =>
          n.startsWith(`${r} `) ||
          n.endsWith(` ${r}`) ||
          r.startsWith(`${n} `) ||
          r.endsWith(` ${n}`)
      )
    ) ?? null
  );
}

// Team logos are fetched by the shared helper, which asks for the trimmed PNG
// variant and reports its real pixel size (see src/lib/discord/team-logo.ts).
async function logoData(url?: string | null): Promise<string | null> {
  return (await fetchTeamLogo(url))?.src ?? null;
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
  // and has no season of its own; the track map comes from the round; every
  // other kind still needs a season.
  if (kind !== "checkin" && kind !== "trackmap" && !season) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const params = { kind, league_id: leagueId, season, round: roundRaw, division };
  if (!verifyCard(params, sp.get("sig"))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = createAdminClient();
  const pb = supabase.schema("pitboss");
  const { data: league } = await pb.from("leagues").select("name, logo_url").eq("id", leagueId).single();
  const leagueName = noEmoji(league?.name ?? "League");

  // ---- Track map ----------------------------------------------------------
  // Small circuit outline for the text check-in card. The URL carries the
  // calendar round id; the outline comes from track-maps.ts, so the image is a
  // tiny no-network render that Discord's image proxy loads reliably.
  if (kind === "trackmap") {
    const id = (roundRaw ?? "").trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isUuid) return NextResponse.json({ error: "Bad request" }, { status: 400 });
    const { data: roundRow } = await supabase
      .schema("rise_os")
      .from("calendar_rounds")
      .select("name, circuit, country, flag_emoji")
      .eq("id", id)
      .maybeSingle();
    const map = trackMapFor(roundRow?.circuit ?? roundRow?.name);
    if (!roundRow || !map) {
      return NextResponse.json({ error: "No track map for this circuit" }, { status: 404 });
    }
    const circuit = noEmoji(roundRow.circuit ?? roundRow.name ?? "Circuit");
    const label = circuit.length > 46 ? `${circuit.slice(0, 45)}…` : circuit;
    const scale = Math.min(300 / map.width, 230 / map.height);
    const mapW = Math.round(map.width * scale);
    const mapH = Math.round(map.height * scale);
    return new ImageResponse(
      (
        <div
          style={{
            width: 1000,
            height: 340,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            background: "#07070b",
            color: "#ffffff",
            padding: 28,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 340,
              height: 284,
              background: "#0e1017",
              border: "1px solid rgba(255,255,255,0.10)",
              borderRadius: 20,
            }}
          >
            <svg width={mapW} height={mapH} viewBox={`-3 -3 ${map.width + 6} ${map.height + 6}`} fill="none">
              <path
                d={map.path}
                stroke="#e6e8ee"
                strokeWidth={2.8}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 40 }}>
            <div style={{ fontSize: 18, color: "#8b93a1", letterSpacing: 3 }}>CIRCUIT MAP</div>
            <div style={{ fontSize: 46, fontWeight: 800, marginTop: 12 }}>{label}</div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 16 }}>
              <div style={{ fontSize: 24, color: "#b8bfcc" }}>{noEmoji(roundRow.country ?? "")}</div>
            </div>
          </div>
        </div>
      ),
      { width: 1000, height: 340 }
    );
  }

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
    // The URL carries the division code ("T1", "F2"), but franchises are
    // labelled by series ("F1_26", "F2_26"). The division's series label is
    // what both sides share, so it scopes the strip; without it a league with
    // two series would show both grids on every card.
    const { data: divisionRow } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("id, race_timezone, roster_division, series_label")
      .eq("league_id", leagueId)
      .eq("division_code", division ?? "")
      .maybeSingle();
    const scopeLabel =
      ((divisionRow as { series_label?: string | null } | null)?.series_label ?? "").trim() ||
      division;
    // Year-less franchise labels ("F1") are placed in the round's season when
    // the URL carries one, otherwise the league's active season. Reading the
    // clock here would unpick TRL's "F1" from "T1 F1 26" once the calendar
    // turned. See season-year.ts.
    const seasonYear = await seasonYearFor(leagueId, kind === "checkin" ? season : undefined);
    const teams = scopeToDivision(
      (teamRows ?? []) as TeamRow[],
      scopeLabel,
      (t) => t.division,
      seasonYear
    ).filter((t) => !!(t.name ?? "").trim());
    const divisionTeamIds = new Set(teams.map((t) => t.id));

    const COLS = 4;
    const CELL_W = 236;
    const CELL_H = 150;
    const PAD = 28;
    const HEAD = 128;
    const rows = Math.max(1, Math.ceil(teams.length / COLS));
    const width = COLS * CELL_W + PAD * 2;
    const height = HEAD + rows * CELL_H + PAD;
    const logos = await Promise.all(teams.map((t) => fetchTeamLogo(t.logo_url)));
    const label = (t: { name: string; abbreviation: string | null }) => {
      const raw = noEmoji(t.abbreviation || t.name || "");
      return raw.length > 22 ? `${raw.slice(0, 21)}…` : raw;
    };

    // ---- Attendance board ---------------------------------------------------
    // The check-in URL carries the calendar round id, so the card can show the
    // event times, every driver who responded with their team, and a strip of
    // every team in the division. A URL without a round (a post from before
    // this existed) falls back to the plain strip below, so old signatures keep
    // working.
    const roundId =
      roundRaw && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roundRaw)
        ? roundRaw
        : null;

    type Hybrid = {
      seriesName: string;
      confirmed: BoardLine[];
      declined: BoardLine[];
      reserve: BoardLine[];
      noAnswer: BoardLine[];
      teams: BoardTeam[];
      circuit: string | null;
      country: string | null;
      flag: string | null;
      trackMap: TrackMap | null;
      weather: string;
      lineup: string;
      reminders: string;
      raceStart: BoardTime;
      checkinCloses: BoardTime;
    };

    let hybrid: Hybrid | null = null;
    let roundTitle: string | null = null;

    if (roundId) {
      const { data: roundRow } = await supabase
        .schema("rise_os")
        .from("calendar_rounds")
        .select("name, round_number, circuit, country, flag_emoji, season_number")
        .eq("id", roundId)
        .maybeSingle();

      if (divisionRow && roundRow) {
        const { data: checkins } = await supabase
          .schema("pitboss")
          .from("round_checkins")
          .select("status, driver_id, drivers(display_name, discord_username, discord_id)")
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

        const teamNameById = new Map(teams.map((t) => [t.id, t.name]));
        // Newest seat in THIS division wins if a driver somehow has more than
        // one. A seat on another series' team (W11 F1 and F2 share one roster
        // table) is not this card's team, so it is skipped.
        const teamByDriver = new Map<string, string>();
        for (const r of (rosterRows ?? []) as any[]) {
          if (!divisionTeamIds.has(r.franchise_id)) continue;
          if (!teamByDriver.has(r.driver_id)) {
            teamByDriver.set(r.driver_id, teamNameById.get(r.franchise_id) ?? "No team");
          }
        }

        // A driver with no seat in this division can still be on one of its
        // teams: drivers hold their team's Discord role (W11 F2: "Prema")
        // before any F2 roster seat exists. Read the roles live from the guild
        // first, then from the synced snapshot, and match a role name to one
        // of this division's teams.
        const missingTeam = rows.filter((r) => !teamByDriver.has(r.driver_id as string));
        if (missingTeam.length > 0) {
          const { data: leagueMeta } = await supabase
            .schema("rise_os")
            .from("leagues")
            .select("discord_server_id")
            .eq("id", leagueId)
            .maybeSingle();
          const guildId =
            (leagueMeta as { discord_server_id?: string | null } | null)?.discord_server_id ?? null;
          const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
          const roleNameById = new Map<string, string>();
          if (guildId && token) {
            try {
              const res = await fetch(`${DISCORD_API}/guilds/${guildId}/roles`, {
                headers: { Authorization: `Bot ${token}` },
                next: { revalidate: 300 },
              });
              if (res.ok) {
                for (const role of (await res.json()) as { id: string; name: string }[]) {
                  roleNameById.set(role.id, role.name);
                }
              }
            } catch (err) {
              console.error("[card] guild roles lookup failed:", err);
            }
          }
          const syncedIds = missingTeam.map((r) => r.driver_id as string);
          const { data: syncedRows } = await supabase
            .schema("pitboss")
            .from("driver_leagues")
            .select("driver_id, discord_roles")
            .eq("league_id", leagueId)
            .in("driver_id", syncedIds);
          const syncedRolesByDriver = new Map<string, string[]>();
          for (const row of (syncedRows ?? []) as { driver_id: string; discord_roles: unknown }[]) {
            const list = Array.isArray(row.discord_roles) ? (row.discord_roles as { name?: string }[]) : [];
            syncedRolesByDriver.set(
              row.driver_id,
              list.map((x) => String(x?.name ?? "").trim()).filter(Boolean)
            );
          }
          for (const r of missingTeam) {
            const driver = r.drivers as any;
            const discordId = String(driver?.discord_id ?? "").trim();
            const names: string[] = [];
            if (guildId && token && discordId) {
              try {
                const res = await fetch(`${DISCORD_API}/guilds/${guildId}/members/${discordId}`, {
                  headers: { Authorization: `Bot ${token}` },
                  next: { revalidate: 300 },
                });
                if (res.ok) {
                  const member = (await res.json()) as { roles?: string[] };
                  for (const id of member.roles ?? []) {
                    const nm = roleNameById.get(id);
                    if (nm) names.push(nm);
                  }
                }
              } catch (err) {
                console.error("[card] guild member roles lookup failed:", err);
              }
            }
            names.push(...(syncedRolesByDriver.get(r.driver_id as string) ?? []));
            for (const roleName of names) {
              const hit = teamForRoleName(roleName, teams);
              if (hit) {
                teamByDriver.set(r.driver_id as string, hit.name);
                break;
              }
            }
          }
        }

        // Team names for the roster lines come from every franchise of the
        // league: a driver's seat can sit on a team the division strip leaves
        // out, and "No team" would be wrong for them.
        const allTeamNameById = new Map(
          ((teamRows ?? []) as TeamRow[]).map((t) => [t.id, t.name])
        );
        // The board shows a driver's team as its logo, so each line needs the
        // logo of the team the strip already fetched.
        const logoByTeamName = new Map<string, BoardLogo | null>();
        teams.forEach((t, i) => logoByTeamName.set(t.name, logos[i] ?? null));
        const entries = rows.map((r) => {
          const driver = r.drivers as any;
          const name = noEmoji(driver?.display_name || driver?.discord_username || "Driver");
          const team = teamByDriver.get(r.driver_id as string) ?? "No team";
          return { name, team, logo: logoByTeamName.get(team) ?? null, status: String(r.status) };
        });
        const byTeamName = (a: { team: string; name: string }, b: { team: string; name: string }) =>
          a.team.localeCompare(b.team) || a.name.localeCompare(b.name);
        const linesFor = (status: string): BoardLine[] =>
          entries
            .filter((e) => e.status === status)
            .sort(byTeamName)
            .map((e) => ({ name: noEmoji(e.name), team: noEmoji(e.team), logo: e.logo }));

        // The card shows three responses. A row in any other status (an old
        // tentative row that the migration has not swept yet) still counts as
        // answered, so that driver is not listed as "No Answer Yet".
        const confirmed = linesFor("confirmed");
        const declined = linesFor("declined");
        const reserve = linesFor("reserve");

        // ---- Who has not answered yet ------------------------------------
        // Every seat on the roster (plus the division's reserves) that has no
        // round_checkins row, so a card posted before anyone answers still
        // names the whole field. The season is deliberately not filtered:
        // rosters carry the season they were signed in ("2"), while the
        // calendar round carries its own number (1), and W11's active seats
        // are split across both - filtering matched 3 of its 39 drivers.
        const answered = new Set(driverIds);
        const rosterDivision = ((divisionRow as { roster_division?: string | null })
          .roster_division ?? "")
          .trim()
          .toLowerCase();
        const [seatRes, reserveRes, memberRes] = await Promise.all([
          supabase
            .schema("pitboss")
            .from("franchise_rosters")
            .select("driver_id, franchise_id, division, created_at")
            .eq("league_id", leagueId)
            .is("released_at", null)
            .order("created_at", { ascending: false }),
          supabase
            .schema("pitboss")
            .from("division_reserves")
            .select("driver_id")
            .eq("division_id", divisionRow.id)
            .eq("active", true),
          supabase
            .schema("pitboss")
            .from("division_members")
            .select("driver_id")
            .eq("division_id", divisionRow.id)
            .eq("active", true),
        ]);

        // Newest seat wins, the same rule the check-in embed uses. A member
        // can hold a reserve seat labelled for another division (W11 T1
        // reserves are T2 members), so keep its team from any active seat on
        // a team in this division.
        const anySeatTeam = new Map<string, string | null>();
        for (const r of (seatRes.data ?? []) as any[]) {
          if (r.franchise_id && !divisionTeamIds.has(r.franchise_id)) continue;
          if (!anySeatTeam.has(r.driver_id)) anySeatTeam.set(r.driver_id, r.franchise_id ?? null);
        }
        const seatTeam = new Map<string, string | null>();
        for (const r of (seatRes.data ?? []) as any[]) {
          const label = String(r.division ?? "").trim().toLowerCase();
          if (rosterDivision && label && label !== rosterDivision) continue;
          // A seat on a team outside this division is not part of this field:
          // W11 runs F1 and F2 off one roster table.
          if (r.franchise_id && !divisionTeamIds.has(r.franchise_id)) continue;
          if (!seatTeam.has(r.driver_id)) seatTeam.set(r.driver_id, r.franchise_id ?? null);
        }
        for (const r of [...((reserveRes.data ?? []) as any[]), ...((memberRes.data ?? []) as any[])]) {
          if (!seatTeam.has(r.driver_id)) seatTeam.set(r.driver_id, anySeatTeam.get(r.driver_id) ?? null);
        }

        const pendingIds = [...seatTeam.keys()].filter((id) => !answered.has(id));
        const { data: pendingDrivers } = pendingIds.length
          ? await supabase
              .schema("pitboss")
              .from("drivers")
              .select("id, display_name, discord_username")
              .in("id", pendingIds)
          : { data: [] as any[] };
        const pendingName = new Map<string, string>(
          ((pendingDrivers ?? []) as any[]).map((d) => [
            d.id,
            noEmoji(d.display_name || d.discord_username || "Driver"),
          ])
        );
        const notAnswered: BoardLine[] = pendingIds
          .map((id) => {
            const franchiseId = seatTeam.get(id) ?? null;
            const team =
              (franchiseId ? allTeamNameById.get(franchiseId) : undefined) ?? "No team";
            return {
              name: noEmoji(pendingName.get(id) ?? "Driver"),
              team: noEmoji(team),
              logo: logoByTeamName.get(team) ?? null,
            };
          })
          .sort(byTeamName);

        const countByTeam = new Map<string, number>();
        for (const e of entries) countByTeam.set(e.team, (countByTeam.get(e.team) ?? 0) + 1);
        const strip: BoardTeam[] = teams.map((t, i) => ({
          name: noEmoji(t.name),
          logo: logos[i],
          count: countByTeam.get(t.name) ?? 0,
        }));
        if ((countByTeam.get("No team") ?? 0) > 0) {
          strip.push({ name: "No team", logo: null, count: countByTeam.get("No team")! });
        }

        // Event header: the posted race time and the check-in lock (15 minutes
        // before it), both in the division's own timezone. The relative lines
        // ("in 4 days") are fixed at render time; the card is redrawn on every
        // button press and on each automated reminder.
        const { data: postRow } = await supabase
          .schema("pitboss")
          .from("round_checkin_posts")
          .select("weather_text, ping_delivery, race_time, lineup_text")
          .eq("round_id", roundId)
          .eq("division_id", divisionRow.id)
          .maybeSingle();
        const zone = (divisionRow as { race_timezone?: string | null }).race_timezone || "Europe/London";
        const raceMs = postRow?.race_time ? Date.parse(postRow.race_time) : NaN;
        const lockMs = Number.isNaN(raceMs) ? NaN : raceMs - 15 * 60 * 1000;
        const now = Date.now();

        const clock = (ms: number) =>
          Number.isNaN(ms)
            ? null
            : new Intl.DateTimeFormat("en-GB", {
                timeZone: zone,
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23",
              }).format(new Date(ms));
        // "Sat 19 Dec · GMT"
        const stamp = (ms: number) => {
          if (Number.isNaN(ms)) return null;
          const parts = new Intl.DateTimeFormat("en-GB", {
            timeZone: zone,
            weekday: "short",
            day: "numeric",
            month: "short",
            timeZoneName: "short",
          }).formatToParts(new Date(ms));
          const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
          return `${get("weekday")} ${get("day")} ${get("month")} · ${get("timeZoneName")}`;
        };
        // "in 40 min", "in 3 hours", "in 4 days".
        const relative = (ms: number, past: string) => {
          if (Number.isNaN(ms)) return "TBC";
          const diff = ms - now;
          if (diff <= 0) return past;
          const mins = Math.round(diff / 60000);
          if (mins < 60) return `in ${mins} min`;
          const hours = Math.round(mins / 60);
          if (hours < 36) return `in ${hours} hour${hours === 1 ? "" : "s"}`;
          const days = Math.round(hours / 24);
          return `in ${days} day${days === 1 ? "" : "s"}`;
        };
        const timing = (ms: number, past: string): BoardTime => {
          const time = clock(ms);
          if (!time) return null;
          return { time, relative: relative(ms, past), date: stamp(ms) ?? "" };
        };

        const post = postRow as
          | { weather_text?: string | null; ping_delivery?: string | null; lineup_text?: string | null }
          | null;
        // "W11 Racing Series F1": the league name plus the division's series
        // label (rise_os.league_divisions.series_label). A division without a
        // label shows the league name alone.
        const seriesLabel = (
          (divisionRow as { series_label?: string | null }).series_label ?? ""
        ).trim();
        const seriesName = noEmoji([league?.name ?? "League", seriesLabel].filter(Boolean).join(" "));

        hybrid = {
          seriesName,
          confirmed,
          declined,
          reserve,
          noAnswer: notAnswered,
          teams: strip,
          circuit: noEmoji(roundRow.circuit ?? "") || null,
          country: noEmoji(roundRow.country ?? "") || null,
          flag: null,
          trackMap: trackMapFor(roundRow.circuit),
          weather: noEmoji(post?.weather_text || "TBC"),
          lineup: noEmoji(post?.lineup_text || `Division ${division ?? "—"}`),
          // ping_delivery is stored as raw mentions ("<@&123>"); the header
          // cell shows the role names, or "Role ping" when the lookup fails.
          reminders: await (async () => {
            const raw = (post?.ping_delivery || "Channel only").trim();
            if (/<@&\d+>/.test(raw)) {
              const names = await roleNames(leagueId, raw);
              return names.length > 0 ? noEmoji(names.join(", ")) : "Role ping";
            }
            if (/<@!?\d+>/.test(raw)) return "Member ping";
            return noEmoji(raw);
          })(),
          raceStart: timing(raceMs, "Started"),
          checkinCloses: timing(lockMs, "Locked"),
        };
        roundTitle = noEmoji(`Round ${roundRow.round_number ?? "—"} · ${roundRow.country ?? roundRow.name}`);
      }
    }

    if (hybrid) {
      return renderCheckinBoard({
        seriesName: hybrid.seriesName,
        division,
        roundTitle: roundTitle ?? `${leagueName} check-in`,
        circuit: hybrid.circuit,
        country: hybrid.country,
        flag: hybrid.flag,
        trackMap: hybrid.trackMap,
        weather: hybrid.weather,
        lineup: hybrid.lineup,
        reminders: hybrid.reminders,
        raceStart: hybrid.raceStart,
        checkinCloses: hybrid.checkinCloses,
        confirmed: hybrid.confirmed,
        declined: hybrid.declined,
        reserve: hybrid.reserve,
        noAnswer: hybrid.noAnswer,
        teams: hybrid.teams,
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
              {leagueName}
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
              <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>{leagueName}</div>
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
                    {noEmoji(labelPlain(labels[r.driver_id]))}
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
      .select("driver_id, team_id, track, qualifying_position, finish_position, dnf, fastest_lap, best_lap_seconds, points_earned, quali_time_seconds, race_time_seconds, gap_seconds, estimated_race_seconds, sprint_qualifying_position, sprint_finish_position, sprint_dnf, sprint_fastest_lap, sprint_points_earned")
      .eq("league_id", leagueId)
      .eq("season", season)
      .eq("round", roundNum)
      .limit(500);
    const ids = [...new Set((rows ?? []).map((r: any) => r.driver_id))];
    const labels = await loadDriverLabels(pb, leagueId, ids as string[]);
    const names = Object.fromEntries(
      Object.entries(labels).map(([id, l]) => [id, noEmoji(labelPlain(l))])
    );
    const track = (rows ?? []).find((r: any) => r.track)?.track;
    title = kind === "race" ? "RACE RESULTS" : kind === "sprint" ? "SPRINT RESULTS" : "QUALIFYING";
    subtitle = noEmoji(`Season ${season} · Round ${roundNum}${track ? ` · ${track}` : ""}`);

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
    // Suspended race: the estimated duration is race-level, so read it from
    // whichever row carries it.
    const estRace = list.find((r: any) => r.estimated_race_seconds != null)?.estimated_race_seconds ?? null;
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
              // The estimate is the race's duration, not the winner's time:
              // his penalty seconds are not in it, so say so. No milliseconds
              // either — drop a .000 tail.
              r.finish_position === 1 && estRace != null
                ? `race est. ≈${fmtRace(Number(estRace)).replace(/\.000$/, "")}`
                : "",
            ]
              .filter(Boolean)
              .join(" · "),
            gap: raceGap(r),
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
      const names = Object.fromEntries(
        Object.entries(labels).map(([id, l]) => [id, noEmoji(labelPlain(l))])
      );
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
      const names = Object.fromEntries((teams ?? []).map((t: any) => [t.id, noEmoji(t.name)]));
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
            <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>{leagueName}</div>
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
