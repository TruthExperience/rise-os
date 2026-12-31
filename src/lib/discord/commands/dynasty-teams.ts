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
//   /teams emoji-sync   match server emojis to team names
//   /teams history      recent team audit events
//   /teams refresh      refresh the saved team selection panel
//   /teams repair       preview or release inconsistent claims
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
  clearCoachTeam,
  getCoach,
  getDynasty,
  getLeaguePanel,
  listCoaches,
  listDynastyAudit,
  listLeaguePanels,
  listTeams,
  logDynastyChange,
  parseTeamNames,
  resolveTeam,
  saveLeaguePanel,
  setTeamEmoji,
  setupTeams,
  syncTeamsFromFranchises,
} from "@/lib/dynasty/store";
import { isDynastyManager, type Dynasty } from "@/lib/dynasty/types";
import { listFranchises } from "@/lib/dynasty/schedule";
import {
  deleteDynastyMessage,
  dynastyMessageExists,
  editDynastyMessage,
  listDynastyGuildEmojis,
  postDynastyMessage,
} from "@/lib/discord/dispute-discord";
import {
  PANEL_LABELS,
  buildTeamSelectionPanelContent,
  updateSavedPanel,
} from "@/lib/discord/dynasty-panels";
import {
  findTeamClaimIssues,
  matchTeamEmoji,
  teamHistoryLabel,
} from "@/lib/dynasty/team-admin-tools";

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

/** Posts or refreshes the saved team selection panel in one channel. */
async function publishTeamPanel(
  ctx: CommandContext,
  dynasty: Dynasty,
  channelId: string,
  content: string
): Promise<
  | { ok: true; action: "posted" | "refreshed" | "reposted"; content: string }
  | { ok: false; error: string }
> {
  const existing = await getLeaguePanel(dynasty.league_id, "team_selection");
  if (!existing.ok) return existing;
  const panel = existing.value;
  let messageId: string | null = null;
  let action: "posted" | "refreshed" | "reposted" = "posted";

  if (panel && panel.channel_id === channelId) {
    const edited = await editDynastyMessage(panel.channel_id, panel.message_id, content);
    if (edited.ok) {
      messageId = panel.message_id;
      action = "refreshed";
    } else if (edited.status === 404) {
      const posted = await postDynastyMessage(channelId, content);
      if (!posted.ok) return { ok: false, error: `Could not post the team panel: ${posted.error}` };
      messageId = posted.messageId;
      action = "reposted";
    } else {
      return { ok: false, error: `Could not refresh the team panel: ${edited.error}` };
    }
  } else {
    const posted = await postDynastyMessage(channelId, content);
    if (!posted.ok) return { ok: false, error: `Could not post the team panel: ${posted.error}` };
    messageId = posted.messageId;
    if (panel) await deleteDynastyMessage(panel.channel_id, panel.message_id);
  }

  const saved = await saveLeaguePanel({
    leagueId: dynasty.league_id,
    panelKind: "team_selection",
    channelId,
    messageId,
    actorDiscordId: ctx.discordUserId,
    actorName: displayNameFor(ctx, ctx.discordUserId),
  });
  if (!saved.ok) {
    return {
      ok: false,
      error: `The team panel was ${action}, but could not be saved: ${saved.error}`,
    };
  }
  return {
    ok: true,
    action,
    content: `✅ Team selection panel ${action} in <#${channelId}>. Run \`/teams refresh\` to update it.`,
  };
}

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
  if (!raw) {
    // No names: create (or refresh) the public team selection panel.
    const targetChannel = stringOption(ctx, "channel") || ctx.channelId;
    if (!targetChannel) {
      return say("Run this in the channel for the team panel, or pass a channel.");
    }
    const built = await buildTeamSelectionPanelContent(dynasty);
    if (!built.ok) return say(built.error);
    const published = await publishTeamPanel(ctx, dynasty, targetChannel, built.value);
    if (!published.ok) return say(published.error);
    await logDynastyChange({
      dynastyId: dynasty.id,
      leagueId: dynasty.league_id,
      action: "teams.setup-panel",
      summary: `Team selection panel ${published.action} in channel ${targetChannel}`,
      actorDiscordId: ctx.discordUserId,
      actorName: displayNameFor(ctx, ctx.discordUserId),
    });
    return say(published.content);
  }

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
    summary: `${displayNameFor(ctx, target)} assigned to ${team.value.name}${assigned.value.released ? `; released ${assigned.value.released}` : ""}`,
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
    summary: `${displayNameFor(ctx, target)} moved${from ? ` from ${from.name}` : ""} to ${team.value.name}${assigned.value.released ? `; released ${assigned.value.released}` : ""}`,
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

// ─── /teams emoji-sync ──────────────────────────────────────────────────

registerCommand("teams_emoji-sync", async (ctx) => {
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
      if (!ctx.guildId) {
        return { content: "Run this inside the league's Discord server. `/teams emoji-sync` reads that server's emojis." };
      }

      const teamsResult = await listTeams(dynasty.id);
      if (!teamsResult.ok) return { content: teamsResult.error };
      const emojisResult = await listDynastyGuildEmojis(ctx.guildId);
      if (!emojisResult.ok) return { content: emojisResult.error };
      if (emojisResult.emojis.length === 0) {
        return {
          content: "This server has no custom emojis yet. Upload team emojis, then run `/teams emoji-sync` again.",
        };
      }

      const overwrite = ctx.options.overwrite === true;
      const teams = teamsResult.value;
      const set: string[] = [];
      const replaced: string[] = [];
      const kept: string[] = [];
      const unchanged: string[] = [];
      const unmatched: string[] = [];
      const failed: string[] = [];

      for (const team of teams) {
        const match = matchTeamEmoji(team, emojisResult.emojis);
        if (team.emoji && !overwrite) {
          kept.push(team.name);
          continue;
        }
        if (!match) {
          unmatched.push(team.name);
          continue;
        }
        if (team.emoji === match) {
          unchanged.push(team.name);
          continue;
        }
        const saved = await setTeamEmoji(dynasty.id, team.id, match);
        if (!saved.ok) {
          failed.push(team.name);
          continue;
        }
        if (team.emoji) replaced.push(`${team.name} — ${match}`);
        else set.push(`${team.name} — ${match}`);
      }

      const changed = set.length + replaced.length;
      if (changed > 0) {
        await logDynastyChange({
          dynastyId: dynasty.id,
          leagueId: dynasty.league_id,
          action: "teams.emoji-sync",
          summary: `Matched team emojis by name: ${set.length} set, ${replaced.length} replaced, ${unmatched.length} unmatched`,
          actorDiscordId: ctx.discordUserId,
          actorName: displayNameFor(ctx, ctx.discordUserId),
        });
      }

      const lines = [
        `🎨 **${dynasty.name} — team emoji sync**`,
        `**Teams** — ${teams.length} · **Server emojis** — ${emojisResult.emojis.length}${overwrite ? " · replacing existing emojis" : " · keeping existing emojis"}`,
      ];
      if (changed > 0) {
        lines.push("", `**Matched (${changed})**`);
        for (const line of [...set, ...replaced].slice(0, 25)) lines.push(`• ${line}`);
        if (changed > 25) lines.push(`…and ${changed - 25} more.`);
      }
      if (kept.length > 0) {
        lines.push(
          "",
          `**Kept, already set (${kept.length})** — ${kept.slice(0, 20).join(", ")}${kept.length > 20 ? ", …" : ""}`,
          "Pass `overwrite:true` to replace them."
        );
      }
      if (unchanged.length > 0) {
        lines.push("", `**Already matched (${unchanged.length})** — ${unchanged.slice(0, 20).join(", ")}${unchanged.length > 20 ? ", …" : ""}`);
      }
      if (unmatched.length > 0) {
        lines.push(
          "",
          `**No emoji matched (${unmatched.length})** — ${unmatched.slice(0, 20).join(", ")}${unmatched.length > 20 ? ", …" : ""}`,
          "Name a server emoji after the team or its mascot, or set one by hand with `/teams emoji`."
        );
      }
      if (failed.length > 0) {
        lines.push("", `⚠️ Could not save ${failed.length}: ${failed.slice(0, 10).join(", ")}${failed.length > 10 ? ", …" : ""}`);
      }
      if (changed === 0 && unmatched.length === 0 && kept.length > 0) {
        lines.push("", "Nothing changed. Existing emojis were kept.");
      }
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /teams history ─────────────────────────────────────────────────────

registerCommand("teams_history", async (ctx) => {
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

      const rawLimit = ctx.options.limit;
      const requested = typeof rawLimit === "number" ? Math.trunc(rawLimit) : NaN;
      const limit = Number.isFinite(requested) && requested >= 1 ? Math.min(requested, 25) : 10;

      const audit = await listDynastyAudit(dynasty.id, 200);
      if (!audit.ok) return { content: audit.error };

      const events = audit.value
        .map((row) => ({ row, label: teamHistoryLabel(row.action) }))
        .filter((entry): entry is { row: (typeof audit.value)[number]; label: string } => entry.label !== null)
        .slice(0, limit);

      const lines = [
        `📜 **${dynasty.name} — team history**`,
        `**Events** — showing ${events.length} · newest first`,
      ];
      if (events.length === 0) {
        lines.push(
          "",
          "No team changes recorded yet. Claims, releases, repairs and emoji changes appear here after they happen.",
          "See the full log with `/league audit-log`."
        );
        return { content: lines.join("\n") };
      }

      lines.push("");
      for (const { row, label } of events) {
        const at = Math.floor(Date.parse(row.created_at) / 1000);
        const when = Number.isFinite(at) ? `<t:${at}:f>` : row.created_at;
        const actor = row.actor_name ? ` · ${row.actor_name}` : "";
        lines.push(`• ${when} · **${label}**${actor}`);
        lines.push(`  ${row.summary.length > 160 ? `${row.summary.slice(0, 159)}…` : row.summary}`);
      }
      lines.push("", "Full log with details: `/league audit-log`.");
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /teams refresh ─────────────────────────────────────────────────────

registerCommand("teams_refresh", async (ctx) => {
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

      const existing = await getLeaguePanel(dynasty.league_id, "team_selection");
      if (!existing.ok) return { content: existing.error };
      const panel = existing.value;
      if (!panel) {
        return {
          content:
            "This league has no team selection panel yet. Run `/teams setup` in the channel where it should live (without team names) to create it.",
        };
      }

      const built = await buildTeamSelectionPanelContent(dynasty);
      if (!built.ok) return { content: built.error };
      const updated = await updateSavedPanel(panel, built.value);
      if (!updated.ok) {
        return { content: `Could not refresh the team panel: ${updated.error}` };
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "teams.refresh",
        summary: `Team selection panel ${updated.action} in channel ${panel.channel_id}`,
        actorDiscordId: ctx.discordUserId,
        actorName: displayNameFor(ctx, ctx.discordUserId),
      });

      return {
        content: `✅ **Team selection panel ${updated.action}** in <#${panel.channel_id}>.`,
      };
    },
  };
});

// ─── /teams repair ──────────────────────────────────────────────────────

registerCommand("teams_repair", async (ctx) => {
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

      const [teamsResult, coachesResult] = await Promise.all([
        listTeams(dynasty.id),
        listCoaches(dynasty.id),
      ]);
      if (!teamsResult.ok) return { content: teamsResult.error };
      if (!coachesResult.ok) return { content: coachesResult.error };

      const issues = findTeamClaimIssues(teamsResult.value, coachesResult.value);
      const lines = [`🛠️ **${dynasty.name} — team claim repair**`];
      if (issues.length === 0) {
        lines.push("", "✅ No inconsistent team claims found. Each team has at most one active holder, and every holder is an active coach on a registered team.");
        return { content: lines.join("\n") };
      }

      lines.push(
        `**Found** — ${issues.length} claim${issues.length === 1 ? "" : "s"} to release`,
        "",
        ...issues.slice(0, 20).map((issue) => `• ${issue.detail}`),
        ...(issues.length > 20 ? [`…and ${issues.length - 20} more.`] : [])
      );

      const apply = ctx.options.apply === true;
      if (!apply) {
        lines.push(
          "",
          `Preview only. Nothing changed. Run \`/teams repair apply:true\` to release ${issues.length === 1 ? "this claim" : `these ${issues.length} claims`}.`
        );
        return { content: lines.join("\n").slice(0, DISCORD_MAX) };
      }

      const released: string[] = [];
      const failed: string[] = [];
      for (const issue of issues) {
        const cleared = await clearCoachTeam(issue.coachId);
        if (cleared.ok) released.push(issue.coachLabel);
        else failed.push(`${issue.coachLabel} (${cleared.error})`);
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "teams.repair",
        summary: `Released ${released.length} inconsistent team claim${released.length === 1 ? "" : "s"}${failed.length > 0 ? `; ${failed.length} failed` : ""}`,
        details: { released, failed },
        actorDiscordId: ctx.discordUserId,
        actorName: displayNameFor(ctx, ctx.discordUserId),
      });

      lines.push("", `**Released** — ${released.length} claim${released.length === 1 ? "" : "s"}`);
      if (failed.length > 0) {
        lines.push(`⚠️ **Not fixed** — ${failed.slice(0, 5).join("; ")}`);
      }
      lines.push("", "Run `/teams list` to check who holds what now.");
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
