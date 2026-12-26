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
//
// Staff means dynasty commissioners and admins, league owners, co-owners and
// commissioners, and Discord server admins (canManageDynasty). Commands answer
// ephemerally; the public panels (`panel`, `rankings`, `coach-panel`,
// `history-panel`) post or edit a public message in the channel. Backups are
// read-only snapshots: nothing is deleted or rewritten. Definitions live in
// src/lib/discord/dynasty-commands.ts.

import { registerCommand, type CommandContext } from "./registry";
import {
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
  listScoreReports,
  logDynastyChange,
  resolveTeam,
  reviewScoreReport,
  saveCoachCareer,
  saveLeagueHistoryRecord,
  saveLeaguePanel,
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
  careerRecordLabel,
  cleanLeagueText,
  coachPanelText,
  competitionPanelText,
  formatReportNumber,
  historyKindLabel,
  historyPanelText,
  normalizeHistoryKind,
  parseCount,
  parseReportNumber,
  rankCoachLegacy,
  rankingsPanelText,
  scoreReportStatusLabel,
  scoreReportText,
  sortStandingRows,
  type RankingsRow,
} from "@/lib/dynasty/league-tools";
import {
  dynastyStateLabel,
  readBubbleTeams,
  roleLabel,
  type Dynasty,
} from "@/lib/dynasty/types";
import { readRankings } from "@/lib/dynasty/team-tools";
import {
  findWeekGame,
  isResolved,
  listFranchises,
  setGameScore,
  type FranchiseRef,
} from "@/lib/dynasty/schedule";
import { sportFamilyOf } from "@/lib/games/titles";
import { canManageDynasty } from "./dynasty-access";
import { sportsBossActorFor } from "./sportsboss-actor";
import { applyDevelopment, getLeagueDevelopment } from "@/lib/sportsboss/development-data";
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
