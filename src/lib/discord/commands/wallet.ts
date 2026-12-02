// wallet.ts
import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { formatLeagueMoney } from "@/lib/currency";
import { buildWalletGuide } from "../wallet-guide";
import { resolveGuideFinancialConfig } from "../financial-guide-config";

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
