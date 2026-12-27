// src/lib/discord/commands/weekly-ops.ts
//
// /weekly-ops — official league posts for the week:
//   add     home team, away team [week] [note] [channel]  publish a matchup card
//   list    [week]                                        recent published items
//   remove  id                                            take one item and its card down
//
// Rows live in rise_os.weekly_ops (migration 20261228_01). The public card is
// posted to the announcement channel (or the channel option / current channel)
// and its message id is saved so remove can delete it.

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
} from "@/lib/dynasty/types";
import { readAnnouncementSettings } from "@/lib/discord/announce-tools";
import {
  deleteDynastyMessage,
  postDynastyMessage,
} from "@/lib/discord/dispute-discord";
import { weeklyOpsCard } from "@/lib/dynasty/team-admin-tools";
import {
  addWeeklyOpsItem,
  deleteWeeklyOpsItem,
  listWeeklyOpsItems,
  type WeeklyOpsRow,
} from "@/lib/dynasty/weekly-ops";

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
          "Manage it with `/weekly-ops list` and `/weekly-ops remove`.",
        ].join("\n"),
      };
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
        lines.push(
          `• **Week ${row.week}** · ${row.title}${where} · \`${row.id.slice(0, 8)}\``
        );
      }
      lines.push("", "Remove one with `/weekly-ops remove id:<id>` (the full id is in `/weekly-ops add`).");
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

      const listed = await listWeeklyOpsItems({ dynastyId: dynasty.id, limit: 50 });
      if (!listed.ok) return { content: listed.error };
      const matches = listed.value.filter((row) => row.id === id || row.id.startsWith(id));
      if (matches.length === 0) {
        return { content: `No weekly ops item matches \`${id}\`.` };
      }
      if (matches.length > 1) {
        return {
          content: `\`${id}\` matches ${matches.length} items. Give more of the id (shown in \`/weekly-ops add\`).`,
        };
      }
      const item: WeeklyOpsRow = matches[0];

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
