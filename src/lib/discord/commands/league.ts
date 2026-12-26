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
//
// Staff means dynasty commissioners and admins, league owners, co-owners and
// commissioners, and Discord server admins (canManageDynasty). Every command
// is ephemeral. Backups are read-only snapshots: nothing is deleted or
// rewritten. Definitions live in src/lib/discord/dynasty-commands.ts.

import { registerCommand, type CommandContext } from "./registry";
import {
  createDynastyBackup,
  getDynasty,
  getLeaguePanel,
  listCoachCareers,
  listCoachProfiles,
  listCoaches,
  listDynastyAudit,
  listDynastyBackups,
  listLeagueHistory,
  logDynastyChange,
  resolveTeam,
  saveCoachCareer,
  saveLeagueHistoryRecord,
  saveLeaguePanel,
} from "@/lib/dynasty/store";
import {
  CAREER_NOTES_MAX,
  CAREER_SEASONS_MAX,
  HISTORY_LABEL_MAX,
  HISTORY_NOTES_MAX,
  careerRecordLabel,
  cleanLeagueText,
  coachPanelText,
  historyKindLabel,
  historyPanelText,
  normalizeHistoryKind,
  parseCount,
  rankCoachLegacy,
} from "@/lib/dynasty/league-tools";
import { roleLabel, type Dynasty } from "@/lib/dynasty/types";
import { canManageDynasty } from "./dynasty-access";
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
