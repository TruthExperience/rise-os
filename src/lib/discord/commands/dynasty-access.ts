// src/lib/discord/commands/dynasty-access.ts
//
// Shared manager check for the commissioner commands: a server admin, an
// active dynasty commissioner or admin, or a league owner/co-owner/
// commissioner may manage a dynasty. Mirrors the checks in dynasty.ts,
// dynasty-teams.ts and season.ts.

import type { CommandContext } from "./registry";
import { getCoach } from "@/lib/dynasty/store";
import { isDynastyManager, type Dynasty } from "@/lib/dynasty/types";
import { getLeagueMembership, hasAnyFlag } from "../permissions";

const ADMINISTRATOR = BigInt(1) << BigInt(3);

export function isGuildAdmin(memberPermissions: string): boolean {
  try {
    return (BigInt(memberPermissions || "0") & ADMINISTRATOR) !== BigInt(0);
  } catch {
    return false;
  }
}

export async function canManageDynasty(
  ctx: CommandContext,
  dynasty: Dynasty
): Promise<boolean> {
  if (isGuildAdmin(ctx.memberPermissions)) return true;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (
    coachResult.ok &&
    coachResult.value?.status === "active" &&
    isDynastyManager(coachResult.value.role)
  ) {
    return true;
  }

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  return hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"]);
}
