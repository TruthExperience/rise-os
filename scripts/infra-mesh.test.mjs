// Tests for Phase 1 infrastructure mesh and QA gate helpers.
// Run with plain Node: `npm run test:infra`.
import test from "node:test";
import assert from "node:assert/strict";
import {
  MESH_EXPECTED_NODES,
  NODE_HEARTBEAT_STALE_MS,
  NODE_OFFLINE_MS,
  QA_GATES,
  PHASES,
  emptyGates,
  evaluatePhaseReadiness,
  nodeHealth,
  normalizeGates,
  summarizeMesh,
} from "../src/lib/pitboss/infra.ts";

const NOW = "2026-12-22T12:00:00.000Z";
const isoAgo = (ms) => new Date(Date.parse(NOW) - ms).toISOString();

function node(id, role, lastHeartbeatAt) {
  return {
    id,
    name: id,
    role,
    region: "uk-london-1",
    publicIp: "203.0.113.10",
    version: "1.0.0",
    status: "online",
    startedAt: isoAgo(3600_000),
    lastHeartbeatAt,
    metadata: {},
  };
}

function allPassGates() {
  const gates = emptyGates();
  for (const gate of QA_GATES) gates[gate.id] = { status: "pass", notes: "ok" };
  return gates;
}

test("node health uses stale and offline thresholds", () => {
  const nowMs = Date.parse(NOW);
  assert.equal(nodeHealth(isoAgo(10_000), nowMs), "online");
  assert.equal(nodeHealth(isoAgo(NODE_HEARTBEAT_STALE_MS), nowMs), "online");
  assert.equal(nodeHealth(isoAgo(NODE_HEARTBEAT_STALE_MS + 1), nowMs), "stale");
  assert.equal(nodeHealth(isoAgo(NODE_OFFLINE_MS + 1), nowMs), "offline");
  assert.equal(nodeHealth("not-a-date", nowMs), "offline");
});

test("mesh summary reports 4 live nodes healthy with quorum", () => {
  const nodes = [
    node("oracle-core-1", "core", isoAgo(5_000)),
    node("oracle-standby-1", "standby", isoAgo(8_000)),
    node("oracle-edge-1", "edge", isoAgo(3_000)),
    node("oracle-edge-2", "edge", isoAgo(12_000)),
  ];
  const mesh = summarizeMesh(nodes, Date.parse(NOW));
  assert.equal(mesh.expected, MESH_EXPECTED_NODES);
  assert.equal(mesh.live, 4);
  assert.equal(mesh.healthy, true);
  assert.equal(mesh.quorum, true);
  assert.equal(mesh.activeCore, "oracle-core-1");
  assert.equal(mesh.failover, false);
});

test("mesh fails over to standby when no core node is live", () => {
  const nodes = [
    node("oracle-core-1", "core", isoAgo(10 * 60_000)),
    node("oracle-standby-1", "standby", isoAgo(5_000)),
    node("oracle-edge-1", "edge", isoAgo(3_000)),
    node("oracle-edge-2", "edge", isoAgo(4_000)),
  ];
  const mesh = summarizeMesh(nodes, Date.parse(NOW));
  assert.equal(mesh.live, 3);
  assert.equal(mesh.offline, 1);
  assert.equal(mesh.healthy, false);
  assert.equal(mesh.quorum, true);
  assert.equal(mesh.activeCore, "oracle-standby-1");
  assert.equal(mesh.failover, true);
});

test("phase plan has 15 phases and 6 QA gates", () => {
  assert.equal(PHASES.length, 15);
  assert.equal(QA_GATES.length, 6);
  assert.equal(PHASES[0].name, "Infrastructure");
  assert.equal(PHASES[0].qaGate, "4 nodes live, DB responding");
});

test("QA sign-off requires all gates and phase 1 infrastructure", () => {
  const gates = allPassGates();
  const blockedByNodes = evaluatePhaseReadiness({
    phase: 1,
    gates,
    mesh: { live: 3, expected: 4, healthy: false },
    dbOk: true,
  });
  assert.equal(blockedByNodes.canSignOff, false);
  assert.ok(blockedByNodes.blockers.some((b) => b.includes("4 nodes live")));

  const blockedByDb = evaluatePhaseReadiness({
    phase: 1,
    gates,
    mesh: { live: 4, expected: 4, healthy: true },
    dbOk: false,
  });
  assert.equal(blockedByDb.canSignOff, false);
  assert.ok(blockedByDb.blockers.some((b) => b.includes("Database")));

  const ready = evaluatePhaseReadiness({
    phase: 1,
    gates,
    mesh: { live: 4, expected: 4, healthy: true },
    dbOk: true,
  });
  assert.equal(ready.canSignOff, true);
  assert.deepEqual(ready.blockers, []);

  const partialGates = allPassGates();
  partialGates.secure = { status: "pending", notes: "" };
  const blockedByGate = evaluatePhaseReadiness({
    phase: 2,
    gates: partialGates,
    mesh: { live: 4, expected: 4, healthy: true },
    dbOk: true,
  });
  assert.equal(blockedByGate.canSignOff, false);
  assert.ok(blockedByGate.blockers.some((b) => b.includes("Secure")));

  const phase2Ready = evaluatePhaseReadiness({
    phase: 2,
    gates,
    mesh: { live: 0, expected: 4, healthy: false },
    dbOk: false,
  });
  assert.equal(phase2Ready.canSignOff, true);
});

test("normalizeGates keeps only known gates and statuses", () => {
  const gates = normalizeGates({
    functional: { status: "pass", notes: "checked" },
    secure: { status: "bogus", notes: 12 },
    extra: { status: "pass" },
  });
  assert.equal(gates.functional.status, "pass");
  assert.equal(gates.functional.notes, "checked");
  assert.equal(gates.secure.status, "pending");
  assert.equal(gates.secure.notes, "");
  assert.equal(Object.keys(gates).length, 6);
});
