// src/lib/discord/commands/dynasty-teams.ts
//
// The team side of the dynasty backbone:
//
//   /teams setup     names:"Alabama, Georgia, …" [conference] [division]
//   /teams list
//   /teams assign    coach:@user team:"Alabama"
//   /teams transfer  coach:@user team:"Oregon"
//   /teams emoji     team:"Oregon" emoji:🦆
//   /teams diagnostics  (team claims, franchise match, panel messages)
//
// "assign" puts a coach on a team (someone already there is released);
// "transfer" is the same write but requires the coach to hold a team first, so
// it reads as a move and reports the origin. Both funnel into assignTeam(),
// which is the only place the one-coach-per-team rule is applied.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { createAdminClient } from "@/lib/supabase/server";
import {
  assignTeam,
  getCoach,
  getDynasty,
  listCoaches,
  listLeaguePanels,
  listTeams,
  logDynastyChange,
  parseTeamNames,
  resolveTeam,
  setTeamEmoji,
  setupTeams,
  syncTeamsFromFranchises,
} from "@/lib/dynasty/store";
import { isDynastyManager, type Dynasty } from "@/lib/dynasty/types";
import { listFranchises } from "@/lib/dynasty/schedule";
import { dynastyMessageExists } from "@/lib/discord/dispute-discord";
import { PANEL_LABELS } from "@/lib/discord/dynasty-panels";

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
  if (created.length > 0) {
    await logDynastyChange({
      dynastyId: dynasty.id,
      leagueId: dynasty.league_id,
      action: "teams.setup",
      summary: `Added teams: ${created.join(", ")}`,
      actorDiscordId: ctx.discordUserId,
      actorName: displayNameFor(ctx, ctx.discordUserId),
    });
  }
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

// ─── /teams info ────────────────────────────────────────────────────────
// One team's record, titles and roster, read from rise_os.franchises and
// rise_os.players — the same data the app's Franchise page shows. Read-only,
// so any member may run it.

const ROSTER_DEFAULT = 10;
const ROSTER_MAX = 25;

interface FranchiseRow {
  id: string;
  name: string;
  abbreviation: string | null;
  wins: number | null;
  losses: number | null;
  championships: number | null;
}

interface RosterRow {
  name: string;
  position: string | null;
  jersey_number: number | null;
  class_year: string | null;
  ovr: number | null;
}

registerCommand("teams_info", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const teamQuery = stringOption(ctx, "team");
  if (!teamQuery) return say("Which team? Give its name or abbreviation.");

  const team = await resolveTeam(dynasty.id, teamQuery);
  if (!team.ok) return say(team.error);

  const supabase = createAdminClient();
  const { data: franchiseRows, error: franchiseError } = await supabase
    .schema("rise_os")
    .from("franchises")
    .select("id, name, abbreviation, wins, losses, championships")
    .eq("league_id", dynasty.league_id);

  if (franchiseError) {
    return say(`Couldn't read the league's franchises: ${franchiseError.message}`);
  }

  const keys = new Set(
    [team.value.name, team.value.abbreviation ?? "", teamQuery]
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean)
  );
  const franchise = ((franchiseRows ?? []) as FranchiseRow[]).find((row) => {
    const names = [row.name, row.abbreviation]
      .filter((value): value is string => typeof value === "string" && value.trim() !== "")
      .map((value) => value.trim().toLowerCase());
    return names.some((name) => keys.has(name));
  });

  if (!franchise) {
    return say(
      [
        `🏟️ **${team.value.name}** — no matching Rise OS franchise yet.`,
        "",
        "A commissioner can pull the app's franchise list in with `/teams sync`.",
      ].join("\n")
    );
  }

  const limitInput = ctx.options.limit as number | undefined;
  const limit =
    limitInput && limitInput > 0
      ? Math.min(Math.floor(limitInput), ROSTER_MAX)
      : ROSTER_DEFAULT;

  const { data: playerRows, error: playerError } = await supabase
    .schema("rise_os")
    .from("players")
    .select("name, position, jersey_number, class_year, ovr")
    .eq("league_id", dynasty.league_id)
    .eq("franchise_id", franchise.id)
    .order("ovr", { ascending: false, nullsFirst: false });

  if (playerError) return say(`Couldn't read the roster: ${playerError.message}`);

  const roster = (playerRows ?? []) as RosterRow[];
  const abbr = franchise.abbreviation ? ` (${franchise.abbreviation})` : "";
  const titles =
    franchise.championships && franchise.championships > 0
      ? ` · ${franchise.championships} title${franchise.championships === 1 ? "" : "s"}`
      : "";

  const lines = [
    `🏟️ **${franchise.name}**${abbr} — ${franchise.wins ?? 0}–${franchise.losses ?? 0}${titles}`,
    "",
    `**Roster** — ${roster.length} player${roster.length === 1 ? "" : "s"}`,
  ];

  if (roster.length === 0) {
    lines.push("_No players on this roster in Rise OS yet._");
  } else {
    for (const player of roster.slice(0, limit)) {
      const head = `${player.jersey_number != null ? `#${player.jersey_number} ` : ""}**${player.name}**`;
      const detail = [
        player.position,
        player.class_year,
        player.ovr != null ? `${player.ovr} OVR` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(detail ? `${head} — ${detail}` : head);
    }
    if (roster.length > limit) {
      lines.push(
        `…and ${roster.length - limit} more. Ask for up to ${ROSTER_MAX} with \`limit:…\`, or open the Franchise page in the Rise OS app.`
      );
    }
  }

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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "teams.assign",
    summary: `${displayNameFor(ctx, target)} assigned to ${team.value.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: displayNameFor(ctx, ctx.discordUserId),
  });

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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "teams.transfer",
    summary: `${displayNameFor(ctx, target)} moved${from ? ` from ${from.name}` : ""} to ${team.value.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: displayNameFor(ctx, ctx.discordUserId),
  });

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

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "teams.emoji",
    summary: `${team.value.name} emoji set to ${emoji}`,
    actorDiscordId: ctx.discordUserId,
    actorName: displayNameFor(ctx, ctx.discordUserId),
  });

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

// ─── /teams diagnostics ─────────────────────────────────────────────────

registerCommand("teams_diagnostics", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");
  const leagueId = ctx.leagueId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const found = await getDynasty(leagueId);
      if (!found.ok) return { content: found.error };
      const dynasty = found.value;
      if (!dynasty) return { content: NO_DYNASTY };

      const denied = await managerError(ctx, dynasty);
      if (denied) return { content: denied };

      const [teamsResult, coachesResult, franchisesResult, panelsResult] = await Promise.all([
        listTeams(dynasty.id),
        listCoaches(dynasty.id),
        listFranchises(dynasty.league_id),
        listLeaguePanels(dynasty.league_id),
      ]);
      if (!teamsResult.ok) return { content: teamsResult.error };
      if (!coachesResult.ok) return { content: coachesResult.error };
      if (!franchisesResult.ok) return { content: franchisesResult.error };
      if (!panelsResult.ok) return { content: panelsResult.error };

      const teams = teamsResult.value;
      const coaches = coachesResult.value;
      const franchises = franchisesResult.value;
      const panels = panelsResult.value;

      // Team claims: which active coaches hold each team.
      const holders = new Map<string, string[]>();
      for (const coach of coaches) {
        if (!coach.team_id) continue;
        const list = holders.get(coach.team_id) ?? [];
        list.push(coach.display_name?.trim() || `<@${coach.discord_id}>`);
        holders.set(coach.team_id, list);
      }
      const teamIds = new Set(teams.map((team) => team.id));
      const claimed = teams.filter((team) => holders.has(team.id));
      const unclaimed = teams.filter((team) => !holders.has(team.id));
      const withoutTeam = coaches.filter((coach) => !coach.team_id);
      const dangling = coaches.filter((coach) => coach.team_id && !teamIds.has(coach.team_id));

      const keyOf = (value: string | null | undefined) => (value ?? "").trim().toLowerCase();
      const franchiseKeys = new Set<string>();
      for (const franchise of franchises) {
        if (keyOf(franchise.name)) franchiseKeys.add(keyOf(franchise.name));
        if (keyOf(franchise.abbreviation)) franchiseKeys.add(keyOf(franchise.abbreviation));
      }
      const teamKeys = new Set<string>();
      for (const team of teams) {
        if (keyOf(team.name)) teamKeys.add(keyOf(team.name));
        if (keyOf(team.abbreviation)) teamKeys.add(keyOf(team.abbreviation));
      }
      const teamsWithoutFranchise = teams.filter(
        (team) =>
          !franchiseKeys.has(keyOf(team.name)) &&
          !(team.abbreviation && franchiseKeys.has(keyOf(team.abbreviation)))
      );
      const franchisesWithoutTeam = franchises.filter(
        (franchise) =>
          !teamKeys.has(keyOf(franchise.name)) &&
          !(franchise.abbreviation && teamKeys.has(keyOf(franchise.abbreviation)))
      );

      const lines = [
        `🩺 **${dynasty.name} — team diagnostics**`,
        `**Teams** — ${teams.length} registered · ${claimed.length} claimed · ${unclaimed.length} unclaimed`,
      ];
      if (unclaimed.length > 0) {
        lines.push(
          `  Unclaimed: ${unclaimed.slice(0, 12).map((team) => team.name).join(", ")}${unclaimed.length > 12 ? ` …(+${unclaimed.length - 12})` : ""}`
        );
      }
      lines.push(
        `**Coaches** — ${coaches.length} active · ${coaches.length - withoutTeam.length} with a team · ${withoutTeam.length} without`
      );
      if (withoutTeam.length > 0) {
        lines.push(
          `  Without a team: ${withoutTeam.slice(0, 10).map((coach) => coach.display_name?.trim() || `<@${coach.discord_id}>`).join(", ")}${withoutTeam.length > 10 ? ` …(+${withoutTeam.length - 10})` : ""}`
        );
      }
      if (dangling.length > 0) {
        lines.push(
          `  ⚠️ ${dangling.length} coach row${dangling.length === 1 ? "" : "s"} point at a team that is no longer registered.`
        );
      }

      lines.push(`**Rise OS franchises** — ${franchises.length}`);
      lines.push(
        teamsWithoutFranchise.length === 0
          ? "  • Every dynasty team matches a franchise."
          : `  • ⚠️ Team names with no franchise match: ${teamsWithoutFranchise.slice(0, 10).map((team) => team.name).join(", ")}${teamsWithoutFranchise.length > 10 ? ` …(+${teamsWithoutFranchise.length - 10})` : ""}`
      );
      lines.push(
        franchisesWithoutTeam.length === 0
          ? "  • Every franchise has a dynasty team."
          : `  • Franchises with no dynasty team: ${franchisesWithoutTeam.slice(0, 10).map((franchise) => franchise.name).join(", ")}${franchisesWithoutTeam.length > 10 ? ` …(+${franchisesWithoutTeam.length - 10})` : ""}`
      );

      lines.push(`**Panels** — ${panels.length} saved`);
      if (panels.length === 0) {
        lines.push(
          "  No panels saved yet. Post one with `/league panel` or `/dispute panel`."
        );
      } else {
        for (const panel of panels) {
          const label = PANEL_LABELS[panel.panel_kind] ?? panel.panel_kind;
          const exists = await dynastyMessageExists(panel.channel_id, panel.message_id);
          lines.push(
            `  • **${label}** — <#${panel.channel_id}> · ${exists ? "message found" : "⚠️ message missing — run `/panels refresh`"}`
          );
        }
        lines.push(
          "",
          "Panels that show team names (Competition, Rankings, Coach profile) refresh with `/panels refresh` after team changes."
        );
      }

      lines.push(
        "",
        "Read-only check. Fix names with `/teams sync` or `/teams setup`; assign coaches with `/teams assign`."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
