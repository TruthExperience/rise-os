// src/lib/discord/sign-guide.ts
//
// The pinnable, plain-English signing explainer behind `/sign-guide`.
//
// One guide covers every division in the league. Each division's figures come
// from the league's own league_financial_config (via financial-guide-config.ts)
// rather than being hardcoded here. Divisions that share the same figures share
// one line. Discord rejects messages over 2000 characters, so the text is kept
// short on purpose.

export type SignGuideDivision = {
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

export type SignGuideParams = {
  money: (n: number) => string;
  divisions: SignGuideDivision[];
};

function pct(fraction: number): string {
  const value = Math.round(fraction * 1000) / 10;
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

type Group = SignGuideDivision & { codes: string[] };

function groupDivisions(divisions: SignGuideDivision[]): Group[] {
  const groups: Group[] = [];
  for (const division of divisions) {
    const same = groups.find(
      (g) =>
        g.ddvStarting === division.ddvStarting &&
        g.floorPct === division.floorPct &&
        g.ceilingPct === division.ceilingPct &&
        g.softCap === division.softCap &&
        g.apron === division.apron &&
        g.capGroup === division.capGroup
    );
    if (same) same.codes.push(division.division);
    else groups.push({ ...division, codes: [division.division] });
  }
  return groups;
}

export function buildSignGuide(p: SignGuideParams): string {
  const bandLines = groupDivisions(p.divisions).map((g) => {
    const min = p.money(Math.round(g.ddvStarting * g.floorPct));
    const max = p.money(Math.round(g.ddvStarting * g.ceilingPct));
    const shared =
      g.codes.length > 1
        ? ` They share one cap${g.capGroup ? ` (cap group ${g.capGroup})` : ""}.`
        : "";
    return `• **${g.codes.join(" / ")}** — new driver ${min} to ${max} per season (floor ${pct(
      g.floorPct
    )}, ceiling ${pct(g.ceilingPct)} of DDV). Soft cap ${p.money(g.softCap)}; hard apron ${p.money(
      g.apron
    )}.${shared}`;
  });

  return [
    "**How to sign a driver — the short version**",
    "",
    "**Salary bands by division** (a new driver has no DDV, so the deal must fit the band):",
    ...bandLines,
    "",
    "**Before you sign**",
    "1. Check the driver's DDV: `/ddv view driver:@Driver`. Team Principals can look up any driver. No DDV record = new driver, so use the band above. With a DDV record, the value must sit between its floor and ceiling.",
    "2. Check your cap room: `/cap view franchise:<team> season:2`. The bot refuses a deal past the hard apron.",
    "3. Agree the salary, the number of seasons and any conditions with the driver first.",
    "",
    "**Sign the driver**",
    "Run `/sign-driver` and fill in:",
    "• `franchise` — team name or short code (e.g. McLaren, MCL, Aston Martin, AMR, Audi, AUD)",
    "• `season` — season number only (type 2, not a year)",
    "• `driver` — pick the driver; use `driver_username` only if they are not in the list (never both)",
    "• `tier` — division code for a lower-tier deal (e.g. T2); leave blank for T1",
    "• `value` — salary per season; leave blank for the DDV floor",
    "• `seasons` — deal length, 1 to 10 (default 1)",
    "• `conditions` — clauses, up to 400 characters",
    "• `signing_bonus` — only if the deal has one (default 0)",
    "• `reserve` — on for a reserve driver: files the deal under T2 and adds the T1 reserve row",
    "Leave `rookie`, `performance_bonus`, `bonus_schedule` and `bonus_template` blank unless the owner says otherwise.",
    "",
    "**What the bot checks**",
    "The DDV band for the division, the hard apron, and no active seat at another team. If a check fails, the bot says why and saves nothing.",
    "",
    "**After you sign**",
    "Ask an owner or commissioner to run `/division assign driver:@Driver division:<code>`. This gives the driver their division and check-in roles.",
  ].join("\n");
}
