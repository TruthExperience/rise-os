// cap.ts
import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import {
  computeCapSpend,
  isCapSpendAdjustment,
  seasonKeyOf,
} from "@/lib/pitboss/cap-spend";
import { formatLeagueMoney } from "@/lib/currency";
import { contractCoversSeason, contractSeasonBase } from "@/lib/pitboss/financial-engine";
import { resolveFranchiseForLeague, resolveOwnFranchise } from "../franchise-resolve";
import { buildCapGuide } from "../cap-guide";
import { resolveGuideFinancialConfig } from "../financial-guide-config";

type WalletSeasonRow = {
  franchise_id: string;
  division: string | null;
  season?: unknown;
};

// A franchise can hold one wallet per division and season. Team caps show the
// newest season only, so each team appears once instead of once per season.
function newestWalletPerFranchise<T extends WalletSeasonRow>(wallets: T[]): T[] {
  const newest = new Map<string, T>();
  for (const wallet of wallets) {
    const key = `${wallet.franchise_id}:${wallet.division ?? ""}`;
    const current = newest.get(key);
    const walletSeason = seasonKeyOf(wallet.season);
    const currentSeason = current ? seasonKeyOf(current.season) : null;
    if (!current || (walletSeason ?? -Infinity) > (currentSeason ?? -Infinity)) {
      newest.set(key, wallet);
    }
  }
  return Array.from(newest.values());
}

type CapSummary = {
  franchiseId: string;
  franchiseName: string;
  /** Season this summary is for; null when the franchise has no wallet at all. */
  season: string | null;
  /** Seasons the franchise does have wallets for, newest first. */
  seasonsAvailable: string[];
  /** The drivers charged to this season, biggest salary first. */
  drivers: { name: string; salary: number; status: string | null }[];
  startingWallet: number | null;
  storedBalance: number | null;
  ledgerBalance: number | null;
  computedSpend: number;
  computedRemaining: number | null;
  driverCount: number;
  seasonsOverSoftCap: number;
  capFreezeActive: boolean;
  balanceDrift: boolean;
};

// Cap usage is computed from each active contract's BASE FOR THIS SEASON
// (pitboss.contract_season_base, mirrored by contractSeasonBase) PLUS any
// non-signing wallet ledger adjustments (race bonuses, DNF/attendance
// penalties, etc. from league_event_economy_rules). Charging the whole
// multi-year contract_value here would count a three-year deal three times.
// Contract signings and the season start grant are already reflected in the
// base/startingWallet, so they're excluded here to avoid double-counting. We
// still don't trust franchise_wallets.balance as the primary source (see
// steward chat note on signing-flow writes being unreliable) — instead we
// recompute independently and use balanceDrift to flag genuine anomalies
// (manual edits, bad writes), which no longer fires on every team that's
// simply played a race.
async function buildCapSummary(
  supabase: ReturnType<typeof createAdminClient>,
  leagueId: string,
  franchiseId: string,
  franchiseName: string,
  /** Season to report on; null means the franchise's newest wallet. */
  requestedSeason: number | null = null
): Promise<CapSummary> {
  // Team caps show only active signings. Expired deals stay out of the driver
  // list and the spend total, even when the caller names an explicit season.
  const { data: contracts } = await supabase
    .schema("pitboss")
    .from("driver_contracts")
    .select("contract_value, base_salary_per_season, season_start, season_end, driver_id, status")
    .eq("league_id", leagueId)
    .eq("franchise_id", franchiseId)
    .eq("status", "active");

  // A franchise holds one wallet per season, and a season rollover adds a
  // second row, so fetch them all and take the newest: maybeSingle() errors out
  // the moment a franchise has wallets for two seasons.
  const { data: walletRows } = await supabase
    .schema("pitboss")
    .from("franchise_wallets")
    .select("id, season, starting_wallet, balance, seasons_over_soft_cap, cap_freeze_active")
    .eq("league_id", leagueId)
    .eq("franchise_id", franchiseId);

  type WalletRow = {
    id: string;
    season: string | null;
    starting_wallet: number | string;
    balance: number | string;
    seasons_over_soft_cap: number | null;
    cap_freeze_active: boolean | null;
  };

  const walletRowsForFranchise = (walletRows as WalletRow[] | null) ?? [];

  const seasonsAvailable = Array.from(
    new Set(
      walletRowsForFranchise
        .map((row) => seasonKeyOf(row.season))
        .filter((season): season is number => season !== null)
    )
  )
    .sort((a, b) => b - a)
    .map(String);

  const wallet =
    requestedSeason !== null
      ? walletRowsForFranchise.find((row) => seasonKeyOf(row.season) === requestedSeason) ?? null
      : walletRowsForFranchise.reduce<WalletRow | null>((latest, row) => {
          if (!latest) return row;
          const candidate = seasonKeyOf(row.season) ?? Number.NEGATIVE_INFINITY;
          const current = seasonKeyOf(latest.season) ?? Number.NEGATIVE_INFINITY;
          return candidate > current ? row : latest;
        }, null);

  // An explicit season reports that season even when the franchise never got a
  // wallet for it, so the payroll still shows against an unknown cap.
  const walletSeason = requestedSeason !== null ? String(requestedSeason) : wallet?.season ?? null;

  // The active deals charged to this season, and who they are for: a cap
  // figure on its own does not say which driver is eating the room.
  const coveringContracts = (contracts ?? []).filter(
    (c) => walletSeason === null || contractCoversSeason(c, walletSeason)
  );

  const nameByDriverId = new Map<string, string>();
  const contractDriverIds = Array.from(
    new Set(coveringContracts.map((c) => c.driver_id).filter((id): id is string => Boolean(id)))
  );
  if (contractDriverIds.length > 0) {
    const { data: driverRows } = await supabase
      .schema("pitboss")
      .from("drivers")
      .select("id, discord_username, display_name")
      .in("id", contractDriverIds);
    for (const row of driverRows ?? []) {
      nameByDriverId.set(row.id, row.display_name || row.discord_username || "Unknown driver");
    }
  }

  const drivers = coveringContracts
    .map((c) => ({
      name: nameByDriverId.get(c.driver_id) ?? "Unknown driver",
      salary: contractSeasonBase(c, walletSeason ?? String(c.season_start ?? "")),
      status: c.status ?? null,
    }))
    .sort((a, b) => b.salary - a.salary);

  // One fetch serves both purposes: the spend adjustments below and the
  // wallet's balance integrity check. Rows are scoped to the wallet's season —
  // a season 1 bonus must not count against season 2's cap once both wallets
  // exist.
  const { data: ledgerRows } = await supabase
    .schema("pitboss")
    .from("wallet_transactions")
    .select("wallet_id, season, transaction_type, related_type, amount")
    .eq("league_id", leagueId)
    .eq("franchise_id", franchiseId);

  // Rows belong to a wallet, not just to a franchise: a franchise can hold
  // several wallets (one per division and season), so match on wallet_id.
  const seasonLedger = wallet
    ? (ledgerRows ?? []).filter((row) => row.wallet_id === wallet.id)
    : // A season with no wallet has no adjustments of its own; counting every
      // season's rows here would credit another season's bonuses against it.
      requestedSeason !== null
      ? []
      : (ledgerRows ?? []);

  // The wallet is for one season; charge every contract its base for that
  // season. Shared with the admin cap-status page (computeCapSpend) so the
  // command and the page can never report different "spent" figures.
  const spend = computeCapSpend({
    contracts: contracts ?? [],
    walletSeason,
    adjustments: seasonLedger.filter(isCapSpendAdjustment),
    ledger: seasonLedger,
    startingWallet: wallet ? Number(wallet.starting_wallet) : null,
    storedBalance: wallet ? Number(wallet.balance) : null,
  });

  const { computedRemaining, balanceDrift } = spend;
  const startingWallet = wallet ? Number(wallet.starting_wallet) : null;
  const storedBalance = wallet ? Number(wallet.balance) : null;

  return {
    franchiseId,
    franchiseName,
    season: walletSeason,
    seasonsAvailable,
    drivers,
    startingWallet,
    storedBalance,
    ledgerBalance: spend.ledgerBalance,
    computedSpend: spend.computedSpend,
    computedRemaining,
    driverCount: coveringContracts.length,
    seasonsOverSoftCap: wallet?.seasons_over_soft_cap ?? 0,
    capFreezeActive: wallet?.cap_freeze_active ?? false,
    balanceDrift,
  };
}

function fmtMoney(n: number | null): string {
  if (n === null) return "—";
  return n.toLocaleString("en-US");
}

function formatCapSummary(s: CapSummary): string {
  const title = s.season
    ? `**${s.franchiseName}** — Salary Cap · season ${s.season}`
    : `**${s.franchiseName}** — Salary Cap`;

  // Asked for a season the franchise has no wallet for: say which seasons it
  // does have rather than pretending it has no wallet at all.
  const noWalletForSeason =
    s.season && s.seasonsAvailable.length > 0
      ? `No wallet for season ${s.season} — this franchise has one for ${s.seasonsAvailable.join(", ")}. Spent (from contracts): ${fmtMoney(s.computedSpend)}`
      : null;

  const lines = [
    title,
    s.startingWallet !== null
      ? `Cap: ${fmtMoney(s.startingWallet)} | Spent: ${fmtMoney(s.computedSpend)} | Remaining: ${fmtMoney(s.computedRemaining)}`
      : noWalletForSeason ??
        `No wallet record found for this franchise — cap unknown. Spent (from contracts): ${fmtMoney(s.computedSpend)}`,
    `Active contracts: ${s.driverCount}`,
    s.capFreezeActive ? "🧊 Cap freeze is currently active for this franchise." : null,
    s.seasonsOverSoftCap > 0 ? `⚠ Over soft cap for ${s.seasonsOverSoftCap} season(s).` : null,
    s.balanceDrift
      ? `⚠ Stored wallet balance (${fmtMoney(s.storedBalance)}) doesn't match the wallet's own transaction history (${fmtMoney(s.ledgerBalance)}) — wallet may be stale.`
      : null,
  ].filter(Boolean);

  // Who the money is going to. Long rosters stay under Discord's message limit
  // by listing nothing else — the totals above are already capped at a few
  // lines — so a full division's worth of drivers still fits.
  const driverBlock =
    s.drivers.length > 0
      ? `\n\nDrivers (${s.drivers.length}):\n${s.drivers
          .map(
            (d) =>
              `• ${d.name} — ${fmtMoney(d.salary)}${
                d.status && d.status !== "active" ? ` (${d.status})` : ""
              }`
          )
          .join("\n")}`
      : "";

  return lines.join("\n") + driverBlock;
}

registerCommand("cap_view", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const query = ctx.options.franchise as string | undefined;

  // Optional season: without it the franchise's newest wallet is reported, which
  // is what teams expect mid-season. Naming one reports that season instead.
  const seasonOption = ctx.options.season;
  const season = seasonOption === undefined ? null : seasonKeyOf(seasonOption);
  if (seasonOption !== undefined && season === null) {
    return { content: "Season must be a number, e.g. 2.", ephemeral: true };
  }

  const resolved = query
    ? await resolveFranchiseForLeague(leagueId, query)
    : await resolveOwnFranchise(supabase, leagueId, ctx.discordUserId);

  if ("error" in resolved) {
    return { content: resolved.error, ephemeral: true };
  }

  const summary = await buildCapSummary(
    supabase,
    leagueId,
    resolved.franchise.id,
    resolved.franchise.name,
    season
  );

  return { content: formatCapSummary(summary), ephemeral: true };
});

// Gated on driver_leagues.is_owner / is_co_owner rather than
// leagues.commissioner_id, to match the "owner/co-owner only" language
// already used in kick/ban/lockdown's command descriptions.
async function requireLeagueOwner(
  leagueId: string,
  discordUserId: string
): Promise<string | null> {
  const supabase = createAdminClient();
  const { data: driver } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", discordUserId)
    .maybeSingle();

  if (!driver) return "Only the league owner or co-owner can do that.";

  const { data: role } = await supabase
    .schema("pitboss")
    .from("driver_leagues")
    .select("is_owner, is_co_owner")
    .eq("driver_id", driver.id)
    .eq("league_id", leagueId)
    .maybeSingle();

  if (!role?.is_owner && !role?.is_co_owner) {
    return "Only the league owner or co-owner can do that.";
  }
  return null;
}

registerCommand("cap_edit", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const denied = await requireLeagueOwner(leagueId, ctx.discordUserId);
  if (denied) return { content: denied, ephemeral: true };

  const query = ctx.options.franchise as string | undefined;
  const amount = ctx.options.amount as number | undefined;

  if (!query) {
    return { content: "Specify a franchise.", ephemeral: true };
  }
  if (amount === undefined || amount < 0) {
    return { content: "Specify a valid cap amount.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const resolved = await resolveFranchiseForLeague(leagueId, query);
  if ("error" in resolved) {
    return { content: resolved.error, ephemeral: true };
  }

  const { data: existingWallet } = await supabase
    .schema("pitboss")
    .from("franchise_wallets")
    .select("id, starting_wallet")
    .eq("league_id", leagueId)
    .eq("franchise_id", resolved.franchise.id)
    .maybeSingle();

  if (!existingWallet) {
    return {
      content: `${resolved.franchise.name} doesn't have a wallet record yet in this league — set one up before editing its cap.`,
      ephemeral: true,
    };
  }

  const previousCap = Number(existingWallet.starting_wallet);

  const { error } = await supabase
    .schema("pitboss")
    .from("franchise_wallets")
    .update({ starting_wallet: amount })
    .eq("id", existingWallet.id);

  if (error) {
    console.error("[cap_edit] update failed:", error);
    return { content: `Couldn't update the cap: ${error.message}`, ephemeral: true };
  }

  return {
    content: `Updated **${resolved.franchise.name}**'s salary cap: ${fmtMoney(previousCap)} → ${fmtMoney(amount)}.`,
    ephemeral: false,
  };
});

registerCommand("cap_league", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();

  const { data: wallets, error } = await supabase
    .schema("pitboss")
    .from("franchise_wallets")
    .select("franchise_id, division, season")
    .eq("league_id", leagueId);

  if (error) {
    console.error("[cap_league] wallet query failed:", error);
    return { content: `Couldn't load the league cap summary: ${error.message}`, ephemeral: true };
  }

  if (!wallets || wallets.length === 0) {
    return { content: "No franchise wallets found for this league.", ephemeral: true };
  }

  const currentWallets = newestWalletPerFranchise(wallets);

  const { data: franchises } = await supabase
    .schema("rise_os")
    .from("franchises")
    .select("id, name")
    .in(
      "id",
      currentWallets.map((w) => w.franchise_id)
    );
  const nameById = new Map((franchises ?? []).map((f) => [f.id, f.name]));

  const summaries = await Promise.all(
    currentWallets.map((w) =>
      buildCapSummary(supabase, leagueId, w.franchise_id, nameById.get(w.franchise_id) ?? w.franchise_id)
    )
  );

  // Group by whatever's in franchise_wallets.division (car-class label
  // like F1_26 in this league, not the D1/D2 competitive division — see
  // the cap.ts file header note).
  const byDivision = new Map<string, typeof summaries>();
  currentWallets.forEach((w, i) => {
    const key = w.division ?? "Unassigned";
    const list = byDivision.get(key) ?? [];
    list.push(summaries[i]);
    byDivision.set(key, list);
  });

  const leagueTotalCap = summaries.reduce((sum, s) => sum + (s.startingWallet ?? 0), 0);
  const leagueTotalSpend = summaries.reduce((sum, s) => sum + s.computedSpend, 0);
  const leagueTotalRemaining = leagueTotalCap - leagueTotalSpend;
  const overCapCount = summaries.filter(
    (s) => s.computedRemaining !== null && s.computedRemaining < 0
  ).length;
  const freezeCount = summaries.filter((s) => s.capFreezeActive).length;
  const driftCount = summaries.filter((s) => s.balanceDrift).length;

  const divisionLines = [...byDivision.entries()].map(([division, divSummaries]) => {
    const divCap = divSummaries.reduce((sum, s) => sum + (s.startingWallet ?? 0), 0);
    const divSpend = divSummaries.reduce((sum, s) => sum + s.computedSpend, 0);
    return `**${division}** — ${divSummaries.length} franchises — ${fmtMoney(divSpend)} / ${fmtMoney(divCap)} spent`;
  });

  const lines = [
    `**League Salary Cap Summary**`,
    `Total: ${fmtMoney(leagueTotalSpend)} / ${fmtMoney(leagueTotalCap)} (${fmtMoney(leagueTotalRemaining)} remaining across ${summaries.length} franchises)`,
    overCapCount > 0 ? `⚠ ${overCapCount} franchise(s) currently over cap.` : null,
    freezeCount > 0 ? `🧊 ${freezeCount} franchise(s) with an active cap freeze.` : null,
    driftCount > 0
      ? `⚠ ${driftCount} franchise(s) where stored wallet balance doesn't match its own transaction history — run \`/cap board\` to see which.`
      : null,
    "",
    ...divisionLines,
  ].filter((l) => l !== null);

  return { content: lines.join("\n"), ephemeral: false };
});

registerCommand("cap_board", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const divisionFilter = ctx.options.division as string | undefined;
  const seasonFilter = ctx.options.season as string | undefined; // "25" | "26"

  // The label in franchise_wallets.division is a per-league car-class string
  // (F1_26 in some leagues, T1 in others), so resolve the label for the
  // requested season from league_financial_config rather than assuming an
  // "F1_<season>" shape. A league configured for a single division accepts
  // that one whatever it is called.
  let seasonDivisions: string[] | null = null;
  let seasonLabel: string | null = null;
  if (seasonFilter) {
    const { data: configs } = await supabase
      .schema("pitboss")
      .from("league_financial_config")
      .select("division")
      .eq("league_id", leagueId);

    const configured = (configs ?? [])
      .map((c) => c.division as string | null)
      .filter((d): d is string => !!d);
    const bySeason = configured.filter((d) => d.endsWith(`_${seasonFilter}`));
    const resolved = bySeason.length > 0 ? bySeason : configured.length === 1 ? configured : [];

    if (resolved.length === 0) {
      return { content: `No franchises found for season "${seasonFilter}" in this league.`, ephemeral: true };
    }
    seasonDivisions = resolved;
    seasonLabel = resolved.join(", ");
  }

  let walletQuery = supabase
    .schema("pitboss")
    .from("franchise_wallets")
    .select("franchise_id, division, season")
    .eq("league_id", leagueId);

  if (seasonDivisions) {
    walletQuery = walletQuery.in("division", seasonDivisions);
  } else if (divisionFilter) {
    walletQuery = walletQuery.ilike("division", `%${divisionFilter}%`);
  }

  const { data: wallets, error } = await walletQuery;

  if (error) {
    console.error("[cap_board] wallet query failed:", error);
    return { content: `Couldn't load cap board: ${error.message}`, ephemeral: true };
  }

  if (!wallets || wallets.length === 0) {
    return {
      content: seasonFilter
        ? `No franchises found for season "${seasonFilter}" in this league.`
        : divisionFilter
        ? `No franchises found for division matching "${divisionFilter}" in this league.`
        : "No franchise wallets found for this league.",
      ephemeral: true,
    };
  }

  const currentWallets = newestWalletPerFranchise(wallets);

  const { data: franchises } = await supabase
    .schema("rise_os")
    .from("franchises")
    .select("id, name")
    .in(
      "id",
      currentWallets.map((w) => w.franchise_id)
    );

  const nameById = new Map((franchises ?? []).map((f) => [f.id, f.name]));

  const summaries = await Promise.all(
    currentWallets.map((w) =>
      buildCapSummary(supabase, leagueId, w.franchise_id, nameById.get(w.franchise_id) ?? w.franchise_id)
    )
  );

  // Teams closest to (or over) their cap first — most actionable view for
  // a steward or commissioner checking compliance.
  summaries.sort((a, b) => (a.computedRemaining ?? Infinity) - (b.computedRemaining ?? Infinity));

  const lines = summaries.map((s) => {
    const flag = s.balanceDrift ? " ⚠" : "";
    const freeze = s.capFreezeActive ? " 🧊" : "";
    return `**${s.franchiseName}** — ${fmtMoney(s.computedSpend)} / ${fmtMoney(s.startingWallet)} (${fmtMoney(s.computedRemaining)} left, ${s.driverCount} contracts)${freeze}${flag}`;
  });

  const header = seasonLabel
    ? `**Salary Cap Board — ${seasonLabel}**`
    : divisionFilter
    ? `**Salary Cap Board — ${divisionFilter}**`
    : `**Salary Cap Board**`;

  return { content: [header, ...lines].join("\n"), ephemeral: false };
});

// The pinnable explainer: what the cap is, how spend is recomputed, and what
// the soft cap / hard apron do, using this division's own figures. Posted in
// the channel (not ephemeral) so an admin can pin it, like /ddv guide.
registerCommand("cap_guide", async (ctx) => {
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
  const content = buildCapGuide({
    money: (n) => formatLeagueMoney(n, leagueSlug, { withLabel: false }),
    division: String(config.division ?? "—"),
    cap: Number(config.starting_wallet ?? 0),
    softCap: Number(config.soft_cap ?? 0),
    apron: Number(config.hard_apron ?? 0),
    floorPct: Number(config.contract_floor_pct ?? 1),
    ceilingPct: Number(config.contract_ceiling_pct ?? 1.1),
    bonusCapPct: Number(config.performance_bonus_cap_pct ?? 0.25),
  });

  return { content, ephemeral: false };
});
