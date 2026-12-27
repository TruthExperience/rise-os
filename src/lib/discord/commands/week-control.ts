// src/lib/discord/commands/week-control.ts
//
// /week-control — commissioner override for the dynasty clock:
//   advance  one step of the season state machine (no score check)
//   set      jump to a week (and optionally a phase)
//   regress  move back to an earlier week in the same phase
//
// Unlike /advance this does not check unplayed games or build brackets, so a
// commissioner can fix a wrong week or move the league by hand. Each move is
// written to the dynasty audit log as season.week-control.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import {
  applyDynastyState,
  getCoach,
  getDynasty,
  logDynastyChange,
} from "@/lib/dynasty/store";
import {
  dynastyStateLabel,
  dynastyStateOf,
  isDynastyManager,
  type Dynasty,
  type DynastyPhase,
} from "@/lib/dynasty/types";
import { seasonConfig } from "@/lib/dynasty/season";
import {
  weekControlTarget,
  type WeekControlAction,
} from "@/lib/dynasty/team-admin-tools";

const ADMINISTRATOR = BigInt(1) << BigInt(3);
const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const PHASES: DynastyPhase[] = ["setup", "preseason", "regular", "postseason", "offseason"];

function isGuildAdmin(memberPermissions: string): boolean {
  try {
    return (BigInt(memberPermissions || "0") & ADMINISTRATOR) !== BigInt(0);
  } catch {
    return false;
  }
}

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

async function managerError(ctx: CommandContext, dynasty: Dynasty): Promise<string | null> {
  if (isGuildAdmin(ctx.memberPermissions)) return null;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (!coachResult.ok) return coachResult.error;
  const coach = coachResult.value;
  if (coach && coach.status === "active" && isDynastyManager(coach.role)) return null;

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  if (hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"])) return null;

  return "Only a dynasty commissioner or admin (or a server admin) can move the dynasty week.";
}

registerCommand("week-control", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const rawAction = typeof ctx.options.action === "string" ? ctx.options.action.trim() : "";
  if (!["advance", "set", "regress"].includes(rawAction)) {
    return say("Pick an action: `advance`, `set`, or `regress`.");
  }
  const action = rawAction as WeekControlAction;

  const rawWeek = ctx.options.week;
  const week =
    typeof rawWeek === "number"
      ? Math.trunc(rawWeek)
      : typeof rawWeek === "string" && rawWeek.trim() !== ""
        ? Math.trunc(Number(rawWeek))
        : null;
  if (rawWeek !== undefined && rawWeek !== null && (week === null || !Number.isFinite(week))) {
    return say("Give the week as a whole number.");
  }

  const rawPhase = typeof ctx.options.phase === "string" ? ctx.options.phase.trim() : "";
  let phase: DynastyPhase | null = null;
  if (rawPhase) {
    if (!PHASES.includes(rawPhase as DynastyPhase)) {
      return say("Phase must be one of: setup, preseason, regular, postseason, offseason.");
    }
    phase = rawPhase as DynastyPhase;
  }

  const current = dynastyStateOf(dynasty);
  const target = weekControlTarget(current, seasonConfig(dynasty), { action, week, phase });
  if (!target.ok) return say(target.error);

  const before = dynastyStateLabel(dynasty);
  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: current,
    next: target.state,
  });
  if (!applied.ok) return say(applied.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "season.week-control",
    summary: `${action}: ${before} → ${dynastyStateLabel(applied.value)}`,
    details: { action, from: current, to: dynastyStateOf(applied.value) },
    actorDiscordId: ctx.discordUserId,
    actorName: ctx.resolvedUsers[ctx.discordUserId]?.username ?? null,
  });

  return say(
    [
      `🕹️ **${dynasty.name} — week control**`,
      `**Action** — ${action}`,
      `**Before** — ${before}`,
      `**Now** — ${dynastyStateLabel(applied.value)}`,
      "",
      target.note,
      "",
      "This override skips game checks. `/season status` shows what `/advance` does next.",
    ].join("\n")
  );
});
