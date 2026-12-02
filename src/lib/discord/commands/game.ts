// src/lib/discord/commands/game.ts
//
// /game — tells a dynasty league which edition it runs and what the rulebook
// has to govern. Reads the catalog in src/lib/games/titles.ts, so one handler
// covers CFB 25/26/27, Madden 25/26/27, NBA 2K, MLB The Show, NHL and FC.

import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { buildGovernancePacket } from "@/lib/games/governance";
import { SPORT_FAMILIES } from "@/lib/games/titles";

registerCommand("game", async (ctx) => {
  if (!ctx.leagueId) {
    return { content: "Run this inside a league server.", ephemeral: true };
  }

  const db = createAdminClient();
  const { data: league, error } = await db
    .schema("rise_os")
    .from("leagues")
    .select("id, name, sport")
    .eq("id", ctx.leagueId)
    .maybeSingle();

  if (error) {
    return { content: `Couldn't read the league: ${error.message}`, ephemeral: true };
  }
  if (!league) {
    return { content: "This server isn't linked to a league yet.", ephemeral: true };
  }

  const game = buildGovernancePacket(league.sport);
  const { season, roster } = game;

  const lines: string[] = [
    `${game.emoji} **${league.name}** — ${game.label}`,
    `_${SPORT_FAMILIES[game.family].label}_`,
    "",
  ];

  if (season) {
    const unit = game.simRacing ? "rounds" : "games";
    lines.push(
      `**Season** — ${season.regularSeasonGames} ${unit} over ${season.regularSeasonWeeks} weeks`,
    );
    lines.push(
      season.playoffTeams > 0
        ? `**Playoffs** — ${season.playoffTeams} teams, ${season.playoffRounds} rounds, ${season.championship}`
        : `**Title** — ${season.championship}`,
    );
    lines.push(`**Overtime** — ${season.overtime}`);
  }

  if (roster) {
    const bits = [`${roster.activeLimit} active`];
    if (roster.offseasonLimit) bits.push(`${roster.offseasonLimit} off-season`);
    if (roster.practiceSquad) bits.push(`${roster.practiceSquad} practice squad`);
    bits.push(roster.salaryCap ? "salary cap" : "no salary cap");
    lines.push(`**Roster** — ${bits.join(" · ")}`);

    if (roster.draftRounds) {
      lines.push(`**Draft** — ${roster.draftRounds} rounds`);
    } else if (roster.recruiting) {
      lines.push("**Acquisition** — recruiting, transfer portal, NIL");
    }
  }

  if (!season && !roster) {
    lines.push("_No catalog entry for this league's sport — the generic packet applies._");
  }

  lines.push(
    "",
    `**Governance packet** — ${game.documents.length} documents. \`/packet\` shows what's published.`,
  );

  return { content: lines.join("\n"), ephemeral: true };
});
