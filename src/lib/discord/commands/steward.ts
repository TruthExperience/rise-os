// steward.ts
import { randomUUID } from "crypto";
import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import {
  createIncidentTicket,
  buildTicketTranscript,
  lockTicketChannel,
  deleteTicketChannel,
  postTicketMessage,
  postTicketFile,
  sendDirectMessage,
  addUserToTicketChannel,
  removeUserFromTicketChannel,
  sendAppealPromptDM,
} from "../tickets";
import { resolveIncidentChannel, resolveTranscriptChannel } from "../incident-channel";
import { announceVerdict } from "../verdict-announcement";
import { hasDiscordStewardAccess } from "../permissions";
import { applyPositionDrop, applyTimePenalty } from "@/lib/pitboss/applyResultPenalty";
import { claimAnalyseRun } from "@/lib/pitboss/analyseCooldown";
import {
  formatTimePenaltySeconds,
  timePenaltySecondsValue,
} from "@/lib/pitboss/timePenalty";
import { buildIncidentLedgerRows } from "@/lib/pitboss/incidentPenaltyRows";
import {
  copyDiscordAttachmentToStorage,
  recordIncidentEvidence,
  resolveEvidenceUrl,
} from "../evidence-storage";

function resolveAppBaseUrl(): string | null {
  const explicit = process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) {
    const withScheme = /^https?:\/\//.test(explicit)
      ? explicit
      : `https://${explicit}`;
    return withScheme.replace(/\/$/, "");
  }

  const prodUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prodUrl) return `https://${prodUrl}`;

  const deploymentUrl = process.env.VERCEL_URL;
  if (deploymentUrl) return `https://${deploymentUrl}`;

  return null;
}

// Sequential per-league ticket number (e.g. "0007") once assigned by
// rise_os.increment_ticket_number; falls back to the old UUID-slice
// display for incidents filed before the ticket_number migration.
// Exported so appeal.ts can render the same label for a given incident.
export function getTicketLabel(incident: {
  id: string;
  ticket_number: number | null;
}): string {
  if (incident.ticket_number !== null && incident.ticket_number !== undefined) {
    return String(incident.ticket_number).padStart(4, "0");
  }
  return incident.id.slice(0, 8);
}

// Renders a pasted evidence link and/or an uploaded attachment as
// labeled bullet lines, so a steward (or the accused, in a DM) never
// has to guess which URL is which. Either/both args may be omitted.
function formatEvidenceLines(link?: string, attachmentUrl?: string): string[] {
  const lines: string[] = [];
  if (link) lines.push(`- Link: ${link}`);
  if (attachmentUrl) lines.push(`- Uploaded file: ${attachmentUrl}`);
  return lines;
}

type EvidenceInput =
  | { ok: true; link?: string }
  | { ok: false; error: string };

// Evidence on /steward report and /steward respond is "link OR file":
// at least one of the two must be supplied, and both may be. A pasted
// link must be a real http(s) URL — the `evidence` option used to be
// required, and people who had nothing to paste (or didn't realise they
// could attach a file instead) typed filler like "will send soon" into
// it, which then got forwarded to the accused and to the AI analysis as
// if it were evidence. `evidence_file` is the alternative, not an extra.
//
// Only the link is validated and returned here. An attached file is
// copied into the incident-evidence bucket by the command handlers
// (see copyDiscordAttachmentToStorage) rather than stored as the raw
// Discord CDN URL, which expires.
function collectEvidence(
  link: string | undefined,
  hasAttachment: boolean,
  missingMessage: string
): EvidenceInput {
  const trimmed = link?.trim();

  if (!trimmed && !hasAttachment) {
    return { ok: false, error: missingMessage };
  }

  if (trimmed) {
    let parsed: URL | null = null;
    try {
      parsed = new URL(trimmed);
    } catch {
      parsed = null;
    }
    const valid =
      parsed !== null &&
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.includes(".");
    if (!valid) {
      return {
        ok: false,
        error:
          "`evidence` must be a link starting with http:// or https:// — or leave it blank and attach a file in `evidence_file` instead.",
      };
    }
  }

  return { ok: true, link: trimmed || undefined };
}

async function getOrCreateDriverId(
  discordId: string,
  username?: string
): Promise<string | null> {
  const supabase = createAdminClient();

  const { data: existing } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", discordId)
    .maybeSingle();

  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .schema("pitboss")
    .from("drivers")
    .insert({
      discord_id: discordId,
      discord_username: username ?? discordId,
    })
    .select("id")
    .single();

  if (error || !created) {
    console.error("[steward] driver creation failed:", error);
    return null;
  }
  return created.id;
}

// A report saved against the wrong round is invisible to every round-scoped
// check: ticket 0049 struck a Round 8 penalty while being recorded as Round 7,
// so the Round 8 audit never saw it and the classification had to be corrected
// by hand. /steward report asks the reporter to type the round themselves, so
// cross-check it against the calendar before anything is filed.
//
// The round "being raced" is the calendar round whose race_date is closest to
// now inside a three-day window — wide enough to cover a race that runs past
// midnight and the reports that follow it, narrow enough that last weekend's
// round is not mistaken for this one. When nothing falls in that window (a
// genuinely late report, or a league with no dates set) there is nothing to
// compare against and the report is accepted as filed.
const RACE_WEEK_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

async function resolveRaceWeekRounds(
  leagueId: string
): Promise<Array<{ round_number: number; name: string | null }>> {
  const supabase = createAdminClient();
  const now = Date.now();

  const { data, error } = await supabase
    .schema("rise_os")
    .from("calendar_rounds")
    .select("round_number, name, race_date")
    .eq("league_id", leagueId)
    .gte("race_date", new Date(now - RACE_WEEK_WINDOW_MS).toISOString())
    .lte("race_date", new Date(now + RACE_WEEK_WINDOW_MS).toISOString());

  if (error) {
    // A failed lookup must not block filing — the guard is a safety net, not
    // a gate on the calendar being readable.
    console.error("[steward_report] race-week round lookup failed:", error);
    return [];
  }

  const rows = (data ?? []).filter(
    (r) => typeof r.round_number === "number" && Boolean(r.race_date)
  );
  if (rows.length === 0) return [];

  // Closest race_date first: the first entry is the round being raced, and
  // its label is what the reporter is told to use. Several rows can share the
  // window (one per division), so the caller checks membership, not just the
  // head of this list.
  rows.sort(
    (a, b) =>
      Math.abs(new Date(a.race_date).getTime() - now) -
      Math.abs(new Date(b.race_date).getTime() - now)
  );

  return rows.map((r) => ({
    round_number: r.round_number as number,
    name: (r.name as string | null) ?? null,
  }));
}

// accused, lap, round, and evidence are mandatory on /steward report so
// stewards always have a fully-formed report to work from instead of
// chasing missing context after the fact. Evidence is satisfied by a
// link OR an uploaded file (see collectEvidence). Validated
// defensively below in addition to marking them on the slash command
// schema itself (outside these files — wherever /steward report's
// options are registered with Discord), since ctx.options isn't
// guaranteed to match the schema at runtime. On the schema, `evidence`
// and `evidence_file` must both be optional, or Discord will force a
// link even when a file is attached.
//
// Where the evidence lands:
//   - a pasted link goes in incidents.evidence_urls (as before)
//   - an attached file is copied into the private incident-evidence
//     bucket and recorded as a pitboss.incident_evidence row
//     (source = 'upload', url = storage path), so it survives Discord's
//     CDN link expiry. Anything that needs a URL signs it on demand.
// The two are kept in separate places on purpose: readers that merge
// the legacy array with the table (getIncidentEvidence, appeal.ts)
// would double-count anything written to both.
//
// When a file is attached the handler defers its reply (the download
// and upload can outlast Discord's 3-second ACK window); link-only
// reports still answer inline.
registerCommand("steward_report", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const incidentType = ctx.options.type as string;
  const description = ctx.options.description as string;
  const accusedDiscordId = ctx.options.accused as string | undefined;
  const lap = ctx.options.lap as number | undefined;
  const round = ctx.options.round as number | undefined;
  const evidenceLinkRaw = ctx.options.evidence as string | undefined;
  const evidenceAttachmentId = ctx.options.evidence_file as string | undefined;
  const evidenceAttachment = evidenceAttachmentId
    ? ctx.resolvedAttachments[evidenceAttachmentId]
    : undefined;

  const evidence = collectEvidence(
    evidenceLinkRaw,
    Boolean(evidenceAttachment),
    "Evidence is required — paste a POV link in `evidence`, or attach a file in `evidence_file`. Either works, and you can send both."
  );
  if (!evidence.ok) {
    return { content: evidence.error, ephemeral: true };
  }
  const evidenceLink = evidence.link;

  if (!accusedDiscordId) {
    return {
      content: "`accused` is required — name the driver you're filing against.",
      ephemeral: true,
    };
  }
  if (round === undefined || round === null) {
    return { content: "`round` is required.", ephemeral: true };
  }
  if (lap === undefined || lap === null) {
    return { content: "`lap` is required.", ephemeral: true };
  }

  // Refuse a round that isn't the one being raced, and name the right one.
  // Filing into the wrong round hides the ticket from round-by-round checks
  // (see ticket 0049), which is worse than asking the reporter to re-run.
  const raceWeekRounds = await resolveRaceWeekRounds(leagueId);
  const liveRoundNumbers = new Set(raceWeekRounds.map((r) => r.round_number));
  if (raceWeekRounds.length > 0 && !liveRoundNumbers.has(round)) {
    const liveLabel = raceWeekRounds[0].name
      ? `Round ${raceWeekRounds[0].round_number} — ${raceWeekRounds[0].name}`
      : `Round ${raceWeekRounds[0].round_number}`;
    return {
      content:
        `\`round\` is ${round}, but ${liveLabel} is the round being raced. Nothing was filed.\n\n` +
        `Re-run with \`round: ${raceWeekRounds[0].round_number}\`. A report stored against another round is invisible to round-by-round checks — ticket 0049 sat in Round 7 that way and had to be corrected by hand.`,
      ephemeral: true,
    };
  }

  const run = async (): Promise<{ content: string }> => {
    const reporterId = await getOrCreateDriverId(ctx.discordUserId);
    if (!reporterId) {
      return { content: "Couldn't set up your driver record — try again in a moment." };
    }

    const accusedUsername = ctx.resolvedUsers[accusedDiscordId]?.username ?? null;
    const accusedDriverId = await getOrCreateDriverId(
      accusedDiscordId,
      accusedUsername ?? undefined
    );

    const supabase = createAdminClient();

    // The incident id is generated up front so an attached file can be
    // copied into storage under it BEFORE anything is filed. If the copy
    // fails, nothing is created (no ticket number burned, no half-filed
    // incident with no evidence) and the reporter is told to retry.
    const incidentId = randomUUID();
    let storedFilePath: string | null = null;

    if (evidenceAttachment) {
      const copied = await copyDiscordAttachmentToStorage({
        incidentId,
        party: "reporter",
        url: evidenceAttachment.url,
        filename: evidenceAttachment.filename,
        contentType: evidenceAttachment.contentType,
      });
      if ("error" in copied) {
        return {
          content: `${copied.error} Nothing was filed — try again, or paste a link in \`evidence\` instead.`,
        };
      }
      storedFilePath = copied.path;
    }

    // Claim the next sequential ticket number for this league atomically
    // before inserting, so the incident row is created with its final
    // number already set rather than backfilled after the fact.
    const { data: ticketNumber, error: ticketNumberError } = await supabase
      .schema("rise_os")
      .rpc("increment_ticket_number", { p_league_id: leagueId });

    if (ticketNumberError || ticketNumber === null || ticketNumber === undefined) {
      console.error("[steward_report] ticket number claim failed:", ticketNumberError);
      return { content: "Couldn't assign a ticket number — try again in a moment." };
    }

    const { data, error } = await supabase
      .schema("pitboss")
      .from("incidents")
      .insert({
        id: incidentId,
        league_id: leagueId,
        reported_by: reporterId,
        accused_driver_id: accusedDriverId,
        accused_discord_username: accusedUsername,
        incident_type: incidentType,
        description,
        lap,
        round,
        evidence_urls: evidenceLink ? [evidenceLink] : [],
        status: "open",
        ticket_number: ticketNumber,
      })
      .select("id, ticket_number")
      .single();

    if (error || !data) {
      console.error("[steward_report] insert failed:", error);
      return {
        content: `Something went wrong filing that report: ${error?.message ?? "unknown error"}`,
      };
    }

    // Record the stored file against the incident now that it exists.
    let evidenceWarning = "";
    let fileUrl: string | null = null;
    if (storedFilePath) {
      const recorded = await recordIncidentEvidence({
        incidentId: data.id,
        party: "reporter",
        source: "upload",
        url: storedFilePath,
        label: evidenceAttachment?.filename ?? null,
        addedByDriverId: reporterId,
        addedByRole: "reporter",
      });
      if ("error" in recorded) {
        evidenceWarning =
          "\n⚠ Your file was uploaded but couldn't be linked to the incident — tell a steward so they can look into it.";
      } else {
        fileUrl = await resolveEvidenceUrl(storedFilePath, "upload");
      }
    }

    // What the ticket and the accused's DM show: the pasted link plus a
    // freshly signed URL for the stored file.
    const evidenceUrls = [evidenceLink, fileUrl].filter((u): u is string =>
      Boolean(u)
    );

    const ticketLabel = getTicketLabel(data);

    const { data: leagueConfig } = await supabase
      .schema("rise_os")
      .from("leagues")
      .select("discord_ticket_category_id, discord_steward_role_id, discord_incident_channel_id")
      .eq("id", leagueId)
      .maybeSingle();

    const ticketCategoryId = leagueConfig?.discord_ticket_category_id ?? null;
    const stewardRoleId = leagueConfig?.discord_steward_role_id ?? null;

    let channelId: string | null = null;
    let ticketNote: string;

    if (!ticketCategoryId || !stewardRoleId) {
      // Both are required to open a ticket channel. Say exactly which one(s)
      // are missing instead of always blaming the category.
      const missing: string[] = [];
      if (!ticketCategoryId) missing.push("ticket category");
      if (!stewardRoleId) missing.push("steward role");

      const isAdmin =
        (BigInt(ctx.memberPermissions || "0") & (1n << 3n)) !== 0n;
      const fix = isAdmin
        ? "Run `/setup` — it detects them automatically, or you can pick them in the command."
        : "Ask a server admin to run `/setup`.";

      ticketNote = `Incident **${ticketLabel}** filed (${incidentType}), but no ticket channel was created because this league is missing its ${missing.join(" and ")}. ${fix} Check status with \`/steward status\`.`;
    } else {
      channelId = await createIncidentTicket({
        guildId,
        categoryId: ticketCategoryId,
        stewardRoleId,
        reporterDiscordId: ctx.discordUserId,
        accusedDiscordId,
        ticketLabel: ticketLabel,
        incidentType,
        description,
        lap,
        round,
        // tickets.ts's createIncidentTicket takes evidenceUrls (array)
        // directly — see that file for the up-to-date signature.
        evidenceUrls,
      });

      if (channelId) {
        await supabase
          .schema("pitboss")
          .from("incidents")
          .update({ ticket_channel_id: channelId })
          .eq("id", data.id);
        ticketNote = `Incident **${ticketLabel}** filed — see <#${channelId}> for the ticket.`;
      } else {
        ticketNote = `Incident **${ticketLabel}** filed (${incidentType}), but I couldn't open a ticket channel for it. Stewards can still see it via \`/steward status\`.`;
      }
    }

    // Announce the new report in this incident's tier channel (the accused's
    // division channel, falling back to the league-wide reports channel).
    // Never blocks or fails the filing.
    try {
      const reportsChannel = await resolveIncidentChannel(
        leagueId,
        data.id,
        leagueConfig?.discord_incident_channel_id
      );
      if (reportsChannel && reportsChannel !== channelId) {
        const ping = stewardRoleId ? `<@&${stewardRoleId}> — ` : "";
        const against = `<@${accusedDiscordId}>`;
        await postTicketMessage(
          reportsChannel,
          `${ping}**New incident ${ticketLabel}** (${incidentType}) — round ${round}, lap ${lap}, ${against} reported by <@${ctx.discordUserId}>.${channelId ? ` Ticket: <#${channelId}>` : ""}`
        );
      }
    } catch (err) {
      console.error("[steward_report] reports channel post failed:", err);
    }

    const dmLines = [
      `You've been named in an incident report — **${ticketLabel}** (${incidentType}) — filed against you.`,
      `\n${description}`,
      ...(evidenceUrls.length > 0
        ? [`\nEvidence submitted against you:`, ...formatEvidenceLines(evidenceLink, fileUrl ?? undefined)]
        : []),
      channelId
        ? `\nRespond with your side in <#${channelId}> using \`/steward respond\` — you can include your own POV link or file.`
        : `\nA steward will follow up with a ticket channel shortly. Once it's open, use \`/steward respond\` there to give your side, including your own POV if you have one.`,
    ].filter(Boolean);
    await sendDirectMessage(accusedDiscordId, dmLines.join("\n"));

    return { content: `${ticketNote}${evidenceWarning}` };
  };

  // Copying an attachment can outlast Discord's 3s ACK window, so defer
  // whenever a file is attached. Link-only reports answer inline as before.
  if (evidenceAttachment) {
    return { defer: true, ephemeral: true, background: run };
  }
  const result = await run();
  return { ...result, ephemeral: true };
});

registerCommand("steward_status", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("pitboss")
    .from("incidents")
    .select("id, incident_type, status, created_at, accused_discord_username, ticket_number")
    .eq("league_id", leagueId)
    .in("status", ["open", "under_review", "appealed"])
    .order("created_at", { ascending: false })
    .limit(5);

  if (error || !data) {
    console.error("[steward_status] query failed:", error);
    return {
      content: `Couldn't load incident status: ${error?.message ?? "unknown error"}`,
      ephemeral: true,
    };
  }

  if (data.length === 0) {
    return { content: "No open incidents for this league.", ephemeral: true };
  }

  const lines = data.map((inc) => {
    const label = getTicketLabel(inc);
    const against = inc.accused_discord_username
      ? ` vs ${inc.accused_discord_username}`
      : "";
    return `**${label}** — ${inc.incident_type}${against} — *${inc.status}*`;
  });

  return { content: lines.join("\n"), ephemeral: true };
});

async function requireSteward(ctx: {
  guildId: string;
  leagueId: string;
  memberRoles: string[];
  memberPermissions: string;
}): Promise<string | null> {
  const supabase = createAdminClient();
  const { data: leagueConfig } = await supabase
    .schema("rise_os")
    .from("leagues")
    .select("discord_steward_role_id")
    .eq("id", ctx.leagueId)
    .maybeSingle();

  if (!hasDiscordStewardAccess(ctx, leagueConfig?.discord_steward_role_id ?? null)) {
    return "Only stewards, commissioners, or owners can do that.";
  }
  return null;
}

// Head-steward gate for /steward assign — deliberately checked against
// pitboss.driver_leagues.is_head_steward rather than a Discord role, so
// this stays a single source of truth with the web app's permission
// checks (getAuthedDriver / driver_leagues) instead of drifting from a
// second, Discord-only concept of "head steward".
async function requireHeadSteward(ctx: {
  leagueId: string;
  discordUserId: string;
}): Promise<string | null> {
  const supabase = createAdminClient();
  const { data: driver } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", ctx.discordUserId)
    .maybeSingle();

  if (!driver) return "Only the head steward can do that.";

  const { data: role } = await supabase
    .schema("pitboss")
    .from("driver_leagues")
    .select("is_head_steward")
    .eq("driver_id", driver.id)
    .eq("league_id", ctx.leagueId)
    .maybeSingle();

  if (!role?.is_head_steward) {
    return "Only the head steward can do that.";
  }
  return null;
}

async function findIncidentByChannel(leagueId: string, channelId: string) {
  const supabase = createAdminClient();
  const { data } = await supabase
    .schema("pitboss")
    .from("incidents")
    .select(
      "id, status, ticket_closed_at, ticket_transcript, reported_by, accused_driver_id, ticket_number, assigned_steward_id, assigned_by, help_requested, drivers!incidents_reported_by_fkey(discord_id), assigned_steward:drivers!incidents_assigned_steward_id_fkey(discord_id)"
    )
    .eq("league_id", leagueId)
    .eq("ticket_channel_id", channelId)
    .maybeSingle();
  return data;
}

async function findAppealByChannel(leagueId: string, channelId: string) {
  const supabase = createAdminClient();
  const { data } = await supabase
    .schema("pitboss")
    .from("incident_appeals")
    .select(
      "id, status, incident_id, appealed_by, drivers!incident_appeals_appealed_by_fkey(discord_id), incidents:incident_id(ticket_number, accused_driver_id)"
    )
    .eq("league_id", leagueId)
    .eq("ticket_channel_id", channelId)
    .maybeSingle();
  return data;
}

// For incident-only commands (analyse, verdict, assign, requesthelp):
// if the channel is an appeal ticket, say where appeals are decided
// instead of the generic "not linked" error.
async function notLinkedMessage(leagueId: string, channelId: string) {
  const appeal = await findAppealByChannel(leagueId, channelId);
  if (appeal) {
    return "This is an appeal channel — that command only works in the original incident ticket. Appeals are decided with `/appeal review`.";
  }
  return "This channel isn't linked to an incident or appeal ticket.";
}

// Discord ids of the appellant and the accused driver on an appeal.
async function getAppealPartyDiscordIds(appeal: any): Promise<string[]> {
  const ids: string[] = [];
  const appellant = appeal?.drivers?.discord_id as string | undefined;
  if (appellant) ids.push(appellant);
  const accusedId = appeal?.incidents?.accused_driver_id as string | undefined;
  if (accusedId) {
    const supabase = createAdminClient();
    const { data } = await supabase
      .schema("pitboss")
      .from("drivers")
      .select("discord_id")
      .eq("id", accusedId)
      .maybeSingle();
    if (data?.discord_id && !ids.includes(data.discord_id)) ids.push(data.discord_id);
  }
  return ids;
}

type RespondTargetIncident = {
  id: string;
  status: string;
  ticket_closed_at: string | null;
  ticket_channel_id: string | null;
  accused_driver_id: string | null;
};

// Resolves the incident /steward respond is for when it's run outside
// the ticket channel entirely — a different channel, or a DM in
// response to the "you've been named in an incident" notice — where
// there's no ticket_channel_id to match against. Scoped to incidents
// where the caller is the accused, keyed by the per-league ticket
// number they were given. Returns "ambiguous" in the rare case the
// same driver has an identically-numbered open ticket in more than
// one league, since ticket numbers are only unique within a league.
async function findIncidentForAccusedByTicketNumber(
  discordUserId: string,
  ticketNumber: number
): Promise<RespondTargetIncident | "ambiguous" | null> {
  const supabase = createAdminClient();

  const { data: driver } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", discordUserId)
    .maybeSingle();

  if (!driver) return null;

  const { data: rows, error } = await supabase
    .schema("pitboss")
    .from("incidents")
    .select("id, status, ticket_closed_at, ticket_channel_id, accused_driver_id")
    .eq("accused_driver_id", driver.id)
    .eq("ticket_number", ticketNumber);

  if (error) {
    console.error("[steward_respond] ticket-number lookup failed:", error);
    return null;
  }
  if (!rows || rows.length === 0) return null;
  if (rows.length > 1) return "ambiguous";
  return rows[0];
}

const EVIDENCE_SIGNED_URL_EXPIRY_SECONDS = 60 * 60 * 3;

type EvidenceItem = {
  url: string;
  label: string | null;
  source: "upload" | "link";
};

async function getIncidentEvidence(
  supabase: ReturnType<typeof createAdminClient>,
  incidentId: string,
  legacyReporterUrls: string[],
  legacyAccusedUrls: string[]
): Promise<{ reporter: EvidenceItem[]; accused: EvidenceItem[] }> {
  const { data: rows, error } = await supabase
    .schema("pitboss")
    .from("incident_evidence")
    .select("party, source, url, label")
    .eq("incident_id", incidentId);

  if (error) {
    console.error("[steward_analyse] incident_evidence query failed:", error);
  }

  const resolved = await Promise.all(
    (rows ?? []).map(async (row) => {
      let url = row.url;
      if (row.source === "upload") {
        const { data, error: signError } = await supabase.storage
          .from("incident-evidence")
          .createSignedUrl(row.url, EVIDENCE_SIGNED_URL_EXPIRY_SECONDS);
        if (!signError && data) {
          url = data.signedUrl;
        } else {
          console.error("[steward_analyse] failed to sign evidence url:", signError);
        }
      }
      return {
        party: row.party as "reporter" | "accused",
        item: { url, label: row.label, source: row.source } as EvidenceItem,
      };
    })
  );

  const reporter: EvidenceItem[] = [
    ...legacyReporterUrls.map((url) => ({ url, label: null, source: "link" as const })),
    ...resolved.filter((r) => r.party === "reporter").map((r) => r.item),
  ];
  const accused: EvidenceItem[] = [
    ...legacyAccusedUrls.map((url) => ({ url, label: null, source: "link" as const })),
    ...resolved.filter((r) => r.party === "accused").map((r) => r.item),
  ];

  return { reporter, accused };
}

// Shared by /steward close and /steward transcript — both need to
// push the full transcript to the league's archive channel as a file
// (a chat message caps at ~2000 chars; a file attachment doesn't).
export async function archiveTranscriptToChannel(
  supabase: ReturnType<typeof createAdminClient>,
  leagueId: string,
  ticketChannelId: string,
  incidentId: string,
  ticketNumber: number | null,
  transcript: string | null
): Promise<string | null> {
  if (!transcript) return null;

  const { data: leagueConfig } = await supabase
    .schema("rise_os")
    .from("leagues")
    .select("discord_transcript_channel_id")
    .eq("id", leagueId)
    .maybeSingle();

  // Per-tier transcript channel (accused's division), else the league-wide one.
  const transcriptChannelId = await resolveTranscriptChannel(
    leagueId,
    incidentId,
    leagueConfig?.discord_transcript_channel_id
  );
  if (!transcriptChannelId) return null;

  const label = getTicketLabel({ id: incidentId, ticket_number: ticketNumber });
  const sent = await postTicketFile(
    transcriptChannelId,
    `incident-${label}-transcript.txt`,
    transcript,
    `**Incident ${label}** — transcript archived from <#${ticketChannelId}>`
  );

  if (!sent) {
    console.error(
      `[steward] failed to archive transcript for incident ${incidentId} to configured channel`
    );
    return " ⚠ Couldn't archive the transcript to the configured channel — check the bot's permissions there.";
  }
  return null;
}

registerCommand("steward_close", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    const appeal = await findAppealByChannel(leagueId, channelId);
    if (!appeal) {
      return {
        content: "This channel isn't linked to an incident or appeal ticket.",
        ephemeral: true,
      };
    }
    // Appeals have no closed state in the DB: closing archives the
    // transcript and makes the channel read-only for the parties.
    // The appeal itself is decided with /appeal review.
    return {
      defer: true,
      ephemeral: true,
      background: async () => {
        const transcript = await buildTicketTranscript(channelId);
        const partyIds = await getAppealPartyDiscordIds(appeal);
        if (partyIds.length > 0) {
          await lockTicketChannel(channelId, partyIds);
        }
        await postTicketMessage(
          channelId,
          "🔒 This appeal ticket has been closed by a steward. Use `/steward delete` to remove this channel once the appeal is decided."
        );
        const supabase = createAdminClient();
        const archiveWarning = await archiveTranscriptToChannel(
          supabase,
          leagueId,
          channelId,
          appeal.incident_id,
          (appeal as any).incidents?.ticket_number ?? null,
          transcript
        );
        return {
          content: `Appeal ticket closed and transcript archived.${archiveWarning ?? ""}`,
        };
      },
    };
  }
  if (incident.ticket_closed_at) {
    return { content: "This ticket is already closed.", ephemeral: true };
  }

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const transcript = await buildTicketTranscript(channelId);

      const supabase = createAdminClient();
      const { error } = await supabase
        .schema("pitboss")
        .from("incidents")
        .update({
          ticket_transcript: transcript,
          ticket_closed_at: new Date().toISOString(),
          status: incident.status === "open" || incident.status === "under_review"
            ? "resolved"
            : incident.status,
        })
        .eq("id", incident.id);

      if (error) {
        console.error("[steward_close] update failed:", error);
        return { content: `Couldn't save the close: ${error.message}` };
      }

      const discordIds: string[] = [];
      const reporterDiscordId = (incident as any).drivers?.discord_id as
        | string
        | undefined;
      if (reporterDiscordId) discordIds.push(reporterDiscordId);

      if (incident.accused_driver_id) {
        const { data: accusedDriver } = await supabase
          .schema("pitboss")
          .from("drivers")
          .select("discord_id")
          .eq("id", incident.accused_driver_id)
          .maybeSingle();
        if (accusedDriver?.discord_id) discordIds.push(accusedDriver.discord_id);
      }

      if (discordIds.length > 0) {
        await lockTicketChannel(channelId, discordIds);
      }
      await postTicketMessage(
        channelId,
        "🔒 This ticket has been closed by a steward. A transcript has been saved. Use `/steward delete` to remove this channel once you're done reviewing it."
      );

      const archiveWarning = await archiveTranscriptToChannel(
        supabase,
        leagueId,
        channelId,
        incident.id,
        incident.ticket_number,
        transcript
      );

      return {
        content: `Ticket closed and transcript saved.${archiveWarning ?? ""}`,
      };
    },
  };
});

registerCommand("steward_open", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    const message = await notLinkedMessage(leagueId, channelId);
    return { content: message, ephemeral: true };
  }
  if (!incident.ticket_closed_at) {
    return { content: "This ticket is already open.", ephemeral: true };
  }

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const supabase = createAdminClient();

      // Reopening never touches the verdict or penalty_ledger rows. A
      // closed ticket with no verdict goes back to "open"; one that
      // already has a verdict keeps its status so the ruling stands.
      const { data: current } = await supabase
        .schema("pitboss")
        .from("incidents")
        .select("verdict")
        .eq("id", incident.id)
        .maybeSingle();

      const update: Record<string, unknown> = { ticket_closed_at: null };
      if (incident.status === "resolved" && !current?.verdict) {
        update.status = "open";
        update.resolved_at = null;
        update.resolved_by = null;
      }

      const { error } = await supabase
        .schema("pitboss")
        .from("incidents")
        .update(update)
        .eq("id", incident.id);

      if (error) {
        console.error("[steward_open] update failed:", error);
        return { content: `Couldn't reopen the ticket: ${error.message}` };
      }

      // Undo lockTicketChannel for the reporter and the accused.
      const discordIds: string[] = [];
      const reporterDiscordId = (incident as any).drivers?.discord_id as
        | string
        | undefined;
      if (reporterDiscordId) discordIds.push(reporterDiscordId);

      if (incident.accused_driver_id) {
        const { data: accusedDriver } = await supabase
          .schema("pitboss")
          .from("drivers")
          .select("discord_id")
          .eq("id", incident.accused_driver_id)
          .maybeSingle();
        if (accusedDriver?.discord_id) discordIds.push(accusedDriver.discord_id);
      }

      let unlockFailed = false;
      for (const id of discordIds) {
        const ok = await addUserToTicketChannel(channelId, id);
        if (!ok) unlockFailed = true;
      }

      await postTicketMessage(channelId, "🔓 This ticket has been reopened by a steward.");

      return {
        content: `Ticket reopened.${
          unlockFailed
            ? " ⚠ Couldn't restore send access for one or more parties — check the bot's permissions on this channel."
            : ""
        }`,
      };
    },
  };
});

registerCommand("steward_transcript", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    const appeal = await findAppealByChannel(leagueId, channelId);
    if (!appeal) {
      return {
        content: "This channel isn't linked to an incident or appeal ticket.",
        ephemeral: true,
      };
    }
    const appealTranscript = await buildTicketTranscript(channelId);
    if (!appealTranscript) {
      return { content: "Couldn't build a transcript for this ticket.", ephemeral: true };
    }
    const appealWarning = await archiveTranscriptToChannel(
      createAdminClient(),
      leagueId,
      channelId,
      appeal.incident_id,
      (appeal as any).incidents?.ticket_number ?? null,
      appealTranscript
    );
    return {
      content: `Appeal transcript archived.${appealWarning ?? ""}`,
      ephemeral: true,
    };
  }

  const transcript =
    incident.ticket_transcript ?? (await buildTicketTranscript(channelId));

  if (!transcript) {
    return { content: "Couldn't build a transcript for this ticket.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const archiveWarning = await archiveTranscriptToChannel(
    supabase,
    leagueId,
    channelId,
    incident.id,
    incident.ticket_number,
    transcript
  );

  const preview =
    transcript.length > 1800
      ? `${transcript.slice(0, 1800)}\n… (truncated — full transcript is saved on the incident record)`
      : transcript;

  return {
    content: `\`\`\`\n${preview}\n\`\`\`${archiveWarning ?? ""}`,
    ephemeral: true,
  };
});

registerCommand("steward_delete", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    const appeal = await findAppealByChannel(leagueId, channelId);
    if (!appeal) {
      return {
        content: "This channel isn't linked to an incident or appeal ticket.",
        ephemeral: true,
      };
    }
    if (appeal.status === "open") {
      return {
        content: "This appeal is still open — decide it with `/appeal review` before deleting the channel.",
        ephemeral: true,
      };
    }
    // Archive the transcript first so nothing is lost if /steward close
    // was never run on this appeal.
    const appealTranscript = await buildTicketTranscript(channelId);
    await archiveTranscriptToChannel(
      createAdminClient(),
      leagueId,
      channelId,
      appeal.incident_id,
      (appeal as any).incidents?.ticket_number ?? null,
      appealTranscript
    );
    const appealDeleted = await deleteTicketChannel(channelId);
    if (!appealDeleted) {
      return { content: "Couldn't delete the channel — check my permissions.", ephemeral: true };
    }
    return { content: "🗑 Appeal ticket deleted.", ephemeral: true };
  }
  if (!incident.ticket_closed_at) {
    return {
      content: "Close the ticket first with `/steward close` before deleting it — that saves the transcript.",
      ephemeral: true,
    };
  }

  const ok = await deleteTicketChannel(channelId);
  if (!ok) {
    return { content: "Couldn't delete the channel — check my permissions.", ephemeral: true };
  }

  return { content: "🗑 Ticket deleted.", ephemeral: true };
});

registerCommand("steward_adduser", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  const appeal = incident ? null : await findAppealByChannel(leagueId, channelId);
  if (!incident && !appeal) {
    return {
      content: "This channel isn't linked to an incident or appeal ticket.",
      ephemeral: true,
    };
  }
  if (incident?.ticket_closed_at) {
    return {
      content: "This ticket is closed — reopen it before adding anyone.",
      ephemeral: true,
    };
  }

  const targetUserId = ctx.options.user as string | undefined;
  if (!targetUserId) {
    return { content: "No user specified.", ephemeral: true };
  }

  const ok = await addUserToTicketChannel(channelId, targetUserId);
  if (!ok) {
    return { content: "Couldn't add that user — check my permissions.", ephemeral: true };
  }

  const username = ctx.resolvedUsers[targetUserId]?.username ?? targetUserId;
  await postTicketMessage(
    channelId,
    `➕ <@${targetUserId}> (${username}) was added to this ticket by a steward.`
  );

  return { content: `Added ${username} to the ticket.`, ephemeral: true };
});

// Removing the ticket opener (reporter) is intentionally allowed —
// including from an already-closed ticket, for post-resolution
// cleanup — but is gated behind `force: true` since it hides the
// ticket from the person who filed it. If they're being removed from
// an incident that already has a verdict (resolved/dismissed), they
// get DMed a Yes/No prompt asking if they want to appeal — see
// sendAppealPromptDM in tickets.ts and handleAppealPromptComponent in
// appeal.ts for how the DM buttons are handled.
registerCommand("steward_removeuser", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  const appeal = incident ? null : await findAppealByChannel(leagueId, channelId);
  if (!incident && !appeal) {
    return {
      content: "This channel isn't linked to an incident or appeal ticket.",
      ephemeral: true,
    };
  }

  const targetUserId = ctx.options.user as string | undefined;
  if (!targetUserId) {
    return { content: "No user specified.", ephemeral: true };
  }

  const force = Boolean(ctx.options.force);

  const reporterDiscordId = ((incident ?? appeal) as any)?.drivers?.discord_id as
    | string
    | undefined;
  const isOpener = targetUserId === reporterDiscordId;

  if (isOpener && !force) {
    return {
      content:
        "That's the ticket opener (reporter) — removing them hides the ticket from the person who filed it. Re-run with `force: true` if that's really what you want, or close/delete the ticket instead.",
      ephemeral: true,
    };
  }

  const ok = await removeUserFromTicketChannel(channelId, targetUserId);
  if (!ok) {
    return { content: "Couldn't remove that user — check my permissions.", ephemeral: true };
  }

  const username = ctx.resolvedUsers[targetUserId]?.username ?? targetUserId;
  const openerNote = isOpener ? " (ticket opener)" : "";
  await postTicketMessage(
    channelId,
    `➖ ${username}${openerNote} was removed from this ticket by a steward.`
  );

  let appealPromptNote = "";
  if (incident && isOpener && (incident.status === "resolved" || incident.status === "dismissed")) {
    const sent = await sendAppealPromptDM(
      targetUserId,
      incident.id,
      getTicketLabel(incident)
    );
    appealPromptNote = sent
      ? " Sent them a DM asking if they'd like to appeal the verdict."
      : " Tried to DM them about appealing but couldn't (they may have DMs disabled).";
  }

  return {
    content: `Removed ${username}${openerNote} from the ticket.${appealPromptNote}`,
    ephemeral: true,
  };
});

// Registered with { leagueOptional: true } — this is meant to work
// from a DM in response to the "you've been named in an incident"
// notice, which has no guild_id and therefore no league to resolve
// (see the router's isLeagueOptional check). Without this flag the
// router rejects the interaction with "server isn't linked to a
// league" before this handler's own ctx.leagueId/ctx.channelId
// fallback logic below ever runs.
//
// Evidence handling mirrors /steward report: a pasted link goes in
// incidents.accused_evidence_urls; an attached file is copied into the
// incident-evidence bucket and recorded in pitboss.incident_evidence.
// accused_evidence_urls is only overwritten when a new link is given,
// so a file-only follow-up never wipes an earlier link. The reply is
// deferred whenever a file is attached.
registerCommand(
  "steward_respond",
  async (ctx) => {
    const responseText = ctx.options.response as string;
    const evidenceLinkRaw = ctx.options.evidence as string | undefined;
    const evidenceAttachmentId = ctx.options.evidence_file as string | undefined;
    const evidenceAttachment = evidenceAttachmentId
      ? ctx.resolvedAttachments[evidenceAttachmentId]
      : undefined;
    const incidentTicketRaw = ctx.options.incident as string | undefined;

    // Same "link OR file" rule as /steward report. `evidence` and
    // `evidence_file` must both be optional on the Discord command
    // schema; this is where "at least one" is actually enforced.
    const evidence = collectEvidence(
      evidenceLinkRaw,
      Boolean(evidenceAttachment),
      "Evidence is required — paste a POV link in `evidence`, or attach a file in `evidence_file`. Either works, and you can send both."
    );
    if (!evidence.ok) {
      return { content: evidence.error, ephemeral: true };
    }
    const evidenceLink = evidence.link;

    // Two ways to identify the incident: running inside the ticket
    // channel itself (original behavior — fast, no extra input needed),
    // or specifying the ticket number directly, which lets a driver
    // respond from anywhere — any channel, or a DM to the "you've been
    // named" notice — without needing to open the ticket channel first.
    let incident: RespondTargetIncident | null = null;

    if (ctx.leagueId && ctx.channelId) {
      const byChannel = await findIncidentByChannel(ctx.leagueId, ctx.channelId);
      if (byChannel) {
        incident = {
          id: byChannel.id,
          status: byChannel.status,
          ticket_closed_at: byChannel.ticket_closed_at,
          // byChannel matched on ticket_channel_id === ctx.channelId, so
          // the channel we're already in IS the ticket channel here.
          ticket_channel_id: ctx.channelId,
          accused_driver_id: byChannel.accused_driver_id,
        };
      }
    }

    if (!incident) {
      if (!incidentTicketRaw) {
        return {
          content:
            "Couldn't tell which incident this is for. Run `/steward respond` inside the ticket channel, or include `incident` with your ticket number (e.g. `0007`) to respond from anywhere, including DMs.",
          ephemeral: true,
        };
      }
      const ticketNumber = parseInt(incidentTicketRaw.replace(/^0+(?=\d)/, ""), 10);
      if (Number.isNaN(ticketNumber)) {
        return {
          content: "`incident` should be your ticket number, e.g. `0007`.",
          ephemeral: true,
        };
      }
      const found = await findIncidentForAccusedByTicketNumber(
        ctx.discordUserId,
        ticketNumber
      );
      if (found === "ambiguous") {
        return {
          content:
            "Found more than one incident with that ticket number against you across different leagues — run `/steward respond` inside the specific ticket channel instead.",
          ephemeral: true,
        };
      }
      if (!found) {
        return {
          content: "Couldn't find an open incident with that ticket number filed against you.",
          ephemeral: true,
        };
      }
      incident = found;
    }

    const supabase = createAdminClient();
    let accusedDiscordId: string | undefined;
    if (incident.accused_driver_id) {
      const { data: accusedDriver } = await supabase
        .schema("pitboss")
        .from("drivers")
        .select("discord_id")
        .eq("id", incident.accused_driver_id)
        .maybeSingle();
      accusedDiscordId = accusedDriver?.discord_id;
    }

    if (!incident.accused_driver_id || !accusedDiscordId || accusedDiscordId !== ctx.discordUserId) {
      return {
        content: "Only the driver named in this incident can submit a defense.",
        ephemeral: true,
      };
    }

    if (incident.ticket_closed_at) {
      return {
        content: "This ticket is already closed — ask a steward to reopen it if you still need to respond.",
        ephemeral: true,
      };
    }

    // Narrowed copies for use inside the (possibly deferred) closure below.
    const target = incident;
    const accusedDriverId = incident.accused_driver_id;

    const run = async (): Promise<{ content: string }> => {
      // Copy an attached file into storage first; if that fails, nothing
      // has been saved yet, so the driver can simply try again.
      let storedFilePath: string | null = null;
      if (evidenceAttachment) {
        const copied = await copyDiscordAttachmentToStorage({
          incidentId: target.id,
          party: "accused",
          url: evidenceAttachment.url,
          filename: evidenceAttachment.filename,
          contentType: evidenceAttachment.contentType,
        });
        if ("error" in copied) {
          return {
            content: `${copied.error} Your response wasn't saved — try again, or paste a link in \`evidence\` instead.`,
          };
        }
        storedFilePath = copied.path;
      }

      const update: Record<string, unknown> = {
        accused_response: responseText,
        accused_response_at: new Date().toISOString(),
      };
      if (evidenceLink) {
        update.accused_evidence_urls = [evidenceLink];
      }

      const { error } = await supabase
        .schema("pitboss")
        .from("incidents")
        .update(update)
        .eq("id", target.id);

      if (error) {
        console.error("[steward_respond] update failed:", error);
        return { content: `Couldn't save your response: ${error.message}` };
      }

      let evidenceWarning = "";
      let fileUrl: string | null = null;
      if (storedFilePath) {
        const recorded = await recordIncidentEvidence({
          incidentId: target.id,
          party: "accused",
          source: "upload",
          url: storedFilePath,
          label: evidenceAttachment?.filename ?? null,
          addedByDriverId: accusedDriverId,
          addedByRole: "accused",
        });
        if ("error" in recorded) {
          evidenceWarning =
            " ⚠ Your file was uploaded but couldn't be linked to the incident — tell a steward so they can look into it.";
        } else {
          fileUrl = await resolveEvidenceUrl(storedFilePath, "upload");
        }
      }

      const defenseMessage = [
        `**Defense submitted by <@${ctx.discordUserId}>:**`,
        responseText,
        ...formatEvidenceLines(evidenceLink, fileUrl ?? undefined).map((l) =>
          l.replace(/^- /, "POV — ")
        ),
      ]
        .filter(Boolean)
        .join("\n");

      // Always post to the incident's actual ticket channel (not
      // ctx.channelId) since this may have been submitted from a
      // different channel or a DM. Let the driver know where it landed
      // if that's not where they typed the command.
      let confirmationNote = "";
      if (target.ticket_channel_id) {
        await postTicketMessage(target.ticket_channel_id, defenseMessage);
        if (target.ticket_channel_id !== ctx.channelId) {
          confirmationNote = ` It's been posted in <#${target.ticket_channel_id}>.`;
        }
      } else {
        confirmationNote =
          " No ticket channel is linked to this incident yet, so it wasn't posted anywhere — a steward can still see it on the incident record.";
      }

      return {
        content: `Your response has been recorded.${confirmationNote}${evidenceWarning}`,
      };
    };

    // Copying an attachment can outlast Discord's 3s ACK window, so defer
    // whenever a file is attached. Link-only responses answer inline.
    if (evidenceAttachment) {
      return { defer: true, ephemeral: true, background: run };
    }
    const result = await run();
    return { ...result, ephemeral: true };
  },
  { leagueOptional: true }
);

registerCommand("steward_analyse", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    return {
      content: await notLinkedMessage(leagueId, channelId),
      ephemeral: true,
    };
  }

  // A run costs a worker round trip (image pass + video pass + verdict), and
  // ai_analysed_at only moves when it succeeds, so a parse failure used to
  // leave the ticket open to repeat taps that each spent the calls again.
  if (!claimAnalyseRun(incident.id, null)) {
    return {
      content: "AI analysis was just run — wait a moment and try again.",
      ephemeral: true,
    };
  }

  return {
    defer: true,
    ephemeral: false,
    background: async () => {
      const supabase = createAdminClient();

      const { data: fullIncident, error: fetchErr } = await supabase
        .schema("pitboss")
        .from("incidents")
        .select(
          "incident_type, description, season, round, lap, league_id, evidence_urls, accused_response, accused_evidence_urls, ticket_transcript"
        )
        .eq("id", incident.id)
        .single();

      if (fetchErr || !fullIncident) {
        return { content: "Couldn't load the incident details for analysis." };
      }

      const { reporter: reporterEvidence, accused: accusedEvidence } =
        await getIncidentEvidence(
          supabase,
          incident.id,
          fullIncident.evidence_urls ?? [],
          fullIncident.accused_evidence_urls ?? []
        );

      const transcript =
        fullIncident.ticket_transcript ?? (await buildTicketTranscript(channelId));

      const appBaseUrl = resolveAppBaseUrl();
      if (!appBaseUrl) {
        return {
          content:
            "AI analysis is unavailable right now — the app URL isn't configured on this deployment. Ping the commissioner.",
        };
      }

      const llmRes = await fetch(`${appBaseUrl}/api/pitboss/llm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-PitBoss-Key": process.env.PITBOSS_INTERNAL_KEY ?? "",
        },
        body: JSON.stringify({
          action: "steward",
          league: fullIncident.league_id,
          fetch_regulations: true,
          incident: {
            incident_type: fullIncident.incident_type,
            description: fullIncident.description,
            season: fullIncident.season,
            round: fullIncident.round,
            lap: fullIncident.lap,
            league_id: fullIncident.league_id,
            reporter_evidence: reporterEvidence,
            accused_response: fullIncident.accused_response ?? null,
            accused_evidence: accusedEvidence,
            ticket_transcript: transcript ?? null,
          },
        }),
      });

      if (!llmRes.ok) {
        console.error("[steward_analyse] LLM call failed:", llmRes.status, await llmRes.text());
        return { content: "AI analysis failed — try again shortly." };
      }

      const ai = await llmRes.json();
      const suggestion = ai.suggestion ?? {};

      // The worker answers { verdict: "inconclusive", confidence: "low",
      // parse_error: true, raw } when the model's output is not valid JSON.
      // Saving that would put a fake 30%-confidence inconclusive ruling on the
      // incident, so say what actually happened and leave the incident alone.
      if (suggestion.parse_error) {
        console.error("[steward_analyse] unparseable model output", {
          model: ai.model ?? "unknown",
          raw: String(suggestion.raw ?? "").slice(0, 500),
        });
        return {
          content: [
            "**AI Steward Analysis failed**",
            "The model returned output that could not be read, so no verdict was produced and nothing was saved to this incident.",
            ai.video_status?.not_reviewed
              ? "_Note: the evidence video(s) could not be reviewed on this run._"
              : null,
            "Re-run `/steward analyse`, or rule the incident with `/steward verdict`.",
          ]
            .filter(Boolean)
            .join("\n"),
        };
      }

      const confidenceMap: Record<string, number> = {
        high: 0.9,
        medium: 0.6,
        low: 0.3,
      };

      const pointsMin = suggestion.pp_recommendation?.min ?? 0;
      const pointsMax = suggestion.pp_recommendation?.max ?? pointsMin;
      const confidenceLabel: string = suggestion.confidence ?? "unknown";
      const confidenceScore = confidenceMap[confidenceLabel] ?? 0.5;

      const { error: updateErr } = await supabase
        .schema("pitboss")
        .from("incidents")
        .update({
          ai_verdict: suggestion.verdict ?? null,
          ai_penalty: suggestion.steward_notes ?? null,
          ai_points: pointsMin,
          ai_time_penalty_seconds: timePenaltySecondsValue(suggestion.time_penalty_seconds),
          ai_reasoning: suggestion.reasoning ?? null,
          ai_confidence: confidenceScore,
          ai_articles: suggestion.cited_articles ?? [],
          ai_model: ai.model ?? "unknown",
          ai_analysed_at: new Date().toISOString(),
        })
        .eq("id", incident.id);

      if (updateErr) {
        console.error("[steward_analyse] update failed:", updateErr);
        return { content: `AI analysis ran, but saving the result failed: ${updateErr.message}` };
      }

      const verdict = suggestion.verdict ?? "No verdict returned";
      const stewardNotes = suggestion.steward_notes ?? "None provided";
      const reasoning = suggestion.reasoning ?? "No reasoning provided";
      const articles: string[] = suggestion.cited_articles ?? [];
      const pointsRange =
        pointsMin === pointsMax ? `${pointsMin}` : `${pointsMin}–${pointsMax}`;

      const imageNote = ai.image_analysis
        ? `\n_${ai.image_analysis.image_count} evidence image(s) reviewed._`
        : null;

      const totalEvidenceCount = reporterEvidence.length + accusedEvidence.length;
      // pitboss-proxy runs a real video-description pass (direct video
      // files, or webpage links resolved via og:video / the video resolver)
      // and reports it back as ai.video_analysis, exactly parallel to
      // ai.image_analysis. When it can't watch a video it also returns
      // ai.video_status.reasons (e.g. "resolver http 502", "no direct video
      // tag on medal.tv", "video model pass failed"). Show those so a
      // steward can see WHY a video wasn't analysed instead of guessing.
      const nonImageCount = [...reporterEvidence, ...accusedEvidence].filter(
        (e) => !/\.(png|jpe?g|gif|webp)(\?.*)?$/i.test(e.url.split("?")[0])
      ).length;
      const videoReasons: string[] = (ai.video_status?.reasons ?? []).map(
        (r: string) => String(r).slice(0, 150)
      );
      const videoNote = ai.video_analysis
        ? `\n_${ai.video_analysis.video_count} evidence video(s) reviewed._`
        : nonImageCount > 0
          ? `\n_${nonImageCount} video/link evidence item(s) noted but not visually analyzed._${
              videoReasons.length > 0
                ? `\nWhy: ${videoReasons.slice(0, 4).join("; ")}`
                : ""
            }`
          : null;

      const lines = [
        `**AI Steward Analysis**`,
        `Verdict: ${verdict}`,
        `Suggested penalty points: ${pointsRange}`,
        `Suggested time penalty: ${formatTimePenaltySeconds(suggestion.time_penalty_seconds)}`,
        `Confidence: ${confidenceLabel} (${Math.round(confidenceScore * 100)}%)`,
        articles.length ? `Articles: ${articles.join(", ")}` : null,
        totalEvidenceCount > 0 ? `Evidence items considered: ${totalEvidenceCount}` : null,
        `\n${stewardNotes}`,
        `\n${reasoning}`,
        imageNote,
        videoNote,
        `\nUse \`/steward verdict\` to submit the final ruling.`,
      ].filter(Boolean);

      return { content: lines.join("\n") };
    },
  };
});

registerCommand("steward_verdict", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }
  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "This command must be used in a server.", ephemeral: true };
  }

  const denied = await requireSteward({
    guildId,
    leagueId,
    memberRoles: ctx.memberRoles,
    memberPermissions: ctx.memberPermissions,
  });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    return {
      content: await notLinkedMessage(leagueId, channelId),
      ephemeral: true,
    };
  }

  const verdict = ctx.options.verdict as string;
  const penalty = ctx.options.penalty as string | undefined;
  const penaltyPoints = (ctx.options.points as number) ?? 0;
  const stewardNotes = ctx.options.notes as string | undefined;
  const overrideReason = ctx.options.override_reason as string | undefined;

  // Time, position and grid penalties only mean something on a guilty
  // verdict (same rule as the web resolve route). On any other verdict they
  // are stored as zero and the steward is told they were ignored.
  const isGuilty = verdict.trim().toLowerCase() === "guilty";
  const rawTime = (ctx.options.time_penalty_seconds as number | undefined) ?? 0;
  const rawDrop = (ctx.options.position_drop as number | undefined) ?? 0;
  const rawGridPlaces = (ctx.options.grid_penalty_places as number | undefined) ?? 0;
  const rawGridBack = (ctx.options.grid_penalty_back as boolean | undefined) ?? false;
  const timeSecs = isGuilty ? rawTime : 0;
  const posDrop = isGuilty ? rawDrop : 0;
  const gridPlaces = isGuilty ? rawGridPlaces : 0;
  const gridBack = isGuilty ? rawGridBack : false;
  const ignoredExtras = !isGuilty && (rawTime > 0 || rawDrop > 0 || rawGridPlaces > 0 || rawGridBack);

  const resolverId = await getOrCreateDriverId(ctx.discordUserId);
  const supabase = createAdminClient();

  const { data: updated, error } = await supabase
    .schema("pitboss")
    .from("incidents")
    .update({
      verdict,
      penalty: penalty ?? null,
      penalty_points: penaltyPoints,
      time_penalty_seconds: timeSecs,
      position_drop: posDrop,
      grid_penalty_places: gridPlaces,
      grid_penalty_back: gridBack,
      steward_notes: stewardNotes ?? null,
      override_reason: overrideReason ?? null,
      status: "resolved",
      resolved_by: resolverId,
      resolved_at: new Date().toISOString(),
    })
    .eq("id", incident.id)
    .select()
    .single();

  if (error || !updated) {
    console.error("[steward_verdict] update failed:", error);
    return {
      content: `Couldn't save the verdict: ${error?.message ?? "unknown error"}`,
      ephemeral: true,
    };
  }

  const ledgerRows = updated.accused_driver_id
    ? buildIncidentLedgerRows({
        driverId: updated.accused_driver_id,
        leagueId: updated.league_id,
        incidentId: incident.id,
        issuedBy: resolverId,
        issuedAt: new Date().toISOString(),
        reason: `${verdict} — ${penalty ?? "Penalty issued"}`,
        season: updated.season,
        round: updated.round,
        points: penaltyPoints,
        timeSeconds: timeSecs,
        gridPlaces,
        gridBack,
      })
    : [];

  if (ledgerRows.length > 0) {
    const { error: ledgerError } = await supabase
      .schema("pitboss")
      .from("penalty_ledger")
      .insert(ledgerRows);

    if (ledgerError) {
      console.error("[steward_verdict] penalty_ledger insert failed:", ledgerError);
    }
  }

  // Position drop: move the driver down the classification and re-point
  // standings. A failure here does not undo the ruling; the steward gets a
  // note instead.
  let resultsNote: string | undefined;
  if (posDrop > 0 && updated.accused_driver_id) {
    try {
      const outcome = await applyPositionDrop(supabase, updated, posDrop);
      resultsNote = outcome.applied
        ? `Results updated: driver moved down ${posDrop} place${posDrop === 1 ? "" : "s"}.`
        : outcome.note;
    } catch (err) {
      console.error("[steward_verdict] position drop failed:", err);
      resultsNote = "Verdict saved, but the results couldn't be updated. Check this round's results by hand.";
    }
  }

  // Time penalty: add the seconds to the round's race time. The ledger row is
  // claimed with served_at, so re-running the verdict can't add them again.
  if (timeSecs > 0 && updated.accused_driver_id) {
    try {
      const outcome = await applyTimePenalty(supabase, updated, timeSecs);
      const line = outcome.applied
        ? `Results updated: +${timeSecs}s added to the race time.`
        : outcome.note;
      resultsNote = [resultsNote, line].filter(Boolean).join(" ") || undefined;
    } catch (err) {
      console.error("[steward_verdict] time penalty failed:", err);
      resultsNote = [
        resultsNote,
        "Verdict saved, but the time penalty couldn't be added to the result. Check this round's results by hand.",
      ].filter(Boolean).join(" ");
    }
  }

  const extraPenaltyLines = [
    timeSecs > 0 ? `+${timeSecs}s time penalty` : null,
    posDrop > 0 ? `${posDrop}-place position drop` : null,
    gridPlaces > 0 ? `${gridPlaces}-place grid penalty` : null,
    gridBack ? "back-of-grid start" : null,
  ].filter(Boolean);

  await postTicketMessage(
    channelId,
    [
      `**Verdict:** ${verdict}`,
      penalty ? `**Penalty:** ${penalty}${penaltyPoints ? ` (${penaltyPoints} pts)` : ""}` : null,
      extraPenaltyLines.length ? `**Sporting penalties:** ${extraPenaltyLines.join(", ")}` : null,
      stewardNotes ? `**Notes:** ${stewardNotes}` : null,
      overrideReason ? `**Override reason:** ${overrideReason}` : null,
    ]
      .filter(Boolean)
      .join("\n")
  );

  // Announce in the division's incident channel straight away.
  await announceVerdict(incident.id, { skipChannelId: channelId });

  const replyLines = [
    "Verdict recorded and posted to the ticket.",
    ignoredExtras ? "Time, position and grid penalties were ignored because the verdict isn't \"guilty\"." : null,
    resultsNote ?? null,
  ].filter(Boolean);

  return { content: replyLines.join("\n"), ephemeral: false };
});

registerCommand("steward_assign", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }

  const denied = await requireHeadSteward({ leagueId, discordUserId: ctx.discordUserId });
  if (denied) return { content: denied, ephemeral: true };

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    return {
      content: await notLinkedMessage(leagueId, channelId),
      ephemeral: true,
    };
  }
  if (incident.ticket_closed_at) {
    return {
      content: "This ticket is closed — reopen it before reassigning.",
      ephemeral: true,
    };
  }

  const targetUserId = ctx.options.steward as string | undefined;
  if (!targetUserId) {
    return { content: "No steward specified.", ephemeral: true };
  }

  const supabase = createAdminClient();

  const { data: targetDriver } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", targetUserId)
    .maybeSingle();

  if (!targetDriver) {
    return {
      content:
        "That user doesn't have a driver record yet — they need to interact with the bot once first.",
      ephemeral: true,
    };
  }

  const { data: targetRole } = await supabase
    .schema("pitboss")
    .from("driver_leagues")
    .select("is_steward")
    .eq("driver_id", targetDriver.id)
    .eq("league_id", leagueId)
    .maybeSingle();

  if (!targetRole?.is_steward) {
    return { content: "That user isn't a steward in this league.", ephemeral: true };
  }

  const assignerDriverId = await getOrCreateDriverId(ctx.discordUserId);

  const { error } = await supabase
    .schema("pitboss")
    .from("incidents")
    .update({
      assigned_steward_id: targetDriver.id,
      assigned_by: assignerDriverId,
      assigned_at: new Date().toISOString(),
      help_requested: false,
      help_requested_at: null,
      help_notes: null,
    })
    .eq("id", incident.id);

  if (error) {
    console.error("[steward_assign] update failed:", error);
    return { content: `Couldn't assign the ticket: ${error.message}`, ephemeral: true };
  }

  const username = ctx.resolvedUsers[targetUserId]?.username ?? targetUserId;
  await postTicketMessage(
    channelId,
    `📋 This ticket has been assigned to <@${targetUserId}> (${username}) by <@${ctx.discordUserId}>.`
  );

  return { content: `Assigned to ${username}.`, ephemeral: true };
});

registerCommand("steward_requesthelp", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league channel.", ephemeral: true };
  }
  const channelId = ctx.channelId;
  if (!channelId) {
    return { content: "This command must be run in a channel, not a DM.", ephemeral: true };
  }

  const incident = await findIncidentByChannel(leagueId, channelId);
  if (!incident) {
    return {
      content: await notLinkedMessage(leagueId, channelId),
      ephemeral: true,
    };
  }

  const assignedDiscordId = (incident as any).assigned_steward?.discord_id as
    | string
    | undefined;
  if (!assignedDiscordId || assignedDiscordId !== ctx.discordUserId) {
    return {
      content: "Only the steward this ticket is assigned to can request help.",
      ephemeral: true,
    };
  }
  if (incident.ticket_closed_at) {
    return { content: "This ticket is closed.", ephemeral: true };
  }

  const note = ctx.options.note as string | undefined;
  const supabase = createAdminClient();

  const { error } = await supabase
    .schema("pitboss")
    .from("incidents")
    .update({
      help_requested: true,
      help_requested_at: new Date().toISOString(),
      help_notes: note ?? null,
    })
    .eq("id", incident.id);

  if (error) {
    console.error("[steward_requesthelp] update failed:", error);
    return { content: `Couldn't flag this for help: ${error.message}`, ephemeral: true };
  }

  const { data: leagueConfig } = await supabase
    .schema("rise_os")
    .from("leagues")
    .select("discord_steward_role_id")
    .eq("id", leagueId)
    .maybeSingle();

  const rolePrefix = leagueConfig?.discord_steward_role_id
    ? `<@&${leagueConfig.discord_steward_role_id}> `
    : "";

  await postTicketMessage(
    channelId,
    [
      `🆘 ${rolePrefix}<@${ctx.discordUserId}> requested assistance on this ticket.`,
      note ? `> ${note}` : null,
    ]
      .filter(Boolean)
      .join("\n")
  );

  return { content: "Help requested — stewards have been pinged in the ticket.", ephemeral: true };
});
