// src/lib/dynasty/notification-tools.ts
//
// Pure helpers for /teamnotifications: counts and outcomes, repeated-failure
// alerts, and the CSV export. No database imports, so the unit tests can run
// them with plain Node.

export interface NotificationLogLike {
  id?: string;
  created_at: string;
  kind: string;
  category: string;
  target?: string | null;
  status: string;
  error?: string | null;
  summary?: string | null;
  related_kind?: string | null;
  related_id?: string | null;
}

export const NOTIFICATION_CATEGORY_LABELS: Record<string, string> = {
  results: "Final scores",
  advance: "Week advances",
  playoffs: "Playoff and season",
  matchups: "Game-time requests",
  notifications_test: "Test announcements",
  dispute_dm: "Dispute DMs",
};

export function notificationCategoryLabel(category: string): string {
  return NOTIFICATION_CATEGORY_LABELS[category] ?? category;
}

export interface NotificationCategoryStats {
  category: string;
  label: string;
  total: number;
  sent: number;
  failed: number;
  skipped: number;
  lastFailureAt: string | null;
}

export interface NotificationStats {
  total: number;
  sent: number;
  failed: number;
  skipped: number;
  /** Failed / (sent + failed), 0 when nothing was sent or failed. */
  failureRate: number;
  channel: number;
  dm: number;
  byCategory: NotificationCategoryStats[];
}

export function notificationStats(rows: NotificationLogLike[]): NotificationStats {
  const stats: NotificationStats = {
    total: rows.length,
    sent: 0,
    failed: 0,
    skipped: 0,
    failureRate: 0,
    channel: 0,
    dm: 0,
    byCategory: [],
  };
  const byCategory = new Map<string, NotificationCategoryStats>();

  for (const row of rows) {
    if (row.kind === "dm") stats.dm += 1;
    else stats.channel += 1;
    if (row.status === "sent") stats.sent += 1;
    else if (row.status === "failed") stats.failed += 1;
    else stats.skipped += 1;

    const entry =
      byCategory.get(row.category) ??
      {
        category: row.category,
        label: notificationCategoryLabel(row.category),
        total: 0,
        sent: 0,
        failed: 0,
        skipped: 0,
        lastFailureAt: null,
      };
    entry.total += 1;
    if (row.status === "sent") entry.sent += 1;
    else if (row.status === "failed") {
      entry.failed += 1;
      if (!entry.lastFailureAt || row.created_at > entry.lastFailureAt) {
        entry.lastFailureAt = row.created_at;
      }
    } else entry.skipped += 1;
    byCategory.set(row.category, entry);
  }

  const attempts = stats.sent + stats.failed;
  stats.failureRate = attempts > 0 ? stats.failed / attempts : 0;
  stats.byCategory = [...byCategory.values()].sort(
    (a, b) => b.failed - a.failed || b.total - a.total || a.category.localeCompare(b.category)
  );
  return stats;
}

export interface NotificationAlert {
  key: string;
  /** "category" or "error" */
  group: string;
  label: string;
  failures: number;
  total: number;
  lastFailureAt: string | null;
  message: string;
}

/**
 * Finds repeated failures in recent history: any category with at least
 * `minFailures` failed sends, and any identical error text seen at least
 * `minFailures` times. Worst first.
 */
export function notificationAlerts(
  rows: NotificationLogLike[],
  options?: { minFailures?: number }
): NotificationAlert[] {
  const minFailures = Math.max(2, options?.minFailures ?? 2);
  const alerts: NotificationAlert[] = [];

  const grouped = new Map<
    string,
    { failures: number; total: number; lastFailureAt: string | null }
  >();
  for (const row of rows) {
    const key = `${row.kind}:${row.category}`;
    const entry = grouped.get(key) ?? { failures: 0, total: 0, lastFailureAt: null };
    entry.total += 1;
    if (row.status === "failed") {
      entry.failures += 1;
      if (!entry.lastFailureAt || row.created_at > entry.lastFailureAt) {
        entry.lastFailureAt = row.created_at;
      }
    }
    grouped.set(key, entry);
  }
  for (const [key, entry] of grouped) {
    if (entry.failures < minFailures) continue;
    const [kind, category] = key.split(":");
    const where = kind === "dm" ? "direct messages" : "channel posts";
    alerts.push({
      key,
      group: "category",
      label: `${notificationCategoryLabel(category)} (${where})`,
      failures: entry.failures,
      total: entry.total,
      lastFailureAt: entry.lastFailureAt,
      message: `${entry.failures} failed of ${entry.total} ${where}`,
    });
  }

  const errors = new Map<
    string,
    { failures: number; total: number; lastFailureAt: string | null; sample: string }
  >();
  for (const row of rows) {
    if (row.status !== "failed") continue;
    const text = (row.error ?? "Unknown Discord error").replace(/\s+/g, " ").trim().slice(0, 160);
    const key = text.toLowerCase();
    const entry = errors.get(key) ?? {
      failures: 0,
      total: 0,
      lastFailureAt: null,
      sample: text,
    };
    entry.failures += 1;
    entry.total += 1;
    if (!entry.lastFailureAt || row.created_at > entry.lastFailureAt) {
      entry.lastFailureAt = row.created_at;
    }
    errors.set(key, entry);
  }
  for (const [key, entry] of errors) {
    if (entry.failures < minFailures) continue;
    alerts.push({
      key: `error:${key}`,
      group: "error",
      label: "Repeated error",
      failures: entry.failures,
      total: entry.total,
      lastFailureAt: entry.lastFailureAt,
      message: `"${entry.sample.slice(0, 80)}" happened ${entry.failures} times`,
    });
  }

  alerts.sort(
    (a, b) =>
      b.failures - a.failures ||
      (b.lastFailureAt ?? "").localeCompare(a.lastFailureAt ?? "") ||
      a.group.localeCompare(b.group)
  );
  return alerts;
}

const CSV_COLUMNS = [
  "id",
  "created_at",
  "kind",
  "category",
  "status",
  "target",
  "error",
  "summary",
  "related_kind",
  "related_id",
] as const;

function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** The notification history as CSV text, newest row first as given. */
export function notificationCsv(rows: NotificationLogLike[], maxRows = 1000): string {
  const lines = [CSV_COLUMNS.join(",")];
  for (const row of rows.slice(0, maxRows)) {
    lines.push(
      CSV_COLUMNS.map((column) =>
        csvCell((row as unknown as Record<string, unknown>)[column])
      ).join(",")
    );
  }
  return lines.join("\n");
}

// ─── Retention ──────────────────────────────────────────────────────────

export const NOTIFICATION_RETENTION_DEFAULT_DAYS = 90;
export const NOTIFICATION_RETENTION_MAX_DAYS = 365;

/** Days of notification history to keep for a dynasty (1–365, default 90). */
export function readNotificationRetentionDays(
  settings: Record<string, unknown> | null | undefined
): number {
  const raw = settings?.notification_retention_days;
  const value = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  if (!Number.isInteger(value) || value < 1) return NOTIFICATION_RETENTION_DEFAULT_DAYS;
  return Math.min(value, NOTIFICATION_RETENTION_MAX_DAYS);
}

/** Dynasty settings with the notification retention length saved. */
export function notificationRetentionSettings(
  settings: Record<string, unknown> | null | undefined,
  days: number
): Record<string, unknown> {
  const safe = Math.max(1, Math.min(Math.trunc(days), NOTIFICATION_RETENTION_MAX_DAYS));
  return { ...(settings ?? {}), notification_retention_days: safe };
}

/** ISO cutoff: rows created before this are older than `days` days. */
export function notificationRetentionCutoffIso(days: number, now: Date = new Date()): string {
  const safe = Math.max(1, Math.trunc(days));
  return new Date(now.getTime() - safe * 86400000).toISOString();
}

// ─── Incident timeline ──────────────────────────────────────────────────

export interface NotificationIncident {
  startedAt: string;
  endedAt: string;
  failures: number;
  categories: string[];
  errors: string[];
  recovery: {
    at: string;
    category: string;
    kind: string;
    delayMinutes: number;
  } | null;
}

export interface NotificationTimeline {
  incidents: NotificationIncident[];
  failures: number;
  recovered: number;
  unrecovered: number;
}

/**
 * Groups failed notifications into incidents: consecutive failures no more than
 * `gapMinutes` apart (default 60) belong to one incident. For each incident the
 * recovery is the first successful send at or after the last failure, with the
 * wait in minutes. Rows may arrive in any order.
 */
export function notificationTimeline(
  rows: NotificationLogLike[],
  options?: { gapMinutes?: number }
): NotificationTimeline {
  const gapMs = Math.max(1, options?.gapMinutes ?? 60) * 60000;
  const sorted = [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const incidents: NotificationIncident[] = [];

  type Working = {
    startedAt: string;
    endedAt: string;
    failures: number;
    categories: Set<string>;
    errors: Set<string>;
  };
  let current: Working | null = null;
  const flush = () => {
    if (!current) return;
    incidents.push({
      startedAt: current.startedAt,
      endedAt: current.endedAt,
      failures: current.failures,
      categories: [...current.categories],
      errors: [...current.errors],
      recovery: null,
    });
    current = null;
  };

  for (const row of sorted) {
    if (row.status !== "failed") continue;
    const at = Date.parse(row.created_at);
    if (!Number.isFinite(at)) continue;
    const error = (row.error ?? "Unknown Discord error").replace(/\s+/g, " ").trim().slice(0, 160);
    if (current && at - Date.parse(current.endedAt) <= gapMs) {
      current.endedAt = row.created_at;
      current.failures += 1;
      current.categories.add(row.category);
      current.errors.add(error);
    } else {
      flush();
      current = {
        startedAt: row.created_at,
        endedAt: row.created_at,
        failures: 1,
        categories: new Set([row.category]),
        errors: new Set([error]),
      };
    }
  }
  flush();

  for (const incident of incidents) {
    const ended = Date.parse(incident.endedAt);
    const recovered = sorted.find(
      (row) => row.status === "sent" && Date.parse(row.created_at) >= ended
    );
    if (recovered) {
      incident.recovery = {
        at: recovered.created_at,
        category: recovered.category,
        kind: recovered.kind,
        delayMinutes: Math.max(
          0,
          Math.round((Date.parse(recovered.created_at) - ended) / 60000)
        ),
      };
    }
  }

  return {
    incidents,
    failures: incidents.reduce((sum, incident) => sum + incident.failures, 0),
    recovered: incidents.filter((incident) => incident.recovery !== null).length,
    unrecovered: incidents.filter((incident) => incident.recovery === null).length,
  };
}
