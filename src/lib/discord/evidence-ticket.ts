// src/lib/discord/evidence-ticket.ts
//
// Puts incident evidence in the Discord ticket, not just the dashboard.
// Stewards work the channel, and evidence that only exists behind a login
// never reaches them: incident #36 had a clip added a minute after filing
// that the ticket never showed.
//
// The evidence POST route announces new evidence as it arrives. This module
// also backfills, so anything that slipped through still lands in the ticket:
// evidence added before that path existed, or an announce that hit a Discord
// hiccup. `pitboss.incident_evidence.ticket_posted_at` records what has
// already been announced, so nothing is posted twice.

import { createAdminClient } from "@/lib/supabase/server";
import { postTicketMessage } from "./tickets";
import {
  copyDiscordAttachmentToStorage,
  isDiscordCdnUrl,
  resolveEvidenceUrl,
  type EvidenceAddedByRole,
  type EvidenceParty,
} from "./evidence-storage";

type Supabase = ReturnType<typeof createAdminClient>;

// The sweep runs every five minutes, so it only needs to look a little way
// back. Older rows belong to tickets that were closed long ago, and posting
// into those would be noise rather than evidence.
const LOOKBACK_HOURS = 48;
// Leave brand-new evidence to the POST route, which announces it directly and
// would otherwise race the sweep into a duplicate message.
const GRACE_MS = 2 * 60 * 1000;
const MAX_PER_RUN = 5;
const ATTEMPT_LIMIT = MAX_PER_RUN * 2;

function addedByLabel(role: EvidenceAddedByRole): string {
  if (role === "steward") return "a steward";
  if (role === "reporter") return "the reporter";
  return "the accused";
}

/** The message posted in a ticket when evidence is added. */
export function evidenceTicketMessage(params: {
  party: EvidenceParty;
  addedByRole: EvidenceAddedByRole;
  label?: string | null;
  url: string;
}): string {
  const lines = [`📎 **Evidence added — ${params.party}** (by ${addedByLabel(params.addedByRole)})`];
  if (params.label) lines.push(`File: \`${params.label}\``);
  lines.push(`<${params.url}>`);
  return lines.join("\n");
}

/** Announces one piece of evidence in a ticket channel. */
export async function postEvidenceToTicket(params: {
  ticketChannelId: string;
  party: EvidenceParty;
  addedByRole: EvidenceAddedByRole;
  label?: string | null;
  url: string;
}): Promise<boolean> {
  return postTicketMessage(
    params.ticketChannelId,
    evidenceTicketMessage({
      party: params.party,
      addedByRole: params.addedByRole,
      label: params.label,
      url: params.url,
    }),
  );
}

/**
 * Marks evidence as announced. Called once the ticket has the item, so the
 * sweep never repeats it. Pass `party` when only one side was posted (an
 * incident ticket opens with the reporter's evidence only).
 */
export async function markIncidentEvidencePosted(
  supabase: Supabase,
  incidentId: string,
  party?: EvidenceParty,
): Promise<void> {
  let query = supabase
    .schema("pitboss")
    .from("incident_evidence")
    .update({ ticket_posted_at: new Date().toISOString() })
    .eq("incident_id", incidentId)
    .is("ticket_posted_at", null);
  if (party) query = query.eq("party", party);

  const { error } = await query;
  if (error) {
    console.error("[evidence-ticket] marking evidence as posted failed:", error);
  }
}

/** True when the incident still has a channel evidence can be posted into. */
function isLiveTicket(incident: { status: string | null } | undefined): boolean {
  return incident?.status === "open" || incident?.status === "under_review";
}

/**
 * Posts evidence that never reached its ticket. Run from the ticket sweep so
 * a missed clip shows up within a few minutes without anyone re-adding it.
 */
export async function postPendingEvidenceToTickets(
  supabase: Supabase,
): Promise<{ posted: number; skipped: number; failed: number }> {
  const now = Date.now();

  const { data: pending, error } = await supabase
    .schema("pitboss")
    .from("incident_evidence")
    .select("id, incident_id, party, source, url, label, added_by_role, created_at")
    .is("ticket_posted_at", null)
    .gte("created_at", new Date(now - LOOKBACK_HOURS * 60 * 60 * 1000).toISOString())
    .lte("created_at", new Date(now - GRACE_MS).toISOString())
    .order("created_at", { ascending: true })
    .limit(ATTEMPT_LIMIT);

  if (error) {
    console.error("[evidence-ticket] pending evidence fetch failed:", error);
    return { posted: 0, skipped: 0, failed: 0 };
  }
  if (!pending?.length) return { posted: 0, skipped: 0, failed: 0 };

  const incidentIds = Array.from(new Set(pending.map((row) => row.incident_id)));
  const { data: incidents, error: incidentError } = await supabase
    .schema("pitboss")
    .from("incidents")
    .select("id, ticket_channel_id, status")
    .in("id", incidentIds);

  if (incidentError) {
    console.error("[evidence-ticket] incident fetch failed:", incidentError);
    return { posted: 0, skipped: 0, failed: 0 };
  }

  const tickets = new Map((incidents ?? []).map((incident) => [incident.id, incident]));
  let posted = 0;
  let skipped = 0;
  let failed = 0;

  for (const row of pending) {
    if (posted + skipped >= MAX_PER_RUN) break;

    const incident = tickets.get(row.incident_id);
    const party = row.party as EvidenceParty;

    // Nothing to post into, or the ticket is closed. Marking these keeps them
    // from taking up the sweep's small budget on every run; when a ticket is
    // opened later, opening it posts the evidence itself.
    if (!incident?.ticket_channel_id || !isLiveTicket(incident)) {
      await markEvidencePosted(supabase, row.id);
      skipped += 1;
      continue;
    }

    let source = row.source as "upload" | "link";
    let storedUrl = row.url as string;
    let label = (row.label as string | null) ?? null;

    // A pasted Discord attachment link dies when its CDN token expires (about
    // a day), so keep a copy in the evidence bucket before announcing it — and
    // point the dashboard row at the copy while we're here.
    if (source === "link" && isDiscordCdnUrl(storedUrl)) {
      const filename = (() => {
        try {
          const last = new URL(storedUrl).pathname.split("/").pop() ?? "";
          return last ? decodeURIComponent(last) : undefined;
        } catch {
          return undefined;
        }
      })();
      const copied = await copyDiscordAttachmentToStorage({
        incidentId: row.incident_id,
        party,
        url: storedUrl,
        filename,
      });
      if ("path" in copied) {
        const nextLabel = label ?? filename ?? null;
        const { error: updateError } = await supabase
          .schema("pitboss")
          .from("incident_evidence")
          .update({ source: "upload", url: copied.path, label: nextLabel })
          .eq("id", row.id);
        if (updateError) {
          console.error("[evidence-ticket] evidence copy save failed:", updateError);
        } else {
          source = "upload";
          storedUrl = copied.path;
          label = nextLabel;
        }
      } else {
        // Keep the dead-on-arrival link rather than losing the evidence, and
        // try again next run in case the copy failure was transient.
        console.error("[evidence-ticket] attachment copy failed, posting link:", copied.error);
      }
    }

    const url = await resolveEvidenceUrl(storedUrl, source);
    if (!url) {
      failed += 1;
      continue;
    }

    const ok = await postEvidenceToTicket({
      ticketChannelId: incident.ticket_channel_id,
      party,
      addedByRole: row.added_by_role as EvidenceAddedByRole,
      label,
      url,
    });
    if (!ok) {
      console.error("[evidence-ticket] ticket post failed for evidence", row.id);
      failed += 1;
      continue;
    }

    await markEvidencePosted(supabase, row.id);
    posted += 1;
  }

  return { posted, skipped, failed };
}

/** Marks one evidence row as announced, so the sweep leaves it alone. */
export async function markEvidencePosted(supabase: Supabase, evidenceId: string): Promise<void> {
  const { error } = await supabase
    .schema("pitboss")
    .from("incident_evidence")
    .update({ ticket_posted_at: new Date().toISOString() })
    .eq("id", evidenceId);
  if (error) {
    console.error("[evidence-ticket] marking evidence", evidenceId, "failed:", error);
  }
}
