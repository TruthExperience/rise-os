// Tests for the Phase 6 telemetry compliance engine.
// Run with plain Node: `npm run test:compliance`.
import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateRoundCompliance,
  complianceCsv,
  complianceJson,
  compliancePdf,
} from "../src/lib/pitboss/telemetry-compliance.ts";

const RACE_TIME = "2026-12-12T19:45:00.000Z";
const NOW = "2026-12-12T21:30:00.000Z";

const baseRound = {
  leagueId: "league-1",
  leagueName: "Truth Racing League",
  roundId: "round-1",
  roundName: "Singapore",
  roundNumber: 5,
  raceTime: RACE_TIME,
  now: NOW,
  expectedDrivers: [
    { driverId: "d1", name: "Clean Driver" },
    { driverId: "d2", name: "Dropout Driver" },
    { driverId: "d3", name: "Suspicious Driver" },
    { driverId: "d4", name: "No Data Driver" },
    { driverId: "d5", name: "Absent Driver" },
    { driverId: "d6", name: "Stale Live Driver" },
  ],
  sessions: [
    {
      id: "s1", driverId: "d1", sessionUid: "u1", sessionType: "race", track: "Singapore",
      status: "completed", startedAt: "2026-12-12T19:45:00.000Z", endedAt: "2026-12-12T20:50:00.000Z",
      lapCount: 20, liveUpdatedAt: "2026-12-12T20:49:00.000Z",
      snapshot: { sessionTimeLeftS: 0, sessionDurationS: 3600, totalLaps: 20, currentLap: 20, resultStatus: 3 },
    },
    {
      id: "s2", driverId: "d2", sessionUid: "u2", sessionType: "race", track: "Singapore",
      status: "completed", startedAt: "2026-12-12T19:45:00.000Z", endedAt: "2026-12-12T20:10:00.000Z",
      lapCount: 8, liveUpdatedAt: "2026-12-12T20:10:00.000Z",
      snapshot: { sessionTimeLeftS: 0, sessionDurationS: 3600, totalLaps: 20, currentLap: 8, resultStatus: 2 },
    },
    {
      id: "s3", driverId: "d3", sessionUid: "u3", sessionType: "race", track: "Singapore",
      status: "completed", startedAt: "2026-12-12T19:45:00.000Z", endedAt: "2026-12-12T20:11:30.000Z",
      lapCount: 8, liveUpdatedAt: "2026-12-12T20:10:00.000Z",
      snapshot: { sessionTimeLeftS: 0, sessionDurationS: 3600, totalLaps: 20, currentLap: 8, resultStatus: 2 },
    },
    {
      id: "s4", driverId: "d4", sessionUid: "u4", sessionType: "race", track: "Singapore",
      status: "completed", startedAt: "2026-12-12T19:46:00.000Z", endedAt: "2026-12-12T20:00:00.000Z",
      lapCount: 0, liveUpdatedAt: "2026-12-12T20:00:00.000Z",
      snapshot: { sessionTimeLeftS: 3300, sessionDurationS: 3600, totalLaps: 20, currentLap: 0, resultStatus: 2 },
    },
    // Outside the session window: must not count for d5.
    {
      id: "s5", driverId: "d5", sessionUid: "u5", sessionType: "race", track: "Singapore",
      status: "completed", startedAt: "2026-12-10T19:45:00.000Z", endedAt: "2026-12-10T20:50:00.000Z",
      lapCount: 20, liveUpdatedAt: "2026-12-10T20:49:00.000Z",
      snapshot: { sessionTimeLeftS: 0, sessionDurationS: 3600, totalLaps: 20, currentLap: 20, resultStatus: 3 },
    },
    {
      id: "s6", driverId: "d6", sessionUid: "u6", sessionType: "race", track: "Singapore",
      status: "active", startedAt: "2026-12-12T19:45:00.000Z", endedAt: null,
      lapCount: 5, liveUpdatedAt: "2026-12-12T20:00:00.000Z",
      snapshot: { sessionTimeLeftS: 0, sessionDurationS: 3600, totalLaps: 20, currentLap: 5, resultStatus: 2 },
    },
  ],
  incidents: [
    {
      id: "i1",
      driverId: "d3",
      createdAt: "2026-12-12T20:10:45.000Z",
      incidentType: "Collision",
      lap: 8,
    },
    // Same driver, but far outside the 60 second window.
    {
      id: "i2",
      driverId: "d2",
      createdAt: "2026-12-12T20:20:00.000Z",
      incidentType: "Track limits",
      lap: 9,
    },
  ],
};

function recordsByDriver(report) {
  return Object.fromEntries(report.records.map((r) => [r.driverId, r]));
}

test("compliance statuses and scores follow the rules", () => {
  const report = evaluateRoundCompliance(baseRound);
  const byId = recordsByDriver(report);

  assert.equal(byId.d1.status, "compliant");
  assert.equal(byId.d1.score, 100);

  assert.equal(byId.d2.status, "mid_session_dropout");
  assert.equal(byId.d2.score, 60);
  assert.equal(byId.d2.incidentNearby, null);
  assert.equal(byId.d2.dropoutAt, "2026-12-12T20:10:00.000Z");

  assert.equal(byId.d3.status, "suspicious_dropout");
  assert.equal(byId.d3.score, 40);
  assert.equal(byId.d3.incidentNearby.id, "i1");
  assert.equal(byId.d3.incidentNearby.secondsFromDropout, 45);

  assert.equal(byId.d4.status, "no_game_data");
  assert.equal(byId.d4.score, 30);

  assert.equal(byId.d5.status, "never_connected");
  assert.equal(byId.d5.score, 0);

  assert.equal(byId.d6.status, "mid_session_dropout");
  assert.equal(byId.d6.score, 60);
  assert.equal(byId.d6.dropoutReason, "stale_live");

  assert.deepEqual(report.counts, {
    compliant: 1,
    suspicious_dropout: 1,
    mid_session_dropout: 2,
    no_game_data: 1,
    never_connected: 1,
  });
  assert.equal(report.averageScore, 48);
  assert.equal(report.incidentsConsidered, 2);
  assert.equal(report.windowStart, "2026-12-12T17:45:00.000Z");
  assert.equal(report.windowEnd, "2026-12-12T23:45:00.000Z");
});

test("an early ended practice session is a mid-session dropout", () => {
  const report = evaluateRoundCompliance({
    ...baseRound,
    expectedDrivers: [{ driverId: "p1", name: "Practice Driver" }],
    incidents: [],
    sessions: [
      {
        id: "sp1", driverId: "p1", sessionUid: "up1", sessionType: "practice", track: "Singapore",
        status: "completed", startedAt: "2026-12-12T18:00:00.000Z", endedAt: "2026-12-12T18:10:00.000Z",
        lapCount: 3, liveUpdatedAt: "2026-12-12T18:10:00.000Z",
        snapshot: { sessionTimeLeftS: 1200, sessionDurationS: 1800, totalLaps: 0, currentLap: 3, resultStatus: 2 },
      },
    ],
  });
  assert.equal(report.records[0].status, "mid_session_dropout");
  assert.equal(report.records[0].dropoutReason, "ended_early");
  assert.equal(report.records[0].remainingSeconds, 1200);
});

test("CSV, JSON and PDF exports include the report", () => {
  const report = evaluateRoundCompliance(baseRound);

  const csv = complianceCsv(report);
  const csvLines = csv.split("\r\n");
  assert.equal(csvLines.length, 7);
  assert.match(csvLines[0], /^League,Round,Race Start,Driver,Driver ID,Status,Score,/);
  assert.match(csv, /Suspicious Driver,.*Suspicious dropout,40/);
  assert.match(csv, /Absent Driver,.*Never connected,0/);

  const json = JSON.parse(complianceJson(report));
  assert.equal(json.roundName, "Singapore");
  assert.equal(json.records.length, 6);
  assert.equal(json.averageScore, 48);

  const pdf = compliancePdf(report);
  const pdfText = pdf.toString("latin1");
  assert.ok(pdfText.startsWith("%PDF-1.4"));
  assert.ok(pdfText.trimEnd().endsWith("%%EOF"));
  assert.ok(pdfText.includes("/Type /Catalog"));
  assert.ok(pdfText.includes("PitBoss Telemetry Compliance Report"));
  assert.ok(pdfText.includes("Suspicious dropout"));
  const xrefMatch = pdfText.match(/startxref\n(\d+)\n%%EOF/);
  assert.ok(xrefMatch);
  const xrefOffset = Number(xrefMatch[1]);
  assert.equal(pdfText.slice(xrefOffset, xrefOffset + 4), "xref");
});
