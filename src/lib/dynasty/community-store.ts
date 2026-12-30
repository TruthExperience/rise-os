// src/lib/dynasty/community-store.ts
//
// Data access for /community: community requests live in
// rise_os.community_items (migration 20261228_03_community_items.sql). Rows are
// read by the queue and reviewed by staff; every failure comes back as a plain
// result object with a useful message, matching store.ts.

import { createAdminClient } from "@/lib/supabase/server";
import type { Result } from "./store";
import type { CommunityStatus } from "./community-tools";

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

export interface CommunityItem {
  id: string;
  league_id: string;
  dynasty_id: string | null;
  kind: string;
  title: string;
  body: string;
  submitted_by_discord_id: string | null;
  submitted_by_name: string | null;
  status: CommunityStatus;
  decision_note: string | null;
  reviewed_by_discord_id: string | null;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Requests for one dynasty, newest first. `status` null lists every status. */
export async function listCommunityItems(input: {
  dynastyId: string;
  status?: CommunityStatus | null;
  limit: number;
}): Promise<Result<CommunityItem[]>> {
  let query = db()
    .from("community_items")
    .select("*")
    .eq("dynasty_id", input.dynastyId);
  if (input.status) query = query.eq("status", input.status);

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .limit(input.limit);

  if (error) {
    console.error("[community] item list failed:", error);
    return {
      ok: false,
      error: `Couldn't read the community queue (${error.message ?? "unknown database error"}).`,
    };
  }
  return { ok: true, value: (data ?? []) as CommunityItem[] };
}

/** Saves one review decision on a request. */
export async function reviewCommunityItem(input: {
  dynastyId: string;
  id: string;
  status: CommunityStatus;
  note: string | null;
  actorDiscordId: string;
  actorName: string;
}): Promise<Result<CommunityItem>> {
  const now = new Date().toISOString();
  const { data, error } = await db()
    .from("community_items")
    .update({
      status: input.status,
      decision_note: input.note,
      reviewed_by_discord_id: input.status === "pending" ? null : input.actorDiscordId,
      reviewed_by_name: input.status === "pending" ? null : input.actorName,
      reviewed_at: input.status === "pending" ? null : now,
      updated_at: now,
    })
    .eq("dynasty_id", input.dynastyId)
    .eq("id", input.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("[community] item review failed:", error);
    return {
      ok: false,
      error: `Couldn't save the review (${error?.message ?? "no row returned"}).`,
    };
  }
  return { ok: true, value: data as CommunityItem };
}
