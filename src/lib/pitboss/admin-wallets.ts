// src/lib/pitboss/admin-wallets.ts
//
// Shared reading and formatting for the admin money dashboards
// (/pitboss/admin/cap-status and /pitboss/admin/wallets). Both pages show the
// same leagues, the same seasons and the same money, so all of that lives here
// rather than being copied into each page.
import { createAdminClient } from "@/lib/supabase/server";
import { leagueCurrencySymbol } from "@/lib/currency";
import { SIM_RACING_SPORT_VALUES } from "@/lib/games/titles";

export type AdminLeague = {
  id: string;
  name: string;
  slug: string;
  currency_code: string;
};

/** Shown when no ?league= param is present (keeps old links landing on TRL). */
const DEFAULT_LEAGUE_ID = "3a005e8d-c35f-4a57-aa27-c59c0c3812e2";

/** Used when a league has no wallets, so the page still names a season. */
export const FALLBACK_SEASON = "1";

/** Used when a league has no currency_code. */
const FALLBACK_CURRENCY_CODE = "TRL";

export async function getAdminLeagues(): Promise<AdminLeague[]> {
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
  return (data ?? []) as AdminLeague[];
}

/** The league named in ?league=, else the default, else the first one listed. */
export function resolveLeague(leagues: AdminLeague[], slug?: string): AdminLeague | undefined {
  return (
    leagues.find((l) => l.slug === slug) ??
    leagues.find((l) => l.id === DEFAULT_LEAGUE_ID) ??
    leagues[0]
  );
}

// Wallets carry the season as text or number depending on the league; compare
// them as trimmed strings everywhere.
export function seasonKey(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const key = String(value).trim();
  return key === "" ? null : key;
}

/** Every season the league actually has wallets for, newest first. */
export function availableSeasons(wallets: { season: string | number | null }[]): string[] {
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

/** Undated divisions first, then newest season suffix (_26, _25) first. */
export function divisionSortKey(division: string): number {
  const match = division.match(/_(\d{2})$/);
  return match ? -Number(match[1]) : -9999;
}

/** Currency prefix for a league: W11 is £W11, TRL stays $TRL. */
export function moneyPrefix(league: { slug: string; currency_code: string | null }): string {
  return leagueCurrencySymbol(league.slug, `$${league.currency_code || FALLBACK_CURRENCY_CODE}`);
}

export function formatMoney(n: number, league: { slug: string; currency_code: string | null }): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
    .format(n)
    .replace("$", `${moneyPrefix(league)} `);
}
