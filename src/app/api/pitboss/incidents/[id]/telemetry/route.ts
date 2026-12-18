import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/server";
import { getRequestingDriver, hasStewwardAccess } from "@/lib/pitboss/stewardAccess";
import { getTelemetrySession, getTelemetrySessionLeagueId } from "@/lib/telemetry";

interface SessionCandidate {
  sessionUid: string;
  driverId: string | null;
  driverName: string;
  trackName: string | null;
  lapNums: number[];
  createdAt: string;
}

async function loadIncident(supabase: any, id: string) {
  const { data, error } = await supabase
    .schema("pitboss")
    .from("incidents")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as any | null;
}

async function linkedReplay(incident: any) {
  if (!incident?.telemetry_session_uid || !incident?.telemetry_lap_num) return null;
  const lapNum = Number(incident.telemetry_lap_num);
  const sessionUid = String(incident.telemetry_session_uid);
  const markerValue =
    incident.telemetry_incident_distance_m != null
      ? Number(incident.telemetry_incident_distance_m)
      : null;

  try {
    const session = await getTelemetrySession(sessionUid);
    if (!session) {
      return { sessionUid, lapNum, markerDistanceM: markerValue, lap: null, error: "Telemetry session not found." };
    }
    const lap = session.laps.find((l) => l.lapNum === lapNum);
    if (!lap) {
      return { sessionUid, lapNum, markerDistanceM: markerValue, lap: null, error: `Lap ${lapNum} was not found in this telemetry session.` };
    }
    if (!lap.frames || lap.frames.length < 2) {
      return { sessionUid, lapNum, markerDistanceM: markerValue, lap: null, error: "This lap has no telemetry frames for replay." };
    }
    const maxDist = Math.max(0, lap.frames[lap.frames.length - 1].dist || 0);
    const markerDistanceM =
      markerValue != null && Number.isFinite(markerValue)
        ? Math.max(0, Math.min(markerValue, maxDist))
        : maxDist / 2;
    return { sessionUid, lapNum, markerDistanceM, lap, error: null };
  } catch (err) {
    console.error("[incidents/telemetry GET] linked session", err);
    return { sessionUid, lapNum, markerDistanceM: markerValue, lap: null, error: "Could not load the linked telemetry session." };
  }
}

async function listCandidates(
  supabase: any,
  incident: any,
  requesterId: string,
  isSteward: boolean
): Promise<SessionCandidate[]> {
  try {
    const { data, error } = await supabase
      .schema("pitboss")
      .from("setup_telemetry_uploads")
      .select(
        "session_uid, driver_id, lap_num, created_at, frame_count, track_name:raw_payload->track->>name, submission:setup_submissions!setup_telemetry_uploads_submission_id_fkey(league_id)"
      )
      .gt("frame_count", 0)
      .order("created_at", { ascending: false })
      .limit(2000);
    if (error) {
      console.error("[incidents/telemetry GET] candidates", error);
      return [];
    }

    const bySession = new Map<
      string,
      { driverId: string | null; trackName: string | null; lapNums: Set<number>; createdAt: string }
    >();

    for (const row of (data ?? []) as any[]) {
      if (!row.session_uid) continue;
      const own = row.driver_id === requesterId;
      const leagueId = row.submission?.league_id ?? null;
      const allowed = own || (isSteward && leagueId === incident.league_id);
      if (!allowed) continue;

      const lapNum = Number(row.lap_num);
      const existing = bySession.get(row.session_uid);
      if (existing) {
        if (Number.isInteger(lapNum) && lapNum > 0) existing.lapNums.add(lapNum);
        if (!existing.trackName && row.track_name) existing.trackName = row.track_name;
      } else {
        bySession.set(row.session_uid, {
          driverId: row.driver_id ?? null,
          trackName: row.track_name ?? null,
          lapNums: new Set(Number.isInteger(lapNum) && lapNum > 0 ? [lapNum] : []),
          createdAt: row.created_at ?? "",
        });
      }
    }

    const driverIds = [...new Set([...bySession.values()].map((s) => s.driverId).filter(Boolean))] as string[];
    const names = new Map<string, string>();
    if (driverIds.length > 0) {
      const { data: drivers } = await supabase
        .schema("pitboss")
        .from("drivers")
        .select("id, display_name, discord_username")
        .in("id", driverIds);
      for (const d of (drivers ?? []) as any[]) {
        names.set(d.id, d.display_name || d.discord_username || "Driver");
      }
    }

    return [...bySession.entries()]
      .map(([sessionUid, s]) => ({
        sessionUid,
        driverId: s.driverId,
        driverName: (s.driverId && names.get(s.driverId)) || "Driver",
        trackName: s.trackName,
        lapNums: [...s.lapNums].sort((a, b) => a - b),
        createdAt: s.createdAt,
      }))
      .filter((s) => s.lapNums.length > 0)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
  } catch (err) {
    console.error("[incidents/telemetry GET] candidate list failed", err);
    return [];
  }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createAdminClient();
  const requestingDriver = await getRequestingDriver(supabase, session);
  if (!requestingDriver) return NextResponse.json({ error: "Driver profile not found" }, { status: 404 });

  let incident: any;
  try {
    incident = await loadIncident(supabase, params.id);
  } catch (err) {
    console.error("[incidents/telemetry GET] incident", err);
    return NextResponse.json({ error: "Failed to load incident" }, { status: 500 });
  }
  if (!incident) return NextResponse.json({ error: "Incident not found" }, { status: 404 });

  const isSteward = await hasStewwardAccess(supabase, requestingDriver.id, incident.league_id);
  const isAccused = incident.accused_driver_id === requestingDriver.id;
  const isReporter = incident.reported_by === requestingDriver.id;
  const isParty = isAccused || isReporter || incident.resolved_by === requestingDriver.id;
  if (!isSteward && !isParty) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const canManage =
    isSteward || ((isAccused || isReporter) && incident.status !== "resolved" && incident.status !== "appealed");

  const linked = await linkedReplay(incident);
  const availableSessions = canManage
    ? await listCandidates(supabase, incident, requestingDriver.id, isSteward)
    : [];

  return NextResponse.json({ linked, availableSessions, canManage });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createAdminClient();
  const requestingDriver = await getRequestingDriver(supabase, session);
  if (!requestingDriver) return NextResponse.json({ error: "Driver profile not found" }, { status: 404 });

  let incident: any;
  try {
    incident = await loadIncident(supabase, params.id);
  } catch (err) {
    console.error("[incidents/telemetry POST] incident", err);
    return NextResponse.json({ error: "Failed to load incident" }, { status: 500 });
  }
  if (!incident) return NextResponse.json({ error: "Incident not found" }, { status: 404 });

  const isSteward = await hasStewwardAccess(supabase, requestingDriver.id, incident.league_id);
  const isAccused = incident.accused_driver_id === requestingDriver.id;
  const isReporter = incident.reported_by === requestingDriver.id;
  const canManage =
    isSteward || ((isAccused || isReporter) && incident.status !== "resolved" && incident.status !== "appealed");
  if (!canManage) {
    return NextResponse.json({ error: "You cannot change the telemetry link for this incident" }, { status: 403 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const sessionUid =
    typeof body?.session_uid === "string" && body.session_uid.trim()
      ? body.session_uid.trim()
      : incident.telemetry_session_uid;
  const lapNum = Number(body?.lap_num ?? incident.telemetry_lap_num ?? incident.lap);
  if (!sessionUid) return NextResponse.json({ error: "Choose a telemetry session" }, { status: 400 });
  if (!Number.isInteger(lapNum) || lapNum < 1) {
    return NextResponse.json({ error: "Lap number must be a whole number" }, { status: 400 });
  }

  let markerInput: number | null = null;
  if (body?.incident_distance_m !== undefined && body?.incident_distance_m !== null && body?.incident_distance_m !== "") {
    const n = Number(body.incident_distance_m);
    if (!Number.isFinite(n) || n < 0) {
      return NextResponse.json({ error: "Incident point must be a positive number of metres" }, { status: 400 });
    }
    markerInput = n;
  }

  let telemetry;
  try {
    telemetry = await getTelemetrySession(sessionUid);
  } catch (err) {
    console.error("[incidents/telemetry POST] load telemetry", err);
    return NextResponse.json({ error: "Failed to load telemetry session" }, { status: 500 });
  }
  if (!telemetry) return NextResponse.json({ error: "Telemetry session not found" }, { status: 404 });
  if (telemetry.source === "live_udp") {
    return NextResponse.json(
      { error: "Live UDP sessions have no frames. Link an uploaded lap with telemetry frames." },
      { status: 422 }
    );
  }
  if (telemetry.driverId !== requestingDriver.id) {
    if (!isSteward) {
      return NextResponse.json({ error: "You can only link your own telemetry, or a steward can link league telemetry" }, { status: 403 });
    }
    const leagueId = await getTelemetrySessionLeagueId(telemetry);
    if (leagueId !== incident.league_id) {
      return NextResponse.json({ error: "That telemetry session is not part of this incident's league" }, { status: 403 });
    }
  }

  const lap = telemetry.laps.find((l) => l.lapNum === lapNum);
  if (!lap || !lap.frames || lap.frames.length < 2) {
    return NextResponse.json({ error: `Lap ${lapNum} has no telemetry frames. Choose an uploaded lap with frames.` }, { status: 422 });
  }

  const maxDist = Math.max(0, lap.frames[lap.frames.length - 1].dist || 0);
  let markerDistanceM: number;
  if (markerInput != null) {
    markerDistanceM = Math.max(0, Math.min(markerInput, maxDist));
  } else if (
    incident.telemetry_incident_distance_m != null &&
    incident.telemetry_session_uid === sessionUid &&
    Number(incident.telemetry_lap_num) === lapNum &&
    Number.isFinite(Number(incident.telemetry_incident_distance_m))
  ) {
    markerDistanceM = Math.max(0, Math.min(Number(incident.telemetry_incident_distance_m), maxDist));
  } else {
    markerDistanceM = maxDist / 2;
  }

  const { error: updateError } = await supabase
    .schema("pitboss")
    .from("incidents")
    .update({
      telemetry_session_uid: sessionUid,
      telemetry_lap_num: lapNum,
      telemetry_incident_distance_m: markerDistanceM,
    })
    .eq("id", params.id);

  if (updateError) {
    console.error("[incidents/telemetry POST] update", updateError);
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    linked: { sessionUid, lapNum, markerDistanceM },
  });
}
