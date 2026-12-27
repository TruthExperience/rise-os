// src/lib/discord/commands/notifications.ts
//
// Public announcements on the Rise Dynasty bot:
//
//   /notifications channel [channel]         staff: set the announcement channel
//   /notifications event   event:… enabled:… staff: enable or disable a category
//   /notifications test                      staff: send a test message there
//
// Settings live on the dynasty (`settings.announcements`): a channel id and one
// on/off flag per category. Announcements are posted by
// src/lib/discord/dynasty-announce.ts when the matching command runs.

import { registerCommand, type CommandContext } from "./registry";
import { applyDynastyState, getDynasty, logDynastyChange } from "@/lib/dynasty/store";
import { dynastyStateLabel, dynastyStateOf } from "@/lib/dynasty/types";
import { canManageDynasty } from "./dynasty-access";
import { postDynastyMessage } from "@/lib/discord/dispute-discord";
import { logNotification } from "@/lib/dynasty/notification-log";
import {
  ANNOUNCEMENT_EVENTS,
  announcementEventLabel,
  announcementSettingsWithChannel,
  announcementSettingsWithEvent,
  announcementSummaryLines,
  isAnnouncementChannelId,
  isAnnouncementEvent,
  readAnnouncementSettings,
} from "@/lib/discord/announce-tools";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/notifications`.";

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

// ─── /notifications channel ─────────────────────────────────────────────

registerCommand("notifications_channel", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const raw = ctx.options.channel;
  const channelId = typeof raw === "string" && raw.trim() ? raw.trim() : ctx.channelId ?? "";
  if (!isAnnouncementChannelId(channelId)) {
    return say(
      "Choose a text channel with the `channel` option, or run this command in the channel that should get announcements."
    );
  }

  const settings = announcementSettingsWithChannel(dynasty.settings, channelId);
  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    next: dynastyStateOf(dynasty),
    settings,
  });
  if (!applied.ok) return say(applied.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "notifications.channel",
    summary: `Set the announcement channel to ${channelId}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `🔔 **Announcement channel set** — <#${channelId}>`,
      `**Dynasty** — ${dynasty.name}`,
      "",
      ...announcementSummaryLines(settings),
      "",
      "Turn a category on or off with `/notifications event`.",
      "Send a test message with `/notifications test`.",
      "The bot needs Send Messages permission in that channel.",
    ].join("\n")
  );
});

// ─── /notifications event ───────────────────────────────────────────────

registerCommand("notifications_event", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const rawEvent = ctx.options.event;
  if (!isAnnouncementEvent(rawEvent)) {
    return say("Choose one of the announcement categories.");
  }
  const enabled = ctx.options.enabled === true;

  const settings = announcementSettingsWithEvent(dynasty.settings, rawEvent, enabled);
  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    next: dynastyStateOf(dynasty),
    settings,
  });
  if (!applied.ok) return say(applied.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "notifications.event",
    summary: `Turned announcement category "${rawEvent}" ${enabled ? "on" : "off"}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  const current = readAnnouncementSettings(settings);
  const detail = ANNOUNCEMENT_EVENTS.find((entry) => entry.key === rawEvent)?.description ?? "";
  const lines = [
    `🔔 **${announcementEventLabel(rawEvent)}** — ${enabled ? "on" : "off"}`,
    ...(detail ? [`**Covers** — ${detail}`] : []),
    "",
    ...announcementSummaryLines(settings),
  ];
  if (!current.channelId) {
    lines.push(
      "",
      "No announcement channel is set yet. Run `/notifications channel` to choose one; announcements start then."
    );
  }
  return say(lines.join("\n"));
});

// ─── /notifications test ────────────────────────────────────────────────

registerCommand("notifications_test", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const current = readAnnouncementSettings(dynasty.settings);
  if (!current.channelId) {
    return say(
      "No announcement channel is set yet. Run `/notifications channel` in the channel that should get announcements."
    );
  }

  const on = ANNOUNCEMENT_EVENTS.filter((entry) => current.events[entry.key]).map(
    (entry) => entry.label
  );
  const text = [
    `🔔 **Test announcement** — ${dynasty.name}`,
    `State — ${dynastyStateLabel(dynasty)}`,
    `Categories on — ${on.length > 0 ? on.join(", ") : "none"}`,
    "",
    "Announcements from the Rise Dynasty bot will appear in this channel.",
  ].join("\n");

  const posted = await postDynastyMessage(current.channelId, text);
  await logNotification({
    leagueId: dynasty.league_id,
    dynastyId: dynasty.id,
    kind: "channel",
    category: "notifications_test",
    target: current.channelId,
    status: posted.ok ? "sent" : "failed",
    error: posted.ok ? null : posted.error,
    summary: `Test announcement for ${dynasty.name}`,
    createdByDiscordId: ctx.discordUserId,
  });
  if (!posted.ok) {
    return say(
      `Could not post in <#${current.channelId}>: ${posted.error} Check that the bot can view the channel and send messages.`
    );
  }

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "notifications.test",
    summary: `Sent a test announcement to ${current.channelId}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `✅ **Test announcement sent** — <#${current.channelId}>`,
      `**Categories on** — ${on.length > 0 ? on.join(", ") : "none"}`,
      "",
      "If nothing appeared, give the bot Send Messages permission in that channel.",
    ].join("\n")
  );
});
