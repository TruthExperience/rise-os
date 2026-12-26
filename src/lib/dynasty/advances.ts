// src/lib/dynasty/advances.ts
//
// Data access for the dynasty advance log (rise_os.dynasty_advances).
// `/advance` writes one row after each successful move; `/advance-audit`
// reads the latest rows for a commissioner. Same result shape as store.ts so a
// failed read is an error, never an empty history.

import { createAdminClient } from "@/lib/supabase/server";

function db() {
  return (createAdminClient() as any).schema("rise_os");
}

export interface AdvanceLogInput {
  dynastyId: string;
  leagueId: string;
  seasonNumber: number;
  fromPhase: string;
  fromWeek: number;
  toPhase: string;
  toWeek: number;
  weeksAdvanced: number;
  forced: boolean;
  blockedLabel: string | null;
  blockedUnplayed: number | null;
  notes: string[];
  byDiscordId: string | null;
  byName: string | null;
}

export interface AdvanceLogEntry {
  id: string;
  season_number: number;
  from_phase: string;
  from_week: number;
  to_phase: string;
  to_week: number;
  weeks_advanced: number;
  forced: boolean;
  blocked_label: string | null;
  blocked_unplayed: number | null;
  notes: string[] | null;
  by_discord_id: string | null;
  by_name: string | null;
  created_at: string;
}

export async function recordAdvance(
  input: AdvanceLogInput
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await db().from("dynasty_advances").insert({
    dynasty_id: input.dynastyId,
    league_id: input.leagueId,
    season_number: input.seasonNumber,
    from_phase: input.fromPhase,
    from_week: input.fromWeek,
    to_phase: input.toPhase,
    to_week: input.toWeek,
    weeks_advanced: input.weeksAdvanced,
    forced: input.forced,
    blocked_label: input.blockedLabel,
    blocked_unplayed: input.blockedUnplayed,
    notes: input.notes.slice(0, 20),
    by_discord_id: input.byDiscordId,
    by_name: input.byName,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function listAdvances(
  dynastyId: string,
  limit = 5
): Promise<{ ok: true; value: AdvanceLogEntry[] } | { ok: false; error: string }> {
  const { data, error } = await db()
    .from("dynasty_advances")
    .select(
      "id, season_number, from_phase, from_week, to_phase, to_week, weeks_advanced, forced, blocked_label, blocked_unplayed, notes, by_discord_id, by_name, created_at"
    )
    .eq("dynasty_id", dynastyId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return { ok: false, error: error.message };
  return { ok: true, value: (data ?? []) as AdvanceLogEntry[] };
}
