// src/lib/discord/commands/reset-dynasty.ts
//
// /reset-dynasty confirm:true [note:…] — staff back up one dynasty, then put
// it back at the off-season, week 0. Games, results, history, coaches and
// teams are kept; the saved backup is the undo point in rise_os.dynasty_backups.

import { registerCommand, type CommandContext } from "./registry";
import {
  applyDynastyState,
  createDynastyBackup,
  getDynasty,
  logDynastyChange,
} from "@/lib/dynasty/store";
import { dynastyStateLabel, dynastyStateOf } from "@/lib/dynasty/types";
import { canManageDynasty } from "./dynasty-access";

const DISCORD_MAX = 2000;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";
const STAFF_ONLY =
  "Staff only: dynasty commissioners, admins and league owners can use `/reset-dynasty`.";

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

function seconds(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000);
}

registerCommand("reset-dynasty", async (ctx) => {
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

      if (ctx.options.confirm !== true) {
        return {
          content: [
            `**${dynasty.name}** is at ${dynastyStateLabel(dynasty)}.`,
            "This command saves a backup, then restarts the dynasty at the off-season, week 0. Games, results, history, coaches and teams stay; the season state moves.",
            "",
            "Run it again with `confirm:true` to do it.",
          ].join("\n"),
        };
      }

      const note = stringOption(ctx, "note");
      const backupLabel = note ? `pre-reset: ${note}`.slice(0, 80) : "pre-reset";
      const backup = await createDynastyBackup({
        dynasty,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
        label: backupLabel,
      });
      if (!backup.ok) {
        return {
          content: `The dynasty was not reset because the backup could not be saved: ${backup.error}`,
        };
      }

      const settings = { ...(dynasty.settings ?? {}) };
      delete settings.playoff_field;

      const applied = await applyDynastyState({
        dynastyId: dynasty.id,
        expected: dynastyStateOf(dynasty),
        next: { season_number: dynasty.season_number, phase: "offseason", week: 0 },
        settings,
      });
      if (!applied.ok) {
        return {
          content: `Backup \`${backup.value.id.slice(0, 8)}\` was saved, but the reset could not be applied: ${applied.error}`,
        };
      }

      await logDynastyChange({
        dynastyId: dynasty.id,
        leagueId: dynasty.league_id,
        action: "dynasty.reset",
        summary: `Backed up (${backup.value.id.slice(0, 8)}) and reset ${dynasty.name} from ${dynastyStateLabel(dynasty)} to Off-Season, week 0`,
        actorDiscordId: ctx.discordUserId,
        actorName: actorName(ctx),
      });

      return {
        content: [
          `💾 **Backup saved** — \`${backup.value.id.slice(0, 8)}\` · ${backup.value.label ?? "pre-reset"} · <t:${seconds(backup.value.created_at)}:f>`,
          `♻️ **${dynasty.name} reset to Off-Season, week 0** — Season ${dynasty.season_number}`,
          `**Was** — ${dynastyStateLabel(dynasty)}`,
          `**Kept** — teams, coaches, games, results and league history; the old playoff field is cleared.`,
          "",
          `Start Season ${dynasty.season_number + 1} with \`/league-admin season-start\`, or close Season ${dynasty.season_number} again with the state now at the off-season.`,
          "`/league backup-list` shows the saved backup.",
        ].join("\n"),
      };
    },
  };
});
