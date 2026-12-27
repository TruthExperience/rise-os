// src/lib/discord/commands/awards.ts
//
// /awards review — staff review of award records for one season. Awards live
// in rise_os.league_history with kind 'award' (written by
// /league history-record). The review lists them and flags records a staff
// member may want to fix: an award with no name, or a team that is not in the
// current team list. Read-only: nothing is changed here.
//
// Definition lives in src/lib/discord/dynasty-commands.ts.

import { registerCommand, type CommandContext } from "./registry";
import { getDynasty, listLeagueHistory, listTeams } from "@/lib/dynasty/store";
import { canManageDynasty } from "./dynasty-access";

const DISCORD_MAX = 2000;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/awards`.";

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name];
  const value =
    typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isInteger(value) ? value : null;
}

function limitOption(ctx: CommandContext): number {
  const requested = intOption(ctx, "limit");
  if (requested === null || requested < 1) return DEFAULT_LIMIT;
  return Math.min(requested, MAX_LIMIT);
}

function seconds(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000);
}

// ─── /awards review ─────────────────────────────────────────────────────

registerCommand("awards_review", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);
  if (!(await canManageDynasty(ctx, dynasty))) return say(STAFF_ONLY);

  const rawSeason = intOption(ctx, "season");
  const season = rawSeason === null ? dynasty.season_number : rawSeason;
  if (season < 1 || season > 100) {
    return say("Season must be a whole number from 1 to 100.");
  }
  const limit = limitOption(ctx);

  const [historyResult, teamsResult] = await Promise.all([
    listLeagueHistory(dynasty.id, season),
    listTeams(dynasty.id),
  ]);
  if (!historyResult.ok) return say(historyResult.error);
  if (!teamsResult.ok) return say(teamsResult.error);

  const awards = historyResult.value.filter((row) => row.kind === "award");
  const teamNames = new Set(
    teamsResult.value.map((team) => team.name.trim().toLowerCase())
  );

  const lines = [
    `🏅 **${dynasty.name} — Season ${season} awards review**`,
  ];

  if (awards.length === 0) {
    lines.push(
      "",
      "No award records for this season.",
      `Add one with \`/league history-record kind:award label:Heisman team:… season:${season}\`.`
    );
    return say(lines.join("\n"));
  }

  const honored = new Set(awards.map((award) => award.team.trim().toLowerCase()));
  const flagged: string[] = [];
  const shown = awards.slice(0, limit);

  lines.push(
    `**Awards recorded** — ${awards.length} · **Teams honored** — ${honored.size}`,
    ""
  );

  for (const award of shown) {
    const label = award.label?.trim();
    const name = label || "(no award name)";
    const by = award.created_by_discord_id
      ? ` · added by <@${award.created_by_discord_id}>`
      : "";
    const when = award.created_at ? ` · <t:${seconds(award.created_at)}:R>` : "";
    const notes = award.notes ? ` — ${award.notes}` : "";
    lines.push(`• **${name}** — ${award.team}${notes}${by}${when}`);

    if (!label) {
      flagged.push(`\`${award.id.slice(0, 8)}\` ${award.team}: no award name`);
    }
    if (!teamNames.has(award.team.trim().toLowerCase())) {
      flagged.push(`\`${award.id.slice(0, 8)}\` ${name}: team is not in the current team list`);
    }
  }

  if (awards.length > shown.length) {
    lines.push(`…and ${awards.length - shown.length} more. Raise \`limit\` to see them.`);
  }

  if (flagged.length > 0) {
    lines.push("", `⚠ **Needs a look (${flagged.length})**`);
    for (const item of flagged) lines.push(`• ${item}`);
  } else {
    lines.push("", "All award records have a name and a registered team.");
  }

  lines.push(
    "",
    "Replace an award with `/league history-record kind:award label:… team:… season:…`.",
    "Publish the season list with `/league history-panel`."
  );
  return say(lines.join("\n"));
});
