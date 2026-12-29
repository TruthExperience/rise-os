// Shared division resolution for the cap/wallet explainers.
//
// A league can have one financial config (W11, VRC, WSC) or several (TRL's
// F1/F2 divisions, whose caps differ by an order of magnitude). Quoting the
// wrong division's cap in a pinned guide is worse than refusing, so this
// follows the same rule as /ddv guide: one config is used directly, several
// need the option or the division's own channel, and an unknown name is
// refused with the list of configured divisions.

import { createAdminClient } from "@/lib/supabase/server";

export type GuideFinancialConfig = {
  division: string | null;
  starting_wallet: number | string | null;
  soft_cap: number | string | null;
  hard_apron: number | string | null;
  contract_floor_pct: number | string | null;
  contract_ceiling_pct: number | string | null;
  performance_bonus_cap_pct: number | string | null;
  dnf_parts_pct: number | string | null;
  ddv_starting: number | string | null;
  cap_group: string | null;
};

export type GuideConfigResult =
  | { config: GuideFinancialConfig }
  | { error: string };

/** Every financial config row for a league, ordered by division code. */
export async function listGuideFinancialConfigs(
  supabase: ReturnType<typeof createAdminClient>,
  leagueId: string
): Promise<{ configs: GuideFinancialConfig[] } | { error: string }> {
  const { data, error } = await supabase
    .schema("pitboss")
    .from("league_financial_config")
    .select(
      "division, starting_wallet, soft_cap, hard_apron, contract_floor_pct, contract_ceiling_pct, performance_bonus_cap_pct, dnf_parts_pct, ddv_starting, cap_group"
    )
    .eq("league_id", leagueId)
    .order("division", { ascending: true });

  if (error) {
    console.error("[financial_guide] config lookup failed:", error);
    return { error: `Couldn't load this league's financial config: ${error.message}` };
  }

  const configs = (data ?? []) as GuideFinancialConfig[];
  if (configs.length === 0) {
    return {
      error:
        "This league has no salary-cap config yet, so there's nothing to explain. Add a league_financial_config row for it first.",
    };
  }
  return { configs };
}

export async function resolveGuideFinancialConfig(
  supabase: ReturnType<typeof createAdminClient>,
  leagueId: string,
  channelId: string | undefined,
  divisionOption: string | undefined
): Promise<GuideConfigResult> {
  const listed = await listGuideFinancialConfigs(supabase, leagueId);
  if ("error" in listed) return listed;

  const rows = listed.configs;
  if (rows.length === 1) return { config: rows[0] };

  const divisions = rows
    .map((row) => String(row.division ?? ""))
    .filter((code) => code.length > 0)
    .join(", ");

  let wanted = (divisionOption ?? "").trim();
  if (!wanted && channelId) {
    const { data: channelDivision } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("division_code")
      .eq("league_id", leagueId)
      .eq("discord_checkin_channel_id", channelId)
      .maybeSingle();
    wanted = ((channelDivision?.division_code as string | undefined) ?? "").trim();
  }

  if (!wanted) {
    return {
      error: `This league has ${rows.length} division configs (${divisions}), so the guide has to know which one to explain. Run it with division:<code> or in that division's channel.`,
    };
  }

  const matched = rows.find(
    (row) => String(row.division ?? "").toUpperCase() === wanted.toUpperCase()
  );
  if (!matched) {
    return { error: `No financial config for "${wanted}" in this league. Configured divisions: ${divisions}.` };
  }
  return { config: matched };
}
