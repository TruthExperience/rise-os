// src/lib/discord/commands/community.ts
//
// /community — community requests for this dynasty:
//   setup   [channel]              staff: set the channel for community requests
//   queue   [status] [limit]       staff: view requests awaiting review
//   review  request action [note]  staff: approve, decline or reopen one request
//
// Rows live in rise_os.community_items (migration 20261228_03). The requests
// channel is saved on the dynasty (`settings.community.channel_id`).
// Definitions live in src/lib/discord/dynasty-commands.ts.

import { registerCommand, type CommandContext } from "./registry";
import { applyDynastyState, getDynasty, logDynastyChange } from "@/lib/dynasty/store";
import { dynastyStateOf } from "@/lib/dynasty/types";
import { canManageDynasty } from "./dynasty-access";
import { listCommunityItems, reviewCommunityItem } from "@/lib/dynasty/community-store";
import {
  COMMUNITY_NOTE_MAX,
  communitySettingsWithChannel,
  communityStatusLabel,
  isCommunityChannelId,
  normalizeCommunityQueueStatus,
  readCommunityChannel,
  validateCommunityDecision,
  type CommunityStatus,
} from "@/lib/dynasty/community-tools";

const DISCORD_MAX = 2000;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/community`.";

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

// ─── /community setup ───────────────────────────────────────────────────

registerCommand("community_setup", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const raw = ctx.options.channel;
  const channelId =
    typeof raw === "string" && raw.trim() ? raw.trim() : ctx.channelId ?? "";
  if (!isCommunityChannelId(channelId)) {
    return say(
      "Choose a text channel with the `channel` option, or run this command in the channel that should get community requests."
    );
  }

  const settings = communitySettingsWithChannel(dynasty.settings, channelId);
  const applied = await applyDynastyState({
    dynastyId: dynasty.id,
    expected: dynastyStateOf(dynasty),
    next: dynastyStateOf(dynasty),
    settings,
  });
  if (!applied.ok) return say(applied.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "community.setup",
    summary: `Set the community requests channel to ${channelId}`,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  return say(
    [
      `🗣️ **Community channel set** — <#${channelId}>`,
      `**Dynasty** — ${dynasty.name}`,
      "",
      "View open requests with `/community queue`.",
      "Approve or decline one with `/community review`.",
      "The bot needs Send Messages permission in that channel.",
    ].join("\n")
  );
});

// ─── /community queue ───────────────────────────────────────────────────

registerCommand("community_queue", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const filter = normalizeCommunityQueueStatus(ctx.options.status);
  const requested = intOption(ctx, "limit");
  const limit =
    requested === null || requested < 1 ? DEFAULT_LIMIT : Math.min(requested, MAX_LIMIT);

  const itemsResult = await listCommunityItems({
    dynastyId: dynasty.id,
    status: filter === "all" ? null : filter,
    limit,
  });
  if (!itemsResult.ok) return say(itemsResult.error);
  const items = itemsResult.value;

  const channel = readCommunityChannel(dynasty.settings);
  const filterLabel = filter === "all" ? "all statuses" : communityStatusLabel(filter).toLowerCase();
  const lines = [
    `🗣️ **${dynasty.name} — community queue**`,
    `**Filter** — ${filterLabel}${channel ? ` · channel <#${channel}>` : " · no channel set"}`,
  ];

  if (items.length === 0) {
    lines.push(
      "",
      `No requests with status ${filterLabel}.`,
      "Check `/community setup` to confirm the channel for community requests."
    );
    return say(lines.join("\n"));
  }

  lines.push("");
  for (const item of items) {
    const who = item.submitted_by_discord_id
      ? ` · by <@${item.submitted_by_discord_id}>`
      : item.submitted_by_name
        ? ` · by ${item.submitted_by_name}`
        : "";
    const excerpt =
      item.body.length > 100 ? `${item.body.slice(0, 99)}…` : item.body;
    lines.push(
      `• \`${item.id.slice(0, 8)}\` · **${item.title}** · ${communityStatusLabel(item.status)}${who} · <t:${seconds(item.created_at)}:R>`,
      `  ${excerpt.replace(/\n+/g, " ")}`
    );
  }

  lines.push(
    "",
    `Showing ${items.length} of up to ${MAX_LIMIT}. Decide one with \`/community review request:<id> action:Approve|Decline\`.`
  );
  return say(lines.join("\n"));
});

// ─── /community review ──────────────────────────────────────────────────

registerCommand("community_review", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const query = stringOption(ctx, "request");
  if (!query) {
    return say("Give the request id from `/community queue`.");
  }

  const decision = validateCommunityDecision({
    action: stringOption(ctx, "action"),
    note: ctx.options.note as string | undefined,
  });
  if (!decision.ok) return say(decision.error);

  const listed = await listCommunityItems({
    dynastyId: dynasty.id,
    status: null,
    limit: 200,
  });
  if (!listed.ok) return say(listed.error);
  const matches = listed.value.filter((item) =>
    item.id.toLowerCase().startsWith(query.toLowerCase())
  );
  if (matches.length === 0) {
    return say(`No community request matches \`${query}\`. \`/community queue\` lists recent ids.`);
  }
  if (matches.length > 1) {
    return say(`\`${query}\` matches ${matches.length} requests. Give more of the id.`);
  }
  const item = matches[0];

  const saved = await reviewCommunityItem({
    dynastyId: dynasty.id,
    id: item.id,
    status: decision.status,
    note: decision.note,
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });
  if (!saved.ok) return say(saved.error);

  await logDynastyChange({
    dynastyId: dynasty.id,
    leagueId: dynasty.league_id,
    action: "community.review",
    summary: `Community request ${communityStatusLabel(decision.status).toLowerCase()}: ${item.title}`,
    details: { id: item.id, status: decision.status },
    actorDiscordId: ctx.discordUserId,
    actorName: actorName(ctx),
  });

  const lines = [
    `${decision.status === "approved" ? "✅" : decision.status === "declined" ? "⛔" : "↩️"} **Community request ${communityStatusLabel(decision.status).toLowerCase()}**`,
    `**Request** — ${item.title} (\`${item.id.slice(0, 8)}\`)`,
    `**Status** — ${communityStatusLabel(decision.status as CommunityStatus)}`,
  ];
  if (decision.note) lines.push(`**Note** — ${decision.note}`);
  lines.push(
    "",
    `Review notes can be up to ${COMMUNITY_NOTE_MAX} characters. Reopen with \`action:Reopen\`.`
  );
  return say(lines.join("\n"));
});
