// src/lib/discord/commands/teamnotifications.ts
//
// Notification delivery history, health and alerts on the Rise Dynasty bot:
//
//   /teamnotifications health [days:…]   outcomes and counts
//   /teamnotifications alerts [days:…]   repeated failures
//   /teamnotifications export [days:…]   recent history as a CSV attachment
//
// Reads rise_os.notification_log (src/lib/dynasty/notification-log.ts).

import { registerCommand, type CommandContext } from "./registry";
import { getDynasty } from "@/lib/dynasty/store";
import { canManageDynasty } from "./dynasty-access";
import { listNotificationLog, type NotificationLogRow } from "@/lib/dynasty/notification-log";
import {
  notificationAlerts,
  notificationCsv,
  notificationStats,
} from "@/lib/dynasty/notification-tools";

const DISCORD_MAX = 2000;
const MAX_DAYS = 90;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/teamnotifications`.";

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isInteger(value) ? value : null;
}

function daysOption(ctx: CommandContext, fallback: number): number {
  const requested = intOption(ctx, "days");
  if (requested === null || requested < 1) return fallback;
  return Math.min(requested, MAX_DAYS);
}

function seconds(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000);
}

function percent(rate: number): string {
  return `${Math.round(rate * 1000) / 10}%`;
}

function latestFailure(rows: NotificationLogRow[]): string | null {
  // Rows arrive newest first; find the first failed one.
  return rows.find((row) => row.status === "failed")?.created_at ?? null;
}

// ─── /teamnotifications health ──────────────────────────────────────────

registerCommand("teamnotifications_health", async (ctx) => {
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

      const days = daysOption(ctx, 30);
      const sinceIso = new Date(Date.now() - days * 86400000).toISOString();
      const loaded = await listNotificationLog({ leagueId: dynasty.league_id, sinceIso, limit: 1000 });
      if (!loaded.ok) return { content: loaded.error };

      const rows = loaded.value;
      const stats = notificationStats(rows);
      const lines = [
        `🔔 **${dynasty.name} — notification health** · last ${days} day${days === 1 ? "" : "s"}`,
        `**Attempted** — ${stats.total} · ${stats.sent} sent · ${stats.failed} failed · ${stats.skipped} skipped`,
        `**Failure rate** — ${stats.sent + stats.failed > 0 ? percent(stats.failureRate) : "—"}`,
        `**By type** — channel posts ${stats.channel} · direct messages ${stats.dm}`,
      ];
      if (stats.total === 0) {
        lines.push(
          "",
          `No notifications have been attempted in the last ${days} day${days === 1 ? "" : "s"}.`,
          "Announcements need a channel from `/notifications channel`; try `/notifications test`."
        );
        return { content: lines.join("\n") };
      }

      lines.push("", "**By category**");
      for (const entry of stats.byCategory.slice(0, 12)) {
        lines.push(
          `• **${entry.label}** — ${entry.sent} sent · ${entry.failed} failed · ${entry.skipped} skipped`
        );
      }
      if (stats.byCategory.length > 12) {
        lines.push(`…and ${stats.byCategory.length - 12} more categories.`);
      }
      const last = latestFailure(rows);
      if (last) {
        lines.push("", `**Last failure** — <t:${seconds(last)}:R>`);
      }
      lines.push(
        "",
        "History starts from this update; failures show why Discord refused a post or DM.",
        "Check repeated failures with `/teamnotifications alerts`."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /teamnotifications alerts ──────────────────────────────────────────

registerCommand("teamnotifications_alerts", async (ctx) => {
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

      const days = daysOption(ctx, 14);
      const sinceIso = new Date(Date.now() - days * 86400000).toISOString();
      const loaded = await listNotificationLog({ leagueId: dynasty.league_id, sinceIso, limit: 1000 });
      if (!loaded.ok) return { content: loaded.error };

      const rows = loaded.value;
      const stats = notificationStats(rows);
      const alerts = notificationAlerts(rows, { minFailures: 2 });
      const lines = [
        `⚠️ **${dynasty.name} — notification alerts** · last ${days} day${days === 1 ? "" : "s"}`,
        `**Attempted** — ${stats.total} · ${stats.sent} sent · ${stats.failed} failed`,
      ];

      if (alerts.length === 0) {
        lines.push(
          "",
          stats.failed === 0
            ? "✅ No failures in this window."
            : `✅ No repeated failures (${stats.failed} single failure${stats.failed === 1 ? "" : "s"} below the alert level of 2).`,
          "Full outcomes are in `/teamnotifications health`."
        );
        return { content: lines.join("\n") };
      }

      lines.push("", "**Repeated failures** (2 or more in this window)");
      for (const alert of alerts.slice(0, 15)) {
        const when = alert.lastFailureAt ? ` · last <t:${seconds(alert.lastFailureAt)}:R>` : "";
        lines.push(`• **${alert.label}** — ${alert.message}${when}`);
      }
      if (alerts.length > 15) lines.push(`…and ${alerts.length - 15} more.`);
      lines.push(
        "",
        "Common causes: the bot lacks Send Messages or Add Reactions in the channel, or a coach has direct messages closed. Check permissions or ask the coach to open DMs, then test with `/notifications test`."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /teamnotifications export ──────────────────────────────────────────

registerCommand("teamnotifications_export", async (ctx) => {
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

      const days = daysOption(ctx, 30);
      const sinceIso = new Date(Date.now() - days * 86400000).toISOString();
      const loaded = await listNotificationLog({
        leagueId: dynasty.league_id,
        sinceIso,
        limit: 1000,
      });
      if (!loaded.ok) return { content: loaded.error };

      const rows = loaded.value;
      const csv = notificationCsv(rows);
      const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const filename = `notifications-${stamp}.csv`;
      const content =
        rows.length === 0
          ? `📄 **Notification export** — no notifications in the last ${days} day${days === 1 ? "" : "s"}. The CSV file has the header row only.`
          : `📄 **Notification export** — ${rows.length} record${rows.length === 1 ? "" : "s"} from the last ${days} day${days === 1 ? "" : "s"}. Columns: id, time, type, category, outcome, target, error, summary, related record.`;

      return {
        content,
        files: [
          {
            filename,
            contentType: "text/csv; charset=utf-8",
            data: Buffer.from(csv, "utf8"),
          },
        ],
      };
    },
  };
});
