// src/lib/discord/commands/advance-audit.ts
//
// /advance-audit [limit] — review recent week advances for this dynasty:
// who moved it, from what state to what state, whether it was forced past
// unplayed games, and what stopped it short. The rows come from
// rise_os.dynasty_advances, written by `/advance`.

import { registerCommand, type CommandContext } from "./registry";
import { getDynasty } from "@/lib/dynasty/store";
import { listAdvances } from "@/lib/dynasty/advances";
import { canManageDynasty } from "./dynasty-access";

const DISCORD_MAX = 2000;
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 20;
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.";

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
  return Number.isFinite(value) ? Math.trunc(value) : null;
}

function stateText(phase: string, week: number): string {
  switch (phase) {
    case "preseason":
      return "Preseason";
    case "regular":
      return `Regular season · Week ${week}`;
    case "postseason":
      return `Playoffs · Round ${week}`;
    case "offseason":
      return "Off-season";
    default:
      return "Setting up";
  }
}

function timeText(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  const seconds = Math.floor(parsed.getTime() / 1000);
  return `<t:${seconds}:R>`;
}

registerCommand("advance-audit", async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.");

  const found = await getDynasty(ctx.leagueId);
  if (!found.ok) return say(found.error);
  const dynasty = found.value;
  if (!dynasty) return say(NO_DYNASTY);

  if (!(await canManageDynasty(ctx, dynasty))) {
    return say(
      "Only a dynasty commissioner or admin (or a server admin) can review advances."
    );
  }

  const requested = intOption(ctx, "limit");
  const limit =
    requested && requested > 0 ? Math.min(requested, MAX_LIMIT) : DEFAULT_LIMIT;

  const result = await listAdvances(dynasty.id, limit);
  if (!result.ok) return say(`Couldn't read the advance log: ${result.error}`);
  const entries = result.value;

  if (entries.length === 0) {
    return say(
      `**${dynasty.name}** has no recorded advances yet. Each \`/advance\` adds one row here.`
    );
  }

  const lines = [
    `**${dynasty.name}** — advance audit (last ${entries.length})`,
    "",
  ];

  for (const entry of entries) {
    const who = entry.by_discord_id
      ? `<@${entry.by_discord_id}>`
      : entry.by_name ?? "unknown";
    const span = `${stateText(entry.from_phase, entry.from_week)} → ${stateText(
      entry.to_phase,
      entry.to_week
    )}`;
    const steps = entry.weeks_advanced === 1 ? "1 step" : `${entry.weeks_advanced} steps`;

    lines.push(
      `• ${timeText(entry.created_at)} — Season ${entry.season_number} · ${span} · ${steps} by ${who}`
    );
    if (entry.forced) {
      lines.push("  ⚠ Forced past unplayed games");
    }
    if (entry.blocked_label) {
      const unplayed = entry.blocked_unplayed ?? 0;
      lines.push(
        `  Stopped before ${entry.blocked_label}: ${unplayed} game${
          unplayed === 1 ? "" : "s"
        } unplayed`
      );
    }
    const notes = Array.isArray(entry.notes) ? entry.notes.slice(0, 3) : [];
    for (const note of notes) lines.push(`  – ${note}`);
  }

  lines.push("", "Each row comes from rise_os.dynasty_advances.");
  return say(lines.join("\n"));
});
