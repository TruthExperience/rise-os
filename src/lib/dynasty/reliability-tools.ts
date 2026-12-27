// src/lib/dynasty/reliability-tools.ts
//
// Pure summary of one coach's dispute history in a dynasty, for
// /reliability profile. No database imports, so the unit tests run it with
// plain Node.

export interface CoachDisputeLike {
  status: string;
  category: string;
  decided_at?: string | null;
}

export interface CoachDisputeSummary {
  total: number;
  open: number;
  assigned: number;
  resolved: number;
  dismissed: number;
  /** Resolved + dismissed: cases with a decision on record. */
  decided: number;
  byCategory: Record<string, number>;
  lastDecidedAt: string | null;
}

/**
 * Counts the disputes a coach filed in the dynasty's league, by status and
 * category. `decided` is the number of cases with an outcome on record; this
 * says nothing about who "won", because a decision is free text.
 */
export function summarizeCoachDisputes(rows: CoachDisputeLike[]): CoachDisputeSummary {
  const summary: CoachDisputeSummary = {
    total: rows.length,
    open: 0,
    assigned: 0,
    resolved: 0,
    dismissed: 0,
    decided: 0,
    byCategory: {},
    lastDecidedAt: null,
  };
  for (const row of rows) {
    if (row.status === "open") summary.open += 1;
    else if (row.status === "assigned") summary.assigned += 1;
    else if (row.status === "resolved") summary.resolved += 1;
    else if (row.status === "dismissed") summary.dismissed += 1;
    summary.byCategory[row.category] = (summary.byCategory[row.category] ?? 0) + 1;
    if (row.status === "resolved" || row.status === "dismissed") {
      summary.decided += 1;
      if (row.decided_at && (!summary.lastDecidedAt || row.decided_at > summary.lastDecidedAt)) {
        summary.lastDecidedAt = row.decided_at;
      }
    }
  }
  return summary;
}
