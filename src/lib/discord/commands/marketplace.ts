// marketplace.ts
//
// /marketplace browse | purchases | sales — the Setup Marketplace from
// Discord. The marketplace is global (not tied to one league), so all three
// subcommands are registered with { leagueOptional: true }. Buyers still pay
// and sellers still manage listings on the website; these commands only read
// the same pitboss.marketplace_* tables.

import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { formatMarketplacePrice, getAppUrl } from "@/lib/pitboss/marketplace";

const LIST_LIMIT = 10;

type ListingRow = {
  id: string;
  title: string;
  price_cents: number;
  currency: string;
  track_id: string | null;
  car_class_id: string | null;
  seller_driver_id: string;
};

type PurchaseRow = {
  id: string;
  listing_id: string;
  buyer_driver_id: string;
  seller_driver_id: string;
  amount_cents: number;
  platform_fee_cents: number;
  currency: string;
  status: string;
  created_at: string;
};

function dayOf(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function driverName(row: { display_name?: string | null; discord_username?: string | null } | null | undefined): string {
  return (row?.display_name || row?.discord_username || "Driver").trim();
}

// Finds the pitboss.drivers row for the Discord user running the command.
async function driverIdForDiscord(
  supabase: ReturnType<typeof createAdminClient>,
  discordUserId: string
): Promise<string | null> {
  const { data, error } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", discordUserId)
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("[marketplace] driver lookup failed:", error);
    return null;
  }
  return (data as { id: string } | null)?.id ?? null;
}

const NOT_LINKED =
  "Your Discord account is not linked to a PitBoss driver yet. Sign in to Rise OS once, then try again.";

registerCommand(
  "marketplace_browse",
  async () => {
    const supabase = createAdminClient();
    const appUrl = getAppUrl();

    const { data: sellerRows, error: sellerError } = await supabase
      .schema("pitboss")
      .from("marketplace_sellers")
      .select("driver_id")
      .eq("charges_enabled", true);
    if (sellerError) {
      console.error("[marketplace] seller lookup failed:", sellerError);
      return { content: "Couldn't load the marketplace right now. Try again shortly.", ephemeral: true };
    }
    const payoutReady = new Set(
      ((sellerRows ?? []) as { driver_id: string }[]).map((row) => row.driver_id)
    );
    if (payoutReady.size === 0) {
      return {
        content: `No setups are for sale yet. Sellers need to finish payout setup on ${appUrl}/pitboss/marketplace first.`,
        ephemeral: true,
      };
    }

    const { data: listingData, error: listingError } = await supabase
      .schema("pitboss")
      .from("marketplace_listings")
      .select("id, title, price_cents, currency, track_id, car_class_id, seller_driver_id")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(200);
    if (listingError) {
      console.error("[marketplace] listing lookup failed:", listingError);
      return { content: "Couldn't load the marketplace right now. Try again shortly.", ephemeral: true };
    }
    const listings = ((listingData ?? []) as ListingRow[])
      .filter((row) => payoutReady.has(row.seller_driver_id))
      .slice(0, LIST_LIMIT);
    if (listings.length === 0) {
      return {
        content: "No setups are for sale yet. Open the marketplace on Rise OS to list one.",
        ephemeral: true,
      };
    }

    const trackIds = Array.from(new Set(listings.map((l) => l.track_id).filter(Boolean))) as string[];
    const classIds = Array.from(new Set(listings.map((l) => l.car_class_id).filter(Boolean))) as string[];
    const sellerIds = Array.from(new Set(listings.map((l) => l.seller_driver_id)));

    const [tracksRes, classesRes, sellersRes] = await Promise.all([
      trackIds.length
        ? supabase.schema("pitboss").from("tracks").select("id, name").in("id", trackIds)
        : Promise.resolve({ data: [] as any[], error: null }),
      classIds.length
        ? supabase.schema("pitboss").from("car_classes").select("id, display_name").in("id", classIds)
        : Promise.resolve({ data: [] as any[], error: null }),
      sellerIds.length
        ? supabase
            .schema("pitboss")
            .from("drivers")
            .select("id, display_name, discord_username")
            .in("id", sellerIds)
        : Promise.resolve({ data: [] as any[], error: null }),
    ]);

    const trackNames = new Map<string, string>(
      ((tracksRes.data ?? []) as any[]).map((t) => [t.id, t.name as string])
    );
    const classNames = new Map<string, string>(
      ((classesRes.data ?? []) as any[]).map((c) => [c.id, c.display_name as string])
    );
    const sellerNames = new Map<string, string>(
      ((sellersRes.data ?? []) as any[]).map((d) => [d.id, driverName(d)])
    );

    const lines = [
      "**Rise OS Setup Marketplace** — newest setups for sale",
      ...listings.map((l) => {
        const parts = [
          formatMarketplacePrice(l.price_cents, l.currency),
          l.track_id ? trackNames.get(l.track_id) ?? null : null,
          l.car_class_id ? classNames.get(l.car_class_id) ?? null : null,
        ].filter(Boolean);
        const seller = sellerNames.get(l.seller_driver_id) ?? "Driver";
        return `• **${l.title}** — ${parts.join(" · ")} — by ${seller}\n${appUrl}/pitboss/marketplace/${l.id}`;
      }),
      `Browse, filter and buy on Rise OS: ${appUrl}/pitboss/marketplace`,
    ];

    return { content: lines.join("\n"), ephemeral: true };
  },
  { leagueOptional: true }
);

registerCommand(
  "marketplace_purchases",
  async (ctx) => {
    const supabase = createAdminClient();
    const driverId = await driverIdForDiscord(supabase, ctx.discordUserId);
    if (!driverId) return { content: NOT_LINKED, ephemeral: true };

    const { data: purchaseData, error } = await supabase
      .schema("pitboss")
      .from("marketplace_purchases")
      .select("id, listing_id, buyer_driver_id, seller_driver_id, amount_cents, platform_fee_cents, currency, status, created_at")
      .eq("buyer_driver_id", driverId)
      .order("created_at", { ascending: false })
      .limit(LIST_LIMIT);
    if (error) {
      console.error("[marketplace] purchases lookup failed:", error);
      return { content: "Couldn't load your purchases right now. Try again shortly.", ephemeral: true };
    }
    const purchases = (purchaseData ?? []) as PurchaseRow[];
    if (purchases.length === 0) {
      return {
        content: "You have no marketplace purchases yet. Use `/marketplace browse` to see setups for sale.",
        ephemeral: true,
      };
    }

    const listingIds = Array.from(new Set(purchases.map((p) => p.listing_id)));
    const { data: listingData } = await supabase
      .schema("pitboss")
      .from("marketplace_listings")
      .select("id, title")
      .in("id", listingIds);
    const titles = new Map<string, string>(
      ((listingData ?? []) as any[]).map((l) => [l.id, l.title as string])
    );

    const lines = [
      "**Your marketplace purchases**",
      ...purchases.map((p) => {
        const title = titles.get(p.listing_id) ?? "Setup";
        return `• **${title}** — ${formatMarketplacePrice(p.amount_cents, p.currency)} — _${p.status}_ — ${dayOf(p.created_at)}`;
      }),
      `Open your purchases: ${getAppUrl()}/pitboss/marketplace`,
    ];

    return { content: lines.join("\n"), ephemeral: true };
  },
  { leagueOptional: true }
);

registerCommand(
  "marketplace_sales",
  async (ctx) => {
    const supabase = createAdminClient();
    const driverId = await driverIdForDiscord(supabase, ctx.discordUserId);
    if (!driverId) return { content: NOT_LINKED, ephemeral: true };

    const { data: saleData, error } = await supabase
      .schema("pitboss")
      .from("marketplace_purchases")
      .select("id, listing_id, buyer_driver_id, seller_driver_id, amount_cents, platform_fee_cents, currency, status, created_at")
      .eq("seller_driver_id", driverId)
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(LIST_LIMIT);
    if (error) {
      console.error("[marketplace] sales lookup failed:", error);
      return { content: "Couldn't load your sales right now. Try again shortly.", ephemeral: true };
    }
    const sales = (saleData ?? []) as PurchaseRow[];
    if (sales.length === 0) {
      return {
        content: "You have no paid sales yet. List a setup on Rise OS to start selling.",
        ephemeral: true,
      };
    }

    const listingIds = Array.from(new Set(sales.map((s) => s.listing_id)));
    const buyerIds = Array.from(new Set(sales.map((s) => s.buyer_driver_id)));
    const [listingRes, buyerRes] = await Promise.all([
      supabase.schema("pitboss").from("marketplace_listings").select("id, title").in("id", listingIds),
      buyerIds.length
        ? supabase
            .schema("pitboss")
            .from("drivers")
            .select("id, display_name, discord_username")
            .in("id", buyerIds)
        : Promise.resolve({ data: [] as any[], error: null }),
    ]);
    const titles = new Map<string, string>(
      ((listingRes.data ?? []) as any[]).map((l) => [l.id, l.title as string])
    );
    const buyers = new Map<string, string>(
      ((buyerRes.data ?? []) as any[]).map((d) => [d.id, driverName(d)])
    );

    const lines = [
      "**Your marketplace sales**",
      ...sales.map((s) => {
        const title = titles.get(s.listing_id) ?? "Setup";
        const price = formatMarketplacePrice(s.amount_cents, s.currency);
        const fee = formatMarketplacePrice(s.platform_fee_cents, s.currency);
        const net = formatMarketplacePrice(
          Math.max(0, s.amount_cents - s.platform_fee_cents),
          s.currency
        );
        const buyer = buyers.get(s.buyer_driver_id) ?? "Driver";
        return `• **${title}** — ${price} from ${buyer} — Rise OS fee ${fee} — you get ${net} before Stripe's fee — ${dayOf(s.created_at)}`;
      }),
      `Manage listings and payouts: ${getAppUrl()}/pitboss/marketplace`,
    ];

    return { content: lines.join("\n"), ephemeral: true };
  },
  { leagueOptional: true }
);
