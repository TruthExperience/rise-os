// src/lib/discord/commands/import-screenshot.ts
//
// /import-screenshot — read one screenshot and import what it shows:
//
//   /import-screenshot picture:file [kind:week] [week:N] [token:…] [confirm:true]
//       The same flow as `/week scores`: read the week's results, show a
//       preview with a token, and write only when confirmed.
//   /import-screenshot picture:file kind:rankings [token:…] [confirm:true]
//       Read the ranked teams in order, match them to this dynasty's teams,
//       show a preview with a token, and save the list on confirm.
//
// Managers only. The week branch hands the work to the existing `/week scores`
// handler so a picture read one way gives one result; the rankings branch
// lives here. Definitions are in src/lib/discord/dynasty-commands.ts.

import { commandRegistry, registerCommand, type CommandContext } from "./registry";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { applyDynastyState, getCoach, getDynasty, listTeams, logDynastyChange } from "@/lib/dynasty/store";
import { jsonFromAnswer, pictureAsDataUrl, readPicture } from "@/lib/discord/picture";
import { dropPlan, readPlan, stashPlan, withToken } from "@/lib/dynasty/plans";
import { sportLabel } from "@/lib/games/titles";
import {
  dynastyStateLabel,
  dynastyStateOf,
  isDynastyManager,
  type Dynasty,
  type DynastyTeam,
} from "@/lib/dynasty/types";
import { RANKINGS_MAX, rankingsLines } from "@/lib/dynasty/team-tools";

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

function truncate(text: string): string {
  return text.length > DISCORD_MAX ? `${text.slice(0, DISCORD_MAX - 1)}…` : text;
}

function say(content: string) {
  return { content: truncate(content), ephemeral: true };
}

function stringOption(ctx: CommandContext, name: string): string {
  const raw = ctx.options[name];
  return typeof raw === "string" ? raw.trim() : "";
}

async function managerError(ctx: CommandContext, dynasty: Dynasty): Promise<string | null> {
  if (isGuildAdmin(ctx.memberPermissions)) return null;

  const coachResult = await getCoach(dynasty.id, ctx.discordUserId);
  if (!coachResult.ok) return coachResult.error;
  const coach = coachResult.value;
  if (coach && coach.status === "active" && isDynastyManager(coach.role)) return null;

  const membership = await getLeagueMembership(ctx.discordUserId, dynasty.league_id);
  if (hasAnyFlag(membership, ["is_owner", "is_co_owner", "is_commissioner"])) return null;

  return "Only a dynasty commissioner or admin (or a server admin) can import a screenshot.";
}

/** The model's ranked team names, in the order the picture showed them. */
function pictureRankings(raw: string): string[] {
  const list = (jsonFromAnswer(raw) as { teams?: unknown } | null)?.teams;
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const names: string[] = [];
  for (const item of list) {
    if (typeof item !== "string") continue;
    const name = item.replace(/^\s*\d+\s*[.):\-]?\s*/, "").replace(/\s+/g, " ").trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
    if (names.length >= RANKINGS_MAX) break;
  }
  return names;
}

/** A team name, abbreviation, or unique prefix from the dynasty's team list. */
function matchTeam(teams: DynastyTeam[], query: string): DynastyTeam | null {
  const q = query.replace(/\s+/g, " ").trim().toLowerCase();
  if (!q) return null;
  const exact = teams.find((team) => team.name.toLowerCase() === q);
  if (exact) return exact;
  const abbr = teams.find((team) => (team.abbreviation ?? "").toLowerCase() === q);
  if (abbr) return abbr;
  const starts = teams.filter((team) => team.name.toLowerCase().startsWith(q));
  if (starts.length === 1) return starts[0];
  const contains = teams.filter((team) => team.name.toLowerCase().includes(q));
  if (contains.length === 1) return contains[0];
  return null;
}

/** The team names a rankings token holds, in order. */
function storedRankings(payload: Record<string, unknown>): string[] {
  if (!Array.isArray(payload.teams)) return [];
  return payload.teams
    .filter((item): item is string => typeof item === "string" && item.trim() !== "")
    .map((item) => item.trim())
    .slice(0, RANKINGS_MAX);
}

registerCommand("import-screenshot", async (ctx) => {
  const kind = (stringOption(ctx, "kind") || "week").toLowerCase();
  if (kind !== "week" && kind !== "rankings") {
    return say("Pick `week` or `rankings` for what the picture shows.");
  }

  // Week results: the same command, the same preview, the same saved plan.
  if (kind === "week") {
    const delegate = commandRegistry.get("week_scores");
    if (!delegate) return say("Week import is not available right now. Try again shortly.");
    return delegate({
      ...ctx,
      options: {
        picture: ctx.options.picture,
        week: ctx.options.week,
        confirm: ctx.options.confirm,
        token: ctx.options.token,
      },
    });
  }

  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  const denied = await managerError(ctx, dynasty);
  if (denied) return say(denied);

  const attachmentId = typeof ctx.options.picture === "string" ? ctx.options.picture : "";
  const picture = attachmentId ? ctx.resolvedAttachments[attachmentId] : undefined;
  const token = stringOption(ctx, "token");
  const confirmed = ctx.options.confirm === true;

  if (token && !confirmed) {
    return say("Add `confirm:true` with a token — the token alone saves nothing.");
  }
  if (!token && !picture) {
    return say(
      "Attach a `picture:` of the rankings screen, or the `token:` a preview gave you."
    );
  }

  const replay = token
    ? readPlan({
        dynasty,
        token,
        kind: "rankings",
        by: ctx.discordUserId,
        channel: ctx.channelId ?? "",
      })
    : null;

  if (token && !replay && !picture) {
    return say(
      `Token **${token.toUpperCase()}** isn't one this channel's previews handed out — it may have been used already, or expired (tokens last 30 minutes). Send the picture again to start over.`
    );
  }
  if (replay && picture) {
    return say(
      "Send either a `picture:` or the `token:` a preview gave you, not both — the token already holds what that preview showed."
    );
  }

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const teamsResult = await listTeams(dynasty.id);
      if (!teamsResult.ok) return { content: truncate(teamsResult.error) };
      const teams = teamsResult.value;
      if (teams.length === 0) {
        return {
          content:
            "This dynasty has no teams yet. Add them with `/teams setup` or `/teams sync`, then import the rankings picture.",
        };
      }

      let matched: string[] = [];
      let unknown: string[] = [];

      if (replay) {
        const planned = storedRankings(replay.payload);
        for (const name of planned) {
          const team = matchTeam(teams, name);
          if (!team) unknown.push(name);
          else if (!matched.includes(team.name)) matched.push(team.name);
        }
        if (matched.length === 0) {
          return {
            content: truncate(
              `Token **${token.toUpperCase()}** has no rankings in it — send the picture again to read them.`
            ),
          };
        }
      } else {
        if (!picture) {
          return {
            content: "Nothing to read: attach a `picture:` or the `token:` a preview gave you.",
          };
        }
        const image = await pictureAsDataUrl(picture);
        if (!image.ok) return { content: truncate(image.error) };

        const prompt = [
          `This is a screenshot of a rankings list in ${sportLabel(dynasty.game_title)}.`,
          "Read every ranked team in the order shown, best first.",
          'Answer with JSON only, no prose: {"teams":["Alabama","Georgia","Oregon"]}',
          `Rules: use team names exactly as the picture writes them; skip rank numbers, records and conferences; at most ${RANKINGS_MAX} teams; never invent a team.`,
        ].join("\n");

        const answer = await readPicture(
          prompt,
          image.value,
          "Try a tighter crop — the top 25 in one screenshot."
        );
        if (!answer.ok) return { content: truncate(answer.error) };

        const read = pictureRankings(answer.value);
        if (read.length === 0) {
          return {
            content:
              "The picture didn't give me a ranked team I could read. Nothing was saved — try a tighter crop of the rankings screen.",
          };
        }

        for (const name of read) {
          const team = matchTeam(teams, name);
          if (!team) unknown.push(name);
          else if (!matched.includes(team.name)) matched.push(team.name);
        }
        if (matched.length === 0) {
          return {
            content: truncate(
              `None of the teams in the picture matched this dynasty: ${unknown.slice(0, 10).join(", ")}. Run \`/teams sync\` if the app has them, or check the team names with \`/teams list\`.`
            ),
          };
        }
      }

      const lines = [
        ...(token && !replay
          ? [
              `_Token **${token.toUpperCase()}** has expired or was already used, so I read the picture again._`,
              "",
            ]
          : []),
        confirmed
          ? `**Rankings saved from ${replay ? `token ${token.toUpperCase()}` : "the picture"}** — ${matched.length} team${matched.length === 1 ? "" : "s"}:`
          : `**Preview — nothing saved yet.** This picture would publish ${matched.length} ranked team${matched.length === 1 ? "" : "s"} for **${dynasty.name}** (${dynastyStateLabel(dynasty)}):`,
        ...rankingsLines(matched),
      ];
      if (unknown.length > 0) {
        lines.push(
          "",
          `Teams I couldn't match to this dynasty: ${unknown.slice(0, 8).join(", ")}${unknown.length > 8 ? ", …" : ""}.`
        );
      }

      if (!confirmed) {
        const kept = await stashPlan({
          dynasty,
          kind: "rankings",
          by: ctx.discordUserId,
          channel: ctx.channelId ?? "",
          payload: { teams: matched },
        });
        if (kept.ok) {
          return { content: withToken(lines.join("\n"), kept.value.token) };
        }
        lines.push("", "Attach the same picture again with `confirm:true` to save these.");
        return { content: truncate(lines.join("\n")) };
      }

      const state = dynastyStateOf(dynasty);
      const nextSettings = { ...(dynasty.settings ?? {}), rankings: matched };
      const saved = await applyDynastyState({
        dynastyId: dynasty.id,
        expected: state,
        next: state,
        settings: nextSettings,
        expectedSettings: dynasty.settings ?? {},
      });
      if (!saved.ok) return { content: truncate(saved.error) };
      if (replay) await dropPlan({ dynasty, token });

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "dynasty.rankings",
        summary: `Imported rankings from a screenshot: ${matched.join(", ")}`,
        actorDiscordId: ctx.discordUserId,
        actorName: ctx.resolvedUsers[ctx.discordUserId]?.username ?? null,
      });

      return { content: truncate(lines.join("\n")) };
    },
  };
});
