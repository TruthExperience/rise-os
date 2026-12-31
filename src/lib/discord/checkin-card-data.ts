// src/lib/discord/checkin-card-data.ts
//
// One loader for everything the text check-in card needs: the division's teams
// (scoped by the division's series label, so F2 shows F2 teams), their logo
// emoji, the team and name of every driver who responded, and the drivers who
// have not responded yet. Every card render path (create, button press,
// Clear/Manage, autopost, reminders) calls this, so the text card shows the
// same thing everywhere.
//
// A driver's team comes from their active roster seat in this division. When
// there is no seat (W11 F2 has roles but no roster seats yet), the driver's
// Discord team role is matched to the division's teams, first live from the
// guild and then from the synced driver_leagues snapshot.
//
// Never throws: a failed lookup leaves that part empty so the card still posts.

import { createAdminClient } from "@/lib/supabase/server";
import { buildCardUrl, dayCacheBuster } from "./card-url";
import { scopeToDivision } from "./division-label";
import { seasonYearFor } from "./season-year";
import { teamEmojiMarks } from "./team-emojis";
import { leagueBotName, whiteLabelBotName } from "./white-label";

const DISCORD_API = process.env.DISCORD_API_BASE ?? "https://discord.com/api/v10";

export type CheckinCardStatus = "confirmed" | "declined" | "reserve";

/** A driver on the roster with no response yet. */
export type CheckinPendingDriver = { name: string; team: string };

export type CheckinCardData = {
  /** Responders grouped by status, as Discord user ids. */
  grouped: Partial<Record<CheckinCardStatus, string[]>>;
  /** Discord user id -> team name (absent when no team is known). */
  teams: Record<string, string>;
  /** Every team in this division, A-Z. */
  allTeams: string[];
  /** Team name -> `<:name:id>` logo emoji. */
  teamEmoji: Record<string, string>;
  /** Discord user id -> display name. */
  driverNames: Record<string, string>;
  /** Active seats and reserves with no response, A-Z by team then name. */
  pending: CheckinPendingDriver[];
  /** League name plus series label, e.g. "W11 Racing Series F2". */
  seriesName: string;
  /** White-label bot name for this league. */
  brandName: string;
  /** Signed URL of the round's circuit outline, shown on the card. */
  trackMapUrl: string | null;
};

const STATUSES: CheckinCardStatus[] = ["confirmed", "declined", "reserve"];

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

type DivisionRow = {
  division_code: string | null;
  series_label: string | null;
  roster_division: string | null;
};

export async function loadCheckinCardData(args: {
  leagueId: string;
  roundId: string;
  divisionId: string;
  seasonNumber?: number | string | null;
  /** false inside the button flow: reuse logo emoji, never upload new ones. */
  ensureEmoji?: boolean;
}): Promise<CheckinCardData> {
  const empty: CheckinCardData = {
    grouped: {},
    teams: {},
    allTeams: [],
    teamEmoji: {},
    driverNames: {},
    pending: [],
    seriesName: "",
    brandName: whiteLabelBotName(undefined),
    trackMapUrl: null,
  };

  try {
    const supabase = createAdminClient();
    const pb = supabase.schema("pitboss");
    const os = supabase.schema("rise_os");

    const [leagueRes, divisionRes, checkinRes, teamRes, seasonYear] = await Promise.all([
      os.from("leagues").select("name, bot_name, discord_server_id").eq("id", args.leagueId).maybeSingle(),
      os
        .from("league_divisions")
        .select("division_code, series_label, roster_division")
        .eq("id", args.divisionId)
        .maybeSingle(),
      pb
        .from("round_checkins")
        .select("status, driver_id, drivers(discord_id, display_name, discord_username)")
        .eq("round_id", args.roundId)
        .eq("division_id", args.divisionId),
      os
        .from("franchises")
        .select("id, name, abbreviation, logo_url, division")
        .eq("league_id", args.leagueId)
        .order("name"),
      seasonYearFor(args.leagueId, args.seasonNumber),
    ]);

    if (checkinRes.error) {
      console.error("[checkin] check-in lookup failed:", checkinRes.error);
    }
    if (teamRes.error) {
      console.error("[checkin] franchise lookup failed:", teamRes.error);
    }

    const league = leagueRes.data as {
      name?: string | null;
      bot_name?: string | null;
      discord_server_id?: string | null;
    } | null;
    const division = divisionRes.data as DivisionRow | null;
    const divisionCode = (division?.division_code ?? "").trim();
    const seriesLabel = (division?.series_label ?? "").trim();
    // The URL and post carry the division code ("T1", "F2"), but franchises
    // are labelled by series ("F1_26", "F2_26"). The series label is what both
    // sides share, so it scopes the card; without it the division code is used.
    const scopeKey = seriesLabel || divisionCode;

    type TeamRow = {
      id: string;
      name: string | null;
      abbreviation: string | null;
      logo_url: string | null;
      division: string | null;
    };
    const teamRows = ((teamRes.data ?? []) as TeamRow[]).filter((t) => !!(t.name ?? "").trim());
    const scoped = scopeToDivision(teamRows, scopeKey, (t) => t.division, seasonYear);
    const teams: { id: string; name: string; abbreviation: string | null; logo_url: string | null }[] = [];
    const seenNames = new Set<string>();
    for (const t of [...scoped].sort((a, b) => String(a.name).localeCompare(String(b.name)))) {
      const name = String(t.name ?? "").trim();
      if (!name || seenNames.has(name)) continue;
      seenNames.add(name);
      teams.push({ id: t.id, name, abbreviation: t.abbreviation ?? null, logo_url: t.logo_url ?? null });
    }
    const allTeams = teams.map((t) => t.name);
    const teamIds = new Set(teams.map((t) => t.id));
    const teamNameById = new Map(teams.map((t) => [t.id, t.name]));

    const guildId = (league?.discord_server_id ?? "").trim() || null;
    const teamEmoji = await teamEmojiMarks(guildId, teams, {
      ensure: args.ensureEmoji !== false,
    });

    // ---- Responders: status groups, names, and Discord id <-> driver id ----
    const grouped: Partial<Record<CheckinCardStatus, string[]>> = {};
    const driverNames: Record<string, string> = {};
    const discordByDriver = new Map<string, string>();
    for (const row of (checkinRes.data ?? []) as any[]) {
      const status = row.status as CheckinCardStatus;
      const driverId = String(row.driver_id ?? "").trim();
      const driver = row.drivers;
      const discordId = String(driver?.discord_id ?? "").trim();
      if (!discordId || !driverId || !STATUSES.includes(status)) continue;
      grouped[status] = grouped[status] ?? [];
      grouped[status]!.push(discordId);
      discordByDriver.set(driverId, discordId);
      const name = String(driver?.display_name || driver?.discord_username || "").trim();
      if (name && !driverNames[discordId]) driverNames[discordId] = name;
    }

    // ---- Team for each responder -----------------------------------------
    const teamByDriver = new Map<string, string>();
    const responderDriverIds = [...discordByDriver.keys()];
    if (responderDriverIds.length > 0) {
      // Newest active seat on one of this division's teams wins.
      const { data: seats } = await pb
        .from("franchise_rosters")
        .select("driver_id, franchise_id, created_at")
        .eq("league_id", args.leagueId)
        .is("released_at", null)
        .in("driver_id", responderDriverIds)
        .order("created_at", { ascending: false });
      for (const r of (seats ?? []) as any[]) {
        if (!teamIds.has(r.franchise_id)) continue;
        if (!teamByDriver.has(r.driver_id)) {
          teamByDriver.set(r.driver_id, teamNameById.get(r.franchise_id)!);
        }
      }

      // No seat in this division: match the driver's Discord team role to one
      // of this division's teams (W11 F2 teams come from roles).
      const missing = responderDriverIds.filter((id) => !teamByDriver.has(id));
      if (missing.length > 0) {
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
            console.error("[checkin] guild roles lookup failed:", err);
          }
        }
        const { data: syncedRows } = await pb
          .from("driver_leagues")
          .select("driver_id, discord_roles")
          .eq("league_id", args.leagueId)
          .in("driver_id", missing);
        const syncedRoles = new Map<string, string[]>();
        for (const row of (syncedRows ?? []) as { driver_id: string; discord_roles: unknown }[]) {
          const list = Array.isArray(row.discord_roles) ? (row.discord_roles as { name?: string }[]) : [];
          syncedRoles.set(
            row.driver_id,
            list.map((x) => String(x?.name ?? "").trim()).filter(Boolean)
          );
        }
        for (const driverId of missing) {
          const discordId = discordByDriver.get(driverId)!;
          const names: string[] = [];
          if (guildId && token) {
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
              console.error("[checkin] guild member roles lookup failed:", err);
            }
          }
          names.push(...(syncedRoles.get(driverId) ?? []));
          for (const roleName of names) {
            const hit = teamForRoleName(roleName, teams);
            if (hit) {
              teamByDriver.set(driverId, hit.name);
              break;
            }
          }
        }
      }
    }
    const teamsByDiscord: Record<string, string> = {};
    for (const [driverId, discordId] of discordByDriver) {
      const team = teamByDriver.get(driverId);
      if (team) teamsByDiscord[discordId] = team;
    }

    // ---- Who has not answered yet ----------------------------------------
    // Every active seat on this division's teams, its active members and its
    // active reserves, that has no round_checkins row. A member can hold a
    // reserve seat labelled for another division (W11 T1 reserves are T2
    // members), so its team comes from any active seat on a team in this
    // division.
    const [seatRes, reserveRes, memberRes] = await Promise.all([
      pb
        .from("franchise_rosters")
        .select("driver_id, franchise_id, division, created_at")
        .eq("league_id", args.leagueId)
        .is("released_at", null)
        .order("created_at", { ascending: false }),
      pb
        .from("division_reserves")
        .select("driver_id")
        .eq("division_id", args.divisionId)
        .eq("active", true),
      pb
        .from("division_members")
        .select("driver_id")
        .eq("division_id", args.divisionId)
        .eq("active", true),
    ]);
    const rosterDivision = (division?.roster_division ?? "").trim().toLowerCase();
    const anySeatTeam = new Map<string, string | null>();
    for (const r of (seatRes.data ?? []) as any[]) {
      if (r.franchise_id && !teamIds.has(r.franchise_id)) continue;
      if (!anySeatTeam.has(r.driver_id)) anySeatTeam.set(r.driver_id, r.franchise_id ?? null);
    }
    const seatTeam = new Map<string, string | null>();
    for (const r of (seatRes.data ?? []) as any[]) {
      const label = String(r.division ?? "").trim().toLowerCase();
      if (rosterDivision && label && label !== rosterDivision) continue;
      if (r.franchise_id && !teamIds.has(r.franchise_id)) continue;
      if (!seatTeam.has(r.driver_id)) seatTeam.set(r.driver_id, r.franchise_id ?? null);
    }
    for (const r of [...((reserveRes.data ?? []) as any[]), ...((memberRes.data ?? []) as any[])]) {
      if (!seatTeam.has(r.driver_id)) seatTeam.set(r.driver_id, anySeatTeam.get(r.driver_id) ?? null);
    }

    const answered = new Set(responderDriverIds);
    const pendingIds = [...seatTeam.keys()].filter((id) => !answered.has(id));
    let pending: CheckinPendingDriver[] = [];
    if (pendingIds.length > 0) {
      const { data: pendingDrivers } = await pb
        .from("drivers")
        .select("id, display_name, discord_username")
        .in("id", pendingIds);
      const nameById = new Map<string, string>(
        ((pendingDrivers ?? []) as any[]).map((d) => [
          d.id,
          String(d.display_name || d.discord_username || "Driver").trim(),
        ])
      );
      pending = pendingIds
        .map((id) => {
          const franchiseId = seatTeam.get(id) ?? null;
          const team = (franchiseId ? teamNameById.get(franchiseId) : undefined) ?? "No team";
          return { name: nameById.get(id) ?? "Driver", team };
        })
        .sort((a, b) => a.team.localeCompare(b.team) || a.name.localeCompare(b.name));
    }

    const seriesName = [String(league?.name ?? "").trim(), seriesLabel].filter(Boolean).join(" ");

    // The circuit outline is rendered by the card route from the round id. It
    // is cached per UTC day, so repeated renders reuse one image URL.
    const trackMapUrl = buildCardUrl(
      {
        kind: "trackmap",
        league_id: args.leagueId,
        season: String(args.seasonNumber ?? ""),
        round: args.roundId,
        division: divisionCode || null,
      },
      dayCacheBuster()
    );

    return {
      grouped,
      teams: teamsByDiscord,
      allTeams,
      teamEmoji,
      driverNames,
      pending,
      seriesName,
      brandName: leagueBotName(league),
      trackMapUrl,
    };
  } catch (err) {
    console.error("[checkin] card data load failed:", err);
    return empty;
  }
}
