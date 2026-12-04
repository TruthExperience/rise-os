// wallet.ts
import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { formatLeagueMoney } from "@/lib/currency";
import { seasonKeyOf } from "@/lib/pitboss/cap-spend";
import { buildWalletGuide } from "../wallet-guide";
import { resolveGuideFinancialConfig } from "../financial-guide-config";
import { resolveFranchiseForLeague, resolveOwnFranchise } from "../franchise-resolve";

registerCommand("wallet_guide", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const leagueSlug = ctx.leagueSlug;
  if (!leagueSlug) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const resolved = await resolveGuideFinancialConfig(
    supabase,
    leagueId,
    ctx.channelId,
    typeof ctx.options.division === "string" ? ctx.options.division : undefined
  );
  if ("error" in resolved) {
    return { content: resolved.error, ephemeral: true };
  }

  const config = resolved.config;
  const content = buildWalletGuide({
    money: (n) => formatLeagueMoney(n, leagueSlug, { withLabel: false }),
    division: String(config.division ?? "—"),
    cap: Number(config.starting_wallet ?? 0),
    softCap: Number(config.soft_cap ?? 0),
    apron: Number(config.hard_apron ?? 0),
    dnfPct: Number(config.dnf_parts_pct ?? 0.02),
    bonusCapPct: Number(config.performance_bonus_cap_pct ?? 0.25),
  });

  return { content, ephemeral: false };
});

// ---------------------------------------------------------------------------
// /wallet view | /wallet ledger
//
// The wallet is the team's cash: it opens with the season grant, and only
// bonuses, parts charges, fines and owner corrections move it. Base salaries
// are charged against the cap through the contract and never leave the wallet,
// so these answer "what money does the team have, and what moved it" — /cap
// view stays the place for cap room, which is a different number entirely.
// ---------------------------------------------------------------------------

type WalletRow = {
  id: string;
  season: string | null;
  division: string | null;
  starting_wallet: number | string;
  balance: number | string;
};

type LedgerRow = {
  transaction_type: string;
  amount: number | string;
  balance_after: number | string | null;
  description: string | null;
  created_at: string | null;
};

function money(slug: string | null | undefined, n: number): string {
  return formatLeagueMoney(n, slug, { withLabel: false });
}

/** "performance_bonus" -> "performance bonus". */
function humanType(type: string): string {
  return type.replace(/_/g, " ");
}

/** "04 Dec" — recent movements read better than a full timestamp. */
function dayOf(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function signed(slug: string | null | undefined, n: number): string {
  return n < 0 ? `−${money(slug, Math.abs(n))}` : `+${money(slug, n)}`;
}

/**
 * A franchise holds one wallet per division and season, so a rollover leaves
 * two rows behind. Read them all and take the newest (or the requested
 * season), then scope the ledger by wallet_id: a season 1 bonus must never be
 * counted against season 2's cash.
 */
async function loadWallet(
  supabase: ReturnType<typeof createAdminClient>,
  leagueId: string,
  franchiseId: string,
  seasonOption?: string
): Promise<{ wallet: WalletRow; ledger: LedgerRow[] } | { error: string }> {
  const { data: walletRows, error } = await supabase
    .schema("pitboss")
    .from("franchise_wallets")
    .select("id, season, division, starting_wallet, balance")
    .eq("league_id", leagueId)
    .eq("franchise_id", franchiseId);

  if (error) {
    console.error("[wallet] wallet lookup failed:", error);
    return { error: `Couldn't load the wallet: ${error.message}` };
  }

  const wanted = seasonOption ? seasonKeyOf(seasonOption) : null;
  const candidates = (walletRows as WalletRow[] | null ?? []).filter(
    (row) => wanted === null || seasonKeyOf(row.season) === wanted
  );

  const wallet = candidates.reduce<WalletRow | null>((latest, row) => {
    if (!latest) return row;
    const candidate = seasonKeyOf(row.season) ?? Number.NEGATIVE_INFINITY;
    const current = seasonKeyOf(latest.season) ?? Number.NEGATIVE_INFINITY;
    return candidate > current ? row : latest;
  }, null);

  if (!wallet) {
    return {
      error:
        (walletRows?.length ?? 0) === 0
          ? "This franchise has no wallet in this league yet — an admin opens one with the wallets/initialize endpoint."
          : `This franchise has no wallet for season ${seasonOption}.`,
    };
  }

  const { data: ledgerRows, error: ledgerError } = await supabase
    .schema("pitboss")
    .from("wallet_transactions")
    .select("wallet_id, transaction_type, amount, balance_after, description, created_at")
    .eq("league_id", leagueId)
    .eq("franchise_id", franchiseId)
    .order("created_at", { ascending: false });

  if (ledgerError) {
    console.error("[wallet] ledger lookup failed:", ledgerError);
    return { error: `Couldn't load the wallet's movements: ${ledgerError.message}` };
  }

  const ledger = (ledgerRows as (LedgerRow & { wallet_id: string })[] | null ?? []).filter(
    (row) => row.wallet_id === wallet.id
  );

  return { wallet, ledger };
}

function walletTitle(franchiseName: string, wallet: WalletRow, suffix: string): string {
  const division = wallet.division ? `, ${wallet.division}` : "";
  return `**${franchiseName}** — ${suffix} (season ${wallet.season ?? "—"}${division})`;
}

registerCommand("wallet_view", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const query = ctx.options.franchise as string | undefined;

  const resolved = query
    ? await resolveFranchiseForLeague(leagueId, query)
    : await resolveOwnFranchise(supabase, leagueId, ctx.discordUserId);

  if ("error" in resolved) {
    return { content: resolved.error, ephemeral: true };
  }

  const loaded = await loadWallet(
    supabase,
    leagueId,
    resolved.franchise.id,
    typeof ctx.options.season === "string" ? ctx.options.season : undefined
  );
  if ("error" in loaded) {
    return { content: loaded.error, ephemeral: true };
  }

  const { wallet, ledger } = loaded;
  const balance = Number(wallet.balance);
  const opening = Number(wallet.starting_wallet);
  const ledgerTotal = ledger.reduce((sum, row) => sum + Number(row.amount), 0);
  const moneyIn = ledger.reduce((sum, row) => sum + Math.max(Number(row.amount), 0), 0);
  const moneyOut = ledger.reduce((sum, row) => sum + Math.min(Number(row.amount), 0), 0);
  const last = ledger[0] ?? null;
  const drift = ledger.length > 0 && Math.round(ledgerTotal * 100) !== Math.round(balance * 100);

  const lines = [
    walletTitle(resolved.franchise.name, wallet, "team wallet"),
    `Balance: ${money(ctx.leagueSlug, balance)} | Season opening grant: ${money(ctx.leagueSlug, opening)}`,
    `Money in: ${money(ctx.leagueSlug, moneyIn)} · out: ${money(ctx.leagueSlug, Math.abs(moneyOut))} (${ledger.length} movement${ledger.length === 1 ? "" : "s"})`,
    last
      ? `Last movement: ${dayOf(last.created_at)} — ${humanType(last.transaction_type)} ${signed(ctx.leagueSlug, Number(last.amount))}`
      : null,
    drift
      ? `⚠ The stored balance doesn't add up to this wallet's own movements (${money(ctx.leagueSlug, ledgerTotal)}), so one of the two is wrong — flag it to an admin.`
      : null,
    "Salaries are charged to the cap, not the wallet — use `/cap view` for cap room, `/wallet ledger` for the movements.",
  ].filter(Boolean);

  return { content: lines.join("\n"), ephemeral: true };
});

registerCommand("wallet_ledger", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const query = ctx.options.franchise as string | undefined;

  const resolved = query
    ? await resolveFranchiseForLeague(leagueId, query)
    : await resolveOwnFranchise(supabase, leagueId, ctx.discordUserId);

  if ("error" in resolved) {
    return { content: resolved.error, ephemeral: true };
  }

  const loaded = await loadWallet(
    supabase,
    leagueId,
    resolved.franchise.id,
    typeof ctx.options.season === "string" ? ctx.options.season : undefined
  );
  if ("error" in loaded) {
    return { content: loaded.error, ephemeral: true };
  }

  const { wallet, ledger } = loaded;
  if (ledger.length === 0) {
    return {
      content: `${walletTitle(resolved.franchise.name, wallet, "team wallet")}\nNo movements logged — the wallet is at its season opening grant of ${money(ctx.leagueSlug, Number(wallet.balance))}.`,
      ephemeral: true,
    };
  }

  // Discord rejects anything over 2000 characters, so the caller can ask for
  // fewer lines and the default is conservative.
  const requested = Number(ctx.options.limit ?? 10);
  const limit = Number.isFinite(requested) ? Math.min(Math.max(Math.trunc(requested), 1), 25) : 10;
  const shown = ledger.slice(0, limit);

  const lines = [
    walletTitle(resolved.franchise.name, wallet, "wallet movements"),
    ...shown.map((row) => {
      const after =
        row.balance_after === null ? "" : ` → ${money(ctx.leagueSlug, Number(row.balance_after))}`;
      return `• ${dayOf(row.created_at)} — ${humanType(row.transaction_type)} ${signed(ctx.leagueSlug, Number(row.amount))}${after}`;
    }),
    `Showing ${shown.length} of ${ledger.length} movement${ledger.length === 1 ? "" : "s"} · balance ${money(ctx.leagueSlug, Number(wallet.balance))}`,
  ];

  return { content: lines.join("\n"), ephemeral: true };
});
