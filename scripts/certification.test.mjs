// Tests for Phase 4 certification practical scenario helpers and QA gate.
// Run with plain Node: `npm run test:cert`.
import test from "node:test";
import assert from "node:assert/strict";
import {
  PRACTICAL_MIN_ANSWER_LENGTH,
  PRACTICAL_PASS_MARK,
  PRACTICAL_ROLES,
  criteriaForRole,
  practicalRequiredFor,
  practicalScenarioFor,
  scorePracticalAnswer,
} from "../src/lib/pitboss/practical-scenario.ts";
import { buildRoleCertificationUpdate } from "../src/lib/pitboss/cert-role.ts";
import {
  QA_GATES,
  emptyGates,
  evaluatePhaseReadiness,
} from "../src/lib/pitboss/infra.ts";

function allPassGates() {
  const gates = emptyGates();
  for (const gate of QA_GATES) gates[gate.id] = { status: "pass", notes: "ok" };
  return gates;
}

const goodStewardAnswer =
  "Car A is at fault for an illegal divebomb under Rule 12.4. Car A locked its wheels " +
  "and made avoidable contact with Car B. Because the telemetry and replay show Car A " +
  "was not alongside at the braking point, I issue a 10-second time penalty and 2 penalty " +
  "points. The incident is recorded and the team is notified; the driver may appeal within 48 hours.";

const goodBsacAnswer =
  "The team breached the salary cap rule under Article 7.2 by exceeding the cap by $12,000,000. " +
  "The ledger and contract audit documents show the delayed payment was a bonus for this season. " +
  "As a corrective sanction the BSAC imposes a $2,000,000 fine and a cap reduction next season. " +
  "The team is given written notice and an opportunity for a hearing and appeal before the board.";

test("practical scenario is required for STW and BSAC", () => {
  assert.deepEqual([...PRACTICAL_ROLES], ["STW", "BSAC"]);
  assert.equal(practicalRequiredFor("STW"), true);
  assert.equal(practicalRequiredFor("BSAC"), true);
  assert.equal(practicalRequiredFor("DRV"), false);
  assert.equal(practicalRequiredFor("DRV", true), true);
  assert.equal(practicalRequiredFor("STW", false), false);
});

test("scenario has a prompt and criteria for steward and BSAC", () => {
  const stw = practicalScenarioFor("STW");
  assert.equal(stw.roleCode, "STW");
  assert.ok(stw.prompt.length > 100);
  assert.ok(stw.criteria.length >= 4);
  assert.equal(stw.criteria, criteriaForRole("STW"));

  const bsac = practicalScenarioFor("BSAC");
  assert.equal(bsac.roleCode, "BSAC");
  assert.notEqual(bsac.prompt, stw.prompt);
  assert.ok(bsac.criteria.length >= 4);
});

test("practical answer is scored server-side against criteria", () => {
  const stw = practicalScenarioFor("STW");
  const good = scorePracticalAnswer(goodStewardAnswer, stw.criteria);
  assert.equal(good.passed, true);
  assert.equal(good.score, 100);
  assert.deepEqual(good.missed, []);

  const bsac = practicalScenarioFor("BSAC");
  const goodBsac = scorePracticalAnswer(goodBsacAnswer, bsac.criteria);
  assert.equal(goodBsac.passed, true);
  assert.equal(goodBsac.score, 100);

  const tooShort = scorePracticalAnswer("Car A at fault, rule breach, penalty.", stw.criteria);
  assert.equal(tooShort.passed, false);

  const empty = scorePracticalAnswer("", stw.criteria);
  assert.equal(empty.passed, false);
  assert.equal(empty.score, 0);

  const partial = scorePracticalAnswer(
    "Car A was at fault and broke a rule. ".repeat(4),
    stw.criteria
  );
  assert.equal(partial.passed, false);
  assert.ok(partial.missed.length > 0);
  assert.ok(PRACTICAL_MIN_ANSWER_LENGTH >= 80);
  assert.ok(PRACTICAL_PASS_MARK >= 80);
});

test("repeating or listing keywords does not pass the practical", () => {
  const stw = practicalScenarioFor("STW");

  const repeated = "fault rule penalty evidence report. ".repeat(20);
  const repeatedResult = scorePracticalAnswer(repeated, stw.criteria);
  assert.equal(repeatedResult.passed, false);
  assert.ok(repeatedResult.feedback.includes("different substantive words"));

  const keywordList =
    "Car A fault rule article penalty pp evidence telemetry report record review steward. ".repeat(3);
  const listResult = scorePracticalAnswer(keywordList, stw.criteria);
  assert.equal(listResult.passed, false);

  const padded =
    "fault rule penalty evidence report " +
    "apple banana cherry dolphin eagle falcon grape harbour island jungle " +
    "kettle lemon mango nectar olive pepper quartz river silver tiger " +
    "umbrella velvet walnut yellow zebra anchor bridge candle desert";
  const paddedResult = scorePracticalAnswer(padded, stw.criteria);
  assert.equal(paddedResult.passed, false);
  assert.ok(paddedResult.feedback.includes("full sentences"));
});

test("a practical pass certifies only the relevant role", () => {
  const now = "2026-12-24T00:00:00.000Z";
  const steward = buildRoleCertificationUpdate("STW", [], now);
  assert.deepEqual(steward.certified_roles, ["STW"]);
  assert.equal(steward.certified, undefined);
  assert.equal(steward.certified_at, undefined);

  const again = buildRoleCertificationUpdate("stw", ["STW"], now);
  assert.deepEqual(again.certified_roles, ["STW"]);

  const bsac = buildRoleCertificationUpdate("BSAC", ["STW"], now);
  assert.deepEqual(bsac.certified_roles, ["STW", "BSAC"]);
  assert.equal(bsac.certified, undefined);

  const driver = buildRoleCertificationUpdate("DRV", ["STW"], now);
  assert.deepEqual(driver.certified_roles, ["STW", "DRV"]);
  assert.equal(driver.certified, true);
  assert.equal(driver.certified_at, now);
});

test("Phase 4 sign-off requires the full exam flow including a passed practical", () => {
  const gates = allPassGates();
  const base = {
    roleRequirements: 11,
    activeQuestions: 400,
    passedCerts: 2,
    activeLicences: 2,
    practicalRoles: 3,
    practicalPassed: 1,
  };
  assert.equal(evaluatePhaseReadiness({ phase: 4, gates, examFlow: base }).canSignOff, true);

  const noPractical = evaluatePhaseReadiness({
    phase: 4,
    gates,
    examFlow: { ...base, practicalPassed: 0 },
  });
  assert.equal(noPractical.canSignOff, false);
  assert.ok(noPractical.blockers.some((b) => b.includes("practical")));

  const noCerts = evaluatePhaseReadiness({
    phase: 4,
    gates,
    examFlow: { ...base, passedCerts: 0, activeLicences: 0 },
  });
  assert.equal(noCerts.canSignOff, false);
  assert.ok(noCerts.blockers.some((b) => b.includes("passed certification")));
  assert.ok(noCerts.blockers.some((b) => b.includes("licence")));

  const missing = evaluatePhaseReadiness({ phase: 4, gates, examFlow: null });
  assert.equal(missing.canSignOff, false);
});
