// Tests for the SportsBoss governance rules.
// Run with plain Node: `npm run test:sportsboss`.
import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_BODY,
  MAX_TITLE,
  canCastVote,
  canDecideMotion,
  describeEvaluation,
  evaluateMotion,
  groupPassedMotionsByDocument,
  motionNumberLabel,
  packetCodeForCategory,
  packetUpdateDue,
  normalizeMotionCategory,
  normalizeVoteChoice,
  normalizeVoteThreshold,
  parseMotionNumber,
  quorumRequired,
  tallyVotes,
  thresholdMet,
  validateMotionInput,
} from "../src/lib/sportsboss/governance.ts";
import {
  growthFor,
  normalizeClassYear,
  normalizeDevTrait,
  projectOverall,
  validateDevelopmentInput,
} from "../src/lib/sportsboss/development.ts";
import {
  canDecideDispute,
  disputeNumberLabel,
  disputePanelText,
  disputeRulingDm,
  disputeRulingText,
  needsNotifyRetry,
  normalizeDisputeCategory,
  normalizeDisputeStatus,
  normalizeNotifyStatus,
  parseDisputeNumber,
  validateDisputeDecision,
  validateDisputeInput,
} from "../src/lib/sportsboss/disputes.ts";
import {
  isValidTimezone,
  parseBubbleTeamNames,
  readBubbleTeams,
} from "../src/lib/dynasty/types.ts";
import {
  formatLocalTime,
  nextNinePm,
  parseRankedTeams,
  rankingsLines,
  readDiscordRoleId,
  readRankings,
  readRulesText,
  summarizeReadiness,
} from "../src/lib/dynasty/team-tools.ts";
import {
  buildStandings,
  formatWinPct,
  sortConferenceRows,
} from "../src/lib/sportsboss/standings-tools.ts";
import {
  auditPlayerHistory,
  auditRoster,
  auditSeasonSchedule,
  careerRecordLabel,
  cleanLeagueText,
  coachPanelText,
  competitionPanelText,
  formatReportNumber,
  historyPanelText,
  isReadableClassYear,
  minimumScheduleWeeks,
  normalizeHistoryKind,
  parseCount,
  parseReportNumber,
  qualifyPlayoffTeams,
  rankCoachLegacy,
  rankingsPanelText,
  roundRobinSchedule,
  scoreReportText,
  sortStandingRows,
} from "../src/lib/dynasty/league-tools.ts";
import {
  POLL_NUMBER_EMOJI,
  formatMatchupNumber,
  parseMatchupNumber,
  parsePollOptions,
  pollMessageText,
} from "../src/lib/dynasty/matchup-tools.ts";
import {
  ANNOUNCEMENT_EVENTS,
  announcementSettingsWithChannel,
  announcementSettingsWithEvent,
  announcementSummaryLines,
  isAnnouncementChannelId,
  readAnnouncementSettings,
} from "../src/lib/discord/announce-tools.ts";
import { parseSeasonSchedule } from "../src/lib/dynasty/season-schedule.ts";
import {
  NOTIFICATION_RETENTION_DEFAULT_DAYS,
  NOTIFICATION_RETENTION_MAX_DAYS,
  notificationAlerts,
  notificationCsv,
  notificationRetentionCutoffIso,
  notificationRetentionSettings,
  notificationStats,
  notificationTimeline,
  readNotificationRetentionDays,
} from "../src/lib/dynasty/notification-tools.ts";
import { summarizeCoachDisputes } from "../src/lib/dynasty/reliability-tools.ts";
import {
  emojiMark,
  findTeamClaimIssues,
  matchTeamEmoji,
  normalizeEmojiKey,
  teamHistoryLabel,
  teamScheduleText,
  teamSelectionPanelText,
  weekControlTarget,
  weeklyOpsCard,
} from "../src/lib/dynasty/team-admin-tools.ts";
import {
  communitySettingsWithChannel,
  communityStatusLabel,
  normalizeCommunityQueueStatus,
  normalizeCommunityStatus,
  readCommunityChannel,
  validateCommunityDecision,
} from "../src/lib/dynasty/community-tools.ts";
import {
  parseBackupSnapshot,
  verifyDynastyData,
} from "../src/lib/dynasty/recovery-tools.ts";

test("motion input is cleaned and validated", () => {
  const ok = validateMotionInput({
    title: "  Adopt a   two-thirds rule ",
    body: "  All roster rule changes need two thirds of active coaches.  ",
    category: "roster",
    threshold: "two_thirds",
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.ok && ok.title, "Adopt a two-thirds rule");
  assert.equal(
    ok.ok && ok.body,
    "All roster rule changes need two thirds of active coaches."
  );
  assert.equal(ok.ok && ok.category, "roster");
  assert.equal(ok.ok && ok.threshold, "two_thirds");

  assert.equal(validateMotionInput({ title: "Hi", body: "Long enough body" }).ok, false);
  assert.equal(
    validateMotionInput({ title: "A valid title", body: "short" }).ok,
    false
  );
  assert.equal(
    validateMotionInput({ title: "x".repeat(MAX_TITLE + 1), body: "A long enough body" }).ok,
    false
  );
  assert.equal(
    validateMotionInput({ title: "A valid title", body: "x".repeat(MAX_BODY + 1) }).ok,
    false
  );
  assert.equal(
    validateMotionInput({ title: "A valid title", body: "A long enough body", category: "trades" }).ok,
    false
  );
  assert.equal(
    validateMotionInput({ title: "A valid title", body: "A long enough body", threshold: "half" }).ok,
    false
  );
});

test("unknown category and threshold fall back to safe defaults", () => {
  assert.equal(normalizeMotionCategory("bylaws"), "bylaws");
  assert.equal(normalizeMotionCategory("nonsense"), "other");
  assert.equal(normalizeMotionCategory(null), "other");
  assert.equal(normalizeVoteThreshold("unanimous"), "unanimous");
  assert.equal(normalizeVoteThreshold("nonsense"), "simple_majority");
});

test("vote choices accept only yes, no and abstain", () => {
  assert.equal(normalizeVoteChoice(" YES "), "yes");
  assert.equal(normalizeVoteChoice("no"), "no");
  assert.equal(normalizeVoteChoice("Abstain"), "abstain");
  assert.equal(normalizeVoteChoice("maybe"), null);
  assert.equal(normalizeVoteChoice(null), null);
});

test("tally counts each choice and separates quorum from decision", () => {
  const tally = tallyVotes([
    { choice: "yes" },
    { choice: "yes" },
    { choice: "no" },
    { choice: "abstain" },
    { choice: "unknown" },
  ]);
  assert.equal(tally.yes, 2);
  assert.equal(tally.no, 1);
  assert.equal(tally.abstain, 1);
  assert.equal(tally.total, 4);
  assert.equal(tally.decided, 3);
});

test("quorum is a majority of eligible voters, at least one", () => {
  assert.equal(quorumRequired(0), 0);
  assert.equal(quorumRequired(1), 1);
  assert.equal(quorumRequired(2), 1);
  assert.equal(quorumRequired(3), 2);
  assert.equal(quorumRequired(12), 6);
  assert.equal(quorumRequired(13), 7);
});

test("thresholds decide yes against yes + no", () => {
  assert.equal(thresholdMet("simple_majority", 2, 1), true);
  assert.equal(thresholdMet("simple_majority", 1, 1), false);
  assert.equal(thresholdMet("simple_majority", 0, 0), false);

  assert.equal(thresholdMet("two_thirds", 2, 1), true);
  assert.equal(thresholdMet("two_thirds", 3, 2), false);
  assert.equal(thresholdMet("two_thirds", 4, 2), true);

  assert.equal(thresholdMet("unanimous", 3, 0), true);
  assert.equal(thresholdMet("unanimous", 3, 1), false);
  assert.equal(thresholdMet("unanimous", 0, 0), false);
});

test("evaluateMotion combines quorum and threshold", () => {
  // 10 eligible → quorum 5. 4 yes, 1 no, 1 abstain → 6 ballots, simple majority.
  const passed = evaluateMotion({
    threshold: "simple_majority",
    eligibleCount: 10,
    votes: [
      { choice: "yes" },
      { choice: "yes" },
      { choice: "yes" },
      { choice: "yes" },
      { choice: "no" },
      { choice: "abstain" },
    ],
  });
  assert.equal(passed.quorumRequired, 5);
  assert.equal(passed.quorumMet, true);
  assert.equal(passed.thresholdMet, true);
  assert.equal(passed.outcome, "passed");
  assert.equal(passed.percentYes, 80);

  // Enough votes, wrong balance for a two-thirds rule: 3 yes, 2 no.
  const short = evaluateMotion({
    threshold: "two_thirds",
    eligibleCount: 10,
    votes: [
      { choice: "yes" },
      { choice: "yes" },
      { choice: "yes" },
      { choice: "no" },
      { choice: "no" },
    ],
  });
  assert.equal(short.quorumMet, true);
  assert.equal(short.thresholdMet, false);
  assert.equal(short.outcome, "failed");

  // A motion can carry the threshold and still fail without quorum.
  const noQuorum = evaluateMotion({
    threshold: "simple_majority",
    eligibleCount: 10,
    votes: [{ choice: "yes" }, { choice: "yes" }],
  });
  assert.equal(noQuorum.thresholdMet, true);
  assert.equal(noQuorum.quorumMet, false);
  assert.equal(noQuorum.outcome, "failed");
  assert.ok(describeEvaluation(noQuorum, "simple_majority").includes("no quorum"));

  // No eligible voters means no quorum even though nobody voted no.
  const nobody = evaluateMotion({
    threshold: "simple_majority",
    eligibleCount: 0,
    votes: [{ choice: "yes" }],
  });
  assert.equal(nobody.quorumRequired, 0);
  assert.equal(nobody.quorumMet, false);
  assert.equal(nobody.outcome, "failed");
});

test("abstentions count toward quorum but not toward the threshold", () => {
  // 4 eligible → quorum 2. One yes and one abstain: quorum met, one yes.
  const result = evaluateMotion({
    threshold: "simple_majority",
    eligibleCount: 4,
    votes: [{ choice: "yes" }, { choice: "abstain" }],
  });
  assert.equal(result.quorumMet, true);
  assert.equal(result.thresholdMet, true);
  assert.equal(result.outcome, "passed");
  assert.equal(result.percentYes, 100);
});

test("voting and closing are gated on status and eligibility", () => {
  assert.equal(canCastVote({ status: "open", eligible: true }).ok, true);
  const closed = canCastVote({ status: "passed", eligible: true });
  assert.equal(closed.ok, false);
  assert.ok(!closed.ok && closed.error.includes("no longer takes votes"));
  const ineligible = canCastVote({ status: "open", eligible: false });
  assert.equal(ineligible.ok, false);
  assert.ok(!ineligible.ok && ineligible.error.includes("coaches"));

  assert.equal(canDecideMotion("open", "close"), true);
  assert.equal(canDecideMotion("open", "withdraw"), true);
  assert.equal(canDecideMotion("passed", "close"), false);
  assert.equal(canDecideMotion("open", "delete"), false);
});

test("a passed motion maps to the matching governance packet document", () => {
  const cfb = [{ code: "CONST" }, { code: "BYLAW" }, { code: "COMP" }, { code: "ROSTER" }, { code: "RECRUIT" }, { code: "COND" }, { code: "DISC" }];
  assert.equal(packetCodeForCategory("bylaws", cfb), "BYLAW");
  assert.equal(packetCodeForCategory("competition", cfb), "COMP");
  assert.equal(packetCodeForCategory("roster", cfb), "ROSTER");
  assert.equal(packetCodeForCategory("draft", cfb), "RECRUIT");
  assert.equal(packetCodeForCategory("conduct", cfb), "COND");
  assert.equal(packetCodeForCategory("discipline", cfb), "DISC");
  assert.equal(packetCodeForCategory("other", cfb), null);

  // Soccer uses SQUAD and TRANSFER instead of ROSTER and DRAFT.
  const soccer = [{ code: "CONST" }, { code: "BYLAW" }, { code: "COMP" }, { code: "SQUAD" }, { code: "TRANSFER" }, { code: "COND" }, { code: "DISC" }];
  assert.equal(packetCodeForCategory("roster", soccer), "SQUAD");
  assert.equal(packetCodeForCategory("draft", soccer), "TRANSFER");

  // Racing uses SPORT and STWD.
  const racing = [{ code: "CONST" }, { code: "BYLAW" }, { code: "SPORT" }, { code: "TECH" }, { code: "STWD" }, { code: "COND" }];
  assert.equal(packetCodeForCategory("competition", racing), "SPORT");
  assert.equal(packetCodeForCategory("discipline", racing), "STWD");
  // A category with no document in this packet is not linked to a wrong PDF.
  assert.equal(packetCodeForCategory("roster", racing), null);
});

test("passed motions group under their document and skip unmatched ones", () => {
  const documents = [{ code: "BYLAW" }, { code: "COMP" }, { code: "COND" }];
  const updates = groupPassedMotionsByDocument(
    [
      { motion_number: 3, title: "Expand playoffs", category: "competition", decided_at: "2026-12-20T00:00:00Z" },
      { motion_number: 2, title: "Silence rule", category: "conduct", decided_at: null },
      { motion_number: 1, title: "Change the logo", category: "other", decided_at: null },
      { motion_number: 4, title: "Roster cap change", category: "roster", decided_at: null },
    ],
    documents
  );
  assert.deepEqual(Object.keys(updates).sort(), ["COMP", "COND"]);
  assert.equal(updates.COMP.length, 1);
  assert.equal(updates.COMP[0].motion_number, 3);
  assert.equal(updates.COMP[0].title, "Expand playoffs");
  assert.equal(updates.COND[0].motion_number, 2);
  assert.equal(updates.BYLAW, undefined);
});

test("an update notice clears when the PDF is re-uploaded after the motion passed", () => {
  const decided = "2026-12-20T12:00:00.000Z";
  assert.equal(packetUpdateDue(null, decided), true); // no PDF yet
  assert.equal(packetUpdateDue("2026-12-10T12:00:00.000Z", decided), true); // uploaded before
  assert.equal(packetUpdateDue("2026-12-25T12:00:00.000Z", decided), false); // re-uploaded after
  assert.equal(packetUpdateDue(decided, decided), false); // same moment counts as after
  assert.equal(packetUpdateDue("not-a-date", decided), true);
  assert.equal(packetUpdateDue(null, null), true);

  const updates = groupPassedMotionsByDocument(
    [
      { motion_number: 1, title: "Expand playoffs", category: "competition", decided_at: decided },
      { motion_number: 2, title: "Silence rule", category: "conduct", decided_at: decided },
      { motion_number: 3, title: "Change amendment vote", category: "bylaws", decided_at: decided },
    ],
    [
      { code: "COMP", uploadedAt: "2026-12-01T00:00:00.000Z" }, // old PDF: notice shows
      { code: "COND", uploadedAt: null }, // no PDF yet: notice shows
      { code: "BYLAW", uploadedAt: "2026-12-24T00:00:00.000Z" }, // re-uploaded: cleared
    ]
  );
  assert.deepEqual(Object.keys(updates).sort(), ["COMP", "COND"]);
  assert.equal(updates.BYLAW, undefined);
});

test("motion numbers format and parse", () => {
  assert.equal(motionNumberLabel(1), "M-001");
  assert.equal(motionNumberLabel(42), "M-042");
  assert.equal(parseMotionNumber("M-003"), 3);
  assert.equal(parseMotionNumber("m12"), 12);
  assert.equal(parseMotionNumber("7"), 7);
  assert.equal(parseMotionNumber("0"), null);
  assert.equal(parseMotionNumber("motion"), null);
  assert.equal(parseMotionNumber(null), null);
});

// ─── Draft module rules ─────────────────────────────────────────────────

import {
  onClock,
  pickLabel,
  pickSlot,
  readTeamOrder,
  totalPicks,
  validateDraftInput,
  validatePickInput,
} from "../src/lib/sportsboss/draft.ts";

test("draft input is cleaned and validated", () => {
  const ok = validateDraftInput({ name: "  2027   Rookie Draft ", rounds: "4" });
  assert.equal(ok.ok, true);
  assert.equal(ok.ok && ok.name, "2027 Rookie Draft");
  assert.equal(ok.ok && ok.rounds, 4);

  const defaults = validateDraftInput({ name: "Rookie Draft" });
  assert.equal(defaults.ok && defaults.rounds, 3);

  assert.equal(validateDraftInput({ name: "A" }).ok, false);
  assert.equal(validateDraftInput({ name: "Rookie Draft", rounds: 0 }).ok, false);
  assert.equal(validateDraftInput({ name: "Rookie Draft", rounds: 21 }).ok, false);
  assert.equal(validateDraftInput({ name: "Rookie Draft", rounds: 2.5 }).ok, false);
});

test("pick input is cleaned and validated", () => {
  const ok = validatePickInput({ player_name: "  Jalen   Carter ", position: "qb" });
  assert.equal(ok.ok, true);
  assert.equal(ok.ok && ok.playerName, "Jalen Carter");
  assert.equal(ok.ok && ok.position, "QB");

  const noPos = validatePickInput({ player_name: "Jalen Carter" });
  assert.equal(noPos.ok, true);
  assert.equal(noPos.ok && noPos.position, null);

  assert.equal(validatePickInput({ player_name: "J" }).ok, false);
  assert.equal(validatePickInput({ player_name: "x".repeat(61) }).ok, false);
  assert.equal(validatePickInput({ player_name: "Jalen Carter", position: "x".repeat(13) }).ok, false);
});

test("draft pick order repeats every round", () => {
  const order = [
    { id: "a", name: "Alpha" },
    { id: "b", name: "Bravo" },
    { id: "c", name: "Charlie" },
  ];
  assert.equal(totalPicks(3, 2), 6);
  assert.equal(totalPicks(0, 3), 0);

  assert.deepEqual(pickSlot(3, 1), { round: 1, pickInRound: 1, teamIndex: 0 });
  assert.deepEqual(pickSlot(3, 3), { round: 1, pickInRound: 3, teamIndex: 2 });
  assert.deepEqual(pickSlot(3, 4), { round: 2, pickInRound: 1, teamIndex: 0 });
  assert.equal(pickSlot(3, 0), null);
  assert.equal(pickLabel(2, 1), "R2 · P1");

  assert.equal(onClock(order, 1, 2)?.name, "Alpha");
  assert.equal(onClock(order, 4, 2)?.name, "Alpha");
  assert.equal(onClock(order, 6, 2)?.name, "Charlie");
  assert.equal(onClock(order, 7, 2), null);
  assert.equal(onClock([], 1, 2), null);
});

test("team order jsonb is read safely", () => {
  assert.deepEqual(readTeamOrder([{ id: "a", name: "Alpha" }, { name: " Bravo " }, { name: "" }, null]), [
    { id: "a", name: "Alpha" },
    { id: null, name: "Bravo" },
  ]);
  assert.deepEqual(readTeamOrder("not an array"), []);
});

// ─── Scouting module rules ───────────────────────────────────────────────

import {
  normalizeProspectStatus,
  validateProspectInput,
  validateProspectPatch,
} from "../src/lib/sportsboss/scouting.ts";
import { SPORTSBOSS_MODULES, sportsBossModulesFor, sportsBossModuleHref } from "../src/lib/sportsboss/modules.ts";

test("scouting prospect input is cleaned and validated", () => {
  const ok = validateProspectInput({
    name: "  Jalen   Carter ",
    position: "qb",
    recruit_class: "2028",
    stars: "5",
    height: "6'3\"",
    weight: 210,
    hometown: "Thomaston",
    state: "ga",
    status: "offered",
    priority: 1,
    notes: "  Elite arm  ",
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.ok && ok.value.name, "Jalen Carter");
  assert.equal(ok.ok && ok.value.position, "QB");
  assert.equal(ok.ok && ok.value.stars, 5);
  assert.equal(ok.ok && ok.value.weight, 210);
  assert.equal(ok.ok && ok.value.status, "offered");
  assert.equal(ok.ok && ok.value.notes, "Elite arm");

  const minimal = validateProspectInput({ name: "Kai", position: "edge" });
  assert.equal(minimal.ok, true);
  assert.equal(minimal.ok && minimal.value.status, "target");
  assert.equal(minimal.ok && minimal.value.stars, null);
  assert.equal(minimal.ok && minimal.value.position, "EDGE");

  assert.equal(validateProspectInput({ name: "A", position: "QB" }).ok, false);
  assert.equal(validateProspectInput({ name: "Jalen Carter", position: "" }).ok, false);
  assert.equal(validateProspectInput({ name: "Jalen Carter", position: "QB", stars: 6 }).ok, false);
  assert.equal(validateProspectInput({ name: "Jalen Carter", position: "QB", stars: 2.5 }).ok, false);
  assert.equal(validateProspectInput({ name: "Jalen Carter", position: "QB", status: "signedx" }).ok, false);
  assert.equal(validateProspectInput({ name: "Jalen Carter", position: "QB", weight: 50 }).ok, false);
  assert.equal(validateProspectInput({ name: "Jalen Carter", position: "QB", priority: 0 }).ok, false);
});

test("scouting patch changes only the fields given", () => {
  const patch = validateProspectPatch({ status: "committed", stars: "4" });
  assert.equal(patch.ok, true);
  assert.deepEqual(patch.ok && patch.value, { status: "committed", stars: 4 });

  const notes = validateProspectPatch({ notes: "  Visit set  " });
  assert.equal(notes.ok, true);
  assert.deepEqual(notes.ok && notes.value, { notes: "Visit set" });

  assert.equal(validateProspectPatch({}).ok, false);
  assert.equal(validateProspectPatch({ stars: 9 }).ok, false);
  assert.equal(normalizeProspectStatus(" COMMITTED "), "committed");
  assert.equal(normalizeProspectStatus("unknown"), null);
});

test("sportsboss modules are filtered by sport family", () => {
  const cfb = sportsBossModulesFor("cfb");
  const madden = sportsBossModulesFor("madden");
  assert.ok(cfb.some((m) => m.id === "scouting"));
  assert.equal(madden.some((m) => m.id === "scouting"), false);
  assert.equal(sportsBossModulesFor(null).length, SPORTSBOSS_MODULES.length);
  assert.equal(madden.some((m) => m.id === "draft"), true);

  const scouting = SPORTSBOSS_MODULES.find((m) => m.id === "scouting");
  assert.equal(sportsBossModuleHref(scouting), "/sportsboss/scouting");
});

test("development growth uses dev trait first, then class year", () => {
  assert.equal(growthFor({ dev_trait: "Elite", class_year: "Senior" }), 4);
  assert.equal(growthFor({ dev_trait: "x-factor", class_year: "Senior" }), 4);
  assert.equal(growthFor({ dev_trait: "Star", class_year: "Freshman" }), 3);
  assert.equal(growthFor({ dev_trait: "superstar" }), 3);
  assert.equal(growthFor({ dev_trait: "Impact" }), 2);
  assert.equal(growthFor({ dev_trait: "Normal", class_year: "Freshman" }), 1);
  assert.equal(growthFor({ dev_trait: null, class_year: "Freshman" }), 4);
  assert.equal(growthFor({ dev_trait: null, class_year: "R-So." }), 3);
  assert.equal(growthFor({ dev_trait: null, class_year: "JR" }), 2);
  assert.equal(growthFor({ dev_trait: null, class_year: "Sr." }), 1);
  assert.equal(growthFor({ dev_trait: null, class_year: "Gr." }), 1);
  assert.equal(growthFor({ dev_trait: null, class_year: null }), 1);
  assert.equal(growthFor({ dev_trait: "mystery", class_year: "weird" }), 1);
  assert.equal(normalizeClassYear("R-Fr."), "freshman");
  assert.equal(normalizeClassYear("Rf."), "freshman");
  assert.equal(normalizeDevTrait("College Star"), "star");
});

test("development projection stops at potential and never drops", () => {
  assert.equal(projectOverall({ overall: 80, potential: 90, dev_trait: "Elite" }), 84);
  assert.equal(projectOverall({ overall: 88, potential: 90, dev_trait: "Elite" }), 90);
  assert.equal(projectOverall({ overall: 92, potential: 90, class_year: "Freshman" }), 92);
  assert.equal(projectOverall({ overall: 70, potential: 75, class_year: "Junior" }), 72);
  assert.equal(projectOverall({ overall: null, potential: 90 }), null);
  assert.equal(projectOverall({ overall: 80, potential: null }), null);
});

test("development set input validates ranges and clears focus", () => {
  const full = validateDevelopmentInput({ overall: "82", potential: 91, focus: "  Deep   threat " });
  assert.equal(full.ok, true);
  assert.deepEqual(full.ok && full.value, { overall: 82, potential: 91, focus: "Deep threat" });

  const clear = validateDevelopmentInput({ focus: "" });
  assert.equal(clear.ok, true);
  assert.deepEqual(clear.ok && clear.value, { overall: undefined, potential: undefined, focus: null });

  assert.equal(validateDevelopmentInput({}).ok, false);
  assert.equal(validateDevelopmentInput({ overall: 39 }).ok, false);
  assert.equal(validateDevelopmentInput({ overall: 100 }).ok, false);
  assert.equal(validateDevelopmentInput({ potential: 39 }).ok, false);
  assert.equal(validateDevelopmentInput({ potential: 100 }).ok, false);
  assert.equal(validateDevelopmentInput({ overall: 82.5 }).ok, false);
  assert.equal(validateDevelopmentInput({ focus: "x".repeat(61) }).ok, false);
});

test("dispute numbers parse and format", () => {
  assert.equal(disputeNumberLabel(1), "D-001");
  assert.equal(disputeNumberLabel(27), "D-027");
  assert.equal(disputeNumberLabel(1234), "D-1234");
  assert.equal(parseDisputeNumber("D-001"), 1);
  assert.equal(parseDisputeNumber("d12"), 12);
  assert.equal(parseDisputeNumber(" 007 "), 7);
  assert.equal(parseDisputeNumber(9), 9);
  assert.equal(parseDisputeNumber("D-0"), null);
  assert.equal(parseDisputeNumber("motion"), null);
  assert.equal(parseDisputeNumber("D-1x"), null);
  assert.equal(parseDisputeNumber(null), null);
});

test("dispute input and decision validate", () => {
  const ok = validateDisputeInput({
    title: "  Score  error in Week 5 ",
    body: "  The final score says 21-14, the screenshot shows 24-14.  ",
    category: "GAME",
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.ok && ok.value.title, "Score error in Week 5");
  assert.equal(ok.ok && ok.value.body, "The final score says 21-14, the screenshot shows 24-14.");
  assert.equal(ok.ok && ok.value.category, "game");

  assert.equal(validateDisputeInput({ title: "Hi", body: "Long enough body" }).ok, false);
  assert.equal(validateDisputeInput({ title: "A valid title", body: "no" }).ok, false);
  assert.equal(
    validateDisputeInput({ title: "x".repeat(121), body: "A long enough body" }).ok,
    false
  );
  assert.equal(
    validateDisputeInput({ title: "A valid title", body: "x".repeat(2001) }).ok,
    false
  );
  assert.equal(normalizeDisputeCategory("trades"), "other");
  assert.equal(normalizeDisputeStatus(" ASSIGNED "), "assigned");
  assert.equal(normalizeDisputeStatus("closed"), null);

  const accepted = validateDisputeDecision({ decision: " Game replayed. ", outcome: "dismissed" });
  assert.equal(accepted.ok, true);
  assert.deepEqual(accepted.ok && accepted.value, { decision: "Game replayed.", outcome: "dismissed" });

  const defaulted = validateDisputeDecision({ decision: "Upheld" });
  assert.equal(defaulted.ok, true);
  assert.equal(defaulted.ok && defaulted.value.outcome, "resolved");

  assert.equal(validateDisputeDecision({ decision: "" }).ok, false);
  assert.equal(validateDisputeDecision({ decision: "Fine", outcome: "closed" }).ok, false);
  assert.equal(canDecideDispute("open"), true);
  assert.equal(canDecideDispute("assigned"), true);
  assert.equal(canDecideDispute("resolved"), false);
  assert.equal(canDecideDispute("dismissed"), false);
});

test("dispute rulings retry only failed or unsent DMs", () => {
  assert.equal(needsNotifyRetry(null), true);
  assert.equal(needsNotifyRetry("failed"), true);
  assert.equal(needsNotifyRetry("pending"), true);
  assert.equal(needsNotifyRetry("sent"), false);
  assert.equal(needsNotifyRetry("skipped"), false);
  assert.equal(normalizeNotifyStatus(" SENT "), "sent");
  assert.equal(normalizeNotifyStatus("lost"), null);
});

test("dispute ruling, DM and panel text render the case", () => {
  const ruling = disputeRulingText({
    leagueName: "Rise Dynasty",
    disputeNumber: 3,
    title: "Score error",
    status: "resolved",
    decision: "Game replayed.",
    decidedByName: "Commish",
    decidedByDiscordId: "42",
    decidedAt: "2026-12-26T00:00:00Z",
  });
  assert.match(ruling, /D-003 Resolved/);
  assert.match(ruling, /<@42>/);
  assert.match(ruling, /Game replayed\./);
  const dm = disputeRulingDm({
    leagueName: "Rise Dynasty",
    disputeNumber: 3,
    title: "Score error",
    status: "dismissed",
    decision: "No rule broken.",
  });
  assert.match(dm, /D-003 Dismissed/);
  assert.match(dm, /No rule broken\./);
  const panel = disputePanelText({
    leagueName: "Rise Dynasty",
    counts: { open: 2, assigned: 1, resolved: 4, dismissed: 1 },
    recent: [{ disputeNumber: 4, title: "Roster issue", status: "resolved", decision: "Upheld" }],
  });
  assert.match(panel, /2 open · 1 assigned · 4 resolved · 1 dismissed/);
  assert.match(panel, /\/dispute submit/);
  assert.match(panel, /D-004/);
});

test("advance timezone and bubble team helpers validate input", () => {
  assert.equal(isValidTimezone("America/New_York"), true);
  assert.equal(isValidTimezone("Europe/London"), true);
  assert.equal(isValidTimezone("America/Not_A_City"), false);
  assert.equal(isValidTimezone(""), false);
  assert.equal(isValidTimezone("../../etc/passwd"), false);
  assert.deepEqual(parseBubbleTeamNames(" Alabama, georgia ; ALABAMA ,, Oregon "), [
    "Alabama",
    "georgia",
    "Oregon",
  ]);
  assert.deepEqual(parseBubbleTeamNames(""), []);
  assert.deepEqual(readBubbleTeams({ bubble_teams: [" Alabama ", "", 7, "Oregon"] }), [
    "Alabama",
    "Oregon",
  ]);
  assert.deepEqual(readBubbleTeams({}), []);
  assert.deepEqual(readBubbleTeams(null), []);
});

test("dynasty rankings, rules, role, timezone and ready helpers work", () => {
  assert.deepEqual(parseRankedTeams("1. Alabama\n2) Georgia, 3 - Oregon, alabama"), [
    "Alabama",
    "Georgia",
    "Oregon",
  ]);
  assert.deepEqual(readRankings({ rankings: [" Alabama ", "", 3, "Oregon"] }), [
    "Alabama",
    "Oregon",
  ]);
  assert.deepEqual(readRankings(null), []);
  assert.deepEqual(rankingsLines(["Alabama", "Oregon"]), ["1. Alabama", "2. Oregon"]);
  assert.equal(readRulesText({ rules_text: "  Be on time.  " }), "Be on time.");
  assert.equal(readRulesText({ rules_text: 7 }), "");
  assert.equal(readRulesText(null), "");
  assert.equal(
    readDiscordRoleId({ discord_role_id: "123456789012345678" }),
    "123456789012345678"
  );
  assert.equal(readDiscordRoleId({ discord_role_id: "not-a-role" }), null);
  assert.equal(readDiscordRoleId(null), null);

  // 9 PM in New York (UTC-5 in January) is 02:00 UTC the next day.
  const nine = nextNinePm("America/New_York", new Date("2026-01-15T12:00:00Z"));
  assert.equal(nine.toISOString(), "2026-01-16T02:00:00.000Z");
  const afterNine = nextNinePm("America/New_York", new Date("2026-01-16T03:00:00Z"));
  assert.equal(afterNine.toISOString(), "2026-01-17T02:00:00.000Z");
  assert.match(formatLocalTime(nine, "America/New_York"), /9:00\s?PM/);

  const summary = summarizeReadiness(
    ["a", "b", "c"],
    [
      { discord_id: "a", ready: true },
      { discord_id: "b", ready: false },
    ]
  );
  assert.deepEqual(summary, { ready: ["a"], notReady: ["b"], unmarked: ["c"] });

  const panel = disputePanelText({
    leagueName: "Rise Dynasty",
    counts: { open: 0, assigned: 0, resolved: 0, dismissed: 0 },
    recent: [],
    rules: "Be on time.",
  });
  assert.match(panel, /Quick rules/);
  assert.match(panel, /Be on time\./);
});

test("league history and coach career helpers rank and format", () => {
  assert.equal(normalizeHistoryKind("Conference Winner"), "conference");
  assert.equal(normalizeHistoryKind("heisman"), null);
  assert.equal(normalizeHistoryKind(""), "other");
  assert.equal(cleanLeagueText("  hello   world ", 8), "hello wo");
  assert.equal(cleanLeagueText("   ", 8), null);
  assert.equal(parseCount(" 3 "), 3);
  assert.equal(parseCount(-1), null);
  assert.equal(parseCount(1.5), null);
  assert.equal(careerRecordLabel(45, 12, 2), "45-12 (0.789) · 2 titles");
  assert.equal(careerRecordLabel(1, 1, 1), "1-1 (0.500) · 1 title");
  assert.equal(careerRecordLabel(0, 0), "0-0");

  const { ranked, unranked } = rankCoachLegacy(
    [
      { discord_id: "a", display_name: "Coach A" },
      { discord_id: "b", display_name: "Coach B" },
      { discord_id: "c", display_name: "Coach C" },
    ],
    [
      { coach_discord_id: "a", team: "Alabama", seasons: "2024-2025", wins: 20, losses: 5, titles: 0 },
      { coach_discord_id: "b", team: "Georgia", seasons: "2024-2027", wins: 40, losses: 10, titles: 1 },
      { coach_discord_id: "c", team: "Oregon", seasons: "2025", wins: 10, losses: 2, titles: 1 },
    ]
  );
  assert.deepEqual(ranked.map((entry) => entry.name), ["Coach C", "Coach B", "Coach A"]);
  assert.equal(ranked[0].winPct.toFixed(3), "0.833");
  assert.equal(unranked.length, 0);
  const noCareer = rankCoachLegacy([{ discord_id: "d", display_name: "Coach D" }], []);
  assert.equal(noCareer.ranked.length, 0);
  assert.deepEqual(noCareer.unranked, [{ discordId: "d", name: "Coach D" }]);

  const history = historyPanelText({
    dynastyName: "Rise Dynasty",
    records: [
      { kind: "conference", season_number: 2, label: "SEC", team: "Georgia" },
      {
        kind: "champion",
        season_number: 2,
        label: "",
        team: "Alabama",
        runner_up: "Georgia",
        record: "14-1",
      },
      { kind: "champion", season_number: 1, label: "", team: "Ohio State" },
    ],
  });
  assert.match(history, /Season 2/);
  assert.match(history, /Champion\*\* — Alabama/);
  assert.match(history, /Conference winner · SEC/);
  assert.ok(history.indexOf("Alabama") < history.indexOf("Georgia"));
  assert.ok(history.indexOf("Season 2") < history.indexOf("Season 1"));
  assert.match(
    historyPanelText({ dynastyName: "Rise Dynasty", records: [] }),
    /No history recorded yet/
  );

  const coachPanel = coachPanelText({
    dynastyName: "Rise Dynasty",
    coaches: [
      {
        discordId: "a",
        name: "Coach A",
        roleLabel: "Commissioner",
        team: "Alabama",
        profile: { offense_scheme: "Air Raid", defense_scheme: "4-3", notes: "Run the ball" },
      },
    ],
    careers: [
      {
        coach_discord_id: "a",
        team: "Alabama",
        seasons: "2024-2027",
        wins: 45,
        losses: 12,
        titles: 2,
      },
    ],
  });
  assert.match(coachPanel, /Coach A/);
  assert.match(coachPanel, /Off: Air Raid · Def: 4-3/);
  assert.match(coachPanel, /Career: 45-12 \(0\.789\) · 2 titles · Alabama · 2024-2027/);
  assert.match(coachPanel, /Notes: Run the ball/);
});

test("league score reports, panels and audits format and count", () => {
  assert.equal(formatReportNumber(1), "R-001");
  assert.equal(formatReportNumber(42), "R-042");
  assert.equal(parseReportNumber("R-003"), 3);
  assert.equal(parseReportNumber("r-12"), 12);
  assert.equal(parseReportNumber("7"), 7);
  assert.equal(parseReportNumber("R-0"), null);
  assert.equal(parseReportNumber("abc"), null);

  const report = scoreReportText("Rise Dynasty", {
    report_number: 2,
    week: 5,
    home_team: "Alabama",
    away_team: "Georgia",
    home_score: 31,
    away_score: 24,
    status: "pending",
    submitted_by_name: "Coach A",
  });
  assert.match(report, /R-002/);
  assert.match(report, /Alabama 31–24 Georgia/);
  assert.match(report, /Pending/);
  assert.match(report, /Submitted by\*\* — Coach A/);

  assert.deepEqual(
    sortStandingRows([
      { name: "Georgia", wins: 8, losses: 2 },
      { name: "Alabama", wins: 10, losses: 1 },
      { name: "Oregon", wins: 8, losses: 1 },
    ]).map((row) => row.name),
    ["Alabama", "Oregon", "Georgia"]
  );

  const top25 = rankingsPanelText({
    dynastyName: "Rise Dynasty",
    isCfb: true,
    rows: [{ name: "Alabama", wins: 10, losses: 1 }, { name: "Oregon" }],
    fromSavedList: true,
  });
  assert.match(top25, /official Top 25/);
  assert.match(top25, /1\. \*\*Alabama\*\* — 10–1/);
  assert.match(top25, /2\. \*\*Oregon\*\*/);
  assert.match(top25, /\/dynasty rankings/);
  const leagueRankings = rankingsPanelText({
    dynastyName: "Madden League",
    isCfb: false,
    rows: [],
    fromSavedList: false,
  });
  assert.match(leagueRankings, /official league rankings/);
  assert.match(leagueRankings, /No rankings to publish yet/);

  const panel = competitionPanelText({
    dynastyName: "Rise Dynasty",
    stateLabel: "Season 2 · Regular season · Week 5",
    standings: [
      { name: "Georgia", abbreviation: "UGA", wins: 8, losses: 2 },
      { name: "Alabama", abbreviation: "ALA", wins: 10, losses: 1, championships: 2 },
    ],
    rankings: ["Alabama", "Georgia"],
    bubble: ["Oregon"],
    champion: { season: 1, team: "Ohio State", record: "14-1" },
  });
  assert.match(panel, /Reigning champion\*\* — Ohio State \(14-1\) · Season 1/);
  assert.match(panel, /1\. Alabama \(ALA\) — 10–1 · 2 🏆/);
  assert.match(panel, /On the bubble\*\* — Oregon/);
  assert.ok(panel.indexOf("Alabama") < panel.indexOf("Georgia"));

  assert.equal(isReadableClassYear("R-So."), true);
  assert.equal(isReadableClassYear("Senior"), true);
  assert.equal(isReadableClassYear("graduate"), true);
  assert.equal(isReadableClassYear("2027"), false);
  assert.equal(isReadableClassYear(""), false);

  const roster = auditRoster([
    { name: "John Smith", position: "QB", ovr: 80, dev_trait: "Star", class_year: "Junior", franchise_id: "t1" },
    { name: "john smith", position: "QB", ovr: null, dev_trait: null, class_year: "2027", franchise_id: "t1" },
    { name: "Alex Doe", position: null, ovr: 70, dev_trait: null, class_year: null, franchise_id: "t2" },
  ]);
  assert.equal(roster.total.total, 3);
  assert.equal(roster.total.missingOvr, 1);
  assert.equal(roster.total.missingPosition, 1);
  assert.equal(roster.total.missingClassYear, 1);
  assert.equal(roster.total.unknownClassYear, 1);
  assert.equal(roster.total.missingDevTrait, 2);
  assert.equal(roster.total.duplicateNames, 2);
  assert.equal(roster.teams.length, 2);
  assert.equal(roster.teams[0].franchiseId, "t1");

  const history = auditPlayerHistory({
    currentSeason: 3,
    drafts: [
      { id: "d1", season_number: 1, status: "complete" },
      { id: "d2", season_number: 2, status: "open" },
    ],
    picks: [
      { player_name: "A Player", position: "QB" },
      { player_name: "B Player", position: null },
    ],
    history: [
      { kind: "champion", season_number: 1, label: "", team: "Ohio State" },
      { kind: "award", season_number: 1, label: "Heisman", team: "Alabama" },
      { kind: "conference", season_number: 1, label: "SEC", team: "Georgia" },
    ],
    devAppliedBySeason: { "1": 12, "2": 0 },
    developmentRows: 20,
  });
  assert.equal(history.drafts, 2);
  assert.equal(history.openDrafts, 1);
  assert.equal(history.draftPicks, 2);
  assert.equal(history.picksMissingPosition, 1);
  assert.equal(history.champions, 1);
  assert.equal(history.awards, 1);
  assert.deepEqual(history.awardsList, [{ season: 1, label: "Heisman", team: "Alabama" }]);
  assert.deepEqual(history.seasonsMissingChampion, [2]);
  assert.deepEqual(history.appliedBySeason, [{ season: 1, players: 12 }]);
  assert.equal(history.developmentRows, 20);
});

test("round-robin schedule is balanced with no rematches", () => {
  for (const count of [2, 4, 5, 8, 12]) {
    const ids = Array.from({ length: count }, (_, i) => `t${i + 1}`);
    const games = roundRobinSchedule(ids, { startWeek: 1 });
    assert.equal(games.length, (count * (count - 1)) / 2);
    const pairs = new Set();
    for (const game of games) {
      assert.notEqual(game.homeTeamId, game.awayTeamId);
      const key = [game.homeTeamId, game.awayTeamId].sort().join(":");
      assert.equal(pairs.has(key), false, `repeat pairing ${key}`);
      pairs.add(key);
    }
    // Each team plays at most once a week.
    const byWeek = new Map();
    for (const game of games) {
      const set = byWeek.get(game.week) ?? new Set();
      assert.equal(set.has(game.homeTeamId), false);
      assert.equal(set.has(game.awayTeamId), false);
      set.add(game.homeTeamId);
      set.add(game.awayTeamId);
      byWeek.set(game.week, set);
    }
    assert.equal(byWeek.size, minimumScheduleWeeks(count));
    // Home games are shared as evenly as the draw allows.
    const home = new Map(ids.map((id) => [id, 0]));
    for (const game of games) home.set(game.homeTeamId, home.get(game.homeTeamId) + 1);
    const homes = [...home.values()];
    assert.ok(Math.max(...homes) - Math.min(...homes) <= 1);
  }

  const spread = roundRobinSchedule(["a", "b", "c", "d"], { startWeek: 0, weeks: 5 });
  assert.deepEqual([...new Set(spread.map((game) => game.week))], [0, 2, 4]);
  assert.deepEqual(roundRobinSchedule(["a", "b", "c", "d"], { weeks: 2 }), []);
  assert.deepEqual(roundRobinSchedule(["a"]), []);
  assert.equal(minimumScheduleWeeks(6), 5);
  assert.equal(minimumScheduleWeeks(5), 5);
});

test("season schedule audit finds gaps, double bookings and rematches", () => {
  const games = [
    { week: 1, homeTeamId: "a", awayTeamId: "b", homeName: "Alabama", awayName: "Georgia", homeScore: 31, awayScore: 24, playedAt: "2026-09-01" },
    { week: 1, homeTeamId: "c", awayTeamId: "d", homeName: "Oregon", awayName: "Ohio State", homeScore: 14, awayScore: 14, playedAt: "2026-09-01" },
    { week: 1, homeTeamId: "a", awayTeamId: "d", homeName: "Alabama", awayName: "Ohio State", homeScore: 0, awayScore: 0, playedAt: null },
    { week: 3, homeTeamId: "b", awayTeamId: "a", homeName: "Georgia", awayName: "Alabama", homeScore: 0, awayScore: 0, playedAt: null },
    { week: 2, homeTeamId: "a", awayTeamId: "x", homeName: "Alabama", awayName: "FCS East", homeScore: 0, awayScore: 0, playedAt: null },
    { week: 2, homeTeamId: "x", awayTeamId: "b", homeName: "FCS East", awayName: "Georgia", homeScore: 0, awayScore: 0, playedAt: null },
  ];
  const audit = auditSeasonSchedule(games, { firstWeek: 1, lastWeek: 4 });
  assert.equal(audit.total, 6);
  assert.equal(audit.played, 2);
  assert.equal(audit.unplayed, 4);
  assert.equal(audit.ties, 1);
  assert.deepEqual(audit.emptyWeeks, [4]);
  assert.deepEqual(audit.weeks, [
    { week: 1, total: 3, played: 2 },
    { week: 2, total: 2, played: 0 },
    { week: 3, total: 1, played: 0 },
  ]);
  assert.deepEqual(
    audit.doubleBooked.map((row) => `${row.week}:${row.name}`),
    ["1:Alabama", "1:Ohio State"]
  );
  assert.deepEqual(audit.rematches, [{ teams: "Alabama vs Georgia", count: 2 }]);
  assert.equal(
    audit.doubleBooked.some((row) => row.week === 2),
    false
  );
});

test("playoff qualification picks conference champions first, then at-large teams", () => {
  const row = (franchiseId, name, wins, losses, pointsFor, pointsAgainst) => ({
    franchiseId,
    name,
    wins,
    losses,
    ties: 0,
    pointsFor,
    pointsAgainst,
    winPct: wins / (wins + losses),
  });
  const standings = [
    row("a", "Alabama", 11, 1, 400, 200),
    row("b", "Georgia", 10, 2, 380, 210),
    row("c", "Ohio State", 10, 2, 390, 190),
    row("d", "Oregon", 9, 3, 350, 240),
    row("e", "Texas", 8, 4, 320, 260),
    row("f", "Notre Dame", 8, 4, 300, 250),
  ];
  const conferences = [
    { franchiseId: "a", conference: "SEC" },
    { franchiseId: "b", conference: "SEC" },
    { franchiseId: "c", conference: "Big Ten" },
    { franchiseId: "d", conference: "Big Ten" },
    { franchiseId: "e", conference: "SEC" },
  ];

  const four = qualifyPlayoffTeams({ standings, conferences, fieldSize: 4 });
  assert.deepEqual(
    four.map((team) => `${team.name}:${team.tag}${team.conference ? `:${team.conference}` : ""}`),
    [
      "Alabama:conference:SEC",
      "Ohio State:conference:Big Ten",
      "Georgia:at-large",
      "Oregon:at-large",
    ]
  );

  // Lower-ranked conference champion still qualifies ahead of a better at-large team.
  const upset = qualifyPlayoffTeams({
    standings: [
      row("a", "Alabama", 11, 1, 400, 200),
      row("b", "Georgia", 10, 2, 380, 210),
      row("c", "Ohio State", 6, 6, 300, 300),
    ],
    conferences: [
      { franchiseId: "a", conference: "SEC" },
      { franchiseId: "b", conference: "SEC" },
      { franchiseId: "c", conference: "Big Ten" },
    ],
    fieldSize: 2,
  });
  assert.deepEqual(
    upset.map((team) => team.name),
    ["Alabama", "Ohio State"]
  );

  // No conferences set: everyone is at-large, best records first.
  const noConferences = qualifyPlayoffTeams({ standings, conferences: [], fieldSize: 3 });
  assert.deepEqual(
    noConferences.map((team) => `${team.name}:${team.tag}`),
    ["Alabama:at-large", "Ohio State:at-large", "Georgia:at-large"]
  );
});

test("matchup numbers format and parse", () => {
  assert.equal(formatMatchupNumber(1), "M-001");
  assert.equal(formatMatchupNumber(12), "M-012");
  assert.equal(formatMatchupNumber(0), "M-001");
  assert.equal(parseMatchupNumber("M-012"), 12);
  assert.equal(parseMatchupNumber("m-7"), 7);
  assert.equal(parseMatchupNumber(" 12 "), 12);
  assert.equal(parseMatchupNumber("M-0"), null);
  assert.equal(parseMatchupNumber("M-"), null);
  assert.equal(parseMatchupNumber("abc"), null);
});

test("poll options split on commas and lines, dedupe and cap", () => {
  const basic = parsePollOptions("Yes, No");
  assert.deepEqual(basic, { ok: true, options: ["Yes", "No"] });
  const mixed = parsePollOptions("Yes\nNo, yes,  Maybe ");
  assert.deepEqual(mixed, { ok: true, options: ["Yes", "No", "Maybe"] });
  assert.equal(parsePollOptions("Only one").ok, false);
  assert.equal(parsePollOptions(" ,  , ").ok, false);
  const eleven = Array.from({ length: 11 }, (_, i) => `Answer ${i + 1}`).join(", ");
  assert.equal(parsePollOptions(eleven).ok, false);
  const long = parsePollOptions(`${"a".repeat(101)}, No`);
  assert.equal(long.ok, false);

  assert.equal(POLL_NUMBER_EMOJI.length, 10);
  const text = pollMessageText({
    dynastyName: "Rise Dynasty",
    question: "Which game first?",
    options: ["Alabama", "Georgia"],
  });
  assert.match(text, /Poll — Rise Dynasty/);
  assert.match(text, /Which game first\?/);
  assert.match(text, /1\uFE0F\u20E3 Alabama/);
  assert.match(text, /React with the number to vote\./);
});

test("announcement settings default on and toggle per event", () => {
  assert.equal(ANNOUNCEMENT_EVENTS.length, 4);
  assert.equal(isAnnouncementChannelId("123456789012345678"), true);
  assert.equal(isAnnouncementChannelId("not-a-channel"), false);

  const defaults = readAnnouncementSettings(null);
  assert.equal(defaults.channelId, null);
  assert.equal(defaults.events.results, true);
  assert.equal(defaults.events.advance, true);

  const withChannel = announcementSettingsWithChannel({ rules_text: "Keep it fair" }, "123456789012345678");
  assert.equal(withChannel.rules_text, "Keep it fair");
  assert.equal(readAnnouncementSettings(withChannel).channelId, "123456789012345678");

  const muted = announcementSettingsWithEvent(withChannel, "matchups", false);
  const current = readAnnouncementSettings(muted);
  assert.equal(current.channelId, "123456789012345678");
  assert.equal(current.events.matchups, false);
  assert.equal(current.events.results, true);
  assert.equal(
    announcementSummaryLines(muted).find((line) => line.includes("Game-time requests")),
    "• **Game-time requests** — off"
  );

  const badChannel = readAnnouncementSettings({ announcements: { channel_id: "bad" } });
  assert.equal(badChannel.channelId, null);
});

test("season schedule parser reads week lines in vs, @ and comma forms", () => {
  const text = [
    "# season",
    "Week 1: Alabama vs Georgia",
    "Week 2: Georgia @ Ohio State",
    "3 - Oregon at Michigan",
    "4, LSU, Florida",
    "",
    "Not a game",
    "Week 5: Duke vs Duke",
    "Week 31: A vs B",
    "Week 6: Alabama",
  ].join("\n");
  const { entries, problems } = parseSeasonSchedule(text);
  assert.equal(entries.length, 4);
  assert.deepEqual(entries[0], { line: 2, week: 1, home: "Alabama", away: "Georgia" });
  assert.deepEqual(entries[1], { line: 3, week: 2, home: "Ohio State", away: "Georgia" });
  assert.deepEqual(entries[2], { line: 4, week: 3, home: "Michigan", away: "Oregon" });
  assert.deepEqual(entries[3], { line: 5, week: 4, home: "LSU", away: "Florida" });
  assert.equal(problems.length, 4);
  assert.deepEqual(
    parseSeasonSchedule("").entries,
    []
  );
});

test("notification stats, alerts and CSV export summarize outcomes", () => {
  const rows = [
    { id: "1", created_at: "2026-12-27T10:00:00Z", kind: "channel", category: "results", status: "sent", target: "c1", error: null, summary: "A 1-0 B, final", related_kind: null, related_id: null },
    { id: "2", created_at: "2026-12-27T11:00:00Z", kind: "channel", category: "results", status: "failed", target: "c1", error: "Discord returned 403.", summary: "C 2-0 D" },
    { id: "3", created_at: "2026-12-27T12:00:00Z", kind: "dm", category: "matchups", status: "failed", target: "u1", error: "Discord returned 403." },
    { id: "4", created_at: "2026-12-27T13:00:00Z", kind: "dm", category: "matchups", status: "failed", target: "u2", error: "They have direct messages closed." },
  ];
  const stats = notificationStats(rows);
  assert.equal(stats.total, 4);
  assert.equal(stats.sent, 1);
  assert.equal(stats.failed, 3);
  assert.equal(stats.skipped, 0);
  assert.equal(stats.channel, 2);
  assert.equal(stats.dm, 2);
  assert.equal(stats.failureRate, 0.75);
  assert.equal(stats.byCategory[0].category, "matchups");
  assert.equal(stats.byCategory[0].failed, 2);
  assert.equal(stats.byCategory[0].lastFailureAt, "2026-12-27T13:00:00Z");

  const alerts = notificationAlerts(rows);
  assert.equal(
    alerts.some(
      (a) => a.group === "category" && a.label.includes("Game-time requests") && a.failures === 2
    ),
    true
  );
  assert.equal(
    alerts.some(
      (a) => a.group === "error" && a.message.includes("Discord returned 403.") && a.failures === 2
    ),
    true
  );
  assert.deepEqual(notificationAlerts(rows, { minFailures: 3 }), []);

  const lines = notificationCsv(rows).split("\n");
  assert.equal(lines.length, 5);
  assert.equal(lines[0], "id,created_at,kind,category,status,target,error,summary,related_kind,related_id");
  assert.match(lines[1], /"A 1-0 B, final"/);
  assert.equal(lines[4].startsWith("4,2026-12-27T13:00:00Z,dm,matchups,failed,u2,"), true);
});

test("coach dispute summary counts statuses, categories and last decision", () => {
  const summary = summarizeCoachDisputes([
    { status: "resolved", category: "game", decided_at: "2026-12-01T00:00:00Z" },
    { status: "dismissed", category: "conduct", decided_at: "2026-12-10T00:00:00Z" },
    { status: "open", category: "game", decided_at: null },
    { status: "assigned", category: "rules" },
  ]);
  assert.equal(summary.total, 4);
  assert.equal(summary.resolved, 1);
  assert.equal(summary.dismissed, 1);
  assert.equal(summary.open, 1);
  assert.equal(summary.assigned, 1);
  assert.equal(summary.decided, 2);
  assert.deepEqual(summary.byCategory, { game: 2, conduct: 1, rules: 1 });
  assert.equal(summary.lastDecidedAt, "2026-12-10T00:00:00Z");
});

test("notification retention reads the default, saves and clamps the length", () => {
  assert.equal(readNotificationRetentionDays(null), NOTIFICATION_RETENTION_DEFAULT_DAYS);
  assert.equal(readNotificationRetentionDays({}), 90);
  assert.equal(readNotificationRetentionDays({ notification_retention_days: 30 }), 30);
  assert.equal(readNotificationRetentionDays({ notification_retention_days: "14" }), 14);
  assert.equal(readNotificationRetentionDays({ notification_retention_days: 0 }), 90);
  assert.equal(readNotificationRetentionDays({ notification_retention_days: 9999 }), NOTIFICATION_RETENTION_MAX_DAYS);

  const saved = notificationRetentionSettings({ announcements: { channel_id: "c1" } }, 14);
  assert.equal(saved.notification_retention_days, 14);
  assert.deepEqual(saved.announcements, { channel_id: "c1" });
  assert.equal(notificationRetentionSettings({}, 5000).notification_retention_days, 365);

  const now = new Date("2026-12-27T12:00:00Z");
  assert.equal(notificationRetentionCutoffIso(7, now), "2026-12-20T12:00:00.000Z");
});

test("notification timeline groups failures into incidents with recovery", () => {
  const rows = [
    { kind: "channel", category: "results", status: "failed", error: "Discord returned 403.", created_at: "2026-12-27T10:00:00Z" },
    { kind: "channel", category: "results", status: "sent", error: null, created_at: "2026-12-27T10:15:00Z" },
    { kind: "dm", category: "advance", status: "failed", error: "Discord returned 403.", created_at: "2026-12-27T10:30:00Z" },
    { kind: "channel", category: "results", status: "sent", error: null, created_at: "2026-12-27T11:00:00Z" },
    { kind: "channel", category: "matchups", status: "failed", error: "Missing Permissions", created_at: "2026-12-27T08:45:00Z" },
    { kind: "channel", category: "playoffs", status: "failed", error: "Discord returned 500.", created_at: "2026-12-27T08:00:00Z" },
    { kind: "dm", category: "advance", status: "failed", error: "Discord returned 404.", created_at: "2026-12-27T12:00:00Z" },
  ];
  const timeline = notificationTimeline(rows, { gapMinutes: 60 });
  assert.equal(timeline.incidents.length, 3);
  assert.equal(timeline.failures, 5);
  assert.equal(timeline.recovered, 2);
  assert.equal(timeline.unrecovered, 1);

  const first = timeline.incidents[0];
  assert.equal(first.startedAt, "2026-12-27T08:00:00Z");
  assert.equal(first.endedAt, "2026-12-27T08:45:00Z");
  assert.equal(first.failures, 2);
  assert.deepEqual(first.categories.sort(), ["matchups", "playoffs"]);
  assert.equal(first.recovery.at, "2026-12-27T10:15:00Z");
  assert.equal(first.recovery.delayMinutes, 90);

  const second = timeline.incidents[1];
  assert.equal(second.startedAt, "2026-12-27T10:00:00Z");
  assert.equal(second.endedAt, "2026-12-27T10:30:00Z");
  assert.equal(second.failures, 2);
  assert.deepEqual(second.categories, ["results", "advance"]);
  assert.equal(second.recovery.at, "2026-12-27T11:00:00Z");
  assert.equal(second.recovery.category, "results");
  assert.equal(second.recovery.delayMinutes, 30);

  const third = timeline.incidents[2];
  assert.equal(third.recovery, null);

  assert.equal(notificationTimeline([]).incidents.length, 0);
});

test("team emoji sync matches server emojis by name, abbreviation and word", () => {
  assert.equal(normalizeEmojiKey("Ohio State!"), "ohiostate");
  const emojis = [
    { id: "1", name: "oregon_ducks" },
    { id: "2", name: "bama", animated: true },
    { id: "3", name: "ohio" },
  ];
  assert.equal(matchTeamEmoji({ name: "Oregon Ducks", abbreviation: "ORE" }, emojis), "<:oregon_ducks:1>");
  assert.equal(matchTeamEmoji({ name: "Alabama", abbreviation: "ALA" }, [{ id: "9", name: "ala" }]), "<:ala:9>");
  assert.equal(matchTeamEmoji({ name: "Ohio State Buckeyes", abbreviation: "OSU" }, emojis), "<:ohio:3>");
  assert.equal(matchTeamEmoji({ name: "Texas Longhorns", abbreviation: "TEX" }, emojis), null);
  assert.equal(emojiMark({ id: "2", name: "bama", animated: true }), "<a:bama:2>");
});

test("team claim repair finds orphan, inactive and duplicate holders", () => {
  const teams = [{ id: "t1", name: "Oregon" }, { id: "t2", name: "Alabama" }];
  const coaches = [
    { id: "c1", discord_id: "u1", display_name: "Ana", team_id: "t1", status: "active", joined_at: "2026-01-01T00:00:00Z" },
    { id: "c2", discord_id: "u2", display_name: "Ben", team_id: "t1", status: "active", joined_at: "2026-01-02T00:00:00Z" },
    { id: "c3", discord_id: "u3", display_name: "Cam", team_id: "t2", status: "left", joined_at: "2026-01-01T00:00:00Z" },
    { id: "c4", discord_id: "u4", display_name: "Dee", team_id: "gone", status: "active", joined_at: "2026-01-03T00:00:00Z" },
    { id: "c5", discord_id: "u5", display_name: null, team_id: "t2", status: "active", joined_at: "2026-01-04T00:00:00Z" },
  ];
  const issues = findTeamClaimIssues(teams, coaches);
  assert.equal(issues.length, 3);
  assert.equal(issues.some((i) => i.kind === "duplicate_holder" && i.coachId === "c2"), true);
  assert.equal(issues.some((i) => i.kind === "inactive_holder" && i.coachId === "c3"), true);
  assert.equal(issues.some((i) => i.kind === "missing_team" && i.coachId === "c4"), true);
  assert.equal(issues.some((i) => i.coachId === "c1" || i.coachId === "c5"), false);
  assert.equal(findTeamClaimIssues(teams, []).length, 0);
});

test("team history labels cover team audit actions only", () => {
  assert.equal(teamHistoryLabel("teams.assign"), "Claim");
  assert.equal(teamHistoryLabel("teams.repair"), "Repair");
  assert.equal(teamHistoryLabel("teams.setup-panel"), "Team panel");
  assert.equal(teamHistoryLabel("season.advance"), null);
});

test("team selection panel lists open teams before claimed teams", () => {
  const text = teamSelectionPanelText({
    dynastyName: "Rise Dynasty",
    stateLabel: "Regular season · Week 3",
    teams: [
      { name: "Oregon", emoji: "🦆", coach: null },
      { name: "Alabama", emoji: null, coach: "Ana" },
      { name: "Georgia", emoji: "🐶", coach: null },
    ],
  });
  assert.match(text, /2 open · 1 claimed/);
  assert.equal(text.indexOf("**Open teams (2)**") < text.indexOf("**Claimed (1)**"), true);
  assert.match(text, /🦆 \*\*Oregon\*\* · 🐶 \*\*Georgia\*\*/);
  assert.match(text, /\*\*Alabama\*\* — Ana/);
  assert.match(teamSelectionPanelText({ dynastyName: "X", stateLabel: "Setup", teams: [] }), /No teams yet/);
});

test("week control advances, sets and regresses within season bounds", () => {
  const config = { firstWeek: 0, lastWeek: 14, playoffRounds: 4, regularWeeks: 15 };
  const start = { season_number: 2, phase: "regular", week: 5 };
  const advanced = weekControlTarget(start, config, { action: "advance" });
  assert.equal(advanced.ok, true);
  assert.equal(advanced.state.week, 6);

  const regressed = weekControlTarget(start, config, { action: "regress" });
  assert.equal(regressed.ok, true);
  assert.equal(regressed.state.week, 4);
  assert.equal(regressed.state.phase, "regular");

  const regressTo = weekControlTarget(start, config, { action: "regress", week: 1 });
  assert.equal(regressTo.ok, true);
  assert.equal(regressTo.state.week, 1);

  const set = weekControlTarget(start, config, { action: "set", week: 0, phase: "regular" });
  assert.equal(set.ok, true);
  assert.equal(set.state.week, 0);

  const setPost = weekControlTarget(start, config, { action: "set", week: 2, phase: "postseason" });
  assert.equal(setPost.ok, true);
  assert.equal(setPost.state.phase, "postseason");
  assert.equal(setPost.state.week, 2);

  const badRegular = weekControlTarget(start, config, { action: "set", week: 99, phase: "regular" });
  assert.equal(badRegular.ok, false);
  const badZero = weekControlTarget(start, config, { action: "set", week: 3, phase: "preseason" });
  assert.equal(badZero.ok, false);
  const badRegress = weekControlTarget({ season_number: 2, phase: "regular", week: config.firstWeek }, config, { action: "regress" });
  assert.equal(badRegress.ok, false);
  const advanceOff = weekControlTarget({ season_number: 2, phase: "offseason", week: 0 }, config, { action: "advance" });
  assert.equal(advanceOff.ok, false);
});

test("weekly ops card names both teams, week and optional note", () => {
  const card = weeklyOpsCard({
    dynastyName: "Rise Dynasty",
    stateLabel: "Regular season · Week 4",
    seasonNumber: 1,
    week: 4,
    home: "Oregon",
    away: "Alabama",
    homeEmoji: "🦆",
    awayEmoji: null,
    note: "Game of the Week",
  });
  assert.match(card, /Official matchup — Rise Dynasty/);
  assert.match(card, /\*\*Alabama\*\* @ 🦆 \*\*Oregon\*\*/);
  assert.match(card, /Season 1 · Week 4 · Regular season/);
  assert.match(card, /Game of the Week/);
  const plain = weeklyOpsCard({ dynastyName: "X", stateLabel: "Setup", seasonNumber: 1, week: 0, home: "A", away: "B" });
  assert.equal(plain.includes("\n\n"), false);
});

test("weekly ops featured card and team season view", () => {
  const gotw = weeklyOpsCard({
    dynastyName: "Rise Dynasty",
    stateLabel: "Regular season · Week 5",
    seasonNumber: 1,
    week: 5,
    home: "Oregon",
    away: "Alabama",
    featured: true,
  });
  assert.match(gotw, /⭐ \*\*Game of the Week — Rise Dynasty\*\*/);
  assert.equal(gotw.includes("Official matchup"), false);

  const text = teamScheduleText({
    dynastyName: "Rise Dynasty",
    teamName: "🦆 Oregon",
    games: [
      { label: "Week 0", opponent: "Alabama", home: true, scoreLine: "28–21", result: "W" },
      { label: "Week 1", opponent: "Georgia", home: false, scoreLine: "not played", result: null },
      { label: "Week 2", opponent: "Ohio State", home: true, scoreLine: "17–17", result: "T" },
    ],
  });
  assert.match(text, /\*\*Games\*\* — 3 · \*\*Record\*\* — 1–0–1/);
  assert.match(text, /Week 0 · vs Alabama — 28–21 W/);
  assert.match(text, /Week 1 · @ Georgia — not played/);
  assert.match(text, /Week 2 · vs Ohio State — 17–17 T/);
  assert.match(
    teamScheduleText({ dynastyName: "X", teamName: "Y", games: [] }),
    /No games on record/
  );
});

test("community status, decision and channel helpers", () => {
  assert.equal(normalizeCommunityStatus("approve"), "approved");
  assert.equal(normalizeCommunityStatus("rejected"), "declined");
  assert.equal(normalizeCommunityStatus("Reopen"), "pending");
  assert.equal(normalizeCommunityStatus("maybe"), null);
  assert.equal(communityStatusLabel("approved"), "Approved");
  assert.equal(normalizeCommunityQueueStatus(undefined), "pending");
  assert.equal(normalizeCommunityQueueStatus("all"), "all");

  const okDecision = validateCommunityDecision({ action: "approved", note: "  good idea " });
  assert.equal(okDecision.ok, true);
  assert.equal(okDecision.status, "approved");
  assert.equal(okDecision.note, "good idea");
  const badDecision = validateCommunityDecision({ action: "archive" });
  assert.equal(badDecision.ok, false);
  const longNote = validateCommunityDecision({ action: "declined", note: "x".repeat(401) });
  assert.equal(longNote.ok, false);

  const settings = communitySettingsWithChannel({ other: 1 }, "123456789012345678");
  assert.equal(readCommunityChannel(settings), "123456789012345678");
  assert.equal(readCommunityChannel({ community: { channel_id: "abc" } }), null);
  assert.equal(readCommunityChannel(null), null);
});

test("backup snapshot check accepts valid snapshots and rejects bad ones", () => {
  const snapshot = {
    version: 1,
    taken_at: "2026-12-27T00:00:00Z",
    dynasty: { id: "d1", name: "Rise Dynasty" },
    teams: [{ id: "t1", name: "Oregon" }],
    coaches: [{ id: "c1", discord_id: "u1", team_id: "t1", status: "active" }],
    ready: [{ discord_id: "u1", season_number: 1, week: 2, phase: "regular", ready: true }],
  };
  const parsed = parseBackupSnapshot(snapshot, "d1");
  assert.equal(parsed.ok, true);
  assert.equal(parsed.value.teams.length, 1);
  assert.equal(parsed.value.takenAt, "2026-12-27T00:00:00Z");

  assert.equal(parseBackupSnapshot(null).ok, false);
  assert.equal(parseBackupSnapshot({ ...snapshot, version: 2 }).ok, false);
  assert.equal(parseBackupSnapshot(snapshot, "other").ok, false);
  assert.equal(parseBackupSnapshot({ ...snapshot, teams: [] }).ok, false);
  assert.equal(parseBackupSnapshot({ ...snapshot, ready: undefined }).ok, false);
  assert.equal(
    parseBackupSnapshot({
      ...snapshot,
      coaches: [{ id: "c1", discord_id: "u1", team_id: "gone", status: "active" }],
    }).ok,
    false
  );
});

test("dynasty verification reports claim issues and harmless notes apart", () => {
  const base = {
    dynasty: { name: "Rise Dynasty", max_teams: 10, season_number: 2, week: 3, phase: "regular" },
    teams: [{ id: "t1", name: "Oregon" }, { id: "t2", name: "Alabama" }],
    coaches: [
      { id: "c1", discord_id: "u1", display_name: "Ana", team_id: "t1", status: "active", role: "commissioner", joined_at: "2026-01-01T00:00:00Z" },
      { id: "c2", discord_id: "u2", display_name: "Ben", team_id: "t1", status: "active", role: "coach", joined_at: "2026-01-02T00:00:00Z" },
      { id: "c3", discord_id: "u3", display_name: "Cam", team_id: null, status: "active", role: "coach", joined_at: "2026-01-03T00:00:00Z" },
    ],
    ready: [
      { season_number: 2, week: 3, phase: "regular", ready: true },
      { season_number: 1, week: 9, phase: "regular", ready: true },
    ],
  };
  const result = verifyDynastyData(base);
  assert.equal(result.ok, false);
  assert.equal(result.issues.length, 1);
  assert.match(result.issues[0], /also holds Oregon/);
  assert.equal(result.notes.some((n) => /hold no team/.test(n)), true);
  assert.equal(result.notes.some((n) => /1 team is open/.test(n)), true);
  assert.equal(result.notes.some((n) => /1 ready mark is from earlier/.test(n)), true);
  assert.equal(result.stats.claimedTeams, 1);
  assert.equal(result.stats.activeCommissioners, 1);

  const clean = verifyDynastyData({ ...base, coaches: [base.coaches[0], base.coaches[2]], ready: [] });
  assert.equal(clean.ok, true);
  assert.equal(clean.issues.length, 0);

  const noTeams = verifyDynastyData({ dynasty: base.dynasty, teams: [], coaches: [] });
  assert.equal(noTeams.ok, false);
  assert.equal(noTeams.issues.some((i) => /No teams are registered/.test(i)), true);
  assert.equal(noTeams.notes.includes("No coaches have joined yet."), true);

  const tooMany = verifyDynastyData({
    dynasty: { ...base.dynasty, max_teams: 1 },
    teams: base.teams,
    coaches: [base.coaches[0]],
  });
  assert.equal(tooMany.issues.some((i) => /team limit is 1/.test(i)), true);

  const noCommissioner = verifyDynastyData({
    dynasty: base.dynasty,
    teams: base.teams,
    coaches: [{ ...base.coaches[2], role: "coach" }],
  });
  assert.equal(noCommissioner.issues.some((i) => /No active commissioner/.test(i)), true);
});

test("sports standings count wins, ties, points and conference records", () => {
  const teams = [
    { id: "t1", name: "Alabama", abbreviation: "ALA", logoUrl: null, emoji: null, conference: "SEC", division: "West" },
    { id: "t2", name: "Georgia", abbreviation: "UGA", logoUrl: null, emoji: null, conference: "SEC", division: "East" },
    { id: "t3", name: "Oregon", abbreviation: "ORE", logoUrl: null, emoji: null, conference: "Big Ten", division: null },
    { id: "t4", name: "Ohio State", abbreviation: "OSU", logoUrl: null, emoji: null, conference: null, division: null },
  ];
  const games = [
    { homeTeamId: "t1", awayTeamId: "t2", homeScore: 27, awayScore: 24, played: true },
    { homeTeamId: "t2", awayTeamId: "t3", homeScore: 21, awayScore: 21, played: true },
    { homeTeamId: "t4", awayTeamId: "t1", homeScore: 10, awayScore: 17, played: true },
    { homeTeamId: "t3", awayTeamId: "t2", homeScore: 14, awayScore: 0, played: false },
  ];
  const { rows, conferences } = buildStandings(teams, games);
  assert.deepEqual(conferences, ["Big Ten", "SEC"]);
  assert.deepEqual(rows.map((r) => r.id), ["t1", "t3", "t2", "t4"]);

  const bama = rows.find((r) => r.id === "t1");
  assert.equal(bama.games, 2);
  assert.equal(bama.wins, 2);
  assert.equal(bama.winPct, 1);
  assert.equal(bama.pointsFor, 44);
  assert.equal(bama.pointsAgainst, 34);
  assert.equal(bama.pointDiff, 10);
  assert.equal(bama.conferenceGames, 1);
  assert.equal(bama.conferenceWins, 1);
  assert.equal(bama.conferenceWinPct, 1);

  const georgia = rows.find((r) => r.id === "t2");
  assert.equal(georgia.games, 2);
  assert.equal(georgia.losses, 1);
  assert.equal(georgia.ties, 1);
  assert.equal(georgia.winPct, 0.25);
  assert.equal(georgia.conferenceGames, 1);
  assert.equal(georgia.conferenceLosses, 1);

  const oregon = rows.find((r) => r.id === "t3");
  assert.equal(oregon.games, 1);
  assert.equal(oregon.ties, 1);
  assert.equal(oregon.winPct, 0.5);
  assert.equal(oregon.conferenceGames, 0);

  const buckeyes = rows.find((r) => r.id === "t4");
  assert.equal(buckeyes.losses, 1);
  assert.equal(buckeyes.conferenceGames, 0);

  const sec = sortConferenceRows(rows.filter((r) => r.conference === "SEC"));
  assert.deepEqual(sec.map((r) => r.id), ["t1", "t2"]);
});

test("sports standings zero-fill idle teams and ignore unknown opponents", () => {
  const teams = [
    { id: "t1", name: "Army", abbreviation: "ARM", logoUrl: null, emoji: null, conference: null, division: null },
    { id: "t2", name: "Navy", abbreviation: "NAV", logoUrl: null, emoji: null, conference: null, division: null },
  ];
  const games = [
    { homeTeamId: "t1", awayTeamId: "fcs1", homeScore: 31, awayScore: 7, played: true },
    { homeTeamId: "fcs1", awayTeamId: "fcs2", homeScore: 3, awayScore: 0, played: true },
    { homeTeamId: "t1", awayTeamId: "t2", homeScore: 0, awayScore: 0, played: false },
  ];
  const { rows } = buildStandings(teams, games);
  assert.equal(rows.length, 2);
  const army = rows.find((r) => r.id === "t1");
  assert.equal(army.wins, 1);
  assert.equal(army.pointsFor, 31);
  assert.equal(army.pointsAgainst, 7);
  const navy = rows.find((r) => r.id === "t2");
  assert.equal(navy.games, 0);
  assert.equal(navy.winPct, 0);
  assert.equal(formatWinPct(0), ".000");
  assert.equal(formatWinPct(0.5), ".500");
  assert.equal(formatWinPct(1), "1.000");
});
