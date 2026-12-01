// src/lib/discord/commands/dynasty-teams.ts
//
// The team side of the dynasty backbone:
//
//   /teams setup     names:"Alabama, Georgia, …" [conference] [division]
//   /teams list
//   /teams assign    coach:@user team:"Alabama"
//   /teams transfer  coach:@user team:"Oregon"
//   /teams emoji     team:"Oregon" emoji:🦆
//
// "assign" puts a coach on a team (someone already there is released);
// "transfer" is the same write but requires the coach to hold a team first, so
// it reads as a move and reports the origin. Both funnel into assignTeam(),
// which is the only place the one-coach-per-team rule is applied.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import {
  assignTeam,
  getCoach,
  getDynasty,
  listCoaches,
  listTeams,
  parseTeamNames,
  resolveTeam,
  setTeamEmoji,
  setupTeams,
  syncTeamsFromFranchises,
} from "@/lib/dynasty/store";
import { isDynastyManager, type Dynasty } from "@/lib/dynasty/types";

const ADMINISTRATOR = BigInt(1) << BigInt(3);
const DISCORD_MAX = 2000;
const MAX_TEAMS_PER_SETUP = 64;

function isGuildAdmin(memberPermissions: string): boolean {
  try {
    return (BigInt(memberPermissions || "0") & ADMINISTRATOR) !== BigInt(0);
  } catch {
    return false;
  }
}

function truncate(text: string): string {
  return text.length > DISCORD_MAX ? `${text.slice(0, DISCORD_MAX - 1)}…` : text;
}

function say(content: string) {
  return { content: truncate(content), ephemeral: true };
}

function stringOption(ctx: CommandContext, name: string): string {
  const raw = ctx.options[name];
  return typeof raw === "string" ? raw.trim() : "";
}

function displayNameFor(ctx: CommandContext, discordId: string): string {
  return ctx.resolvedUsers[discordId]?.username ?? `<@${discordId}>`;
}

async function managerError(ctx: CommandContext, dynasty: Dynasty): Promise<string | null> {
  if (isGuildAdmin(ctx.memberPermissions)) return null;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (!coachResult.ok) return coachResult.error;
  const coach = coachResult.value;
  if (coach && coach.status === "active" && isDynastyManager(coach.role)) return null;

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  if (hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"])) return null;

  return "Only a dynasty commissioner or admin (or a server admin) can manage teams.";
}

const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

// ─── /teams setup ───────────────────────────────────────────────────────

registerCommand("teams_setup", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const raw = stringOption(ctx, "names");
  if (!raw) return say('Give at least one team name, e.g. `Alabama, Georgia, Oregon`.');

  const names = parseTeamNames(raw);
  if (names.length === 0) return say("I couldn't read any team names in that.");
  if (names.length > MAX_TEAMS_PER_SETUP) {
    return say(`That's ${names.length} teams — add up to ${MAX_TEAMS_PER_SETUP} at a time.`);
  }

  const result = await setupTeams(dynasty.id, names, {
    conference: stringOption(ctx, "conference") || null,
    division: stringOption(ctx, "division") || null,
  });
  if (!result.ok) return say(result.error);

  const { created, skipped } = result.value;
  if (created.length === 0) {
    return say(
      `All ${skipped.length} of those teams are already in **${dynasty.name}**. Nothing changed.`
    );
  }

  const lines = [
    `Added ${created.length} team${created.length === 1 ? "" : "s"} to **${dynasty.name}**:`,
    created.slice(0, 20).join(", ") + (created.length > 20 ? `, …(${created.length} total)` : ""),
  ];
  if (skipped.length > 0) {
    lines.push("", `Already there, left alone: ${skipped.slice(0, 10).join(", ")}`);
  }
  lines.push("", "Next: `/teams assign coach:@someone team:\"Team name\"`.");
  return say(lines.join("\n"));
});

// ─── /teams list ────────────────────────────────────────────────────────

registerCommand("teams_list", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const [teamsResult, coachesResult] = await Promise.all([
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
  ]);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);

  const teams = teamsResult.value;
  const coaches = coachesResult.value;
  if (teams.length === 0) {
    return say(
      `**${dynasty.name}** has no teams yet. A commissioner can add them with \`/teams setup\`.`
    );
  }

  const coachByTeam = new Map<string, string>();
  for (const coach of coaches) {
    if (coach.team) coachByTeam.set(coach.team.id, coach.display_name ?? `<@${coach.discord_id}>`);
  }

  const lines = [`**${dynasty.name}** — ${teams.length} teams`];
  for (const team of teams.slice(0, 50)) {
    const emoji = team.emoji ? `${team.emoji} ` : "";
    const abbr = team.abbreviation ? ` (${team.abbreviation})` : "";
    const coach = coachByTeam.get(team.id) ?? "unclaimed";
    lines.push(`${emoji}**${team.name}**${abbr} — ${coach}`);
  }
  if (teams.length > 50) lines.push(`…and ${teams.length - 50} more.`);

  const unassigned = coaches.filter((c) => !c.team).length;
  if (unassigned > 0) lines.push("", `${unassigned} coach${unassigned === 1 ? "" : "es"} without a team.`);

  return say(lines.join("\n"));
});

// ─── /teams assign ──────────────────────────────────────────────────────

registerCommand("teams_assign", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const target = stringOption(ctx, "coach");
  const teamQuery = stringOption(ctx, "team");
  if (!target) return say("Pick the coach to assign.");
  if (!teamQuery) return say("Which team? Give its name or abbreviation.");

  const team = await resolveTeam(dynasty.id, teamQuery);
  if (!team.ok) return say(team.error);

  const assigned = await assignTeam(dynasty.id, target, team.value);
  if (!assigned.ok) return say(assigned.error);

  const lines = [
    `**${displayNameFor(ctx, target)}** now coaches **${team.value.name}** in **${dynasty.name}**.`,
  ];
  if (assigned.value.released) {
    lines.push(`${assigned.value.released} was released from it and can be assigned another team.`);
  }
  return say(lines.join("\n"));
});

// ─── /teams transfer ────────────────────────────────────────────────────

registerCommand("teams_transfer", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const target = stringOption(ctx, "coach");
  const teamQuery = stringOption(ctx, "team");
  if (!target) return say("Pick the coach to transfer.");
  if (!teamQuery) return say("Which team are they moving to?");

  const coachResult = await getCoach(dynasty.id, target);
  if (!coachResult.ok) return say(coachResult.error);
  const coach = coachResult.value;
  if (!coach || coach.status !== "active") {
    return say("That person isn't an active coach in this dynasty.");
  }
  if (!coach.team_id) {
    return say(
      `${displayNameFor(ctx, target)} doesn't hold a team yet — use \`/teams assign\` for their first one.`
    );
  }

  const teamsResult = await listTeams(dynasty.id);
  if (!teamsResult.ok) return say(teamsResult.error);
  const teams = teamsResult.value;
  const from = teams.find((t) => t.id === coach.team_id) ?? null;

  const team = await resolveTeam(dynasty.id, teamQuery);
  if (!team.ok) return say(team.error);
  if (from && from.id === team.value.id) {
    return say(`${displayNameFor(ctx, target)} already coaches **${from.name}**.`);
  }

  const assigned = await assignTeam(dynasty.id, target, team.value);
  if (!assigned.ok) return say(assigned.error);

  const lines = [
    `**${displayNameFor(ctx, target)}** moved${from ? ` from **${from.name}**` : ""} to **${team.value.name}**.`,
  ];
  if (assigned.value.released) {
    lines.push(`${assigned.value.released} was released from **${team.value.name}**.`);
  }
  return say(lines.join("\n"));
});

// ─── /teams emoji ───────────────────────────────────────────────────────

registerCommand("teams_emoji", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const teamQuery = stringOption(ctx, "team");
  const emoji = stringOption(ctx, "emoji");
  if (!teamQuery) return say("Which team?");
  if (!emoji) return say("Give the emoji to use, e.g. 🦆 or a custom emoji.");

  const team = await resolveTeam(dynasty.id, teamQuery);
  if (!team.ok) return say(team.error);

  const saved = await setTeamEmoji(dynasty.id, team.value.id, emoji);
  if (!saved.ok) return say(saved.error);

  return say(`**${team.value.name}** now shows as ${emoji} **${team.value.name}** in team lists.`);
});

// ─── /teams sync ────────────────────────────────────────────────────────
// Reads the league's rise_os.franchises — the rows the Rise OS app shows as
// Franchises — so a school added, renamed or given a GM in the app reaches the
// bot without anyone retyping the list. Never deletes: a team added with
// `/teams setup` that no franchise matches is reported, not removed.

registerCommand("teams_sync", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const synced = await syncTeamsFromFranchises(dynasty.id, dynasty.league_id);
  if (!synced.ok) return say(synced.error);

  const report = synced.value;
  const lines = [
    `**${dynasty.name}** — synced with the Rise OS franchise list`,
    `**Franchises** — ${report.franchises} · **Teams now** — ${report.maxTeams}`,
    `**Added** ${report.added.length} · **updated** ${report.updated.length} · **unchanged** ${report.unchanged}`,
  ];

  if (report.added.length > 0) {
    lines.push(
      "",
      `New: ${report.added.slice(0, 20).join(", ")}${report.added.length > 20 ? `, …(${report.added.length} total)` : ""}`
    );
  }
  if (report.updated.length > 0) {
    lines.push(
      "",
      `Changed: ${report.updated.slice(0, 20).join(", ")}${report.updated.length > 20 ? `, …(${report.updated.length} total)` : ""}`
    );
  }
  if (report.coachesLinked > 0) {
    lines.push(
      "",
      `Put ${report.coachesLinked} coach${report.coachesLinked === 1 ? "" : "es"} on the team their franchise names them GM of.`
    );
  }
  if (report.notInFranchises.length > 0) {
    lines.push(
      "",
      `Kept, but not in the app's franchise list: ${report.notInFranchises.slice(0, 10).join(", ")}${report.notInFranchises.length > 10 ? ", …" : ""}`
    );
  }

  return say(lines.join("\n"));
});
