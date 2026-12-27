// src/lib/discord/dynasty-panels.ts
//
// Builds the public panel messages for a dynasty and updates the saved panel
// messages in place. Used by the individual panel commands (/league panel,
// coach-panel, history-panel, rankings) and by /panels refresh, which refreshes
// every saved panel for a league in one go.

import type { Dynasty } from "@/lib/dynasty/types";
import { dynastyStateLabel, readBubbleTeams, roleLabel } from "@/lib/dynasty/types";
import {
  getDynasty,
  getLeague,
  listCoachCareers,
  listCoachProfiles,
  listCoaches,
  listFranchiseRecords,
  listLeagueHistory,
  listTeams,
  saveLeaguePanel,
  type FranchiseRecordRow,
  type LeaguePanelRow,
  type Result,
} from "@/lib/dynasty/store";
import {
  coachPanelText,
  competitionPanelText,
  historyPanelText,
  rankingsPanelText,
  sortStandingRows,
  type RankingsRow,
} from "@/lib/dynasty/league-tools";
import { readRankings } from "@/lib/dynasty/team-tools";
import { sportFamilyOf } from "@/lib/games/titles";
import { disputePanelText } from "@/lib/sportsboss/disputes";
import {
  teamSelectionPanelText,
  type TeamSelectionEntry,
} from "@/lib/dynasty/team-admin-tools";
import { getLeagueDisputes } from "@/lib/sportsboss/dispute-data";
import type { GovernanceActor } from "@/lib/sportsboss/data";
import {
  editDynastyMessage,
  postDynastyMessage,
} from "@/lib/discord/dispute-discord";

const PANEL_ROWS = 25;

export const PANEL_LABELS: Record<string, string> = {
  competition: "Competition",
  coach_profiles: "Coach profile",
  league_history: "League history",
  league_rankings: "Rankings",
  dispute_support: "Dispute support",
  team_selection: "Team selection",
};

export async function buildTeamSelectionPanelContent(
  dynasty: Dynasty
): Promise<Result<string>> {
  const [teamsResult, coachesResult] = await Promise.all([
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
  ]);
  if (!teamsResult.ok) return { ok: false, error: teamsResult.error };
  if (!coachesResult.ok) return { ok: false, error: coachesResult.error };

  const coachByTeam = new Map<string, string>();
  for (const coach of coachesResult.value) {
    if (!coach.team_id || coach.status !== "active") continue;
    coachByTeam.set(
      coach.team_id,
      coach.display_name?.trim() || `<@${coach.discord_id}>`
    );
  }
  const entries: TeamSelectionEntry[] = teamsResult.value.map((team) => ({
    name: team.name,
    emoji: team.emoji,
    coach: coachByTeam.get(team.id) ?? null,
  }));
  return {
    ok: true,
    value: teamSelectionPanelText({
      dynastyName: dynasty.name,
      stateLabel: dynastyStateLabel(dynasty),
      teams: entries,
    }),
  };
}

export async function buildCompetitionPanelContent(
  dynasty: Dynasty
): Promise<Result<string>> {
  const [recordsResult, historyResult] = await Promise.all([
    listFranchiseRecords(dynasty.league_id),
    listLeagueHistory(dynasty.id),
  ]);
  if (!recordsResult.ok) return { ok: false, error: recordsResult.error };
  if (!historyResult.ok) return { ok: false, error: historyResult.error };

  const championRow = historyResult.value.find((row) => row.kind === "champion");
  return {
    ok: true,
    value: competitionPanelText({
      dynastyName: dynasty.name,
      stateLabel: dynastyStateLabel(dynasty),
      standings: recordsResult.value,
      rankings: readRankings(dynasty.settings),
      bubble: readBubbleTeams(dynasty.settings),
      champion: championRow
        ? {
            season: championRow.season_number,
            team: championRow.team,
            record: championRow.record,
          }
        : null,
    }),
  };
}

export async function buildCoachPanelContent(dynasty: Dynasty): Promise<Result<string>> {
  const [coachesResult, careersResult, profilesResult] = await Promise.all([
    listCoaches(dynasty.id),
    listCoachCareers(dynasty.id),
    listCoachProfiles(dynasty.id),
  ]);
  if (!coachesResult.ok) return { ok: false, error: coachesResult.error };
  if (!careersResult.ok) return { ok: false, error: careersResult.error };
  if (!profilesResult.ok) return { ok: false, error: profilesResult.error };

  const profiles = new Map(profilesResult.value.map((row) => [row.discord_id, row]));
  const entries = coachesResult.value.map((coach) => ({
    discordId: coach.discord_id,
    name: coach.display_name?.trim() || "Unnamed coach",
    roleLabel: roleLabel(coach.role),
    team: coach.team?.name ?? null,
    profile: profiles.get(coach.discord_id) ?? null,
  }));
  return {
    ok: true,
    value: coachPanelText({
      dynastyName: dynasty.name,
      coaches: entries,
      careers: careersResult.value,
    }),
  };
}

export async function buildHistoryPanelContent(dynasty: Dynasty): Promise<Result<string>> {
  const recordsResult = await listLeagueHistory(dynasty.id);
  if (!recordsResult.ok) return { ok: false, error: recordsResult.error };
  return {
    ok: true,
    value: historyPanelText({
      dynastyName: dynasty.name,
      records: recordsResult.value,
    }),
  };
}

export async function buildRankingsPanelContent(dynasty: Dynasty): Promise<Result<string>> {
  const [leagueResult, recordsResult] = await Promise.all([
    getLeague(dynasty.league_id),
    listFranchiseRecords(dynasty.league_id),
  ]);
  if (!leagueResult.ok) return { ok: false, error: leagueResult.error };
  if (!recordsResult.ok) return { ok: false, error: recordsResult.error };

  const isCfb =
    leagueResult.value !== null && sportFamilyOf(leagueResult.value.sport) === "cfb";
  const saved = readRankings(dynasty.settings);
  const records = recordsResult.value;
  const byKey = new Map<string, FranchiseRecordRow>();
  for (const row of records) {
    byKey.set(row.name.trim().toLowerCase(), row);
    if (row.abbreviation) byKey.set(row.abbreviation.trim().toLowerCase(), row);
  }

  let rows: RankingsRow[];
  if (saved.length > 0) {
    rows = saved.slice(0, PANEL_ROWS).map((name) => {
      const match = byKey.get(name.trim().toLowerCase());
      return { name, wins: match?.wins ?? undefined, losses: match?.losses ?? undefined };
    });
  } else {
    rows = sortStandingRows(records)
      .slice(0, PANEL_ROWS)
      .map((row) => ({ name: row.name, wins: row.wins, losses: row.losses }));
  }

  return {
    ok: true,
    value: rankingsPanelText({
      dynastyName: dynasty.name,
      isCfb,
      rows,
      fromSavedList: saved.length > 0,
    }),
  };
}

export async function buildDisputeSupportPanelContent(
  leagueId: string,
  actor: GovernanceActor
): Promise<Result<string>> {
  const loaded = await getLeagueDisputes(leagueId, actor);
  if (!loaded.ok) return { ok: false, error: loaded.error };
  const data = loaded.value;

  const recent = data.disputes
    .filter((d) => d.status === "resolved" || d.status === "dismissed")
    .sort((a, b) => (b.decided_at ?? "").localeCompare(a.decided_at ?? ""))
    .slice(0, 3)
    .map((d) => ({
      disputeNumber: d.dispute_number,
      title: d.title,
      status: d.status,
      decision: d.decision,
    }));
  const dynastyResult = await getDynasty(leagueId);
  const rules =
    dynastyResult.ok && dynastyResult.value ? readRulesTextSafe(dynastyResult.value.settings) : "";
  return {
    ok: true,
    value: disputePanelText({
      leagueName: data.league.name,
      counts: data.counts,
      recent,
      rules,
    }),
  };
}

function readRulesTextSafe(settings: Record<string, unknown> | null | undefined): string {
  const raw = settings?.rules_text;
  return typeof raw === "string" ? raw.trim().slice(0, 2000) : "";
}

/** The panel content for one saved panel kind, or null for an unknown kind. */
export async function buildPanelContent(
  panelKind: string,
  dynasty: Dynasty,
  actor: GovernanceActor
): Promise<Result<string | null>> {
  switch (panelKind) {
    case "competition":
      return buildCompetitionPanelContent(dynasty);
    case "coach_profiles":
      return buildCoachPanelContent(dynasty);
    case "league_history":
      return buildHistoryPanelContent(dynasty);
    case "league_rankings":
      return buildRankingsPanelContent(dynasty);
    case "dispute_support":
      return buildDisputeSupportPanelContent(dynasty.league_id, actor);
    case "team_selection":
      return buildTeamSelectionPanelContent(dynasty);
    default:
      return { ok: true, value: null };
  }
}

/**
 * Edits a saved panel message in place. When Discord says the message is gone
 * (404), posts a new one in the same channel and saves its id.
 */
export async function updateSavedPanel(
  panel: LeaguePanelRow,
  content: string
): Promise<{ ok: true; action: "refreshed" | "reposted" } | { ok: false; error: string }> {
  const edited = await editDynastyMessage(panel.channel_id, panel.message_id, content);
  if (edited.ok) return { ok: true, action: "refreshed" };
  if (edited.status !== 404) return { ok: false, error: edited.error };

  const posted = await postDynastyMessage(panel.channel_id, content);
  if (!posted.ok) return { ok: false, error: posted.error };
  const saved = await saveLeaguePanel({
    leagueId: panel.league_id,
    panelKind: panel.panel_kind,
    channelId: panel.channel_id,
    messageId: posted.messageId,
  });
  if (!saved.ok) {
    return { ok: false, error: `Reposted in <#${panel.channel_id}>, but could not save the new message id: ${saved.error}` };
  }
  return { ok: true, action: "reposted" };
}
