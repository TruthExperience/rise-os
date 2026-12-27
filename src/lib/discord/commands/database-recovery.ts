// src/lib/discord/commands/database-recovery.ts
//
// /database-recovery — staff data checks and restore from a saved backup:
//   verify                        check dynasty data for problems
//   restore backup:<id> confirm:true  restore dynasty data from a backup
//
// Backups are saved by /league backup-create into rise_os.dynasty_backups.
// A restore always saves a safety copy of the current state first, so it can
// itself be undone. Definitions live in src/lib/discord/dynasty-commands.ts.

import { registerCommand, type CommandContext } from "./registry";
import {
  findDynastyBackup,
  getDynasty,
  listCoaches,
  listDynastyBackups,
  listReadyRows,
  listTeams,
  logDynastyChange,
  restoreDynastyBackup,
} from "@/lib/dynasty/store";
import { PHASE_LABEL, dynastyStateLabel } from "@/lib/dynasty/types";
import { verifyDynastyData } from "@/lib/dynasty/recovery-tools";
import { canManageDynasty } from "./dynasty-access";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/database-recovery`.";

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

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

function seconds(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000);
}

// ─── /database-recovery verify ──────────────────────────────────────────

registerCommand("database-recovery_verify", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const [teamsResult, coachesResult, readyResult, backupsResult] = await Promise.all([
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
    listReadyRows(dynasty.id),
    listDynastyBackups(dynasty.id, 3),
  ]);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);
  if (!readyResult.ok) return say(readyResult.error);
  if (!backupsResult.ok) return say(backupsResult.error);

  const result = verifyDynastyData({
    dynasty,
    teams: teamsResult.value,
    coaches: coachesResult.value,
    ready: readyResult.value,
  });
  const backups = backupsResult.value;

  const lines = [
    `🛠️ **${dynasty.name} — data verification**`,
    `**State** — ${dynastyStateLabel(dynasty)}`,
    `**Teams** — ${result.stats.teams} · **Coaches** — ${result.stats.activeCoaches} active (${result.stats.coaches} rows) · **Claimed teams** — ${result.stats.claimedTeams}`,
    backups.length === 0
      ? "**Backups** — none saved yet (`/league backup-create`)"
      : `**Backups** — ${backups.length} recent · latest \`${backups[0].id.slice(0, 8)}\` <t:${seconds(backups[0].created_at)}:R>`,
    "",
    result.ok ? "✅ **No problems found.**" : `⚠️ **Problems found (${result.issues.length})**`,
  ];

  for (const issue of result.issues) lines.push(`• ${issue}`);

  if (result.notes.length > 0) {
    lines.push("", "**Notes**");
    for (const note of result.notes) lines.push(`• ${note}`);
  }

  lines.push(
    "",
    "Restore a backup with `/database-recovery restore backup:<id> confirm:true`.",
    "A safety copy of the current state is saved before any restore."
  );
  return say(lines.join("\n"));
});

// ─── /database-recovery restore ─────────────────────────────────────────

registerCommand("database-recovery_restore", async (ctx) => {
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

      const backupQuery = stringOption(ctx, "backup");
      if (!backupQuery) {
        return { content: "Give the backup id from `/league backup-list`." };
      }
      if (ctx.options.confirm !== true) {
        return {
          content:
            "Nothing was changed. Restore overwrites the dynasty, teams, coaches and ready marks, so add `confirm:true` to run it. A safety copy of the current state is saved first.",
        };
      }

      const backupResult = await findDynastyBackup(dynasty.id, backupQuery);
      if (!backupResult.ok) return { content: backupResult.error };
      const backup = backupResult.value;

      const restored = await restoreDynastyBackup({
        dynasty,
        backup,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });
      if (!restored.ok) return { content: restored.error };
      const report = restored.value;

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "database-recovery.restore",
        summary: `Restored dynasty from backup ${report.backupId.slice(0, 8)} (safety copy ${report.safetyBackupId.slice(0, 8)})`,
        details: {
          backupId: report.backupId,
          safetyBackupId: report.safetyBackupId,
          teams: report.teams,
          coaches: report.coaches,
          ready: report.ready,
        },
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return {
        content: [
          "♻️ **Dynasty restored from backup**",
          `**Backup** — \`${report.backupId.slice(0, 8)}\` · saved <t:${seconds(report.backupCreatedAt)}:f>`,
          `**Restored** — ${report.teams} teams · ${report.coaches} coaches · ${report.ready} ready marks`,
          `**State** — Season ${report.state.season_number} · Week ${report.state.week} · ${PHASE_LABEL[report.state.phase]}`,
          `**Safety copy** — \`${report.safetyBackupId.slice(0, 8)}\` (the state before this restore)`,
          "",
          "Undo this restore by running `/database-recovery restore` with the safety copy id. Refresh public panels with `/panels refresh`.",
        ].join("\n"),
      };
    },
  };
});
