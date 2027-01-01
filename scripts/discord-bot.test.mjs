import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDmDedupeKey,
  evaluateBotReadiness,
  formatCertPassDm,
  formatCheckinChangeDm,
  formatCheckinStatusLabel,
} from "../src/lib/pitboss/discord-bot.ts";
import { QA_GATES, evaluatePhaseReadiness, emptyGates } from "../src/lib/pitboss/infra.ts";
import {
  botNickname,
  brandBotText,
  leagueBotName,
  whiteLabelBotName,
} from "../src/lib/discord/white-label.ts";
import {
  buildDiscordNewsMessage,
  isNewsWebhookToken,
  matchNewsDivision,
  newsWebhookUrl,
} from "../src/lib/discord/news-tools.ts";

const botReady = {
  tokenSet: true,
  applicationIdSet: true,
  roleSyncOk: 2,
  checkinPosts: 16,
  checkinResponses: 184,
  dmOk: 3,
  dmFailed: 0,
};

test("bot readiness passes only when bot live, roles sync, attendance and DMs exist", () => {
  const ok = evaluateBotReadiness(botReady);
  assert.equal(ok.ready, true);
  assert.equal(ok.checks.length, 4);

  assert.equal(evaluateBotReadiness({ ...botReady, tokenSet: false }).ready, false);
  assert.equal(evaluateBotReadiness({ ...botReady, roleSyncOk: 0 }).ready, false);
  assert.equal(evaluateBotReadiness({ ...botReady, checkinResponses: 0 }).ready, false);
  const dmFail = evaluateBotReadiness({ ...botReady, dmOk: 0, dmFailed: 4 });
  assert.equal(dmFail.ready, false);
  assert.match(dmFail.checks.find((c) => c.id === "dms_firing").detail, /0 DM\(s\) sent/);
});

test("bot DMs include cert pass result and event attendance status", () => {
  const pass = formatCertPassDm({
    leagueName: "World Series Championship",
    driverName: "Sam Driver",
    roleCode: "STW",
    roleName: "Steward",
    score: 92.5,
    licenceNumber: "STW-00007",
  });
  assert.match(pass, /World Series Championship/);
  assert.match(pass, /Sam Driver/);
  assert.match(pass, /STW/);
  assert.match(pass, /Steward/);
  assert.match(pass, /92\.5%/);
  assert.match(pass, /STW-00007/);

  const change = formatCheckinChangeDm({
    leagueName: "Truth Racing League",
    roundName: "Round 4 — Silverstone",
    driverName: "Sam Driver",
    status: "confirmed",
  });
  assert.match(change, /Sam Driver/);
  assert.match(change, /Round 4 — Silverstone/);
  assert.match(change, /Confirmed \(racing\)/);
  assert.equal(formatCheckinStatusLabel("reserve"), "Reserve");
  assert.equal(formatCheckinStatusLabel("cleared"), "Cleared");
});

test("white-label bot name uses the league name with PitBoss fallback", () => {
  assert.equal(whiteLabelBotName("Truth Racing League"), "Truth Racing League");
  assert.equal(whiteLabelBotName("  W11   Racing Series "), "W11 Racing Series");
  assert.equal(whiteLabelBotName(undefined), "PitBoss");
  assert.equal(whiteLabelBotName(""), "PitBoss");
  assert.equal(whiteLabelBotName("pitboss"), "PitBoss");
});

test("custom bot name overrides the league name and falls back when empty", () => {
  assert.equal(leagueBotName({ bot_name: "TRL Bot", name: "Truth Racing League" }), "TRL Bot");
  assert.equal(leagueBotName({ bot_name: "  ", name: "Truth Racing League" }), "Truth Racing League");
  assert.equal(leagueBotName({ bot_name: null, name: "Truth Racing League" }), "Truth Racing League");
  assert.equal(leagueBotName({ bot_name: null, name: null }), "PitBoss");
});

test("white-label nickname fits Discord's 32-character limit", () => {
  assert.equal(botNickname("Vector Racing Championship"), "Vector Racing Championship");
  const longName = "World Series Championship International Racing League";
  const nick = botNickname(longName);
  assert.ok(nick.length <= 32);
  assert.equal(nick, longName.slice(0, 32).trim());
});

test("white-label copy replaces PitBoss with the league name", () => {
  assert.equal(
    brandBotText("Powered by PitBoss", "Truth Racing League"),
    "Powered by Truth Racing League"
  );
  assert.equal(brandBotText("Powered by PitBoss", null), "Powered by PitBoss");
});

test("news webhook builds a Discord embed under the league bot name", () => {
  const built = buildDiscordNewsMessage(
    {
      title: "Signing news",
      message: "Driver X joins Team Y for next season.",
      url: "https://example.com/news",
      image_url: "https://example.com/pic.png",
      source: "League Office",
    },
    "Truth Racing League"
  );
  assert.equal(built.ok, true);
  const embed = built.payload.embeds[0];
  assert.equal(embed.title, "Signing news");
  assert.equal(embed.description, "Driver X joins Team Y for next season.");
  assert.equal(embed.url, "https://example.com/news");
  assert.equal(embed.image.url, "https://example.com/pic.png");
  assert.equal(embed.footer.text, "Truth Racing League · League Office");
  assert.deepEqual(built.payload.allowed_mentions, { parse: [] });

  const simple = buildDiscordNewsMessage({ content: "Race moved to Sunday." }, "TRL");
  assert.equal(simple.ok, true);
  assert.equal(simple.payload.embeds[0].title, undefined);
  assert.equal(simple.payload.embeds[0].description, "Race moved to Sunday.");
  assert.equal(simple.payload.embeds[0].author, undefined);

  const named = buildDiscordNewsMessage(
    { message: "Round 3 moved." },
    "TRL",
    { authorName: "  league-news  " }
  );
  assert.equal(named.ok, true);
  assert.equal(named.payload.embeds[0].author.name, "league-news");
  assert.equal(named.payload.embeds[0].footer.text, "TRL");
});

test("news webhook rejects bad input and checks tokens", () => {
  assert.equal(buildDiscordNewsMessage({}, "TRL").ok, false);
  assert.equal(buildDiscordNewsMessage({ message: "   " }, "TRL").ok, false);
  assert.equal(
    buildDiscordNewsMessage({ message: "x".repeat(4001) }, "TRL").ok,
    false
  );
  assert.equal(
    buildDiscordNewsMessage({ message: "hi", url: "javascript:alert(1)" }, "TRL").ok,
    false
  );
  assert.equal(
    buildDiscordNewsMessage({ message: "hi", image_url: "ftp://example.com/a.png" }, "TRL").ok,
    false
  );

  const token = "a".repeat(32);
  assert.equal(isNewsWebhookToken(token), true);
  assert.equal(isNewsWebhookToken("short"), false);
  assert.equal(isNewsWebhookToken("has spaces in the token value"), false);
  assert.equal(
    newsWebhookUrl("https://rise-os-gules.vercel.app/", token),
    `https://rise-os-gules.vercel.app/api/discord/news?token=${token}`
  );
});

test("news webhook picks a division's news channel by code or D-number", () => {
  const divisions = [
    { id: "d1", division_code: "T1", division_name: "tier 1 26", discord_news_channel_id: null },
    { id: "d2", division_code: "T2", division_name: "Division 2", discord_news_channel_id: "1585336333214286015" },
    { id: "f2", division_code: "F2", division_name: "tier 2 26", discord_news_channel_id: "1582212772492615761" },
  ];
  assert.equal(matchNewsDivision(divisions, "T2").id, "d2");
  assert.equal(matchNewsDivision(divisions, "f2").id, "f2");
  assert.equal(matchNewsDivision(divisions, "D2").id, "d2");
  assert.equal(matchNewsDivision(divisions, "div 2").id, "d2");
  assert.equal(matchNewsDivision(divisions, "Division 2").id, "d2");
  assert.equal(matchNewsDivision(divisions, ""), null);
  assert.equal(matchNewsDivision(divisions, "NOPE"), null);
});

test("DM dedupe key is one per event and recipient", () => {
  assert.equal(buildDmDedupeKey("cert_pass", "cert-1", "u1"), "cert_pass:cert-1:u1");
  assert.equal(buildDmDedupeKey("cert_pass", "cert-1", "u2"), "cert_pass:cert-1:u2");
  assert.notEqual(
    buildDmDedupeKey("cert_pass", "cert-1", "u1"),
    buildDmDedupeKey("checkin_status", "cert-1", "u1")
  );
  assert.equal(buildDmDedupeKey("cert_pass", null, "u1"), null);
  assert.equal(buildDmDedupeKey("cert_pass", "  ", "u1"), null);
});

test("Phase 5 sign-off requires bot live, role sync, attendance and DMs firing", () => {
  const gates = emptyGates();
  for (const gate of QA_GATES) gates[gate.id] = { status: "pass", notes: "" };

  const passed = evaluatePhaseReadiness({ phase: 5, gates, discordBot: botReady });
  assert.equal(passed.canSignOff, true);

  const noDm = evaluatePhaseReadiness({
    phase: 5,
    gates,
    discordBot: { ...botReady, dmOk: 0 },
  });
  assert.equal(noDm.canSignOff, false);
  assert.ok(noDm.blockers.includes("No successful DM sent yet"));

  const noSync = evaluatePhaseReadiness({
    phase: 5,
    gates,
    discordBot: { ...botReady, roleSyncOk: 0 },
  });
  assert.ok(noSync.blockers.includes("No successful role sync run yet"));
});
