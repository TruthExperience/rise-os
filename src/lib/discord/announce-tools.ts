// src/lib/discord/announce-tools.ts
//
// Pure helpers for /notifications: which public announcement events exist and
// how their settings live on the dynasty (`settings.announcements`).
// No database imports, so the unit tests can run them with plain Node.

export const ANNOUNCEMENT_EVENTS = [
  {
    key: "results",
    label: "Final scores",
    description: "Final scores recorded with /league result and /league-admin playoff-result",
  },
  {
    key: "advance",
    label: "Week and season advances",
    description: "Each /advance move to a new week or phase",
  },
  {
    key: "playoffs",
    label: "Playoff and season endings",
    description: "Playoff results, champions and closed seasons",
  },
  {
    key: "matchups",
    label: "Game-time requests",
    description: "New /matchup requests and answers",
  },
] as const;

export type AnnouncementEvent = (typeof ANNOUNCEMENT_EVENTS)[number]["key"];

export interface AnnouncementSettings {
  channelId: string | null;
  events: Record<AnnouncementEvent, boolean>;
}

/** A Discord channel id: 5–25 digits. */
export function isAnnouncementChannelId(value: unknown): value is string {
  return typeof value === "string" && /^\d{5,25}$/.test(value.trim());
}

export function announcementEventLabel(event: AnnouncementEvent): string {
  return ANNOUNCEMENT_EVENTS.find((entry) => entry.key === event)?.label ?? event;
}

export function isAnnouncementEvent(value: unknown): value is AnnouncementEvent {
  return (
    typeof value === "string" &&
    ANNOUNCEMENT_EVENTS.some((entry) => entry.key === value)
  );
}

/**
 * Reads `settings.announcements`. A channel is only returned when it is a valid
 * channel id. Each event is on unless it was explicitly turned off, so setting
 * a channel turns announcements on until staff disable a category.
 */
export function readAnnouncementSettings(
  settings: Record<string, unknown> | null | undefined
): AnnouncementSettings {
  const raw = settings?.announcements;
  const record =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const channelId = isAnnouncementChannelId(record.channel_id)
    ? record.channel_id.trim()
    : null;
  const rawEvents =
    record.events && typeof record.events === "object" && !Array.isArray(record.events)
      ? (record.events as Record<string, unknown>)
      : {};
  const events = {} as Record<AnnouncementEvent, boolean>;
  for (const entry of ANNOUNCEMENT_EVENTS) {
    events[entry.key] = rawEvents[entry.key] !== false;
  }
  return { channelId, events };
}

/** Dynasty settings with the announcement channel set (or cleared with null). */
export function announcementSettingsWithChannel(
  settings: Record<string, unknown> | null | undefined,
  channelId: string | null
): Record<string, unknown> {
  const current = readAnnouncementSettings(settings);
  return {
    ...(settings ?? {}),
    announcements: {
      channel_id: channelId,
      events: { ...current.events },
    },
  };
}

/** Dynasty settings with one announcement event turned on or off. */
export function announcementSettingsWithEvent(
  settings: Record<string, unknown> | null | undefined,
  event: AnnouncementEvent,
  enabled: boolean
): Record<string, unknown> {
  const current = readAnnouncementSettings(settings);
  return {
    ...(settings ?? {}),
    announcements: {
      channel_id: current.channelId,
      events: { ...current.events, [event]: enabled },
    },
  };
}

/** One status line per announcement category, for the command replies. */
export function announcementSummaryLines(
  settings: Record<string, unknown> | null | undefined
): string[] {
  const current = readAnnouncementSettings(settings);
  return ANNOUNCEMENT_EVENTS.map(
    (entry) => `• **${entry.label}** — ${current.events[entry.key] ? "on" : "off"}`
  );
}
