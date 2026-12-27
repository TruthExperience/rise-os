// src/lib/discord/commands/poll.ts
//
// /poll create question:… options:… — staff publish a public poll in the
// channel where the Competition panel lives. Numbered answers, each with a
// number reaction so members vote by reacting.

import { registerCommand, type CommandContext } from "./registry";
import {
  getDynasty,
  getLeaguePanel,
  logDynastyChange,
} from "@/lib/dynasty/store";
import { canManageDynasty } from "./dynasty-access";
import {
  addDynastyReaction,
  postDynastyMessage,
} from "@/lib/discord/dispute-discord";
import {
  MATCHUP_QUESTION_MAX,
  POLL_NUMBER_EMOJI,
  parsePollOptions,
  pollMessageText,
} from "@/lib/dynasty/matchup-tools";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/poll`.";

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

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

registerCommand("poll_create", async (ctx) => {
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
      if (!(await canManageDynasty(ctx, dynasty))) return { content: STAFF_ONLY };

      const question = stringOption(ctx, "question").replace(/\s+/g, " ");
      if (question.length < 2) {
        return { content: "Give the poll question, e.g. `question:Which game should we advance to?`." };
      }
      if (question.length > MATCHUP_QUESTION_MAX) {
        return {
          content: `Keep the question to ${MATCHUP_QUESTION_MAX} characters or fewer. It is ${question.length}.`,
        };
      }
      const parsed = parsePollOptions(stringOption(ctx, "options"));
      if (!parsed.ok) return { content: parsed.error };

      const panel = await getLeaguePanel(dynasty.league_id, "competition");
      if (!panel.ok) return { content: panel.error };
      if (!panel.value) {
        return {
          content:
            "No Competition panel is saved yet. Post it first with `/league panel`; the poll goes in the panel's channel.",
        };
      }
      const channelId = panel.value.channel_id;

      const content = pollMessageText({
        dynastyName: dynasty.name,
        question,
        options: parsed.options,
      });
      const posted = await postDynastyMessage(channelId, content);
      if (!posted.ok) {
        return {
          content: `Could not post the poll in <#${channelId}>: ${posted.error} Check that the bot can send messages there.`,
        };
      }

      let reacted = 0;
      for (let index = 0; index < parsed.options.length; index += 1) {
        const added = await addDynastyReaction(
          channelId,
          posted.messageId,
          POLL_NUMBER_EMOJI[index]
        );
        if (added.ok) reacted += 1;
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "poll.create",
        summary: `Posted a poll in ${channelId}: ${question} (${parsed.options.length} answers)`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        `📊 **Poll posted** — <#${channelId}>`,
        `**Question** — ${question}`,
        `**Answers** — ${parsed.options.length}`,
      ];
      parsed.options.forEach((option, index) => lines.push(`${index + 1}. ${option}`));
      if (reacted < parsed.options.length) {
        lines.push(
          "",
          `Vote reactions were added for ${reacted} of ${parsed.options.length} answers. The bot needs Add Reactions permission in that channel; voters can still type their choice.`
        );
      } else {
        lines.push("", "Members react with the number to vote.");
      }
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
