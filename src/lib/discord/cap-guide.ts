// The pinnable salary-cap explainer behind /cap guide.
//
// Like ddv-guide.ts it takes the money formatter and every number as
// parameters, so the figures come from the league's own
// league_financial_config rather than being hardcoded here. Discord rejects
// messages over 2000 characters, so it stays short on purpose.

export type CapGuideParams = {
  money: (n: number) => string;
  division: string;
  /** Per-franchise season cap (franchise_wallets.starting_wallet). */
  cap: number;
  softCap: number;
  apron: number;
  /** Contract band as fractions of DDV (1.0 = 100%). */
  floorPct: number;
  ceilingPct: number;
  /** Bonus ceiling as a fraction of contract value (0.25 = 25%). */
  bonusCapPct: number;
};

function pct(fraction: number): string {
  const value = Math.round(fraction * 1000) / 10;
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

export function buildCapGuide(p: CapGuideParams): string {
  return [
    `**Salary cap — the short version** (${p.division})`,
    "",
    `Each franchise gets one cap per season: its wallet's opening balance, **${p.money(p.cap)}**. Wallets are season-scoped, so unused room doesn't roll over.`,
    "",
    "**How \"spent\" is worked out**",
    "`/cap view` rebuilds spend from the contracts, not from the stored wallet balance:",
    "• Each active contract's base salary for that season — a three-year deal charges one season's base, not the full value",
    "• Weekend ledger adjustments — performance bonuses paid and at-fault DNF parts charges",
    "Remaining = cap − spent. A ⚠ on the balance means the stored wallet balance no longer matches the wallet's own transaction history.",
    "",
    "**Soft cap and hard apron**",
    `• Soft cap **${p.money(p.softCap)}** — going over is allowed but flagged, and the overage is measured against the league's luxury-tax bands`,
    `• Hard apron **${p.money(p.apron)}** — a signing that would push payroll past it is refused`,
    "• Cap freezes and over-cap seasons appear on `/cap view` and `/cap board`",
    "",
    "**What a deal can carry**",
    `• Base salary per season, inside ${pct(p.floorPct)}–${pct(p.ceilingPct)} of the driver's DDV`,
    "• A length of 1–10 seasons (`seasons:` on `/sign-driver`); each season is charged at its own base",
    "• A signing bonus (`signing_bonus:`), paid once from the wallet and never refunded",
    `• A performance pool (\`performance_bonus:\`) and keyed bonuses (\`bonus_schedule:\` or \`bonus_template:\`) — race win, podium, pole and so on — inside the ${pct(p.bonusCapPct)} ceiling, clipped at payout rather than at signing`,
    "• Clauses written onto the deal (`conditions:`), such as an option to extend or conduct terms",
    "• A rookie flag (`rookie:`), which prices the deal on the rookie band",
    "",
    "**Looking up a season**",
    "`/cap view season:1` lists that season's drivers and the salary each contract is charged, flagged when it isn't active. A named season counts active *and* expired deals, so a finished year still totals; with no `season:` you get the newest season's active contracts.",
    "",
    "`/cap board` ranks every franchise; `/cap league` totals the league by division.",
  ].join("\n");
}
