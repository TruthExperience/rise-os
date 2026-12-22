#!/usr/bin/env node
// PitBoss Oracle mesh heartbeat agent.
//
// Runs on each Oracle VPS node and POSTs a heartbeat to
// /api/pitboss/infra/heartbeat every 30 seconds. No dependencies.
//
// Required env:
//   NODE_ID                     stable id, e.g. oracle-core-1
//   PITBOSS_HEARTBEAT_SECRET    must match INFRA_HEARTBEAT_SECRET on Vercel
//
// Optional env:
//   NODE_NAME                   display name (default NODE_ID)
//   NODE_ROLE                   core | edge | standby (default edge)
//   NODE_REGION                 e.g. uk-london-1
//   NODE_PUBLIC_IP              public IPv4/IPv6 (defaults to NODE_ID empty)
//   PITBOSS_HEARTBEAT_URL       default https://rise-os-gules.vercel.app/api/pitboss/infra/heartbeat
//   HEARTBEAT_INTERVAL_MS       default 30000
//   TELEMETRY_FORWARDER_ACTIVE  1/0, reported in metadata
//
// Run once (for QA): node scripts/oracle-mesh-agent.mjs --once
import os from "node:os";

const URL =
  process.env.PITBOSS_HEARTBEAT_URL ||
  "https://rise-os-gules.vercel.app/api/pitboss/infra/heartbeat";
const SECRET = process.env.PITBOSS_HEARTBEAT_SECRET || "";
const NODE_ID = (process.env.NODE_ID || "").trim().toLowerCase();
const NODE_NAME = (process.env.NODE_NAME || NODE_ID).trim();
const NODE_ROLE = (process.env.NODE_ROLE || "edge").trim().toLowerCase();
const NODE_REGION = process.env.NODE_REGION || null;
const NODE_PUBLIC_IP = process.env.NODE_PUBLIC_IP || null;
const INTERVAL_MS = Math.max(5_000, Number(process.env.HEARTBEAT_INTERVAL_MS) || 30_000);
const ONCE = process.argv.includes("--once");
const STARTED_AT = new Date().toISOString();

if (!NODE_ID || !SECRET) {
  console.error("NODE_ID and PITBOSS_HEARTBEAT_SECRET are required");
  process.exit(1);
}

function buildPayload() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const load = os.loadavg();
  const metadata = {
    hostname: os.hostname(),
    platform: os.platform(),
    release: os.release(),
    cpuCount: os.cpus().length,
    uptimeSeconds: Math.round(os.uptime()),
    load1: Number(load[0]?.toFixed(2) ?? 0),
    load5: Number(load[1]?.toFixed(2) ?? 0),
    load15: Number(load[2]?.toFixed(2) ?? 0),
    memUsedMb: Math.round((totalMem - freeMem) / 1024 / 1024),
    memTotalMb: Math.round(totalMem / 1024 / 1024),
  };
  if (process.env.TELEMETRY_FORWARDER_ACTIVE !== undefined) {
    metadata.telemetryForwarderActive = process.env.TELEMETRY_FORWARDER_ACTIVE === "1";
  }
  return {
    id: NODE_ID,
    name: NODE_NAME,
    role: NODE_ROLE,
    region: NODE_REGION,
    publicIp: NODE_PUBLIC_IP,
    version: process.env.NODE_VERSION || "1.0.0",
    status: "online",
    startedAt: STARTED_AT,
    metadata,
  };
}

async function sendHeartbeat() {
  const res = await fetch(URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${SECRET}`,
    },
    body: JSON.stringify(buildPayload()),
    signal: AbortSignal.timeout(10_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Heartbeat failed (${res.status}): ${body?.error ?? "unknown error"}`);
  }
  return body;
}

if (ONCE) {
  try {
    const result = await sendHeartbeat();
    console.log(
      JSON.stringify({
        ok: true,
        node: result.node?.id,
        live: result.mesh?.live,
        expected: result.mesh?.expected,
      })
    );
  } catch (error) {
    console.error(String(error?.message ?? error));
    process.exit(1);
  }
} else {
  let stopping = false;
  const stop = () => {
    stopping = true;
    console.log("[mesh-agent] stopping");
    process.exit(0);
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
  console.log(`[mesh-agent] ${NODE_ID} (${NODE_ROLE}) -> ${URL} every ${INTERVAL_MS}ms`);
  while (!stopping) {
    try {
      const result = await sendHeartbeat();
      console.log(
        `[mesh-agent] heartbeat ok: ${result.mesh?.live ?? 0}/${result.mesh?.expected ?? 4} nodes live`
      );
    } catch (error) {
      console.error(`[mesh-agent] ${String(error?.message ?? error)}`);
    }
    await new Promise((resolve) => setTimeout(resolve, INTERVAL_MS));
  }
}
