// src/lib/dynasty/community-tools.ts
//
// Pure helpers for /community (batch 1 extras):
//   /community setup   [channel]              staff: set the requests channel
//   /community queue   [status] [limit]       staff: view requests awaiting review
//   /community review  request action [note]  staff: approve, decline or reopen
//
// No database calls here — the commands own the reads and writes. Kept free of
// runtime imports so the unit tests run under plain Node.

export const COMMUNITY_STATUSES = ["pending", "approved", "declined"] as const;
export type CommunityStatus = (typeof COMMUNITY_STATUSES)[number];

export const COMMUNITY_NOTE_MAX = 400;

/** Reads a status from a command choice or typed word. Null when unknown. */
export function normalizeCommunityStatus(value: unknown): CommunityStatus | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  if (key === "pending" || key === "open" || key === "reopen") return "pending";
  if (key === "approved" || key === "approve" || key === "accept" || key === "accepted") {
    return "approved";
  }
  if (key === "declined" || key === "decline" || key === "reject" || key === "rejected") {
    return "declined";
  }
  return null;
}

export function communityStatusLabel(status: CommunityStatus): string {
  if (status === "approved") return "Approved";
  if (status === "declined") return "Declined";
  return "Pending";
}

export type CommunityDecision =
  | { ok: true; status: CommunityStatus; note: string | null }
  | { ok: false; error: string };

/** Checks one /community review decision. A decision note is optional. */
export function validateCommunityDecision(input: {
  action?: string | null;
  note?: string | null;
}): CommunityDecision {
  const status = normalizeCommunityStatus(input.action);
  if (!status) return { ok: false, error: "Action must be approve, decline or reopen." };
  const note = (input.note ?? "").trim();
  if (note.length > COMMUNITY_NOTE_MAX) {
    return {
      ok: false,
      error: `Keep the review note to ${COMMUNITY_NOTE_MAX} characters or fewer.`,
    };
  }
  return { ok: true, status, note: note || null };
}

/** A Discord channel id: 5–25 digits. */
export function isCommunityChannelId(value: unknown): value is string {
  return typeof value === "string" && /^\d{5,25}$/.test(value.trim());
}

/** The saved requests channel (`settings.community.channel_id`), or null. */
export function readCommunityChannel(
  settings: Record<string, unknown> | null | undefined
): string | null {
  const raw = settings?.community;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const channelId = (raw as Record<string, unknown>).channel_id;
  return isCommunityChannelId(channelId) ? channelId.trim() : null;
}

/** Dynasty settings with the community requests channel set. */
export function communitySettingsWithChannel(
  settings: Record<string, unknown> | null | undefined,
  channelId: string
): Record<string, unknown> {
  const raw = settings?.community;
  const current =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    ...(settings ?? {}),
    community: { ...current, channel_id: channelId },
  };
}

/** `/community queue` status filter: one status, or all. */
export function normalizeCommunityQueueStatus(value: unknown): CommunityStatus | "all" {
  if (typeof value === "string" && value.trim().toLowerCase() === "all") return "all";
  return normalizeCommunityStatus(value) ?? "pending";
}
