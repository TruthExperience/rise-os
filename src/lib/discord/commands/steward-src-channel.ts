// Records the channel where /steward report was run on the new incident, so
// ticket routing can pick that channel's division first.
//
// Wrapping the registered handler keeps this out of the large steward.ts file:
// the wrapper calls the original report handler, reads the ticket number from
// its reply, and saves ctx.channelId on that incident.
import "./steward";
import { commandRegistry, registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";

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
    const result = await original(ctx);
    if ("defer" in result && result.defer) {
      const run = result.background;
      return {
        ...result,
        background: async () => {
          const out = await run();
          await saveReportedChannel(ctx.leagueId, out.content, ctx.channelId);
          return out;
        },
      };
    }
    await saveReportedChannel(ctx.leagueId, result.content ?? "", ctx.channelId);
    return result;
  });
}
