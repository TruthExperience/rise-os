// src/lib/discord/commands/dynasty.ts
//
// The dynasty identity commands for the Rise Dynasty bot:
//
//   /dynasty create   name:… [timezone:…]   start the dynasty for this league
//   /dynasty join                          put yourself on the coach list
//   /dynasty leave                         step away (keeps your row + team slot free)
//   /dynasty info                          state, counts, your own role/team
//   /dynasty members                       who coaches what
//   /dynasty add      coach:@user [role]   add someone who hasn't joined
//   /dynasty remove   coach:@user          take someone off the coach list
//   /dynasty role     coach:@user role:…   promote/demote a coach
//   /dynasty advance-timezone timezone:…   set the advance timezone
//   /dynasty bubble   [teams:…]             set or show the bubble teams
//
// Teams live in ./dynasty-teams.ts. Everything here is a thin wrapper over
// src/lib/dynasty/store.ts, which owns the writes; this module owns the words
// and the permission check.
//
// Registration: the definitions for these subcommands are in
// src/lib/discord/dynasty-commands.ts, and only the Rise Dynasty bot registers
// them — PitBoss's handlers query racing tables and must not advertise them.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { sportLabel } from "@/lib/games/titles";
import {
  addCoach,
  applyDynastyState,
  createDynasty,
  getCoach,
  getDynasty,
  getLeague,
  joinDynasty,
  leaveDynasty,
  listCoaches,
  listTeams,
  removeCoach,
  setCoachRole,
  setDynastyTimezone,
} from "@/lib/dynasty/store";
import {
  dynastyStateLabel,
  dynastyStateOf,
  isDynastyManager,
  isDynastyRole,
  isValidTimezone,
  parseBubbleTeamNames,
  readBubbleTeams,
  roleLabel,
  type Dynasty,
  type DynastyRole,
} from "@/lib/dynasty/types";

const ADMINISTRATOR = BigInt(1) << BigInt(3);
const DISCORD_MAX = 2000;

function isGuildAdmin(memberPermissions: string): boolean {
  try {
    return (BigInt(memberPermissions || "0") & ADMINISTRATOR) !== BigInt(0);
  } catch {
    return false;
  }
}

function say(content: string) {
  return { content: truncate(content), ephemeral: true };
}

function truncate(text: string): string {
  return text.length > DISCORD_MAX ? `${text.slice(0, DISCORD_MAX - 1)}…` : text;
}

function displayNameFor(ctx: CommandContext, discordId: string): string {
  return ctx.resolvedUsers[discordId]?.username ?? `<@${discordId}>`;
}

function stringOption(ctx: CommandContext, name: string): string {
  const raw = ctx.options[name];
  return typeof raw === "string" ? raw.trim() : "";
}

/**
 * Who may change the dynasty: server admins, the dynasty's own commissioners
 * and admins, and the league's owners/co-owners/commissioners — the last group
 * so a league whose coach table is somehow empty can still be repaired.
 */
async function managerError(ctx: CommandContext, dynasty: Dynasty): Promise<string | null> {
  if (isGuildAdmin(ctx.memberPermissions)) return null;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (!coachResult.ok) return coachResult.error;
  const coach = coachResult.value;
  if (coach && coach.status === "active" && isDynastyManager(coach.role)) return null;

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  if (hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"])) return null;

  return "Only a dynasty commissioner or admin (or a server admin) can do that.";
}

const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

// ─── /dynasty create ────────────────────────────────────────────────────

registerCommand("dynasty_create", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const existingResult = await getDynasty(ctx.leagueId);
  if (!existingResult.ok) return say(existingResult.error);
  const existing = existingResult.value;
  if (existing) {
    return say(
      `This league already has a dynasty: **${existing.name}** — ${dynastyStateLabel(existing)}.`
    );
  }

  const allowed =
    isGuildAdmin(ctx.memberPermissions) ||
    hasAnyFlag(await getLeagueMembership(ctx.discordUserId, ctx.leagueId), [
      "is_owner",
      "is_co_owner",
      "is_commissioner",
    ]);
  if (!allowed) {
    return say(
      "Only a league owner, co-owner, commissioner or server admin can create the dynasty."
    );
  }

  const name = stringOption(ctx, "name");
  if (name && (name.length < 2 || name.length > 60)) {
    return say("Dynasty name must be 2–60 characters.");
  }

  const timezone = stringOption(ctx, "timezone");
  if (timezone && !isValidTimezone(timezone)) {
    return say(
      `\`${timezone}\` isn't a timezone name. Use an IANA one like \`America/New_York\` or \`Europe/London\`.`
    );
  }

  const leagueResult = await getLeague(ctx.leagueId);
  if (!leagueResult.ok) return say(leagueResult.error);
  const league = leagueResult.value;
  const created = await createDynasty({
    leagueId: ctx.leagueId,
    name: name || `${league?.name ?? "League"} Dynasty`,
    gameTitle: league?.sport ?? null,
    timezone: timezone || null,
    discordId: ctx.discordUserId,
    displayName: displayNameFor(ctx, ctx.discordUserId),
  });

  if (!created.ok) return say(created.error);

  const dynasty = created.value;
  return say(
    [
      `**${dynasty.name}** is ready.`,
      `**Game** — ${dynasty.game_title ? sportLabel(dynasty.game_title) : "not set on the league"}`,
      `**State** — ${dynastyStateLabel(dynasty)} · ${dynasty.timezone}`,
      "",
      "You're its first commissioner.",
      "Next: `/teams setup` to add the teams, then everyone else runs `/dynasty join`.",
    ].join("\n")
  );
});

// ─── /dynasty join ──────────────────────────────────────────────────────

registerCommand("dynasty_join", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const joined = await joinDynasty({
    dynastyId: dynasty.id,
    discordId: ctx.discordUserId,
    displayName: displayNameFor(ctx, ctx.discordUserId),
  });
  if (!joined.ok) return say(joined.error);

  return say(
    [
      joined.value.restored
        ? `Welcome back to **${dynasty.name}**.`
        : `You're on the coach list for **${dynasty.name}**.`,
      `**Role** — ${roleLabel(joined.value.coach.role)}`,
      "",
      "A commissioner assigns teams with `/teams assign`.",
    ].join("\n")
  );
});

// ─── /dynasty leave ─────────────────────────────────────────────────────

registerCommand("dynasty_leave", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const left = await leaveDynasty(dynasty.id, ctx.discordUserId);
  if (!left.ok) return say(left.error);

  return say(
    `You've left **${dynasty.name}**. Your team was released. Run \`/dynasty join\` if you want back in.`
  );
});

// ─── /dynasty info ──────────────────────────────────────────────────────

registerCommand("dynasty_info", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const [coachesResult, teamsResult, mineResult] = await Promise.all([
    listCoaches(dynasty.id),
    listTeams(dynasty.id),
    getCoach(dynasty.id, ctx.discordUserId),
  ]);
  if (!coachesResult.ok) return say(coachesResult.error);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!mineResult.ok) return say(mineResult.error);

  const coaches = coachesResult.value;
  const teams = teamsResult.value;
  const mine = mineResult.value;

  const commissioners = coaches
    .filter((c) => c.role === "commissioner")
    .map((c) => c.display_name ?? `<@${c.discord_id}>`);

  const lines = [
    `**${dynasty.name}**`,
    `**Game** — ${dynasty.game_title ? sportLabel(dynasty.game_title) : "not set"}`,
    `**State** — ${dynastyStateLabel(dynasty)}`,
    `**Advance timezone** — ${dynasty.timezone}`,
    `**Teams** — ${teams.length} of ${dynasty.max_teams}`,
    `**Coaches** — ${coaches.length}`,
  ];

  if (commissioners.length > 0) {
    lines.push(`**Commissioners** — ${commissioners.join(", ")}`);
  }

  const bubble = readBubbleTeams(dynasty.settings);
  if (bubble.length > 0) {
    lines.push(`**Bubble teams** — ${bubble.join(", ")}`);
  }

  if (mine && mine.status === "active") {
    const team = mine.team_id ? teams.find((t) => t.id === mine.team_id) : null;
    lines.push(
      "",
      `**You** — ${roleLabel(mine.role)}${team ? ` · ${team.emoji ?? ""} ${team.name}`.trim() : " · no team"}`
    );
  } else {
    lines.push("", "You're not on the coach list. Run `/dynasty join`.");
  }

  return say(lines.join("\n"));
});

// ─── /dynasty members ───────────────────────────────────────────────────

registerCommand("dynasty_members", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const coachesResult = await listCoaches(dynasty.id);
  if (!coachesResult.ok) return say(coachesResult.error);
  const coaches = coachesResult.value;
  if (coaches.length === 0) {
    return say(`**${dynasty.name}** has no coaches yet. Run \`/dynasty join\` to be the first.`);
  }

  const lines = [`**${dynasty.name}** — ${coaches.length} coach${coaches.length === 1 ? "" : "es"}`];
  for (const coach of coaches.slice(0, 40)) {
    const name = coach.display_name ?? `<@${coach.discord_id}>`;
    const team = coach.team ? `${coach.team.emoji ?? ""} ${coach.team.name}`.trim() : "no team";
    lines.push(`${roleLabel(coach.role)} — **${name}** · ${team}`);
  }
  if (coaches.length > 40) lines.push(`…and ${coaches.length - 40} more.`);

  return say(lines.join("\n"));
});

// ─── /dynasty add ───────────────────────────────────────────────────────

registerCommand("dynasty_add", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const target = stringOption(ctx, "coach");
  if (!target) return say("Pick the person to add.");

  const rawRole = stringOption(ctx, "role");
  if (rawRole && !isDynastyRole(rawRole)) return say("Pick commissioner, admin or coach.");
  const role: DynastyRole = rawRole ? (rawRole as DynastyRole) : "coach";

  const added = await addCoach({
    dynastyId: dynasty.id,
    discordId: target,
    displayName: displayNameFor(ctx, target),
    role,
  });
  if (!added.ok) return say(added.error);

  return say(
    `Added **${displayNameFor(ctx, target)}** as ${roleLabel(role)} in **${dynasty.name}**. ` +
      "They can take a team with `/teams assign`."
  );
});

// ─── /dynasty remove ────────────────────────────────────────────────────

registerCommand("dynasty_remove", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const target = stringOption(ctx, "coach");
  if (!target) return say("Pick the person to remove.");

  const removed = await removeCoach(dynasty.id, target);
  if (!removed.ok) return say(removed.error);

  return say(
    `Removed **${displayNameFor(ctx, target)}** from **${dynasty.name}**. Their team is free for someone else.`
  );
});

// ─── /dynasty role ──────────────────────────────────────────────────────

registerCommand("dynasty_role", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const target = stringOption(ctx, "coach");
  const role = stringOption(ctx, "role");
  if (!target) return say("Pick the coach to change.");
  if (!isDynastyRole(role)) return say("Pick commissioner, admin or coach.");

  const changed = await setCoachRole(dynasty.id, target, role);
  if (!changed.ok) return say(changed.error);

  return say(
    `**${displayNameFor(ctx, target)}** is now ${roleLabel(role)} in **${dynasty.name}**.`
  );
});

// ─── /dynasty advance-timezone ──────────────────────────────────────────

registerCommand("dynasty_advance-timezone", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const timezone = stringOption(ctx, "timezone");
  if (!timezone) {
    return say("Give an IANA timezone, e.g. `America/New_York` or `Europe/London`.");
  }
  if (!isValidTimezone(timezone)) {
    return say(
      `\`${timezone}\` isn't a timezone name. Use an IANA one like \`America/New_York\` or \`Europe/London\`.`
    );
  }
  if (timezone === dynasty.timezone) {
    return say(`The advance timezone is already **${timezone}**.`);
  }

  const updated = await setDynastyTimezone(dynasty.id, timezone);
  if (!updated.ok) return say(updated.error);

  return say(
    `Advance timezone set to **${updated.value.timezone}** (was ${dynasty.timezone}). ` +
      "`/dynasty info`, `/season status` and `/commissioner-center` show it."
  );
});

// ─── /dynasty bubble ────────────────────────────────────────────────────

registerCommand("dynasty_bubble", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const current = readBubbleTeams(dynasty.settings);
  const raw = stringOption(ctx, "teams");
  if (!raw) {
    return say(
      current.length > 0
        ? [
            `**${dynasty.name} — bubble teams**`,
            current.join(", "),
            "",
            "Change them with `/dynasty bubble teams:Team A, Team B`, or clear them with `teams:clear`.",
          ].join("\n")
        : `No bubble teams are set for **${dynasty.name}**. Use \`/dynasty bubble teams:Team A, Team B\` (or \`teams:clear\` to empty).`
    );
  }

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  let next: string[] = [];
  if (raw.toLowerCase() !== "clear") {
    const requested = parseBubbleTeamNames(raw);
    if (requested.length === 0) return say("Give team names separated by commas.");

    const teamsResult = await listTeams(dynasty.id);
    if (!teamsResult.ok) return say(teamsResult.error);
    const teams = teamsResult.value;

    const unknown: string[] = [];
    for (const name of requested) {
      const key = name.toLowerCase();
      const match = teams.find(
        (team) => team.name.toLowerCase() === key || (team.abbreviation ?? "").toLowerCase() === key
      );
      if (!match) unknown.push(name);
      else if (!next.includes(match.name)) next.push(match.name);
    }
    if (unknown.length > 0) {
      return say(
        `Not a team in this dynasty: ${unknown.join(", ")}. Run \`/teams list\` to see the team names.`
      );
    }
  }

  const state = dynastyStateOf(dynasty);
  const saved = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: state,
    next: state,
    settings: { ...(dynasty.settings ?? {}), bubble_teams: next },
    expectedSettings: dynasty.settings ?? {},
  });
  if (!saved.ok) return say(saved.error);

  return say(
    next.length > 0
      ? `Bubble teams set for **${dynasty.name}**: ${next.join(", ")}. \`/standings\`, \`/dynasty info\` and \`/commissioner-center\` show them.`
      : `Bubble teams cleared for **${dynasty.name}**.`
  );
});
