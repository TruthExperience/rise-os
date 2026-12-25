import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Licence,
  LicenceWithRelations,
  IssueLicencePayload,
  UpdateLicencePayload,
  VerifyLicenceResult,
  PublicDriverProfile,
  Driver,
  DriverLeague,
} from "@/types/pitboss";

let supabaseClient: SupabaseClient<any, any, any> | null = null;

function getSupabase() {
  if (!supabaseClient) {
    supabaseClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
  }
  return supabaseClient;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function certLabel(title: string, leagueSlug: string): string {
  const upper = leagueSlug.toUpperCase();
  const map: Record<string, string> = {
    STEWARD:              `CERTIFIED ${upper} STEWARD`,
    DRIVER:               `CERTIFIED ${upper} DRIVER`,
    "TEAM PRINCIPAL":     `CERTIFIED ${upper} TEAM PRINCIPAL`,
    "SPORTING DIRECTOR":  `CERTIFIED ${upper} SPORTING DIRECTOR`,
    "BROADCAST DIRECTOR": `CERTIFIED ${upper} BROADCAST DIRECTOR`,
    COMMISSIONER:         "LEAGUE COMMISSIONER",
    "BSAC OFFICER":       `CERTIFIED ${upper} BSAC OFFICER`,
    "CRRB OFFICER":       `CERTIFIED ${upper} CRRB OFFICER`,
    "SLB OFFICER":        `CERTIFIED ${upper} SLB OFFICER`,
  };
  return map[title.toUpperCase()] ?? `CERTIFIED ${upper} ${title.toUpperCase()}`;
}

export function resolveStatus(
  dbStatus: string,
  expiresAt: string | null
): "active" | "suspended" | "revoked" | "expired" {
  if (dbStatus === "revoked") return "revoked";
  if (dbStatus === "suspended") return "suspended";
  if (expiresAt && new Date(expiresAt) < new Date()) return "expired";
  return "active";
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

// ─── Licence queries ──────────────────────────────────────────────────────────

const LICENCE_SELECT = `
  id,
  licence_number,
  role_code,
  title,
  tier,
  era_endorsements,
  status,
  issued_at,
  expires_at,
  photo_url,
  qr_token,
  created_at,
  updated_at,
  driver_id,
  league_id,
  driver:drivers (
    id,
    discord_username,
    display_name,
    discord_avatar,
    pp_total,
    super_licence_status
  ),
  league:leagues (
    id,
    name,
    slug
  )
`;

/** Fetch a single licence by qr_token UUID or licence_number string */
export async function fetchLicenceByToken(
  token: string
): Promise<LicenceWithRelations | null> {
  const supabase = getSupabase();
  const isUUID = UUID_RE.test(token);
  const col = isUUID ? "qr_token" : "licence_number";

  const { data, error } = await supabase
    .schema("pitboss")
    .from("licences")
    .select(LICENCE_SELECT)
    .eq(col, token)
    .maybeSingle();

  if (error) throw error;
  return data as unknown as LicenceWithRelations | null;
}

/** Fetch a single licence by its UUID primary key */
export async function fetchLicenceById(
  id: string
): Promise<LicenceWithRelations | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("licences")
    .select(LICENCE_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as unknown as LicenceWithRelations | null;
}

/** Fetch all licences for a league (commissioner view) */
export async function fetchLicencesByLeague(
  leagueId: string
): Promise<LicenceWithRelations[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("licences")
    .select(LICENCE_SELECT)
    .eq("league_id", leagueId)
    .order("issued_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as LicenceWithRelations[];
}

/** Fetch all licences for a driver across all leagues */
export async function fetchLicencesByDriver(
  driverId: string
): Promise<LicenceWithRelations[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("licences")
    .select(LICENCE_SELECT)
    .eq("driver_id", driverId)
    .order("issued_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as LicenceWithRelations[];
}

/** Issue a new licence — calls the DB function which handles sequencing */
export async function issueLicence(
  payload: IssueLicencePayload
): Promise<Licence> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .rpc("issue_licence", {
      p_driver_id:  payload.driver_id,
      p_league_id:  payload.league_id,
      p_role_code:  payload.role_code,
      p_title:      payload.title,
      p_tier:       payload.tier ?? null,
      p_photo_url:  payload.photo_url ?? null,
      p_expires_at: payload.expires_at ?? null,
    });

  if (error) throw error;
  return data as Licence;
}

/** Update licence status, tier, era endorsements, photo, or expiry */
export async function updateLicence(
  id: string,
  payload: UpdateLicencePayload
): Promise<Licence> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("licences")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as Licence;
}

/** Revoke a licence — hard status change, logged */
export async function revokeLicence(id: string): Promise<Licence> {
  return updateLicence(id, { status: "revoked" });
}

/** Suspend a licence */
export async function suspendLicence(id: string): Promise<Licence> {
  return updateLicence(id, { status: "suspended" });
}

/** Reinstate a suspended licence */
export async function reinstateLicence(id: string): Promise<Licence> {
  return updateLicence(id, { status: "active" });
}

/** Auto-patch expired licences found during verify */
export async function markExpired(id: string): Promise<void> {
  const supabase = getSupabase();
  await supabase
    .schema("pitboss")
    .from("licences")
    .update({ status: "expired", updated_at: new Date().toISOString() })
    .eq("id", id);
}

// ─── Public driver profile (shown after scanning a licence QR code) ──────────
// Read-only summary across all leagues. Leaves out private data (Discord ID,
// contract salary, signing bonus, special conditions).
export async function fetchPublicDriverProfile(
  driverId: string
): Promise<PublicDriverProfile | null> {
  const supabase = getSupabase();

  const { data: driver, error: driverErr } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select(
      "id, discord_id, discord_username, discord_avatar, display_name, tier, pp_total, super_licence_status, era_endorsements"
    )
    .eq("id", driverId)
    .maybeSingle();

  if (driverErr) throw driverErr;
  if (!driver) return null;

  const [dlRes, licRes, certRes, conRes, penRes, resRes] = await Promise.all([
    supabase
      .schema("pitboss")
      .from("driver_leagues")
      .select("role, certified, certified_at, joined_at, league_id")
      .eq("driver_id", driverId),
    supabase
      .schema("pitboss")
      .from("licences")
      .select(
        "id, licence_number, role_code, title, tier, status, issued_at, expires_at, era_endorsements, league_id"
      )
      .eq("driver_id", driverId)
      .order("issued_at", { ascending: false }),
    supabase
      .schema("pitboss")
      .from("certifications")
      .select(
        "id, role_code, status, score, pass_mark, attempt_number, completed_at, locked_until, league_id"
      )
      .eq("driver_id", driverId)
      .order("completed_at", { ascending: false }),
    supabase
      .schema("pitboss")
      .from("driver_contracts")
      .select(
        "id, contract_class, season_start, season_end, status, league_id, franchise_id"
      )
      .eq("driver_id", driverId)
      .eq("status", "active"),
    supabase
      .schema("pitboss")
      .from("penalty_ledger")
      .select("id, points, reason, issued_at, expires_at, league_id")
      .eq("driver_id", driverId)
      .order("issued_at", { ascending: false }),
    supabase
      .schema("pitboss")
      .from("results")
      .select(
        "finish_position, qualifying_position, dnf, fastest_lap, points_earned, season, round, track, franchise_id, league_id, round_id"
      )
      .eq("driver_id", driverId)
      .order("season", { ascending: false })
      .order("round", { ascending: false }),
  ]);

  const results = [
    ["driver_leagues", dlRes],
    ["licences", licRes],
    ["certifications", certRes],
    ["driver_contracts", conRes],
    ["penalty_ledger", penRes],
    ["results", resRes],
  ] as const;
  for (const [name, res] of results) {
    if (res.error) console.error(`[fetchPublicDriverProfile] ${name}`, res.error);
  }

  const driverLeagues = (dlRes.data ?? []) as any[];
  const licenceRows = (licRes.data ?? []) as any[];
  const certRows = (certRes.data ?? []) as any[];
  const contractRows = (conRes.data ?? []) as any[];
  const penaltyRows = (penRes.data ?? []) as any[];
  const resultRows = (resRes.data ?? []) as any[];

  const leagueIds = new Set<string>();
  for (const rows of [driverLeagues, licenceRows, certRows, contractRows, penaltyRows, resultRows]) {
    for (const r of rows) if (r.league_id) leagueIds.add(r.league_id);
  }
  const leagueIdList = Array.from(leagueIds);

  const { data: leagueRows, error: leagueErr } = leagueIdList.length
    ? await supabase
        .schema("pitboss")
        .from("leagues")
        .select("id, name, slug, sport, logo_url")
        .in("id", leagueIdList)
    : { data: [] as any[], error: null };
  if (leagueErr) console.error("[fetchPublicDriverProfile] leagues", leagueErr);
  const leagueById = new Map<string, any>((leagueRows ?? []).map((l: any) => [l.id, l]));

  const roundIds = Array.from(
    new Set(resultRows.map((r) => r.round_id).filter(Boolean))
  ) as string[];
  let sprintRoundIds = new Set<string>();
  if (roundIds.length > 0) {
    const { data: rounds, error: roundErr } = await supabase
      .schema("rise_os")
      .from("calendar_rounds")
      .select("id, is_sprint")
      .in("id", roundIds);
    if (roundErr) console.error("[fetchPublicDriverProfile] calendar_rounds", roundErr);
    sprintRoundIds = new Set(
      ((rounds ?? []) as any[]).filter((r) => r.is_sprint === true).map((r) => r.id)
    );
  }

  const franchiseIds = Array.from(
    new Set<string>(
      [
        ...contractRows.map((c) => c.franchise_id),
        ...resultRows.map((r) => r.franchise_id),
      ].filter(Boolean)
    )
  );
  let franchiseRows: any[] = [];
  if (franchiseIds.length > 0) {
    const { data, error: franchiseErr } = await supabase
      .schema("rise_os")
      .from("franchises")
      .select("id, name, abbreviation, logo_url, primary_color, secondary_color")
      .in("id", franchiseIds);
    if (franchiseErr) console.error("[fetchPublicDriverProfile] franchises", franchiseErr);
    franchiseRows = (data ?? []) as any[];
  }
  const franchiseById = new Map<string, any>(franchiseRows.map((f) => [f.id, f]));

  const isSprint = (r: any) => r.round_id != null && sprintRoundIds.has(r.round_id);
  const classified = resultRows.filter((r) => !r.dnf && r.finish_position != null);
  const feature = classified.filter((r) => !isSprint(r));
  const sprint = classified.filter((r) => isSprint(r));
  const featureQuali = resultRows.filter((r) => !isSprint(r));
  const sprintQuali = resultRows.filter((r) => isSprint(r));
  const totalPoints = resultRows.reduce(
    (sum: number, r: any) => sum + Number(r.points_earned ?? 0),
    0
  );

  const resultsSummary = {
    races: resultRows.length,
    wins: resultRows.filter((r) => r.finish_position === 1).length,
    podiums: resultRows.filter((r) => r.finish_position != null && r.finish_position <= 3).length,
    dnfs: resultRows.filter((r) => r.dnf).length,
    fastest_laps: resultRows.filter((r) => r.fastest_lap).length,
    total_points: totalPoints,
    recent: resultRows.slice(0, 5).map((r) => ({
      season: r.season ?? null,
      round: r.round ?? null,
      track: r.track ?? null,
      finish_position: r.finish_position ?? null,
      dnf: r.dnf ?? null,
      fastest_lap: r.fastest_lap ?? null,
    })),
  };

  const hasResults = resultRows.length > 0;
  const teamsSource: "results" | "contract" | "none" = hasResults
    ? "results"
    : contractRows.length > 0
    ? "contract"
    : "none";
  const teamFranchiseIds = Array.from(
    new Set<string>(
      (hasResults
        ? resultRows.map((r) => r.franchise_id)
        : contractRows.map((c) => c.franchise_id)
      ).filter(Boolean)
    )
  );
  const teams = teamFranchiseIds
    .map((id) => {
      const f = franchiseById.get(id);
      if (!f) return null;
      return {
        franchise_id: f.id as string,
        name: f.name as string,
        abbreviation: (f.abbreviation ?? null) as string | null,
        logo_url: (f.logo_url ?? null) as string | null,
        primary_color: (f.primary_color ?? null) as string | null,
        source: (teamsSource === "results" ? "results" : "contract") as "results" | "contract",
      };
    })
    .filter((t): t is NonNullable<typeof t> => t !== null);

  const rawAvatar = driver.discord_avatar as string | null;
  const avatar = rawAvatar
    ? /^https?:\/\//i.test(rawAvatar)
      ? rawAvatar
      : driver.discord_id
      ? `https://cdn.discordapp.com/avatars/${driver.discord_id}/${rawAvatar}.png?size=128`
      : null
    : null;

  return {
    driver: {
      id: driver.id,
      discord_username: driver.discord_username,
      discord_avatar: avatar,
      display_name: driver.display_name ?? null,
      tier: driver.tier,
      pp_total: driver.pp_total ?? 0,
      super_licence_status: driver.super_licence_status,
      era_endorsements: driver.era_endorsements ?? [],
    },
    leagues: driverLeagues.map((dl) => ({
      role: dl.role,
      certified: !!dl.certified,
      certified_at: dl.certified_at ?? null,
      joined_at: dl.joined_at ?? null,
      league_id: dl.league_id,
      league: leagueById.get(dl.league_id) ?? null,
    })),
    licences: licenceRows.map((l) => ({
      id: l.id,
      licence_number: l.licence_number,
      role_code: l.role_code,
      title: l.title,
      tier: l.tier ?? null,
      status: l.status,
      issued_at: l.issued_at,
      expires_at: l.expires_at ?? null,
      era_endorsements: l.era_endorsements ?? null,
      league_id: l.league_id ?? null,
    })),
    certifications: certRows.map((c) => ({
      id: c.id,
      role_code: c.role_code ?? null,
      status: c.status,
      score: c.score ?? null,
      pass_mark: c.pass_mark ?? null,
      attempt_number: c.attempt_number ?? null,
      completed_at: c.completed_at ?? null,
      locked_until: c.locked_until ?? null,
      league_id: c.league_id ?? null,
    })),
    contracts: contractRows.map((c) => ({
      id: c.id,
      contract_class: c.contract_class ?? null,
      season_start: c.season_start ?? null,
      season_end: c.season_end ?? null,
      status: c.status ?? null,
      league_id: c.league_id ?? null,
      franchise: franchiseById.get(c.franchise_id) ?? null,
    })),
    results: resultsSummary,
    career: {
      starts: resultRows.length,
      wins: feature.filter((r) => r.finish_position === 1).length,
      top3: feature.filter((r) => r.finish_position <= 3).length,
      top5: feature.filter((r) => r.finish_position <= 5).length,
      top10: feature.filter((r) => r.finish_position <= 10).length,
      poles: featureQuali.filter((r) => r.qualifying_position === 1).length,
      sprintWins: sprint.filter((r) => r.finish_position === 1).length,
      sprintPoles: sprintQuali.filter((r) => r.qualifying_position === 1).length,
      fastestLaps: resultRows.filter((r) => r.fastest_lap).length,
      dnfs: resultRows.filter((r) => r.dnf).length,
      points: totalPoints,
      has_results: hasResults,
      teams,
    },
    penalties: penaltyRows.map((p) => ({
      id: p.id,
      points: p.points ?? 0,
      reason: p.reason ?? null,
      issued_at: p.issued_at,
      expires_at: p.expires_at ?? null,
      league_id: p.league_id ?? null,
    })),
  };
}

// ─── Verify (used by API route + public page) ─────────────────────────────────

export async function verifyLicence(
  token: string
): Promise<VerifyLicenceResult> {
  try {
    const licence = await fetchLicenceByToken(token);

    if (!licence) {
      return {
        valid: false,
        reason: "not_found",
        message:
          "Licence not found. This QR code may be invalid or the licence has been deleted.",
      };
    }

    const driver = licence.driver as any;
    const league = licence.league as any;
    const liveStatus = resolveStatus(licence.status, licence.expires_at);

    if (liveStatus === "expired" && licence.status === "active") {
      await markExpired(licence.id);
    }

    const holderName =
      driver?.display_name || driver?.discord_username || "Unknown";

    let profile: PublicDriverProfile | null = null;
    try {
      profile = await fetchPublicDriverProfile(licence.driver_id);
    } catch (profileErr) {
      console.error("[verifyLicence] profile", profileErr);
    }

    return {
      valid: true,
      licenceNumber:       licence.licence_number,
      holderName,
      title:               licence.title,
      tier:                licence.tier ?? null,
      eraEndorsements:     licence.era_endorsements ?? [],
      leagueName:          league?.name ?? "",
      leagueSlug:          league?.slug?.toUpperCase() ?? "",
      status:              liveStatus,
      issuedAt:            formatDate(licence.issued_at),
      expiresAt:           licence.expires_at ? formatDate(licence.expires_at) : null,
      certifiedLabel:      certLabel(licence.title, league?.slug ?? ""),
      photoUrl:            licence.photo_url ?? null,
      ppTotal:             driver?.pp_total ?? 0,
      superLicenceStatus:  driver?.super_licence_status ?? "active",
      verifiedAt:          new Date().toISOString(),
      profile,
    };
  } catch (err) {
    console.error("[verifyLicence]", err);
    return {
      valid: false,
      reason: "error",
      message: "Verification service unavailable. Please try again.",
    };
  }
}

// ─── Driver queries ───────────────────────────────────────────────────────────

export async function fetchDriverById(
  id: string
): Promise<Driver | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as Driver | null;
}

export async function fetchDriverByDiscordId(
  discordId: string
): Promise<Driver | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("*")
    .eq("discord_id", discordId)
    .maybeSingle();

  if (error) throw error;
  return data as Driver | null;
}

export async function fetchDriverLeagues(
  driverId: string
): Promise<DriverLeague[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("driver_leagues")
    .select("*")
    .eq("driver_id", driverId);

  if (error) throw error;
  return (data ?? []) as DriverLeague[];
}
