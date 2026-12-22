"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface MeshNode {
  id: string;
  name: string;
  role: string;
  region: string | null;
  publicIp: string | null;
  version: string | null;
  status: string;
  startedAt: string | null;
  lastHeartbeatAt: string;
  metadata: Record<string, unknown>;
  health: "online" | "stale" | "offline";
  heartbeatAgeSeconds: number;
}

interface MeshSummary {
  expected: number;
  registered: number;
  live: number;
  stale: number;
  offline: number;
  healthy: boolean;
  quorum: boolean;
  activeCore: string | null;
  failover: boolean;
  checkedAt: string;
  nodes: MeshNode[];
}

interface InfraStatus {
  nodes: MeshNode[];
  mesh: MeshSummary;
  db: { ok: boolean; latencyMs: number; error: string | null };
  expectedNodes: number;
  serverTime: string;
}

const HEALTH_STYLE: Record<string, string> = {
  online: "bg-[#22C55E] text-black",
  stale: "bg-[#F2C94C] text-black",
  offline: "bg-[#E8284A] text-white",
};

function fmtAge(seconds: number): string {
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s ago`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m ago`;
}

function fmtUptime(value: unknown): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return "—";
  const d = Math.floor(value / 86400);
  const h = Math.floor((value % 86400) / 3600);
  const m = Math.floor((value % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-md border border-[#262B33] bg-[#12161B] px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">{label}</div>
      <div className={`font-mono text-sm ${tone ?? "text-[#E7EAEE]"}`}>{value}</div>
    </div>
  );
}

export default function InfrastructureDashboard() {
  const [data, setData] = useState<InfraStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function load() {
      try {
        const res = await fetch("/api/pitboss/infra/status", { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(json?.error ?? `Request failed (${res.status})`);
        } else {
          setError(null);
          setData(json as InfraStatus);
        }
      } catch {
        if (!cancelled) setError("Network error");
      } finally {
        if (!cancelled) {
          setLoading(false);
          timer = setTimeout(load, 15_000);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [tick]);

  const mesh = data?.mesh;
  const db = data?.db;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
            Infrastructure Mesh
          </h1>
          <p className="mt-1 font-mono text-xs text-[#5B6572]">
            Phase 1 — Oracle 4-node VPS mesh and database health. Refreshes every 15 seconds.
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
        <p className="font-mono text-sm text-[#5B6572]">Loading mesh status…</p>
      ) : data && mesh && db ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric
              label="Mesh"
              value={`${mesh.live} / ${mesh.expected} live`}
              tone={mesh.healthy ? "text-[#22C55E]" : "text-[#F2C94C]"}
            />
            <Metric
              label="Quorum"
              value={mesh.quorum ? "Online" : "Lost"}
              tone={mesh.quorum ? "text-[#22C55E]" : "text-[#E8284A]"}
            />
            <Metric
              label="Database"
              value={db.ok ? `Responding · ${db.latencyMs}ms` : "Not responding"}
              tone={db.ok ? "text-[#22C55E]" : "text-[#E8284A]"}
            />
            <Metric
              label="Active core"
              value={
                mesh.activeCore
                  ? `${mesh.activeCore}${mesh.failover ? " (failover)" : ""}`
                  : "None live"
              }
              tone={mesh.activeCore ? "text-[#E7EAEE]" : "text-[#E8284A]"}
            />
          </div>

          {!mesh.healthy && (
            <div className="rounded-md border border-[#5B4A1E] bg-[#1B1710] px-4 py-3 font-mono text-xs leading-relaxed text-[#F2D48A]">
              <p className="font-semibold uppercase tracking-wider">4 nodes live required</p>
              <p className="mt-1">
                {mesh.live} of {mesh.expected} nodes are live. Install the heartbeat agent on the
                remaining Oracle VPS nodes. See <code>docs/PHASE1_INFRASTRUCTURE.md</code>.
              </p>
            </div>
          )}

          <div className="overflow-x-auto rounded-md border border-[#262B33]">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#262B33] bg-[#0B0E12] font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">
                  <th className="px-2 py-2">Node</th>
                  <th className="px-2 py-2">Role</th>
                  <th className="px-2 py-2">Region</th>
                  <th className="px-2 py-2">Health</th>
                  <th className="px-2 py-2">Last heartbeat</th>
                  <th className="px-2 py-2">Public IP</th>
                  <th className="px-2 py-2">Version</th>
                  <th className="px-2 py-2">Uptime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C2128] font-mono text-xs text-[#C7CED6]">
                {mesh.nodes.map((node) => (
                  <tr key={node.id} className="hover:bg-[#14181D]">
                    <td className="px-2 py-2">
                      <div className="text-[#E7EAEE]">{node.name}</div>
                      <div className="text-[10px] text-[#5B6572]">{node.id}</div>
                    </td>
                    <td className="px-2 py-2 uppercase">{node.role}</td>
                    <td className="px-2 py-2">{node.region ?? "—"}</td>
                    <td className="px-2 py-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${HEALTH_STYLE[node.health]}`}
                      >
                        {node.health}
                      </span>
                    </td>
                    <td className="px-2 py-2">{fmtAge(node.heartbeatAgeSeconds)}</td>
                    <td className="px-2 py-2">{node.publicIp ?? "—"}</td>
                    <td className="px-2 py-2">{node.version ?? "—"}</td>
                    <td className="px-2 py-2">
                      {fmtUptime((node.metadata as any)?.uptimeSeconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {mesh.nodes.length === 0 && (
              <p className="px-3 py-4 font-mono text-xs text-[#5B6572]">
                No nodes have sent a heartbeat yet. Set <code>INFRA_HEARTBEAT_SECRET</code> on
                Vercel, then run <code>scripts/oracle-mesh-setup.sh</code> on each Oracle VPS.
              </p>
            )}
          </div>

          <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-3 font-mono text-[10px] leading-relaxed text-[#5B6572]">
            Checked {new Date(data.serverTime).toLocaleString()}. A node is online when its last
            heartbeat is 90 seconds old or less, stale up to 5 minutes, and offline after that.
            Registered nodes: {mesh.registered}. Stale: {mesh.stale}. Offline: {mesh.offline}.
          </div>
        </>
      ) : null}
    </div>
  );
}
