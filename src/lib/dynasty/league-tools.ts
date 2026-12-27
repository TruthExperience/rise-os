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

// ─── Batch 7: score reports, panels, rankings, audits ────────────────────

export const REPORT_SCORE_MAX = 500;
export const REPORT_NOTE_MAX = 300;

export type ScoreReportStatus = "pending" | "approved" | "rejected";

export const SCORE_REPORT_STATUS_LABEL: Record<ScoreReportStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

/** `R-001` for report number 1. */
export function formatReportNumber(value: number): string {
  return `R-${String(Math.max(1, Math.trunc(value))).padStart(3, "0")}`;
}

/** Report number from `R-001`, `r-1` or `1`, or null when unreadable. */
export function parseReportNumber(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isInteger(raw) && raw >= 1 ? raw : null;
  if (typeof raw !== "string") return null;
  const match = /^(?:r[-\s]?)?(\d{1,6})$/i.exec(raw.trim());
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isInteger(value) && value >= 1 ? value : null;
}

export function scoreReportStatusLabel(status: unknown): string {
  return SCORE_REPORT_STATUS_LABEL[status as ScoreReportStatus] ?? "Pending";
}

export interface StandingLineInput {
  name: string;
  abbreviation?: string | null;
  wins?: number | null;
  losses?: number | null;
  championships?: number | null;
}

/** Team rows best record first: most wins, then fewest losses, then name. */
export function sortStandingRows<T extends { name: string; wins?: number | null; losses?: number | null }>(
  rows: T[]
): T[] {
  return [...rows].sort(
    (a, b) =>
      (b.wins ?? 0) - (a.wins ?? 0) ||
      (a.losses ?? 0) - (b.losses ?? 0) ||
      a.name.localeCompare(b.name)
  );
}

/** `Alabama (ALA) — 12–1 · 2 🏆` for one standings row. */
export function standingLine(row: StandingLineInput): string {
  const abbr = row.abbreviation ? ` (${row.abbreviation})` : "";
  const record = `${row.wins ?? 0}–${row.losses ?? 0}`;
  const titles = row.championships && row.championships > 0 ? ` · ${row.championships} 🏆` : "";
  return `${row.name}${abbr} — ${record}${titles}`;
}

export interface RankingsRow {
  name: string;
  wins?: number | null;
  losses?: number | null;
}

/** Text of the public rankings panel: official Top 25 (CFB) or league rankings. */
export function rankingsPanelText(input: {
  dynastyName: string;
  isCfb: boolean;
  rows: RankingsRow[];
  fromSavedList: boolean;
}): string {
  const title = input.isCfb ? "official Top 25" : "official league rankings";
  const lines = [
    input.isCfb
      ? `🏈 **${input.dynastyName} — ${title}**`
      : `🏆 **${input.dynastyName} — ${title}**`,
  ];
  if (input.rows.length === 0) {
    lines.push(
      "",
      "No rankings to publish yet.",
      "Staff can set a list with `/dynasty rankings` or add teams and results in the app."
    );
    return lines.join("\n");
  }
  lines.push("");
  input.rows.forEach((row, index) => {
    const hasRecord = typeof row.wins === "number" || typeof row.losses === "number";
    lines.push(
      `${index + 1}. **${row.name}**${hasRecord ? ` — ${row.wins ?? 0}–${row.losses ?? 0}` : ""}`
    );
  });
  lines.push(
    "",
    input.fromSavedList
      ? "Published from `/dynasty rankings`."
      : "Published from team records in Rise OS."
  );
  return clipLines(lines, 1900);
}

/** Text of the public competition panel. */
export function competitionPanelText(input: {
  dynastyName: string;
  stateLabel: string;
  standings: StandingLineInput[];
  rankings: string[];
  bubble: string[];
  champion?: { season: number; team: string; record?: string | null } | null;
  maxStandings?: number;
}): string {
  const lines = [`🏆 **${input.dynastyName} — competition**`, `**State** — ${input.stateLabel}`];
  if (input.champion) {
    const record = input.champion.record ? ` (${input.champion.record})` : "";
    lines.push(`**Reigning champion** — ${input.champion.team}${record} · Season ${input.champion.season}`);
  }
  if (input.rankings.length > 0) {
    lines.push("", "**Rankings**");
    input.rankings.forEach((team, index) => lines.push(`${index + 1}. ${team}`));
  }
  const sorted = sortStandingRows(input.standings);
  if (sorted.length > 0) {
    const limit = input.maxStandings ?? 15;
    lines.push("", "**Standings**");
    sorted.slice(0, limit).forEach((row, index) => lines.push(`${index + 1}. ${standingLine(row)}`));
    if (sorted.length > limit) lines.push(`…and ${sorted.length - limit} more teams.`);
  }
  if (input.bubble.length > 0) lines.push("", `🫧 **On the bubble** — ${input.bubble.join(", ")}`);
  if (sorted.length === 0 && input.rankings.length === 0) {
    lines.push("", "No teams or rankings recorded yet.");
  }
  lines.push("", "Refresh with `/league panel`.");
  return clipLines(lines, 1900);
}

export interface ScoreReportLike {
  report_number: number;
  week: number;
  home_team: string;
  away_team: string;
  home_score: number;
  away_score: number;
  status: string;
  notes?: string | null;
  submitted_by_name?: string | null;
  reviewed_by_name?: string | null;
  review_note?: string | null;
}

/** One score report in readable form. */
export function scoreReportText(dynastyName: string, report: ScoreReportLike): string {
  const lines = [
    `📝 **${dynastyName} — score report ${formatReportNumber(report.report_number)}**`,
    `**Status** — ${scoreReportStatusLabel(report.status)}`,
    `**Week** — ${report.week}`,
    `**Game** — ${report.home_team} ${report.home_score}–${report.away_score} ${report.away_team}`,
  ];
  if (report.submitted_by_name) lines.push(`**Submitted by** — ${report.submitted_by_name}`);
  if (report.notes) lines.push(`**Notes** — ${report.notes}`);
  if (report.reviewed_by_name) lines.push(`**Reviewed by** — ${report.reviewed_by_name}`);
  if (report.review_note) lines.push(`**Review note** — ${report.review_note}`);
  return lines.join("\n");
}

// ─── Roster audit helpers ────────────────────────────────────────────────

const CLASS_YEAR_OK =
  /^(r[-\s]?)?(freshman|frosh|fr|rf|rsf|sophomore|so|rso|junior|jr|rjr|senior|sr|rsr|graduate|grad|gr)$/i;

/** True when a class-year string is one the development rules read. */
export function isReadableClassYear(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const cleaned = value.trim().replace(/\./g, "").replace(/\s+/g, "-").toLowerCase();
  if (!cleaned) return false;
  return CLASS_YEAR_OK.test(cleaned);
}

export interface AuditPlayer {
  name: string;
  position: string | null;
  ovr: number | null;
  dev_trait: string | null;
  class_year: string | null;
  franchise_id: string | null;
}

export interface RosterAuditSummary {
  total: number;
  missingOvr: number;
  missingPosition: number;
  missingClassYear: number;
  unknownClassYear: number;
  missingDevTrait: number;
  duplicateNames: number;
}

export interface RosterAuditTeamSummary extends RosterAuditSummary {
  franchiseId: string | null;
}

/** Counts data gaps in a roster: totals and per-team rows, worst first. */
export function auditRoster(players: AuditPlayer[]): {
  total: RosterAuditSummary;
  teams: RosterAuditTeamSummary[];
} {
  const empty = (franchiseId: string | null): RosterAuditTeamSummary => ({
    franchiseId,
    total: 0,
    missingOvr: 0,
    missingPosition: 0,
    missingClassYear: 0,
    unknownClassYear: 0,
    missingDevTrait: 0,
    duplicateNames: 0,
  });
  const total = empty(null);
  const teams = new Map<string | null, RosterAuditTeamSummary>();
  const namesByTeam = new Map<string | null, Map<string, number>>();

  for (const player of players) {
    const id = player.franchise_id ?? null;
    const team = teams.get(id) ?? empty(id);
    for (const summary of [total, team] as RosterAuditSummary[]) {
      summary.total += 1;
      if (player.ovr == null) summary.missingOvr += 1;
      if (!player.position || !player.position.trim()) summary.missingPosition += 1;
      if (!player.class_year || !player.class_year.trim()) summary.missingClassYear += 1;
      else if (!isReadableClassYear(player.class_year)) summary.unknownClassYear += 1;
      if (!player.dev_trait || !player.dev_trait.trim()) summary.missingDevTrait += 1;
    }
    const key = (player.name ?? "").trim().toLowerCase();
    const counts = namesByTeam.get(id) ?? new Map<string, number>();
    counts.set(key, (counts.get(key) ?? 0) + 1);
    namesByTeam.set(id, counts);
    teams.set(id, team);
  }

  for (const [id, counts] of namesByTeam) {
    let duplicates = 0;
    for (const count of counts.values()) {
      if (count > 1) duplicates += count;
    }
    if (duplicates === 0) continue;
    total.duplicateNames += duplicates;
    const team = teams.get(id);
    if (team) team.duplicateNames += duplicates;
  }

  const gapScore = (row: RosterAuditSummary) =>
    row.missingOvr + row.missingPosition + row.missingClassYear + row.unknownClassYear + row.duplicateNames;
  const teamList = [...teams.values()].sort(
    (a, b) => gapScore(b) - gapScore(a) || b.total - a.total || (a.franchiseId ?? "").localeCompare(b.franchiseId ?? "")
  );
  return { total, teams: teamList };
}

// ─── Player history audit helpers ────────────────────────────────────────

export interface HistoryAuditInput {
  currentSeason: number;
  drafts: { id: string; season_number: number; status: string }[];
  picks: { player_name: string; position?: string | null }[];
  history: { kind: string; season_number: number; label?: string | null; team: string }[];
  devAppliedBySeason: Record<string, number>;
  developmentRows: number;
}

export interface HistoryAuditSummary {
  drafts: number;
  openDrafts: number;
  draftPicks: number;
  picksMissingPosition: number;
  records: number;
  champions: number;
  awards: number;
  awardsList: { season: number; label: string; team: string }[];
  seasonsMissingChampion: number[];
  developmentRows: number;
  appliedBySeason: { season: number; players: number }[];
}

/** Checks recorded player history: drafts, awards, champions and applied growth. */
export function auditPlayerHistory(input: HistoryAuditInput): HistoryAuditSummary {
  const championsBySeason = new Set<number>();
  let champions = 0;
  const awardsList: { season: number; label: string; team: string }[] = [];

  for (const record of input.history) {
    const kind = normalizeHistoryKind(record.kind) ?? "other";
    const season = Number(record.season_number) || 0;
    if (kind === "champion") {
      champions += 1;
      championsBySeason.add(season);
    } else if (kind === "award") {
      awardsList.push({
        season,
        label: (record.label ?? "").trim() || "Award",
        team: record.team,
      });
    }
  }
  awardsList.sort((a, b) => b.season - a.season || a.label.localeCompare(b.label) || a.team.localeCompare(b.team));

  const seasonsMissingChampion: number[] = [];
  const lastDone = Math.max(0, Math.trunc(input.currentSeason) - 1);
  for (let season = 1; season <= lastDone; season += 1) {
    if (!championsBySeason.has(season)) seasonsMissingChampion.push(season);
  }

  const appliedBySeason = Object.entries(input.devAppliedBySeason)
    .map(([season, players]) => ({ season: Number(season), players: Number(players) || 0 }))
    .filter((row) => Number.isFinite(row.season) && row.players > 0)
    .sort((a, b) => b.season - a.season);

  return {
    drafts: input.drafts.length,
    openDrafts: input.drafts.filter((draft) => draft.status === "open").length,
    draftPicks: input.picks.length,
    picksMissingPosition: input.picks.filter((pick) => !pick.position || !pick.position.trim()).length,
    records: input.history.length,
    champions,
    awards: awardsList.length,
    awardsList,
    seasonsMissingChampion,
    developmentRows: input.developmentRows,
    appliedBySeason,
  };
}

// ─── Batch 8: schedule generation and audit helpers ──────────────────────

export interface RoundRobinGame {
  week: number;
  homeTeamId: string;
  awayTeamId: string;
}

/** Weeks a single round-robin needs so no team plays twice in one week. */
export function minimumScheduleWeeks(teamCount: number): number {
  if (teamCount < 2) return 0;
  return teamCount % 2 === 0 ? teamCount - 1 : teamCount;
}

/**
 * A balanced no-rematch round-robin: every pair meets once, each team plays at
 * most once a week, and home games are shared as evenly as the draw allows.
 * `weeks` spreads the rounds across more weeks; fewer weeks than
 * minimumScheduleWeeks returns [].
 */
export function roundRobinSchedule(
  teamIds: string[],
  options: { startWeek?: number; weeks?: number } = {}
): RoundRobinGame[] {
  const ids = teamIds.filter((id) => typeof id === "string" && id.length > 0);
  const unique = Array.from(new Set(ids));
  const count = unique.length;
  const rounds = minimumScheduleWeeks(count);
  if (rounds === 0) return [];

  const startWeek = Number.isInteger(options.startWeek) ? (options.startWeek as number) : 0;
  const weeks = options.weeks === undefined ? rounds : options.weeks;
  if (!Number.isInteger(weeks) || weeks < rounds) return [];

  const circle: (string | null)[] = [...unique];
  if (count % 2 === 1) circle.push(null);
  const size = circle.length;
  const homeCount = new Map<string, number>(unique.map((id) => [id, 0]));
  const games: RoundRobinGame[] = [];
  let arrangement = [...circle];

  for (let round = 0; round < rounds; round += 1) {
    const week =
      startWeek +
      (rounds === 1 ? 0 : Math.round((round * (weeks - 1)) / (rounds - 1)));
    for (let pair = 0; pair < size / 2; pair += 1) {
      const a = arrangement[pair];
      const b = arrangement[size - 1 - pair];
      if (!a || !b || a === b) continue;
      const homeA = homeCount.get(a) ?? 0;
      const homeB = homeCount.get(b) ?? 0;
      const aHome =
        homeA < homeB ? true : homeB < homeA ? false : (round + pair) % 2 === 0;
      const home = aHome ? a : b;
      const away = aHome ? b : a;
      homeCount.set(home, (homeCount.get(home) ?? 0) + 1);
      games.push({ week, homeTeamId: home, awayTeamId: away });
    }
    // Keep the first team fixed and rotate the rest one place clockwise.
    const last = arrangement.pop() ?? null;
    arrangement.splice(1, 0, last);
  }

  return games;
}

export interface AuditScheduleGame {
  week: number;
  homeTeamId: string;
  awayTeamId: string;
  homeName: string;
  awayName: string;
  homeScore: number;
  awayScore: number;
  playedAt: string | null;
}

export interface ScheduleAudit {
  total: number;
  played: number;
  unplayed: number;
  weeks: { week: number; total: number; played: number }[];
  emptyWeeks: number[];
  doubleBooked: { week: number; name: string; count: number }[];
  rematches: { teams: string; count: number }[];
  ties: number;
}

const PLACEHOLDER_NAME = /^fcs(\s|$)/i;

/**
 * Checks a season's fixtures for structural problems: weeks with no games,
 * teams with two games in one week, repeated pairings and level scores.
 * FCS placeholder opponents are ignored for the twice-a-week and rematch
 * checks, because the game itself schedules them more than once.
 */
export function auditSeasonSchedule(
  games: AuditScheduleGame[],
  options: { firstWeek: number; lastWeek: number }
): ScheduleAudit {
  const playedOf = (game: AuditScheduleGame) =>
    game.playedAt !== null || game.homeScore > 0 || game.awayScore > 0;

  const weekTotals = new Map<number, { total: number; played: number }>();
  const appearances = new Map<number, Map<string, { name: string; count: number }>>();
  const pairings = new Map<string, { teams: string; count: number }>();
  let played = 0;
  let ties = 0;
  let unplayed = 0;

  for (const game of games) {
    const isPlayed = playedOf(game);
    if (isPlayed) played += 1;
    else unplayed += 1;

    const week = weekTotals.get(game.week) ?? { total: 0, played: 0 };
    week.total += 1;
    if (isPlayed) week.played += 1;
    weekTotals.set(game.week, week);

    if (isPlayed && game.homeScore === game.awayScore) ties += 1;

    const placeholder =
      PLACEHOLDER_NAME.test(game.homeName.trim()) || PLACEHOLDER_NAME.test(game.awayName.trim());
    if (placeholder) continue;

    const booked = appearances.get(game.week) ?? new Map<string, { name: string; count: number }>();
    for (const [id, name] of [
      [game.homeTeamId, game.homeName],
      [game.awayTeamId, game.awayName],
    ] as [string, string][]) {
      const current = booked.get(id) ?? { name, count: 0 };
      current.count += 1;
      booked.set(id, current);
    }
    appearances.set(game.week, booked);

    const [firstId, secondId, firstName, secondName] =
      game.homeTeamId.localeCompare(game.awayTeamId) <= 0
        ? [game.homeTeamId, game.awayTeamId, game.homeName, game.awayName]
        : [game.awayTeamId, game.homeTeamId, game.awayName, game.homeName];
    const key = `${firstId}:${secondId}`;
    const pair = pairings.get(key) ?? {
      teams: [firstName, secondName].sort((a, b) => a.localeCompare(b)).join(" vs "),
      count: 0,
    };
    pair.count += 1;
    pairings.set(key, pair);
  }

  const weeks = Array.from(weekTotals.entries())
    .map(([week, row]) => ({ week, ...row }))
    .sort((a, b) => a.week - b.week);

  const emptyWeeks: number[] = [];
  for (let week = options.firstWeek; week <= options.lastWeek; week += 1) {
    if (!weekTotals.has(week)) emptyWeeks.push(week);
  }

  const doubleBooked: { week: number; name: string; count: number }[] = [];
  for (const [week, booked] of appearances) {
    for (const entry of booked.values()) {
      if (entry.count > 1) doubleBooked.push({ week, name: entry.name, count: entry.count });
    }
  }
  doubleBooked.sort((a, b) => a.week - b.week || a.name.localeCompare(b.name));

  const rematches = Array.from(pairings.values())
    .filter((pair) => pair.count > 1)
    .sort((a, b) => b.count - a.count || a.teams.localeCompare(b.teams));

  return {
    total: games.length,
    played,
    unplayed,
    weeks,
    emptyWeeks,
    doubleBooked,
    rematches,
    ties,
  };
}

// ─── Batch 9: playoff qualification ─────────────────────────────────────

export interface QualifyStandingRow {
  franchiseId: string;
  name: string;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
  winPct: number;
}

export interface QualifyTeam {
  id: string;
  name: string;
  wins: number;
  losses: number;
  ties: number;
  winPct: number;
  tag: "conference" | "at-large";
  conference: string | null;
}

/**
 * Picks the playoff field: each conference's best team by record first, then
 * the best remaining teams by record, up to fieldSize. A team with no
 * conference — or a league with no conferences set — simply qualifies as
 * at-large. Ties break on point difference, points scored, then name.
 */
export function qualifyPlayoffTeams(input: {
  standings: QualifyStandingRow[];
  conferences: { franchiseId: string; conference: string | null }[];
  fieldSize: number;
}): QualifyTeam[] {
  const rank = (a: QualifyStandingRow, b: QualifyStandingRow) =>
    b.winPct - a.winPct ||
    b.pointsFor - b.pointsAgainst - (a.pointsFor - a.pointsAgainst) ||
    b.pointsFor - a.pointsFor ||
    a.name.localeCompare(b.name);
  const ranked = [...input.standings].sort(rank);

  const conferenceOf = new Map<string, string>();
  for (const entry of input.conferences) {
    const name = (entry.conference ?? "").replace(/\s+/g, " ").trim();
    if (entry.franchiseId && name) conferenceOf.set(entry.franchiseId, name);
  }

  const bestByConference = new Map<string, QualifyStandingRow>();
  for (const row of ranked) {
    const conference = conferenceOf.get(row.franchiseId);
    if (!conference) continue;
    const key = conference.toLowerCase();
    if (!bestByConference.has(key)) bestByConference.set(key, row);
  }
  const champions = [...bestByConference.values()].sort(rank);

  const size = Math.max(0, Math.trunc(input.fieldSize));
  const picked: QualifyTeam[] = [];
  const seen = new Set<string>();
  const add = (row: QualifyStandingRow, tag: QualifyTeam["tag"]) => {
    if (picked.length >= size || seen.has(row.franchiseId)) return;
    seen.add(row.franchiseId);
    picked.push({
      id: row.franchiseId,
      name: row.name,
      wins: row.wins,
      losses: row.losses,
      ties: row.ties,
      winPct: row.winPct,
      tag,
      conference: tag === "conference" ? conferenceOf.get(row.franchiseId) ?? null : null,
    });
  };
  for (const row of champions) add(row, "conference");
  for (const row of ranked) add(row, "at-large");
  return picked;
}
