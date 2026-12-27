// src/lib/dynasty/recovery-tools.ts
//
// Pure helpers for /database-recovery (batch 1 extras):
//   /database-recovery verify    check dynasty data for problems
//   /database-recovery restore   restore dynasty data from a saved backup
//
// No database calls here — the commands and store.ts own the reads and writes.
// Kept free of runtime imports so the unit tests run under plain Node.

export const BACKUP_SNAPSHOT_VERSION = 1;

export interface BackupSnapshot {
  version: number;
  takenAt: string | null;
  dynasty: Record<string, unknown> & { id: string };
  teams: Record<string, unknown>[];
  coaches: Record<string, unknown>[];
  ready: Record<string, unknown>[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Checks a saved backup snapshot before anything is written. A snapshot must
 * carry its dynasty row, teams, coaches and ready rows, and every coach must
 * hold a team that is in the snapshot.
 */
export function parseBackupSnapshot(
  raw: unknown,
  expectedDynastyId?: string | null
): { ok: true; value: BackupSnapshot } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: "The snapshot is not a readable object." };

  const version = Number(raw.version ?? 0);
  if (version !== BACKUP_SNAPSHOT_VERSION) {
    return {
      ok: false,
      error: `Snapshot version ${version || "unknown"} is not supported (expected ${BACKUP_SNAPSHOT_VERSION}).`,
    };
  }

  if (!isRecord(raw.dynasty) || typeof raw.dynasty.id !== "string" || !raw.dynasty.id) {
    return { ok: false, error: "The snapshot has no dynasty row." };
  }
  if (expectedDynastyId && raw.dynasty.id !== expectedDynastyId) {
    return { ok: false, error: "This backup belongs to a different dynasty." };
  }

  if (!Array.isArray(raw.teams) || !Array.isArray(raw.coaches) || !Array.isArray(raw.ready)) {
    return { ok: false, error: "The snapshot is missing its teams, coaches or ready list." };
  }

  const teams = raw.teams;
  const coaches = raw.coaches;
  const ready = raw.ready;

  const teamIds = new Set<string>();
  for (const team of teams) {
    if (!isRecord(team) || typeof team.id !== "string" || typeof team.name !== "string") {
      return { ok: false, error: "A team row in the snapshot is not valid." };
    }
    teamIds.add(team.id);
  }
  for (const coach of coaches) {
    if (
      !isRecord(coach) ||
      typeof coach.id !== "string" ||
      typeof coach.discord_id !== "string"
    ) {
      return { ok: false, error: "A coach row in the snapshot is not valid." };
    }
    if (typeof coach.team_id === "string" && coach.team_id && !teamIds.has(coach.team_id)) {
      return { ok: false, error: "A coach in the snapshot holds a team that is not in it." };
    }
  }
  for (const row of ready) {
    if (
      !isRecord(row) ||
      typeof row.discord_id !== "string" ||
      typeof row.season_number !== "number" ||
      typeof row.week !== "number" ||
      typeof row.phase !== "string"
    ) {
      return { ok: false, error: "A ready row in the snapshot is not valid." };
    }
  }

  return {
    ok: true,
    value: {
      version,
      takenAt: typeof raw.taken_at === "string" ? raw.taken_at : null,
      dynasty: raw.dynasty as BackupSnapshot["dynasty"],
      teams: teams as Record<string, unknown>[],
      coaches: coaches as Record<string, unknown>[],
      ready: ready as Record<string, unknown>[],
    },
  };
}

export interface VerifyTeam {
  id: string;
  name: string;
}

export interface VerifyCoach {
  id: string;
  discord_id: string;
  display_name: string | null;
  team_id: string | null;
  status: string;
  role?: string;
  joined_at?: string | null;
}

export interface VerifyReadyRow {
  season_number: number;
  week: number;
  phase: string;
}

export interface VerifyDynastyInput {
  dynasty: {
    name: string;
    max_teams: number;
    season_number: number;
    week: number;
    phase: string;
  };
  teams: VerifyTeam[];
  coaches: VerifyCoach[];
  ready?: VerifyReadyRow[];
}

export interface VerifyDynastyResult {
  ok: boolean;
  issues: string[];
  notes: string[];
  stats: {
    teams: number;
    coaches: number;
    activeCoaches: number;
    claimedTeams: number;
    activeCommissioners: number;
  };
}

/**
 * Inconsistent team claims, same rules as /teams repair: a holder of a team
 * that is no longer registered, an inactive coach still holding a team, and a
 * second active holder of the same team (the coach who joined first keeps it).
 * Copied here instead of imported, so this module has no runtime imports and
 * runs under plain Node in the tests.
 */
function claimIssueDetails(teams: VerifyTeam[], coaches: VerifyCoach[]): string[] {
  const teamById = new Map(teams.map((team) => [team.id, team]));
  const labelOf = (coach: VerifyCoach) =>
    coach.display_name?.trim() || `<@${coach.discord_id}>`;
  const details: string[] = [];
  const holdersByTeam = new Map<string, VerifyCoach[]>();

  for (const coach of coaches) {
    if (!coach.team_id) continue;
    const label = labelOf(coach);
    const team = teamById.get(coach.team_id);
    if (!team) {
      details.push(`${label} holds a team that is no longer registered`);
      continue;
    }
    if (coach.status !== "active") {
      details.push(
        `${label} is ${coach.status || "inactive"} but still holds ${team.name}`
      );
      continue;
    }
    const list = holdersByTeam.get(team.id) ?? [];
    list.push(coach);
    holdersByTeam.set(team.id, list);
  }

  for (const [teamId, list] of holdersByTeam) {
    if (list.length < 2) continue;
    const team = teamById.get(teamId);
    if (!team) continue;
    const sorted = [...list].sort(
      (a, b) =>
        (a.joined_at ?? "").localeCompare(b.joined_at ?? "") || a.id.localeCompare(b.id)
    );
    const keep = sorted[0];
    for (const extra of sorted.slice(1)) {
      details.push(`${labelOf(extra)} also holds ${team.name}; ${labelOf(keep)} keeps it`);
    }
  }

  return details;
}

/**
 * Checks one dynasty's saved data for problems: no teams, more teams than the
 * team limit, duplicate names, no active commissioner, inconsistent team
 * claims, stale ready marks. Returns problems (issues) apart from harmless
 * notes (open teams, coaches without a team).
 */
export function verifyDynastyData(input: VerifyDynastyInput): VerifyDynastyResult {
  const issues: string[] = [];
  const notes: string[] = [];
  const active = input.coaches.filter((coach) => coach.status === "active");

  if (input.teams.length === 0) {
    issues.push("No teams are registered. Add them with `/teams sync` or `/teams setup`.");
  }
  if (input.dynasty.max_teams > 0 && input.teams.length > input.dynasty.max_teams) {
    issues.push(
      `There are ${input.teams.length} teams but the team limit is ${input.dynasty.max_teams}.`
    );
  }

  const seenNames = new Set<string>();
  for (const team of input.teams) {
    const key = team.name.trim().toLowerCase();
    if (seenNames.has(key)) {
      issues.push(`Two teams share the name "${team.name}".`);
    } else {
      seenNames.add(key);
    }
  }

  const commissioners = active.filter((coach) => coach.role === "commissioner").length;
  if (commissioners === 0 && input.coaches.length > 0) {
    issues.push("No active commissioner is on the coach list.");
  }
  if (input.coaches.length === 0) {
    notes.push("No coaches have joined yet.");
  }

  for (const detail of claimIssueDetails(input.teams, input.coaches)) {
    issues.push(detail);
  }

  const claimed = new Set(
    active.map((coach) => coach.team_id).filter((id): id is string => !!id)
  );
  const unassigned = active.filter((coach) => !coach.team_id).length;
  if (unassigned > 0) {
    notes.push(`${unassigned} active coach${unassigned === 1 ? "" : "es"} hold no team.`);
  }
  const openTeams = input.teams.filter((team) => !claimed.has(team.id)).length;
  if (openTeams > 0 && input.teams.length > 0) {
    notes.push(`${openTeams} team${openTeams === 1 ? " is" : "s are"} open.`);
  }

  if (input.ready && input.ready.length > 0) {
    const current = input.ready.filter(
      (row) =>
        row.season_number === input.dynasty.season_number &&
        row.week === input.dynasty.week &&
        row.phase === input.dynasty.phase
    ).length;
    const older = input.ready.length - current;
    if (older > 0) {
      notes.push(`${older} ready mark${older === 1 ? " is" : "s are"} from earlier weeks or phases.`);
    }
  }

  return {
    ok: issues.length === 0,
    issues,
    notes,
    stats: {
      teams: input.teams.length,
      coaches: input.coaches.length,
      activeCoaches: active.length,
      claimedTeams: claimed.size,
      activeCommissioners: commissioners,
    },
  };
}
