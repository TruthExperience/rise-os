"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface AuthCheck {
  id: string;
  label: string;
  ok: boolean;
  detail: string;
}

interface AuthLeague {
  id: string;
  name: string;
  slug: string | null;
  discordServerId: string | null;
  driverRoleId: string | null;
  mappingCount: number;
  memberCount: number;
}

interface RoleSyncRun {
  id: string;
  leagueId: string;
  leagueName: string;
  direction: string;
  mode: string;
  ok: boolean;
  summary: Record<string, any>;
  error: string | null;
  createdAt: string;
}

interface AuthStatus {
  ok: boolean;
  providers: { ok: boolean; email: boolean; discord: boolean; disableSignup: boolean; error: string | null };
  accounts: {
    totalUsers: number;
    discordLinked: number;
    emailOnly: number;
    totalDrivers: number;
    driversWithDiscord: number;
  };
  leagues: AuthLeague[];
  mappedLeagues: number;
  recentRuns: RoleSyncRun[];
  checks: AuthCheck[];
  ready: boolean;
  serverTime: string;
}

interface SyncResponse {
  ok: boolean;
  direction: string;
  apply: boolean;
  push?: {
    ok: boolean;
    league: { name: string };
    summary: {
      membersChecked: number;
      grants: number;
      removals: number;
      appliedGrants: number;
      appliedRemovals: number;
      failed: number;
      outsideGuild: number;
      protectedMembers: number;
      managedFlags: string[];
      skippedFlags: { flag: string; roleIds: string[] }[];
    };
    actions: { discordId: string; name: string; grant: string[]; remove: string[] }[];
    skippedMembers: { name: string; reason: string }[];
    failures: { name: string; action: string; roleId: string; error: string }[];
  };
  pull?: {
    ok: boolean;
    league: { name: string };
    summary: {
      changes: number;
      additions: number;
      applied: number;
      added: number;
      failed: number;
      lines: string[];
    };
    changes: { name: string; notes: string[] }[];
    additions: string[];
    footer: string[];
  };
  error?: string;
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-md border border-[#262B33] bg-[#12161B] px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">{label}</div>
      <div className={`font-mono text-sm ${tone ?? "text-[#E7EAEE]"}`}>{value}</div>
    </div>
  );
}

function directionLabel(direction: string): string {
  if (direction === "to_discord") return "Push (PitBoss → Discord)";
  if (direction === "from_discord") return "Pull (Discord → PitBoss)";
  return "Both directions";
}

function formatRunSummary(run: RoleSyncRun): string {
  const s = run.summary ?? {};
  if (run.direction === "to_discord") {
    return `+${s.grants ?? 0} / −${s.removals ?? 0} planned` +
      (run.mode === "apply" ? ` · ${s.appliedGrants ?? 0} granted, ${s.appliedRemovals ?? 0} removed` : "") +
      (s.failed ? ` · ${s.failed} failed` : "");
  }
  if (run.direction === "from_discord") {
    return `${s.changes ?? 0} flag changes, ${s.additions ?? 0} additions` +
      (run.mode === "apply" ? ` · ${s.applied ?? 0} applied, ${s.added ?? 0} added` : "") +
      (s.failed ? ` · ${s.failed} failed` : "");
  }
  return run.ok ? "Completed" : "Failed";
}

export default function AuthenticationDashboard() {
  const [data, setData] = useState<AuthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const [leagueId, setLeagueId] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<SyncResponse | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/pitboss/auth/status", { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(json?.error ?? `Request failed (${res.status})`);
        } else {
          setError(null);
          const status = json as AuthStatus;
          setData(status);
          setLeagueId((current) => {
            if (current) return current;
            const linked = status.leagues.filter((l) => l.discordServerId);
            return linked[0]?.id ?? "";
          });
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
  }, [tick]);

  const linkedLeagues = (data?.leagues ?? []).filter((l) => l.discordServerId);
  const selectedLeague = linkedLeagues.find((l) => l.id === leagueId) ?? null;

  async function runSync(direction: "to_discord" | "from_discord", apply: boolean) {
    if (!leagueId) return;
    const key = `${direction}:${apply ? "apply" : "preview"}`;
    setBusy(key);
    setSyncError(null);
    setResult(null);
    try {
      const res = await fetch("/api/pitboss/roles/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ league_id: leagueId, direction, apply }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSyncError(json?.error ?? `Request failed (${res.status})`);
      } else {
        setResult(json as SyncResponse);
        setTick((t) => t + 1);
      }
    } catch {
      setSyncError("Network error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
            Authentication &amp; Role Sync
          </h1>
          <p className="mt-1 font-mono text-xs text-[#5B6572]">
            Phase 2 — Email + Discord OAuth + bidirectional role sync. QA gate: login works, Discord
            role assigned.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/pitboss/admin/qa"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            QA sign-off
          </Link>
          <Link
            href="/pitboss/admin"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            PitBoss admin
          </Link>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setTick((t) => t + 1);
            }}
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-[#5B1E2A] bg-[#1B1014] px-4 py-3 font-mono text-xs text-[#F2A0AE]">
          {error}
        </div>
      )}

      {loading && !data ? (
        <p className="font-mono text-sm text-[#5B6572]">Loading authentication status…</p>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric
              label="Email sign-in"
              value={data.providers.email ? "Enabled" : "Off"}
              tone={data.providers.email ? "text-[#22C55E]" : "text-[#F2C94C]"}
            />
            <Metric
              label="Discord OAuth"
              value={data.providers.discord ? "Enabled" : "Off"}
              tone={data.providers.discord ? "text-[#22C55E]" : "text-[#F2C94C]"}
            />
            <Metric
              label="Discord-linked users"
              value={`${data.accounts.discordLinked} / ${data.accounts.totalUsers}`}
              tone={data.accounts.discordLinked > 0 ? "text-[#E7EAEE]" : "text-[#F2C94C]"}
            />
            <Metric
              label="Phase 2 checks"
              value={data.ready ? "Ready" : "Open items"}
              tone={data.ready ? "text-[#22C55E]" : "text-[#F2C94C]"}
            />
          </div>

          <section className="rounded-md border border-[#262B33] bg-[#12161B] p-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#C7CED6]">
              Phase 2 checks
            </h2>
            <p className="mt-1 font-mono text-[11px] text-[#5B6572]">
              Automated checks for the QA gate. Sign off is still done on the QA page.
            </p>
            <ul className="mt-3 divide-y divide-[#1C2128]">
              {data.checks.map((check) => (
                <li key={check.id} className="flex items-start gap-3 py-2">
                  <span
                    className={`mt-0.5 shrink-0 rounded-sm px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      check.ok ? "bg-[#22C55E] text-black" : "bg-[#F2C94C] text-black"
                    }`}
                  >
                    {check.ok ? "Pass" : "Open"}
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-[#E7EAEE]">{check.label}</div>
                    <div className="mt-0.5 font-mono text-[11px] leading-relaxed text-[#5B6572]">
                      {check.detail}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-md border border-[#262B33] bg-[#12161B] p-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#C7CED6]">
              Role sync — {selectedLeague ? selectedLeague.name : "no league selected"}
            </h2>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-[#5B6572]">
              <strong className="text-[#C7CED6]">Pull</strong> copies Discord roles into PitBoss
              permission flags. <strong className="text-[#C7CED6]">Push</strong> grants or removes
              Discord roles for flags that map to one role (or the configured driver role). Flags
              mapped to several roles are skipped and shown below. League owners and the Discord
              server owner never lose roles. Preview writes nothing.
            </p>

            {linkedLeagues.length === 0 ? (
              <p className="mt-3 font-mono text-xs text-[#F2C94C]">
                No league is linked to a Discord server yet. Set <code>discord_server_id</code> on a
                league first.
              </p>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap items-end gap-3">
                  <label className="flex min-w-[220px] flex-1 flex-col gap-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">
                      League
                    </span>
                    <select
                      value={leagueId}
                      onChange={(e) => {
                        setLeagueId(e.target.value);
                        setResult(null);
                        setSyncError(null);
                      }}
                      className="rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE] outline-none focus:border-[#E8284A]"
                    >
                      {linkedLeagues.map((league) => (
                        <option key={league.id} value={league.id}>
                          {league.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {selectedLeague && (
                    <div className="font-mono text-[11px] text-[#5B6572]">
                      {selectedLeague.mappingCount} role mapping
                      {selectedLeague.mappingCount === 1 ? "" : "s"} · {selectedLeague.memberCount}{" "}
                      member{selectedLeague.memberCount === 1 ? "" : "s"}
                    </div>
                  )}
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={!leagueId || busy !== null}
                    onClick={() => runSync("from_discord", false)}
                    className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D] disabled:opacity-40"
                  >
                    {busy === "from_discord:preview" ? "Loading…" : "Preview pull (Discord → PitBoss)"}
                  </button>
                  <button
                    type="button"
                    disabled={!leagueId || busy !== null}
                    onClick={() => runSync("to_discord", false)}
                    className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D] disabled:opacity-40"
                  >
                    {busy === "to_discord:preview" ? "Loading…" : "Preview push (PitBoss → Discord)"}
                  </button>
                  <button
                    type="button"
                    disabled={!leagueId || busy !== null}
                    onClick={() => runSync("from_discord", true)}
                    className="rounded-md border border-[#5B4A1E] bg-[#1B1710] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#F2D48A] transition-colors hover:bg-[#221C12] disabled:opacity-40"
                  >
                    {busy === "from_discord:apply" ? "Applying…" : "Apply pull (Discord → PitBoss)"}
                  </button>
                  <button
                    type="button"
                    disabled={!leagueId || busy !== null}
                    onClick={() => runSync("to_discord", true)}
                    className="rounded-md border border-[#5B1E2A] bg-[#1B1014] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#F2A0AE] transition-colors hover:bg-[#221318] disabled:opacity-40"
                  >
                    {busy === "to_discord:apply" ? "Applying…" : "Apply push (PitBoss → Discord)"}
                  </button>
                </div>

                {syncError && (
                  <div className="mt-3 rounded-md border border-[#5B1E2A] bg-[#1B1014] px-3 py-2 font-mono text-xs text-[#F2A0AE]">
                    {syncError}
                  </div>
                )}

                {result?.push && (
                  <div className="mt-4 rounded-md border border-[#262B33] bg-[#0B0E12] p-3">
                    <h3 className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">
                      Push {result.apply ? "applied" : "preview"} — {result.push.league.name}
                    </h3>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <Metric label="Planned grants" value={String(result.push.summary.grants)} />
                      <Metric label="Planned removals" value={String(result.push.summary.removals)} />
                      <Metric
                        label="Applied"
                        value={`${result.push.summary.appliedGrants} / ${result.push.summary.appliedRemovals}`}
                        tone={result.push.summary.failed ? "text-[#F2A0AE]" : "text-[#22C55E]"}
                      />
                      <Metric
                        label="Failed"
                        value={String(result.push.summary.failed)}
                        tone={result.push.summary.failed ? "text-[#E8284A]" : "text-[#22C55E]"}
                      />
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-[#5B6572]">
                      Checked {result.push.summary.membersChecked} linked members
                      {result.push.summary.outsideGuild
                        ? ` · ${result.push.summary.outsideGuild} not in the Discord server`
                        : ""}
                      {result.push.summary.protectedMembers
                        ? ` · ${result.push.summary.protectedMembers} owner${result.push.summary.protectedMembers === 1 ? "" : "s"} protected from removals`
                        : ""}
                    </p>
                    {result.push.summary.skippedFlags.length > 0 && (
                      <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#F2D48A]">
                        Skipped flags mapped to several Discord roles:{" "}
                        {result.push.summary.skippedFlags
                          .map((f) => `${f.flag} (${f.roleIds.length} roles)`)
                          .join(", ")}
                        . Set the league driver role or map one role to sync them.
                      </p>
                    )}
                    {result.push.actions.length > 0 && (
                      <ul className="mt-2 max-h-56 space-y-1 overflow-auto font-mono text-[11px] text-[#C7CED6]">
                        {result.push.actions.slice(0, 30).map((a) => (
                          <li key={a.discordId}>
                            {a.name}:{" "}
                            {a.grant.length > 0 && (
                              <span className="text-[#22C55E]">+{a.grant.join(", ")} </span>
                            )}
                            {a.remove.length > 0 && (
                              <span className="text-[#F2A0AE]">−{a.remove.join(", ")}</span>
                            )}
                          </li>
                        ))}
                        {result.push.actions.length > 30 && (
                          <li>…and {result.push.actions.length - 30} more.</li>
                        )}
                      </ul>
                    )}
                    {result.push.failures.length > 0 && (
                      <ul className="mt-2 space-y-1 font-mono text-[11px] text-[#F2A0AE]">
                        {result.push.failures.map((f, i) => (
                          <li key={`${f.roleId}-${i}`}>
                            {f.name} ({f.action}): {f.error}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {result?.pull && (
                  <div className="mt-4 rounded-md border border-[#262B33] bg-[#0B0E12] p-3">
                    <h3 className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">
                      Pull {result.apply ? "applied" : "preview"} — {result.pull.league.name}
                    </h3>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <Metric label="Flag changes" value={String(result.pull.summary.changes)} />
                      <Metric label="Members to add" value={String(result.pull.summary.additions)} />
                      <Metric label="Applied" value={String(result.pull.summary.applied)} tone="text-[#22C55E]" />
                      <Metric
                        label="Failed"
                        value={String(result.pull.summary.failed)}
                        tone={result.pull.summary.failed ? "text-[#E8284A]" : "text-[#22C55E]"}
                      />
                    </div>
                    {result.pull.changes.length > 0 && (
                      <ul className="mt-2 max-h-56 space-y-1 overflow-auto font-mono text-[11px] text-[#C7CED6]">
                        {result.pull.changes.slice(0, 30).map((c, i) => (
                          <li key={`${c.name}-${i}`}>
                            {c.name}: {c.notes.join(", ")}
                          </li>
                        ))}
                      </ul>
                    )}
                    {result.pull.footer.length > 0 && (
                      <p className="mt-2 font-mono text-[11px] text-[#F2D48A]">
                        {result.pull.footer.join(" ")}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </section>

          <section className="rounded-md border border-[#262B33] bg-[#12161B] p-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#C7CED6]">
              Recent role sync runs
            </h2>
            {data.recentRuns.length === 0 ? (
              <p className="mt-2 font-mono text-xs text-[#5B6572]">No role sync runs recorded yet.</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left font-mono text-[11px]">
                  <thead>
                    <tr className="border-b border-[#262B33] text-[10px] uppercase tracking-wider text-[#5B6572]">
                      <th className="px-2 py-1.5">When</th>
                      <th className="px-2 py-1.5">League</th>
                      <th className="px-2 py-1.5">Direction</th>
                      <th className="px-2 py-1.5">Mode</th>
                      <th className="px-2 py-1.5">Result</th>
                      <th className="px-2 py-1.5">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C2128] text-[#C7CED6]">
                    {data.recentRuns.map((run) => (
                      <tr key={run.id} className="hover:bg-[#14181D]">
                        <td className="px-2 py-1.5">{new Date(run.createdAt).toLocaleString()}</td>
                        <td className="px-2 py-1.5">{run.leagueName}</td>
                        <td className="px-2 py-1.5">{directionLabel(run.direction)}</td>
                        <td className="px-2 py-1.5 uppercase">{run.mode}</td>
                        <td className="px-2 py-1.5">
                          <span
                            className={`rounded-sm px-1.5 py-0.5 text-[10px] uppercase ${
                              run.ok ? "bg-[#22C55E] text-black" : "bg-[#E8284A] text-white"
                            }`}
                          >
                            {run.ok ? "Ok" : "Failed"}
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          {formatRunSummary(run)}
                          {run.error ? ` — ${run.error}` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
