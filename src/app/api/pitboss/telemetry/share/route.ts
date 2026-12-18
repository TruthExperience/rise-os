// Engineer share links for a telemetry session.
//
// GET    ?session_uid=... -> { token } for the current link, or null.
// POST   { session_uid }  -> creates (or replaces) a link and returns { token }.
// DELETE ?session_uid=... -> removes the link so the old URL stops working.
//
// Only the lap owner or a steward in the upload's league can manage links —
// the same access rule as GET /api/pitboss/telemetry.

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, getAuthedDriver } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function canManageSession(requesterId: string, sessionUid: string): Promise<"ok" | "not_found" | "forbidden"> {
  const admin = createAdminClient();
  const { data: upload } = await admin
    .schema("pitboss")
    .from("setup_telemetry_uploads")
    .select("driver_id, setup_submissions(league_id)")
    .eq("session_uid", sessionUid)
    .limit(1)
    .maybeSingle();

  let ownerId: string | null = null;
  let leagueId: string | null = null;

  if (upload) {
    ownerId = (upload as any).driver_id ?? null;
    leagueId = (upload as any)?.setup_submissions?.league_id ?? null;
  } else {
    const { data: live } = await admin
      .schema("pitboss")
      .from("telemetry_sessions")
      .select("driver_id, league_id")
      .eq("session_uid", sessionUid)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!live) return "not_found";
    ownerId = live.driver_id ?? null;
    leagueId = live.league_id ?? null;
  }

  if (ownerId === requesterId) return "ok";

  if (leagueId) {
    const { data: membership } = await admin
      .schema("pitboss")
      .from("driver_leagues")
      .select("is_steward, is_head_steward")
      .eq("driver_id", requesterId)
      .eq("league_id", leagueId)
      .maybeSingle();
    if (membership?.is_steward || membership?.is_head_steward) return "ok";
  }
  return "forbidden";
}

function denied(status: "not_found" | "forbidden") {
  return NextResponse.json(
    { error: status === "not_found" ? "session not found" : "forbidden" },
    { status: status === "not_found" ? 404 : 403 }
  );
}

export async function GET(req: NextRequest) {
  const requester = await getAuthedDriver();
  if (!requester) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const sessionUid = req.nextUrl.searchParams.get("session_uid");
  if (!sessionUid) return NextResponse.json({ error: "session_uid is required" }, { status: 400 });

  const access = await canManageSession(requester.id, sessionUid);
  if (access !== "ok") return denied(access);

  const admin = createAdminClient();
  const { data: link } = await admin
    .schema("pitboss")
    .from("telemetry_share_links")
    .select("token")
    .eq("session_uid", sessionUid)
    .maybeSingle();

  return NextResponse.json({ token: link?.token ?? null });
}

export async function POST(req: NextRequest) {
  const requester = await getAuthedDriver();
  if (!requester) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const sessionUid = typeof body?.session_uid === "string" ? body.session_uid : null;
  if (!sessionUid) return NextResponse.json({ error: "session_uid is required" }, { status: 400 });

  const access = await canManageSession(requester.id, sessionUid);
  if (access !== "ok") return denied(access);

  const token = crypto.randomUUID().replace(/-/g, "");
  const admin = createAdminClient();
  const { error } = await admin
    .schema("pitboss")
    .from("telemetry_share_links")
    .upsert(
      { session_uid: sessionUid, token, created_by: requester.id, created_at: new Date().toISOString() },
      { onConflict: "session_uid" }
    );

  if (error) {
    console.error("[pitboss/telemetry/share] create failed", error.message);
    return NextResponse.json({ error: "failed to create share link" }, { status: 500 });
  }
  return NextResponse.json({ token });
}

export async function DELETE(req: NextRequest) {
  const requester = await getAuthedDriver();
  if (!requester) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const sessionUid =
    typeof body?.session_uid === "string"
      ? body.session_uid
      : req.nextUrl.searchParams.get("session_uid");
  if (!sessionUid) return NextResponse.json({ error: "session_uid is required" }, { status: 400 });

  const access = await canManageSession(requester.id, sessionUid);
  if (access !== "ok") return denied(access);

  const admin = createAdminClient();
  const { error } = await admin
    .schema("pitboss")
    .from("telemetry_share_links")
    .delete()
    .eq("session_uid", sessionUid);

  if (error) {
    console.error("[pitboss/telemetry/share] delete failed", error.message);
    return NextResponse.json({ error: "failed to remove share link" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
