// src/lib/discord/commands/league.ts
//
// Staff league tools on the Rise Dynasty bot:
//
//   /league audit-log     [limit:N]   recent recorded changes for this dynasty
//   /league backup-create [label:…]   timestamped backup of all dynasty data
//   /league backup-list   [limit:N]   recent backups
//
// Staff means dynasty commissioners and admins, league owners, co-owners and
// commissioners, and Discord server admins (canManageDynasty). Every command
// is ephemeral. Backups are read-only snapshots: nothing is deleted or
// rewritten. Definitions live in src/lib/discord/dynasty-commands.ts.

import { registerCommand, type CommandContext } from "./registry";
import {
  createDynastyBackup,
  getDynasty,
  listDynastyAudit,
  listDynastyBackups,
  logDynastyChange,
} from "@/lib/dynasty/store";
import { canManageDynasty } from "./dynasty-access";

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
