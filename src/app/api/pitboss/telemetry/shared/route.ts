// Read-only session data for a shared engineer link. No sign-in needed; the
// opaque share token is the only key, and only telemetry for that one linked
// session is returned.

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getTelemetrySession } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.json({ error: "token is required" }, { status: 400 });

  const admin = createAdminClient();
  const { data: link } = await admin
    .schema("pitboss")
    .from("telemetry_share_links")
    .select("session_uid")
    .eq("token", token)
    .maybeSingle();

  if (!link) return NextResponse.json({ error: "link not found" }, { status: 404 });

  try {
    const session = await getTelemetrySession(link.session_uid);
    if (!session) return NextResponse.json({ error: "session not found" }, { status: 404 });
    return NextResponse.json(session);
  } catch (err) {
    console.error("[pitboss/telemetry/shared] fetch failed", err);
    return NextResponse.json({ error: "failed to load telemetry" }, { status: 500 });
  }
}
