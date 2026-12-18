/**
 * cap-spend.ts
 *
 * The single "how much has this franchise spent" calculation, shared by the
 * Discord `/cap view` command and the admin cap-status page. Both used to do
 * their own arithmetic — the page subtracted the wallet balance, the command
 * summed contract bases — so they disagreed by the salary total the moment a
 * contract existed. Anything that reports spend must go through here.
 *
 * Spend is:
 *   every active contract's per-season base for the wallet's season
 *   minus net ledger adjustments (bonuses reduce spend, penalties add to it)
 *
 * Ledger rows that are NOT adjustments:
 *   - season_start_grant — it *is* the wallet's opening balance (starting_wallet)
 *   - contract_signing   — the same money is already charged through the
 *                          contract's per-season base
 *   - related_type=config_reset — restates the opening balance when the cap
 *                          model changed; counting it doubled every team's spend
 *
 * The wallet balance is deliberately not the source of truth for spend: base
 * salaries are charged against the cap, not debited from the wallet (only
 * signing bonuses, performance bonuses and DNF parts are cash), so
 * `starting_wallet - balance` is not "spent".
 *
 * That leaves two different numbers — cap room and wallet cash — which used to
 * be conflated: balanceDrift compared the stored balance with cap-minus-spend,
 * so it fired on every team that simply had a contract, and the pinned guides
 * told readers that a ⚠ meant cap room and cash disagreed. It doesn't: the
 * warning means the stored balance no longer matches the wallet's own
 * transaction history, which is a real integrity problem worth flagging.
 */

import { contractCoversSeason, contractSeasonBase } from "./financial-engine";

/** Ledger transaction types that are already represented elsewhere. */
export const CAP_NON_SPEND_TRANSACTION_TYPES: string[] = [
  "season_start_grant",
  "contract_signing",
];

export type CapSpendContract = {
  contract_value?: unknown;
  base_salary_per_season?: unknown;
  season_start?: unknown;
  season_end?: unknown;
  status?: unknown;
};

export type CapSpendAdjustment = { amount?: unknown };

export type CapSpendLedgerRow = {
  transaction_type?: string | null;
  related_type?: string | null;
  amount?: unknown;
};

export interface CapSpendResult {
  /** Sum of active contract bases for the season. */
  contractSpend: number;
  /** Net of bonus/penalty ledger adjustments (positive = reduces spend). */
  netAdjustment: number;
  computedSpend: number;
  computedRemaining: number | null;
  /** What the wallet's own transactions add up to; null without a ledger. */
  ledgerBalance: number | null;
  /** Stored balance vs its own transaction history; true means it is stale. */
  balanceDrift: boolean;
}

/** Numeric season from free text ("2", "S2", "Season 2"). Null if unreadable. */
export function seasonKeyOf(season: unknown): number | null {
  if (season === null || season === undefined) return null;
  const digits = String(season).replace(/\D+/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

/**
 * True when a ledger row counts against spend. Mirrors the query `/cap view`
 * runs, so the page can fetch rows broadly and filter identically.
 */
export function isCapSpendAdjustment(row: CapSpendLedgerRow): boolean {
  if (row.related_type === "config_reset") return false;
  const type = row.transaction_type ?? null;
  if (type && CAP_NON_SPEND_TRANSACTION_TYPES.includes(type)) return false;
  return true;
}

export function computeCapSpend(params: {
  contracts: CapSpendContract[];
  /** Season the wallet is for; null falls back to each contract's own start. */
  walletSeason: string | null;
  adjustments: CapSpendAdjustment[];
  startingWallet: number | null;
  storedBalance: number | null;
  /**
   * Every wallet_transactions row for this wallet, unfiltered — the grant,
   * signings and config resets included. Used only for the integrity check.
   */
  ledger?: CapSpendLedgerRow[];
}): CapSpendResult {
  const contractSpend = params.contracts.reduce((sum, c) => {
    // Team caps only charge active contracts. Expired/released history stays
    // out of the live cap even if a caller passes those rows in.
    if (c.status != null && String(c.status) !== "active") return sum;
    const season =
      params.walletSeason ?? (c.season_start != null ? String(c.season_start) : "");
    if (!season || !contractCoversSeason(c, season)) return sum;
    return sum + contractSeasonBase(c, season);
  }, 0);

  // Positive amounts (bonuses) reduce spend; negative amounts (penalties)
  // increase it.
  const netAdjustment = params.adjustments.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );

  const computedSpend = contractSpend - netAdjustment;
  const computedRemaining =
    params.startingWallet !== null ? params.startingWallet - computedSpend : null;

  const ledgerBalance =
    params.ledger !== undefined
      ? params.ledger.reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
      : null;

  const balanceDrift =
    params.storedBalance !== null &&
    ledgerBalance !== null &&
    Math.abs(params.storedBalance - ledgerBalance) > 0.01;

  return {
    contractSpend,
    netAdjustment,
    computedSpend,
    computedRemaining,
    ledgerBalance,
    balanceDrift,
  };
}
