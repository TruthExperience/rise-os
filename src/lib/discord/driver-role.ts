import { createAdminClient } from "@/lib/supabase/server";

/**
 * The role every driver in a league holds (W11: "Saturday pitlane drivers").
 *
 * Two callers need the same answer, so it lives here rather than in either of
 * them: /division grants the role whenever it writes a driver into a division
 * (it is what lets a driver see the check-in channel, so it is not the
 * division's own role), and check-in treats it as the division membership of a
 * league that only runs one division.
 *
 * rise_os.leagues.discord_driver_role_id names it. A league that leaves that
 * null but maps exactly one role to `is_driver` in pitboss.league_role_map gets
 * that one; a league mapping several (W11 maps five) and setting none is
 * ambiguous, so null is returned and the caller grants/admits nothing rather
 * than handing out a wrong role.
 */
export async function resolveDriverRole(leagueId: string): Promise<{ roleId: string | null }> {
  const supabase = createAdminClient();
  const { data: league, error } = await supabase
    .schema("rise_os")
    .from("leagues")
    .select("discord_driver_role_id")
    .eq("id", leagueId)
    .maybeSingle();
  if (error) console.error("[driver-role] league driver role lookup failed:", error);

  const configured = (league?.discord_driver_role_id as string | null) ?? null;
  if (configured) return { roleId: configured };

  const { data: mapped, error: mapError } = await supabase
    .schema("pitboss")
    .from("league_role_map")
    .select("discord_role_id")
    .eq("league_id", leagueId)
    .eq("flag", "is_driver");
  if (mapError) console.error("[driver-role] driver role map lookup failed:", mapError);

  const ids = Array.from(
    new Set(((mapped ?? []) as { discord_role_id: string }[]).map((r) => r.discord_role_id))
  );
  return { roleId: ids.length === 1 ? ids[0] : null };
}
