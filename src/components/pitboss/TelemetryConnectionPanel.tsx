"use client";

// Driver-facing telemetry connection details, plus the steward control that
// assigns/revokes UDP ports. The port alone identifies a driver on the VM
// forwarder, so there is no token or password for a driver to copy around.

import { useCallback, useEffect, useState } from "react";

interface Assignment {
  id: string;
  driverId: string;
  driverName: string | null;
  leagueId: string | null;
  leagueName: string | null;
  assignedByName: string | null;
  udpPort: number;
  createdAt: string;
}

interface Member {
  driverId: string;
  driverName: string | null;
  assignment: Assignment | null;
}

interface Props {
  host: string | null;
  stewardLeagues: Array<{ id: string; name: string }>;
}

const CONNECTION_URL = "/api/pitboss/telemetry/connection";

/** "by Alice · 12/1/2026"; ports issued before the audit column say so honestly. */
function issueNote(a: Assignment): string {
  const by = a.assignedByName ? `by ${a.assignedByName}` : "by an unrecorded steward (pre-audit)";
  return `${by} · ${new Date(a.createdAt).toLocaleDateString()}`;
}

export default function TelemetryConnectionPanel({ host, stewardLeagues }: Props) {
  const [assignments, setAssignments] = useState<Assignment[] | null>(null);
  const [leagueId, setLeagueId] = useState(stewardLeagues[0]?.id ?? "");
  const [members, setMembers] = useState<Member[] | null>(null);
  const [busyDriverId, setBusyDriverId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Leagues run hundreds of drivers, so the list is capped until searched.
  const [query, setQuery] = useState("");

  const loadOwn = useCallback(async () => {
    try {
      const res = await fetch(CONNECTION_URL, { cache: "no-store" });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed to load");
      const body = await res.json();
      setAssignments(body.assignments ?? []);
    } catch (e: any) {
      setAssignments([]);
      setError(e?.message ?? "failed to load");
    }
  }, []);

  const loadMembers = useCallback(async (id: string) => {
    if (!id) return;
    setMembers(null);
    try {
      const res = await fetch(`${CONNECTION_URL}?league_id=${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed to load");
      const body = await res.json();
      setMembers(body.members ?? []);
    } catch (e: any) {
      setMembers([]);
      setError(e?.message ?? "failed to load");
    }
  }, []);

  useEffect(() => {
    loadOwn();
  }, [loadOwn]);

  useEffect(() => {
    loadMembers(leagueId);
  }, [leagueId, loadMembers]);

  async function assign(member: Member) {
    setBusyDriverId(member.driverId);
    setError(null);
    try {
      const res = await fetch(CONNECTION_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ league_id: leagueId, driver_id: member.driverId }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "assign failed");
      await Promise.all([loadMembers(leagueId), loadOwn()]);
    } catch (e: any) {
      setError(e?.message ?? "assign failed");
    } finally {
      setBusyDriverId(null);
    }
  }

  async function revoke(member: Member) {
    if (!member.assignment) return;
    setBusyDriverId(member.driverId);
    setError(null);
    try {
      const res = await fetch(CONNECTION_URL, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: member.assignment.id }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "revoke failed");
      await Promise.all([loadMembers(leagueId), loadOwn()]);
    } catch (e: any) {
      setError(e?.message ?? "revoke failed");
    } finally {
      setBusyDriverId(null);
    }
  }

  const own = assignments?.[0] ?? null;

  const needle = query.trim().toLowerCase();
  const matched = (members ?? []).filter((m) =>
    needle ? (m.driverName ?? "").toLowerCase().includes(needle) : true
  );
  const visible = needle ? matched.slice(0, 50) : matched.slice(0, 30);
  const hiddenCount = matched.length - visible.length;

  return (
    <section className="mb-8 rounded-md border border-[#262B33]">
      <div className="border-b border-[#262B33] px-4 py-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#8A94A6]">
          Telemetry connection
        </h2>
      </div>

      <div className="space-y-2 px-4 py-4">
        {!host && (
          <p className="font-mono text-xs text-[#C9A227]">
            The telemetry VM address isn&apos;t configured yet (TELEMETRY_UDP_HOST).
          </p>
        )}
        {host && (
          <div className="font-mono text-sm text-[#E7EAEE]">
            UDP IP <span className="text-[#5B6572]">→</span> {host}
          </div>
        )}
        <div className="font-mono text-sm text-[#E7EAEE]">
          UDP Port <span className="text-[#5B6572]">→</span>{" "}
          {assignments === null ? (
            <span className="text-[#5B6572]">loading…</span>
          ) : own ? (
            <span>
              {own.udpPort}
              {own.leagueName ? <span className="text-[#5B6572]"> · {own.leagueName}</span> : null}
            </span>
          ) : (
            <span className="text-[#5B6572]">not assigned — ask your steward</span>
          )}
        </div>
        {own && <p className="font-mono text-xs text-[#5B6572]">Issued {issueNote(own)}</p>}
        <p className="font-mono text-xs text-[#5B6572]">
          F1 → Settings → Telemetry: UDP Telemetry On, UDP Broadcast Off, UDP IP Address and UDP
          Port as above.
        </p>
        {error && <p className="font-mono text-xs text-red-400">{error}</p>}
      </div>

      {stewardLeagues.length > 0 && (
        <div className="border-t border-[#262B33] px-4 py-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-[#8A94A6]">
              Assign ports
            </h3>
            <select
              value={leagueId}
              onChange={(e) => setLeagueId(e.target.value)}
              className="rounded border border-[#262B33] bg-[#14181D] px-2 py-1 font-mono text-xs text-[#E7EAEE]"
            >
              {stewardLeagues.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name || l.id}
                </option>
              ))}
            </select>
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search drivers…"
            className="mb-3 w-full rounded border border-[#262B33] bg-[#14181D] px-2 py-1 font-mono text-xs text-[#E7EAEE] placeholder:text-[#5B6572]"
          />

          {members === null ? (
            <p className="font-mono text-xs text-[#5B6572]">Loading drivers…</p>
          ) : members.length === 0 ? (
            <p className="font-mono text-xs text-[#5B6572]">No drivers in this league.</p>
          ) : (
            <div className="divide-y divide-[#262B33] overflow-hidden rounded border border-[#262B33]">
              {visible.map((m) => (
                <div
                  key={m.driverId}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate font-mono text-sm text-[#E7EAEE]">
                      {m.driverName ?? m.driverId}
                    </div>
                    <div className="font-mono text-xs text-[#5B6572]">
                      {m.assignment
                        ? `port ${m.assignment.udpPort} · issued ${issueNote(m.assignment)}`
                        : "no port"}
                    </div>
                  </div>
                  {m.assignment ? (
                    <button
                      type="button"
                      disabled={busyDriverId === m.driverId}
                      onClick={() => revoke(m)}
                      className="rounded border border-[#262B33] px-2 py-1 font-mono text-xs text-[#8A94A6] transition-colors hover:bg-[#14181D] disabled:opacity-50"
                    >
                      Revoke
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyDriverId === m.driverId}
                      onClick={() => assign(m)}
                      className="rounded border border-[#262B33] px-2 py-1 font-mono text-xs text-[#E7EAEE] transition-colors hover:bg-[#14181D] disabled:opacity-50"
                    >
                      Assign
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {hiddenCount > 0 && (
            <p className="mt-2 font-mono text-xs text-[#5B6572]">
              Showing {visible.length} of {matched.length} — search to narrow it down.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
