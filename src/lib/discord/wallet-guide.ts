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
    `Each franchise has one wallet per league and division, for one season. It opens with the franchise's cap, **${p.money(p.cap)}**; \`/cap view\` is the authoritative position and the stored balance is only a copy.`,
    "",
    "**Money out**",
    "• Signing bonus — debited once when a contract is signed, never refunded on release",
    `• Performance bonuses — race win, podium, pole, fastest lap, sprint and season awards, clipped by the ${pct(p.bonusCapPct)}-of-season-base bonus ceiling`,
    `• At-fault DNF parts — ${pct(p.dnfPct)} of that season's salary`,
    "• Owner corrections — manual adjustments and cap resets",
    "",
    "**Not wallet transactions**",
    "• Base salary — charged against the cap through the contract, not paid from the wallet",
    "• The season opening grant — it is the starting balance, so it isn't counted as spend",
    "",
    "**If the balance looks wrong**",
    "A ⚠ on `/cap view` or `/cap board` means the stored balance no longer matches the wallet's own transaction history, usually a manual edit or a missed write. Cap room is always recomputed as cap − spend, so trust that figure over the balance.",
    "",
    `The league's soft cap is **${p.money(p.softCap)}** and the hard apron is **${p.money(p.apron)}**. Release a driver and future salary stops counting; the signing bonus stays spent. Next season opens a fresh wallet.`,
  ].join("\n");
}
