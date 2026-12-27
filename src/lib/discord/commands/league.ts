// src/lib/discord/commands/league.ts
//
// Staff league tools on the Rise Dynasty bot:
//
//   /league audit-log      [limit:N]   recent recorded changes for this dynasty
//   /league backup-create  [label:…]   timestamped backup of all dynasty data
//   /league backup-list    [limit:N]   recent backups
//   /league champion       team:… [season:N] [runner_up:…] [record:…] [notes:…]
//   /league history-record kind:… team:… [label:…] [season:N] [notes:…]
//   /league coach-career   coach:@user team:… [seasons:…] [wins:N] [losses:N] [titles:N] [notes:…]
//   /league coach-legacy   [limit:N]
//   /league coach-panel                post or refresh the public coach profile panel
//   /league history-panel              post or refresh the public league history panel
//   /league offseason-review  [team:…] [limit:N]   preview growth and signed recruits
//   /league offseason-advance [team:…]             apply growth in the off-season
//   /league panel                      post or refresh the public competition panel
//   /league player-history-audit [limit:N]         check drafts, awards, history, growth
//   /league rankings          [limit:N]            publish Top 25 (CFB) or league rankings
//   /league recruit-prospect  team:… name:… position:… [stars:…] [status:…] …
//   /league report            home:… away:… home_score:… away_score:… [week:…]
//                             or report:R-001 [decision:approve|reject] (staff)
//   /league result            home:… away:… home_score:… away_score:… [week:…]
//   /league roster-audit      [team:…] [limit:N]   check roster and recruiting data
//   /league roster-player     name:… [team:…] [position:…] [class_year:…] [ovr:…] …
//   /league schedule          [team:…] [week:N]     current season schedule and completion
//   /league schedule-add      home:… away:… [week:N]
//   /league schedule-generate [start_week:N] [weeks:N]  no-rematch round-robin
//   /league season-audit      [limit:N]            check schedule and results
//   /league season-status                          phase, completion and readiness
//   /league standings         [limit:N]            standings from recorded final scores
//   /league-admin conference-set team:… conference:…
//   /league-admin playoff-bracket                  current season playoff bracket
//   /league-admin playoff-qualify [teams:…]        pick conference champs + at-large
//   /league-admin playoff-setup  [reset:bool]      create or reset the bracket
//   /league-admin playoff-result home:… away:… home_score:… away_score:…
//   /league-admin season-close   [force:bool]      record champion, open off-season
//   /league-admin season-start   [weeks:N]         open the next season
//
// Batch 9 handlers at the end of this file use the same dynasty state machine
// as /season and /league: playoff_field settings, bracketRound, openPlayoffRound,
// applyDynastyState, startSeason and league history.
// Staff means dynasty commissioners and admins, league owners, co-owners and
// commissioners, and Discord server admins (canManageDynasty). Commands answer
// ephemerally; the public panels (`panel`, `rankings`, `coach-panel`,
// `history-panel`) post or edit a public message in the channel. Backups are
// read-only snapshots: nothing is deleted or rewritten. Definitions live in
// src/lib/discord/dynasty-commands.ts.

import { registerCommand, type CommandContext } from "./registry";
import {
  applyDynastyState,
  createDynastyBackup,
  createScoreReport,
  getCoach,
  getDynasty,
  getLeague,
  getLeaguePanel,
  getScoreReport,
  listCoachCareers,
  listCoachProfiles,
  listCoaches,
  listDynastyAudit,
  listDynastyBackups,
  listFranchiseRecords,
  listLeagueHistory,
  listReady,
  listScoreReports,
  listTeams,
  logDynastyChange,
  parseTeamNames,
  resolveTeam,
  reviewScoreReport,
  saveCoachCareer,
  saveLeagueHistoryRecord,
  saveLeaguePanel,
  setTeamConference,
  type FranchiseRecordRow,
} from "@/lib/dynasty/store";
import {
  CAREER_NOTES_MAX,
  CAREER_SEASONS_MAX,
  HISTORY_LABEL_MAX,
  HISTORY_NOTES_MAX,
  REPORT_NOTE_MAX,
  REPORT_SCORE_MAX,
  auditPlayerHistory,
  auditRoster,
  auditSeasonSchedule,
  careerRecordLabel,
  cleanLeagueText,
  coachPanelText,
  competitionPanelText,
  formatReportNumber,
  historyKindLabel,
  historyPanelText,
  minimumScheduleWeeks,
  normalizeHistoryKind,
  parseCount,
  parseReportNumber,
  qualifyPlayoffTeams,
  rankCoachLegacy,
  rankingsPanelText,
  roundRobinSchedule,
  scoreReportStatusLabel,
  scoreReportText,
  sortStandingRows,
  type RankingsRow,
} from "@/lib/dynasty/league-tools";
import {
  dynastyStateLabel,
  dynastyStateOf,
  playoffFieldOf,
  readBubbleTeams,
  roleLabel,
  type Dynasty,
} from "@/lib/dynasty/types";
import { readRankings, summarizeReadiness } from "@/lib/dynasty/team-tools";
import {
  addWeekFixtures,
  bowlCalendarWeeks,
  bracketRound,
  calendarWeekFor,
  clearPlayoffGames,
  ensureSeasonId,
  findSeasonId,
  findWeekGame,
  indexFranchises,
  isResolved,
  labelForWeek,
  listFranchises,
  listWeekLabels,
  openPlayoffRound,
  playoffCalendarWeeks,
  readGamesForWeeks,
  readStandings,
  seedTeams,
  setGameScore,
  winnerOf,
  type FranchiseRef,
  type RoundResult,
  type ScheduleGame,
  type WeekLabel,
} from "@/lib/dynasty/schedule";
import { nextAdvanceLabel, seasonConfig, startSeason } from "@/lib/dynasty/season";
import { sportFamilyOf, sportLabel } from "@/lib/games/titles";
import { canManageDynasty } from "./dynasty-access";
import { sportsBossActorFor } from "./sportsboss-actor";
import {
  applyDevelopment,
  getLeagueDevelopment,
  saveRosterPlayer,
} from "@/lib/sportsboss/development-data";
import { getLeagueScouting, saveRecruitProspect } from "@/lib/sportsboss/scouting-data";
import { PROSPECT_STATUS_LABELS } from "@/lib/sportsboss/scouting";
import { loadPlayerHistoryAudit, loadRosterAudit } from "@/lib/sportsboss/league-audit-data";
import {
  deleteDynastyMessage,
  editDynastyMessage,
  postDynastyMessage,
} from "@/lib/discord/dispute-discord";

const DISCORD_MAX = 2000;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/league`.";

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function stringOption(ctx: CommandContext, name: string): string {
  const raw = ctx.options[name];
  return typeof raw === "string" ? raw.trim() : "";
}

function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isInteger(value) ? value : null;
}

function limitOption(ctx: CommandContext): number {
  const requested = intOption(ctx, "limit");
  if (requested === null || requested < 1) return DEFAULT_LIMIT;
  return Math.min(requested, MAX_LIMIT);
}

/** The season option, or the dynasty's current season when it is not given. */
function seasonOption(ctx: CommandContext, fallback: number): number | null {
  if (ctx.options.season === undefined || ctx.options.season === null || ctx.options.season === "") {
    return fallback;
  }
  const season = intOption(ctx, "season");
  return season !== null && season >= 1 && season <= 100 ? season : null;
}

function hasOption(ctx: CommandContext, name: string): boolean {
  return ctx.options[name] !== undefined && ctx.options[name] !== null && ctx.options[name] !== "";
}

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

function seconds(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000);
}

// ─── /league audit-log ──────────────────────────────────────────────────

registerCommand("league_audit-log", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const limit = limitOption(ctx);
  const rowsResult = await listDynastyAudit(dynasty.id, limit);
  if (!rowsResult.ok) return say(rowsResult.error);
  const rows = rowsResult.value;

  const lines = [`🧾 **${dynasty.name} — audit log**`];
  if (rows.length === 0) {
    lines.push(
      "",
      "No recorded changes yet.",
      "Changes from now on — dynasty settings, coaches, teams, season — appear here. Week advances are in `/advance-audit`."
    );
    return say(lines.join("\n"));
  }

  for (const row of rows) {
    const who = row.actor_discord_id ? ` · <@${row.actor_discord_id}>` : "";
    lines.push(`<t:${seconds(row.created_at)}:R> · **${row.action}** — ${row.summary}${who}`);
  }
  lines.push("", `Newest first. Showing ${rows.length} of up to ${MAX_LIMIT}. Week advances: \`/advance-audit\`.`);
  return say(lines.join("\n"));
});

// ─── /league backup-create ──────────────────────────────────────────────

registerCommand("league_backup-create", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const label = stringOption(ctx, "label") || null;
  const actorName = ctx.resolvedUsers[ctx.discordUserId]?.username ?? null;

  const saved = await createDynastyBackup({
    dynasty,
    actorDiscordId: ctx.discordUserId,
    actorName,
    label,
  });
  if (!saved.ok) return say(saved.error);
  const backup = saved.value;

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.backup",
    summary: `Created backup ${backup.id.slice(0, 8)}${backup.label ? ` (${backup.label})` : ""}`,
    actorDiscordId: ctx.discordUserId,
    actorName,
  });

  return say(
    [
      `💾 **Backup saved for ${dynasty.name}**`,
      `**Id** — \`${backup.id.slice(0, 8)}\``,
      `**Label** — ${backup.label ?? "—"}`,
      `**At** — <t:${seconds(backup.created_at)}:f>`,
      `**Contains** — ${backup.team_count} teams · ${backup.coach_count} coaches · ${backup.ready_count} ready marks`,
      "",
      "The backup is a copy of the dynasty row, teams, coaches and ready marks. `/league backup-list` shows recent backups.",
    ].join("\n")
  );
});

// ─── /league backup-list ────────────────────────────────────────────────

registerCommand("league_backup-list", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const limit = limitOption(ctx);
  const rowsResult = await listDynastyBackups(dynasty.id, limit);
  if (!rowsResult.ok) return say(rowsResult.error);
  const rows = rowsResult.value;

  const lines = [`💾 **${dynasty.name} — backups**`];
  if (rows.length === 0) {
    lines.push(
      "",
      "No backups yet. A staff member can run `/league backup-create` to save one."
    );
    return say(lines.join("\n"));
  }

  for (const row of rows) {
    const label = row.label ? ` · ${row.label}` : "";
    const by = row.created_by_discord_id ? ` · by <@${row.created_by_discord_id}>` : "";
    lines.push(
      `• <t:${seconds(row.created_at)}:f> · \`${row.id.slice(0, 8)}\`${label} · ${row.team_count} teams, ${row.coach_count} coaches${by}`
    );
  }
  return say(lines.join("\n"));
});

// ─── /league champion ───────────────────────────────────────────────────

registerCommand("league_champion", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const rawTeam = stringOption(ctx, "team");
  if (!rawTeam) return say("Give the champion's team name.");
  const team = await resolveTeam(dynasty.id, rawTeam);
  if (!team.ok) return say(team.error);

  const season = seasonOption(ctx, dynasty.season_number);
  if (season === null) return say("Season must be a whole number from 1 to 100.");

  let runnerUp: string | null = null;
  const rawRunnerUp = stringOption(ctx, "runner_up");
  if (rawRunnerUp) {
    const resolved = await resolveTeam(dynasty.id, rawRunnerUp);
    runnerUp = resolved.ok ? resolved.value.name : cleanLeagueText(rawRunnerUp, 60);
  }

  const record = cleanLeagueText(stringOption(ctx, "record"), 20);
  const notes = cleanLeagueText(stringOption(ctx, "notes"), HISTORY_NOTES_MAX);

  const saved = await saveLeagueHistoryRecord({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    kind: "champion",
    seasonNumber: season,
    label: "",
    team: team.value.name,
    runnerUp,
    record,
    notes,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.champion",
    summary: `Season ${season} champion: ${team.value.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  const lines = [
    `🏆 **${dynasty.name} — Season ${season} champion**`,
    `**Champion** — ${team.value.name}`,
  ];
  if (runnerUp) lines.push(`**Runner-up** — ${runnerUp}`);
  if (record) lines.push(`**Record** — ${record}`);
  if (notes) lines.push(`**Notes** — ${notes}`);
  lines.push("", "Publish the full history in the channel with `/league history-panel`.");
  return say(lines.join("\n"));
});

// ─── /league history-record ─────────────────────────────────────────────

registerCommand("league_history-record", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const kind = normalizeHistoryKind(stringOption(ctx, "kind"));
  if (!kind) {
    return say("Kind must be champion, conference, division, award or other.");
  }

  const rawTeam = stringOption(ctx, "team");
  if (!rawTeam) return say("Give the team for this history record.");
  const team = await resolveTeam(dynasty.id, rawTeam);
  if (!team.ok) return say(team.error);

  const season = seasonOption(ctx, dynasty.season_number);
  if (season === null) return say("Season must be a whole number from 1 to 100.");

  const label = cleanLeagueText(stringOption(ctx, "label"), HISTORY_LABEL_MAX);
  if ((kind === "conference" || kind === "division" || kind === "award") && !label) {
    return say(
      `Give a label for the ${historyKindLabel(kind).toLowerCase()} — for example \`label:SEC\` or \`label:Heisman\`.`
    );
  }
  const notes = cleanLeagueText(stringOption(ctx, "notes"), HISTORY_NOTES_MAX);

  const saved = await saveLeagueHistoryRecord({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    kind,
    seasonNumber: season,
    label: kind === "champion" ? "" : label,
    team: team.value.name,
    notes,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });
  if (!saved.ok) return say(saved.error);

  const what = `${historyKindLabel(kind)}${label && kind !== "champion" ? ` (${label})` : ""}`;
  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.history",
    summary: `Season ${season} ${what}: ${team.value.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `📜 **Record saved for ${dynasty.name}**`,
      `**Season** — ${season}`,
      `**Record** — ${what}`,
      `**Team** — ${team.value.name}`,
      ...(notes ? [`**Notes** — ${notes}`] : []),
      "",
      "Refresh the public list with `/league history-panel`.",
    ].join("\n")
  );
});

// ─── /league coach-career ───────────────────────────────────────────────

registerCommand("league_coach-career", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const coachDiscordId = stringOption(ctx, "coach");
  if (!coachDiscordId) return say("Choose a coach with the `coach` option.");

  const coachesResult = await listCoaches(dynasty.id);
  if (!coachesResult.ok) return say(coachesResult.error);
  const coach = coachesResult.value.find((c) => c.discord_id === coachDiscordId);
  if (!coach) {
    return say(
      "That person isn't an active coach in this dynasty. Registered coaches are listed in `/dynasty members`."
    );
  }

  const rawTeam = stringOption(ctx, "team");
  if (!rawTeam) return say("Give the team for this career tenure.");
  const resolvedTeam = await resolveTeam(dynasty.id, rawTeam);
  const teamName = resolvedTeam.ok ? resolvedTeam.value.name : cleanLeagueText(rawTeam, 60);
  if (!teamName) return say("Give the team for this career tenure.");

  const winsOption = hasOption(ctx, "wins") ? parseCount(ctx.options.wins) : null;
  const lossesOption = hasOption(ctx, "losses") ? parseCount(ctx.options.losses) : null;
  const titlesOption = hasOption(ctx, "titles") ? parseCount(ctx.options.titles, 100) : null;
  if (hasOption(ctx, "wins") && winsOption === null) {
    return say("Wins must be a whole number from 0 to 1000.");
  }
  if (hasOption(ctx, "losses") && lossesOption === null) {
    return say("Losses must be a whole number from 0 to 1000.");
  }
  if (hasOption(ctx, "titles") && titlesOption === null) {
    return say("Titles must be a whole number from 0 to 100.");
  }

  const careersResult = await listCoachCareers(dynasty.id);
  if (!careersResult.ok) return say(careersResult.error);
  const existing = careersResult.value.find(
    (row) =>
      row.coach_discord_id === coachDiscordId &&
      row.team.toLowerCase() === teamName.toLowerCase()
  );

  const seasons = hasOption(ctx, "seasons")
    ? cleanLeagueText(ctx.options.seasons, CAREER_SEASONS_MAX)
    : existing?.seasons ?? null;
  const wins = winsOption ?? existing?.wins ?? 0;
  const losses = lossesOption ?? existing?.losses ?? 0;
  const titles = titlesOption ?? existing?.titles ?? 0;
  const notes = hasOption(ctx, "notes")
    ? cleanLeagueText(ctx.options.notes, CAREER_NOTES_MAX)
    : existing?.notes ?? null;

  const coachName =
    coach.display_name?.trim() ||
    ctx.resolvedUsers[coachDiscordId]?.username ||
    `<@${coachDiscordId}>`;

  const saved = await saveCoachCareer({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    coachDiscordId,
    coachName,
    team: teamName,
    seasons,
    wins,
    losses,
    titles,
    notes,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.coach-career",
    summary: `Coach career for ${coachName}: ${teamName} ${careerRecordLabel(wins, losses, titles)}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `📋 **Career tenure saved**`,
      `**Coach** — ${coachName}`,
      `**Team** — ${teamName}`,
      `**Record** — ${careerRecordLabel(wins, losses, titles)}`,
      ...(seasons ? [`**Seasons** — ${seasons}`] : []),
      ...(notes ? [`**Notes** — ${notes}`] : []),
      "",
      "See the ranking with `/league coach-legacy` and publish it with `/league coach-panel`.",
    ].join("\n")
  );
});

// ─── /league coach-legacy ───────────────────────────────────────────────

registerCommand("league_coach-legacy", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const [coachesResult, careersResult] = await Promise.all([
    listCoaches(dynasty.id),
    listCoachCareers(dynasty.id),
  ]);
  if (!coachesResult.ok) return say(coachesResult.error);
  if (!careersResult.ok) return say(careersResult.error);

  const { ranked, unranked } = rankCoachLegacy(coachesResult.value, careersResult.value);
  if (ranked.length === 0) {
    return say(
      "No coach careers are recorded yet. Staff can add one with `/league coach-career coach:@user team:… wins:… losses:…`."
    );
  }

  const limit = limitOption(ctx);
  const lines = [`🏅 **${dynasty.name} — coach legacy**`];
  ranked.slice(0, limit).forEach((entry, index) => {
    const bits = [
      careerRecordLabel(entry.wins, entry.losses, entry.titles),
      entry.teams.join(", "),
    ];
    if (entry.seasons.length > 0) bits.push(entry.seasons.join(", "));
    lines.push(`${index + 1}. **${entry.name}** — ${bits.filter(Boolean).join(" · ")}`);
  });
  if (ranked.length > limit) lines.push(`…and ${ranked.length - limit} more.`);
  if (unranked.length > 0) {
    lines.push("", `No recorded career yet: ${unranked.map((coach) => coach.name).join(", ")}.`);
  }
  lines.push("", "Ranked by titles, then win percentage, then wins.");
  return say(lines.join("\n"));
});

// ─── Saved panels ───────────────────────────────────────────────────────

async function publishPanel(
  ctx: CommandContext,
  dynasty: Dynasty,
  panelKind: string,
  content: string,
  label: string
): Promise<string> {
  if (!ctx.channelId) {
    return `Run this in the channel where the ${label} panel should live.`;
  }

  const saved = await getLeaguePanel(dynasty.league_id, panelKind);
  if (!saved.ok) return saved.error;
  const panel = saved.value;

  let messageId: string | null = null;
  let action = "posted";

  if (panel && panel.channel_id === ctx.channelId) {
    const edited = await editDynastyMessage(panel.channel_id, panel.message_id, content);
    if (edited.ok) {
      messageId = panel.message_id;
      action = "refreshed";
    } else if (edited.status === 404) {
      // Someone deleted the saved panel message: post a new one.
      const posted = await postDynastyMessage(ctx.channelId, content);
      if (!posted.ok) return `Could not post the panel: ${posted.error}`;
      messageId = posted.messageId;
    } else {
      return `Could not refresh the panel: ${edited.error}`;
    }
  } else {
    const posted = await postDynastyMessage(ctx.channelId, content);
    if (!posted.ok) return `Could not post the panel: ${posted.error}`;
    messageId = posted.messageId;
    if (panel) {
      // The panel moved to a new channel; remove the old one (best effort).
      await deleteDynastyMessage(panel.channel_id, panel.message_id);
    }
  }

  const stored = await saveLeaguePanel({
    leagueId: dynasty.league_id,
    panelKind,
    channelId: ctx.channelId,
    messageId,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });
  if (!stored.ok) {
    return `The panel was ${action}, but could not be saved: ${stored.error}`;
  }

  return `✅ ${label} panel ${action} in <#${ctx.channelId}>. Run this command again to refresh it.`;
}

// ─── /league coach-panel ────────────────────────────────────────────────

registerCommand("league_coach-panel", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const [coachesResult, careersResult, profilesResult] = await Promise.all([
        listCoaches(dynasty.id),
        listCoachCareers(dynasty.id),
        listCoachProfiles(dynasty.id),
      ]);
      if (!coachesResult.ok) return { content: coachesResult.error };
      if (!careersResult.ok) return { content: careersResult.error };
      if (!profilesResult.ok) return { content: profilesResult.error };

      const profiles = new Map(profilesResult.value.map((row) => [row.discord_id, row]));
      const entries = coachesResult.value.map((coach) => ({
        discordId: coach.discord_id,
        name: coach.display_name?.trim() || "Unnamed coach",
        roleLabel: roleLabel(coach.role),
        team: coach.team?.name ?? null,
        profile: profiles.get(coach.discord_id) ?? null,
      }));
      const content = coachPanelText({
        dynastyName: dynasty.name,
        coaches: entries,
        careers: careersResult.value,
      });

      const result = await publishPanel(ctx, dynasty, "coach_profiles", content, "Coach profile");
      if (result.startsWith("✅")) {
        await logDynastyChange({
          dynastyId: dynasty.id,
          leagueId: dynasty.league_id,
          action: "league.coach-panel",
          summary: "Posted or refreshed the coach profile panel",
          actorDiscordId: ctx.discordUserId,
          actorName: actorName(ctx),
        });
      }
      return { content: result };
    },
  };
});

// ─── /league history-panel ──────────────────────────────────────────────

registerCommand("league_history-panel", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const recordsResult = await listLeagueHistory(dynasty.id);
      if (!recordsResult.ok) return { content: recordsResult.error };

      const content = historyPanelText({
        dynastyName: dynasty.name,
        records: recordsResult.value,
      });

      const result = await publishPanel(ctx, dynasty, "league_history", content, "League history");
      if (result.startsWith("✅")) {
        await logDynastyChange({
          dynastyId: dynasty.id,
          leagueId: dynasty.league_id,
          action: "league.history-panel",
          summary: "Posted or refreshed the league history panel",
          actorDiscordId: ctx.discordUserId,
          actorName: actorName(ctx),
        });
      }
      return { content: result };
    },
  };
});

// ─── Franchise and week helpers (score commands) ────────────────────────

type FranchiseResult = { ok: true; value: FranchiseRef } | { ok: false; error: string };

async function resolveFranchise(leagueId: string, query: string): Promise<FranchiseResult> {
  const list = await listFranchises(leagueId);
  if (!list.ok) return { ok: false, error: list.error };
  const franchises = list.value;
  if (franchises.length === 0) {
    return {
      ok: false,
      error: "This league has no franchises yet. Add them in the Rise OS app first.",
    };
  }
  const q = query.replace(/\s+/g, " ").trim().toLowerCase();
  const exact =
    franchises.find((f) => f.name.toLowerCase() === q) ??
    franchises.find((f) => (f.abbreviation ?? "").toLowerCase() === q);
  if (exact) return { ok: true, value: exact };
  const starts = franchises.filter((f) => f.name.toLowerCase().startsWith(q));
  if (starts.length === 1) return { ok: true, value: starts[0] };
  const contains = franchises.filter((f) => f.name.toLowerCase().includes(q));
  if (contains.length === 1) return { ok: true, value: contains[0] };
  const sample = franchises.slice(0, 12).map((f) => f.name).join(", ");
  return {
    ok: false,
    error:
      contains.length > 1
        ? `"${query}" matches ${contains.map((f) => f.name).join(", ")}. Use the full name.`
        : `No team called "${query}" in this league's franchises. Teams: ${sample}${franchises.length > 12 ? `, … (${franchises.length} total)` : ""}`,
  };
}

/** The `week` option, or the dynasty's current playing week when omitted. */
function weekForCommand(
  ctx: CommandContext,
  dynasty: Dynasty
): { ok: true; value: number } | { ok: false; error: string } {
  if (hasOption(ctx, "week")) {
    const week = intOption(ctx, "week");
    if (week === null || week < 0 || week > 30) {
      return { ok: false, error: "Week must be a whole number from 0 to 30." };
    }
    return { ok: true, value: week };
  }
  if (dynasty.phase === "regular" || dynasty.phase === "postseason") {
    return { ok: true, value: dynasty.week };
  }
  return { ok: false, error: "Give the week number, e.g. `week:5`." };
}

function scoreOption(
  ctx: CommandContext,
  name: string
): { ok: true; value: number } | { ok: false; error: string } {
  if (!hasOption(ctx, name)) {
    return { ok: false, error: `Give both scores, e.g. \`home_score:31 away_score:24\`.` };
  }
  const value = intOption(ctx, name);
  if (value === null || value < 0 || value > REPORT_SCORE_MAX) {
    return { ok: false, error: `Scores must be whole numbers from 0 to ${REPORT_SCORE_MAX}.` };
  }
  return { ok: true, value };
}

// ─── /league report ─────────────────────────────────────────────────────

registerCommand("league_report", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  // Review mode: staff approve or reject a pending report by its number.
  const reportOption = stringOption(ctx, "report");
  if (reportOption) {
    if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);
    const reportNumber = parseReportNumber(reportOption);
    if (reportNumber === null) return say("Give a report number like `R-001`.");
    const reportResult = await getScoreReport(dynasty.league_id, reportNumber);
    if (!reportResult.ok) return say(reportResult.error);
    const report = reportResult.value;
    if (!report) {
      return say(`No score report ${formatReportNumber(reportNumber)} in this league.`);
    }
    if (report.status !== "pending") {
      return say(
        `Report ${formatReportNumber(report.report_number)} is already ${scoreReportStatusLabel(report.status).toLowerCase()}${report.reviewed_by_name ? ` by ${report.reviewed_by_name}` : ""}.`
      );
    }

    const decision = (stringOption(ctx, "decision") || "approve").toLowerCase();
    if (decision !== "approve" && decision !== "reject") {
      return say("Decision must be approve or reject.");
    }
    const reviewNote = cleanLeagueText(stringOption(ctx, "notes"), REPORT_NOTE_MAX);

    if (decision === "reject") {
      const rejected = await reviewScoreReport({
        id: report.id,
        status: "rejected",
        reviewerDiscordId: ctx.discordUserId,
        reviewerName: actorName(ctx),
        reviewNote,
      });
      if (!rejected.ok) return say(rejected.error);
      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league.report",
        summary: `Rejected score report ${formatReportNumber(report.report_number)} (Week ${report.week}: ${report.home_team} ${report.home_score}–${report.away_score} ${report.away_team})`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });
      return say(scoreReportText(dynasty.name, rejected.value));
    }

    if (!report.home_franchise_id || !report.away_franchise_id) {
      return say(
        "That report has no matching teams on record — reject it and submit a new one."
      );
    }
    const gameResult = await findWeekGame({
      leagueId: dynasty.league_id,
      week: report.week,
      teamAId: report.home_franchise_id,
      teamBId: report.away_franchise_id,
    });
    if (!gameResult.ok) return say(gameResult.error);
    const game = gameResult.value;
    if (!game) {
      return say(
        `No Week ${report.week} fixture between ${report.home_team} and ${report.away_team} is on the calendar. Check \`/week show\`, then reject this report or fix the schedule.`
      );
    }

    const homeIsReportHome = game.homeTeamId === report.home_franchise_id;
    const homeScore = homeIsReportHome ? report.home_score : report.away_score;
    const awayScore = homeIsReportHome ? report.away_score : report.home_score;
    const written = await setGameScore({
      leagueId: dynasty.league_id,
      gameId: game.id,
      homeScore,
      awayScore,
    });
    if (!written.ok) return say(written.error);

    const approved = await reviewScoreReport({
      id: report.id,
      status: "approved",
      reviewerDiscordId: ctx.discordUserId,
      reviewerName: actorName(ctx),
      reviewNote,
      gameId: game.id,
    });
    if (!approved.ok) {
      return say(
        `The score was saved (${game.homeName} ${homeScore}–${awayScore} ${game.awayName}), but the report could not be marked approved: ${approved.error}`
      );
    }

    await logDynastyChange({
      dynastyId: dynasty.id,
      leagueId: dynasty.league_id,
      action: "league.report",
      summary: `Approved score report ${formatReportNumber(report.report_number)}: ${game.homeName} ${homeScore}–${awayScore} ${game.awayName}`,
      actorDiscordId: ctx.discordUserId,
      actorName: actorName(ctx),
    });

    return say(
      [
        `✅ **Report ${formatReportNumber(report.report_number)} approved**`,
        `**Week ${report.week}** — ${game.homeName} ${homeScore}–${awayScore} ${game.awayName}`,
        ...(approved.value.review_note ? [`**Note** — ${approved.value.review_note}`] : []),
        "",
        "The result is on the calendar and team records are updated.",
      ].join("\n")
    );
  }

  // Submit mode: any active coach in the dynasty, or staff.
  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  const isActiveCoach = coachResult.ok && coachResult.value?.status === "active";
  if (!isActiveCoach && !(await canManageDynasty(ctx, dynasty))) {
    return say("Only active coaches and staff can submit a game score.");
  }

  const rawHome = stringOption(ctx, "home");
  const rawAway = stringOption(ctx, "away");
  if (!rawHome || !rawAway) {
    return say("Give both teams, e.g. `home:Alabama away:Georgia`.");
  }
  const homeTeam = await resolveFranchise(dynasty.league_id, rawHome);
  if (!homeTeam.ok) return say(homeTeam.error);
  const awayTeam = await resolveFranchise(dynasty.league_id, rawAway);
  if (!awayTeam.ok) return say(awayTeam.error);
  if (homeTeam.value.id === awayTeam.value.id) return say("Give two different teams.");

  const homeScoreInput = scoreOption(ctx, "home_score");
  if (!homeScoreInput.ok) return say(homeScoreInput.error);
  const awayScoreInput = scoreOption(ctx, "away_score");
  if (!awayScoreInput.ok) return say(awayScoreInput.error);

  const week = weekForCommand(ctx, dynasty);
  if (!week.ok) return say(week.error);

  const gameResult = await findWeekGame({
    leagueId: dynasty.league_id,
    week: week.value,
    teamAId: homeTeam.value.id,
    teamBId: awayTeam.value.id,
  });
  if (!gameResult.ok) return say(gameResult.error);
  const game = gameResult.value;
  if (!game) {
    return say(
      `No Week ${week.value} fixture between ${homeTeam.value.name} and ${awayTeam.value.name} is on the calendar. Check \`/week show\` for the matchup and week.`
    );
  }
  if (isResolved(game)) {
    return say(
      `That game already has a final score (${game.homeName} ${game.homeScore}–${game.awayScore} ${game.awayName}). Staff can correct it with \`/league result\`.`
    );
  }

  const homeIsReportHome = game.homeTeamId === homeTeam.value.id;
  const reportHomeScore = homeIsReportHome ? homeScoreInput.value : awayScoreInput.value;
  const reportAwayScore = homeIsReportHome ? awayScoreInput.value : homeScoreInput.value;

  const pendingResult = await listScoreReports(dynasty.league_id, { status: "pending", limit: 50 });
  if (pendingResult.ok) {
    const duplicate = pendingResult.value.find(
      (row) =>
        row.week === week.value &&
        row.home_franchise_id === game.homeTeamId &&
        row.away_franchise_id === game.awayTeamId
    );
    if (duplicate) {
      return say(
        `A score report for that game is already waiting for approval: ${formatReportNumber(duplicate.report_number)}.`
      );
    }
  }

  const created = await createScoreReport({
    leagueId: dynasty.league_id,
    dynastyId: dynasty.id,
    seasonNumber: dynasty.season_number,
    week: week.value,
    homeFranchiseId: game.homeTeamId,
    awayFranchiseId: game.awayTeamId,
    homeTeam: game.homeName,
    awayTeam: game.awayName,
    homeScore: reportHomeScore,
    awayScore: reportAwayScore,
    notes: cleanLeagueText(stringOption(ctx, "notes"), REPORT_NOTE_MAX),
    submittedByDiscordId: ctx.discordUserId,
    submittedByName: actorName(ctx),
  });
  if (!created.ok) return say(created.error);
  const report = created.value;

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.report",
    summary: `Score report ${formatReportNumber(report.report_number)}: ${report.home_team} ${report.home_score}–${report.away_score} ${report.away_team}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      scoreReportText(dynasty.name, report),
      "",
      `A commissioner or admin approves it with \`/league report report:${formatReportNumber(report.report_number)}\`, or rejects it with \`decision:reject\`.`,
    ].join("\n")
  );
});

// ─── /league result ─────────────────────────────────────────────────────

registerCommand("league_result", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const rawHome = stringOption(ctx, "home");
  const rawAway = stringOption(ctx, "away");
  if (!rawHome || !rawAway) {
    return say("Give both teams, e.g. `home:Alabama away:Georgia`.");
  }
  const homeTeam = await resolveFranchise(dynasty.league_id, rawHome);
  if (!homeTeam.ok) return say(homeTeam.error);
  const awayTeam = await resolveFranchise(dynasty.league_id, rawAway);
  if (!awayTeam.ok) return say(awayTeam.error);
  if (homeTeam.value.id === awayTeam.value.id) return say("Give two different teams.");

  const homeScoreInput = scoreOption(ctx, "home_score");
  if (!homeScoreInput.ok) return say(homeScoreInput.error);
  const awayScoreInput = scoreOption(ctx, "away_score");
  if (!awayScoreInput.ok) return say(awayScoreInput.error);

  const week = weekForCommand(ctx, dynasty);
  if (!week.ok) return say(week.error);

  const gameResult = await findWeekGame({
    leagueId: dynasty.league_id,
    week: week.value,
    teamAId: homeTeam.value.id,
    teamBId: awayTeam.value.id,
  });
  if (!gameResult.ok) return say(gameResult.error);
  const game = gameResult.value;
  if (!game) {
    return say(
      `No Week ${week.value} fixture between ${homeTeam.value.name} and ${awayTeam.value.name} is on the calendar. Check \`/week show\` for the matchup and week.`
    );
  }

  const homeIsTypedHome = game.homeTeamId === homeTeam.value.id;
  const homeScore = homeIsTypedHome ? homeScoreInput.value : awayScoreInput.value;
  const awayScore = homeIsTypedHome ? awayScoreInput.value : homeScoreInput.value;
  const wasPlayed = isResolved(game);
  if (wasPlayed && game.homeScore === homeScore && game.awayScore === awayScore) {
    return say(
      `That score is already on record: ${game.homeName} ${game.homeScore}–${game.awayScore} ${game.awayName} (Week ${week.value}).`
    );
  }
  const before = wasPlayed
    ? `${game.homeName} ${game.homeScore}–${game.awayScore} ${game.awayName}`
    : null;

  const written = await setGameScore({
    leagueId: dynasty.league_id,
    gameId: game.id,
    homeScore,
    awayScore,
  });
  if (!written.ok) return say(written.error);

  const label = wasPlayed ? "corrected" : "recorded";
  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.result",
    summary: `Final score ${label}: Week ${week.value} ${game.homeName} ${homeScore}–${awayScore} ${game.awayName}${before ? ` (was ${before})` : ""}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `✅ **Final score ${label}** — Week ${week.value}`,
      `**Game** — ${game.homeName} ${homeScore}–${awayScore} ${game.awayName}`,
      ...(before ? [`**Was** — ${before}`] : []),
      ...(written.value.recomputed ? [] : ["Team records could not be recomputed; reopen the app to refresh them."]),
      "",
      "The result is on the calendar. Run this command again to correct it.",
    ].join("\n")
  );
});

// ─── /league offseason-review ───────────────────────────────────────────

registerCommand("league_offseason-review", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const teamQuery = stringOption(ctx, "team");
  const limit = limitOption(ctx);
  const actor = await sportsBossActorFor(ctx);

  const devResult = await getLeagueDevelopment(dynasty.league_id, actor, {
    team: teamQuery || undefined,
  });
  if (!devResult.ok) return say(devResult.error);
  const data = devResult.value;
  const players = data.players;
  const applied = players.filter((p) => p.applied_this_season).length;
  const growing = players.filter(
    (p) =>
      !p.applied_this_season &&
      p.overall != null &&
      p.projected != null &&
      p.projected > p.overall
  );
  const totalGain = growing.reduce(
    (sum, p) => sum + ((p.projected ?? 0) - (p.overall ?? 0)),
    0
  );

  const lines = [
    `🌱 **${dynasty.name} — offseason review** · ${dynastyStateLabel(dynasty)}`,
    `**Roster growth** — ${players.length} player${players.length === 1 ? "" : "s"} with a potential set` +
      (data.dev_total !== players.length ? ` of ${data.dev_total} in the league` : "") +
      (data.roster_total > 0 ? ` · ${data.roster_total} active players` : "") +
      (applied > 0 ? ` · ${applied} already applied this season` : ""),
  ];

  if (players.length === 0) {
    lines.push(
      "",
      "No players have a potential set yet. Staff set one with `/development set player:… potential:…`."
    );
  } else {
    lines.push(
      `**Projected gains** — +${totalGain} overall across ${growing.length} player${growing.length === 1 ? "" : "s"} next offseason`
    );
    if (growing.length > 0) {
      lines.push("");
      for (const player of growing.slice(0, limit)) {
        const team = player.team_name ? ` · ${player.team_name}` : "";
        lines.push(
          `• **${player.name}**${player.position ? ` (${player.position})` : ""}${team} — ${player.overall} → ${player.projected} (+${(player.projected ?? 0) - (player.overall ?? 0)})`
        );
      }
      if (growing.length > limit) lines.push(`…and ${growing.length - limit} more.`);
    }
  }

  const leagueResult = await getLeague(dynasty.league_id);
  if (!leagueResult.ok) return say(leagueResult.error);
  const isCfb =
    leagueResult.value !== null && sportFamilyOf(leagueResult.value.sport) === "cfb";

  if (isCfb) {
    const board = await getLeagueScouting(dynasty.league_id, actor);
    if (!board.ok) {
      lines.push("", `**Signed recruits** — recruiting board not available: ${board.error}`);
    } else {
      const recruits = board.value.prospects.filter(
        (p) => p.status === "signed" || p.status === "committed"
      );
      const committed = recruits.filter((p) => p.status === "committed").length;
      const signed = recruits.filter((p) => p.status === "signed").length;
      lines.push("", `**Signed recruits** — ${signed} signed · ${committed} committed`);
      if (recruits.length === 0) {
        lines.push(
          "No committed or signed recruits on the scouting board yet. Add one with `/league recruit-prospect` or `/scout add`."
        );
      } else {
        for (const prospect of recruits.slice(0, limit)) {
          const stars = prospect.stars
            ? ` · ${"★".repeat(prospect.stars)}${"☆".repeat(5 - prospect.stars)}`
            : "";
          const team = prospect.team_name ? ` · ${prospect.team_name}` : "";
          lines.push(
            `• **${prospect.name}** · ${prospect.position}${stars} · ${PROSPECT_STATUS_LABELS[prospect.status]}${team}${prospect.recruit_class ? ` · Class ${prospect.recruit_class}` : ""}`
          );
        }
        if (recruits.length > limit) lines.push(`…and ${recruits.length - limit} more.`);
      }
    }
  } else {
    lines.push("", "**Signed recruits** — recruiting is for CFB 27 leagues only.");
  }

  lines.push(
    "",
    "Apply growth in the off-season with `/league offseason-advance` (or any time with `/development apply`)."
  );
  return say(lines.join("\n"));
});

// ─── /league offseason-advance ──────────────────────────────────────────

registerCommand("league_offseason-advance", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;
  const team = stringOption(ctx, "team");

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };
      if (dynasty.phase !== "offseason") {
        return {
          content: `Offseason advance runs in the off-season (now: ${dynastyStateLabel(dynasty)}). Staff can use \`/development apply\` to apply growth at any time.`,
        };
      }

      const actor = await sportsBossActorFor(ctx);
      const result = await applyDevelopment(leagueId, actor, { team: team || undefined });
      if (!result.ok) return { content: result.error };
      const value = result.value;

      if (value.changes.length === 0) {
        const lines = [
          `🌱 **No offseason growth applied for Season ${value.season}${value.team ? ` — ${value.team}` : ""}.**`,
        ];
        if (value.already_applied > 0) {
          lines.push(
            `${value.already_applied} player${value.already_applied === 1 ? "" : "s"} already had this season applied.`
          );
        }
        if (value.no_room > 0) {
          lines.push(
            `${value.no_room} player${value.no_room === 1 ? "" : "s"} had no room to grow (at potential or no overall).`
          );
        }
        if (value.failed > 0) {
          lines.push(
            `${value.failed} update${value.failed === 1 ? "" : "s"} failed — run \`/league offseason-advance\` again.`
          );
        }
        if (value.already_applied === 0 && value.no_room === 0 && value.failed === 0) {
          lines.push("Set overall and potential first with `/development set`.");
        }
        return { content: lines.join("\n") };
      }

      const lines = [
        `🌱 **Season ${value.season} offseason advance${value.team ? ` — ${value.team}` : ""}** — ${value.changes.length} player${value.changes.length === 1 ? "" : "s"} grew.`,
      ];
      for (const change of value.changes.slice(0, 20)) {
        lines.push(
          `• **${change.name}**${change.position ? ` (${change.position})` : ""}${change.team_name ? ` · ${change.team_name}` : ""} — ${change.from} → ${change.to}`
        );
      }
      if (value.changes.length > 20) lines.push(`…and ${value.changes.length - 20} more.`);
      if (value.already_applied > 0) {
        lines.push(
          `${value.already_applied} player${value.already_applied === 1 ? "" : "s"} were already applied this season.`
        );
      }
      if (value.no_room > 0) {
        lines.push(
          `${value.no_room} player${value.no_room === 1 ? "" : "s"} had no room to grow.`
        );
      }
      if (value.failed > 0) {
        lines.push(
          `⚠ ${value.failed} update${value.failed === 1 ? "" : "s"} failed — run \`/league offseason-advance\` again.`
        );
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league.offseason-advance",
        summary: `Applied Season ${value.season} progression${value.team ? ` for ${value.team}` : ""}: ${value.changes.length} player${value.changes.length === 1 ? "" : "s"} grew`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /league panel ──────────────────────────────────────────────────────

registerCommand("league_panel", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const [recordsResult, historyResult] = await Promise.all([
        listFranchiseRecords(dynasty.league_id),
        listLeagueHistory(dynasty.id),
      ]);
      if (!recordsResult.ok) return { content: recordsResult.error };
      if (!historyResult.ok) return { content: historyResult.error };

      const championRow = historyResult.value.find((row) => row.kind === "champion");
      const content = competitionPanelText({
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
      });

      const result = await publishPanel(ctx, dynasty, "competition", content, "Competition");
      if (result.startsWith("✅")) {
        await logDynastyChange({
          dynastyId: dynasty.id,
          leagueId: dynasty.league_id,
          action: "league.panel",
          summary: "Posted or refreshed the competition panel",
          actorDiscordId: ctx.discordUserId,
          actorName: actorName(ctx),
        });
      }
      return { content: result };
    },
  };
});

// ─── /league rankings ───────────────────────────────────────────────────

registerCommand("league_rankings", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const requested = intOption(ctx, "limit");
      const limit =
        requested !== null && requested >= 1 ? Math.min(requested, MAX_LIMIT) : MAX_LIMIT;

      const [leagueResult, recordsResult] = await Promise.all([
        getLeague(dynasty.league_id),
        listFranchiseRecords(dynasty.league_id),
      ]);
      if (!leagueResult.ok) return { content: leagueResult.error };
      if (!recordsResult.ok) return { content: recordsResult.error };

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
        rows = saved.slice(0, limit).map((name) => {
          const match = byKey.get(name.trim().toLowerCase());
          return { name, wins: match?.wins ?? undefined, losses: match?.losses ?? undefined };
        });
      } else {
        rows = sortStandingRows(records)
          .slice(0, limit)
          .map((row) => ({ name: row.name, wins: row.wins, losses: row.losses }));
      }

      const content = rankingsPanelText({
        dynastyName: dynasty.name,
        isCfb,
        rows,
        fromSavedList: saved.length > 0,
      });

      const result = await publishPanel(ctx, dynasty, "league_rankings", content, "Rankings");
      if (result.startsWith("✅")) {
        await logDynastyChange({
          dynastyId: dynasty.id,
          leagueId: dynasty.league_id,
          action: "league.rankings",
          summary: `Posted or refreshed the rankings panel (${rows.length} teams)${saved.length > 0 ? " from /dynasty rankings" : " from team records"}`,
          actorDiscordId: ctx.discordUserId,
          actorName: actorName(ctx),
        });
      }
      return { content: result };
    },
  };
});

// ─── /league recruit-prospect ───────────────────────────────────────────

registerCommand("league_recruit-prospect", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const leagueResult = await getLeague(dynasty.league_id);
  if (!leagueResult.ok) return say(leagueResult.error);
  const league = leagueResult.value;
  if (!league || sportFamilyOf(league.sport) !== "cfb") {
    return say("Recruiting is for CFB 27 leagues only.");
  }

  const rawTeam = stringOption(ctx, "team");
  if (!rawTeam) return say("Give the team for this prospect, e.g. `team:Alabama`.");
  const teamResult = await resolveTeam(dynasty.id, rawTeam);
  if (!teamResult.ok) return say(teamResult.error);

  const name = stringOption(ctx, "name");
  const position = stringOption(ctx, "position");
  if (!name || !position) {
    return say("Give the prospect name and position, e.g. `name:John Doe position:QB`.");
  }

  const fields: Record<string, unknown> = { name, position };
  if (hasOption(ctx, "stars")) fields.stars = ctx.options.stars;
  if (hasOption(ctx, "status")) fields.status = ctx.options.status;
  if (hasOption(ctx, "priority")) fields.priority = ctx.options.priority;
  if (hasOption(ctx, "class")) fields.recruit_class = ctx.options.class;
  if (hasOption(ctx, "hometown")) fields.hometown = ctx.options.hometown;
  if (hasOption(ctx, "state")) fields.state = ctx.options.state;
  if (hasOption(ctx, "height")) fields.height = ctx.options.height;
  if (hasOption(ctx, "weight")) fields.weight = ctx.options.weight;
  if (hasOption(ctx, "notes")) fields.notes = ctx.options.notes;

  const actor = await sportsBossActorFor(ctx);
  const saved = await saveRecruitProspect(dynasty.league_id, actor, {
    teamId: teamResult.value.id,
    fields,
  });
  if (!saved.ok) return say(saved.error);
  const prospect = saved.value.prospect;

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.recruit-prospect",
    summary: `${saved.value.created ? "Added" : "Updated"} prospect ${prospect.name} (${prospect.position}) for ${teamResult.value.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  const lines = [
    `🎯 **Prospect ${saved.value.created ? "added" : "updated"}** — ${prospect.name} (${prospect.position})`,
    `**Team** — ${teamResult.value.name}`,
    `**Stars** — ${prospect.stars ? `${"★".repeat(prospect.stars)}${"☆".repeat(5 - prospect.stars)}` : "not set"}`,
    `**Status** — ${PROSPECT_STATUS_LABELS[prospect.status]}`,
  ];
  if (prospect.recruit_class) lines.push(`**Class** — ${prospect.recruit_class}`);
  if (prospect.priority) lines.push(`**Priority** — ${prospect.priority}`);
  const vitals = [prospect.height, prospect.weight ? `${prospect.weight} lb` : ""]
    .filter(Boolean)
    .join(", ");
  if (vitals) lines.push(`**Vitals** — ${vitals}`);
  const place = [prospect.hometown, prospect.state].filter(Boolean).join(", ");
  if (place) lines.push(`**From** — ${place}`);
  if (prospect.notes) lines.push(`**Notes** — ${prospect.notes}`);
  lines.push("", "The scouting board and `/scout list` show it now.");
  return say(lines.join("\n"));
});

// ─── /league roster-audit ───────────────────────────────────────────────

registerCommand("league_roster-audit", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const limit = limitOption(ctx);
      const rawTeam = stringOption(ctx, "team");
      let scope: { franchiseId: string | null; teamId: string | null } | null = null;
      let teamName: string | null = null;

      if (rawTeam) {
        const resolved = await resolveTeam(dynasty.id, rawTeam);
        if (!resolved.ok) return { content: resolved.error };
        teamName = resolved.value.name;
        const franchises = await listFranchises(leagueId);
        if (!franchises.ok) return { content: franchises.error };
        const wanted = [
          resolved.value.name.trim().toLowerCase(),
          (resolved.value.abbreviation ?? "").trim().toLowerCase(),
        ].filter(Boolean);
        const match = franchises.value.find(
          (f) =>
            wanted.includes(f.name.toLowerCase()) ||
            (!!f.abbreviation && wanted.includes(f.abbreviation.toLowerCase()))
        );
        scope = { franchiseId: match?.id ?? null, teamId: resolved.value.id };
      }

      const loaded = await loadRosterAudit(leagueId, scope);
      if (!loaded.ok) return { content: loaded.error };
      const { players, prospects } = loaded.value;
      const audit = auditRoster(players);
      const total = audit.total;
      const badClassYear = total.missingClassYear + total.unknownClassYear;

      const lines = [
        `🔍 **${dynasty.name} — roster audit** · ${dynastyStateLabel(dynasty)}`,
        `**Scope** — ${teamName ?? "whole league"}`,
        `**Roster** — ${total.total} active player${total.total === 1 ? "" : "s"}`,
        `• Missing overall — ${total.missingOvr}`,
        `• Missing position — ${total.missingPosition}`,
        `• Missing or unreadable class year — ${badClassYear}` +
          (badClassYear > 0
            ? ` (missing ${total.missingClassYear}, unreadable ${total.unknownClassYear})`
            : ""),
        `• Missing dev trait — ${total.missingDevTrait}` +
          (total.total > 0 && total.missingDevTrait === total.total
            ? " (growth falls back to class year)"
            : ""),
        `• Duplicate names on one team — ${total.duplicateNames}`,
      ];

      if (!scope) {
        const records = await listFranchiseRecords(leagueId);
        const names = new Map<string, string>();
        if (records.ok) for (const row of records.value) names.set(row.id, row.name);
        const gapOf = (team: { franchiseId: string | null; missingOvr: number; missingPosition: number; missingClassYear: number; unknownClassYear: number; duplicateNames: number }) =>
          team.missingOvr +
          team.missingPosition +
          team.missingClassYear +
          team.unknownClassYear +
          team.duplicateNames;
        const withGaps = audit.teams.filter((team) => gapOf(team) > 0);
        const notable = withGaps.slice(0, limit);
        if (notable.length > 0) {
          lines.push("", "**Teams with data gaps**");
          for (const team of notable) {
            const name = team.franchiseId
              ? names.get(team.franchiseId) ?? "Unknown team"
              : "No team";
            const bits = [
              `${team.total} players`,
              team.missingOvr > 0 ? `${team.missingOvr} no overall` : "",
              team.missingPosition > 0 ? `${team.missingPosition} no position` : "",
              team.missingClassYear + team.unknownClassYear > 0
                ? `${team.missingClassYear + team.unknownClassYear} bad class year`
                : "",
              team.duplicateNames > 0 ? `${team.duplicateNames} duplicate names` : "",
            ].filter(Boolean);
            lines.push(`• **${name}** — ${bits.join(" · ")}`);
          }
          if (withGaps.length > notable.length) {
            lines.push(`…and ${withGaps.length - notable.length} more teams.`);
          }
        }
      }

      if (prospects === null) {
        lines.push(
          "",
          "**Recruiting board** — not checked; recruiting is for CFB 27 leagues only."
        );
      } else {
        const withoutTeam = prospects.filter((p) => !p.team_id).length;
        const missingStars = prospects.filter((p) => !p.stars).length;
        const missingClass = prospects.filter(
          (p) => !p.recruit_class || !p.recruit_class.trim()
        ).length;
        const byStatus = new Map<string, number>();
        for (const prospect of prospects) {
          byStatus.set(prospect.status, (byStatus.get(prospect.status) ?? 0) + 1);
        }
        const statusLine = Object.entries(PROSPECT_STATUS_LABELS)
          .filter(([key]) => (byStatus.get(key) ?? 0) > 0)
          .map(([key, label]) => `${label} ${byStatus.get(key)}`)
          .join(" · ");
        lines.push(
          "",
          `**Recruiting board** — ${prospects.length} prospect${prospects.length === 1 ? "" : "s"}`,
          `• Without a team — ${withoutTeam}`,
          `• Missing stars — ${missingStars}`,
          `• Missing recruit class — ${missingClass}`,
          `• Status — ${statusLine || "none"}`
        );
      }

      lines.push(
        "",
        "These are data gaps, not errors. Fix them in the app, with `/development set` or with `/league recruit-prospect`."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /league player-history-audit ───────────────────────────────────────

registerCommand("league_player-history-audit", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const limit = limitOption(ctx);
      const [historyResult, loaded] = await Promise.all([
        listLeagueHistory(dynasty.id),
        loadPlayerHistoryAudit(leagueId),
      ]);
      if (!historyResult.ok) return { content: historyResult.error };
      if (!loaded.ok) return { content: loaded.error };

      const audit = auditPlayerHistory({
        currentSeason: dynasty.season_number,
        drafts: loaded.value.drafts,
        picks: loaded.value.picks,
        history: historyResult.value.map((row) => ({
          kind: row.kind,
          season_number: row.season_number,
          label: row.label,
          team: row.team,
        })),
        devAppliedBySeason: loaded.value.devAppliedBySeason,
        developmentRows: loaded.value.developmentRows,
      });

      const lines = [
        `🧾 **${dynasty.name} — player history audit** · ${dynastyStateLabel(dynasty)}`,
        `**Drafts** — ${audit.drafts} draft${audit.drafts === 1 ? "" : "s"} · ${audit.draftPicks} pick${audit.draftPicks === 1 ? "" : "s"}` +
          (audit.openDrafts > 0 ? ` · ${audit.openDrafts} open` : "") +
          ` · ${audit.picksMissingPosition} without a position`,
        `**History records** — ${audit.records} total · ${audit.champions} champion${audit.champions === 1 ? "" : "s"} · ${audit.awards} award${audit.awards === 1 ? "" : "s"}`,
      ];

      if (audit.drafts === 0) {
        lines.push("No drafts recorded yet. A governor can start one with `/draft create`.");
      } else if (audit.picksMissingPosition > 0) {
        lines.push(
          `${audit.picksMissingPosition} draft pick${audit.picksMissingPosition === 1 ? "" : "s"} have no position. Record the pick again with a position, or fix it in the app.`
        );
      }
      if (audit.seasonsMissingChampion.length > 0) {
        lines.push(
          `No champion recorded for: ${audit.seasonsMissingChampion.map((season) => `Season ${season}`).join(", ")}. Record one with \`/league champion team:… season:…\`.`
        );
      }
      if (audit.awardsList.length === 0) {
        lines.push(
          "No award records yet. Add one with `/league history-record kind:award label:Heisman team:… season:…`."
        );
      } else {
        lines.push(
          "",
          `**Award winners** (latest ${Math.min(limit, audit.awardsList.length)} of ${audit.awardsList.length})`
        );
        for (const award of audit.awardsList.slice(0, limit)) {
          lines.push(`• Season ${award.season} **${award.label}** — ${award.team}`);
        }
        if (audit.awardsList.length > limit) {
          lines.push(`…and ${audit.awardsList.length - limit} more.`);
        }
      }

      lines.push(
        "",
        `**Development** — ${audit.developmentRows} player${audit.developmentRows === 1 ? "" : "s"} with a potential set`
      );
      if (audit.appliedBySeason.length === 0) {
        lines.push(
          "No seasons applied yet. Staff apply growth with `/league offseason-advance`."
        );
      } else {
        lines.push(
          `Applied: ${audit.appliedBySeason
            .map(
              (row) =>
                `Season ${row.season}: ${row.players} player${row.players === 1 ? "" : "s"}`
            )
            .join(" · ")}`
        );
      }

      lines.push(
        "",
        "These are recorded entries, not errors. Add missing ones with `/league champion`, `/league history-record` or `/draft create`."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── Batch 8: roster players, schedule, standings and league-admin ───────

const ADMIN_STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/league-admin`.";

interface SeasonScheduleData {
  config: ReturnType<typeof seasonConfig>;
  labels: WeekLabel[];
  games: ScheduleGame[];
}

/** Every fixture for the dynasty's current season: regular weeks, then the
 *  post-season weeks (playoff rounds and bowls) scoped to this season. */
async function loadSeasonSchedule(
  dynasty: Dynasty
): Promise<{ ok: true; value: SeasonScheduleData } | { ok: false; error: string }> {
  const config = seasonConfig(dynasty);
  const labelsResult = await listWeekLabels();
  if (!labelsResult.ok) return { ok: false, error: labelsResult.error };
  const labels = labelsResult.value;

  const regularWeeks: number[] = [];
  for (let week = 0; week <= config.lastWeek; week += 1) regularWeeks.push(week);
  const postWeeks = Array.from(
    new Set([...playoffCalendarWeeks(labels, config), ...bowlCalendarWeeks(labels, config)])
  ).sort((a, b) => a - b);

  const regularResult = await readGamesForWeeks(dynasty.league_id, regularWeeks);
  if (!regularResult.ok) return { ok: false, error: regularResult.error };
  let games = [...regularResult.value];

  if (postWeeks.length > 0) {
    const seasonId = await findSeasonId(dynasty.league_id, dynasty.season_number);
    if (!seasonId.ok) return { ok: false, error: seasonId.error };
    if (seasonId.value) {
      const postResult = await readGamesForWeeks(dynasty.league_id, postWeeks, seasonId.value);
      if (!postResult.ok) return { ok: false, error: postResult.error };
      games = [...games, ...postResult.value];
    }
  }

  games.sort((a, b) => a.week - b.week || a.homeName.localeCompare(b.homeName));
  return { ok: true, value: { config, labels, games } };
}

function devTraitLabel(value: string | null): string | null {
  if (!value) return null;
  if (value === "x-factor") return "X-Factor";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// ─── /league roster-player ──────────────────────────────────────────────

registerCommand("league_roster-player", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const name = stringOption(ctx, "name");
  if (name.length < 2) return say("Give the player's name, e.g. `name:John Smith`.");

  const actor = await sportsBossActorFor(ctx);
  const saved = await saveRosterPlayer(dynasty.league_id, actor, {
    name,
    team: stringOption(ctx, "team") || undefined,
    position: stringOption(ctx, "position") || undefined,
    class_year: stringOption(ctx, "class_year") || undefined,
    ovr: hasOption(ctx, "ovr") ? ctx.options.ovr : undefined,
    jersey: hasOption(ctx, "jersey") ? ctx.options.jersey : undefined,
    height: stringOption(ctx, "height") || undefined,
    weight: hasOption(ctx, "weight") ? ctx.options.weight : undefined,
    hometown: stringOption(ctx, "hometown") || undefined,
    dev_trait: stringOption(ctx, "dev_trait") || undefined,
  });
  if (!saved.ok) return say(saved.error);

  const { player, team, created } = saved.value;
  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.roster-player",
    summary: `${created ? "Added" : "Updated"} roster player ${player.name}${player.position ? ` (${player.position})` : ""} on ${team.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  const lines = [
    `🏈 **Player ${created ? "added" : "updated"}** — ${player.name}${player.position ? ` (${player.position})` : ""}`,
    `**Team** — ${team.name}${team.abbreviation ? ` (${team.abbreviation})` : ""}`,
  ];
  if (player.ovr != null) lines.push(`**Overall** — ${player.ovr}`);
  if (player.class_year) lines.push(`**Class** — ${player.class_year}`);
  if (player.jersey_number != null) lines.push(`**Jersey** — #${player.jersey_number}`);
  const vitals = [player.height, player.weight ? `${player.weight} lb` : ""]
    .filter(Boolean)
    .join(", ");
  if (vitals) lines.push(`**Vitals** — ${vitals}`);
  if (player.hometown) lines.push(`**Hometown** — ${player.hometown}`);
  const trait = devTraitLabel(player.dev_trait);
  if (trait) lines.push(`**Dev trait** — ${trait}`);
  lines.push(
    "",
    "The roster, `/teams info` and `/development set` read this player now. Run the same command again with the same name to update them."
  );
  return say(lines.join("\n"));
});

// ─── /league schedule ───────────────────────────────────────────────────

registerCommand("league_schedule", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const loaded = await loadSeasonSchedule(dynasty);
  if (!loaded.ok) return say(loaded.error);
  const { labels, games } = loaded.value;

  let team: FranchiseRef | null = null;
  const teamQuery = stringOption(ctx, "team");
  if (teamQuery) {
    const resolved = await resolveFranchise(dynasty.league_id, teamQuery);
    if (!resolved.ok) return say(resolved.error);
    team = resolved.value;
  }

  const filtered = team
    ? games.filter((game) => game.homeTeamId === team!.id || game.awayTeamId === team!.id)
    : games;

  const weekWanted = hasOption(ctx, "week") ? intOption(ctx, "week") : null;
  if (hasOption(ctx, "week") && (weekWanted === null || weekWanted < 0 || weekWanted > 60)) {
    return say("Give a week number from 0 to 60.");
  }

  const lines = [
    `🗓️ **${dynasty.name} — Season ${dynasty.season_number} schedule** · ${dynastyStateLabel(dynasty)}`,
  ];

  if (weekWanted !== null) {
    const weekGames = filtered.filter((game) => game.week === weekWanted);
    const label = labelForWeek(labels, weekWanted);
    lines.push(`**${label}** — ${weekGames.length} game${weekGames.length === 1 ? "" : "s"}`);
    if (weekGames.length === 0) {
      lines.push(
        team
          ? `${team.name} has no game on the calendar for ${label}.`
          : `No games on the calendar for ${label}.`
      );
    } else {
      for (const game of weekGames) {
        lines.push(
          isResolved(game)
            ? `• ${game.homeName} ${game.homeScore}–${game.awayScore} ${game.awayName}`
            : `• ${game.homeName} vs ${game.awayName} — not played`
        );
      }
    }
    return say(lines.join("\n"));
  }

  if (games.length === 0) {
    lines.push(
      "",
      "No fixtures on the calendar for this season yet.",
      "Staff can add one with `/league schedule-add`, or build a round-robin with `/league schedule-generate`."
    );
    return say(lines.join("\n"));
  }

  if (team) {
    let wins = 0;
    let losses = 0;
    let ties = 0;
    for (const game of filtered) {
      if (!isResolved(game)) continue;
      const home = game.homeTeamId === team.id;
      const own = home ? game.homeScore : game.awayScore;
      const other = home ? game.awayScore : game.homeScore;
      if (own > other) wins += 1;
      else if (own < other) losses += 1;
      else ties += 1;
    }
    const record = `${wins}–${losses}${ties > 0 ? `–${ties}` : ""}`;
    lines.push(
      `**${team.name}** — ${record} in ${wins + losses + ties} played · ${filtered.length} game${filtered.length === 1 ? "" : "s"} on the calendar`
    );
    if (filtered.length === 0) lines.push("", "No games on the calendar for this team yet.");
    for (const game of filtered) {
      const label = labelForWeek(labels, game.week);
      const home = game.homeTeamId === team.id;
      const opponent = home ? game.awayName : game.homeName;
      if (!isResolved(game)) {
        lines.push(`• ${label}: ${home ? "vs" : "@"} ${opponent} — not played`);
        continue;
      }
      const own = home ? game.homeScore : game.awayScore;
      const other = home ? game.awayScore : game.homeScore;
      const result = own > other ? "W" : own < other ? "L" : "T";
      lines.push(`• ${label}: ${home ? "vs" : "@"} ${opponent} — ${own}–${other} ${result}`);
    }
    return say(lines.join("\n"));
  }

  const played = games.filter(isResolved).length;
  const left = games.length - played;
  const pct = Math.round((played / games.length) * 100);
  lines.push(
    `**Completion** — ${played} of ${games.length} games played (${pct}%)${left > 0 ? ` · ${left} left` : " · complete"}`
  );
  lines.push("", "**By week**");
  const weeks = Array.from(new Set(games.map((game) => game.week))).sort((a, b) => a - b);
  for (const week of weeks) {
    const weekGames = games.filter((game) => game.week === week);
    const done = weekGames.filter(isResolved).length;
    lines.push(
      `${labelForWeek(labels, week)} — ${done}/${weekGames.length} played${done === weekGames.length ? " ✅" : ""}`
    );
  }
  lines.push("", "Use `week:…` for one week's games, or `team:…` for one team's schedule.");
  return say(lines.join("\n"));
});

// ─── /league schedule-add ───────────────────────────────────────────────

registerCommand("league_schedule-add", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const rawHome = stringOption(ctx, "home");
  const rawAway = stringOption(ctx, "away");
  if (!rawHome || !rawAway) return say("Give both teams, e.g. `home:Alabama away:Georgia`.");
  const home = await resolveFranchise(dynasty.league_id, rawHome);
  if (!home.ok) return say(home.error);
  const away = await resolveFranchise(dynasty.league_id, rawAway);
  if (!away.ok) return say(away.error);
  if (home.value.id === away.value.id) return say("Give two different teams.");

  const week = weekForCommand(ctx, dynasty);
  if (!week.ok) return say(week.error);

  const written = await addWeekFixtures({
    leagueId: dynasty.league_id,
    week: week.value,
    games: [{ homeTeamId: home.value.id, awayTeamId: away.value.id }],
  });
  if (!written.ok) return say(written.error);
  const result = written.value;

  if (result.inserted === 0) {
    if (result.existing > 0) {
      return say(
        `That game is already on the Week ${week.value} schedule: ${home.value.name} vs ${away.value.name}.`
      );
    }
    return say(
      `Couldn't add ${home.value.name} vs ${away.value.name} to Week ${week.value}: one of these teams already has a game that week. Each team plays once a week — check \`/league schedule week:${week.value}\`.`
    );
  }

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.schedule-add",
    summary: `Added Week ${week.value} game ${home.value.name} vs ${away.value.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `✅ **Game added** — Week ${week.value}`,
      `**Matchup** — ${home.value.name} vs ${away.value.name}`,
      "",
      "The game is on the calendar and shows in `/league schedule`.",
    ].join("\n")
  );
});

// ─── /league schedule-generate ──────────────────────────────────────────

registerCommand("league_schedule-generate", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      if (dynasty.phase === "postseason" || dynasty.phase === "offseason") {
        return {
          content: `The regular season for Season ${dynasty.season_number} is over (${dynastyStateLabel(dynasty)}). Start the next season with \`/season start\` first.`,
        };
      }

      const franchises = await listFranchises(dynasty.league_id);
      if (!franchises.ok) return { content: franchises.error };
      const teams = franchises.value;
      if (teams.length < 2) {
        return {
          content:
            "This league needs at least two teams in Rise OS before it can make a schedule.",
        };
      }

      const config = seasonConfig(dynasty);
      const needed = minimumScheduleWeeks(teams.length);
      const startWeek = hasOption(ctx, "start_week")
        ? intOption(ctx, "start_week")
        : config.firstWeek;
      if (startWeek === null || startWeek < 0 || startWeek > 30) {
        return { content: "Start week must be a whole number from 0 to 30." };
      }
      const weeksWanted = hasOption(ctx, "weeks") ? intOption(ctx, "weeks") : needed;
      if (weeksWanted === null || weeksWanted < 1 || weeksWanted > 30) {
        return { content: "Weeks must be a whole number from 1 to 30." };
      }
      if (startWeek < config.firstWeek) {
        return {
          content: `Week ${startWeek} is before the regular season, which starts at Week ${config.firstWeek}.`,
        };
      }
      if (weeksWanted < needed) {
        return {
          content: `A no-rematch round-robin for ${teams.length} teams needs at least ${needed} weeks (${teams.length % 2 === 0 ? "every team plays each round" : "one team has a bye each round"}). You gave ${weeksWanted}.`,
        };
      }
      const lastWeek = startWeek + weeksWanted - 1;
      if (lastWeek > config.lastWeek) {
        return {
          content: `Weeks ${startWeek}–${lastWeek} run past the regular season, which ends at Week ${config.lastWeek}. Start at Week ${Math.max(config.firstWeek, config.lastWeek - weeksWanted + 1)} or later, or ask for fewer weeks (${needed} is the minimum for ${teams.length} teams).`,
        };
      }

      const games = roundRobinSchedule(teams.map((team) => team.id), {
        startWeek,
        weeks: weeksWanted,
      });
      if (games.length === 0) {
        return { content: "Couldn't build a round-robin for this team list." };
      }

      const byWeek = new Map<number, { homeTeamId: string; awayTeamId: string }[]>();
      for (const game of games) {
        const list = byWeek.get(game.week) ?? [];
        list.push({ homeTeamId: game.homeTeamId, awayTeamId: game.awayTeamId });
        byWeek.set(game.week, list);
      }

      let inserted = 0;
      let existing = 0;
      let skipped = 0;
      const weekLines: string[] = [];
      for (const week of [...byWeek.keys()].sort((a, b) => a - b)) {
        const written = await addWeekFixtures({
          leagueId: dynasty.league_id,
          week,
          games: byWeek.get(week) ?? [],
        });
        if (!written.ok) {
          return {
            content: `${written.error} (Week ${week})\n\nSome earlier weeks may already be on the calendar. Running the command again skips pairings that are already there.`,
          };
        }
        inserted += written.value.inserted;
        existing += written.value.existing;
        skipped += written.value.skipped.length;
        weekLines.push(
          `Week ${week}: ${written.value.inserted} added${written.value.existing ? `, ${written.value.existing} already there` : ""}${written.value.skipped.length ? `, ${written.value.skipped.length} skipped` : ""}`
        );
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league.schedule-generate",
        summary: `Generated a round-robin schedule for ${teams.length} teams, Week ${startWeek}–${lastWeek}: ${inserted} games added${existing > 0 ? `, ${existing} already there` : ""}${skipped > 0 ? `, ${skipped} skipped` : ""}`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        `🗓️ **Round-robin schedule generated** — ${teams.length} teams · ${weeksWanted} weeks (Week ${startWeek}–${lastWeek})`,
        `**Games added** — ${inserted}${existing > 0 ? ` · ${existing} already on the calendar` : ""}${skipped > 0 ? ` · ${skipped} skipped` : ""}`,
        "**No rematches** — every pair meets once.",
      ];
      if (inserted === 0 && existing === 0 && skipped > 0) {
        lines.push(
          "",
          "No game was added: teams already have games in these weeks. Clear those weeks or pick another `start_week`."
        );
      } else {
        lines.push("", weekLines.slice(0, 25).join("\n"));
        if (weekLines.length > 25) lines.push(`…and ${weekLines.length - 25} more weeks.`);
        if (skipped > 0) {
          lines.push(
            "",
            `${skipped} pairing${skipped === 1 ? "" : "s"} were skipped because a team already plays that week. Check them with \`/league season-audit\`.`
          );
        }
      }
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /league season-audit ───────────────────────────────────────────────

registerCommand("league_season-audit", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const limit = limitOption(ctx);
  const loaded = await loadSeasonSchedule(dynasty);
  if (!loaded.ok) return say(loaded.error);
  const { config, games } = loaded.value;

  const lines = [
    `🔍 **${dynasty.name} — Season ${dynasty.season_number} schedule audit** · ${dynastyStateLabel(dynasty)}`,
  ];
  if (games.length === 0) {
    lines.push(
      "",
      "No fixtures on the calendar for this season yet.",
      "Staff can add one with `/league schedule-add` or generate a round-robin with `/league schedule-generate`."
    );
    return say(lines.join("\n"));
  }

  const audit = auditSeasonSchedule(games, {
    firstWeek: config.firstWeek,
    lastWeek: config.lastWeek,
  });
  lines.push(
    `**Games** — ${audit.total} on the calendar · ${audit.played} played · ${audit.unplayed} without a final score`
  );

  const openWeeks = audit.weeks.filter((week) => week.played < week.total);
  if (openWeeks.length > 0) {
    lines.push("", "**Weeks with games not played yet**");
    for (const week of openWeeks.slice(0, limit)) {
      lines.push(`• Week ${week.week} — ${week.total - week.played} of ${week.total} not played`);
    }
    if (openWeeks.length > limit) lines.push(`…and ${openWeeks.length - limit} more weeks.`);
  }
  if (audit.emptyWeeks.length > 0) {
    lines.push(
      "",
      `**Weeks with no games** — ${audit.emptyWeeks.slice(0, 15).map((week) => `Week ${week}`).join(", ")}${audit.emptyWeeks.length > 15 ? `, … (${audit.emptyWeeks.length} weeks)` : ""}`
    );
  }
  if (audit.doubleBooked.length > 0) {
    lines.push("", `**Teams with two games in one week** — ${audit.doubleBooked.length}`);
    for (const row of audit.doubleBooked.slice(0, limit)) {
      lines.push(`• Week ${row.week} — ${row.name} (${row.count} games)`);
    }
    if (audit.doubleBooked.length > limit) {
      lines.push(`…and ${audit.doubleBooked.length - limit} more.`);
    }
  }
  if (audit.rematches.length > 0) {
    lines.push("", `**Repeated pairings** — ${audit.rematches.length}`);
    for (const row of audit.rematches.slice(0, limit)) {
      lines.push(`• ${row.teams} — ${row.count} games`);
    }
    if (audit.rematches.length > limit) {
      lines.push(`…and ${audit.rematches.length - limit} more.`);
    }
  }
  if (audit.ties > 0) {
    lines.push("", `**Ties** — ${audit.ties} game${audit.ties === 1 ? "" : "s"} ended level.`);
  }

  const problems = audit.doubleBooked.length + audit.rematches.length + (audit.ties > 0 ? 1 : 0);
  if (problems === 0 && audit.emptyWeeks.length === 0) {
    lines.push("", "✅ No schedule problems found.");
  } else {
    lines.push(
      "",
      "Record missing scores with `/league result` (staff) or `/league report` (coaches). Fix schedule gaps in the app, or add games with `/league schedule-add`."
    );
  }
  return say(lines.join("\n"));
});

// ─── /league season-status ──────────────────────────────────────────────

registerCommand("league_season-status", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const config = seasonConfig(dynasty);
  const loaded = await loadSeasonSchedule(dynasty);
  if (!loaded.ok) return say(loaded.error);
  const { labels, games } = loaded.value;

  const [teamsResult, coachesResult, readyResult] = await Promise.all([
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
    listReady(dynasty.id, dynasty.season_number, dynasty.week, dynasty.phase),
  ]);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);

  const teams = teamsResult.value;
  const coaches = coachesResult.value;

  const lines = [
    `📊 **${dynasty.name} — season status**`,
    `**State** — ${dynastyStateLabel(dynasty)}`,
    `**Game** — ${dynasty.game_title ? sportLabel(dynasty.game_title) : "not set on the league"}`,
    `**Regular season** — ${config.regularWeeks} weeks, Week ${config.firstWeek}–${config.lastWeek}${dynasty.phase === "regular" ? ` · week ${dynasty.week} of ${config.lastWeek}${dynasty.week < config.lastWeek ? ` (${config.lastWeek - dynasty.week} to go)` : " (final week)"}` : ""}`,
    config.playoffRounds > 0
      ? `**Playoffs** — ${config.playoffRounds} rounds · ${config.championship}`
      : `**Playoffs** — none · ${config.championship}`,
  ];

  if (games.length === 0) {
    lines.push("**Schedule** — no games on the calendar yet");
  } else {
    const played = games.filter(isResolved).length;
    const left = games.length - played;
    const pct = Math.round((played / games.length) * 100);
    lines.push(
      `**Schedule** — ${played} of ${games.length} games played (${pct}%)${left > 0 ? ` · ${left} left` : " · complete"}`
    );
  }

  const point = calendarWeekFor(dynastyStateOf(dynasty), config, labels);
  if (point) {
    const weekGames = games.filter((game) => game.week === point.week);
    const done = weekGames.filter(isResolved).length;
    lines.push(
      `**This week** — ${point.label}: ${weekGames.length === 0 ? "no games on the calendar" : `${done} of ${weekGames.length} games played`}`
    );
  }

  if (coaches.length === 0) {
    lines.push("**Ready** — no coaches registered yet");
  } else if (!readyResult.ok) {
    lines.push(`**Ready** — could not read ready marks: ${readyResult.error}`);
  } else {
    const summary = summarizeReadiness(
      coaches.map((coach) => coach.discord_id),
      readyResult.value.map((row) => ({ discord_id: row.discord_id, ready: row.ready }))
    );
    const names = summary.notReady.map(
      (id) => coaches.find((coach) => coach.discord_id === id)?.display_name?.trim() || `<@${id}>`
    );
    lines.push(
      `**Ready** — ${summary.ready.length} of ${coaches.length} coach${coaches.length === 1 ? "" : "es"} ready` +
        (names.length > 0 ? ` · not ready: ${names.slice(0, 5).join(", ")}${names.length > 5 ? ", …" : ""}` : "") +
        (summary.unmarked.length > 0 ? ` · ${summary.unmarked.length} no answer` : "")
    );
  }

  const field = playoffFieldOf(dynasty);
  if (field) {
    lines.push(
      `**Playoff field** — set by hand: ${field.length} teams, ${field
        .slice(0, 3)
        .map((entry) => entry.name)
        .join(", ")}${field.length > 3 ? ", …" : ""}`
    );
  }

  lines.push(
    `**Teams** — ${teams.length} · **Coaches** — ${coaches.length}`,
    `**Next \`/advance\`** — ${nextAdvanceLabel(dynasty, config)}`
  );
  return say(lines.join("\n"));
});

// ─── /league standings ──────────────────────────────────────────────────

registerCommand("league_standings", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const config = seasonConfig(dynasty);
  const requested = intOption(ctx, "limit");
  const limit =
    requested !== null && requested >= 1 ? Math.min(requested, MAX_LIMIT) : MAX_LIMIT;

  const [recordsResult, franchisesResult] = await Promise.all([
    readStandings(dynasty.league_id, config.lastWeek),
    listFranchises(dynasty.league_id),
  ]);
  if (!recordsResult.ok) return say(recordsResult.error);
  if (!franchisesResult.ok) return say(franchisesResult.error);

  const records = recordsResult.value;
  const lines = [`🏆 **${dynasty.name} — standings** · Season ${dynasty.season_number}`];

  if (records.length === 0) {
    lines.push(
      "",
      "No final scores recorded yet. Standings calculate from the scores on the calendar, so record games with `/league result` or `/league report`."
    );
    return say(lines.join("\n"));
  }

  const byId = new Map(records.map((record) => [record.franchiseId, record]));
  const rows = franchisesResult.value.map((franchise) => {
    const record = byId.get(franchise.id);
    const games = record?.games ?? 0;
    const wins = record?.wins ?? 0;
    const ties = record?.ties ?? 0;
    return {
      name: franchise.name,
      abbreviation: franchise.abbreviation,
      games,
      wins,
      losses: record?.losses ?? 0,
      ties,
      pointsFor: record?.pointsFor ?? 0,
      pointsAgainst: record?.pointsAgainst ?? 0,
      winPct: games > 0 ? (wins + ties / 2) / games : 0,
      ranked: games > 0,
    };
  });
  rows.sort(
    (a, b) =>
      b.winPct - a.winPct ||
      b.pointsFor - b.pointsAgainst - (a.pointsFor - a.pointsAgainst) ||
      b.pointsFor - a.pointsFor ||
      a.name.localeCompare(b.name)
  );

  const playedGames = records.reduce((sum, record) => sum + record.games, 0) / 2;
  lines.push(
    `**Source** — ${playedGames} recorded final score${playedGames === 1 ? "" : "s"}, regular season Week ${config.firstWeek}–${config.lastWeek}`,
    ""
  );

  const shown = rows.slice(0, limit);
  shown.forEach((row, index) => {
    if (!row.ranked) {
      lines.push(
        `${index + 1}. **${row.name}**${row.abbreviation ? ` (${row.abbreviation})` : ""} — no games yet`
      );
      return;
    }
    const record = `${row.wins}–${row.losses}${row.ties > 0 ? `–${row.ties}` : ""}`;
    const pct = row.winPct.toFixed(3).replace(/^0/, "");
    const diff = row.pointsFor - row.pointsAgainst;
    lines.push(
      `${index + 1}. **${row.name}**${row.abbreviation ? ` (${row.abbreviation})` : ""} — ${record} (${pct}) · PF ${row.pointsFor} · PA ${row.pointsAgainst} · Diff ${diff >= 0 ? "+" : ""}${diff}`
    );
  });
  if (rows.length > shown.length) lines.push(`…and ${rows.length - shown.length} more teams.`);
  lines.push(
    "",
    "Calculated from recorded final scores. Use `/league result` (staff) to correct a score."
  );
  return say(lines.join("\n"));
});

// ─── /league-admin conference-set ───────────────────────────────────────

registerCommand("league-admin_conference-set", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) return say(ADMIN_STAFF_ONLY);

  const rawTeam = stringOption(ctx, "team");
  const rawConference = stringOption(ctx, "conference");
  if (!rawTeam) return say("Give the team, e.g. `team:Alabama`.");
  if (!rawConference) {
    return say("Give the conference, e.g. `conference:SEC`, or `clear` to remove it.");
  }

  const resolved = await resolveTeam(dynasty.id, rawTeam);
  if (!resolved.ok) return say(resolved.error);

  const cleared = /^(clear|none|remove)$/i.test(rawConference);
  const conference = cleared ? null : cleanLeagueText(rawConference, 60);
  if (!cleared && !conference) return say("Give a conference name of up to 60 characters.");

  const before = resolved.value.conference ?? null;
  if (before === conference) {
    return say(
      `**${resolved.value.name}** is already ${conference ? `in ${conference}` : "not in a conference"}.`
    );
  }

  const saved = await setTeamConference({
    dynastyId: dynasty.id,
    teamId: resolved.value.id,
    conference,
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league-admin.conference-set",
    summary: `${resolved.value.name}: conference ${before ? `"${before}"` : "none"} → ${conference ? `"${conference}"` : "none"}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `✅ **Conference set** — ${resolved.value.name}`,
      `**Was** — ${before ?? "no conference"}`,
      `**Now** — ${conference ?? "no conference"}`,
      "",
      "The team list, `/teams list` and the coaching pages read it from here.",
    ].join("\n")
  );
});

// ─── /league-admin playoff-bracket ──────────────────────────────────────

registerCommand("league-admin_playoff-bracket", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const config = seasonConfig(dynasty);
  if (config.playoffRounds <= 0) {
    return say(
      `**${dynasty.name}** has no playoff bracket — ${config.championship} is decided by the champion record (see \`/league champion\`).`
    );
  }

  const labelsResult = await listWeekLabels();
  if (!labelsResult.ok) return say(labelsResult.error);
  const labels = labelsResult.value;
  const weeks = playoffCalendarWeeks(labels, config);

  const manual = playoffFieldOf(dynasty);
  let seeds: { id: string; name: string }[] = [];
  let source = "";
  if (manual) {
    const capped = config.playoffTeams > 0 ? manual.slice(0, config.playoffTeams) : manual;
    seeds = capped.map((entry) => ({ id: entry.id, name: entry.name }));
    source = `the ${seeds.length}-team field set with \`/season playoffs\``;
  } else {
    const standings = await readStandings(dynasty.league_id, config.lastWeek);
    if (!standings.ok) return say(standings.error);
    const fieldSize = config.playoffTeams > 0 ? config.playoffTeams : 2 ** config.playoffRounds;
    seeds = seedTeams(standings.value, fieldSize).map((seed) => ({
      id: seed.franchiseId,
      name: seed.name,
    }));
    source = "the standings from recorded final scores";
  }

  const lines = [
    `🏆 **${dynasty.name} — Season ${dynasty.season_number} playoff bracket**`,
    `**State** — ${dynastyStateLabel(dynasty)}`,
  ];
  if (seeds.length < 2) {
    lines.push(
      "",
      "No playoff field yet. Play regular-season games so the standings exist, or name the field with `/season playoffs teams:…`."
    );
    return say(lines.join("\n"));
  }
  lines.push(
    `**Field** — ${seeds.length} seeds, from ${source}`,
    `**Bracket** — ${config.playoffRounds} rounds · ${config.championship}`
  );

  const seasonId = await findSeasonId(dynasty.league_id, dynasty.season_number);
  if (!seasonId.ok) return say(seasonId.error);
  let games: ScheduleGame[] = [];
  if (seasonId.value && weeks.length > 0) {
    const post = await readGamesForWeeks(dynasty.league_id, weeks, seasonId.value);
    if (!post.ok) return say(post.error);
    games = post.value;
  }

  const roundOfWeek = new Map(weeks.map((week, index) => [week, index + 1]));
  const results = new Map<number, RoundResult[]>();
  for (const game of games) {
    const round = roundOfWeek.get(game.week);
    if (!round) continue;
    const winner = winnerOf(game);
    const list = results.get(round) ?? [];
    list.push({
      homeId: game.homeTeamId,
      awayId: game.awayTeamId,
      winnerId:
        winner === "home"
          ? game.homeTeamId
          : winner === "away"
            ? game.awayTeamId
            : null,
    });
    results.set(round, list);
  }

  let champion: string | null = null;
  for (let round = 1; round <= config.playoffRounds; round += 1) {
    const week = weeks[round - 1] ?? config.lastWeek + round;
    const bracket = bracketRound({
      seeds,
      rounds: config.playoffRounds,
      round,
      results,
    });
    const roundLines: string[] = [];
    for (const match of bracket.matchups) {
      if (!match.home && !match.away) continue;
      if (match.home && !match.away) {
        roundLines.push(`• ${match.home.name} — bye`);
        continue;
      }
      if (!match.home && match.away) {
        roundLines.push(`• ${match.away.name} — bye`);
        continue;
      }
      const home = match.home!;
      const away = match.away!;
      const game = games.find(
        (row) =>
          row.week === week &&
          ((row.homeTeamId === home.id && row.awayTeamId === away.id) ||
            (row.homeTeamId === away.id && row.awayTeamId === home.id))
      );
      if (!game) {
        roundLines.push(`• ${home.name} vs ${away.name} — not scheduled yet`);
        continue;
      }
      if (!isResolved(game)) {
        roundLines.push(`• ${game.homeName} vs ${game.awayName} — not played`);
        continue;
      }
      const winner = winnerOf(game);
      const winnerName =
        winner === "home" ? game.homeName : winner === "away" ? game.awayName : null;
      roundLines.push(
        `• ${game.homeName} ${game.homeScore}–${game.awayScore} ${game.awayName}${winnerName ? ` — ${winnerName} advances` : " — level"}`
      );
      if (winnerName && round === config.playoffRounds) champion = winnerName;
    }
    if (roundLines.length > 0) {
      lines.push("", `**${labelForWeek(labels, week)}**`, ...roundLines);
    }
  }

  if (champion) {
    lines.push("", `🏆 **Champion** — ${champion}`);
  } else if (games.length === 0) {
    lines.push(
      "",
      "The bracket is written to the calendar when the postseason opens (from the final regular-season week with `/advance`). Run this command again after that to see results."
    );
  }
  return say(lines.join("\n"));
});

// ─── Batch 9: playoff qualify, setup, result, season close and start ────

function playoffFieldSize(config: ReturnType<typeof seasonConfig>): number {
  return config.playoffTeams > 0 ? config.playoffTeams : Math.min(2 ** config.playoffRounds, 16);
}

/** Seeds for the bracket: the hand-set field when present, else the standings. */
async function playoffSeedsFrom(
  dynasty: Dynasty,
  config: ReturnType<typeof seasonConfig>
): Promise<
  | { ok: true; value: { seeds: { id: string; name: string }[]; fromField: boolean } }
  | { ok: false; error: string }
> {
  const fieldSize = playoffFieldSize(config);
  const manual = playoffFieldOf(dynasty);
  if (manual) {
    return {
      ok: true,
      value: {
        seeds: manual.slice(0, fieldSize).map((entry) => ({ id: entry.id, name: entry.name })),
        fromField: true,
      },
    };
  }
  const standings = await readStandings(dynasty.league_id, config.lastWeek);
  if (!standings.ok) return { ok: false, error: standings.error };
  return {
    ok: true,
    value: {
      seeds: seedTeams(standings.value, fieldSize).map((row) => ({
        id: row.franchiseId,
        name: row.name,
      })),
      fromField: false,
    },
  };
}

/** This season's playoff fixtures across the bracket weeks. */
async function readPlayoffs(
  dynasty: Dynasty,
  config: ReturnType<typeof seasonConfig>,
  labels: WeekLabel[]
): Promise<
  | {
      ok: true;
      value: { weeks: number[]; seasonId: string | null; games: ScheduleGame[] };
    }
  | { ok: false; error: string }
> {
  const weeks = playoffCalendarWeeks(labels, config);
  if (weeks.length === 0) return { ok: true, value: { weeks, seasonId: null, games: [] } };
  const seasonId = await findSeasonId(dynasty.league_id, dynasty.season_number);
  if (!seasonId.ok) return { ok: false, error: seasonId.error };
  if (!seasonId.value) return { ok: true, value: { weeks, seasonId: null, games: [] } };
  const games = await readGamesForWeeks(dynasty.league_id, weeks, seasonId.value);
  if (!games.ok) return { ok: false, error: games.error };
  return { ok: true, value: { weeks, seasonId: seasonId.value, games: games.value } };
}

function playoffsByRound(games: ScheduleGame[], weeks: number[]): Map<number, RoundResult[]> {
  const roundOfWeek = new Map(weeks.map((week, index) => [week, index + 1]));
  const results = new Map<number, RoundResult[]>();
  for (const game of games) {
    const round = roundOfWeek.get(game.week);
    if (!round) continue;
    const winner = winnerOf(game);
    const list = results.get(round) ?? [];
    list.push({
      homeId: game.homeTeamId,
      awayId: game.awayTeamId,
      winnerId:
        winner === "home"
          ? game.homeTeamId
          : winner === "away"
            ? game.awayTeamId
            : null,
    });
    results.set(round, list);
  }
  return results;
}

function roundComplete(games: ScheduleGame[], week: number): boolean {
  const weekGames = games.filter((game) => game.week === week);
  return weekGames.length > 0 && weekGames.every(isResolved);
}

// ─── /league-admin playoff-qualify ──────────────────────────────────────

registerCommand("league-admin_playoff-qualify", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: ADMIN_STAFF_ONLY };

      const config = seasonConfig(dynasty);
      if (config.playoffRounds <= 0) {
        return {
          content: `**${dynasty.name}** has no playoff in this game title — the season ends with the regular season.`,
        };
      }
      if (dynasty.phase === "offseason") {
        return {
          content: `Season ${dynasty.season_number} is over. Start the next season with \`/league-admin season-start\` first.`,
        };
      }

      const fieldSize = playoffFieldSize(config);
      const franchises = await listFranchises(leagueId);
      if (!franchises.ok) return { content: franchises.error };
      const byKey = indexFranchises(franchises.value);

      const rawTeams = stringOption(ctx, "teams");
      let entries: { id: string; name: string }[] = [];
      const lines: string[] = [];
      let handSet = false;

      if (rawTeams) {
        const names = parseTeamNames(rawTeams);
        if (names.length < 2) {
          return {
            content:
              "Name at least two teams in seed order, e.g. `teams:Miami, Ohio State, Oregon, …`.",
          };
        }
        const missing: string[] = [];
        const seen = new Set<string>();
        for (const name of names) {
          const hit = byKey.get(name.toLowerCase());
          if (!hit) {
            missing.push(name);
            continue;
          }
          if (seen.has(hit.id)) continue;
          seen.add(hit.id);
          entries.push({ id: hit.id, name: hit.name });
        }
        if (missing.length > 0) {
          return {
            content: `These aren't franchises in this league's Rise OS data: ${missing.join(", ")}. Check the spelling or run \`/teams sync\`.`,
          };
        }
        if (entries.length < 2) return { content: "Give at least two different teams." };

        const totalNamed = entries.length;
        const capped = entries.slice(0, fieldSize);
        handSet = true;
        entries = capped;
        lines.push(
          `🏆 **${dynasty.name} — Season ${dynasty.season_number} playoff field**`,
          `**Seeds** — ${capped.length}${totalNamed > fieldSize ? ` (top ${fieldSize} of ${totalNamed} named)` : ""}`,
          ""
        );
        capped.forEach((entry, index) => lines.push(`${index + 1}. ${entry.name}`));
      } else {
        const standings = await readStandings(leagueId, config.lastWeek);
        if (!standings.ok) return { content: standings.error };
        if (standings.value.length < 2) {
          return {
            content: `Not enough regular-season results yet — ${standings.value.length} team${standings.value.length === 1 ? " has" : "s have"} played. Record final scores with \`/league result\` or \`/league report\` first.`,
          };
        }

        const teamsResult = await listTeams(dynasty.id);
        if (!teamsResult.ok) return { content: teamsResult.error };
        const conferences: { franchiseId: string; conference: string | null }[] = [];
        for (const team of teamsResult.value) {
          if (!team.conference || !team.conference.trim()) continue;
          const hit =
            byKey.get(team.name.trim().toLowerCase()) ??
            (team.abbreviation
              ? byKey.get(team.abbreviation.trim().toLowerCase())
              : undefined);
          if (hit) conferences.push({ franchiseId: hit.id, conference: team.conference });
        }

        const picked = qualifyPlayoffTeams({
          standings: standings.value.map((row) => ({
            franchiseId: row.franchiseId,
            name: row.name,
            wins: row.wins,
            losses: row.losses,
            ties: row.ties,
            pointsFor: row.pointsFor,
            pointsAgainst: row.pointsAgainst,
            winPct: row.winPct,
          })),
          conferences,
          fieldSize,
        });
        if (picked.length < 2) {
          return {
            content: "Not enough teams with regular-season results to fill a playoff field.",
          };
        }
        entries = picked.map((row) => ({ id: row.id, name: row.name }));
        lines.push(
          `🏆 **${dynasty.name} — Season ${dynasty.season_number} playoff field**`,
          `**Seeds** — ${picked.length}${conferences.length === 0 ? " · no conferences set, so every team is at-large" : ""}`,
          ""
        );
        picked.forEach((row, index) => {
          const record = `${row.wins}–${row.losses}${row.ties > 0 ? `–${row.ties}` : ""}`;
          const tag = row.tag === "conference" ? `${row.conference} champion` : "at-large";
          lines.push(`${index + 1}. **${row.name}** — ${record} · ${tag}`);
        });
      }

      const settings = {
        ...(dynasty.settings ?? {}),
        playoff_field: { season_number: dynasty.season_number, teams: entries },
      };
      const saved = await applyDynastyState({
        dynastyId: dynasty.id,
        expected: dynastyStateOf(dynasty),
        next: dynastyStateOf(dynasty),
        settings,
      });
      if (!saved.ok) return { content: saved.error };

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league-admin.playoff-qualify",
        summary: `Set the Season ${dynasty.season_number} playoff field (${entries.length} seeds${handSet ? ", named by hand" : ", from conference champions and standings"})`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      if (dynasty.phase === "postseason") {
        lines.push(
          "",
          "The post-season is already under way. Run `/league-admin playoff-setup reset:true` to rebuild the bracket with these seeds."
        );
      } else {
        lines.push(
          "",
          "Open the bracket with `/league-admin playoff-setup`, or let `/advance` from the final regular week seed it from this field."
        );
      }
      lines.push("View it with `/league-admin playoff-bracket`.");
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /league-admin playoff-setup ────────────────────────────────────────

registerCommand("league-admin_playoff-setup", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: ADMIN_STAFF_ONLY };

      const config = seasonConfig(dynasty);
      if (config.playoffRounds <= 0) {
        return {
          content: `**${dynasty.name}** has no playoff bracket in this game title — the season ends with the regular season.`,
        };
      }
      if (dynasty.phase === "offseason") {
        return {
          content: `Season ${dynasty.season_number} is over. Start the next season with \`/league-admin season-start\` first.`,
        };
      }

      const labelsResult = await listWeekLabels();
      if (!labelsResult.ok) return { content: labelsResult.error };
      const labels = labelsResult.value;
      const weeks = playoffCalendarWeeks(labels, config);
      const reset = ctx.options.reset === true;

      if (dynasty.phase === "postseason") {
        const playoffs = await readPlayoffs(dynasty, config, labels);
        if (!playoffs.ok) return { content: playoffs.error };
        if (!reset && playoffs.value.games.length > 0) {
          return {
            content: `The Season ${dynasty.season_number} bracket already exists — ${playoffs.value.games.length} playoff game${playoffs.value.games.length === 1 ? "" : "s"} on the calendar, round ${dynasty.week}. Run this command with \`reset:true\` to reset it to round 1.`,
          };
        }

        const seeds = await playoffSeedsFrom(dynasty, config);
        if (!seeds.ok) return { content: seeds.error };
        if (seeds.value.seeds.length < 2) {
          return {
            content:
              "No playoff field to build yet. Qualify teams with `/league-admin playoff-qualify` or name them with `/season playoffs teams:…`.",
          };
        }

        const seasonId = await ensureSeasonId(dynasty.league_id, dynasty.season_number);
        if (!seasonId.ok) return { content: seasonId.error };

        let clearedCount = 0;
        if (reset) {
          const cleared = await clearPlayoffGames({
            leagueId: dynasty.league_id,
            seasonId: seasonId.value,
            weeks,
          });
          if (!cleared.ok) return { content: cleared.error };
          clearedCount = cleared.value.deleted;
        }

        const week = weeks[0] ?? config.lastWeek + 1;
        const bracket = bracketRound({
          seeds: seeds.value.seeds,
          rounds: config.playoffRounds,
          round: 1,
          results: new Map(),
        });
        const games = bracket.matchups
          .filter(
            (
              match
            ): match is {
              home: { id: string; name: string };
              away: { id: string; name: string };
            } => !!match.home && !!match.away
          )
          .map((match) => ({
            homeTeamId: match.home.id,
            awayTeamId: match.away.id,
          }));
        if (games.length === 0) {
          return { content: "No first-round matchups could be made from these seeds." };
        }

        const opened = await openPlayoffRound({
          leagueId: dynasty.league_id,
          week,
          seasonId: seasonId.value,
          games,
        });
        if (!opened.ok) return { content: opened.error };

        const settings = {
          ...(dynasty.settings ?? {}),
          playoff_field: { season_number: dynasty.season_number, teams: seeds.value.seeds },
        };
        const applied = await applyDynastyState({
          dynastyId: dynasty.id,
          expected: dynastyStateOf(dynasty),
          next: { season_number: dynasty.season_number, phase: "postseason", week: 1 },
          settings,
        });
        if (!applied.ok) return { content: applied.error };

        await logDynastyChange({
          dynastyId: dynasty.id,
          leagueId: dynasty.league_id,
          action: "league-admin.playoff-setup",
          summary: `${reset ? "Reset" : "Created"} the Season ${dynasty.season_number} playoff bracket: ${games.length} first-round games, ${seeds.value.seeds.length} seeds${reset ? `, ${clearedCount} old games cleared` : ""}`,
          actorDiscordId: ctx.discordUserId,
          actorName: actorName(ctx),
        });

        const lines = [
          reset
            ? `♻️ **Season ${dynasty.season_number} playoff bracket reset** — round 1 is open.`
            : `🏆 **Season ${dynasty.season_number} playoff bracket created** — round 1 is open.`,
          `**Field** — ${seeds.value.seeds.length} seeds, from ${seeds.value.fromField ? "the playoff field" : "the standings"}`,
          `**${labelForWeek(labels, week)}** — ${opened.value.inserted} game${opened.value.inserted === 1 ? "" : "s"} on the calendar${reset ? ` · ${clearedCount} old game${clearedCount === 1 ? "" : "s"} cleared` : ""}`,
        ];
        for (const match of bracket.matchups) {
          if (match.home && match.away) lines.push(`• ${match.home.name} vs ${match.away.name}`);
          else if (match.home || match.away) lines.push(`• ${(match.home ?? match.away)!.name} — bye`);
        }
        lines.push(
          "",
          "Record results with `/league-admin playoff-result` — the winners advance to the next round."
        );
        return { content: lines.join("\n").slice(0, DISCORD_MAX) };
      }

      // Before the post-season: save the field the bracket will use.
      const seeds = await playoffSeedsFrom(dynasty, config);
      if (!seeds.ok) return { content: seeds.error };
      if (seeds.value.seeds.length < 2) {
        return {
          content:
            "No playoff field to build yet. Qualify teams with `/league-admin playoff-qualify` or name them with `/season playoffs teams:…`.",
        };
      }
      const settings = {
        ...(dynasty.settings ?? {}),
        playoff_field: { season_number: dynasty.season_number, teams: seeds.value.seeds },
      };
      const applied = await applyDynastyState({
        dynastyId: dynasty.id,
        expected: dynastyStateOf(dynasty),
        next: dynastyStateOf(dynasty),
        settings,
      });
      if (!applied.ok) return { content: applied.error };

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league-admin.playoff-setup",
        summary: `Saved the Season ${dynasty.season_number} playoff field (${seeds.value.seeds.length} seeds) for the bracket`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        `🏆 **Playoff field saved for Season ${dynasty.season_number}** — ${seeds.value.seeds.length} seeds, from ${seeds.value.fromField ? "the playoff field" : "the standings"}.`,
        ...seeds.value.seeds.map((seed, index) => `${index + 1}. ${seed.name}`),
        "",
        `The post-season is not open yet (${dynastyStateLabel(dynasty)}). Final regular week → \`/advance\` opens round 1 from these seeds.`,
      ];
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /league-admin playoff-result ───────────────────────────────────────

registerCommand("league-admin_playoff-result", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: ADMIN_STAFF_ONLY };

      if (dynasty.phase !== "postseason") {
        return {
          content: `The playoffs are not open yet (now: ${dynastyStateLabel(dynasty)}). Open the bracket with \`/league-admin playoff-setup\` or \`/advance\` from the final regular week.`,
        };
      }
      const config = seasonConfig(dynasty);
      if (config.playoffRounds <= 0) {
        return { content: `${dynasty.name} has no playoffs in this game title.` };
      }

      const rawHome = stringOption(ctx, "home");
      const rawAway = stringOption(ctx, "away");
      if (!rawHome || !rawAway) {
        return { content: "Give both teams, e.g. `home:Alabama away:Georgia`." };
      }
      const homeTeam = await resolveFranchise(leagueId, rawHome);
      if (!homeTeam.ok) return { content: homeTeam.error };
      const awayTeam = await resolveFranchise(leagueId, rawAway);
      if (!awayTeam.ok) return { content: awayTeam.error };
      if (homeTeam.value.id === awayTeam.value.id) {
        return { content: "Give two different teams." };
      }
      if (!hasOption(ctx, "home_score") || !hasOption(ctx, "away_score")) {
        return { content: "Give both final scores, e.g. `home_score:31 away_score:24`." };
      }
      const homeScoreResult = scoreOption(ctx, "home_score");
      if (!homeScoreResult.ok) return { content: homeScoreResult.error };
      const awayScoreResult = scoreOption(ctx, "away_score");
      if (!awayScoreResult.ok) return { content: awayScoreResult.error };
      if (homeScoreResult.value === awayScoreResult.value) {
        return {
          content:
            "Playoff games need a winner — a level score would not advance anyone. Add a score that decides the game (or use `/league result` for a bowl game).",
        };
      }

      const labelsResult = await listWeekLabels();
      if (!labelsResult.ok) return { content: labelsResult.error };
      const labels = labelsResult.value;
      const playoffs = await readPlayoffs(dynasty, config, labels);
      if (!playoffs.ok) return { content: playoffs.error };
      if (!playoffs.value.seasonId || playoffs.value.games.length === 0) {
        return {
          content: `No playoff bracket is on the calendar for Season ${dynasty.season_number} yet. Run \`/league-admin playoff-setup\` first.`,
        };
      }
      const { weeks, seasonId, games } = playoffs.value;
      const game = games.find(
        (row) =>
          (row.homeTeamId === homeTeam.value.id && row.awayTeamId === awayTeam.value.id) ||
          (row.homeTeamId === awayTeam.value.id && row.awayTeamId === homeTeam.value.id)
      );
      if (!game) {
        return {
          content: `No playoff game between ${homeTeam.value.name} and ${awayTeam.value.name} for Season ${dynasty.season_number}. Check \`/league-admin playoff-bracket\`.`,
        };
      }
      const round = weeks.indexOf(game.week) + 1;
      if (round < 1) {
        return { content: "That game is not in a playoff round week." };
      }

      // Map the typed home/away scores onto the fixture's own home/away order.
      const typedHomeIsFixtureHome = game.homeTeamId === homeTeam.value.id;
      const homeScore = typedHomeIsFixtureHome ? homeScoreResult.value : awayScoreResult.value;
      const awayScore = typedHomeIsFixtureHome ? awayScoreResult.value : homeScoreResult.value;
      const wasPlayed = isResolved(game);
      if (wasPlayed && game.homeScore === homeScore && game.awayScore === awayScore) {
        return {
          content: `That result is already on record: ${game.homeName} ${game.homeScore}–${game.awayScore} ${game.awayName} (${labelForWeek(labels, game.week)}).`,
        };
      }
      if (wasPlayed && games.some((row) => weeks.indexOf(row.week) + 1 > round)) {
        return {
          content:
            "That game is already final and a later playoff round is on the calendar. Reset the bracket with `/league-admin playoff-setup reset:true` to change an earlier result.",
        };
      }
      const before = wasPlayed
        ? `${game.homeName} ${game.homeScore}–${game.awayScore} ${game.awayName}`
        : null;

      const written = await setGameScore({
        leagueId: dynasty.league_id,
        gameId: game.id,
        homeScore,
        awayScore,
      });
      if (!written.ok) return { content: written.error };

      // Re-read every playoff fixture to judge the round and build the next one.
      const after = await readGamesForWeeks(dynasty.league_id, weeks, seasonId);
      if (!after.ok) return { content: after.error };
      const afterGames = after.value;
      const week = game.week;
      const label = labelForWeek(labels, week);
      const weekGames = afterGames.filter((row) => row.week === week);
      const unplayed = weekGames.filter((row) => !isResolved(row));
      const winner = homeScore > awayScore ? "home" : "away";
      const winnerName = winner === "home" ? game.homeName : game.awayName;

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league-admin.playoff-result",
        summary: `Playoff result (${label}): ${game.homeName} ${homeScore}–${awayScore} ${game.awayName}${before ? ` (was ${before})` : ""}`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        `✅ **Playoff result ${wasPlayed ? "corrected" : "recorded"}** — ${label}`,
        `**Game** — ${game.homeName} ${homeScore}–${awayScore} ${game.awayName} · **${winnerName}** advances`,
      ];
      if (before) lines.push(`**Was** — ${before}`);

      if (unplayed.length > 0) {
        lines.push(
          "",
          `**${label}** — ${weekGames.length - unplayed.length} of ${weekGames.length} games decided. Still to play:`
        );
        for (const row of unplayed.slice(0, 6)) lines.push(`• ${row.homeName} vs ${row.awayName}`);
        if (unplayed.length > 6) lines.push(`…and ${unplayed.length - 6} more.`);
        lines.push(
          "",
          "The next round opens when every game in this round has a result."
        );
        return { content: lines.join("\n").slice(0, DISCORD_MAX) };
      }

      if (round < config.playoffRounds) {
        const seeds = await playoffSeedsFrom(dynasty, config);
        if (!seeds.ok) {
          return {
            content: [
              ...lines,
              "",
              `**${label} is complete**, but the next round could not be built: ${seeds.error}`,
            ].join("\n"),
          };
        }
        if (seeds.value.seeds.length < 2) {
          return {
            content: [
              ...lines,
              "",
              `**${label} is complete**, but no seeds are on record to build the next round. Set the field with \`/league-admin playoff-qualify\` or \`/league-admin playoff-setup\`.`,
            ].join("\n"),
          };
        }
        const results = playoffsByRound(afterGames, weeks);
        const nextRound = round + 1;
        const nextWeek = weeks[nextRound - 1] ?? config.lastWeek + nextRound;
        const bracket = bracketRound({
          seeds: seeds.value.seeds,
          rounds: config.playoffRounds,
          round: nextRound,
          results,
        });
        const complete = bracket.matchups.filter(
          (
            match
          ): match is {
            home: { id: string; name: string };
            away: { id: string; name: string };
          } => !!match.home && !!match.away
        );
        if (complete.length === 0) {
          return {
            content: [
              ...lines,
              "",
              `**${label} is complete**, but the next round has no matchups yet (a result behind it is missing). Check the earlier rounds with \`/league-admin playoff-bracket\`.`,
            ].join("\n"),
          };
        }
        const opened = await openPlayoffRound({
          leagueId: dynasty.league_id,
          week: nextWeek,
          seasonId,
          games: complete.map((match) => ({
            homeTeamId: match.home.id,
            awayTeamId: match.away.id,
          })),
        });
        if (!opened.ok) {
          return {
            content: [
              ...lines,
              "",
              `**${label} is complete**, but the next round could not be put on the calendar: ${opened.error}`,
            ].join("\n"),
          };
        }

        // Move the season to the next round once every round through this one is done.
        let stateNote: string | null = null;
        const throughRoundDone = weeks
          .slice(0, round)
          .every((roundWeek) => roundComplete(afterGames, roundWeek));
        if (throughRoundDone && dynasty.week <= round) {
          const applied = await applyDynastyState({
            dynastyId: dynasty.id,
            expected: dynastyStateOf(dynasty),
            next: {
              season_number: dynasty.season_number,
              phase: "postseason",
              week: nextRound,
            },
          });
          stateNote = applied.ok
            ? `**State** — playoffs, round ${nextRound} of ${config.playoffRounds}.`
            : `The next round is on the calendar, but the season state could not move: ${applied.error}`;
        }

        const nextLabel = labelForWeek(labels, nextWeek);
        lines.push(
          "",
          `**${label} is complete** — ${nextLabel} is open.`,
          ...complete.map((match) => `• ${match.home.name} vs ${match.away.name}`)
        );
        if (stateNote) lines.push("", stateNote);
        lines.push("", "Record the next results with `/league-admin playoff-result`.");
        return { content: lines.join("\n").slice(0, DISCORD_MAX) };
      }

      // Final round complete: name the champion, but leave closing to season-close.
      const finalGames = afterGames.filter((row) => row.week === week && isResolved(row));
      const decided = finalGames[finalGames.length - 1];
      const finalSide = decided ? winnerOf(decided) : null;
      const championName = decided
        ? finalSide === "home"
          ? decided.homeName
          : finalSide === "away"
            ? decided.awayName
            : null
        : null;
      lines.push("", `**${label} is complete**`);
      if (championName) {
        lines.push(
          `🏆 **Champion** — ${championName}`,
          "",
          "Close the season with `/league-admin season-close` to record the champion and open the off-season."
        );
      } else {
        lines.push(
          "No champion could be read from the final result. Check `/league-admin playoff-bracket`, then close the season with `/league-admin season-close`."
        );
      }
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /league-admin season-close ─────────────────────────────────────────

registerCommand("league-admin_season-close", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: ADMIN_STAFF_ONLY };

      if (dynasty.phase === "offseason") {
        return {
          content: `Season ${dynasty.season_number} is already closed. Start the next season with \`/league-admin season-start\`.`,
        };
      }
      if (dynasty.phase === "setup") {
        return { content: "This dynasty hasn't opened a season yet. Use `/season start`." };
      }
      if (dynasty.phase === "preseason") {
        return {
          content:
            "The preseason has no games yet. `/advance` opens Week 1 before a season can be closed.",
        };
      }

      const config = seasonConfig(dynasty);
      const force = ctx.options.force === true;
      if (dynasty.phase === "regular") {
        if (dynasty.week < config.lastWeek) {
          return {
            content: `Season ${dynasty.season_number} is at Week ${dynasty.week} of ${config.lastWeek}. Finish the regular season and close the season after the final week.`,
          };
        }
        if (config.playoffRounds > 0) {
          return {
            content: `This title has a ${config.playoffRounds}-round playoff. Open the bracket with \`/advance\` from the final regular week and record the results before closing the season.`,
          };
        }
      }

      const loaded = await loadSeasonSchedule(dynasty);
      if (!loaded.ok) return { content: loaded.error };
      const { labels, games } = loaded.value;
      if (games.length === 0) {
        return {
          content: `No games are on the calendar for Season ${dynasty.season_number}. Nothing to close.`,
        };
      }
      const unplayed = games.filter((game) => !isResolved(game));
      if (unplayed.length > 0 && !force) {
        const sample = unplayed
          .slice(0, 5)
          .map((game) => `${labelForWeek(labels, game.week)}: ${game.homeName} vs ${game.awayName}`);
        return {
          content: [
            `Season ${dynasty.season_number} still has ${unplayed.length} game${unplayed.length === 1 ? "" : "s"} without a final score (of ${games.length}).`,
            ...sample.map((line) => `• ${line}`),
            unplayed.length > 5 ? `…and ${unplayed.length - 5} more.` : "",
            "",
            "Record them with `/league result` or ask coaches to use `/league report`, then run this again. To close anyway, add `force:true`.",
          ]
            .filter(Boolean)
            .join("\n")
            .slice(0, DISCORD_MAX),
        };
      }

      // Work out the champion: the final winner, or the best record with no playoffs.
      let champion: { id: string; name: string } | null = null;
      let runnerUp: string | null = null;
      if (dynasty.phase === "postseason" && config.playoffRounds > 0) {
        const playoffs = await readPlayoffs(dynasty, config, labels);
        if (!playoffs.ok) return { content: playoffs.error };
        const finalWeek = playoffs.value.weeks[config.playoffRounds - 1];
        const finalGames =
          finalWeek === undefined
            ? []
            : playoffs.value.games.filter((game) => game.week === finalWeek && isResolved(game));
        const decided = finalGames[finalGames.length - 1];
        if (decided) {
          const side = winnerOf(decided);
          if (side === "home") {
            champion = { id: decided.homeTeamId, name: decided.homeName };
            runnerUp = decided.awayName;
          } else if (side === "away") {
            champion = { id: decided.awayTeamId, name: decided.awayName };
            runnerUp = decided.homeName;
          }
        }
      } else {
        const standings = await readStandings(dynasty.league_id, config.lastWeek);
        if (!standings.ok) return { content: standings.error };
        const top = standings.value[0];
        if (top) champion = { id: top.franchiseId, name: top.name };
      }

      let record: string | null = null;
      if (champion) {
        let wins = 0;
        let losses = 0;
        let ties = 0;
        for (const game of games) {
          if (!isResolved(game)) continue;
          const isHome = game.homeTeamId === champion.id;
          const isAway = game.awayTeamId === champion.id;
          if (!isHome && !isAway) continue;
          const own = isHome ? game.homeScore : game.awayScore;
          const other = isHome ? game.awayScore : game.homeScore;
          if (own > other) wins += 1;
          else if (own < other) losses += 1;
          else ties += 1;
        }
        record = `${wins}-${losses}${ties > 0 ? `-${ties}` : ""}`;
      }

      // Record the champion in league history when it is not there yet.
      let historyNote =
        "No champion was recorded (no final result on record). Use `/league champion` to record one.";
      if (champion) {
        const existing = await listLeagueHistory(dynasty.id, dynasty.season_number);
        if (!existing.ok) return { content: existing.error };
        const already = existing.value.find((row) => row.kind === "champion");
        if (already) {
          historyNote = `Champion already on record: ${already.team}.`;
        } else {
          const saved = await saveLeagueHistoryRecord({
            dynastyId: dynasty.id,
            leagueId: dynasty.league_id,
            kind: "champion",
            seasonNumber: dynasty.season_number,
            label: "",
            team: champion.name,
            runnerUp,
            record,
            notes: "Recorded when the season closed.",
            actorDiscordId: ctx.discordUserId,
            actorName: actorName(ctx),
          });
          if (!saved.ok) {
            return {
              content: `The season could not be closed because the champion record failed to save: ${saved.error}`,
            };
          }
          historyNote = "Champion saved to league history.";
        }
      }

      const applied = await applyDynastyState({
        dynastyId: dynasty.id,
        expected: dynastyStateOf(dynasty),
        next: { season_number: dynasty.season_number, phase: "offseason", week: 0 },
      });
      if (!applied.ok) return { content: applied.error };

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league-admin.season-close",
        summary: `Closed Season ${dynasty.season_number}${champion ? ` — champion ${champion.name} (${record})` : ""}${unplayed.length > 0 && force ? ` with ${unplayed.length} unplayed game${unplayed.length === 1 ? "" : "s"} (forced)` : ""}`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        `🏁 **Season ${dynasty.season_number} closed** — ${dynasty.name}`,
        `**Games** — ${games.length - unplayed.length} of ${games.length} with a final score${unplayed.length > 0 && force ? ` · ${unplayed.length} closed without a score (forced)` : ""}`,
      ];
      if (champion) {
        lines.push(
          `**Champion** — ${champion.name}${record ? ` (${record})` : ""}${runnerUp ? ` · Runner-up ${runnerUp}` : ""}`
        );
      } else {
        lines.push("**Champion** — not determined from the results on record.");
      }
      lines.push(
        `**History** — ${historyNote}`,
        "",
        `Start Season ${dynasty.season_number + 1} with \`/league-admin season-start\`.`
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /league-admin season-start ─────────────────────────────────────────

registerCommand("league-admin_season-start", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };
      if (!(await canManageDynasty(ctx, dynasty))) return { content: ADMIN_STAFF_ONLY };

      if (dynasty.phase !== "offseason") {
        const messages: Record<string, string> = {
          setup: "This dynasty hasn't opened a season yet. Use `/season start` to open Season 1.",
          preseason: "The preseason is already open. Use `/advance` to begin the regular season.",
          regular: `Season ${dynasty.season_number} is still under way (${dynastyStateLabel(dynasty)}). Close it with \`/league-admin season-close\` first.`,
          postseason: `Season ${dynasty.season_number} is still in the playoffs (${dynastyStateLabel(dynasty)}). Close it with \`/league-admin season-close\` first.`,
        };
        return {
          content: messages[dynasty.phase] ?? "The season is still under way. Close it first.",
        };
      }

      let weeks: number | null = null;
      if (hasOption(ctx, "weeks")) {
        weeks = intOption(ctx, "weeks");
        if (weeks === null || weeks < 1 || weeks > 40) {
          return { content: "Regular-season length must be a whole number from 1 to 40 weeks." };
        }
      }

      const teams = await listTeams(dynasty.id);
      if (!teams.ok) return { content: teams.error };
      if (teams.value.length < 2) {
        return {
          content: `**${dynasty.name}** has ${teams.value.length} team${teams.value.length === 1 ? "" : "s"}. Add at least two with \`/teams setup\` before starting the season.`,
        };
      }

      const opened = startSeason(dynasty, { regularWeeks: weeks });
      if (!opened.ok) return { content: opened.error };

      const settings = { ...(dynasty.settings ?? {}) };
      if (weeks !== null) settings.regular_weeks = weeks;
      delete settings.playoff_field;

      const applied = await applyDynastyState({
        dynastyId: dynasty.id,
        expected: dynastyStateOf(dynasty),
        next: opened.state,
        settings,
      });
      if (!applied.ok) return { content: applied.error };

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league-admin.season-start",
        summary: `Started Season ${applied.value.season_number} preseason${weeks !== null ? ` (${weeks}-week regular season)` : ""}`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const config = seasonConfig(applied.value);
      const lines = [
        `🏈 **Season ${applied.value.season_number} is open** — ${dynasty.name}, preseason.`,
        `**Regular season** — ${config.regularWeeks} weeks, Week ${config.firstWeek}–${config.lastWeek} (${config.source})`,
        config.playoffRounds > 0
          ? `**Playoffs** — ${config.playoffRounds} rounds · ${config.championship}`
          : `**Playoffs** — none · ${config.championship}`,
        "",
        "`/advance` closes the preseason and opens the first regular-season week. Build the calendar with `/league schedule-generate` or `/league schedule-add` first if it is empty.",
      ];
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
