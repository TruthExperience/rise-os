// The pinnable franchise-wallet explainer behind /wallet guide.
//
// Same approach as cap-guide.ts: every figure is passed in from the league's
// league_financial_config, and the text stays under Discord's 2000-character
// message limit.

export type WalletGuideParams = {
  money: (n: number) => string;
  division: string;
  /** Per-franchise season cap / wallet opening balance. */
  cap: number;
  softCap: number;
  apron: number;
  /** At-fault DNF parts charge as a fraction of the season's salary. */
  dnfPct: number;
  /** Bonus ceiling as a fraction of contract value (0.25 = 25%). */
  bonusCapPct: number;
};

function pct(fraction: number): string {
  const value = Math.round(fraction * 1000) / 10;
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

export function buildWalletGuide(p: WalletGuideParams): string {
  return [
    `**Team wallet — the short version** (${p.division})`,
    "",
    `Each franchise has one wallet per league, division and season. It opens with **${p.money(p.cap)}**; \`/wallet view\` shows what is left and \`/wallet ledger\` lists every movement. Both take \`season:\`, and the ledger takes \`limit:\` (up to 25). This is the team's cash, not its cap room — base salaries are charged to the cap and never leave the wallet.`,
    "",
    "**Money out**",
    "• Signing bonus — debited once when a contract is signed, never refunded on release, and only once however long the deal runs",
    `• Performance bonuses — race win, podium, pole, fastest lap, sprint and season awards, clipped by the ${pct(p.bonusCapPct)}-of-season-base bonus ceiling`,
    `• At-fault DNF parts — ${pct(p.dnfPct)} of that season's salary`,
    "• Owner corrections — manual adjustments and cap resets",
    "",
    "**Not wallet transactions**",
    "• Base salary — charged against the cap through the contract, not paid from the wallet",
    "• A performance pool or a clause — they set what a bonus pays later, not what leaves the wallet today",
    "• The season opening grant — it is the starting balance, so it isn't counted as spend",
    "",
    "**If the balance looks wrong**",
    "A ⚠ on `/wallet view` means the stored balance no longer matches the wallet's own movements, usually a manual edit or a missed write. Cap room is a separate figure recomputed from contracts — never from this balance.",
    "",
    `The league's soft cap is **${p.money(p.softCap)}** and the hard apron is **${p.money(p.apron)}**. Release a driver and future salary stops counting; the signing bonus stays spent. Next season opens a fresh wallet.`,
  ].join("\n");
}
