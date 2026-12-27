// src/lib/discord/dynasty-announce.ts
//
// Posts a public announcement for a dynasty event when staff have configured
// an announcement channel with /notifications channel and left that event on
// with /notifications event. Never throws: a missing channel, a disabled event
// or a Discord failure returns { sent: false } and the command carries on.

import type { Dynasty } from "@/lib/dynasty/types";
import { postDynastyMessage } from "./dispute-discord";
import { readAnnouncementSettings, type AnnouncementEvent } from "./announce-tools";

const DISCORD_MAX = 2000;

export async function announceDynastyEvent(
  dynasty: Pick<Dynasty, "name" | "settings">,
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
    return { sent: false, reason: posted.error };
  }
  return { sent: true };
}
