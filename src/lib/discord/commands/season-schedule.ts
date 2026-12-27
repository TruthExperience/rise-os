// src/lib/discord/commands/season-schedule.ts
//
// /season-schedule schedule:… — staff import a whole season's fixtures in one
// paste. Each line names a week and two teams:
//
//   Week 1: Alabama vs Georgia
//   Week 2: Georgia @ Ohio State
//   4, LSU, Florida
//
// Games go through addWeekFixtures, the same writer as /league schedule-add, so
// an existing pairing is counted as existing and a team that already plays
// that week is skipped rather than double-booked.

import { registerCommand, type CommandContext } from "./registry";
import { getDynasty, logDynastyChange } from "@/lib/dynasty/store";
import { canManageDynasty } from "./dynasty-access";
import {
  addWeekFixtures,
  indexFranchises,
  listFranchises,
} from "@/lib/dynasty/schedule";
import { parseSeasonSchedule } from "@/lib/dynasty/season-schedule";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/season-schedule`.";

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

registerCommand("season-schedule", async (ctx) => {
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

      const raw = stringOption(ctx, "schedule");
      if (!raw) {
        return {
          content: [
            "Paste the schedule, one game per line, with the week first:",
            "```",
            "Week 1: Alabama vs Georgia",
            "Week 2: Georgia @ Ohio State",
            "4, LSU, Florida",
            "```",
            "`vs` puts the first team at home; `@` or `at` puts the team before it away; commas mean `home, away`.",
          ].join("\n"),
        };
      }

      const parsed = parseSeasonSchedule(raw);
      if (parsed.entries.length === 0) {
        const lines = ["⚠️ **No games were imported** — every line had a problem."];
        for (const problem of parsed.problems.slice(0, 10)) {
          lines.push(`• Line ${problem.line}: ${problem.text} — ${problem.error}`);
        }
        if (parsed.problems.length > 10) lines.push(`…and ${parsed.problems.length - 10} more.`);
        lines.push("", "Expected form: `Week 1: Alabama vs Georgia` or `Week 2: Georgia @ Ohio State`.");
        return { content: lines.join("\n").slice(0, DISCORD_MAX) };
      }

      const franchises = await listFranchises(dynasty.league_id);
      if (!franchises.ok) return { content: franchises.error };
      if (franchises.value.length === 0) {
        return {
          content:
            "This league has no teams yet. Add or sync them in the Rise OS app (or with `/teams sync`), then run this again.",
        };
      }
      const byKey = indexFranchises(franchises.value);

      const problems: string[] = parsed.problems.map(
        (problem) => `Line ${problem.line}: ${problem.text} — ${problem.error}`
      );
      const byWeek = new Map<number, { homeTeamId: string; awayTeamId: string; label: string }[]>();

      for (const entry of parsed.entries) {
        const home = byKey.get(entry.home.toLowerCase());
        const away = byKey.get(entry.away.toLowerCase());
        const missing = [!home ? entry.home : null, !away ? entry.away : null].filter(Boolean);
        if (missing.length > 0 || !home || !away) {
          problems.push(
            `Line ${entry.line}: ${entry.home} vs ${entry.away} — unknown team${missing.length === 1 ? "" : "s"}: ${missing.join(", ")}. Fix the spelling or run \`/teams sync\`.`
          );
          continue;
        }
        const list = byWeek.get(entry.week) ?? [];
        list.push({
          homeTeamId: home.id,
          awayTeamId: away.id,
          label: `${away.name} @ ${home.name}`,
        });
        byWeek.set(entry.week, list);
      }

      let inserted = 0;
      let existing = 0;
      const skipped: string[] = [];
      const weeks = [...byWeek.keys()].sort((a, b) => a - b);
      const labelOf = new Map<string, string>();
      for (const week of weeks) {
        for (const game of byWeek.get(week) ?? []) {
          labelOf.set(`${game.homeTeamId}:${game.awayTeamId}`, game.label);
        }
      }

      for (const week of weeks) {
        const games = byWeek.get(week) ?? [];
        const written = await addWeekFixtures({
          leagueId: dynasty.league_id,
          week,
          games: games.map((game) => ({
            homeTeamId: game.homeTeamId,
            awayTeamId: game.awayTeamId,
          })),
        });
        if (!written.ok) {
          return { content: `${written.error} (Week ${week} was not imported; fix the cause and run it again.)` };
        }
        inserted += written.value.inserted;
        existing += written.value.existing;
        for (const game of written.value.skipped) {
          skipped.push(
            `Week ${week}: ${labelOf.get(`${game.homeTeamId}:${game.awayTeamId}`) ?? `${game.awayTeamId} @ ${game.homeTeamId}`} — a team already plays that week`
          );
        }
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "league.season-schedule",
        summary: `Imported ${inserted} schedule game${inserted === 1 ? "" : "s"} across ${weeks.length} week${weeks.length === 1 ? "" : "s"} (${existing} already on the calendar, ${skipped.length} skipped, ${problems.length} problem${problems.length === 1 ? "" : "s"})`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      const lines = [
        `📅 **Season schedule import** — ${dynasty.name}`,
        `**Added** — ${inserted} game${inserted === 1 ? "" : "s"} across ${weeks.length} week${weeks.length === 1 ? "" : "s"}`,
        `**Already on the calendar** — ${existing}`,
        `**Skipped** — ${skipped.length}`,
      ];
      if (skipped.length > 0) {
        lines.push("", "**Skipped games** (a team already plays that week)");
        for (const line of skipped.slice(0, 8)) lines.push(`• ${line}`);
        if (skipped.length > 8) lines.push(`…and ${skipped.length - 8} more.`);
      }
      if (problems.length > 0) {
        lines.push("", "**Lines not imported**");
        for (const line of problems.slice(0, 8)) lines.push(`• ${line}`);
        if (problems.length > 8) lines.push(`…and ${problems.length - 8} more.`);
      }
      lines.push("", "Check the result with `/league schedule` or `/league season-audit`.");
      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
