// src/lib/discord/commands/dynasty-batch4.ts
//
// Batch 4 of the /dynasty commands:
//   /dynasty champion      [team] [season] [runner_up] [record] [notes]
//   /dynasty coach-add     name:… [role] [team]
//   /dynasty coach-remove  name:…
//   /dynasty connection    [action] [league] [confirm]   (leagueOptional)
//   /dynasty gotw          [home] [away] [week] [channel]
//
// Definitions live in src/lib/discord/dynasty-commands.ts. Champion records go
// to rise_os.league_history (the same rows /league champion writes); typed
// coaches go to rise_os.dynasty_coaches with a "typed:<name>" placeholder id;
// connection reads and writes rise_os.leagues.discord_server_id; gotw uses
// rise_os.weekly_ops and the same card helpers as /weekly-ops feature.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { canManageDynasty, isGuildAdmin } from "./dynasty-access";
import {
  addCoach,
  assignTeam,
  findLeaguesByNameOrSlug,
  getDynasty,
  getLeagueConnection,
  listCoaches,
  listDynastyAudit,
  listLeagueHistory,
  listLeaguePanels,
  listTeams,
  logDynastyChange,
  removeCoach,
  resolveTeam,
  saveLeagueHistoryRecord,
  setLeagueDiscordServer,
  type LeagueHistoryRow,
} from "@/lib/dynasty/store";
import {
  dynastyStateLabel,
  isDynastyRole,
  roleLabel,
  type Dynasty,
  type DynastyRole,
} from "@/lib/dynasty/types";
import { sportLabel } from "@/lib/games/titles";
import { HISTORY_NOTES_MAX, cleanLeagueText } from "@/lib/dynasty/league-tools";
import {
  coachNameKey,
  normalizeCoachName,
  pickCoachByName,
  typedCoachDiscordId,
} from "@/lib/dynasty/batch4-tools";
import { readAnnouncementSettings } from "@/lib/discord/announce-tools";
import { editDynastyMessage, postDynastyMessage } from "@/lib/discord/dispute-discord";
import { weeklyOpsCard } from "@/lib/dynasty/team-admin-tools";
import {
  addWeeklyOpsItem,
  clearWeekFeatured,
  listWeeklyOpsItems,
  updateWeeklyOpsItem,
  type WeeklyOpsRow,
} from "@/lib/dynasty/weekly-ops";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use this command.";
const ADMIN_FLAGS = ["is_owner", "is_co_owner", "is_commissioner"] as const;

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function stringOption(ctx: CommandContext, name: string): string {
  const raw = ctx.options[name];
  return typeof raw === "string" ? raw.trim() : "";
}

function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isInteger(value) ? value : null;
}

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

function seconds(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000);
}

// ─── /dynasty champion ──────────────────────────────────────────────────

function championText(dynastyName: string, record: LeagueHistoryRow, all: LeagueHistoryRow[]): string {
  const lines = [
    `🏆 **${dynastyName} — Season ${record.season_number} champion**`,
    `**Champion** — ${record.team}`,
  ];
  if (record.runner_up) lines.push(`**Runner-up** — ${record.runner_up}`);
  if (record.record) lines.push(`**Record** — ${record.record}`);
  if (record.notes) lines.push(`**Notes** — ${record.notes}`);

  const others = all
    .filter((row) => row.kind === "champion" && row.id !== record.id)
    .slice(0, 5);
  if (others.length > 0) {
    lines.push("", "**Other champions**");
    for (const row of others) {
      lines.push(
        `• Season ${row.season_number} — ${row.team}${row.record ? ` (${row.record})` : ""}`
      );
    }
  }
  lines.push(
    "",
    "Staff can set or replace a champion with `/dynasty champion team:… season:…`.",
    "Publish the full history with `/league history-panel`."
  );
  return lines.join("\n");
}

registerCommand("dynasty_champion", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const rawSeason = intOption(ctx, "season");
  if (rawSeason !== null && (rawSeason < 1 || rawSeason > 100)) {
    return say("Season must be a whole number from 1 to 100.");
  }

  const rawTeam = stringOption(ctx, "team");
  if (!rawTeam) {
    const historyResult = await listLeagueHistory(dynasty.id);
    if (!historyResult.ok) return say(historyResult.error);
    const champions = historyResult.value.filter((row) => row.kind === "champion");

    if (rawSeason !== null) {
      const record = champions.find((row) => row.season_number === rawSeason);
      if (!record) {
        return say(
          `No champion is recorded for Season ${rawSeason} in **${dynasty.name}**.\nA staff member can set one with \`/dynasty champion team:… season:${rawSeason}\`.`
        );
      }
      return say(championText(dynasty.name, record, champions));
    }

    if (champions.length === 0) {
      return say(
        `No champion is recorded yet for **${dynasty.name}**.\nA staff member can set one with \`/dynasty champion team:…\`.`
      );
    }
    return say(championText(dynasty.name, champions[0], champions));
  }

  // Setting a champion needs staff.
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const team = await resolveTeam(dynasty.id, rawTeam);
  if (!team.ok) return say(team.error);

  const season = rawSeason ?? dynasty.season_number;

  let runnerUp: string | null = null;
  const rawRunnerUp = stringOption(ctx, "runner_up");
  if (rawRunnerUp) {
    const resolved = await resolveTeam(dynasty.id, rawRunnerUp);
    runnerUp = resolved.ok ? resolved.value.name : cleanLeagueText(rawRunnerUp, 60);
  }

  const record = cleanLeagueText(stringOption(ctx, "record"), 20);
  const notes = cleanLeagueText(stringOption(ctx, "notes"), HISTORY_NOTES_MAX);

  const saved = await saveLeagueHistoryRecord({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    kind: "champion",
    seasonNumber: season,
    label: "",
    team: team.value.name,
    runnerUp,
    record,
    notes,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "league.champion",
    summary: `Season ${season} champion: ${team.value.name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  const lines = [
    `🏆 **${dynasty.name} — Season ${season} champion**`,
    `**Champion** — ${team.value.name}`,
  ];
  if (runnerUp) lines.push(`**Runner-up** — ${runnerUp}`);
  if (record) lines.push(`**Record** — ${record}`);
  if (notes) lines.push(`**Notes** — ${notes}`);
  lines.push("", "Publish the full history in the channel with `/league history-panel`.");
  return say(lines.join("\n"));
});

// ─── /dynasty coach-add ─────────────────────────────────────────────────

registerCommand("dynasty_coach-add", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const name = normalizeCoachName(ctx.options.name);
  if (name.length < 2 || name.length > 60) {
    return say("Coach name must be 2–60 characters.");
  }

  const rawRole = stringOption(ctx, "role");
  if (rawRole && !isDynastyRole(rawRole)) {
    return say("Pick commissioner, admin or coach.");
  }
  const role: DynastyRole = rawRole ? (rawRole as DynastyRole) : "coach";

  const coachesResult = await listCoaches(dynasty.id);
  if (!coachesResult.ok) return say(coachesResult.error);
  const duplicate = coachesResult.value.find(
    (coach) => coachNameKey(coach.display_name ?? "") === coachNameKey(name)
  );
  if (duplicate) {
    return say(
      `An active coach named **${name}** already exists.\nRemove them first with \`/dynasty coach-remove name:${name}\` to add a different person with that name.`
    );
  }

  const rawTeam = stringOption(ctx, "team");
  let team = null;
  if (rawTeam) {
    const resolved = await resolveTeam(dynasty.id, rawTeam);
    if (!resolved.ok) return say(resolved.error);
    team = resolved.value;
  }

  const discordId = typedCoachDiscordId(name);
  const added = await addCoach({
    dynastyId: dynasty.id,
    discordId,
    displayName: name,
    role,
  });
  if (!added.ok) return say(added.error);

  const lines = [
    `Added **${name}** as ${roleLabel(role)} in **${dynasty.name}** (typed coach, no Discord account yet).`,
  ];

  if (team) {
    const assigned = await assignTeam(dynasty.id, discordId, team);
    if (!assigned.ok) {
      lines.push(
        `Couldn't give them **${team.name}**: ${assigned.error} Use \`/teams assign\` to try again.`
      );
    } else {
      lines.push(
        `**Team** — ${team.name}${assigned.value.released ? ` (taken over from ${assigned.value.released})` : ""}`
      );
    }
  }

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "coach.add",
    summary: `Added ${name} as ${roleLabel(role)} (typed coach)`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  lines.push(
    "",
    "When this person joins Discord, remove this row with `/dynasty coach-remove name:…` and have them run `/dynasty join`."
  );
  return say(lines.join("\n"));
});

// ─── /dynasty coach-remove ──────────────────────────────────────────────

registerCommand("dynasty_coach-remove", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const query = normalizeCoachName(ctx.options.name);
  if (!query) {
    return say("Give the coach name, as shown in `/dynasty members`.");
  }

  const coachesResult = await listCoaches(dynasty.id);
  if (!coachesResult.ok) return say(coachesResult.error);

  const picked = pickCoachByName(coachesResult.value, query);
  if (!picked.coach) {
    if (picked.matches.length > 1) {
      return say(
        `More than one active coach is named **${query}**. Remove one by Discord user with \`/dynasty remove coach:@user\`.`
      );
    }
    if (picked.partial.length > 1) {
      const names = picked.partial
        .slice(0, 10)
        .map((coach) => coach.display_name?.trim() || "Unnamed coach")
        .join(", ");
      return say(
        `More than one coach matches **${query}**: ${names}. Give the full name.`
      );
    }
    return say(
      `No active coach is named **${query}** in **${dynasty.name}**. \`/dynasty members\` shows every coach name.`
    );
  }

  const coach = picked.coach;
  const removed = await removeCoach(dynasty.id, coach.discord_id);
  if (!removed.ok) return say(removed.error);

  const name = coach.display_name?.trim() || `<@${coach.discord_id}>`;
  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "coach.remove",
    summary: `Removed ${name}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  const lines = [`Removed **${name}** from **${dynasty.name}**.`];
  if (coach.team?.name) lines.push(`**Team freed** — ${coach.team.name}`);
  lines.push("Their coach record stays in history.");
  return say(lines.join("\n"));
});

// ─── /dynasty connection ────────────────────────────────────────────────

async function mayManageConnection(ctx: CommandContext, leagueId: string): Promise<boolean> {
  if (isGuildAdmin(ctx.memberPermissions)) return true;
  const membership = await getLeagueMembership(ctx.discordUserId, leagueId);
  if (hasAnyFlag(membership, [...ADMIN_FLAGS])) return true;
  const found = await getDynasty(leagueId);
  if (found.ok && found.value) return canManageDynasty(ctx, found.value);
  return false;
}

async function connectionText(ctx: CommandContext): Promise<string> {
  const lines = ["🔗 **Discord connection**", `**Server** — ${ctx.guildId ?? "unknown"}`];

  if (!ctx.leagueId) {
    lines.push(
      `**League** — not linked to a Rise OS league`,
      "",
      "A server admin, or an owner/co-owner/commissioner of a league, can link this server:",
      "`/dynasty connection action:link league:<league name or slug>`"
    );
    return lines.join("\n");
  }

  const leagueResult = await getLeagueConnection(ctx.leagueId);
  if (!leagueResult.ok) return leagueResult.error;
  const league = leagueResult.value;
  if (!league) {
    lines.push("**League** — the linked league row was not found.");
    return lines.join("\n");
  }

  lines.push(
    `**League** — ${league.name} (\`${league.slug}\`)`,
    `**Sport** — ${league.sport ? sportLabel(league.sport) : "not set"}`
  );

  const dynastyResult = await getDynasty(league.id);
  const dynasty = dynastyResult.ok ? dynastyResult.value : null;

  if (dynasty) {
    lines.push(
      `**Dynasty** — ${dynasty.name} · ${dynastyStateLabel(dynasty)}`,
      `**Rise OS page** — /league/${league.id}`
    );
  } else {
    lines.push("**Dynasty** — none yet (`/dynasty create`)");
  }

  const [panelsResult, auditResult] = await Promise.all([
    listLeaguePanels(league.id),
    dynasty ? listDynastyAudit(dynasty.id, 1) : Promise.resolve({ ok: true as const, value: [] }),
  ]);

  if (panelsResult.ok) {
    const panels = panelsResult.value;
    if (panels.length === 0) {
      lines.push("**Panels** — none saved yet (`/league panel`)");
    } else {
      lines.push(`**Panels** — ${panels.length} saved`);
      for (const panel of panels.slice(0, 8)) {
        lines.push(`• \`${panel.panel_kind}\` — <#${panel.channel_id}>`);
      }
      if (panels.length > 8) lines.push(`…and ${panels.length - 8} more.`);
    }
  }

  if (auditResult.ok && auditResult.value[0]) {
    const last = auditResult.value[0];
    const when = last.created_at ? `<t:${seconds(last.created_at)}:R>` : "";
    const who = last.actor_name ? ` · ${last.actor_name}` : "";
    lines.push(
      `**Last change** — ${when} · ${last.summary}${who}`
    );
  } else {
    lines.push("**Last change** — none recorded yet");
  }

  lines.push(
    "",
    "Staff can unlink this server with `/dynasty connection action:unlink confirm:true`."
  );
  return lines.join("\n");
}

registerCommand(
  "dynasty_connection",
  async (ctx) => {
    const actionRaw = stringOption(ctx, "action");
    const action = actionRaw || "show";

    if (action === "show") {
      const text = await connectionText(ctx);
      return say(text);
    }

    if (!ctx.guildId) {
      return say("Run this inside the league's Discord server.");
    }

    if (action === "link") {
      const query = stringOption(ctx, "league");
      if (!query) {
        return say("Give the league to link: `/dynasty connection action:link league:<league name or slug>`.");
      }
      const leaguesResult = await findLeaguesByNameOrSlug(query);
      if (!leaguesResult.ok) return say(leaguesResult.error);
      const matches = leaguesResult.value;
      if (matches.length === 0) {
        return say(
          `No Rise OS league matches **${query}**. Check the league name or slug in the app and try again.`
        );
      }
      if (matches.length > 1) {
        const names = matches
          .slice(0, 10)
          .map((league) => `**${league.name}** (\`${league.slug}\`)`)
          .join(", ");
        return say(`More than one league matches **${query}**: ${names}. Give the exact name or slug.`);
      }

      const target = matches[0];
      if (ctx.leagueId === target.id) {
        return say(`This server is already linked to **${target.name}**.`);
      }
      if (ctx.leagueId) {
        const currentResult = await getLeagueConnection(ctx.leagueId);
        const currentName =
          currentResult.ok && currentResult.value ? currentResult.value.name : "another league";
        return say(
          `This server is already linked to **${currentName}**. Unlink it first with \`/dynasty connection action:unlink confirm:true\`.`
        );
      }
      if (!(await mayManageConnection(ctx, target.id))) {
        return say(
          "Only a server admin, or an owner/co-owner/commissioner of that league, can link this server."
        );
      }

      const saved = await setLeagueDiscordServer(target.id, ctx.guildId);
      if (!saved.ok) return say(saved.error);

      const dynastyResult = await getDynasty(target.id);
      if (dynastyResult.ok && dynastyResult.value) {
        await logDynastyChange({
          dynastyId: dynastyResult.value.id,
          leagueId: target.id,
          action: "connection.link",
          summary: `Linked Discord server ${ctx.guildId} to ${target.name}`,
          actorDiscordId: ctx.discordUserId,
          actorName: actorName(ctx),
        });
      }

      return say(
        [
          `🔗 **Server linked** — this server is now linked to **${target.name}** (\`${target.slug}\`).`,
          "",
          "League commands work here now. Run `/dynasty info` or `/dynasty connection` to check.",
        ].join("\n")
      );
    }

    if (action === "unlink") {
      if (!ctx.leagueId) {
        return say("This server is not linked to a league.");
      }
      const leagueResult = await getLeagueConnection(ctx.leagueId);
      if (!leagueResult.ok) return say(leagueResult.error);
      const league = leagueResult.value;
      if (!league) return say("The linked league row was not found.");

      if (ctx.options.confirm !== true) {
        return say(
          `Nothing was changed. Unlinking stops every league command in this server. Add \`confirm:true\` to unlink from **${league.name}**.`
        );
      }
      if (!(await mayManageConnection(ctx, league.id))) {
        return say(
          "Only a server admin, or an owner/co-owner/commissioner of this league, can unlink this server."
        );
      }

      const cleared = await setLeagueDiscordServer(league.id, null);
      if (!cleared.ok) return say(cleared.error);

      const dynastyResult = await getDynasty(league.id);
      if (dynastyResult.ok && dynastyResult.value) {
        await logDynastyChange({
          dynastyId: dynastyResult.value.id,
          leagueId: league.id,
          action: "connection.unlink",
          summary: `Unlinked Discord server ${ctx.guildId} from ${league.name}`,
          actorDiscordId: ctx.discordUserId,
          actorName: actorName(ctx),
        });
      }

      return say(
        [
          `🔓 **Server unlinked** — this server is no longer linked to **${league.name}**.`,
          "League commands will not work here until a server admin links it again:",
          "`/dynasty connection action:link league:<league name or slug>`",
        ].join("\n")
      );
    }

    return say("Pick show, link or unlink.");
  },
  { leagueOptional: true }
);

// ─── /dynasty gotw ──────────────────────────────────────────────────────

async function emojiByTeam(dynastyId: string): Promise<Map<string, string>> {
  const teams = await listTeams(dynastyId);
  const map = new Map<string, string>();
  if (teams.ok) {
    for (const team of teams.value) {
      if (team.emoji) map.set(team.name.toLowerCase(), team.emoji);
    }
  }
  return map;
}

function cardFor(
  dynasty: Dynasty,
  item: {
    week: number;
    team_one: string | null;
    team_two: string | null;
    note: string | null;
    featured: boolean;
  },
  emojis: Map<string, string>
): string {
  const home = item.team_one ?? "Home";
  const away = item.team_two ?? "Away";
  return weeklyOpsCard({
    dynastyName: dynasty.name,
    stateLabel: dynastyStateLabel(dynasty),
    seasonNumber: dynasty.season_number,
    week: item.week,
    home,
    away,
    homeEmoji: emojis.get(home.toLowerCase()) ?? null,
    awayEmoji: emojis.get(away.toLowerCase()) ?? null,
    note: item.note,
    featured: item.featured,
  });
}

async function writeCard(input: {
  channelId: string | null;
  messageId: string | null;
  content: string;
}): Promise<
  | { ok: true; channelId: string; messageId: string }
  | { ok: false; error: string }
> {
  if (input.channelId && input.messageId) {
    const edited = await editDynastyMessage(input.channelId, input.messageId, input.content);
    if (edited.ok) {
      return { ok: true, channelId: input.channelId, messageId: input.messageId };
    }
  }
  if (!input.channelId) {
    return { ok: false, error: "No channel is saved for this card." };
  }
  const posted = await postDynastyMessage(input.channelId, input.content);
  if (!posted.ok) {
    return {
      ok: false,
      error: `Could not post the card in <#${input.channelId}>: ${posted.error} Check that the bot can view the channel and send messages.`,
    };
  }
  return { ok: true, channelId: input.channelId, messageId: posted.messageId };
}

registerCommand("dynasty_gotw", async (ctx) => {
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

      const homeQuery = stringOption(ctx, "home");
      const awayQuery = stringOption(ctx, "away");
      const weekInput = intOption(ctx, "week");
      const week = weekInput === null ? dynasty.week : weekInput;
      if (week < 0) return { content: "Week must be 0 or more." };

      // Show mode: no teams given.
      if (!homeQuery && !awayQuery) {
        const listed = await listWeeklyOpsItems({
          dynastyId: dynasty.id,
          week,
          limit: 50,
        });
        if (!listed.ok) return { content: listed.error };
        const featured = listed.value.filter(
          (row) => row.featured && row.season_number === dynasty.season_number
        );

        const lines = [`⭐ **${dynasty.name} — Game of the Week · Week ${week}**`];
        if (featured.length === 0) {
          lines.push(
            "",
            `No Game of the Week is set for Week ${week}.`,
            "Staff can pick one with `/dynasty gotw home:… away:…`."
          );
          return { content: lines.join("\n") };
        }
        for (const item of featured.slice(0, 5)) {
          const where = item.channel_id ? ` · <#${item.channel_id}>` : "";
          const note = item.note ? ` — ${item.note}` : "";
          lines.push(`**${item.title}**${where}${note}`);
        }
        lines.push("", "Staff can change it with `/dynasty gotw home:… away:…`.");
        return { content: lines.join("\n") };
      }

      if (!homeQuery || !awayQuery) {
        return { content: "Give both `home` and `away` teams to pick the Game of the Week." };
      }
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const [homeResult, awayResult] = await Promise.all([
        resolveTeam(dynasty.id, homeQuery),
        resolveTeam(dynasty.id, awayQuery),
      ]);
      if (!homeResult.ok) return { content: homeResult.error };
      if (!awayResult.ok) return { content: awayResult.error };
      if (homeResult.value.id === awayResult.value.id) {
        return { content: "Home and away are the same team. Pick two different teams." };
      }

      const listed = await listWeeklyOpsItems({
        dynastyId: dynasty.id,
        week,
        limit: 50,
      });
      if (!listed.ok) return { content: listed.error };
      let target: WeeklyOpsRow | null =
        listed.value.find(
          (row) =>
            row.season_number === dynasty.season_number &&
            (row.team_one ?? "").toLowerCase() === homeResult.value.name.toLowerCase() &&
            (row.team_two ?? "").toLowerCase() === awayResult.value.name.toLowerCase()
        ) ?? null;

      if (!target) {
        // No published item for this pairing yet: publish it as the GOTW now.
        const channelId =
          stringOption(ctx, "channel") ||
          readAnnouncementSettings(dynasty.settings).channelId ||
          ctx.channelId;
        if (!channelId) {
          return {
            content:
              "No channel to post the card in. Run this in the target channel, pass `channel`, or set `/notifications channel`.",
          };
        }
        const card = weeklyOpsCard({
          dynastyName: dynasty.name,
          stateLabel: dynastyStateLabel(dynasty),
          seasonNumber: dynasty.season_number,
          week,
          home: homeResult.value.name,
          away: awayResult.value.name,
          homeEmoji: homeResult.value.emoji,
          awayEmoji: awayResult.value.emoji,
          note: null,
          featured: true,
        });
        const posted = await postDynastyMessage(channelId, card);
        if (!posted.ok) {
          return {
            content: `Could not post the Game of the Week card in <#${channelId}>: ${posted.error}`,
          };
        }
        const saved = await addWeeklyOpsItem({
          leagueId: dynasty.league_id,
          dynastyId: dynasty.id,
          seasonNumber: dynasty.season_number,
          week,
          kind: "matchup",
          title: `${awayResult.value.name} @ ${homeResult.value.name}`,
          body: card,
          teamOne: homeResult.value.name,
          teamTwo: awayResult.value.name,
          note: null,
          featured: true,
          channelId,
          messageId: posted.messageId,
          createdByDiscordId: ctx.discordUserId,
        });
        if (!saved.ok) return { content: saved.error };
        target = saved.value;
      }

      if (target.featured) {
        return {
          content: [
            `⭐ **Already the Game of the Week** — ${target.title} (Week ${target.week}).`,
            `**Item id** — \`${target.id}\``,
          ].join("\n"),
        };
      }

      // Only one Game of the Week per week: unfeature the others first.
      const cleared = await clearWeekFeatured({
        dynastyId: dynasty.id,
        seasonNumber: target.season_number,
        week: target.week,
        exceptId: target.id,
      });
      if (!cleared.ok) return { content: cleared.error };
      if (cleared.value.length > 0) {
        const emojis = await emojiByTeam(dynasty.id);
        for (const old of cleared.value) {
          const card = cardFor(dynasty, { ...old, featured: false }, emojis);
          const written = await writeCard({
            channelId: old.channel_id,
            messageId: old.message_id,
            content: card,
          });
          if (!written.ok) return { content: written.error };
          await updateWeeklyOpsItem({
            dynastyId: dynasty.id,
            id: old.id,
            body: card,
            channelId: written.channelId,
            messageId: written.messageId,
          });
        }
      }

      const targetEmojis = await emojiByTeam(dynasty.id);
      const card = cardFor(dynasty, { ...target, featured: true }, targetEmojis);
      const written = await writeCard({
        channelId: target.channel_id,
        messageId: target.message_id,
        content: card,
      });
      if (!written.ok) return { content: written.error };

      const updated = await updateWeeklyOpsItem({
        dynastyId: dynasty.id,
        id: target.id,
        body: card,
        featured: true,
        channelId: written.channelId,
        messageId: written.messageId,
      });
      if (!updated.ok) return { content: updated.error };

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "weekly-ops.feature",
        summary: `Set Game of the Week: ${target.title} (Week ${target.week})`,
        details: { id: target.id, week: target.week, unfeatured: cleared.value.length },
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        "⭐ **Game of the Week set**",
        `**Matchup** — ${target.title} · Week ${target.week} in <#${written.channelId}>`,
        `**Item id** — \`${target.id}\``,
      ];
      if (cleared.value.length > 0) {
        lines.push(
          `**Replaced** — removed the featured banner from ${cleared.value.length} earlier card${cleared.value.length === 1 ? "" : "s"} for this week.`
        );
      }
      return { content: lines.join("\n") };
    },
  };
});
