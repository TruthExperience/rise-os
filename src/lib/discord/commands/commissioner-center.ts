// src/lib/discord/commands/commissioner-center.ts
//
// /commissioner-center — the commissioner's dashboard for this dynasty:
// current season state, what `/advance` does next, and the open items that
// need a decision (unplayed games, coaches and teams without each other,
// open motions and drafts, rulebook PDFs still missing).
//
// Read-only: every item names the command or app page that fixes it.
// Composers and owners only, ephemeral.

import { registerCommand, type CommandContext } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { buildGovernancePacket, evaluatePacket } from "@/lib/games/governance";
import { sportLabel } from "@/lib/games/titles";
import {
  getDynasty,
  getLeague,
  listCoaches,
  listReady,
  listTeams,
} from "@/lib/dynasty/store";
import { readRulesText, summarizeReadiness } from "@/lib/dynasty/team-tools";
import {
  calendarWeekFor,
  isResolved,
  listWeekLabels,
  readSeasonWeek,
} from "@/lib/dynasty/schedule";
import { nextAdvanceLabel, seasonConfig } from "@/lib/dynasty/season";
import { dynastyStateLabel, dynastyStateOf, readBubbleTeams } from "@/lib/dynasty/types";
import { canManageDynasty } from "./dynasty-access";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

registerCommand("commissioner-center", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) {
    return say(
      "Commissioner center is for dynasty commissioners, admins and league owners."
    );
  }

  const [leagueResult, teamsResult, coachesResult, labelsResult] = await Promise.all([
    getLeague(ctx.leagueId),
    listTeams(dynasty.id),
    listCoaches(dynasty.id),
    listWeekLabels(),
  ]);
  if (!leagueResult.ok) return say(leagueResult.error);
  if (!teamsResult.ok) return say(teamsResult.error);
  if (!coachesResult.ok) return say(coachesResult.error);
  if (!labelsResult.ok) return say(labelsResult.error);

  const league = leagueResult.value;
  const teams = teamsResult.value;
  const coaches = coachesResult.value;
  const labels = labelsResult.value;
  const config = seasonConfig(dynasty);
  const state = dynastyStateOf(dynasty);
  const supabase = createAdminClient();

  // This week's unfinished games. Only the regular season and the playoffs
  // have a calendar week; the preseason and the off-season do not.
  const point = calendarWeekFor(state, config, labels);
  let weekTotal = 0;
  let weekUnplayed = 0;
  let weekLine: string | null = null;
  if (point !== null) {
    const fixtures = await readSeasonWeek(
      dynasty.league_id,
      state.season_number,
      state.phase,
      point.week
    );
    if (!fixtures.ok) return say(fixtures.error);
    weekTotal = fixtures.value.length;
    weekUnplayed = fixtures.value.filter((game) => !isResolved(game)).length;
    weekLine = `${point.label}: ${weekUnplayed} of ${plural(
      weekTotal,
      "game"
    )} unplayed`;
  }

  const { count: openMotions, error: motionError } = await supabase
    .schema("rise_os")
    .from("sportsboss_motions")
    .select("id", { count: "exact", head: true })
    .eq("league_id", ctx.leagueId)
    .eq("status", "open");
  if (motionError) return say(`Couldn't read motions: ${motionError.message}`);

  const { count: openDrafts, error: draftError } = await supabase
    .schema("rise_os")
    .from("sportsboss_drafts")
    .select("id", { count: "exact", head: true })
    .eq("league_id", ctx.leagueId)
    .eq("status", "open");
  if (draftError) return say(`Couldn't read drafts: ${draftError.message}`);

  const { count: openDisputes, error: disputeError } = await supabase
    .schema("rise_os")
    .from("sportsboss_disputes")
    .select("id", { count: "exact", head: true })
    .eq("league_id", ctx.leagueId)
    .in("status", ["open", "assigned"]);
  if (disputeError) return say(`Couldn't read disputes: ${disputeError.message}`);

  // Governance packet: which required documents still lack a PDF.
  const { data: ruleRows, error: ruleError } = await supabase
    .schema("pitboss")
    .from("rule_books")
    .select("document_code, document_url, title")
    .eq("league_id", ctx.leagueId);
  if (ruleError) return say(`Couldn't read the governance packet: ${ruleError.message}`);

  const packet = buildGovernancePacket(league?.sport ?? dynasty.game_title);
  const evaluated = evaluatePacket(packet.documents, (ruleRows ?? []) as any);
  const published = evaluated.filter((doc) => doc.status === "done").length;

  // Ready marks for the next advance: best effort, so a missing table or a
  // read error never stops the rest of the dashboard.
  let readyLine: string | null = null;
  const readyResult = await listReady(
    dynasty.id,
    dynasty.season_number,
    dynasty.week,
    dynasty.phase
  );
  if (readyResult.ok && coaches.length > 0) {
    const summary = summarizeReadiness(
      coaches.map((coach) => coach.discord_id),
      readyResult.value
    );
    const nameOf = (discordId: string) =>
      coaches.find((coach) => coach.discord_id === discordId)?.display_name ??
      `<@${discordId}>`;
    readyLine = `${summary.ready.length} of ${plural(coaches.length, "coach", "coaches")} ready`;
    if (summary.notReady.length > 0) {
      readyLine += ` · not ready: ${summary.notReady.map(nameOf).join(", ")}`;
    }
  }

  const freeCoaches = coaches.filter((coach) => !coach.team_id);
  const coveredTeams = new Set(
    coaches.map((coach) => coach.team_id).filter((teamId): teamId is string => !!teamId)
  );
  const openTeams = teams.filter((team) => !coveredTeams.has(team.id));

  const blockers: string[] = [];
  if (point !== null && weekUnplayed > 0) {
    blockers.push(
      `${weekUnplayed} of ${plural(weekTotal, "game")} unplayed this week — record them, then \`/advance\``
    );
  }
  if (freeCoaches.length > 0) {
    blockers.push(
      `${plural(freeCoaches.length, "coach", "coaches")} without a team — \`/coach assign\``
    );
  }
  if (openTeams.length > 0) {
    blockers.push(`${plural(openTeams.length, "open team")} — \`/coach assign\``);
  }
  if ((openMotions ?? 0) > 0) {
    blockers.push(
      `${plural(openMotions ?? 0, "open motion")} — \`/motion list\``
    );
  }
  if ((openDrafts ?? 0) > 0) {
    blockers.push(
      `${plural(openDrafts ?? 0, "open draft")} — \`/draft board\``
    );
  }
  if ((openDisputes ?? 0) > 0) {
    blockers.push(
      `${plural(openDisputes ?? 0, "open dispute")} — \`/dispute cases\``
    );
  }
  if (published < evaluated.length) {
    blockers.push(
      `Governance packet: ${published} of ${evaluated.length} documents published — \`/packet\``
    );
  }

  const lines: string[] = [
    `🎯 **${dynasty.name}** — Commissioner center`,
    `**State** — ${dynastyStateLabel(dynasty)} · Season ${dynasty.season_number}`,
    `**Game** — ${
      dynasty.game_title
        ? sportLabel(dynasty.game_title)
        : league?.sport
          ? sportLabel(league.sport)
          : "not set on the league"
    }`,
    `**Next \`/advance\`** — ${nextAdvanceLabel(dynasty, config)}`,
    `**Teams** — ${teams.length} of ${dynasty.max_teams} · **Coaches** — ${coaches.length}`,
    ...(weekLine ? [`**This week** — ${weekLine}`] : []),
    `**Advance timezone** — ${dynasty.timezone}`,
    ...(readBubbleTeams(dynasty.settings).length > 0
      ? [`**Bubble teams** — ${readBubbleTeams(dynasty.settings).join(", ")}`]
      : []),
    ...(readyLine ? [`**Ready for next advance** — ${readyLine}`] : []),
    ...(readRulesText(dynasty.settings)
      ? [`**Quick rules** — ${readRulesText(dynasty.settings).slice(0, 300)}`]
      : []),
    "",
    "**To do**",
  ];

  if (blockers.length === 0) {
    lines.push("• Nothing is blocking the league right now.");
  } else {
    for (const blocker of blockers) lines.push(`• ${blocker}`);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (appUrl) {
    lines.push(
      "",
      `Commissioner tools — \`/packet\` · \`/motion list\` · \`/draft list\` · \`/dispute cases\` · \`/coach list\` · \`/advance-audit\``,
      `App — ${appUrl}/sportsboss?league_id=${ctx.leagueId}`
    );
  }

  return say(lines.join("\n"));
});
