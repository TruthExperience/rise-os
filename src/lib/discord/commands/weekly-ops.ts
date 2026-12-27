// src/lib/discord/commands/weekly-ops.ts
//
// /weekly-ops — official league posts for the week:
//   add          home, away [week] [note] [channel]   publish a matchup card
//   edit         id [home] [away] [week] [note]       edit a published card
//   feature      [id] or home + away [week] [channel] set the Game of the Week
//   list         [week]                               recent published items
//   remove       id                                   take one item and its card down
//   team-season  team                                 every scheduled game for one team
//
// Rows live in rise_os.weekly_ops (migrations 20261228_01 and 20261228_02).
// The public card is posted to the announcement channel (or the channel option
// / current channel), and its message id is saved so edit, feature and remove
// can find it again.

import { registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import {
  getCoach,
  getDynasty,
  listTeams,
  logDynastyChange,
  resolveTeam,
} from "@/lib/dynasty/store";
import {
  dynastyStateLabel,
  isDynastyManager,
  type Dynasty,
  type DynastyTeam,
} from "@/lib/dynasty/types";
import { readAnnouncementSettings } from "@/lib/discord/announce-tools";
import {
  deleteDynastyMessage,
  editDynastyMessage,
  postDynastyMessage,
} from "@/lib/discord/dispute-discord";
import { teamScheduleText, weeklyOpsCard } from "@/lib/dynasty/team-admin-tools";
import {
  addWeeklyOpsItem,
  clearWeekFeatured,
  deleteWeeklyOpsItem,
  listWeeklyOpsItems,
  updateWeeklyOpsItem,
  type WeeklyOpsRow,
} from "@/lib/dynasty/weekly-ops";
import {
  indexFranchises,
  isResolved,
  labelForWeek,
  listFranchises,
  listWeekLabels,
  readTeamSchedule,
  scoreLine,
  winnerOf,
} from "@/lib/dynasty/schedule";

const ADMINISTRATOR = BigInt(1) << BigInt(3);
const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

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

function stringOption(ctx: CommandContext, name: string): string {
  const raw = ctx.options[name];
  return typeof raw === "string" ? raw.trim() : "";
}

function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isFinite(value) ? Math.trunc(value) : null;
}

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

async function managerError(ctx: CommandContext, dynasty: Dynasty): Promise<string | null> {
  if (isGuildAdmin(ctx.memberPermissions)) return null;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (!coachResult.ok) return coachResult.error;
  const coach = coachResult.value;
  if (coach && coach.status === "active" && isDynastyManager(coach.role)) return null;

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  if (hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"])) return null;

  return "Only a dynasty commissioner or admin (or a server admin) can publish weekly ops.";
}

/** Team name (lowercase) -> emoji, for rebuilding cards from saved rows. */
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
  item: { week: number; team_one: string | null; team_two: string | null; note: string | null; featured: boolean },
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

/** Finds one item by full id or prefix; returns an error string when ambiguous. */
async function findItem(
  dynasty: Dynasty,
  id: string
): Promise<{ ok: true; item: WeeklyOpsRow } | { ok: false; error: string }> {
  const listed = await listWeeklyOpsItems({ dynastyId: dynasty.id, limit: 50 });
  if (!listed.ok) return listed;
  const matches = listed.value.filter((row) => row.id === id || row.id.startsWith(id));
  if (matches.length === 0) return { ok: false, error: `No weekly ops item matches \`${id}\`.` };
  if (matches.length > 1) {
    return {
      ok: false,
      error: `\`${id}\` matches ${matches.length} items. Give more of the id (shown in \`/weekly-ops add\`).`,
    };
  }
  return { ok: true, item: matches[0] };
}

/**
 * Edits a saved card message in place, or posts a new one in `channelId` when
 * the old message is gone (404) or was never saved. Returns the message info.
 */
async function writeCard(input: {
  channelId: string | null;
  messageId: string | null;
  content: string;
}): Promise<
  | { ok: true; channelId: string; messageId: string; action: "edited" | "posted" }
  | { ok: false; error: string }
> {
  if (input.channelId && input.messageId) {
    const edited = await editDynastyMessage(input.channelId, input.messageId, input.content);
    if (edited.ok) {
      return { ok: true, channelId: input.channelId, messageId: input.messageId, action: "edited" };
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
  return { ok: true, channelId: input.channelId, messageId: posted.messageId, action: "posted" };
}

// ─── /weekly-ops add ────────────────────────────────────────────────────

registerCommand("weekly-ops_add", async (ctx) => {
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

      const homeQuery = stringOption(ctx, "home");
      const awayQuery = stringOption(ctx, "away");
      if (!homeQuery || !awayQuery) {
        return { content: "Give both teams: `home` and `away` (name or abbreviation)." };
      }

      const [homeResult, awayResult] = await Promise.all([
        resolveTeam(dynasty.id, homeQuery),
        resolveTeam(dynasty.id, awayQuery),
      ]);
      if (!homeResult.ok) return { content: homeResult.error };
      if (!awayResult.ok) return { content: awayResult.error };
      if (homeResult.value.id === awayResult.value.id) {
        return { content: "Home and away are the same team. Pick two different teams." };
      }

      const weekInput = intOption(ctx, "week");
      const week = weekInput === null ? dynasty.week : weekInput;
      if (week < 0) return { content: "Give the week as 0 or higher." };

      const ann = readAnnouncementSettings(dynasty.settings);
      const channelOption = stringOption(ctx, "channel");
      const channelId = channelOption || ann.channelId || ctx.channelId;
      if (!channelId) {
        return {
          content:
            "No channel to post in. Run this in the target channel, pass `channel`, or set one with `/notifications channel`.",
        };
      }

      const note = stringOption(ctx, "note");
      const card = weeklyOpsCard({
        dynastyName: dynasty.name,
        stateLabel: dynastyStateLabel(dynasty),
        seasonNumber: dynasty.season_number,
        week,
        home: homeResult.value.name,
        away: awayResult.value.name,
        homeEmoji: homeResult.value.emoji,
        awayEmoji: awayResult.value.emoji,
        note: note || null,
      });

      const posted = await postDynastyMessage(channelId, card);
      if (!posted.ok) {
        return {
          content: `Could not post the matchup card in <#${channelId}>: ${posted.error} Check that the bot can view the channel and send messages.`,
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
        note: note || null,
        channelId,
        messageId: posted.messageId,
        createdByDiscordId: ctx.discordUserId,
      });
      if (!saved.ok) {
        return {
          content: `Posted the card in <#${channelId}>, but could not save it: ${saved.error} Remove the message by hand if needed.`,
        };
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "weekly-ops.add",
        summary: `Published official matchup: ${awayResult.value.name} @ ${homeResult.value.name} (Week ${week})`,
        details: { id: saved.value.id, week, channelId },
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return {
        content: [
          "✅ **Official matchup published**",
          `**Card** — ${awayResult.value.name} @ ${homeResult.value.name} · Week ${week} in <#${channelId}>`,
          `**Item id** — \`${saved.value.id}\``,
          "",
          "Manage it with `/weekly-ops edit`, `/weekly-ops feature`, `/weekly-ops list` and `/weekly-ops remove`.",
        ].join("\n"),
      };
    },
  };
});

// ─── /weekly-ops edit ───────────────────────────────────────────────────

registerCommand("weekly-ops_edit", async (ctx) => {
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

      const id = stringOption(ctx, "id");
      if (!id) return { content: "Give the item id. `/weekly-ops list` shows the short id." };
      const match = await findItem(dynasty, id);
      if (!match.ok) return { content: match.error };
      const item = match.item;

      const homeQuery = stringOption(ctx, "home");
      const awayQuery = stringOption(ctx, "away");
      let homeName = item.team_one ?? "Home";
      let awayName = item.team_two ?? "Away";
      if (homeQuery) {
        const resolved = await resolveTeam(dynasty.id, homeQuery);
        if (!resolved.ok) return { content: resolved.error };
        homeName = resolved.value.name;
      }
      if (awayQuery) {
        const resolved = await resolveTeam(dynasty.id, awayQuery);
        if (!resolved.ok) return { content: resolved.error };
        awayName = resolved.value.name;
      }
      if (homeName.toLowerCase() === awayName.toLowerCase()) {
        return { content: "Home and away are the same team. Pick two different teams." };
      }

      const weekInput = intOption(ctx, "week");
      const week = weekInput === null ? item.week : weekInput;
      if (week < 0) return { content: "Give the week as 0 or higher." };

      // `note:"-"` clears the note; leaving it out keeps it.
      const rawNote = ctx.options.note;
      let note = item.note;
      if (typeof rawNote === "string") {
        const trimmed = rawNote.trim();
        note = trimmed === "-" || trimmed === "" ? null : trimmed;
      }

      const emojis = await emojiByTeam(dynasty.id);
      const card = cardFor(
        dynasty,
        { week, team_one: homeName, team_two: awayName, note, featured: item.featured },
        emojis
      );
      const written = await writeCard({
        channelId: item.channel_id,
        messageId: item.message_id,
        content: card,
      });
      if (!written.ok) return { content: written.error };

      const updated = await updateWeeklyOpsItem({
        dynastyId: dynasty.id,
        id: item.id,
        title: `${awayName} @ ${homeName}`,
        body: card,
        week,
        note,
        teamOne: homeName,
        teamTwo: awayName,
        channelId: written.channelId,
        messageId: written.messageId,
      });
      if (!updated.ok) return { content: updated.error };

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "weekly-ops.edit",
        summary: `Edited official matchup: ${awayName} @ ${homeName} (Week ${week})`,
        details: { id: item.id, week, channelId: written.channelId },
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return {
        content: [
          "✅ **Weekly ops item updated**",
          `**Matchup** — ${awayName} @ ${homeName} · Week ${week}`,
          `**Card** — ${written.action === "edited" ? "edited in place" : "posted again"} in <#${written.channelId}>`,
          `**Note** — ${note ?? "none"}`,
          `**Item id** — \`${item.id}\``,
        ].join("\n"),
      };
    },
  };
});

// ─── /weekly-ops feature ────────────────────────────────────────────────

registerCommand("weekly-ops_feature", async (ctx) => {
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

      const id = stringOption(ctx, "id");
      const homeQuery = stringOption(ctx, "home");
      const awayQuery = stringOption(ctx, "away");
      const emojis = await emojiByTeam(dynasty.id);
      const ann = readAnnouncementSettings(dynasty.settings);

      let target: WeeklyOpsRow | null = null;

      if (id) {
        const match = await findItem(dynasty, id);
        if (!match.ok) return { content: match.error };
        target = match.item;
      } else {
        if (!homeQuery || !awayQuery) {
          return {
            content:
              "Pick the matchup to feature: give `id` from `/weekly-ops list`, or give `home` and `away`.",
          };
        }
        const [homeResult, awayResult] = await Promise.all([
          resolveTeam(dynasty.id, homeQuery),
          resolveTeam(dynasty.id, awayQuery),
        ]);
        if (!homeResult.ok) return { content: homeResult.error };
        if (!awayResult.ok) return { content: awayResult.error };
        if (homeResult.value.id === awayResult.value.id) {
          return { content: "Home and away are the same team. Pick two different teams." };
        }
        const weekInput = intOption(ctx, "week");
        const week = weekInput === null ? dynasty.week : weekInput;
        const listed = await listWeeklyOpsItems({ dynastyId: dynasty.id, week, limit: 50 });
        if (!listed.ok) return { content: listed.error };
        target =
          listed.value.find(
            (row) =>
              (row.team_one ?? "").toLowerCase() === homeResult.value.name.toLowerCase() &&
              (row.team_two ?? "").toLowerCase() === awayResult.value.name.toLowerCase()
          ) ?? null;

        if (!target) {
          // No published item for this pairing yet: publish it as the GOTW now.
          const channelId =
            stringOption(ctx, "channel") || ann.channelId || ctx.channelId;
          if (!channelId) {
            return {
              content:
                "No published item matches that pairing this week. Run this in the target channel, pass `channel`, or set `/notifications channel` so the card can be posted.",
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
      }

      if (!target) return { content: "Could not find that matchup item." };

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

      const card = cardFor(dynasty, { ...target, featured: true }, emojis);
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

// ─── /weekly-ops list ───────────────────────────────────────────────────

registerCommand("weekly-ops_list", async (ctx) => {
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

      const week = intOption(ctx, "week");
      const listed = await listWeeklyOpsItems({ dynastyId: dynasty.id, week, limit: 20 });
      if (!listed.ok) return { content: listed.error };
      const rows = listed.value;

      const lines = [
        `📋 **${dynasty.name} — weekly ops**${week !== null ? ` · Week ${week}` : ""}`,
        `**Items** — ${rows.length} shown, newest first`,
      ];
      if (rows.length === 0) {
        lines.push("", "Nothing published yet. Use `/weekly-ops add` to post an official matchup.");
        return { content: lines.join("\n") };
      }
      lines.push("");
      for (const row of rows) {
        const where = row.channel_id ? ` · <#${row.channel_id}>` : "";
        const star = row.featured ? "⭐ " : "";
        lines.push(
          `• ${star}**Week ${row.week}** · ${row.title}${where} · \`${row.id.slice(0, 8)}\``
        );
      }
      lines.push(
        "",
        "Edit with `/weekly-ops edit`, feature with `/weekly-ops feature`, remove with `/weekly-ops remove id:<id>`."
      );
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});

// ─── /weekly-ops remove ─────────────────────────────────────────────────

registerCommand("weekly-ops_remove", async (ctx) => {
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

      const id = stringOption(ctx, "id");
      if (!id) return { content: "Give the item id. `/weekly-ops list` shows the short id." };
      const match = await findItem(dynasty, id);
      if (!match.ok) return { content: match.error };
      const item = match.item;

      let messageNote = "no card message saved";
      if (item.channel_id && item.message_id) {
        const deleted = await deleteDynastyMessage(item.channel_id, item.message_id);
        messageNote = deleted
          ? `card deleted from <#${item.channel_id}>`
          : `card already gone or could not be deleted from <#${item.channel_id}>`;
      }

      const removed = await deleteWeeklyOpsItem({ dynastyId: dynasty.id, id: item.id });
      if (!removed.ok) return { content: removed.error };
      if (!removed.value) {
        return { content: `That item was already removed. ${messageNote}.` };
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "weekly-ops.remove",
        summary: `Removed weekly ops item: ${item.title} (Week ${item.week})`,
        details: { id: item.id },
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return {
        content: `🗑️ **Removed** — ${item.title} (Week ${item.week}). ${messageNote}.`,
      };
    },
  };
});

// ─── /weekly-ops team-season ────────────────────────────────────────────

registerCommand("weekly-ops_team-season", async (ctx) => {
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

      const teamQuery = stringOption(ctx, "team");
      if (!teamQuery) return { content: "Which team? Give its name or abbreviation." };
      const teamResult = await resolveTeam(dynasty.id, teamQuery);
      if (!teamResult.ok) return { content: teamResult.error };
      const team = teamResult.value;

      const franchises = await listFranchises(dynasty.league_id);
      if (!franchises.ok) return { content: franchises.error };
      const franchise = indexFranchises(franchises.value).get(team.name.toLowerCase());
      if (!franchise) {
        const abbrKey = team.abbreviation?.trim().toLowerCase() ?? "";
        const fallback = abbrKey
          ? indexFranchises(franchises.value).get(abbrKey) ?? null
          : null;
        if (!fallback) {
          return {
            content: [
              `🏟️ **${team.name}** — no matching Rise OS franchise yet, so no schedule can be read.`,
              "",
              "A commissioner can pull the app's franchise list in with `/teams sync`.",
            ].join("\n"),
          };
        }
      }
      const franchiseRef =
        franchise ??
        indexFranchises(franchises.value).get(team.abbreviation?.trim().toLowerCase() ?? "") ??
        null;
      if (!franchiseRef) {
        return {
          content: `🏟️ **${team.name}** — no matching Rise OS franchise yet. Run \`/teams sync\` as a commissioner.`,
        };
      }

      const [gamesResult, labelsResult] = await Promise.all([
        readTeamSchedule(dynasty.league_id, franchiseRef.id),
        listWeekLabels(),
      ]);
      if (!gamesResult.ok) return { content: gamesResult.error };
      const labels = labelsResult.ok ? labelsResult.value : [];
      const teamEmoji: string | null = team.emoji ?? null;
      const namedTeam: DynastyTeam = team;

      const entries = gamesResult.value.map((game) => {
        const home = game.homeTeamId === franchiseRef.id;
        const opponent = home ? game.awayName : game.homeName;
        let result: "W" | "L" | "T" | null = null;
        if (isResolved(game)) {
          const winner = winnerOf(game);
          if (winner === null) result = "T";
          else result = winner === (home ? "home" : "away") ? "W" : "L";
        }
        return {
          label: labelForWeek(labels, game.week),
          opponent,
          home,
          scoreLine: scoreLine(game),
          result,
        };
      });

      const text = teamScheduleText({
        dynastyName: dynasty.name,
        teamName: `${teamEmoji ? `${teamEmoji} ` : ""}${namedTeam.name}`,
        games: entries,
      });
      return { content: text };
    },
  };
});
