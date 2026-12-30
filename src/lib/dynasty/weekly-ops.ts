// src/lib/dynasty/weekly-ops.ts
//
// Data access for /weekly-ops (rise_os.weekly_ops, migration 20261228_01).
// One row per published official matchup card. The Discord card itself is the
// post; the row keeps what was published, where, and who published it so
// /weekly-ops list can show it and /weekly-ops remove can pull it back.

import { createAdminClient } from "@/lib/supabase/server";
import type { Result } from "./store";

export interface WeeklyOpsRow {
  id: string;
  league_id: string;
  dynasty_id: string;
  season_number: number;
  week: number;
  kind: string;
  title: string;
  body: string | null;
  team_one: string | null;
  team_two: string | null;
  channel_id: string | null;
  message_id: string | null;
  note: string | null;
  featured: boolean;
  created_by_discord_id: string | null;
  created_at: string;
  updated_at: string;
}

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

export async function addWeeklyOpsItem(input: {
  leagueId: string;
  dynastyId: string;
  seasonNumber: number;
  week: number;
  kind?: string;
  title: string;
  body?: string | null;
  teamOne?: string | null;
  teamTwo?: string | null;
  channelId?: string | null;
  messageId?: string | null;
  note?: string | null;
  featured?: boolean;
  createdByDiscordId?: string | null;
}): Promise<Result<WeeklyOpsRow>> {
  const { data, error } = await db()
    .from("weekly_ops")
    .insert({
      league_id: input.leagueId,
      dynasty_id: input.dynastyId,
      season_number: input.seasonNumber,
      week: input.week,
      kind: input.kind ?? "matchup",
      title: input.title.slice(0, 200),
      body: input.body ?? null,
      team_one: input.teamOne ?? null,
      team_two: input.teamTwo ?? null,
      channel_id: input.channelId ?? null,
      message_id: input.messageId ?? null,
      note: input.note ?? null,
      featured: input.featured === true,
      created_by_discord_id: input.createdByDiscordId ?? null,
    })
    .select("*")
    .single();
  if (error || !data) {
    console.error("[weekly-ops] insert failed:", error);
    return {
      ok: false,
      error: `Couldn't save the weekly ops item (${error?.message ?? "unknown database error"}).`,
    };
  }
  return { ok: true, value: data as WeeklyOpsRow };
}

export async function listWeeklyOpsItems(input: {
  dynastyId: string;
  week?: number | null;
  limit?: number;
}): Promise<Result<WeeklyOpsRow[]>> {
  let query = db()
    .from("weekly_ops")
    .select("*")
    .eq("dynasty_id", input.dynastyId)
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(input.limit ?? 20, 1), 50));
  if (input.week !== null && input.week !== undefined) {
    query = query.eq("week", input.week);
  }
  const { data, error } = await query;
  if (error) {
    console.error("[weekly-ops] list failed:", error);
    return {
      ok: false,
      error: `Couldn't read weekly ops (${error.message ?? "unknown database error"}).`,
    };
  }
  return { ok: true, value: (data ?? []) as WeeklyOpsRow[] };
}

/** Deletes one item by id, scoped to the dynasty. Returns the deleted row. */
export async function deleteWeeklyOpsItem(input: {
  dynastyId: string;
  id: string;
}): Promise<Result<WeeklyOpsRow | null>> {
  const { data, error } = await db()
    .from("weekly_ops")
    .delete()
    .eq("dynasty_id", input.dynastyId)
    .eq("id", input.id)
    .select("*");
  if (error) {
    console.error("[weekly-ops] delete failed:", error);
    return {
      ok: false,
      error: `Couldn't remove that item (${error.message ?? "unknown database error"}).`,
    };
  }
  const rows = (data ?? []) as WeeklyOpsRow[];
  return { ok: true, value: rows[0] ?? null };
}

/** Edits one saved item, scoped to the dynasty. */
export async function updateWeeklyOpsItem(input: {
  dynastyId: string;
  id: string;
  title?: string;
  body?: string;
  week?: number;
  note?: string | null;
  teamOne?: string | null;
  teamTwo?: string | null;
  channelId?: string | null;
  messageId?: string | null;
  featured?: boolean;
}): Promise<Result<WeeklyOpsRow>> {
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.title !== undefined) patch.title = input.title.slice(0, 200);
  if (input.body !== undefined) patch.body = input.body;
  if (input.week !== undefined) patch.week = input.week;
  if (input.note !== undefined) patch.note = input.note;
  if (input.teamOne !== undefined) patch.team_one = input.teamOne;
  if (input.teamTwo !== undefined) patch.team_two = input.teamTwo;
  if (input.channelId !== undefined) patch.channel_id = input.channelId;
  if (input.messageId !== undefined) patch.message_id = input.messageId;
  if (input.featured !== undefined) patch.featured = input.featured;

  const { data, error } = await db()
    .from("weekly_ops")
    .update(patch)
    .eq("dynasty_id", input.dynastyId)
    .eq("id", input.id)
    .select("*")
    .single();
  if (error || !data) {
    console.error("[weekly-ops] update failed:", error);
    return {
      ok: false,
      error: `Couldn't update that item (${error?.message ?? "unknown database error"}).`,
    };
  }
  return { ok: true, value: data as WeeklyOpsRow };
}

/** Turns off the featured flag on other items for one season and week. */
export async function clearWeekFeatured(input: {
  dynastyId: string;
  seasonNumber: number;
  week: number;
  exceptId?: string;
}): Promise<Result<WeeklyOpsRow[]>> {
  const listed = await listWeeklyOpsItems({ dynastyId: input.dynastyId, week: input.week, limit: 50 });
  if (!listed.ok) return listed;
  const cleared: WeeklyOpsRow[] = [];
  for (const row of listed.value) {
    if (!row.featured || row.id === input.exceptId || row.season_number !== input.seasonNumber) {
      continue;
    }
    const updated = await updateWeeklyOpsItem({
      dynastyId: input.dynastyId,
      id: row.id,
      featured: false,
    });
    if (!updated.ok) return updated;
    cleared.push(updated.value);
  }
  return { ok: true, value: cleared };
}
