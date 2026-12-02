import { verifyKey } from "discord-interactions";

/**
 * Verifies an incoming Discord interaction request using the app's
 * public key (Ed25519). Discord signs every request; requests that
 * fail verification must be rejected with 401 or Discord will
 * disable the endpoint.
 *
 * Two Discord applications post here, each signed with its own key:
 *   PITBOSS_DISCORD_PUBLIC_KEY      PitBoss (racing)
 *   RISE_DYNASTY_DISCORD_PUBLIC_KEY Rise Dynasty (team sports)
 *
 * A request is accepted when ANY configured key verifies it. Keys are never
 * reported back — an unknown signature is simply 401.
 */
export async function verifyDiscordRequest(
  rawBody: string,
  signature: string | null,
  timestamp: string | null
): Promise<boolean> {
  if (!signature || !timestamp) return false;

  const publicKeys = [
    process.env.PITBOSS_DISCORD_PUBLIC_KEY,
    process.env.RISE_DYNASTY_DISCORD_PUBLIC_KEY,
  ].filter((key): key is string => typeof key === "string" && key.trim() !== "");

  if (publicKeys.length === 0) {
    throw new Error(
      "PITBOSS_DISCORD_PUBLIC_KEY is not set (RISE_DYNASTY_DISCORD_PUBLIC_KEY is also unset)"
    );
  }

  for (const publicKey of publicKeys) {
    if (verifyKey(rawBody, signature, timestamp, publicKey)) return true;
  }
  return false;
}
