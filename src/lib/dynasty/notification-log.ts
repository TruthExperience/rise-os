// src/lib/dynasty/notification-log.ts
//
// Data access for the bot's notification history (rise_os.notification_log,
// migration 20261227_02). One row per channel announcement or direct message
// the bot tried to deliver. Writes never throw and never block a command: a
// failed log write is reported to the console only.

import { createAdminClient } from "@/lib/supabase/server";
import type { Result } from "./store";

export interface NotificationLogRow {
  id: string;
  league_id: string;
  dynasty_id: string | null;
  kind: string;
  category: string;
  target: string | null;
  status: string;
  error: string | null;
  summary: string | null;
  related_kind: string | null;
  related_id: string | null;
  created_by_discord_id: string | null;
  created_at: string;
}

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

export async function logNotification(input: {
  leagueId: string;
  dynastyId?: string | null;
  kind: "channel" | "dm";
  category: string;
  target?: string | null;
  status: "sent" | "failed" | "skipped";
  error?: string | null;
  summary?: string | null;
  relatedKind?: string | null;
  relatedId?: string | null;
  createdByDiscordId?: string | null;
}): Promise<void> {
  try {
    const { error } = await db().from("notification_log").insert({
      league_id: input.leagueId,
      dynasty_id: input.dynastyId ?? null,
      kind: input.kind,
      category: input.category,
      target: input.target ?? null,
      status: input.status,
      error: input.error ?? null,
      summary: input.summary ? input.summary.replace(/\s+/g, " ").slice(0, 240) : null,
      related_kind: input.relatedKind ?? null,
      related_id: input.relatedId ?? null,
      created_by_discord_id: input.createdByDiscordId ?? null,
    });
    if (error) console.error("[notifications] log write failed:", error);
  } catch (err) {
    console.error("[notifications] log write threw:", err);
  }
}

/** Recent notification rows for one league, newest first. */
export async function listNotificationLog(input: {
  leagueId: string;
  sinceIso?: string | null;
  limit?: number;
}): Promise<Result<NotificationLogRow[]>> {
  let query = db()
    .from("notification_log")
    .select("*")
    .eq("league_id", input.leagueId)
    .order("created_at", { ascending: false })
    .limit(Math.max(1, Math.min(input.limit ?? 200, 1000)));
  if (input.sinceIso) query = query.gte("created_at", input.sinceIso);

  const { data, error } = await query;
  if (error) {
    console.error("[notifications] log read failed:", error);
    return {
      ok: false,
      error: `Couldn't read the notification history (${error.message ?? "unknown database error"}). Try again in a moment.`,
    };
  }
  return { ok: true, value: (data ?? []) as NotificationLogRow[] };
}

/** Counts stored notification rows for a league, optionally before a cutoff. */
export async function countNotificationLog(input: {
  leagueId: string;
  beforeIso?: string | null;
}): Promise<Result<number>> {
  let query = db()
    .from("notification_log")
    .select("id", { count: "exact", head: true })
    .eq("league_id", input.leagueId);
  if (input.beforeIso) query = query.lt("created_at", input.beforeIso);
  const { count, error } = await query;
  if (error) {
    console.error("[notifications] count failed:", error);
    return {
      ok: false,
      error: `Couldn't count the notification history (${error.message ?? "unknown database error"}).`,
    };
  }
  return { ok: true, value: count ?? 0 };
}

/** Deletes this league's notification rows older than a cutoff, for retention. */
export async function pruneNotificationLog(input: {
  leagueId: string;
  beforeIso: string;
}): Promise<Result<{ deleted: number }>> {
  const { data, error } = await db()
    .from("notification_log")
    .delete()
    .eq("league_id", input.leagueId)
    .lt("created_at", input.beforeIso)
    .select("id");
  if (error) {
    console.error("[notifications] prune failed:", error);
    return {
      ok: false,
      error: `Couldn't remove old notification records (${error.message ?? "unknown database error"}).`,
    };
  }
  return { ok: true, value: { deleted: (data ?? []).length } };
}
