// src/lib/dynasty/league-tools.ts
//
// Pure helpers for the league history and coach legacy tools added in batch 6:
// history records, coach career tenures, the coach legacy ranking and the two
// public panel texts. No database access here, so every rule is tested without
// Supabase.

export const HISTORY_KINDS = ["champion", "conference", "division", "award", "other"] as const;
export type LeagueHistoryKind = (typeof HISTORY_KINDS)[number];

export const HISTORY_KIND_LABEL: Record<LeagueHistoryKind, string> = {
  champion: "Champion",
  conference: "Conference winner",
  division: "Division winner",
  award: "Award",
  other: "Record",
};

export function historyKindLabel(kind: LeagueHistoryKind): string {
  return HISTORY_KIND_LABEL[kind];
}

const HISTORY_KIND_RANK: Record<LeagueHistoryKind, number> = {
  champion: 0,
  conference: 1,
  division: 2,
  award: 3,
  other: 4,
};

export const HISTORY_LABEL_MAX = 80;
export const HISTORY_NOTES_MAX = 300;
export const CAREER_SEASONS_MAX = 60;
export const CAREER_NOTES_MAX = 300;

/** A history kind from typed text, or null when it is not one of the five. */
export function normalizeHistoryKind(raw: unknown): LeagueHistoryKind | null {
  if (typeof raw !== "string") return null;
  const key = raw.trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (!key) return "other";
  if (key === "champion" || key === "championship" || key === "national-champion" || key === "title") {
    return "champion";
  }
  if (key === "conference" || key === "conference-champion" || key === "conference-winner") {
    return "conference";
  }
  if (key === "division" || key === "division-champion" || key === "division-winner") {
    return "division";
  }
  if (key === "award" || key === "player-award") return "award";
  if (key === "other" || key === "note" || key === "record") return "other";
  return null;
}

/** Short text, collapsed whitespace and cut to `max`, or null when empty. */
export function cleanLeagueText(raw: unknown, max: number): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text) return null;
  return text.length > max ? text.slice(0, max) : text;
}

/** A non-negative whole number from a command option, or null when invalid. */
export function parseCount(raw: unknown, max = 1000): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  const value = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  if (!Number.isInteger(value) || value < 0 || value > max) return null;
  return value;
}

export function careerGames(wins: number, losses: number): number {
  return Math.max(0, wins) + Math.max(0, losses);
}

export function careerWinPct(wins: number, losses: number): number {
  const games = careerGames(wins, losses);
  return games > 0 ? Math.max(0, wins) / games : 0;
}

/** `45-12 (.789) · 2 titles` for a coach career line. */
export function careerRecordLabel(wins: number, losses: number, titles = 0): string {
  const games = careerGames(wins, losses);
  const pct = games > 0 ? ` (${(Math.max(0, wins) / games).toFixed(3)})` : "";
  const titlePart = titles > 0 ? ` · ${titles} title${titles === 1 ? "" : "s"}` : "";
  return `${wins}-${losses}${pct}${titlePart}`;
}

export interface CareerLike {
  coach_discord_id: string;
  team: string;
  seasons?: string | null;
  wins: number;
  losses: number;
  titles: number;
}

export interface CareerTotals {
  wins: number;
  losses: number;
  titles: number;
  tenures: number;
  teams: string[];
  seasons: string[];
}

/** Adds up every recorded tenure for each coach. */
export function summarizeCareers(careers: CareerLike[]): Map<string, CareerTotals> {
  const totals = new Map<string, CareerTotals>();
  for (const career of careers) {
    const id = career.coach_discord_id;
    if (!id) continue;
    const current =
      totals.get(id) ??
      { wins: 0, losses: 0, titles: 0, tenures: 0, teams: [], seasons: [] };
    current.wins += Number(career.wins) || 0;
    current.losses += Number(career.losses) || 0;
    current.titles += Number(career.titles) || 0;
    current.tenures += 1;
    const team = (career.team ?? "").trim();
    if (team && !current.teams.some((t) => t.toLowerCase() === team.toLowerCase())) {
      current.teams.push(team);
    }
    const season = (career.seasons ?? "").trim();
    if (season && !current.seasons.includes(season)) {
      current.seasons.push(season);
    }
    totals.set(id, current);
  }
  return totals;
}

export interface LegacyEntry {
  discordId: string;
  name: string;
  wins: number;
  losses: number;
  titles: number;
  tenures: number;
  teams: string[];
  seasons: string[];
  winPct: number;
}

/**
 * Ranks the registered coaches who have a recorded career: most titles first,
 * then best win percentage, then most wins. Registered coaches with no
 * recorded career come back separately so the list can name them.
 */
export function rankCoachLegacy(
  coaches: { discord_id: string; display_name?: string | null }[],
  careers: CareerLike[]
): { ranked: LegacyEntry[]; unranked: { discordId: string; name: string }[] } {
  const totals = summarizeCareers(careers);
  const ranked: LegacyEntry[] = [];
  const unranked: { discordId: string; name: string }[] = [];

  for (const coach of coaches) {
    const name = coach.display_name?.trim() || "Unnamed coach";
    const sum = totals.get(coach.discord_id);
    if (!sum || sum.tenures === 0) {
      unranked.push({ discordId: coach.discord_id, name });
      continue;
    }
    ranked.push({
      discordId: coach.discord_id,
      name,
      wins: sum.wins,
      losses: sum.losses,
      titles: sum.titles,
      tenures: sum.tenures,
      teams: sum.teams,
      seasons: sum.seasons,
      winPct: careerWinPct(sum.wins, sum.losses),
    });
  }

  ranked.sort(
    (a, b) =>
      b.titles - a.titles ||
      b.winPct - a.winPct ||
      b.wins - a.wins ||
      a.losses - b.losses ||
      a.name.localeCompare(b.name)
  );
  unranked.sort((a, b) => a.name.localeCompare(b.name));
  return { ranked, unranked };
}

function clipLines(lines: string[], max: number): string {
  const out = [...lines];
  while (out.length > 1 && out.join("\n").length > max) out.pop();
  return out.join("\n");
}

export interface HistoryRecordLike {
  kind: string;
  season_number: number;
  label?: string | null;
  team: string;
  runner_up?: string | null;
  record?: string | null;
  notes?: string | null;
}

/** One bullet line for a history record. */
export function historyRecordLine(record: HistoryRecordLike): string {
  const kind = normalizeHistoryKind(record.kind) ?? "other";
  const label = (record.label ?? "").trim();
  const what =
    kind === "champion"
      ? "Champion"
      : kind === "conference"
        ? `Conference winner${label ? ` · ${label}` : ""}`
        : kind === "division"
          ? `Division winner${label ? ` · ${label}` : ""}`
          : kind === "award"
            ? `Award${label ? ` · ${label}` : ""}`
            : label || "Record";
  const extra = [
    record.record ? `(${record.record})` : "",
    record.runner_up ? `Runner-up: ${record.runner_up}` : "",
    record.notes ? record.notes : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return `• **${what}** — ${record.team}${extra ? ` · ${extra}` : ""}`;
}

/** Text of the public league history panel. */
export function historyPanelText(input: {
  dynastyName: string;
  records: HistoryRecordLike[];
}): string {
  const lines = [`🏆 **${input.dynastyName} — league history**`];
  if (input.records.length === 0) {
    lines.push(
      "",
      "No history recorded yet.",
      "Staff can add a champion with `/league champion` or another record with `/league history-record`."
    );
    return lines.join("\n");
  }

  const bySeason = new Map<number, HistoryRecordLike[]>();
  for (const record of input.records) {
    const season = Number(record.season_number) || 0;
    const list = bySeason.get(season) ?? [];
    list.push(record);
    bySeason.set(season, list);
  }

  const seasons = [...bySeason.keys()].sort((a, b) => b - a);
  for (const season of seasons) {
    const group = [...(bySeason.get(season) ?? [])].sort(
      (a, b) =>
        HISTORY_KIND_RANK[normalizeHistoryKind(a.kind) ?? "other"] -
        HISTORY_KIND_RANK[normalizeHistoryKind(b.kind) ?? "other"]
    );
    lines.push("", `**Season ${season}**`);
    for (const record of group) lines.push(historyRecordLine(record));
  }
  return clipLines(lines, 1900);
}

export interface CoachProfileLike {
  offense_scheme?: string | null;
  defense_scheme?: string | null;
  notes?: string | null;
}

export interface CoachPanelEntry {
  discordId: string;
  name: string;
  roleLabel: string;
  team: string | null;
  profile?: CoachProfileLike | null;
}

/** Text of the public coach profile panel. */
export function coachPanelText(input: {
  dynastyName: string;
  coaches: CoachPanelEntry[];
  careers: CareerLike[];
}): string {
  const lines = [`🎓 **${input.dynastyName} — coach profiles**`];
  if (input.coaches.length === 0) {
    lines.push("", "No active coaches yet. Coaches can join with `/dynasty join`.");
    return lines.join("\n");
  }

  const totals = summarizeCareers(input.careers);
  for (const coach of input.coaches) {
    const team = coach.team?.trim() || "No team yet";
    lines.push("", `**${coach.name}** · ${team} · ${coach.roleLabel}`);
    const scheme = [
      coach.profile?.offense_scheme ? `Off: ${coach.profile.offense_scheme}` : "",
      coach.profile?.defense_scheme ? `Def: ${coach.profile.defense_scheme}` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    if (scheme) lines.push(scheme);
    const career = totals.get(coach.discordId);
    if (career) {
      const bits = [careerRecordLabel(career.wins, career.losses, career.titles)];
      if (career.teams.length > 0) bits.push(career.teams.join(", "));
      if (career.seasons.length > 0) bits.push(career.seasons.join(", "));
      lines.push(`Career: ${bits.join(" · ")}`);
    }
    const notes = cleanLeagueText(coach.profile?.notes, 200);
    if (notes) lines.push(`Notes: ${notes}`);
  }
  return clipLines(lines, 1900);
}
