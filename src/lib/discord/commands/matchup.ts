// src/lib/discord/commands/matchup.ts
//
// Scheduling requests between coaches on the Rise Dynasty bot:
//
//   /matchup propose opponent:@user time:… [note:…]   open a request (M-001)
//   /matchup list    [limit:…]                        recent requests
//   /matchup respond request:… action:… [time:…] [note:…]  accept, decline, counter
//   /matchup cancel  request:…                        cancel an open request
//
// Rows live in rise_os.matchup_requests (src/lib/dynasty/matchups.ts).

import { registerCommand, type CommandContext } from "./registry";
import { getDynasty, listCoaches, logDynastyChange } from "@/lib/dynasty/store";
import { canManageDynasty } from "./dynasty-access";
import { announceDynastyEvent } from "@/lib/discord/dynasty-announce";
import { postDynastyMessage, sendDynastyDm } from "@/lib/discord/dispute-discord";
import { logNotification } from "@/lib/dynasty/notification-log";
import {
  createMatchupRequest,
  getMatchupRequest,
  listMatchupRequests,
  updateMatchupRequest,
  type MatchupRequestRow,
} from "@/lib/dynasty/matchups";
import {
  MATCHUP_NOTE_MAX,
  MATCHUP_STATUS_LABELS,
  MATCHUP_TIME_MAX,
  formatMatchupNumber,
  parseMatchupNumber,
} from "@/lib/dynasty/matchup-tools";

const DISCORD_MAX = 2000;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use this.";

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

function statusLabel(status: string): string {
  return MATCHUP_STATUS_LABELS[status] ?? status;
}

function requestLines(row: MatchupRequestRow): string[] {
  const number = formatMatchupNumber(row.request_number);
  const lines = [
    `**${number}** · _${statusLabel(row.status)}_ — **${row.proposer_team ?? "No team"}** (<@${row.proposer_discord_id}>) vs **${row.opponent_team ?? "No team"}** (<@${row.opponent_discord_id}>)`,
    `  Time: ${row.proposed_time}${row.counter_time ? ` · Counter: ${row.counter_time}` : ""}${row.response_note ? ` · Note: ${row.response_note}` : ""}`,
  ];
  return lines;
}

// ─── /matchup propose ───────────────────────────────────────────────────

registerCommand("matchup_propose", async (ctx) => {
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

      const coaches = await listCoaches(dynasty.id);
      if (!coaches.ok) return { content: coaches.error };
      const self = coaches.value.find((coach) => coach.discord_id === ctx.discordUserId) ?? null;
      if (!self) {
        return {
          content: "You're not an active coach in this dynasty yet. Join with `/dynasty join` first.",
        };
      }
      if (!self.team) {
        return {
          content:
            "You don't hold a team yet. Ask a commissioner to assign one with `/teams assign`.",
        };
      }

      const opponentId = typeof ctx.options.opponent === "string" ? ctx.options.opponent : "";
      if (!opponentId) return { content: "Choose an opponent, e.g. `opponent:@coach`." };
      if (opponentId === ctx.discordUserId) {
        return { content: "Choose another coach to send the request to." };
      }
      const opponent = coaches.value.find((coach) => coach.discord_id === opponentId) ?? null;
      if (!opponent) {
        return { content: `<@${opponentId}> is not an active coach in ${dynasty.name}.` };
      }

      const time = stringOption(ctx, "time");
      if (!time) {
        return { content: "Give a proposed time, e.g. `time:Friday 8 PM ET`." };
      }
      if (time.length > MATCHUP_TIME_MAX) {
        return { content: `Keep the time to ${MATCHUP_TIME_MAX} characters or fewer.` };
      }
      const note = stringOption(ctx, "note");
      if (note.length > MATCHUP_NOTE_MAX) {
        return { content: `Keep the note to ${MATCHUP_NOTE_MAX} characters or fewer.` };
      }

      const created = await createMatchupRequest({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        seasonNumber: dynasty.season_number,
        proposerDiscordId: ctx.discordUserId,
        proposerName: self.display_name?.trim() || actorName(ctx),
        proposerTeam: self.team.name,
        opponentDiscordId: opponentId,
        opponentName: opponent.display_name?.trim() || ctx.resolvedUsers[opponentId]?.username || null,
        opponentTeam: opponent.team?.name ?? null,
        proposedTime: time,
        note: note || null,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });
      if (!created.ok) return { content: created.error };
      const row = created.value;
      const number = formatMatchupNumber(row.request_number);

      const card = [
        `📅 **Game request ${number}** — ${dynasty.name}`,
        `**From** — ${row.proposer_team ?? "No team"} · <@${ctx.discordUserId}>`,
        `**To** — ${row.opponent_team ?? "No team"} · <@${opponentId}>`,
        `**Proposed time** — ${time}`,
        ...(note ? [`**Note** — ${note}`] : []),
        "",
        `Answer with \`/matchup respond request:${number} action:accept|decline|counter\`.`,
      ].join("\n");

      let cardNote = "No channel to post the request in; run the command in a channel next time.";
      if (ctx.channelId) {
        const posted = await postDynastyMessage(ctx.channelId, card);
        cardNote = posted.ok
          ? `Posted in <#${ctx.channelId}>.`
          : `Could not post the request in <#${ctx.channelId}>: ${posted.error}`;
        await logNotification({
          leagueId: dynasty.league_id,
          dynastyId: dynasty.id,
          kind: "channel",
          category: "matchups",
          target: ctx.channelId,
          status: posted.ok ? "sent" : "failed",
          error: posted.ok ? null : posted.error,
          summary: `Game request ${number} card`,
          relatedKind: "matchup",
          relatedId: number,
          createdByDiscordId: ctx.discordUserId,
        });
      }

      const dm = await sendDynastyDm(
        opponentId,
        `📅 **${dynasty.name}** — ${row.proposer_team ?? "A team"} wants to play at **${time}**. Request ${number}. Answer in the server with \`/matchup respond request:${number} action:accept|decline|counter\`.`
      );
      await logNotification({
        leagueId: dynasty.league_id,
        dynastyId: dynasty.id,
        kind: "dm",
        category: "matchups",
        target: opponentId,
        status: dm.ok ? "sent" : "failed",
        error: dm.ok ? null : dm.error,
        summary: `Game request ${number} to ${row.opponent_team ?? "opponent"}`,
        relatedKind: "matchup",
        relatedId: number,
        createdByDiscordId: ctx.discordUserId,
      });

      await announceDynastyEvent(dynasty, "matchups", card);

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "matchup.propose",
        summary: `Game request ${number}: ${row.proposer_team ?? "No team"} to ${row.opponent_team ?? "no team"} at ${time}`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return {
        content: [
          `✅ **Request ${number} sent** to <@${opponentId}>`,
          `**Matchup** — ${row.proposer_team ?? "No team"} vs ${row.opponent_team ?? "No team"}`,
          `**Proposed time** — ${time}`,
          cardNote,
          dm.ok ? "**DM** — sent to the opponent." : `**DM** — not sent (${dm.error})`,
          "",
          `Cancel it with \`/matchup cancel request:${number}\`.`,
        ]
          .join("\n")
          .slice(0, DISCORD_MAX),
      };
    },
  };
});

// ─── /matchup list ──────────────────────────────────────────────────────

registerCommand("matchup_list", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const requested = intOption(ctx, "limit");
  const limit =
    requested !== null && requested >= 1 ? Math.min(requested, MAX_LIMIT) : DEFAULT_LIMIT;
  const list = await listMatchupRequests(dynasty.id, limit);
  if (!list.ok) return say(list.error);
  if (list.value.length === 0) {
    return say(
      `No game-time requests yet for ${dynasty.name}. Start one with \`/matchup propose opponent:@coach time:…\`.`
    );
  }

  const rank: Record<string, number> = {
    open: 0,
    countered: 0,
    accepted: 1,
    declined: 2,
    cancelled: 3,
  };
  const rows = [...list.value].sort(
    (a, b) =>
      (rank[a.status] ?? 9) - (rank[b.status] ?? 9) ||
      b.created_at.localeCompare(a.created_at)
  );

  const lines = [
    `📅 **${dynasty.name} — game-time requests**`,
    `**Showing** — ${rows.length} request${rows.length === 1 ? "" : "s"} · open first`,
    "",
  ];
  for (const row of rows) lines.push(...requestLines(row), "");
  lines.pop();
  lines.push(
    "",
    "Answer with `/matchup respond request:M-001 action:accept` (or `decline`, `counter`). Cancel your own with `/matchup cancel request:M-001`."
  );
  return say(lines.join("\n"));
});

// ─── /matchup cancel ────────────────────────────────────────────────────

registerCommand("matchup_cancel", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const requestNumber = parseMatchupNumber(stringOption(ctx, "request"));
  if (requestNumber === null) {
    return say("Give a request number, e.g. `request:M-001`.");
  }
  const existing = await getMatchupRequest(dynasty.id, requestNumber);
  if (!existing.ok) return say(existing.error);
  const row = existing.value;
  if (!row) {
    return say(`No request ${formatMatchupNumber(requestNumber)} in ${dynasty.name}. Check \`/matchup list\`.`);
  }
  if (row.status !== "open" && row.status !== "countered") {
    return say(
      `Request ${formatMatchupNumber(requestNumber)} is already ${statusLabel(row.status).toLowerCase()}.`
    );
  }
  const staff = await canManageDynasty(ctx, dynasty);
  if (row.proposer_discord_id !== ctx.discordUserId && !staff) {
    return say(
      `Only <@${row.proposer_discord_id}> (the coach who sent it) or staff can cancel request ${formatMatchupNumber(requestNumber)}.`
    );
  }

  const updated = await updateMatchupRequest({
    id: row.id,
    status: "cancelled",
    respondedByDiscordId: ctx.discordUserId,
    respondedByName: actorName(ctx),
  });
  if (!updated.ok) return say(updated.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "matchup.cancel",
    summary: `Cancelled game request ${formatMatchupNumber(requestNumber)}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    `🚫 **Request ${formatMatchupNumber(requestNumber)} cancelled** — ${row.proposer_team ?? "No team"} vs ${row.opponent_team ?? "No team"}.`
  );
});

// ─── /matchup respond ───────────────────────────────────────────────────

registerCommand("matchup_respond", async (ctx) => {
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

      const requestNumber = parseMatchupNumber(stringOption(ctx, "request"));
      if (requestNumber === null) {
        return { content: "Give a request number, e.g. `request:M-001`." };
      }
      const number = formatMatchupNumber(requestNumber);
      const existing = await getMatchupRequest(dynasty.id, requestNumber);
      if (!existing.ok) return { content: existing.error };
      const row = existing.value;
      if (!row) {
        return {
          content: `No request ${number} in ${dynasty.name}. Check \`/matchup list\`.`,
        };
      }
      if (row.status !== "open" && row.status !== "countered") {
        return {
          content: `Request ${number} is already ${statusLabel(row.status).toLowerCase()}.`,
        };
      }

      const staff = await canManageDynasty(ctx, dynasty);
      const isOpponent = row.opponent_discord_id === ctx.discordUserId;
      if (!isOpponent && !staff) {
        return {
          content: `Only <@${row.opponent_discord_id}> (the coach it was sent to) or staff can answer request ${number}.`,
        };
      }

      const action = stringOption(ctx, "action").toLowerCase();
      if (action !== "accept" && action !== "decline" && action !== "counter") {
        return { content: "Choose `accept`, `decline` or `counter`." };
      }
      const note = stringOption(ctx, "note");
      if (note.length > MATCHUP_NOTE_MAX) {
        return { content: `Keep the note to ${MATCHUP_NOTE_MAX} characters or fewer.` };
      }

      let counterTime: string | null = null;
      if (action === "counter") {
        counterTime = stringOption(ctx, "time");
        if (!counterTime) {
          return { content: "Add the new time with `time:…` when you counter." };
        }
        if (counterTime.length > MATCHUP_TIME_MAX) {
          return { content: `Keep the time to ${MATCHUP_TIME_MAX} characters or fewer.` };
        }
      }

      const nextStatus =
        action === "accept" ? "accepted" : action === "decline" ? "declined" : "countered";
      const updated = await updateMatchupRequest({
        id: row.id,
        status: nextStatus,
        counterTime,
        responseNote: note || null,
        respondedByDiscordId: ctx.discordUserId,
        respondedByName: actorName(ctx),
      });
      if (!updated.ok) return { content: updated.error };

      const head =
        action === "accept"
          ? `✅ **Request ${number} accepted**`
          : action === "decline"
            ? `❌ **Request ${number} declined**`
            : `🔄 **Request ${number} countered** — new time **${counterTime}**`;
      const card = [
        `${head} — ${dynasty.name}`,
        `**Matchup** — ${row.proposer_team ?? "No team"} (<@${row.proposer_discord_id}>) vs ${row.opponent_team ?? "No team"} (<@${row.opponent_discord_id}>)`,
        ...(action === "counter"
          ? [`**Was** — ${row.proposed_time}`]
          : [`**Time** — ${row.proposed_time}`]),
        ...(note ? [`**Note** — ${note}`] : []),
      ].join("\n");

      let cardNote = "No channel to post the answer in.";
      if (ctx.channelId) {
        const posted = await postDynastyMessage(ctx.channelId, card);
        cardNote = posted.ok
          ? `Posted in <#${ctx.channelId}>.`
          : `Could not post the answer in <#${ctx.channelId}>: ${posted.error}`;
        await logNotification({
          leagueId: dynasty.league_id,
          dynastyId: dynasty.id,
          kind: "channel",
          category: "matchups",
          target: ctx.channelId,
          status: posted.ok ? "sent" : "failed",
          error: posted.ok ? null : posted.error,
          summary: `Game request ${number} answer (${statusLabel(nextStatus).toLowerCase()})`,
          relatedKind: "matchup",
          relatedId: number,
          createdByDiscordId: ctx.discordUserId,
        });
      }

      const otherId = isOpponent ? row.proposer_discord_id : row.opponent_discord_id;
      const dm = await sendDynastyDm(otherId, card);
      await logNotification({
        leagueId: dynasty.league_id,
        dynastyId: dynasty.id,
        kind: "dm",
        category: "matchups",
        target: otherId,
        status: dm.ok ? "sent" : "failed",
        error: dm.ok ? null : dm.error,
        summary: `Game request ${number} ${statusLabel(nextStatus).toLowerCase()} DM`,
        relatedKind: "matchup",
        relatedId: number,
        createdByDiscordId: ctx.discordUserId,
      });
      await announceDynastyEvent(dynasty, "matchups", card);

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "matchup.respond",
        summary: `Game request ${number} ${statusLabel(nextStatus).toLowerCase()}${counterTime ? ` with new time ${counterTime}` : ""}`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        head,
        cardNote,
        dm.ok ? `**DM** — sent to <@${otherId}>.` : `**DM** — not sent (${dm.error})`,
      ];
      if (action === "counter") {
        lines.push("", "The other coach can accept, decline or counter the new time.");
      }
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
