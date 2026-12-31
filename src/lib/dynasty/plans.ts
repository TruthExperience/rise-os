// src/lib/dynasty/plans.ts
//
// A picture preview and the pass that confirms it have to write the same thing.
// Reading the picture a second time can't promise that — the same screenshot
// arrives re-encoded, and a vision answer can vary by a game — so the preview
// keeps the plan it printed against a short token, and the confirming pass
// replays that plan instead of reading the picture again.
//
// The plan lives in the dynasty's own settings JSON rather than a table of its
// own: it is a few kilobytes for at most half an hour, and the dynasty row is
// what these commands already write. A new preview of the same thing replaces
// the one before it, a plan is only replayable by the person and channel it was
// shown to, and once it is used or older than PLAN_TTL_MS it is gone.
//
// `withoutPlan` is pure because a command that writes other settings (bowl
// names) has to clear the token in that same write: a second write would put
// the settings it read back over the ones just saved.

import { applyDynastyState, getDynasty, type Result } from "./store";
import { dynastyStateOf, type Dynasty } from "./types";

/** The picture imports whose preview hands back a token to confirm with. */
export type PlanKind = "schedule" | "scores" | "bowls" | "rankings";

/** Discord's message cap, so the token line is never cut off the end. */
const DISCORD_MAX = 2000;
/** How long a plan is kept — long enough to send a second command. */
const PLAN_TTL_MS = 30 * 60 * 1000;
/** The most plans one dynasty keeps; the oldest is dropped first. */
const MAX_PLANS = 6;
/** How many times a stashed plan re-merges before giving up on a busy row. */
const STASH_ATTEMPTS = 3;
/** No 0/O or 1/I: the token is read off a message and typed back. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export interface PendingPlan {
  kind: PlanKind;
  /** The person the preview answered; a token is theirs, not the channel's. */
  by: string;
  /** The channel it was shown in, so another channel's confirm can't replay it. */
  channel: string;
  at: string;
  /** The week the plan belongs to, when it belongs to one. */
  week: number | null;
  /** What the preview showed, in the shape the writer takes. */
  payload: Record<string, unknown>;
}

function newToken(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

/** The plans still worth replaying: expired ones are dropped on read. */
function livePlans(settings: Record<string, unknown>): Record<string, PendingPlan> {
  const raw = settings.pending_imports;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};

  const now = Date.now();
  const live: Record<string, PendingPlan> = {};
  for (const [token, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const plan = value as Partial<PendingPlan>;
    if (typeof plan.kind !== "string" || typeof plan.at !== "string") continue;
    if (typeof plan.by !== "string" || typeof plan.channel !== "string") continue;
    if (!plan.payload || typeof plan.payload !== "object") continue;
    const age = now - new Date(plan.at).getTime();
    if (!Number.isFinite(age) || age > PLAN_TTL_MS) continue;
    live[token] = {
      kind: plan.kind as PlanKind,
      by: plan.by,
      channel: plan.channel,
      at: plan.at,
      week: typeof plan.week === "number" ? plan.week : null,
      payload: plan.payload as Record<string, unknown>,
    };
  }
  return live;
}

/**
 * Keeps the plan a preview just printed, and answers with its token.
 *
 * The write is the token alone — no league data — and it is guarded by the
 * dynasty state the command read, so a preview that ran while someone else
 * advanced the week is refused instead of landing on stale state.
 */
export async function stashPlan(input: {
  dynasty: Dynasty;
  kind: PlanKind;
  by: string;
  channel: string;
  week?: number | null;
  payload: Record<string, unknown>;
}): Promise<Result<{ token: string }>> {
  // The settings bag is shared with the bowl names, the playoff field and the
  // season length, and a write replaces all of it — so the plan is merged onto
  // the row as it reads right now, and the write only lands if that is still
  // what the row holds. A name or a field written between the preview's first
  // read and its token is therefore re-merged, never dropped.
  for (let attempt = 0; attempt < STASH_ATTEMPTS; attempt += 1) {
    const fresh = await getDynasty(input.dynasty.league_id);
    if (!fresh.ok) return { ok: false, error: fresh.error };
    if (!fresh.value) {
      return { ok: false, error: "This league has no dynasty to keep the plan on." };
    }

    const dynasty = fresh.value;
    const settings: Record<string, unknown> = { ...(dynasty.settings ?? {}) };
    const plans = livePlans(settings);

    // One plan per kind, person and channel: a new preview replaces the one it
    // supersedes, so a confirm can never replay the week before it.
    for (const [token, plan] of Object.entries(plans)) {
      if (plan.kind === input.kind && plan.by === input.by && plan.channel === input.channel) {
        delete plans[token];
      }
    }

    let token = newToken();
    while (plans[token]) token = newToken();
    plans[token] = {
      kind: input.kind,
      by: input.by,
      channel: input.channel,
      at: new Date().toISOString(),
      week: input.week ?? null,
      payload: input.payload,
    };

    // Oldest first, so a league that leaves previews lying around keeps the newest.
    const kept = Object.entries(plans)
      .sort((a, b) => a[1].at.localeCompare(b[1].at))
      .slice(-MAX_PLANS);

    settings.pending_imports = Object.fromEntries(kept);

    const written = await applyDynastyState({
      dynastyId: dynasty.id,
      expected: dynastyStateOf(dynasty),
      expectedSettings: dynasty.settings ?? {},
      next: dynastyStateOf(dynasty),
      settings,
    });
    if (written.ok) return { ok: true, value: { token } };
    if (attempt === STASH_ATTEMPTS - 1) return { ok: false, error: written.error };
  }

  return { ok: false, error: "Couldn't keep the plan for this preview." };
}

/** The plan a token names, or null when it is another's, expired or used. */
export function readPlan(input: {
  dynasty: Dynasty;
  token: string;
  kind: PlanKind;
  by: string;
  channel: string;
}): PendingPlan | null {
  const plan = livePlans(input.dynasty.settings ?? {})[input.token.trim().toUpperCase()];
  if (!plan) return null;
  if (plan.kind !== input.kind || plan.by !== input.by) return null;
  if (input.channel && plan.channel !== input.channel) return null;
  return plan;
}

/** A copy of the settings with the token's plan taken out. */
export function withoutPlan(
  settings: Record<string, unknown>,
  token: string
): Record<string, unknown> {
  const copy: Record<string, unknown> = { ...settings };
  const plans = livePlans(copy);
  delete plans[token.trim().toUpperCase()];
  if (Object.keys(plans).length === 0) delete copy.pending_imports;
  else copy.pending_imports = plans;
  return copy;
}

/** Drops the plan a confirm just replayed, so the token can't be used twice. */
export async function dropPlan(input: { dynasty: Dynasty; token: string }): Promise<void> {
  // Read fresh, like the stash: the clear rewrites the whole settings bag, and
  // it must not put back a bag the confirm read before its own writes.
  const fresh = await getDynasty(input.dynasty.league_id);
  if (!fresh.ok || !fresh.value) return;

  const dynasty = fresh.value;
  const settings: Record<string, unknown> = { ...(dynasty.settings ?? {}) };
  if (!livePlans(settings)[input.token.trim().toUpperCase()]) return;

  const written = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    expectedSettings: dynasty.settings ?? {},
    next: dynastyStateOf(dynasty),
    settings: withoutPlan(settings, input.token),
  });
  // The plan expires on its own: a failed clear only means the token can be
  // replayed, which writes the same plan again and skips what is already there.
  if (!written.ok) console.error("[dynasty] plan clear failed:", written.error);
}

/**
 * The message with the confirmation line on the end, cut only far enough to
 * leave room for it — a preview whose plan runs long would otherwise lose the
 * token to the 2 000-character cap.
 */
export function withToken(content: string, token: string): string {
  const line = `**Token ${token}** — send this command again with \`confirm:true token:${token}\` to save exactly this.`;
  const room = DISCORD_MAX - line.length - 2;
  const body = content.length > room ? `${content.slice(0, room - 1)}…` : content;
  return `${body}\n\n${line}`;
}
