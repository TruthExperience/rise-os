// src/lib/discord/dynasty-announce.ts
//
// Posts a public announcement for a dynasty event when staff have configured
// an announcement channel with /notifications channel and left that event on
// with /notifications event. Never throws: a missing channel, a disabled event
// or a Discord failure returns { sent: false } and the command carries on.
// Every channel post the bot actually tries is recorded in the notification
// log for /teamnotifications health, alerts and export.

import type { Dynasty } from "@/lib/dynasty/types";
import { logNotification } from "@/lib/dynasty/notification-log";
import { postDynastyMessage } from "./dispute-discord";
import { readAnnouncementSettings, type AnnouncementEvent } from "./announce-tools";

const DISCORD_MAX = 2000;

export async function announceDynastyEvent(
  dynasty: Pick<Dynasty, "id" | "league_id" | "name" | "settings">,
  event: AnnouncementEvent,
  content: string
): Promise<{ sent: boolean; reason?: string }> {
  const settings = readAnnouncementSettings(dynasty.settings);
  if (!settings.channelId) return { sent: false, reason: "no announcement channel set" };
  if (!settings.events[event]) return { sent: false, reason: `event ${event} is off` };
  const text =
    content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content;
  const posted = await postDynastyMessage(settings.channelId, text);
  if (!posted.ok) {
    console.error("[announce] post failed:", posted.error);
    await logNotification({
      leagueId: dynasty.league_id,
      dynastyId: dynasty.id,
      kind: "channel",
      category: event,
      target: settings.channelId,
      status: "failed",
      error: posted.error,
      summary: content,
    });
    return { sent: false, reason: posted.error };
  }
  await logNotification({
    leagueId: dynasty.league_id,
    dynastyId: dynasty.id,
    kind: "channel",
    category: event,
    target: settings.channelId,
    status: "sent",
    summary: content,
  });
  return { sent: true };
}
