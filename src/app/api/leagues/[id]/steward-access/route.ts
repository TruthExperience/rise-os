import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getAuthedDriver } from "@/lib/getSupabaseUserId";
import { hasStewwardAccess } from "@/lib/pitboss/stewardAccess";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData?.user;

  if (!authUser) return NextResponse.json({ hasAccess: false });

  const admin = createAdminClient();

  // Primary path: the driver linked to this account by discord_id OR user_id
  // (so email sign-ups with a linked driver row work).
  let driverId: string | null = (await getAuthedDriver())?.id ?? null;

  // Fallback for drivers matched only by email on pitboss.drivers. Only
  // trusted once the account's email is confirmed.
  if (!driverId && authUser.email && authUser.email_confirmed_at) {
    const { data } = await admin
      .schema("pitboss")
      .from("drivers")
      .select("id")
      .eq("email", authUser.email)
      .maybeSingle();
    driverId = data?.id ?? null;
  }

  if (!driverId) return NextResponse.json({ hasAccess: false });

  // Shared rule: owners, co-owners, commissioners, head stewards and active
  // steward licences for this league all get access.
  const hasAccess = await hasStewwardAccess(admin, driverId, params.id);
  return NextResponse.json({ hasAccess });
}
