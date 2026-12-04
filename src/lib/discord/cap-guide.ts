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
    `Every franchise gets one cap for the season: its wallet's opening balance, **${p.money(p.cap)}**. Wallets are season-scoped, so unused room doesn't roll into the next one.`,
    "",
    "**How \"spent\" is worked out**",
    "`/cap view` rebuilds spend from the contracts, not from the stored wallet balance:",
    "• Each active contract's base salary for that season — a three-year deal charges one season's base, not the full value",
    "• Weekend ledger adjustments — performance bonuses paid and at-fault DNF parts charges",
    "Remaining = cap − spent. A ⚠ means the stored wallet balance no longer matches the wallet's own transaction history.",
    "",
    "**Soft cap and hard apron**",
    `• Soft cap **${p.money(p.softCap)}** — going over is allowed but flagged, and the overage is measured against the league's luxury-tax bands`,
    `• Hard apron **${p.money(p.apron)}** — a signing that would push payroll past it is refused`,
    "• Cap freezes and seasons over the soft cap are shown on `/cap view` and `/cap board`",
    "",
    "**Every signing must**",
    `• Price between ${pct(p.floorPct)} and ${pct(p.ceilingPct)} of the driver's DDV`,
    `• Keep the season's combined bonuses inside ${pct(p.bonusCapPct)} of that season's base salary (clipped at payout, not at signing)`,
    "• Pay any signing bonus from the wallet once",
    "",
    "`/cap board` ranks every franchise; `/cap league` totals the league by division.",
  ].join("\n");
}
