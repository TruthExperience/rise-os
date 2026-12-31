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
//   /dynasty coach-role coach:@user role:… promote/demote a coach
//   /dynasty advance-timezone timezone:…   set the advance timezone
//   /dynasty bubble   [teams:…]             set or show the bubble teams
//   /dynasty rankings [teams:…]            publish, show or clear up to 25 ranked teams
//   /dynasty ready    [state:…]            mark yourself ready for the next advance
//   /dynasty role     [role:@Role] [clear] set the Discord role used for this dynasty
//   /dynasty rules    [text:…]             set or show the quick rules on the panel
//   /dynasty timezone [timezone:…]         set your timezone for the 9 PM advance reminder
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
  listReady,
  listTeams,
  logDynastyChange,
  removeCoach,
  setCoachRole,
  setCoachTimezone,
  setDynastyTimezone,
  setReady,
} from "@/lib/dynasty/store";
import {
  RANKINGS_MAX,
  RULES_MAX,
  formatLocalTime,
  nextNinePm,
  parseRankedTeams,
  rankingsLines,
  readDiscordRoleId,
  readRankings,
  readRulesText,
  summarizeReadiness,
} from "@/lib/dynasty/team-tools";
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

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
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
  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: ctx.leagueId,
    action: "dynasty.create",
    summary: `Created dynasty "${dynasty.name}"`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });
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

  const rules = readRulesText(dynasty.settings);
  if (rules) {
    lines.push(`**Quick rules** — ${rules}`);
  }

  const roleId = readDiscordRoleId(dynasty.settings);
  if (roleId) {
    lines.push(`**Dynasty role** — <@&${roleId}>`);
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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "coach.add",
    summary: `Added ${displayNameFor(ctx, target)} as ${roleLabel(role)}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "coach.remove",
    summary: `Removed ${displayNameFor(ctx, target)}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    `Removed **${displayNameFor(ctx, target)}** from **${dynasty.name}**. Their team is free for someone else.`
  );
});

// ─── /dynasty coach-role ────────────────────────────────────────────────

registerCommand("dynasty_coach-role", async (ctx) => {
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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "coach.role",
    summary: `${displayNameFor(ctx, target)} is now ${roleLabel(role)}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    `**${displayNameFor(ctx, target)}** is now ${roleLabel(role)} in **${dynasty.name}**.`
  );
});

// ─── /dynasty role (the dynasty's Discord role) ─────────────────────────

registerCommand("dynasty_role", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const current = readDiscordRoleId(dynasty.settings);
  const rawRole = stringOption(ctx, "role");
  const clear = ctx.options.clear === true;

  if (!rawRole && !clear) {
    return say(
      current
        ? `**${dynasty.name}** uses <@&${current}> as its dynasty role. Change it with \`/dynasty role role:@Role\`, or clear it with \`clear:true\`.`
        : `No Discord role is set for **${dynasty.name}**. Set one with \`/dynasty role role:@Role\`; \`/advance\` mentions it in the advance post.`
    );
  }

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  if (clear && rawRole) return say("Send either role or clear:true, not both.");
  if (!clear && !/^\d{5,25}$/.test(rawRole)) return say("Pick a Discord role.");

  const nextSettings = { ...(dynasty.settings ?? {}) };
  if (clear) delete nextSettings.discord_role_id;
  else nextSettings.discord_role_id = rawRole;

  const state = dynastyStateOf(dynasty);
  const saved = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: state,
    next: state,
    settings: nextSettings,
    expectedSettings: dynasty.settings ?? {},
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "dynasty.role",
    summary: clear ? "Cleared the dynasty Discord role" : `Set the dynasty role to ${rawRole}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    clear
      ? `The dynasty role is cleared for **${dynasty.name}**.`
      : `**${dynasty.name}** now uses <@&${rawRole}> as its dynasty role. \`/advance\` mentions it in the advance post.`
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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "dynasty.timezone",
    summary: `Advance timezone set to ${updated.value.timezone} (was ${dynasty.timezone})`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "dynasty.bubble",
    summary: next.length > 0 ? `Bubble teams: ${next.join(", ")}` : "Cleared the bubble teams",
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    next.length > 0
      ? `Bubble teams set for **${dynasty.name}**: ${next.join(", ")}. \`/standings\`, \`/dynasty info\` and \`/commissioner-center\` show them.`
      : `Bubble teams cleared for **${dynasty.name}**.`
  );
});

// ─── /dynasty rankings ──────────────────────────────────────────────────

registerCommand("dynasty_rankings", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const current = readRankings(dynasty.settings);
  const raw = stringOption(ctx, "teams");
  if (!raw) {
    return say(
      current.length > 0
        ? [
            `**${dynasty.name} — rankings**`,
            ...rankingsLines(current),
            "",
            "Change them with `/dynasty rankings teams:Team A, Team B`, or clear them with `teams:clear`.",
          ].join("\n")
        : `No rankings are set for **${dynasty.name}**. A commissioner can publish up to ${RANKINGS_MAX} with \`/dynasty rankings teams:Team A, Team B\`.`
    );
  }

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  let next: string[] = [];
  if (raw.toLowerCase() !== "clear") {
    const pieces = raw
      .split(/[\n,;]+/)
      .map((piece) => piece.replace(/^\s*\d+\s*[.):\-]?\s*/, "").replace(/\s+/g, " ").trim())
      .filter(Boolean);
    if (pieces.length > RANKINGS_MAX) {
      return say(
        `Rankings hold up to ${RANKINGS_MAX} teams — that list has ${pieces.length}. Shorten it and try again.`
      );
    }

    const requested = parseRankedTeams(raw);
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
  const nextSettings = { ...(dynasty.settings ?? {}) };
  if (next.length > 0) nextSettings.rankings = next;
  else delete nextSettings.rankings;
  const saved = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: state,
    next: state,
    settings: nextSettings,
    expectedSettings: dynasty.settings ?? {},
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "dynasty.rankings",
    summary: next.length > 0 ? `Published rankings: ${next.join(", ")}` : "Cleared the rankings",
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  if (next.length === 0) {
    return { content: truncate(`Rankings cleared for **${dynasty.name}**.`), ephemeral: false };
  }
  return {
    content: truncate([`**${dynasty.name} — rankings**`, ...rankingsLines(next)].join("\n")),
    ephemeral: false,
  };
});

// ─── /dynasty ready ─────────────────────────────────────────────────────

registerCommand("dynasty_ready", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const coachesResult = await listCoaches(dynasty.id);
  if (!coachesResult.ok) return say(coachesResult.error);
  const coaches = coachesResult.value;

  const marksResult = await listReady(
    dynasty.id,
    dynasty.season_number,
    dynasty.week,
    dynasty.phase
  );
  if (!marksResult.ok) return say(marksResult.error);

  const nameOf = (discordId: string) =>
    coaches.find((coach) => coach.discord_id === discordId)?.display_name ?? `<@${discordId}>`;

  const raw = stringOption(ctx, "state").toLowerCase();
  if (!raw) {
    if (coaches.length === 0) {
      return say(`**${dynasty.name}** has no coaches yet. Run \`/dynasty join\` to be the first.`);
    }
    const summary = summarizeReadiness(
      coaches.map((coach) => coach.discord_id),
      marksResult.value
    );
    const lines = [
      `**${dynasty.name} — ready for the next advance** (${dynastyStateLabel(dynasty)})`,
      `**Ready** — ${summary.ready.length} of ${coaches.length}${
        summary.ready.length > 0 ? ` · ${summary.ready.map(nameOf).join(", ")}` : ""
      }`,
    ];
    if (summary.notReady.length > 0) {
      lines.push(`**Not ready** — ${summary.notReady.map(nameOf).join(", ")}`);
    }
    if (summary.unmarked.length > 0) {
      lines.push(`**No answer** — ${summary.unmarked.map(nameOf).join(", ")}`);
    }
    lines.push("", "Mark yourself with `/dynasty ready state:ready` or `state:not-ready`.");
    return say(lines.join("\n"));
  }

  if (raw !== "ready" && raw !== "not-ready") {
    return say("Pick `ready` or `not-ready`.");
  }

  const mine = coaches.find((coach) => coach.discord_id === ctx.discordUserId);
  if (!mine) {
    return say("You're not an active coach in this dynasty. Run `/dynasty join` first.");
  }

  const ready = raw === "ready";
  const saved = await setReady({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    discordId: ctx.discordUserId,
    displayName: mine.display_name ?? actorName(ctx),
    seasonNumber: dynasty.season_number,
    week: dynasty.week,
    phase: dynasty.phase,
    ready,
  });
  if (!saved.ok) return say(saved.error);

  const after = await listReady(dynasty.id, dynasty.season_number, dynasty.week, dynasty.phase);
  if (!after.ok) return say(after.error);
  const summary = summarizeReadiness(
    coaches.map((coach) => coach.discord_id),
    after.value
  );

  const lines = [
    ready
      ? `You're **ready** for the next advance in **${dynasty.name}** (${dynastyStateLabel(dynasty)}).`
      : `You're **not ready** for the next advance in **${dynasty.name}** (${dynastyStateLabel(dynasty)}).`,
    `**Ready** — ${summary.ready.length} of ${coaches.length}`,
  ];
  if (summary.notReady.length > 0) {
    lines.push(`**Not ready** — ${summary.notReady.map(nameOf).join(", ")}`);
  }
  return say(lines.join("\n"));
});

// ─── /dynasty rules ─────────────────────────────────────────────────────

registerCommand("dynasty_rules", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const current = readRulesText(dynasty.settings);
  const raw = stringOption(ctx, "text");
  if (!raw) {
    return say(
      current
        ? [`**${dynasty.name} — quick rules**`, current].join("\n")
        : `No quick rules are set for **${dynasty.name}**. A commissioner can set them with \`/dynasty rules text:…\`.`
    );
  }

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const clearing = raw.toLowerCase() === "clear";
  if (!clearing && raw.length > RULES_MAX) {
    return say(`Quick rules can be up to ${RULES_MAX} characters; that text has ${raw.length}.`);
  }

  const nextSettings = { ...(dynasty.settings ?? {}) };
  if (clearing) delete nextSettings.rules_text;
  else nextSettings.rules_text = raw;

  const state = dynastyStateOf(dynasty);
  const saved = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: state,
    next: state,
    settings: nextSettings,
    expectedSettings: dynasty.settings ?? {},
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "dynasty.rules",
    summary: clearing ? "Cleared the quick rules" : "Set the quick rules",
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    clearing
      ? `Quick rules cleared for **${dynasty.name}**.`
      : `Quick rules saved for **${dynasty.name}**. \`/dynasty info\` and \`/dispute panel\` show them.`
  );
});

// ─── /dynasty timezone ──────────────────────────────────────────────────

registerCommand("dynasty_timezone", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const raw = stringOption(ctx, "timezone");
  if (!raw) {
    const mineResult = await getCoach(dynasty.id, ctx.discordUserId);
    if (!mineResult.ok) return say(mineResult.error);
    const mine = mineResult.value;
    if (!mine || mine.status !== "active") {
      return say("You're not an active coach in this dynasty. Run `/dynasty join` first.");
    }
    if (!mine.timezone) {
      return say(
        "You have no timezone yet. Set one with `/dynasty timezone timezone:Europe/London` — the league timezone is " +
          `**${dynasty.timezone}**.`
      );
    }
    const nine = nextNinePm(mine.timezone);
    return say(
      [
        `**Your timezone** — ${mine.timezone}`,
        `**Next 9 PM for you** — ${formatLocalTime(nine, mine.timezone)}`,
        `**In league time** — ${formatLocalTime(nine, dynasty.timezone)} (${dynasty.timezone})`,
      ].join("\n")
    );
  }

  if (!isValidTimezone(raw)) {
    return say(
      `\`${raw}\` isn't a timezone name. Use an IANA one like \`America/New_York\` or \`Europe/London\`.`
    );
  }

  const saved = await setCoachTimezone(dynasty.id, ctx.discordUserId, raw);
  if (!saved.ok) return say(saved.error);

  const nine = nextNinePm(raw);
  return say(
    [
      `Your timezone is now **${raw}**.`,
      `**Next 9 PM for you** — ${formatLocalTime(nine, raw)}`,
      `**In league time** — ${formatLocalTime(nine, dynasty.timezone)} (${dynasty.timezone})`,
    ].join("\n")
  );
});
