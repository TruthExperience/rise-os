"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ComplianceStatus =
  | "compliant"
  | "suspicious_dropout"
  | "mid_session_dropout"
  | "no_game_data"
  | "never_connected";

interface NearbyIncident {
  id: string;
  incidentType: string | null;
  createdAt: string;
  secondsFromDropout: number;
  lap: number | null;
}

interface ComplianceRecord {
  driverId: string;
  driverName: string;
  status: ComplianceStatus;
  score: number;
  sessionId: string | null;
  sessionUid: string | null;
  sessionType: string | null;
  track: string | null;
  startedAt: string | null;
  endedAt: string | null;
  lapCount: number;
  dropoutAt: string | null;
  dropoutReason: "stale_live" | "ended_early" | null;
  remainingSeconds: number | null;
  completedLaps: number | null;
  totalLaps: number | null;
  incidentNearby: NearbyIncident | null;
  reasons: string[];
}

interface ComplianceReport {
  leagueId: string;
  leagueName: string;
  roundId: string;
  roundName: string;
  roundNumber: number | null;
  raceTime: string;
  generatedAt: string;
  windowStart: string;
  windowEnd: string;
  counts: Record<ComplianceStatus, number>;
  averageScore: number;
  incidentsConsidered: number;
  records: ComplianceRecord[];
}

interface RoundSummary {
  id: string;
  roundNumber: number | null;
  seasonNumber: number | null;
  name: string;
  circuit: string | null;
  raceDate: string | null;
  raceTime: string;
  confirmedCount: number;
  isDue: boolean;
}

interface ComplianceResponse {
  leagues: Array<{ id: string; name: string }>;
  leagueId: string | null;
  rounds: RoundSummary[];
  selectedRoundId: string | null;
  report: ComplianceReport | null;
  upcoming: boolean;
  raceTime: string | null;
  roundName: string | null;
  serverTime: string;
}

const STATUS_LABELS: Record<ComplianceStatus, string> = {
  compliant: "Compliant",
  suspicious_dropout: "Suspicious dropout",
  mid_session_dropout: "Mid-session dropout",
  no_game_data: "No game data",
  never_connected: "Never connected",
};

const STATUS_STYLE: Record<ComplianceStatus, string> = {
  compliant: "bg-[#22C55E] text-black",
  suspicious_dropout: "bg-[#E8284A] text-white",
  mid_session_dropout: "bg-[#F2C94C] text-black",
  no_game_data: "bg-[#3B82F6] text-white",
  never_connected: "bg-[#1C2128] text-[#8B95A3] border border-[#262B33]",
};

const STATUS_ORDER: ComplianceStatus[] = [
  "compliant",
  "mid_session_dropout",
  "suspicious_dropout",
  "no_game_data",
  "never_connected",
];

function fmtDateTime(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function roundLabel(r: RoundSummary): string {
  const parts: string[] = [];
  if (r.seasonNumber !== null) parts.push(`S${r.seasonNumber}`);
  if (r.roundNumber !== null) parts.push(`R${String(r.roundNumber).padStart(2, "0")}`);
  const name = parts.length > 0 ? `${parts.join(" ")} · ${r.name}` : r.name;
  return `${name} · ${fmtDateTime(r.raceTime)}${r.isDue ? "" : " (upcoming)"}`;
}

function SummaryCard({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-md border border-[#262B33] bg-[#12161B] px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">{label}</div>
      <div className={`font-mono text-lg ${tone ?? "text-[#E7EAEE]"}`}>{value}</div>
    </div>
  );
}

export default function ComplianceDashboard() {
  const [data, setData] = useState<ComplianceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [leagueId, setLeagueId] = useState("");
  const [roundId, setRoundId] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (leagueId) params.set("league_id", leagueId);
    if (roundId) params.set("round_id", roundId);
    const url = `/api/pitboss/telemetry/compliance${params.toString() ? `?${params}` : ""}`;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(url, { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(json?.error ?? `Request failed (${res.status})`);
        } else {
          setError(null);
          const next = json as ComplianceResponse;
          setData(next);
          setLeagueId((current) => current || next.leagueId || "");
          setRoundId(next.selectedRoundId ?? "");
        }
      } catch {
        if (!cancelled) setError("Network error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [leagueId, roundId, refreshTick]);

  const leagues = data?.leagues ?? [];
  const rounds = data?.rounds ?? [];
  const report = data?.report ?? null;

  function selectLeague(id: string) {
    setLeagueId(id);
    setRoundId("");
  }

  function exportHref(format: "csv" | "json" | "pdf"): string {
    const params = new URLSearchParams();
    if (data?.leagueId) params.set("league_id", data.leagueId);
    if (data?.selectedRoundId) params.set("round_id", data.selectedRoundId);
    params.set("format", format);
    return `/api/pitboss/telemetry/compliance/export?${params.toString()}`;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
            Telemetry Compliance
          </h1>
          <p className="mt-1 font-mono text-xs text-[#5B6572]">
            Score each confirmed driver for a round session. Export the report as CSV, JSON or PDF.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/pitboss/telemetry"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            Telemetry sessions
          </Link>
          <Link
            href="/pitboss/race-director"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            Live Race Director
          </Link>
        </div>
      </div>

      {leagues.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          {leagues.length > 1 && (
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">League</span>
              <select
                value={leagueId}
                onChange={(e) => selectLeague(e.target.value)}
                className="rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE]"
              >
                {leagues.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="flex min-w-0 flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">Round</span>
            <select
              value={roundId}
              onChange={(e) => setRoundId(e.target.value)}
              disabled={rounds.length === 0}
              className="max-w-full rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE]"
            >
              {rounds.map((r) => (
                <option key={r.id} value={r.id}>
                  {roundLabel(r)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-[#5B1E2A] bg-[#1B1014] px-4 py-3 font-mono text-xs text-[#F2A0AE]">
          {error}
        </div>
      )}

      {loading && !data ? (
        <p className="font-mono text-sm text-[#5B6572]">Loading compliance data…</p>
      ) : leagues.length === 0 ? (
        <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-6 font-mono text-sm text-[#8B95A3]">
          You need steward or director access in a league to view telemetry compliance.
        </div>
      ) : rounds.length === 0 ? (
        <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-6 font-mono text-sm text-[#8B95A3]">
          No rounds with a posted race time yet. Post a round check-in first.
        </div>
      ) : data?.upcoming ? (
        <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-6 font-mono text-sm text-[#8B95A3]">
          {data.roundName ?? "This round"} has not started yet. Race start is{" "}
          {fmtDateTime(data.raceTime)}. Compliance scoring starts at race time.
        </div>
      ) : report ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-mono text-base uppercase tracking-wider text-[#E7EAEE]">
                {report.roundName}
              </h2>
              <p className="mt-1 font-mono text-xs text-[#5B6572]">
                {report.leagueName} · Race start {fmtDateTime(report.raceTime)} · Window{" "}
                {fmtDateTime(report.windowStart)} to {fmtDateTime(report.windowEnd)} ·{" "}
                {report.incidentsConsidered} incident report
                {report.incidentsConsidered === 1 ? "" : "s"} checked · generated{" "}
                {fmtDateTime(report.generatedAt)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(["csv", "json", "pdf"] as const).map((format) => (
                <a
                  key={format}
                  href={exportHref(format)}
                  className="rounded-md border border-[#262B33] px-3 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
                >
                  Export {format.toUpperCase()}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <SummaryCard label="Average score" value={`${report.averageScore}%`} />
            <SummaryCard label="Drivers" value={String(report.records.length)} />
            <SummaryCard
              label="Compliant"
              value={String(report.counts.compliant)}
              tone="text-[#22C55E]"
            />
            <SummaryCard
              label="Dropouts"
              value={String(report.counts.mid_session_dropout + report.counts.suspicious_dropout)}
              tone="text-[#F2C94C]"
            />
            <SummaryCard
              label="Suspicious"
              value={String(report.counts.suspicious_dropout)}
              tone="text-[#E8284A]"
            />
            <SummaryCard
              label="Never connected"
              value={String(report.counts.never_connected)}
              tone="text-[#8B95A3]"
            />
          </div>

          <div className="overflow-x-auto rounded-md border border-[#262B33]">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#262B33] bg-[#0B0E12] font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">
                  <th className="px-2 py-2">Driver</th>
                  <th className="px-2 py-2">Score</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Session</th>
                  <th className="px-2 py-2">Started</th>
                  <th className="px-2 py-2">Laps</th>
                  <th className="px-2 py-2">Dropout</th>
                  <th className="px-2 py-2">Incident</th>
                  <th className="px-2 py-2">Reasons</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C2128] font-mono text-xs text-[#C7CED6]">
                {report.records.map((r) => (
                  <tr key={r.driverId} className="align-top hover:bg-[#14181D]">
                    <td className="px-2 py-2 text-[#E7EAEE]">{r.driverName}</td>
                    <td className="px-2 py-2 text-[#E7EAEE]">{r.score}%</td>
                    <td className="px-2 py-2">
                      <span
                        className={`whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLE[r.status]}`}
                      >
                        {STATUS_LABELS[r.status]}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                      {r.sessionType ? (
                        <>
                          <span className="uppercase">{r.sessionType}</span>
                          {r.track && <span className="text-[#5B6572]"> · {r.track}</span>}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-2 py-2">{fmtDateTime(r.startedAt)}</td>
                    <td className="px-2 py-2">{r.lapCount}</td>
                    <td className="px-2 py-2">{fmtDateTime(r.dropoutAt)}</td>
                    <td className="px-2 py-2">
                      {r.incidentNearby ? (
                        <span className="text-[#F2A0AE]">
                          {r.incidentNearby.incidentType ?? "Incident"} ·{" "}
                          {Math.abs(r.incidentNearby.secondsFromDropout)}s
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="max-w-[320px] px-2 py-2 text-[#8B95A3]">
                      {r.reasons.join(" ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {report.records.length === 0 && (
              <p className="px-3 py-4 font-mono text-xs text-[#5B6572]">
                No confirmed drivers for this round.
              </p>
            )}
          </div>

          <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-3 font-mono text-[10px] leading-relaxed text-[#5B6572]">
            Scores: compliant 100%, mid-session dropout 60%, suspicious dropout 40%, no game
            data 30%, never connected 0%. A dropout is suspicious when it happens within 60
            seconds of an incident report for the same driver.
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_ORDER.filter((s) => report.counts[s] > 0).map((s) => (
              <span
                key={s}
                className={`rounded px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLE[s]}`}
              >
                {STATUS_LABELS[s]}: {report.counts[s]}
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-6 font-mono text-sm text-[#8B95A3]">
          Select a round to see compliance.
        </div>
      )}
    </div>
  );
}
