// src/lib/dynasty/matchups.ts
//
// Data access for scheduling requests between coaches (/matchup). One table:
// rise_os.matchup_requests (migration 20261227_01). Returns plain result
// objects, like store.ts, because every caller is answering a slash command.

import { createAdminClient } from "@/lib/supabase/server";
import type { Result } from "./store";

export type MatchupStatus = "open" | "accepted" | "declined" | "cancelled" | "countered";

export interface MatchupRequestRow {
  id: string;
  dynasty_id: string;
  league_id: string;
  request_number: number;
  season_number: number;
  proposer_discord_id: string;
  proposer_name: string | null;
  proposer_team: string | null;
  opponent_discord_id: string;
  opponent_name: string | null;
  opponent_team: string | null;
  proposed_time: string;
  note: string | null;
  status: MatchupStatus;
  counter_time: string | null;
  response_note: string | null;
  responded_by_discord_id: string | null;
  responded_by_name: string | null;
  responded_at: string | null;
  created_by_discord_id: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
}

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

function failed(what: string, error: { message?: string; code?: string } | null): { ok: false; error: string } {
  console.error(`[matchups] ${what} failed:`, error);
  const detail = error?.message ?? "unknown database error";
  return {
    ok: false,
    error: `Couldn't reach the matchup database (${detail}). Try again in a moment.`,
  };
}

/** The next request number for a dynasty: highest recorded + 1, or 1. */
export async function nextMatchupNumber(dynastyId: string): Promise<Result<number>> {
  const { data, error } = await db()
    .from("matchup_requests")
    .select("request_number")
    .eq("dynasty_id", dynastyId)
    .order("request_number", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) return failed("request number read", error);
  const highest = typeof (data as { request_number?: unknown } | null)?.request_number === "number"
    ? (data as { request_number: number }).request_number
    : 0;
  return { ok: true, value: highest + 1 };
}

export async function createMatchupRequest(input: {
  dynastyId: string;
  leagueId: string;
  seasonNumber: number;
  proposerDiscordId: string;
  proposerName?: string | null;
  proposerTeam?: string | null;
  opponentDiscordId: string;
  opponentName?: string | null;
  opponentTeam?: string | null;
  proposedTime: string;
  note?: string | null;
  actorDiscordId?: string | null;
  actorName?: string | null;
}): Promise<Result<MatchupRequestRow>> {
  const next = await nextMatchupNumber(input.dynastyId);
  if (!next.ok) return next;

  // A second request made at the same moment can take the same number; the
  // unique constraint refuses it, and one retry with the next number fixes it.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const now = new Date().toISOString();
    const { data, error } = await db()
      .from("matchup_requests")
      .insert({
        dynasty_id: input.dynastyId,
        league_id: input.leagueId,
        request_number: next.value + attempt,
        season_number: input.seasonNumber,
        proposer_discord_id: input.proposerDiscordId,
        proposer_name: input.proposerName ?? null,
        proposer_team: input.proposerTeam ?? null,
        opponent_discord_id: input.opponentDiscordId,
        opponent_name: input.opponentName ?? null,
        opponent_team: input.opponentTeam ?? null,
        proposed_time: input.proposedTime,
        note: input.note ?? null,
        status: "open",
        created_by_discord_id: input.actorDiscordId ?? input.proposerDiscordId,
        created_by_name: input.actorName ?? null,
        created_at: now,
        updated_at: now,
      })
      .select("*")
      .single();
    if (data && !error) return { ok: true, value: data as MatchupRequestRow };
    if (error && (error as { code?: string }).code === "23505" && attempt === 0) continue;
    return failed("request create", error);
  }
  return { ok: false, error: "Couldn't save the request. Try again." };
}

export async function listMatchupRequests(
  dynastyId: string,
  limit = 10
): Promise<Result<MatchupRequestRow[]>> {
  const { data, error } = await db()
    .from("matchup_requests")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .order("created_at", { ascending: false })
    .limit(Math.max(1, Math.min(limit, 25)));
  if (error) return failed("request list", error);
  return { ok: true, value: (data ?? []) as MatchupRequestRow[] };
}

export async function getMatchupRequest(
  dynastyId: string,
  requestNumber: number
): Promise<Result<MatchupRequestRow | null>> {
  const { data, error } = await db()
    .from("matchup_requests")
    .select("*")
    .eq("dynasty_id", dynastyId)
    .eq("request_number", requestNumber)
    .maybeSingle();
  if (error) return failed("request read", error);
  return { ok: true, value: (data as MatchupRequestRow | null) ?? null };
}

export async function updateMatchupRequest(input: {
  id: string;
  status: MatchupStatus;
  counterTime?: string | null;
  responseNote?: string | null;
  respondedByDiscordId?: string | null;
  respondedByName?: string | null;
}): Promise<Result<MatchupRequestRow>> {
  const now = new Date().toISOString();
  const { data, error } = await db()
    .from("matchup_requests")
    .update({
      status: input.status,
      counter_time: input.counterTime ?? null,
      response_note: input.responseNote ?? null,
      responded_by_discord_id: input.respondedByDiscordId ?? null,
      responded_by_name: input.respondedByName ?? null,
      responded_at: now,
      updated_at: now,
    })
    .eq("id", input.id)
    .select("*")
    .single();
  if (error || !data) return failed("request update", error);
  return { ok: true, value: data as MatchupRequestRow };
}
