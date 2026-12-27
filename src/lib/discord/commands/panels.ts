// src/lib/discord/commands/panels.ts
//
// /panels refresh — refresh every saved public panel for the dynasty's league
// in one go: competition, coach profiles, league history, rankings and dispute
// support. Each panel is rebuilt from current data; deleted messages are
// posted again in the same channel and their new id is saved.

import { registerCommand, type CommandContext } from "./registry";
import { getDynasty, listLeaguePanels, logDynastyChange } from "@/lib/dynasty/store";
import { canManageDynasty } from "./dynasty-access";
import { sportsBossActorFor } from "./sportsboss-actor";
import {
  PANEL_LABELS,
  buildPanelContent,
  updateSavedPanel,
} from "@/lib/discord/dynasty-panels";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/panels`.";

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  };
}

function actorName(ctx: CommandContext): string {
  return ctx.resolvedUsers[ctx.discordUserId]?.username ?? `<@${ctx.discordUserId}>`;
}

registerCommand("panels_refresh", async (ctx) => {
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

      const saved = await listLeaguePanels(dynasty.league_id);
      if (!saved.ok) return { content: saved.error };
      if (saved.value.length === 0) {
        return {
          content: `No panels have been posted for ${dynasty.name} yet. Post one with \`/league panel\`, \`/league coach-panel\`, \`/league history-panel\`, \`/league rankings\` or \`/dispute panel\`.`,
        };
      }

      const actor = await sportsBossActorFor(ctx);
      const lines = [`🔄 **${dynasty.name} — panel refresh**`];
      let refreshed = 0;
      let reposted = 0;
      let failed = 0;
      let skipped = 0;

      for (const panel of saved.value) {
        const label = PANEL_LABELS[panel.panel_kind] ?? panel.panel_kind;
        const built = await buildPanelContent(panel.panel_kind, dynasty, actor);
        if (!built.ok) {
          failed += 1;
          lines.push(`❌ **${label}** — ${built.error}`);
          continue;
        }
        if (built.value === null) {
          skipped += 1;
          lines.push(`• **${label}** — no refresher for this panel kind; skipped.`);
          continue;
        }
        const updated = await updateSavedPanel(panel, built.value);
        if (!updated.ok) {
          failed += 1;
          lines.push(`❌ **${label}** — ${updated.error}`);
          continue;
        }
        if (updated.action === "reposted") reposted += 1;
        else refreshed += 1;
        lines.push(
          `✅ **${label}** — ${updated.action} in <#${panel.channel_id}>.`
        );
      }

      lines.push(
        "",
        `**Done** — ${refreshed} refreshed · ${reposted} reposted · ${failed} failed${skipped > 0 ? ` · ${skipped} skipped` : ""}.`
      );

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "panels.refresh",
        summary: `Refreshed saved panels: ${refreshed} refreshed, ${reposted} reposted, ${failed} failed${skipped > 0 ? `, ${skipped} skipped` : ""}`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return { content: lines.join("\n").slice(0, DISCORD_MAX) };
    },
  };
});
