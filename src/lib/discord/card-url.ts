// FILE: src/lib/discord/card-url.ts   (new file)
// Signed URLs for the results/standings card images that the Discord bot
// attaches to its posts (see src/app/api/pitboss/card/route.tsx). The card
// route is public so Discord can fetch it, so each URL carries an HMAC
// signature; without it the route refuses to render. The signature covers the
// league, kind, season and round only, so the `v` cache-buster can change on
// every edit without invalidating it.
import { createHmac, timingSafeEqual } from "crypto";

export type CardKind =
  | "race"
  | "sprint"
  | "quali"
  | "drivers"
  | "teams"
  | "stats"
  | "stats2"
  | "checkin"
  | "trackmap";
export interface CardParams {
  kind: CardKind;
  league_id: string;
  /** Standings/results cards only; a check-in card is division-scoped. */
  season?: string;
  round?: number | string | null;
  /**
   * Division label for kind "checkin" (e.g. F2_24): the team logo strip is
   * per division, not per season. Appended to the signed payload only when
   * set, so every card URL signed before this existed still verifies.
   */
  division?: string | null;
}

function secret(): string {
  return process.env.PITBOSS_INTERNAL_KEY || process.env.CRON_SECRET || "";
}

/**
 * Public origin the card images are served from.
 *
 * On Vercel the deployment knows its own domain, which is the only source that
 * is guaranteed reachable by Discord. A NEXT_PUBLIC_APP_URL left pointing at
 * localhost (or an old host) still produced a correctly signed URL, so every
 * card vanished from its post with nothing in the message to explain it.
 * Outside Vercel (local dev, self-hosting) the configured URL is all there is.
 */
function appBase(): string | null {
  const env = process.env;
  const prodUrl = (env.VERCEL_PROJECT_PRODUCTION_URL || "").trim();
  const deploymentUrl = (env.VERCEL_URL || "").trim();
  const vercelUrl = env.VERCEL_ENV === "production" && prodUrl ? prodUrl : deploymentUrl || prodUrl;
  if (env.VERCEL && vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  const explicit = (env.NEXT_PUBLIC_APP_URL || "").trim();
  if (!explicit) return null;
  const withScheme = /^https?:\/\//.test(explicit) ? explicit : `https://${explicit}`;
  return withScheme.replace(/\/+$/, "");
}

function payload(p: CardParams): string {
  const base = [p.kind, p.league_id, p.season ?? "", p.round ?? ""].join("|");
  // Appended, never inserted: cards without a division keep the exact payload
  // they were signed with.
  return p.division ? `${base}|${p.division}` : base;
}

// Cache-buster for cards whose URL is rebuilt often: constant for a UTC day, so
// repeated renders share one URL and one fetch, and a fixed logo or renamed
// team still reaches the card the next day.
export function dayCacheBuster(): string {
  return new Date().toISOString().slice(0, 10);
}

export function signCard(p: CardParams): string {
  return createHmac("sha256", secret()).update(payload(p)).digest("hex");
}

export function verifyCard(p: CardParams, sig: string | null): boolean {
  if (!sig || !secret()) return false;
  const expected = Buffer.from(signCard(p), "hex");
  let given: Buffer;
  try {
    given = Buffer.from(sig, "hex");
  } catch {
    return false;
  }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// Returns null when the app URL or signing secret isn't configured, so the
// caller can fall back to the plain text table.
//
// `cacheBuster` is what tells Discord's image proxy to refetch. The default
// (a timestamp) suits cards posted once — a corrected card gets a new URL. Cards
// rebuilt on every interaction pass dayCacheBuster() instead, so an idle card
// keeps one URL instead of refetching its image on every button click.
export function buildCardUrl(
  p: CardParams,
  cacheBuster: string | number | null = Date.now()
): string | null {
  const base = appBase();
  if (!base || !secret()) return null;
  const q = new URLSearchParams({
    kind: p.kind,
    league_id: p.league_id,
    season: p.season ?? "",
    ...(p.round != null && p.round !== "" ? { round: String(p.round) } : {}),
    ...(p.division ? { division: p.division } : {}),
    sig: signCard(p),
    ...(cacheBuster != null && cacheBuster !== "" ? { v: String(cacheBuster) } : {}),
  });
  return `${base}/api/pitboss/card?${q.toString()}`;
}
