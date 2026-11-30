// src/lib/discord/commands/packet.ts
//
// /packet — the league's governance packet, graded against pitboss.rule_books
// exactly as /api/pitboss/admin/setup grades it on the web:
//   done     a document row exists and its PDF is uploaded
//   partial  the row exists but no PDF has been uploaded yet
//   todo     the document is missing from the packet entirely
//
// Optional `document` narrows the reply to one code (e.g. ROSTER).

import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import {
  buildGovernancePacket,
  evaluatePacket,
  type PacketStatus,
} from "@/lib/games/governance";

const ICON: Record<PacketStatus, string> = {
  done: "✅",
  partial: "⚠️",
  todo: "❌",
};

registerCommand("packet", async (ctx) => {
  if (!ctx.leagueId) {
    return { content: "Run this inside a league server.", ephemeral: true };
  }

  const db = createAdminClient();

  const { data: league, error: leagueError } = await db
    .schema("rise_os")
    .from("leagues")
    .select("id, name, sport")
    .eq("id", ctx.leagueId)
    .maybeSingle();

  if (leagueError) {
    return { content: `Couldn't read the league: ${leagueError.message}`, ephemeral: true };
  }
  if (!league) {
    return { content: "This server isn't linked to a league yet.", ephemeral: true };
  }

  const game = buildGovernancePacket(league.sport);

  const { data: rows, error } = await db
    .schema("pitboss")
    .from("rule_books")
    .select("id, document_code, document_url, title")
    .eq("league_id", ctx.leagueId);

  if (error) {
    return { content: `Couldn't read the rulebook: ${error.message}`, ephemeral: true };
  }

  const wanted =
    typeof ctx.options.document === "string"
      ? ctx.options.document.trim().toUpperCase()
      : null;

  let evaluated = evaluatePacket(game.documents, rows ?? []);

  if (wanted) {
    evaluated = evaluated.filter((doc) => doc.code === wanted);
    if (evaluated.length === 0) {
      return {
        content: `No document called \`${wanted}\`. Codes for this league: ${game.documents
          .map((doc) => `\`${doc.code}\``)
          .join(", ")}`,
        ephemeral: true,
      };
    }
  }

  const lines: string[] = [
    `${game.emoji} **${league.name}** — governance packet`,
    "",
  ];

  for (const doc of evaluated) {
    lines.push(`${ICON[doc.status]} **${doc.code}** · ${doc.title} — ${doc.detail}`);
    if (wanted && doc.status !== "done") {
      lines.push(`> ${doc.description}`);
    }
  }

  const published = evaluated.filter((doc) => doc.status === "done").length;
  const pending = evaluated.filter((doc) => doc.status === "partial").length;
  const missing = evaluated.filter((doc) => doc.status === "todo").length;

  lines.push(
    "",
    `**${published}/${evaluated.length} published**` +
      (pending ? ` · ${pending} awaiting a PDF` : "") +
      (missing ? ` · ${missing} missing` : ""),
  );

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (appUrl) {
    lines.push(`Upload or replace PDFs: ${appUrl}/league/${ctx.leagueId}/rules`);
  }

  // Keep under Discord's 2000-character content limit even for a full packet
  // plus descriptions.
  let content = lines.join("\n");
  if (content.length > 1950) content = `${content.slice(0, 1940)}…`;

  return { content, ephemeral: true };
});
