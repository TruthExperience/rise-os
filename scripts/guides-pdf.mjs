// Renders the three pinned financial explainers (/ddv guide, /wallet guide,
// /cap guide) into one PDF per division, using W11's real figures.
//
//   npm run guides:pdf
//     -> out/W11-financial-guides.pdf      (T1)
//     -> out/W11-F2-financial-guides.pdf   (F2, 60% of T1)
//
// The guide text comes straight from src/lib/discord/*-guide.ts, so edit the
// copy there and run the command again. If the league's finance settings
// change, update T1_FIGURES below; F2 follows it at 60% (rulebook §16).
import PDFDocument from "pdfkit";
import { createWriteStream, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { buildDdvGuide } = await import(join(ROOT, "src/lib/discord/ddv-guide.ts"));
const { buildWalletGuide } = await import(join(ROOT, "src/lib/discord/wallet-guide.ts"));
const { buildCapGuide } = await import(join(ROOT, "src/lib/discord/cap-guide.ts"));
const { formatLeagueMoney, leagueCurrencyLabel, leagueCurrencySymbol } = await import(
  join(ROOT, "src/lib/currency.ts")
);

const LEAGUE_SLUG = "w11-racing-series";

// W11 league, Tier 1. Amounts are in pounds. These are the live T1 settings.
const T1_FIGURES = {
  division: "T1",
  cap: 40_000_000,
  softCap: 150_000_000,
  apron: 175_000_000,
  floorPct: 1,
  ceilingPct: 1.1,
  bonusCapPct: 0.25,
  dnfPct: 0.02,
  ddvStarting: 5_000_000,
  rollingRounds: 3,
  gainCap: 2_000_000,
  lossCap: 1_500_000,
  noshowPct: 0.05,
  declinePct: 0.015,
  penaltyMin: 150_000,
  penaltyMax: 1_000_000,
  attendanceCap: 250_000,
  perPoint: 21_000,
  perQuali: 9_000,
  perPole: 150_000,
  perSprint: 15_000,
  headToHead: 337_500,
  cleanWeekend: 12_000,
  penaltyPoint: 6_000,
};

// Rulebook §16: the second division runs at 60% of T1. All amounts and DDV
// rates scale; percentages, rounds and ratios stay the same.
const at60 = (n) => Math.round(n * 0.6);
const F2_FIGURES = {
  ...T1_FIGURES,
  division: "F2",
  cap: at60(T1_FIGURES.cap),
  softCap: at60(T1_FIGURES.softCap),
  apron: at60(T1_FIGURES.apron),
  ddvStarting: at60(T1_FIGURES.ddvStarting),
  gainCap: at60(T1_FIGURES.gainCap),
  lossCap: at60(T1_FIGURES.lossCap),
  penaltyMin: at60(T1_FIGURES.penaltyMin),
  penaltyMax: at60(T1_FIGURES.penaltyMax),
  attendanceCap: at60(T1_FIGURES.attendanceCap),
  perPoint: at60(T1_FIGURES.perPoint),
  perQuali: at60(T1_FIGURES.perQuali),
  perPole: at60(T1_FIGURES.perPole),
  perSprint: at60(T1_FIGURES.perSprint),
  headToHead: at60(T1_FIGURES.headToHead),
  cleanWeekend: at60(T1_FIGURES.cleanWeekend),
  penaltyPoint: at60(T1_FIGURES.penaltyPoint),
};

const FONTS = join(ROOT, "node_modules/@expo-google-fonts/inter");
const money = (n) => formatLeagueMoney(n, LEAGUE_SLUG, { withLabel: false });
const currencyName = `${leagueCurrencyLabel(LEAGUE_SLUG)} (${leagueCurrencySymbol(LEAGUE_SLUG)})`;

mkdirSync(join(ROOT, "out"), { recursive: true });

function buildGuides(figures) {
  const { division, cap, softCap, apron, floorPct, ceilingPct, bonusCapPct, dnfPct } = figures;
  return [
    {
      kicker: "01  ·  Driver value",
      text: buildDdvGuide({
        money,
        currencyName,
        floorPct,
        ceilingPct,
        softCap,
        apron,
        ddvStarting: figures.ddvStarting,
        rollingRounds: figures.rollingRounds,
        gainCap: figures.gainCap,
        lossCap: figures.lossCap,
        noshowPct: figures.noshowPct,
        declinePct: figures.declinePct,
        penaltyMin: figures.penaltyMin,
        penaltyMax: figures.penaltyMax,
        attendanceCap: figures.attendanceCap,
        perPoint: figures.perPoint,
        perQuali: figures.perQuali,
        perPole: figures.perPole,
        perSprint: figures.perSprint,
        headToHead: figures.headToHead,
        cleanWeekend: figures.cleanWeekend,
        penaltyPoint: figures.penaltyPoint,
      }),
    },
    {
      kicker: "02  ·  Team cash",
      text: buildWalletGuide({ money, division, cap, softCap, apron, dnfPct, bonusCapPct }),
    },
    {
      kicker: "03  ·  Payroll limits",
      text: buildCapGuide({ money, division, cap, softCap, apron, floorPct, ceilingPct, bonusCapPct }),
    },
  ];
}

// Discord refuses a message body over 2000 characters, so a guide that grew
// past the limit would be cut off in Discord but look complete here. /ddv
// guide adds a division header when the league has more than one config row,
// so count it too.
function checkGuideLengths(guides, division) {
  for (const [i, guide] of guides.entries()) {
    const content = i === 0 ? `**Division: ${division}**\n\n${guide.text}` : guide.text;
    const length = content.length;
    if (length > 2000) {
      console.error(
        `guide ${i + 1} (${guide.kicker}, ${division}) is ${length} characters — Discord's limit is 2000`
      );
      process.exit(1);
    }
  }
}

async function writePdf(figures, relativeOut) {
  const guides = buildGuides(figures);
  checkGuideLengths(guides, figures.division);

  const OUT = join(ROOT, relativeOut);
  const { division } = figures;

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 58, bottom: 64, left: 56, right: 56 },
    bufferPages: true,
    compress: false,
    info: {
      Title: `W11 League — Financial guides (${division})`,
      Subject: "DDV, team wallet and salary cap",
      Author: "W11 League",
    },
  });

  doc.registerFont("body", `${FONTS}/400Regular/Inter_400Regular.ttf`);
  doc.registerFont("medium", `${FONTS}/500Medium/Inter_500Medium.ttf`);
  doc.registerFont("bold", `${FONTS}/700Bold/Inter_700Bold.ttf`);
  doc.registerFont("italic", `${FONTS}/400Regular_Italic/Inter_400Regular_Italic.ttf`);

  const LEFT = 56;
  const WIDTH = doc.page.width - LEFT - 56;
  const INK = "#15181d";
  const TEXT = "#2b3038";
  const MUTED = "#7d838d";
  const RULE = "#d9dde3";
  const CODE = "#1c4f7c";

  // Inter covers everything the guides use today. This guard swaps a symbol only
  // if the font really lacks it, so a new character never renders as a blank box.
  const REPLACEMENTS = { "\u26A0": "(!)", "\u2212": "-", "\u2248": "~", "\u2192": "->" };
  const faces = ["body", "medium", "bold", "italic"].map((n) => doc.font(n).font);
  const missing = new Map();
  function safe(str) {
    let out = "";
    for (const ch of str) {
      const cp = ch.codePointAt(0);
      const covered = faces.every((f) => {
        try {
          return f.hasGlyphForCodePoint(cp);
        } catch {
          return true;
        }
      });
      if (covered) {
        out += ch;
      } else {
        const swap = REPLACEMENTS[ch] ?? "?";
        if (!missing.has(ch)) missing.set(ch, swap);
        out += swap;
      }
    }
    return out;
  }

  function runs(line) {
    const out = [];
    const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
    let last = 0;
    let m;
    while ((m = re.exec(line))) {
      if (m.index > last) out.push({ text: line.slice(last, m.index), style: "body" });
      if (m[0].startsWith("**")) out.push({ text: m[0].slice(2, -2), style: "bold" });
      else if (m[0].startsWith("`")) out.push({ text: m[0].slice(1, -1), style: "code" });
      else out.push({ text: m[0].slice(1, -1), style: "italic" });
      last = re.lastIndex;
    }
    if (last < line.length) out.push({ text: line.slice(last), style: "body" });
    // Keep closing punctuation with the word before it, so a bare ")" never
    // sits alone at the start of a wrapped line.
    const merged = [];
    for (const run of out) {
      const lead = /^[,.;:!?)\]]+/.exec(run.text);
      if (merged.length && lead) {
        merged[merged.length - 1].text += lead[0];
        const rest = run.text.slice(lead[0].length);
        if (rest) merged.push({ text: rest, style: run.style });
      } else {
        merged.push({ ...run });
      }
    }
    return merged.filter((r) => r.text.length > 0);
  }

  function writeRuns(text, x, y, width) {
    const rs = runs(text);
    rs.forEach((r, i) => {
      const face =
        r.style === "bold" ? "bold" : r.style === "code" ? "medium" : r.style === "italic" ? "italic" : "body";
      const size = r.style === "code" ? 9.5 : 10;
      const colour = r.style === "code" ? CODE : r.style === "bold" ? INK : TEXT;
      const opts = { width, lineGap: 3.4, continued: i < rs.length - 1 };
      doc.font(face).fontSize(size).fillColor(colour);
      if (i === 0) doc.text(safe(r.text), x, y, opts);
      else doc.text(safe(r.text), opts);
    });
  }

  const PAGE_BOTTOM = doc.page.height - 64;

  // Never leave a heading or a bullet alone at the foot of a page.
  function ensureRoom(points) {
    if (doc.y + points > PAGE_BOTTOM) doc.addPage();
  }

  function renderGuide(guide, first) {
    const lines = guide.text.split("\n");
    const heading = lines[0].replace(/\*\*/g, "").trim();
    const body = lines.slice(1);

    if (!first) {
      ensureRoom(150);
      doc.moveDown(0.9);
      const ry = doc.y;
      doc.moveTo(LEFT, ry).lineTo(LEFT + WIDTH, ry).strokeColor(RULE).lineWidth(0.9).stroke();
      doc.y = ry + 20;
    }
    doc.font("medium").fontSize(8.5).fillColor(MUTED).text(guide.kicker.toUpperCase(), {
      characterSpacing: 1.4,
    });
    doc.moveDown(0.3);
    doc.font("bold").fontSize(17).fillColor(INK).text(safe(heading), { lineGap: 2 });
    const y = doc.y + 8;
    doc.moveTo(LEFT, y).lineTo(LEFT + WIDTH, y).strokeColor(RULE).lineWidth(0.9).stroke();
    doc.y = y + 12;

    for (const raw of body) {
      const line = raw.trim();
      if (!line) {
        doc.moveDown(0.42);
        continue;
      }
      if (/^\*\*[^*]+\*\*$/.test(line)) {
        doc.moveDown(0.5);
        ensureRoom(64);
        doc.font("bold").fontSize(10.5).fillColor(INK).text(safe(line.slice(2, -2)), LEFT, doc.y, {
          width: WIDTH,
          lineGap: 2,
        });
        doc.moveDown(0.3);
        continue;
      }
      if (line.startsWith("• ")) {
        ensureRoom(34);
        const y0 = doc.y;
        doc.font("body").fontSize(10).fillColor(MUTED).text("•", LEFT + 2, y0 + 0.5, { lineBreak: false });
        writeRuns(line.slice(2), LEFT + 14, y0, WIDTH - 14);
        continue;
      }
      writeRuns(line, LEFT, doc.y, WIDTH);
    }
  }

  // ---- cover header -------------------------------------------------------
  doc.font("medium").fontSize(8.5).fillColor(MUTED).text("W11 LEAGUE  ·  FINANCE", { characterSpacing: 1.6 });
  doc.moveDown(0.5);
  doc.font("bold").fontSize(26).fillColor(INK).text("Financial guides", { lineGap: 2 });
  doc.moveDown(0.35);
  doc
    .font("body")
    .fontSize(11)
    .fillColor(TEXT)
    .text(
      "How driver value, the team wallet and the salary cap work. These are the same words the bot posts for /ddv guide, /wallet guide and /cap guide.",
      { lineGap: 3.4, width: WIDTH }
    );
  doc.moveDown(0.6);
  doc
    .font("medium")
    .fontSize(9)
    .fillColor(MUTED)
    .text(`${division}  ·  figures from this league's own finance settings`, { lineGap: 3 });
  doc.moveDown(0.9);
  const hy = doc.y;
  doc.moveTo(LEFT, hy).lineTo(LEFT + WIDTH, hy).strokeColor("#b9c0ca").lineWidth(1).stroke();
  doc.y = hy + 22;

  // ---- the three guides ---------------------------------------------------
  guides.forEach((guide, i) => renderGuide(guide, i === 0));

  // ---- closing note -------------------------------------------------------
  doc.moveDown(1.2);
  ensureRoom(70);
  const ny = doc.y;
  doc.moveTo(LEFT, ny).lineTo(LEFT + WIDTH, ny).strokeColor(RULE).lineWidth(0.9).stroke();
  doc.y = ny + 10;
  doc
    .font("body")
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(
      "Run /ddv guide, /wallet guide or /cap guide in Discord for the current version. Figures are read live from the league's finance settings.",
      { lineGap: 2.6, width: WIDTH }
    );

  // ---- footers ------------------------------------------------------------
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const bottom = doc.page.height - 46;
    doc.page.margins.bottom = 0;
    doc
      .moveTo(LEFT, bottom - 12)
      .lineTo(LEFT + WIDTH, bottom - 12)
      .strokeColor("#e6e9ee")
      .lineWidth(0.7)
      .stroke();
    doc.font("body").fontSize(8).fillColor(MUTED);
    doc.text("W11 League  ·  Financial guides", LEFT, bottom, { width: WIDTH / 2, lineBreak: false });
    doc.text(`${i + 1} / ${range.count}`, LEFT + WIDTH / 2, bottom, {
      width: WIDTH / 2,
      align: "right",
      lineBreak: false,
    });
  }

  doc.pipe(createWriteStream(OUT));
  doc.end();
  await new Promise((resolve) => doc.on("end", resolve));

  if (missing.size) {
    for (const [ch, swap] of missing) {
      console.log(`note: no glyph for "${ch}" (U+${ch.codePointAt(0).toString(16)}), used "${swap}"`);
    }
  }
  return range.count;
}

const OUTPUTS = [
  { figures: T1_FIGURES, file: "out/W11-financial-guides.pdf" },
  { figures: F2_FIGURES, file: "out/W11-F2-financial-guides.pdf" },
];

for (const { figures, file } of OUTPUTS) {
  const pages = await writePdf(figures, file);
  console.log(`wrote ${file} — ${pages} pages`);
}
