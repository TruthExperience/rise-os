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
import {
  applyDynastyState,
  getDynasty,
  logDynastyChange,
} from "@/lib/dynasty/store";
import { dynastyStateLabel, dynastyStateOf } from "@/lib/dynasty/types";
import { canManageDynasty } from "./dynasty-access";
import {
  countNotificationLog,
  listNotificationLog,
  pruneNotificationLog,
  type NotificationLogRow,
} from "@/lib/dynasty/notification-log";
import {
  NOTIFICATION_RETENTION_DEFAULT_DAYS,
  NOTIFICATION_RETENTION_MAX_DAYS,
  notificationAlerts,
  notificationCategoryLabel,
  notificationCsv,
  notificationRetentionCutoffIso,
  notificationRetentionSettings,
  notificationStats,
  notificationTimeline,
  readNotificationRetentionDays,
} from "@/lib/dynasty/notification-tools";
import {
  ANNOUNCEMENT_EVENTS,
  announcementSummaryLines,
  readAnnouncementSettings,
} from "@/lib/discord/announce-tools";
import {
  getDynastyChannel,
  postDynastyEmbed,
} from "@/lib/discord/dispute-discord";
import { logNotification } from "@/lib/dynasty/notification-log";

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

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

function targetLabel(row: { kind: string; target: string | null }): string {
  if (!row.target) return "—";
  return row.kind === "dm" ? `<@${row.target}>` : `<#${row.target}>`;
}

function durationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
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

// ─── /teamnotifications history ─────────────────────────────────────────

registerCommand("teamnotifications_history", async (ctx) => {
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

      const rawStatus = typeof ctx.options.status === "string" ? ctx.options.status : "all";
      const statusFilter = ["sent", "failed", "skipped"].includes(rawStatus) ? rawStatus : "all";
      const requested = intOption(ctx, "limit");
      const limit = requested !== null && requested >= 1 ? Math.min(requested, 25) : 10;

      const loaded = await listNotificationLog({ leagueId: dynasty.league_id, limit: 200 });
      if (!loaded.ok) return { content: loaded.error };
      const rows = loaded.value
        .filter((row) => statusFilter === "all" || row.status === statusFilter)
        .slice(0, limit);

      const lines = [
        `📜 **${dynasty.name} — notification history**`,
        `**Filter** — ${statusFilter === "all" ? "all outcomes" : statusFilter} · showing ${rows.length}`,
      ];
      if (rows.length === 0) {
        lines.push(
          "",
          loaded.value.length === 0
            ? "No notification records yet. The bot logs channel announcements and DMs when it tries to send them."
            : `No ${statusFilter} records in recent history. Check other outcomes or use \`/teamnotifications health\`.`
        );
        return { content: lines.join("\n") };
      }

      lines.push("");
      for (const row of rows) {
        const icon = row.status === "sent" ? "✅" : row.status === "failed" ? "❌" : "⏭️";
        const kind = row.kind === "dm" ? "DM" : "channel";
        lines.push(
          `${icon} <t:${seconds(row.created_at)}:f> · **${notificationCategoryLabel(row.category)}** · ${kind} → ${targetLabel(row)} · _${row.status}_`
        );
        if (row.summary) {
          lines.push(`  ${row.summary.length > 100 ? `${row.summary.slice(0, 99)}…` : row.summary}`);
        }
        if (row.status === "failed" && row.error) {
          lines.push(`  ❌ ${row.error}`);
        }
      }
      lines.push(
        "",
        "Newest first. Export the full window with `/teamnotifications export`."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /teamnotifications retention ───────────────────────────────────────

registerCommand("teamnotifications_retention", async (ctx) => {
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

      const rawDays = ctx.options.days;
      const viewOnly = rawDays === undefined || rawDays === null;

      if (viewOnly) {
        const current = readNotificationRetentionDays(dynasty.settings);
        const cutoff = notificationRetentionCutoffIso(current);
        const [total, older] = await Promise.all([
          countNotificationLog({ leagueId: dynasty.league_id }),
          countNotificationLog({ leagueId: dynasty.league_id, beforeIso: cutoff }),
        ]);
        if (!total.ok) return { content: total.error };
        if (!older.ok) return { content: older.error };
        return {
          content: [
            `🗂️ **${dynasty.name} — notification retention**`,
            `**Keep** — ${current} day${current === 1 ? "" : "s"}${current === NOTIFICATION_RETENTION_DEFAULT_DAYS && dynasty.settings?.notification_retention_days === undefined ? " (default)" : ""}`,
            `**Stored** — ${total.value} record${total.value === 1 ? "" : "s"} · ${older.value} older than ${current} day${current === 1 ? "" : "s"}`,
            "",
            `Set it with \`/teamnotifications retention days:N\` (1–${NOTIFICATION_RETENTION_MAX_DAYS}). Setting it removes older records right away.`,
            "Retention applies to this dynasty's notification history only.",
          ].join("\n"),
        };
      }

      const days = intOption(ctx, "days");
      if (days === null || days < 1 || days > NOTIFICATION_RETENTION_MAX_DAYS) {
        return {
          content: `Retention must be a whole number of days from 1 to ${NOTIFICATION_RETENTION_MAX_DAYS}.`,
        };
      }

      const settings = notificationRetentionSettings(dynasty.settings, days);
      const applied = await applyDynastyState({
        dynastyId: dynasty.id,
        expected: dynastyStateOf(dynasty),
        next: dynastyStateOf(dynasty),
        settings,
      });
      if (!applied.ok) return { content: applied.error };

      const cutoff = notificationRetentionCutoffIso(days);
      const pruned = await pruneNotificationLog({
        leagueId: dynasty.league_id,
        beforeIso: cutoff,
      });
      if (!pruned.ok) {
        return {
          content: `Retention is now ${days} day${days === 1 ? "" : "s"}, but old records could not be removed: ${pruned.error}`,
        };
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "teamnotifications.retention",
        summary: `Set notification retention to ${days} day${days === 1 ? "" : "s"} (removed ${pruned.value.deleted} old record${pruned.value.deleted === 1 ? "" : "s"})`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const remaining = await countNotificationLog({ leagueId: dynasty.league_id });
      return {
        content: [
          `🗂️ **Notification retention set** — ${days} day${days === 1 ? "" : "s"}`,
          `**Removed** — ${pruned.value.deleted} record${pruned.value.deleted === 1 ? "" : "s"} older than <t:${seconds(cutoff)}:d>`,
          `**Stored now** — ${remaining.ok ? `${remaining.value} record${remaining.value === 1 ? "" : "s"}` : "could not be counted"}`,
          "",
          "New records older than this are not removed automatically; run this command again to prune.",
        ].join("\n"),
      };
    },
  };
});

// ─── /teamnotifications status ──────────────────────────────────────────

registerCommand("teamnotifications_status", async (ctx) => {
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

      const ann = readAnnouncementSettings(dynasty.settings);
      const lines = [`🩺 **${dynasty.name} — team notifications status**`];

      if (!ann.channelId) {
        lines.push("**Channel** — not set. Run `/notifications channel` to choose one.");
      } else {
        const info = await getDynastyChannel(ann.channelId);
        if (!info.ok) {
          lines.push(`**Channel** — <#${ann.channelId}> · ⚠️ ${info.error}`);
        } else {
          const textTypes = new Set([0, 5, 10, 11, 12]);
          const bits = [info.channel.name ? `#${info.channel.name}` : "unnamed"];
          bits.push(
            textTypes.has(info.channel.type)
              ? "text channel"
              : `channel type ${info.channel.type} — posting may fail`
          );
          if (info.channel.guild_id && ctx.guildId && info.channel.guild_id !== ctx.guildId) {
            bits.push("in a different server");
          }
          lines.push(`**Channel** — <#${ann.channelId}> · ${bits.join(" · ")}`);
        }
      }

      const onCount = ANNOUNCEMENT_EVENTS.filter((entry) => ann.events[entry.key]).length;
      lines.push(`**Events** — ${onCount} of ${ANNOUNCEMENT_EVENTS.length} on`);
      for (const line of announcementSummaryLines(dynasty.settings)) lines.push(`  ${line}`);

      const sinceIso = new Date(Date.now() - 7 * 86400000).toISOString();
      const loaded = await listNotificationLog({ leagueId: dynasty.league_id, sinceIso, limit: 1000 });
      if (!loaded.ok) {
        lines.push(`**Last 7 days** — ${loaded.error}`);
      } else {
        const stats = notificationStats(loaded.value);
        const last = latestFailure(loaded.value);
        lines.push(
          `**Last 7 days** — attempted ${stats.total} · ${stats.sent} sent · ${stats.failed} failed · ${stats.skipped} skipped${last ? ` · last failure <t:${seconds(last)}:R>` : ""}`
        );
      }

      lines.push(
        "",
        "**Permissions** — Discord does not report the bot's channel permissions here. The bot needs View Channel, Send Messages and Embed Links. Run `/teamnotifications test` to post a test embed and prove delivery."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /teamnotifications summary ─────────────────────────────────────────

registerCommand("teamnotifications_summary", async (ctx) => {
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

      const days = daysOption(ctx, 7);
      const sinceIso = new Date(Date.now() - days * 86400000).toISOString();
      const loaded = await listNotificationLog({ leagueId: dynasty.league_id, sinceIso, limit: 1000 });
      if (!loaded.ok) return { content: loaded.error };

      const rows = loaded.value;
      const stats = notificationStats(rows);
      const alerts = notificationAlerts(rows, { minFailures: 2 });
      const top = stats.byCategory[0] ?? null;
      const last = latestFailure(rows);
      const lines = [
        `📊 **${dynasty.name} — notification summary** · last ${days} day${days === 1 ? "" : "s"}`,
        `**Delivery** — ${stats.sent} sent · ${stats.failed} failed · ${stats.skipped} skipped · ${stats.sent + stats.failed > 0 ? percent(stats.failureRate) : "—"} failure rate`,
        `**Split** — ${stats.channel} channel posts · ${stats.dm} direct messages`,
      ];
      if (stats.total === 0) {
        lines.push(
          "",
          "No notifications attempted in this window.",
          "Run `/teamnotifications status` to check the channel setup, or `/teamnotifications test` to send a test embed."
        );
        return { content: lines.join("\n") };
      }
      lines.push(
        `**Most active** — ${top ? `${top.label} (${top.total})` : "none"}`,
        `**Last failure** — ${last ? `<t:${seconds(last)}:R>` : "none"}`,
        `**Needs attention** — ${alerts.length === 0 ? "nothing repeated" : `${alerts.length} repeated failure${alerts.length === 1 ? "" : "s"} (see \`/teamnotifications alerts\`)`}`,
        "",
        "Details: `/teamnotifications health`, `/teamnotifications history`, `/teamnotifications timeline`."
      );
      return { content: lines.join("\n") };
    },
  };
});

// ─── /teamnotifications test ────────────────────────────────────────────

registerCommand("teamnotifications_test", async (ctx) => {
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

      const ann = readAnnouncementSettings(dynasty.settings);
      if (!ann.channelId) {
        return {
          content:
            "No announcement channel is set yet. Run `/notifications channel` in the channel that should get announcements.",
        };
      }

      const on = ANNOUNCEMENT_EVENTS.filter((entry) => ann.events[entry.key]).map(
        (entry) => entry.label
      );
      const embed = {
        title: `🔔 Test announcement — ${dynasty.name}`,
        description: "Notifications from the Rise Dynasty bot will appear in this channel.",
        color: 0x3b82f6,
        fields: [
          { name: "State", value: dynastyStateLabel(dynasty), inline: true },
          { name: "Categories on", value: on.length > 0 ? on.join(", ") : "none", inline: false },
        ],
        footer: { text: "Sent by /teamnotifications test" },
        timestamp: new Date().toISOString(),
      };

      const posted = await postDynastyEmbed(ann.channelId, embed);
      await logNotification({
        leagueId: dynasty.league_id,
        dynastyId: dynasty.id,
        kind: "channel",
        category: "notifications_test",
        target: ann.channelId,
        status: posted.ok ? "sent" : "failed",
        error: posted.ok ? null : posted.error,
        summary: `Test embed for ${dynasty.name}`,
        createdByDiscordId: ctx.discordUserId,
      });

      if (!posted.ok) {
        return {
          content: `Could not post the test embed in <#${ann.channelId}>: ${posted.error} Check that the bot can view the channel and send messages.`,
        };
      }
      return {
        content: [
          `✅ **Test embed sent** — <#${ann.channelId}>`,
          `**Categories on** — ${on.length > 0 ? on.join(", ") : "none"}`,
          "",
          "If nothing appeared, give the bot View Channel, Send Messages and Embed Links in that channel.",
        ].join("\n"),
      };
    },
  };
});

// ─── /teamnotifications timeline ────────────────────────────────────────

registerCommand("teamnotifications_timeline", async (ctx) => {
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

      const days = daysOption(ctx, 7);
      const sinceIso = new Date(Date.now() - days * 86400000).toISOString();
      const loaded = await listNotificationLog({ leagueId: dynasty.league_id, sinceIso, limit: 1000 });
      if (!loaded.ok) return { content: loaded.error };

      const rows = loaded.value;
      const timeline = notificationTimeline(rows);
      const lines = [
        `🚨 **${dynasty.name} — notification timeline** · last ${days} day${days === 1 ? "" : "s"}`,
        `**Attempted** — ${rows.length} · **Incidents** — ${timeline.incidents.length} · ${timeline.recovered} recovered · ${timeline.unrecovered} open`,
      ];

      if (timeline.incidents.length === 0) {
        lines.push("", "✅ No notification incidents in this window.");
        if (rows.length === 0) {
          lines.push("No notifications were attempted either. Check `/teamnotifications status`.");
        }
        return { content: lines.join("\n") };
      }

      lines.push("", "Failures no more than 60 minutes apart count as one incident. Newest first.");
      const ordered = [...timeline.incidents].reverse();
      for (const incident of ordered.slice(0, 8)) {
        const started = seconds(incident.startedAt);
        const ended = seconds(incident.endedAt);
        const spanMinutes = Math.max(
          0,
          Math.round((Date.parse(incident.endedAt) - Date.parse(incident.startedAt)) / 60000)
        );
        const categories = incident.categories.map(notificationCategoryLabel).join(", ");
        lines.push(
          `• **Incident** — <t:${started}:f>${spanMinutes > 0 ? ` → <t:${ended}:t> (${durationLabel(spanMinutes)})` : ""} · ${incident.failures} failure${incident.failures === 1 ? "" : "s"} · ${categories}`
        );
        const firstError = incident.errors[0];
        if (firstError) {
          lines.push(
            `  Error: ${firstError}${incident.errors.length > 1 ? ` (+${incident.errors.length - 1} more)` : ""}`
          );
        }
        if (incident.recovery) {
          lines.push(
            `  Recovery: ✅ <t:${seconds(incident.recovery.at)}:R> · ${notificationCategoryLabel(incident.recovery.category)} ${incident.recovery.kind === "dm" ? "DM" : "channel post"} after ${durationLabel(incident.recovery.delayMinutes)}`
          );
        } else {
          lines.push(
            "  Recovery: ⚠️ **Open** — no successful notification since. Check `/teamnotifications alerts` and `/notifications channel`."
          );
        }
      }
      if (ordered.length > 8) {
        lines.push(`…and ${ordered.length - 8} older incident${ordered.length - 8 === 1 ? "" : "s"}.`);
      }
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
