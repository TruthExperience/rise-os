"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type GateStatus = "pending" | "pass" | "fail";
type GateId = "functional" | "secure" | "synced" | "performant" | "commissioner" | "mobile";

const GATES: Array<{ id: GateId; label: string }> = [
  { id: "functional", label: "Functional" },
  { id: "secure", label: "Secure" },
  { id: "synced", label: "Synced" },
  { id: "performant", label: "Performant" },
  { id: "commissioner", label: "Commissioner-verified" },
  { id: "mobile", label: "Mobile" },
];

type Gates = Record<GateId, { status: GateStatus; notes: string }>;

interface QaPhase {
  phase: number;
  name: string;
  build: string;
  qaGate: string;
  gates: Gates;
  status: "in_progress" | "signed_off";
  notes: string | null;
  signedOffAt: string | null;
  signedOffBy: string | null;
  readiness: {
    allGatesPassed: boolean;
    infrastructureReady: boolean;
    canSignOff: boolean;
    blockers: string[];
  };
}

interface QaResponse {
  phases: QaPhase[];
  mesh: {
    expected: number;
    live: number;
    healthy: boolean;
    quorum: boolean;
    activeCore: string | null;
    failover: boolean;
  };
  db: { ok: boolean; latencyMs: number; error: string | null };
  serverTime: string;
}

const STATUS_BUTTON: Record<GateStatus, string> = {
  pending: "border-[#262B33] text-[#8B95A3]",
  pass: "border-[#22C55E] bg-[#22C55E] text-black",
  fail: "border-[#E8284A] bg-[#E8284A] text-white",
};

function cloneGates(gates: Gates | undefined): Gates {
  const out = {} as Gates;
  for (const g of GATES) {
    out[g.id] = {
      status: gates?.[g.id]?.status ?? "pending",
      notes: gates?.[g.id]?.notes ?? "",
    };
  }
  return out;
}

function fmtDateTime(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export default function QaDashboard() {
  const [data, setData] = useState<QaResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(1);
  const [draftGates, setDraftGates] = useState<Gates>(() => cloneGates(undefined));
  const [draftNotes, setDraftNotes] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/pitboss/qa", { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(json?.error ?? `Request failed (${res.status})`);
        } else {
          setError(null);
          setData(json as QaResponse);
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

  const phase = data?.phases.find((p) => p.phase === selected) ?? null;

  useEffect(() => {
    if (!phase) return;
    setDraftGates(cloneGates(phase.gates));
    setDraftNotes(phase.notes ?? "");
    setMessage(null);
  }, [selected, phase?.phase, data?.serverTime]);

  const allGatesPass = GATES.every((g) => draftGates[g.id]?.status === "pass");
  const infraReady =
    !data || selected !== 1 ? true : data.mesh.healthy && data.db.ok;
  const canSignOff = allGatesPass && infraReady;

  function setGate(id: GateId, status: GateStatus) {
    setDraftGates((current) => ({
      ...current,
      [id]: { ...current[id], status },
    }));
  }

  function setGateNotes(id: GateId, notes: string) {
    setDraftGates((current) => ({
      ...current,
      [id]: { ...current[id], notes },
    }));
  }

  async function submit(signOff: boolean) {
    if (!phase) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/pitboss/qa", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          phase: phase.phase,
          gates: draftGates,
          notes: draftNotes,
          signOff,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const blockers: string[] = Array.isArray(json?.blockers) ? json.blockers : [];
        setMessage(
          `${json?.error ?? `Request failed (${res.status})`}${
            blockers.length ? `: ${blockers.join("; ")}` : ""
          }`
        );
      } else {
        setMessage(signOff ? "Phase signed off." : "QA progress saved.");
        setTick((t) => t + 1);
      }
    } catch {
      setMessage("Network error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
            Phase QA Sign-off
          </h1>
          <p className="mt-1 font-mono text-xs text-[#5B6572]">
            Six QA gates per phase: Functional, Secure, Synced, Performant,
            Commissioner-verified and Mobile.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/pitboss/admin/infrastructure"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            Infrastructure
          </Link>
          <Link
            href="/pitboss/admin"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
          >
            PitBoss admin
          </Link>
          <button
            type="button"
            onClick={() => setTick((t) => t + 1)}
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
        <p className="font-mono text-sm text-[#5B6572]">Loading QA tracker…</p>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-8">
            {data.phases.map((p) => (
              <button
                key={p.phase}
                type="button"
                onClick={() => setSelected(p.phase)}
                className={`rounded-md border px-2 py-2 text-left font-mono transition-colors ${
                  selected === p.phase
                    ? "border-[#E8284A] bg-[#1B1014]"
                    : "border-[#262B33] bg-[#12161B] hover:bg-[#14181D]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#5B6572]">
                    Phase {p.phase}
                  </span>
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      p.status === "signed_off" ? "bg-[#22C55E]" : "bg-[#5B6572]"
                    }`}
                  />
                </div>
                <div className="mt-1 text-[10px] leading-tight text-[#C7CED6]">{p.name}</div>
              </button>
            ))}
          </div>

          {phase && (
            <div className="space-y-4 rounded-lg border border-[#262B33] bg-[#12161B] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-mono text-base uppercase tracking-wider text-[#E7EAEE]">
                    Phase {phase.phase} — {phase.name}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#C7CED6]">{phase.build}</p>
                  <p className="mt-1 font-mono text-xs text-[#8B95A3]">
                    QA gate: <span className="text-[#E7EAEE]">{phase.qaGate}</span>
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                    phase.status === "signed_off"
                      ? "bg-[#22C55E] text-black"
                      : "bg-[#1C2128] text-[#8B95A3] border border-[#262B33]"
                  }`}
                >
                  {phase.status === "signed_off" ? "Signed off" : "In progress"}
                </span>
              </div>

              {phase.status === "signed_off" && (
                <div className="rounded-md border border-[#1E4D2B] bg-[#101B14] px-3 py-2 font-mono text-xs text-[#7EE2A8]">
                  Signed off {fmtDateTime(phase.signedOffAt)}
                </div>
              )}

              {phase.phase === 1 && (
                <div className="rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#C7CED6]">
                  Automated gate:{" "}
                  <span className={data.mesh.healthy ? "text-[#22C55E]" : "text-[#F2C94C]"}>
                    {data.mesh.live} / {data.mesh.expected} nodes live
                  </span>
                  {" · "}
                  <span className={data.db.ok ? "text-[#22C55E]" : "text-[#E8284A]"}>
                    DB {data.db.ok ? `responding (${data.db.latencyMs}ms)` : "not responding"}
                  </span>
                  {data.mesh.failover && (
                    <span className="text-[#F2C94C]"> · failover active ({data.mesh.activeCore})</span>
                  )}
                </div>
              )}

              <div className="space-y-3">
                {GATES.map((gate) => (
                  <div
                    key={gate.id}
                    className="grid gap-2 rounded-md border border-[#262B33] bg-[#0B0E12] p-3 md:grid-cols-[180px_220px_minmax(0,1fr)] md:items-center"
                  >
                    <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#E7EAEE]">
                      {gate.label}
                    </div>
                    <div className="flex gap-1">
                      {(["pending", "pass", "fail"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setGate(gate.id, status)}
                          className={`flex-1 rounded border px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                            draftGates[gate.id]?.status === status
                              ? STATUS_BUTTON[status]
                              : "border-[#262B33] text-[#5B6572] hover:text-[#C7CED6]"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={draftGates[gate.id]?.notes ?? ""}
                      onChange={(e) => setGateNotes(gate.id, e.target.value)}
                      placeholder="Evidence or notes"
                      className="w-full rounded border border-[#262B33] bg-[#12161B] px-2 py-1.5 font-mono text-xs text-[#E7EAEE] placeholder:text-[#5B6572]"
                    />
                  </div>
                ))}
              </div>

              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">
                  Phase notes
                </span>
                <textarea
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  rows={2}
                  placeholder="Summary, blockers, links to evidence"
                  className="mt-1 w-full rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE] placeholder:text-[#5B6572]"
                />
              </label>

              {!canSignOff && (
                <div className="rounded-md border border-[#5B4A1E] bg-[#1B1710] px-3 py-2 font-mono text-xs text-[#F2D48A]">
                  To sign off:{" "}
                  {[
                    !allGatesPass ? "all six gates must be Pass" : null,
                    selected === 1 && !data.mesh.healthy
                      ? `${data.mesh.live} of ${data.mesh.expected} nodes live (need 4)`
                      : null,
                    selected === 1 && !data.db.ok ? "database health check is failing" : null,
                  ]
                    .filter(Boolean)
                    .join("; ")}
                </div>
              )}

              {message && (
                <div className="rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#C7CED6]">
                  {message}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => submit(false)}
                  className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D] disabled:opacity-40"
                >
                  Save progress
                </button>
                <button
                  type="button"
                  disabled={saving || !canSignOff}
                  onClick={() => submit(true)}
                  className="rounded-md bg-[#E8284A] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#C91E3B] disabled:opacity-40"
                >
                  Sign off phase {phase.phase}
                </button>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
