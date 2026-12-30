// src/lib/discord/commands/reliability.ts
//
// /reliability profile [coach:@user] — one coach's dispute history in this
// dynasty, read from rise_os.sportsboss_disputes (the cases that coach filed)
// and the dynasty coach list (team and role).

import { registerCommand, type CommandContext } from "./registry";
import { getDynasty, listCoaches } from "@/lib/dynasty/store";
import { roleLabel } from "@/lib/dynasty/types";
import { sportsBossActorFor } from "./sportsboss-actor";
import { getLeagueDisputes } from "@/lib/sportsboss/dispute-data";
import {
  DISPUTE_CATEGORY_LABELS,
  DISPUTE_STATUS_LABELS,
  disputeNumberLabel,
  type DisputeCategory,
  type DisputeStatus,
} from "@/lib/sportsboss/disputes";
import { summarizeCoachDisputes } from "@/lib/dynasty/reliability-tools";

const DISCORD_MAX = 2000;
const RECENT_CASES = 8;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function seconds(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000);
}

function categoryLabel(category: string): string {
  return DISPUTE_CATEGORY_LABELS[category as DisputeCategory] ?? category;
}

function statusLabel(status: string): string {
  return DISPUTE_STATUS_LABELS[status as DisputeStatus] ?? status;
}

registerCommand("reliability_profile", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const targetId =
    typeof ctx.options.coach === "string" && ctx.options.coach
      ? ctx.options.coach
      : ctx.discordUserId;
  const isSelf = targetId === ctx.discordUserId;

  const actor = await sportsBossActorFor(ctx);
  const [disputesResult, coachesResult] = await Promise.all([
    getLeagueDisputes(dynasty.league_id, actor),
    listCoaches(dynasty.id),
  ]);
  if (!disputesResult.ok) return say(disputesResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);

  const coach = coachesResult.value.find((row) => row.discord_id === targetId) ?? null;
  const name =
    coach?.display_name?.trim() ||
    ctx.resolvedUsers[targetId]?.username ||
    `<@${targetId}>`;

  const rows = disputesResult.value.disputes
    .filter((row) => row.filed_by_discord_id === targetId)
    .sort(
      (a, b) =>
        (b.decided_at ?? b.created_at).localeCompare(a.decided_at ?? a.created_at)
    );
  const summary = summarizeCoachDisputes(
    rows.map((row) => ({
      status: row.status,
      category: row.category,
      decided_at: row.decided_at,
    }))
  );

  const lines = [
    `🛡️ **${dynasty.name} — reliability profile**`,
    `**Coach** — ${name}${isSelf ? " (you)" : ""}${coach?.team ? ` · ${coach.team.name}` : " · no team"}${coach ? ` · ${roleLabel(coach.role)}` : ""}`,
    `**Disputes filed** — ${summary.total}`,
  ];

  if (summary.total === 0) {
    lines.push(
      "",
      "No disputes filed by this coach in this dynasty.",
      "Cases filed by coaches appear here with their outcome and category."
    );
    return say(lines.join("\n"));
  }

  lines.push(
    `**Status** — ${summary.open} open · ${summary.assigned} assigned · ${summary.resolved} resolved · ${summary.dismissed} dismissed`,
    `**Decided** — ${summary.decided} of ${summary.total}${summary.lastDecidedAt ? ` · last <t:${seconds(summary.lastDecidedAt)}:R>` : ""}`
  );

  const categories = Object.entries(summary.byCategory)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([category, count]) => `${categoryLabel(category)} ${count}`);
  lines.push(`**By category** — ${categories.join(" · ")}`, "", "**Recent history**");

  for (const row of rows.slice(0, RECENT_CASES)) {
    const number = disputeNumberLabel(row.dispute_number);
    const when = row.decided_at ? ` · <t:${seconds(row.decided_at)}:d>` : "";
    lines.push(
      `• **${number}** · _${statusLabel(row.status)}_ · ${categoryLabel(row.category)} — **${row.title}**${when}`
    );
    if (row.decision) {
      const decision = row.decision.replace(/\s+/g, " ").trim();
      lines.push(`  ${decision.length > 110 ? `${decision.slice(0, 109)}…` : decision}`);
    }
  }
  if (rows.length > RECENT_CASES) {
    lines.push(`…and ${rows.length - RECENT_CASES} more case${rows.length - RECENT_CASES === 1 ? "" : "s"}.`);
  }

  lines.push(
    "",
    "Newest cases first. This lists cases the coach filed; a decision is free text, so it does not score who was right."
  );
  return say(lines.join("\n"));
});
