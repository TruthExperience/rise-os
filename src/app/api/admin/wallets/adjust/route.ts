// src/app/api/admin/wallets/adjust/route.ts
//
// The dashboard's write path for a single franchise wallet, behind the same
// cap-admin gate as wallets/initialize:
//
//   kind: "cap"      sets the franchise's cap for that season (the wallet's
//                    starting_wallet). A cap is a rule, not money, so no
//                    ledger row is written and the balance is left alone.
//   kind: "balance"  sets the cash the team actually has, and logs the
//                    difference as a manual_adjustment so the wallet still
//                    adds up to its own history. A wallet edit without that
//                    row would show up as drift on /cap view and
//                    /wallet view for ever.
//
// Both are keyed by wallet id: a franchise holds one wallet per division and
// season, and season 1's cap must never be overwritten while editing season 2.

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getAuthedDriver } from "@/lib/getSupabaseUserId";
import { isAuthorizedForCapAdmin } from "@/lib/pitboss/isAuthorizedForCapAdmin";

type Kind = "cap" | "balance";

function money(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver();
  if (!driver) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { leagueId, walletId, kind, amount, reason } = (body ?? {}) as {
    leagueId?: string;
    walletId?: string;
    kind?: Kind;
    amount?: number | string;
    reason?: string;
  };

  if (!leagueId || !walletId || (kind !== "cap" && kind !== "balance")) {
    return NextResponse.json(
      { error: "leagueId, walletId and kind (\"cap\" or \"balance\") are required" },
      { status: 400 }
    );
  }

  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) {
    return NextResponse.json({ error: "amount must be a number of 0 or more" }, { status: 400 });
  }
  const rounded = Math.round(value * 100) / 100;

  const authorized = await isAuthorizedForCapAdmin(driver.id, leagueId);
  if (!authorized) {
    return NextResponse.json(
      { error: "Not authorized for cap administration in this league" },
      { status: 403 }
    );
  }

  const admin = createAdminClient();

  const { data: wallet, error: walletErr } = await admin
    .schema("pitboss")
    .from("franchise_wallets")
    .select("id, franchise_id, league_id, season, division, balance, starting_wallet")
    .eq("id", walletId)
    .eq("league_id", leagueId)
    .maybeSingle();

  if (walletErr) {
    console.error("wallets/adjust: wallet lookup failed", walletErr);
    return NextResponse.json({ error: "Internal error reading the wallet" }, { status: 500 });
  }
  if (!wallet) {
    return NextResponse.json({ error: "Wallet not found in this league" }, { status: 404 });
  }

  // ---- cap: the franchise's cap for that season -----------------------------
  if (kind === "cap") {
    const previous = Number(wallet.starting_wallet);
    if (previous === rounded) {
      return NextResponse.json({ kind, previous, value: rounded, updated: 0 });
    }

    const { error } = await admin
      .schema("pitboss")
      .from("franchise_wallets")
      .update({ starting_wallet: rounded })
      .eq("id", wallet.id);

    if (error) {
      console.error("wallets/adjust: cap update failed", error);
      return NextResponse.json({ error: `Couldn't update the cap: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ kind, previous, value: rounded, updated: 1 });
  }

  // ---- balance: the cash the team has --------------------------------------
  const note = typeof reason === "string" ? reason.trim() : "";
  if (!note) {
    return NextResponse.json(
      { error: "A reason is required to change a wallet balance." },
      { status: 400 }
    );
  }

  const previous = Number(wallet.balance);
  const delta = Math.round((rounded - previous) * 100) / 100;
  if (delta === 0) {
    return NextResponse.json({ kind, previous, value: rounded, updated: 0 });
  }

  const { error: updateErr } = await admin
    .schema("pitboss")
    .from("franchise_wallets")
    .update({ balance: rounded, updated_at: new Date().toISOString() })
    .eq("id", wallet.id);

  if (updateErr) {
    console.error("wallets/adjust: balance update failed", updateErr);
    return NextResponse.json(
      { error: `Couldn't update the balance: ${updateErr.message}` },
      { status: 500 }
    );
  }

  const { error: txErr } = await admin.schema("pitboss").from("wallet_transactions").insert({
    wallet_id: wallet.id,
    franchise_id: wallet.franchise_id,
    league_id: leagueId,
    season: wallet.season,
    transaction_type: "manual_adjustment",
    amount: delta,
    balance_after: rounded,
    description: `Wallet balance set to ${money(rounded)} by an admin: ${note}`,
    created_by: driver.id,
  });

  if (txErr) {
    // Put the money back rather than leave a balance with no history: an
    // unexplained wallet is exactly what the drift warning exists to catch.
    console.error("wallets/adjust: ledger insert failed, reverting balance", txErr);
    await admin
      .schema("pitboss")
      .from("franchise_wallets")
      .update({ balance: previous, updated_at: new Date().toISOString() })
      .eq("id", wallet.id);
    return NextResponse.json(
      { error: `Couldn't log the adjustment, so nothing was changed: ${txErr.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ kind, previous, value: rounded, delta, updated: 1 });
}
