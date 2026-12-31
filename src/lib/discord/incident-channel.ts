import { createAdminClient } from "@/lib/supabase/server";
import {
  divisionForDiscordChannel,
  fetchGuildChannels,
  type DivisionChannelRow,
} from "@/lib/pitboss/autoProvisionGuild";

// Which channel is "the incident channel" for a given incident?
//
// Leagues with tiers keep one incident channel per division, stored on
// rise_os.league_divisions.discord_incident_channel_id (set with
// `/division link code:T1 incident_channel:#...`). The division is resolved
// from the channel where the incident was opened first (a division's general
// chat or report channel), then from the accused driver's active division
// (falling back to the reporter's). If none gives a division, or that
// division has no channel, the league-wide
// rise_os.leagues.discord_incident_channel_id (/setup reports_channel) is used.
// A league default that is another division's own channel is ignored.
//
// Never throws; returns the fallback on any lookup problem.
// Channel where a /steward report is being filed in this process, keyed by
// "leagueId:discordUserId". Lets the first announcement pick the source
// channel's division before reported_channel_id is saved on the incident.
const pendingReportChannels = new Map<string, string>();

export function rememberReportChannel(leagueId: string, discordUserId: string, channelId: string) {
  pendingReportChannels.set(`${leagueId}:${discordUserId}`, channelId);
}

export function forgetReportChannel(leagueId: string, discordUserId: string) {
  pendingReportChannels.delete(`${leagueId}:${discordUserId}`);
}

export function resolveIncidentChannel(
  leagueId: string,
  incidentId: string,
  leagueDefault: string | null | undefined
): Promise<string | null> {
  return resolveDivisionChannel(leagueId, incidentId, "discord_incident_channel_id", leagueDefault);
}

// Same lookup for the transcript archive channel
// (rise_os.league_divisions.discord_transcript_channel_id, falling back to
// rise_os.leagues.discord_transcript_channel_id).
export function resolveTranscriptChannel(
  leagueId: string,
  incidentId: string,
  leagueDefault: string | null | undefined
): Promise<string | null> {
  return resolveDivisionChannel(leagueId, incidentId, "discord_transcript_channel_id", leagueDefault);
}

// Same lookup for the verdicts channel
// (rise_os.league_divisions.discord_verdict_channel_id). Returns null when
// the division has none, so the caller can fall back to the incident channel.
export function resolveVerdictChannel(
  leagueId: string,
  incidentId: string,
  leagueDefault: string | null | undefined
): Promise<string | null> {
  return resolveDivisionChannel(leagueId, incidentId, "discord_verdict_channel_id", leagueDefault);
}

async function resolveDivisionChannel(
  leagueId: string,
  incidentId: string,
  column: "discord_incident_channel_id" | "discord_transcript_channel_id" | "discord_verdict_channel_id",
  leagueDefault: string | null | undefined
): Promise<string | null> {
  const fallback = leagueDefault ?? null;
  try {
    const supabase = createAdminClient();

    const { data: incident } = await supabase
      .schema("pitboss")
      .from("incidents")
      .select("accused_driver_id, reported_by, reported_channel_id")
      .eq("id", incidentId)
      .maybeSingle();
    if (!incident) return fallback;

    const { data: divisionRows } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select(
        "id, division_code, division_name, discord_category_id, discord_checkin_channel_id, discord_incident_channel_id, discord_transcript_channel_id, discord_verdict_channel_id"
      )
      .eq("league_id", leagueId);
    const divisions = (divisionRows ?? []) as DivisionChannelRow[];

    // A division's own channel must not be used as the league-wide fallback.
    const divisionOwned = new Set<string>();
    for (const d of divisions) {
      for (const key of [
        "discord_checkin_channel_id",
        "discord_incident_channel_id",
        "discord_transcript_channel_id",
        "discord_verdict_channel_id",
      ] as const) {
        const id = d[key];
        if (id) divisionOwned.add(id);
      }
    }
    const safeFallback = fallback && !divisionOwned.has(fallback) ? fallback : null;

    // 1. The channel where the incident was opened. If it sits in a
    // division's general chat or report channels, that division wins.
    let reportedChannelId = incident.reported_channel_id as string | null | undefined;
    if (!reportedChannelId && incident.reported_by) {
      const { data: reporter } = await supabase
        .schema("pitboss")
        .from("drivers")
        .select("discord_id")
        .eq("id", incident.reported_by)
        .maybeSingle();
      const discordId = reporter?.discord_id as string | null | undefined;
      if (discordId) {
        reportedChannelId = pendingReportChannels.get(`${leagueId}:${discordId}`) ?? null;
      }
    }
    if (reportedChannelId && divisions.length > 0) {
      const { data: league } = await supabase
        .schema("rise_os")
        .from("leagues")
        .select("discord_server_id")
        .eq("id", leagueId)
        .maybeSingle();
      const guildId = league?.discord_server_id as string | null | undefined;
      if (guildId) {
        const channels = await fetchGuildChannels(guildId);
        if (channels) {
          const divisionId = divisionForDiscordChannel(divisions, channels, reportedChannelId);
          const division = divisionId ? divisions.find((d) => d.id === divisionId) : null;
          const channel = (division as Record<string, string | null> | null | undefined)?.[column];
          if (channel) return channel;
        }
      }
    }

    // 2. Accused first, then reporter.
    for (const driverId of [incident.accused_driver_id, incident.reported_by]) {
      if (!driverId) continue;

      const { data: member } = await supabase
        .schema("pitboss")
        .from("division_members")
        .select("division_id")
        .eq("driver_id", driverId)
        .eq("league_id", leagueId)
        .eq("active", true)
        .maybeSingle();
      if (!member) continue;

      const division = divisions.find((d) => d.id === member.division_id);
      const channel = (division as Record<string, string | null> | null | undefined)?.[column];
      if (channel) return channel;
    }
    return safeFallback;
  } catch (err) {
    console.error("[incident-channel] resolve failed:", err);
    return fallback;
  }
}
