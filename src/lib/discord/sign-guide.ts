// src/lib/discord/sign-guide.ts
//
// The pinnable, plain-English signing explainer behind `/sign-guide`.
//
// Like ddv-guide.ts and cap-guide.ts it takes the money formatter and every
// number as parameters, so the figures come from the league's own
// league_financial_config rather than being hardcoded here. Discord rejects
// messages over 2000 characters, so the text is kept short on purpose.

export type SignGuideParams = {
  money: (n: number) => string;
  division: string;
  /** Value a driver with no DDV record is seeded at when they first sign. */
  ddvStarting: number;
  /** Contract floor as a fraction of DDV (1 = 100%). */
  floorPct: number;
  /** Contract ceiling as a fraction of DDV (1.1 = 110%). */
  ceilingPct: number;
  softCap: number;
  apron: number;
  /** Shared cap group label (e.g. T1), or null when the division has none. */
  capGroup: string | null;
};

function pct(fraction: number): string {
  const value = Math.round(fraction * 1000) / 10;
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

export function buildSignGuide(p: SignGuideParams): string {
  const min = p.money(Math.round(p.ddvStarting * p.floorPct));
  const max = p.money(Math.round(p.ddvStarting * p.ceilingPct));

  return [
    `**How to sign a driver — the short version** (${p.division})`,
    "",
    `**New drivers cannot be signed for less than ${min} per season.** Their DDV starts at ${p.money(
      p.ddvStarting
    )} and the contract floor is ${pct(p.floorPct)}. The highest value is ${max} (${pct(
      p.ceilingPct
    )}). The bot refuses any other value.`,
    "",
    "**Before you sign**",
    "1. Check the driver's DDV: `/ddv view driver:@Driver`. A Team Principal can look up any driver. No DDV record = new driver, so the deal must be " +
      `${min} to ${max} per season. With a DDV record, the value must sit between ${pct(p.floorPct)} and ${pct(
        p.ceilingPct
      )} of it.`,
    `2. Check your cap room: \`/cap view franchise:<team> season:2\`. Soft cap ${p.money(
      p.softCap
    )}; hard apron ${p.money(p.apron)}. The bot refuses a deal past the apron.${
      p.capGroup ? ` Cap group ${p.capGroup}: divisions in the same group share one cap.` : ""
    }`,
    "3. Agree the salary, the number of seasons and any conditions with the driver first.",
    "",
    "**Sign the driver**",
    "Run `/sign-driver` and fill in:",
    "• `franchise` — team name or short code (for example McLaren, MCL, Aston Martin, AMR, Audi, AUD)",
    "• `season` — season number only (type 2 for Season 2, not a year)",
    "• `driver` — pick the driver; use `driver_username` only if they are not in the list (never both)",
    "• `tier` — T2 for a T2 signing; leave blank for T1",
    `• \`value\` — salary per season; leave blank for the DDV floor; a new driver must be ${min} or more`,
    "• `seasons` — deal length, 1 to 10 (default 1)",
    "• `conditions` — clauses, up to 400 characters",
    "• `signing_bonus` — only if the deal has one (default 0)",
    "Leave `rookie`, `performance_bonus`, `bonus_schedule` and `bonus_template` blank unless the league owner tells you otherwise.",
    "",
    "**What the bot checks**",
    `The DDV band (floor ${pct(p.floorPct)}, ceiling ${pct(
      p.ceilingPct
    )}), the hard apron, and no active seat at another team. If a check fails, the bot says why and saves nothing.`,
    "",
    "**After you sign**",
    "Ask a league owner, co-owner or commissioner to run `/division assign driver:@Driver division:T2` (or `T1`). This gives the driver their division and Discord check-in roles.",
  ].join("\n");
}
