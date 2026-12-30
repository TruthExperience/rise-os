// Wraps /set-result and /import-results so they save cleanest_driver and award
// the league points table's cleanest_driver_bonus. season-admin.ts is left
// unchanged because it is too large to replace through the GitHub tool.
import "./season-admin";
import { commandRegistry, registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { postRoundResultsToDiscord, syncStandingsToDiscord } from "@/lib/discord/standings-post";

async function loadCleanestBonus(leagueId: string): Promise<number> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .schema("pitboss")
    .from("league_points_table")
    .select("cleanest_driver_bonus")
    .eq("league_id", leagueId);
  return Math.max(0, ...(data ?? []).map((r: any) => Number(r.cleanest_driver_bonus ?? 0)));
}

async function resolveRoundNumber(
  leagueId: string,
  seasonNumber: number,
  roundInput: string,
  divisionCode: string | undefined
): Promise<number | null> {
  const supabase = createAdminClient();
  let divisionId: string | null = null;
  if (divisionCode) {
    const { data } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("id")
      .eq("league_id", leagueId)
      .ilike("division_code", divisionCode)
      .maybeSingle();
    if (!data) return null;
    divisionId = data.id as string;
  }

  let query = supabase
    .schema("rise_os")
    .from("calendar_rounds")
    .select("round_number")
    .eq("league_id", leagueId)
    .eq("season_number", seasonNumber)
    .eq("type", "race");
  if (divisionId) query = query.eq("division_id", divisionId);

  const asNumber = Number(roundInput);
  query = Number.isFinite(asNumber)
    ? query.eq("round_number", asNumber)
    : query.ilike("name", `%${roundInput}%`);

  const { data } = await query.limit(2);
  if (!data || data.length !== 1 || data[0].round_number == null) return null;
  return Number(data[0].round_number);
}

// Applies the cleanest flag to the row /set-result just saved. Returns the
// row's final points, or null when the row could not be found.
async function applySetResultCleanest(ctx: {
  leagueId?: string;
  options: Record<string, unknown>;
}): Promise<number | null> {
  const leagueId = ctx.leagueId;
  const driverDiscordId = ctx.options.driver as string | undefined;
  const seasonNumber = Number(ctx.options.season);
  const roundInput = (ctx.options.round as string | number | undefined)?.toString().trim();
  if (!leagueId || !driverDiscordId || !Number.isFinite(seasonNumber) || !roundInput) return null;

  const roundNumber = await resolveRoundNumber(
    leagueId,
    seasonNumber,
    roundInput,
    ctx.options.division as string | undefined
  );
  if (roundNumber == null) return null;

  const supabase = createAdminClient();
  const { data: driver } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", driverDiscordId)
    .limit(1)
    .maybeSingle();
  if (!driver) return null;

  const clean = Boolean(ctx.options.cleanest_driver);
  const override = ctx.options.points;
  const hasOverride = override !== undefined && override !== null;
  const { data: row } = await supabase
    .schema("pitboss")
    .from("results")
    .select("id, points_earned, dnf")
    .eq("league_id", leagueId)
    .eq("driver_id", driver.id)
    .eq("season", String(seasonNumber))
    .eq("round", roundNumber)
    .maybeSingle();
  if (!row) return null;

  const bonus = clean && !hasOverride && !row.dnf ? await loadCleanestBonus(leagueId) : 0;
  const points = Number(row.points_earned ?? 0) + bonus;
  const { error } = await supabase
    .schema("pitboss")
    .from("results")
    .update({ cleanest_driver: clean, points_earned: points })
    .eq("id", row.id);
  if (error) throw new Error(error.message);
  return points;
}

const setResult = commandRegistry.get("set-result");
if (setResult) {
  registerCommand("set-result", async (ctx) => {
    const result = await setResult(ctx);
    if (!("defer" in result) || !result.defer) return result;

    const run = result.background;
    return {
      ...result,
      background: async () => {
        let finalPoints: number | null = null;
        try {
          finalPoints = await applySetResultCleanest(ctx);
        } catch (err) {
          console.error("[season-admin-cleanest] set-result update failed:", err);
        }
        const out = await run();
        if (finalPoints != null && Boolean(ctx.options.cleanest_driver)) {
          out.content = out.content.replace(/\b\d+(?:\.\d+)? pts\b/, `${finalPoints} pts`);
        }
        return out;
      },
    };
  });
}

// --- CSV helpers for /import-results ---------------------------------------

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const endRow = () => {
    row.push(field);
    field = "";
    if (row.some((f) => f.trim() !== "")) rows.push(row);
    row = [];
  };

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else {
      field += c;
    }
  }
  endRow();
  return rows;
}

function csvBool(value: string | undefined): boolean {
  return !!value && ["true", "yes", "y", "1", "x"].includes(value.trim().toLowerCase());
}

async function findDriverByToken(token: string): Promise<string | null> {
  const supabase = createAdminClient();
  const cleaned = token.trim().replace(/^@/, "");
  if (!cleaned) return null;

  if (/^\d{15,25}$/.test(cleaned)) {
    const { data } = await supabase
      .schema("pitboss")
      .from("drivers")
      .select("id")
      .eq("discord_id", cleaned)
      .limit(1)
      .maybeSingle();
    return (data?.id as string | undefined) ?? null;
  }

  const pattern = cleaned.replace(/[\\%_]/g, "\\$&");
  for (const column of ["discord_username", "display_name"] as const) {
    const { data } = await supabase
      .schema("pitboss")
      .from("drivers")
      .select("id")
      .ilike(column, pattern)
      .limit(2);
    if (data && data.length === 1) return data[0].id as string;
    if (data && data.length > 1) return null;
  }

  const { data: tags } = await supabase
    .schema("pitboss")
    .from("driver_gamertags")
    .select("driver_id, gamertag")
    .ilike("gamertag", `%${pattern}%`)
    .limit(50);
  const want = cleaned.toLowerCase();
  const tagDrivers = new Set(
    ((tags ?? []) as { driver_id: string; gamertag: string }[])
      .filter((t) => t.gamertag.split("/").some((n) => n.trim().toLowerCase() === want))
      .map((t) => t.driver_id)
  );
  return tagDrivers.size === 1 ? Array.from(tagDrivers)[0] : null;
}

// Re-downloads the imported CSV and applies cleanest_driver to the rows the
// original handler saved. Returns the number of updated rows.
async function applyImportCleanest(ctx: {
  leagueId?: string;
  options: Record<string, unknown>;
  resolvedAttachments: Record<string, { url: string }>;
}): Promise<number> {
  const leagueId = ctx.leagueId;
  const seasonNumber = Number(ctx.options.season);
  const roundInput = (ctx.options.round as string | number | undefined)?.toString().trim();
  if (!leagueId || !Number.isFinite(seasonNumber) || !roundInput) return 0;

  const attachmentId = ctx.options.file as string | undefined;
  const attachment = attachmentId ? ctx.resolvedAttachments[attachmentId] : undefined;
  if (!attachment) return 0;

  const roundNumber = await resolveRoundNumber(
    leagueId,
    seasonNumber,
    roundInput,
    ctx.options.division as string | undefined
  );
  if (roundNumber == null) return 0;

  const res = await fetch(attachment.url);
  if (!res.ok) return 0;
  const text = (await res.text()).replace(/^\uFEFF/, "");
  const rows = parseCsv(text);
  if (rows.length < 2) return 0;

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const canonical = header.includes("cleanest_driver") ? "cleanest_driver" : null;
  const cleanestSource = canonical
    ? "cleanest_driver"
    : ["cleanest driver", "cleanest", "cd pt", "cleanest driver pt"].find((h) => header.includes(h));
  const hasCleanestColumn = Boolean(cleanestSource);

  const supabase = createAdminClient();
  const bonus = await loadCleanestBonus(leagueId);
  let updated = 0;

  for (const cells of rows.slice(1)) {
    const rec: Record<string, string> = {};
    header.forEach((h, i) => {
      rec[h] = (cells[i] ?? "").trim();
    });
    if (!rec.driver) continue;

    const driverId = await findDriverByToken(rec.driver);
    if (!driverId) continue;

    const clean = hasCleanestColumn && cleanestSource ? csvBool(rec[cleanestSource]) : false;
    const hasOverride = rec.points !== undefined && rec.points.trim() !== "";

    const { data: row } = await supabase
      .schema("pitboss")
      .from("results")
      .select("id, points_earned, dnf")
      .eq("league_id", leagueId)
      .eq("driver_id", driverId)
      .eq("season", String(seasonNumber))
      .eq("round", roundNumber)
      .maybeSingle();
    if (!row) continue;

    const add = clean && !hasOverride && !row.dnf ? bonus : 0;
    const points = Number(row.points_earned ?? 0) + add;
    const { error } = await supabase
      .schema("pitboss")
      .from("results")
      .update({ cleanest_driver: clean, points_earned: points })
      .eq("id", row.id);
    if (!error) updated++;
  }
  return updated;
}

const importResults = commandRegistry.get("import-results");
if (importResults) {
  registerCommand("import-results", async (ctx) => {
    const result = await importResults(ctx);
    if (!("defer" in result) || !result.defer) return result;

    const leagueId = ctx.leagueId;
    const seasonNumber = Number(ctx.options.season);
    const roundInput = (ctx.options.round as string | number | undefined)?.toString().trim();
    const run = result.background;
    return {
      ...result,
      background: async () => {
        const out = await run();
        try {
          const changed = await applyImportCleanest(ctx);
          if (changed > 0 && leagueId && Number.isFinite(seasonNumber) && roundInput) {
            const roundNumber = await resolveRoundNumber(
              leagueId,
              seasonNumber,
              roundInput,
              ctx.options.division as string | undefined
            );
            const supabase = createAdminClient();
            const { error } = await supabase.schema("pitboss").rpc("recompute_driver_standings");
            if (!error && roundNumber != null) {
              await postRoundResultsToDiscord(leagueId, seasonNumber, roundNumber);
              await syncStandingsToDiscord(leagueId);
            }
          }
        } catch (err) {
          console.error("[season-admin-cleanest] import-results update failed:", err);
        }
        return out;
      },
    };
  });
}
