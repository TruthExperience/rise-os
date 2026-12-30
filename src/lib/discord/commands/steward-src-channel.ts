// Records the channel where /steward report was run on the new incident, so
// ticket routing can pick that channel's division first.
//
// For the first announcement the channel is held in a pending map that
// resolveIncidentChannel reads while the report runs. After the handler
// replies, its ticket number is read from the reply and the channel is saved
// on the incident for later verdicts and transcripts.
import "./steward";
import { commandRegistry, registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { forgetReportChannel, rememberReportChannel } from "../incident-channel";

const original = commandRegistry.get("steward_report");

async function saveReportedChannel(
  leagueId: string | undefined,
  content: string,
  channelId: string | null | undefined
) {
  if (!leagueId || !channelId || !content) return;
  const match = content.match(/Incident \*\*(\d+)\*\* filed/);
  if (!match) return;
  const ticketNumber = parseInt(match[1], 10);
  const supabase = createAdminClient();

  const { error } = await supabase
    .schema("pitboss")
    .from("incidents")
    .update({ reported_channel_id: channelId })
    .eq("league_id", leagueId)
    .eq("ticket_number", ticketNumber)
    .is("reported_channel_id", null);
  if (error) {
    console.error("[steward-src-channel] save reported channel failed:", error);
  }
}

if (original) {
  registerCommand("steward_report", async (ctx) => {
    const { leagueId, discordUserId, channelId } = ctx;
    const remember = () => {
      if (leagueId && channelId) rememberReportChannel(leagueId, discordUserId, channelId);
    };
    const forget = () => {
      if (leagueId) forgetReportChannel(leagueId, discordUserId);
    };

    remember();
    let result;
    try {
      result = await original(ctx);
    } catch (err) {
      forget();
      throw err;
    }

    if ("defer" in result && result.defer) {
      // Attachment reports do their work in the background, after this
      // handler returns. Hold the channel again while that work runs.
      forget();
      const run = result.background;
      return {
        ...result,
        background: async () => {
          remember();
          try {
            const out = await run();
            await saveReportedChannel(leagueId, out.content, channelId);
            return out;
          } finally {
            forget();
          }
        },
      };
    }

    try {
      await saveReportedChannel(leagueId, result.content ?? "", channelId);
    } finally {
      forget();
    }
    return result;
  });
}
