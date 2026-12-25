// Tests for Phase 3 league system helpers.
// Run with plain Node: `npm run test:league`.
import test from "node:test";
import assert from "node:assert/strict";
import {
  LEAGUE_TIERS,
  canReviewApplication,
  deriveOnboardingSteps,
  evaluateLeagueSovereignty,
  nextApplicationStatus,
  normalizeLeagueTier,
  validateApplicationInput,
  validateDirectJoin,
} from "../src/lib/league-system.ts";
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

test("subscription tiers accept only the four known tiers", () => {
  assert.deepEqual([...LEAGUE_TIERS], ["free", "pro", "enterprise", "white_label"]);
  assert.equal(normalizeLeagueTier("PRO"), "pro");
  assert.equal(normalizeLeagueTier(" white_label "), "white_label");
  assert.equal(normalizeLeagueTier("gold"), null);
  assert.equal(normalizeLeagueTier(null), null);
});

test("league sovereignty requires TRL and WSC and every league isolated", () => {
  const ok = evaluateLeagueSovereignty([
    { slug: "trl", isolated: true },
    { slug: "wsc", isolated: true },
    { slug: "aarl", isolated: true },
  ]);
  assert.equal(ok.ok, true);
  assert.equal(ok.trl, true);
  assert.equal(ok.wsc, true);
  assert.deepEqual(ok.unisolated, []);
  assert.deepEqual(ok.blockers, []);

  const missing = evaluateLeagueSovereignty([{ slug: "trl", isolated: true }]);
  assert.equal(missing.ok, false);
  assert.equal(missing.wsc, false);
  assert.ok(missing.blockers.some((b) => b.includes("WSC")));

  const leaky = evaluateLeagueSovereignty([
    { slug: "trl", isolated: true },
    { slug: "wsc", isolated: false },
  ]);
  assert.equal(leaky.ok, false);
  assert.deepEqual(leaky.unisolated, ["wsc"]);
  assert.ok(leaky.blockers.some((b) => b.includes("not isolated")));
});

test("application validation enforces the approval gate inputs", () => {
  const open = { id: "l1", slug: "trl", is_public: true, pitboss_status: "active", applications_open: true };
  const base = { league: open, isMember: false, hasPending: false };

  assert.equal(validateApplicationInput({ ...base, message: "  hello  " }).ok, true);
  const ok = validateApplicationInput({ ...base, message: "  hello  " });
  assert.equal(ok.ok && ok.message, "hello");

  assert.equal(validateApplicationInput({ ...base, league: null }).status, 404);
  assert.equal(
    validateApplicationInput({
      ...base,
      league: { ...open, slug: "pitboss" },
    }).status,
    404
  );
  assert.equal(
    validateApplicationInput({ ...base, league: { ...open, is_public: false } }).status,
    403
  );
  assert.equal(
    validateApplicationInput({
      ...base,
      league: { ...open, pitboss_status: "inactive" },
    }).status,
    403
  );
  assert.equal(
    validateApplicationInput({
      ...base,
      league: { ...open, applications_open: false },
    }).status,
    403
  );
  assert.equal(validateApplicationInput({ ...base, isMember: true }).status, 409);
  assert.equal(validateApplicationInput({ ...base, hasPending: true }).status, 409);
  // A denied application is neither a membership nor pending, so re-applying works.
  assert.equal(validateApplicationInput({ ...base, message: 'try again' }).ok, true);
  assert.equal(
    validateApplicationInput({ ...base, message: "x".repeat(1001) }).status,
    400
  );
});

test("direct join is closed for leagues that use applications", () => {
  const league = {
    id: "l1",
    slug: "trl",
    is_public: true,
    pitboss_status: "active",
    requires_application: true,
  };
  const blocked = validateDirectJoin(league);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.status, 403);
  assert.ok(blocked.error.includes("applications"));

  assert.equal(validateDirectJoin({ ...league, requires_application: false }).ok, true);
  assert.equal(validateDirectJoin({ ...league, requires_application: null }).status, 403);
  assert.equal(validateDirectJoin({ ...league, is_public: false }).status, 403);
  assert.equal(validateDirectJoin({ ...league, pitboss_status: "inactive" }).status, 403);
  assert.equal(validateDirectJoin({ ...league, slug: "pitboss" }).status, 404);
  assert.equal(validateDirectJoin(null).status, 404);
});

test("only pending applications can be approved or denied", () => {
  assert.equal(canReviewApplication("pending", "approve"), true);
  assert.equal(canReviewApplication("pending", "deny"), true);
  assert.equal(canReviewApplication("approved", "approve"), false);
  assert.equal(canReviewApplication("denied", "deny"), false);
  assert.equal(canReviewApplication("pending", "other"), false);
  assert.equal(nextApplicationStatus("approve"), "approved");
  assert.equal(nextApplicationStatus("deny"), "denied");
});

test("onboarding steps group setup checks and report progress", () => {
  const checks = [
    { id: "basics", group: "Basics", status: "done" },
    { id: "currency", group: "Basics", status: "done" },
    { id: "discord_server", group: "Discord", status: "done" },
    { id: "role_map", group: "People", status: "partial" },
    { id: "rulebook", group: "Rules & Certification", status: "todo" },
    { id: "cert_roles", group: "Rules & Certification", status: "todo" },
    { id: "packet_constitution", group: "Governance packet", status: "done" },
    { id: "packet_bylaws", group: "Governance packet", status: "todo" },
    { id: "live", group: "Go live", status: "todo" },
  ];
  const { steps, percent } = deriveOnboardingSteps(checks);
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
  assert.equal(byId.profile.status, "done");
  assert.equal(byId.rulebook.status, "todo");
  assert.equal(byId.governance.status, "partial");
  assert.equal(byId.governance.checksTotal, 2);
  assert.equal(byId.live.status, "todo");
  assert.ok(percent > 0 && percent < 100);
});

test("Phase 3 sign-off requires TRL, WSC and isolated leagues", () => {
  const gates = allPassGates();
  const ready = evaluatePhaseReadiness({
    phase: 3,
    gates,
    leagueSystem: { trl: true, wsc: true, unisolated: [] },
  });
  assert.equal(ready.canSignOff, true);

  const blocked = evaluatePhaseReadiness({
    phase: 3,
    gates,
    leagueSystem: { trl: true, wsc: false, unisolated: ["rush-racing"] },
  });
  assert.equal(blocked.canSignOff, false);
  assert.ok(blocked.blockers.some((b) => b.includes("WSC")));
  assert.ok(blocked.blockers.some((b) => b.includes("rush-racing")));

  const missing = evaluatePhaseReadiness({ phase: 3, gates, leagueSystem: null });
  assert.equal(missing.canSignOff, false);
});
