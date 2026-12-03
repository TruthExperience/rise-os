// src/lib/dynasty/replay.ts
//
// What a confirmed scores preview writes, decided against what the app holds now.
//
// The plan was worked out from a picture when the preview printed it; by the time
// it comes back with `confirm:true` somebody may have recorded results the app
// now holds. A recorded result is the newer decision, so the plan never puts its
// own reading over it: it fills the fixtures that still have no result and names
// the ones it disagrees with instead.
//
// The decision is pure on purpose — the plan and the recorded rows go in, what to
// write and what to leave alone come out, with no database in sight — so the rule
// can be tested without one. lib/discord/commands/week.ts only reads and writes.

/** One fixture a scores preview planned to record. */
export interface PlannedScore {
  id: string;
  awayName: string;
  homeName: string;
  away: number;
  home: number;
}

/** What one fixture holds right now, as readRecordedResults returns it. */
export interface RecordedResult {
  homeScore: number;
  awayScore: number;
  playedAt: string | null;
}

export interface ScoreDecisions<T extends PlannedScore = PlannedScore> {
  /** Unplayed fixtures: the plan is the only result there is, so it is written. */
  write: T[];
  /** Recorded with exactly the plan's scores, so there is nothing to do. */
  agreed: T[];
  /** Recorded differently: the newer result stands and the plan is named. */
  left: { entry: T; recorded: RecordedResult }[];
  /** No longer on the calendar, so there is nothing to write for it. */
  missing: T[];
}

/**
 * A fixture counts as recorded the way the app counts it: a `played_at`, or any
 * score. `rise_os.games` stores scores as NOT NULL, so 0–0 with no date is the
 * same unplayed fixture the app's schedule reads.
 */
function isRecorded(result: RecordedResult): boolean {
  return result.playedAt !== null || result.homeScore > 0 || result.awayScore > 0;
}

export function decideScores<T extends PlannedScore>(
  planned: T[],
  recorded: Map<string, RecordedResult>
): ScoreDecisions<T> {
  const write: T[] = [];
  const agreed: T[] = [];
  const left: { entry: T; recorded: RecordedResult }[] = [];
  const missing: T[] = [];

  for (const entry of planned) {
    const result = recorded.get(entry.id);
    if (!result) {
      missing.push(entry);
      continue;
    }
    if (!isRecorded(result)) {
      write.push(entry);
      continue;
    }
    if (result.homeScore === entry.home && result.awayScore === entry.away) {
      agreed.push(entry);
      continue;
    }
    left.push({ entry, recorded: result });
  }

  return { write, agreed, left, missing };
}
