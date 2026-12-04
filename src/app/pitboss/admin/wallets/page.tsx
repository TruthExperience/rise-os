// src/app/pitboss/admin/wallets/page.tsx — Franchise Wallets (admin)
//
// The money side of the cap dashboard, kept separate on purpose: a wallet is
// the team's cash and only moves for the opening grant, bonuses, parts charges,
// fines and admin corrections, while cap room is recomputed from contracts.
// From here an admin can read every wallet for a season, correct a franchise's
// cap or balance, and open the wallets for a new season.
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import { leagueCurrencySymbol } from "@/lib/currency";
import { SIM_RACING_SPORT_VALUES } from "@/lib/games/titles";
import LeagueSelect from "../cap-status/LeagueSelect";
import { AmountEditor, OpenSeasonForm } from "../WalletAdminControls";

// Live data on every request; must not be prerendered at build time.
export const dynamic = "force-dynamic";

const DEFAULT_LEAGUE_ID = "3a005e8d-c35f-4a57-aa27-c59c0c3812e2"; // TRL
const FALLBACK_SEASON = "1";
const FALLBACK_CURRENCY_CODE = "TRL";

type League = { id: string; name: string; slug: string; currency_code: string };

type Franchise = {
  id: string;
  name: string;
  abbreviation: string | null;
  division: string | null;
  logo_url: string | null;
};

type Wallet = {
  id: string;
  franchise_id: string;
  division: string | null;
  season: string | number | null;
  balance: number | string;
  starting_wallet: number | string;
};

type CapConfig = { division: string; soft_cap: number; hard_apron: number };

type LedgerRow = { wallet_id: string | null; amount: number | string | null };

function seasonKey(value: string | number | null): string | null {
  if (value === null || value === undefined) return null;
  const key = String(value).trim();
  return key === "" ? null : key;
}

function availableSeasons(wallets: Wallet[]): string[] {
  const seen = new Set<string>();
  for (const w of wallets) {
    const key = seasonKey(w.season);
    if (key) seen.add(key);
  }
  return [...seen].sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    const aNum = Number.isFinite(na);
    const bNum = Number.isFinite(nb);
    if (aNum && bNum) return nb - na;
    if (aNum) return -1;
    if (bNum) return 1;
    return b.localeCompare(a);
  });
}

function divisionSortKey(division: string) {
  const match = division.match(/_(\d{2})$/);
  return match ? -Number(match[1]) : -9999;
}

function formatMoney(n: number, currencyCode: string, leagueSlug?: string) {
  const prefix = leagueCurrencySymbol(leagueSlug, `$${currencyCode}`);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
    .format(n)
    .replace("$", `${prefix} `);
}

async function getLeagues(): Promise<League[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("rise_os")
    .from("leagues")
    .select("id, name, slug, currency_code")
    .in("sport", SIM_RACING_SPORT_VALUES)
    .in("pitboss_status", ["active", "trial"])
    .eq("is_public", true)
    .order("name");

  if (error) throw error;
  return (data ?? []) as League[];
}

async function getData(leagueId: string) {
  const supabase = createAdminClient();

  const { data: franchises, error: franchiseErr } = await supabase
    .schema("rise_os")
    .from("franchises")
    .select("id, name, abbreviation, division, logo_url")
    .eq("league_id", leagueId)
    .order("name");

  if (franchiseErr) throw franchiseErr;

  const { data: wallets, error: walletErr } = await supabase
    .schema("pitboss")
    .from("franchise_wallets")
    .select("id, franchise_id, division, season, balance, starting_wallet")
    .eq("league_id", leagueId);

  if (walletErr) throw walletErr;

  const { data: caps, error: capErr } = await supabase
    .schema("pitboss")
    .from("league_financial_config")
    .select("division, soft_cap, hard_apron")
    .eq("league_id", leagueId);

  if (capErr) throw capErr;

  const { data: ledger, error: ledgerErr } = await supabase
    .schema("pitboss")
    .from("wallet_transactions")
    .select("wallet_id, amount")
    .eq("league_id", leagueId);

  if (ledgerErr) throw ledgerErr;

  return {
    franchises: (franchises ?? []) as Franchise[],
    wallets: (wallets ?? []) as Wallet[],
    caps: (caps ?? []) as CapConfig[],
    ledger: (ledger ?? []) as LedgerRow[],
  };
}

export default async function WalletDashboardPage({
  searchParams,
}: {
  searchParams: { league?: string; season?: string };
}) {
  const leagues = await getLeagues();

  const selected =
    leagues.find((l) => l.slug === searchParams.league) ??
    leagues.find((l) => l.id === DEFAULT_LEAGUE_ID) ??
    leagues[0];

  if (!selected) {
    return (
      <main className="min-h-screen bg-[#0C0D0F] p-10 text-[#EDEDEE]">
        No sim racing leagues found.
      </main>
    );
  }

  const currencyCode = selected.currency_code || FALLBACK_CURRENCY_CODE;
  const { franchises, wallets, caps, ledger } = await getData(selected.id);

  const seasons = availableSeasons(wallets);
  const requestedSeason = searchParams.season?.trim();
  const season =
    requestedSeason && seasons.includes(requestedSeason)
      ? requestedSeason
      : seasons[0] ?? FALLBACK_SEASON;

  const seasonWallets = wallets.filter((w) => seasonKey(w.season) === season);
  const walletByFranchise = new Map(seasonWallets.map((w) => [w.franchise_id, w]));
  const capByDivision = new Map(caps.map((c) => [c.division, c]));

  // Movement count and the wallet's own total, so drift is visible here too:
  // a balance that no longer equals its history means a write went missing.
  const ledgerByWallet = new Map<string, { count: number; total: number }>();
  for (const row of ledger) {
    if (!row.wallet_id) continue;
    const current = ledgerByWallet.get(row.wallet_id) ?? { count: 0, total: 0 };
    current.count += 1;
    current.total += Number(row.amount ?? 0);
    ledgerByWallet.set(row.wallet_id, current);
  }

  const divisionOf = (f: Franchise): string =>
    f.division ?? walletByFranchise.get(f.id)?.division ?? "Unassigned";

  const divisionOrder = Array.from(new Set(franchises.map(divisionOf))).sort(
    (a, b) => divisionSortKey(a) - divisionSortKey(b) || a.localeCompare(b)
  );

  // Every division this league plausibly runs, for the new-season form.
  const divisions = Array.from(
    new Set(
      [
        ...caps.map((c) => c.division),
        ...wallets.map((w) => w.division ?? ""),
        ...franchises.map((f) => f.division ?? ""),
      ].filter((d) => d.trim().length > 0)
    )
  ).sort((a, b) => divisionSortKey(a) - divisionSortKey(b) || a.localeCompare(b));

  const newestSeasonNumber = seasons
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => b - a)[0];

  const nextSeason =
    newestSeasonNumber !== undefined ? String(newestSeasonNumber + 1) : FALLBACK_SEASON;

  return (
    <main className="min-h-screen bg-[#0C0D0F] text-[#EDEDEE]">
      <header className="border-b border-[#232428] px-6 py-8 sm:px-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <p className="text-sm tracking-wide text-[#8A8D93]">
            {selected.name} &middot; season {season}
          </p>
          <LeagueSelect leagues={leagues} selectedSlug={selected.slug} basePath="/pitboss/admin/wallets" />
        </div>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Franchise Wallets</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#8A8D93]">
          Each franchise holds one wallet per division and season. It opens with the season grant and
          only moves for bonuses, parts charges, fines and admin corrections — base salaries are charged
          against the cap, so use the{" "}
          <Link
            href={`/pitboss/admin/cap-status?league=${selected.slug}`}
            className="underline decoration-dotted hover:text-[#EDEDEE]"
          >
            cap dashboard
          </Link>{" "}
          for cap room.
        </p>

        {seasons.length > 0 && (
          <nav className="mt-4 flex flex-wrap items-center gap-2" aria-label="Season">
            <span className="text-xs uppercase tracking-wide text-[#8A8D93]">Season</span>
            {seasons.map((s) => {
              const active = s === season;
              return (
                <Link
                  key={s}
                  href={`/pitboss/admin/wallets?league=${selected.slug}&season=${s}`}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "rounded-sm bg-[#1F2E22] px-3 py-1 text-sm text-[#7CC28A]"
                      : "rounded-sm border border-[#232428] bg-[#131417] px-3 py-1 text-sm text-[#8A8D93] hover:text-[#EDEDEE]"
                  }
                >
                  {s}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10 sm:px-10">
        <section className="mb-10 rounded-md border border-[#232428] bg-[#131417] p-5">
          <h2 className="text-sm font-medium">Open a new season&rsquo;s wallets</h2>
          <p className="mt-1 mb-4 max-w-2xl text-[11px] text-[#8A8D93]">
            Creates a wallet for every franchise in the division at that division&rsquo;s{" "}
            <code className="text-[#EDEDEE]">starting_wallet</code>, and logs the opening grant to each
            wallet&rsquo;s history. Re-running it for a season that already has wallets changes no money.
          </p>
          <OpenSeasonForm
            leagueId={selected.id}
            franchises={franchises.map((f) => ({ id: f.id, name: f.name, division: f.division }))}
            divisions={divisions}
            defaultSeason={nextSeason}
          />
        </section>

        {divisionOrder.map((division) => {
          const cap = capByDivision.get(division);
          const teams = franchises.filter((f) => divisionOf(f) === division);

          return (
            <section key={division} className="mb-14 last:mb-0">
              <div className="mb-5 flex items-baseline justify-between border-b border-[#232428] pb-3">
                <h2 className="text-lg font-medium">{division}</h2>
                {cap ? (
                  <p className="text-sm text-[#8A8D93]">
                    Soft cap {formatMoney(cap.soft_cap, currencyCode, selected.slug)} &middot; Hard apron{" "}
                    {formatMoney(cap.hard_apron, currencyCode, selected.slug)}
                  </p>
                ) : (
                  <p className="text-sm text-[#8A8D93]">Uncapped</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {teams.map((team) => {
                  const wallet = walletByFranchise.get(team.id);
                  const stats = wallet ? ledgerByWallet.get(wallet.id) : undefined;
                  const balance = wallet ? Number(wallet.balance) : 0;
                  const opening = wallet ? Number(wallet.starting_wallet) : 0;
                  const drift =
                    wallet !== undefined &&
                    stats !== undefined &&
                    stats.count > 0 &&
                    Math.round(stats.total * 100) !== Math.round(balance * 100);

                  return (
                    <article
                      key={team.id}
                      className="rounded-md border border-[#232428] bg-[#131417] p-5"
                    >
                      <div className="flex items-center gap-3">
                        {team.logo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={team.logo_url} alt="" className="h-8 w-8 object-contain" />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#232428] text-xs font-medium text-[#8A8D93]">
                            {team.abbreviation ?? "—"}
                          </div>
                        )}
                        <h3 className="text-sm font-medium leading-tight">{team.name}</h3>
                      </div>

                      {wallet ? (
                        <div className="mt-4 space-y-1 text-sm">
                          <div className="flex items-baseline justify-between">
                            <span className="text-[#8A8D93]">Balance</span>
                            <span className="tabular-nums font-medium">
                              {formatMoney(balance, currencyCode, selected.slug)}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between text-[11px] text-[#8A8D93]">
                            <span>Season opening grant</span>
                            <span className="tabular-nums">
                              {formatMoney(opening, currencyCode, selected.slug)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#8A8D93]">
                            {stats?.count ?? 0} movement{(stats?.count ?? 0) === 1 ? "" : "s"} on record
                          </p>
                          {drift && (
                            <p className="text-[11px] text-[#E8A25C]">
                              ⚠ Balance doesn&rsquo;t match this wallet&rsquo;s own movements (
                              {formatMoney(stats?.total ?? 0, currencyCode, selected.slug)}) — correct it
                              below.
                            </p>
                          )}
                          <div className="mt-3 border-t border-[#232428] pt-2">
                            <AmountEditor
                              leagueId={selected.id}
                              walletId={wallet.id}
                              kind="cap"
                              current={opening}
                              currency={leagueCurrencySymbol(selected.slug, `$${currencyCode}`)}
                              label="cap"
                            />
                            <AmountEditor
                              leagueId={selected.id}
                              walletId={wallet.id}
                              kind="balance"
                              current={balance}
                              currency={leagueCurrencySymbol(selected.slug, `$${currencyCode}`)}
                              label="balance"
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="mt-4 text-sm text-[#8A8D93]">
                          No wallet for season {season} — open one above.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
