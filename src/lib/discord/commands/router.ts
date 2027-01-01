import { InteractionResponseType } from "discord-interactions";
import { waitUntil } from "@vercel/functions";
import { resolveLeagueFromGuild } from "../league-resolver";
import {
  commandRegistry,
  registerCommand,
  isLeagueOptional,
  type ResolvedDiscordUser,
  type ResolvedDiscordAttachment,
  type DeferredResponseFile,
} from "./registry";
import { syncMemberRoles } from "./roles";
import { syncGuildBotNickname } from "../bot-identity";
import { leagueBotName, whiteLabelBotName } from "../white-label";

registerCommand("ping", async (ctx) => ({
  content: `Pong. ${whiteLabelBotName(ctx.leagueName)} bot is alive.`,
  ephemeral: true,
}));

export { registerCommand };

const DISCORD_API_BASE = "https://discord.com/api/v10";

/**
 * Handles an APPLICATION_COMMAND interaction. Supports both flat
 * commands (/ping) and one level of subcommand (/roster view) by
 * building a dispatch key of "<command>" or "<command>_<subcommand>".
 */
export async function routeCommand(interaction: any) {
  const topLevelName: string = interaction.data?.name;
  const guildId: string | undefined = interaction.guild_id;
  const channelId: string | undefined = interaction.channel_id;
  const discordUserId: string =
    interaction.member?.user?.id ?? interaction.user?.id;
  const applicationId: string = interaction.application_id;
  const interactionToken: string = interaction.token;

  // Discord includes these directly on the interaction payload for any
  // command invoked in a guild. roles is an array of role ID strings;
  // permissions is a stringified bitfield already computed by Discord
  // (base role perms + channel overwrites), so no separate fetch needed.
  // Both are absent/empty in a DM, where there's no member/guild context.
  const memberRoles: string[] = interaction.member?.roles ?? [];
  const memberPermissions: string = interaction.member?.permissions ?? "0";

  let commandKey = topLevelName;
  let rawOptions: any[] = interaction.data?.options ?? [];
  if (rawOptions.length === 1 && rawOptions[0].type === 1) {
    commandKey = `${topLevelName}_${rawOptions[0].name}`;
    rawOptions = rawOptions[0].options ?? [];
  }

  const handler = commandRegistry.get(commandKey);
  if (!handler) {
    return respond(`Unknown command: /${topLevelName}`, true);
  }

  // A guildId is required to resolve a league at all — DMs have none.
  // Commands that can't function without a league still hard-fail here;
  // commands registered with { leagueOptional: true } (e.g. steward_respond,
  // timetrial_submit) are allowed through with league === null.
  const league = guildId ? await resolveLeagueFromGuild(guildId) : null;
  if (!league && !isLeagueOptional(commandKey)) {
    return respond(
      "This Discord server isn't linked to a league yet. Ask an admin to link it.",
      true
    );
  }

  // Keep this member's permission flags in step with their Discord roles
  // (per the league's /roles mappings) BEFORE the handler runs its own
  // permission check. Never throws; a failure here can't block the command.
  if (league && guildId) {
    await syncMemberRoles(league.id, discordUserId, memberRoles);
    // White-label the bot in this server: show the league name as its
    // nickname. Background it so a slow Discord call cannot delay replies.
    const nicknameWork = syncGuildBotNickname(guildId, leagueBotName(league)).catch(
      (err) => console.error("[discord] bot nickname sync failed:", err)
    );
    try {
      waitUntil(nicknameWork);
    } catch {
      // Outside a request context (e.g. a script) — let it finish on its own.
      void nicknameWork;
    }
  }

  const options: Record<string, unknown> = {};
  for (const opt of rawOptions) {
    options[opt.name] = opt.value;
  }

  const resolvedUsers: Record<string, ResolvedDiscordUser> = {};
  const rawResolvedUsers = interaction.data?.resolved?.users ?? {};
  for (const [id, user] of Object.entries(rawResolvedUsers) as [string, any][]) {
    resolvedUsers[id] = { id, username: user.username };
  }

  // Attachment options (type 11, e.g. steward report's evidence_file) come
  // back from Discord as just the attachment's snowflake ID in `options` —
  // the actual CDN url/filename/content type live in
  // interaction.data.resolved.attachments, keyed by that same ID. Resolved
  // the same way resolvedUsers is above, so handlers do
  // ctx.resolvedAttachments[ctx.options.evidence_file as string].
  const resolvedAttachments: Record<string, ResolvedDiscordAttachment> = {};
  const rawResolvedAttachments = interaction.data?.resolved?.attachments ?? {};
  for (const [id, att] of Object.entries(rawResolvedAttachments) as [string, any][]) {
    resolvedAttachments[id] = {
      id,
      url: att.url,
      filename: att.filename,
      contentType: att.content_type,
    };
  }

  try {
    const result = await handler({
      interactionId: interaction.id,
      guildId,
      channelId,
      leagueId: league?.id,
      leagueSlug: league?.slug,
      leagueName: leagueBotName(league),
      discordUserId,
      options,
      resolvedUsers,
      resolvedAttachments,
      memberRoles,
      memberPermissions,
    });

    // A handler can opt into deferral instead of answering inline (see
    // steward_analyse). We ACK Discord immediately with type 5, then run
    // the slow work via waitUntil() and PATCH the real result into the
    // original response once it resolves. waitUntil (from
    // @vercel/functions, not next/server's after()) is used because
    // after() only exists from Next.js 15.1+ — this project is on 14.2.3.
    // The background work may also hand back files (e.g. a rendered
    // report or image), in which case the followup PATCH is sent as
    // multipart/form-data instead of plain JSON.
    if ("defer" in result && result.defer) {
      const backgroundFn = result.background;

      const backgroundWork = (async () => {
        let final: { content: string; files?: DeferredResponseFile[] };
        try {
          final = await backgroundFn();
        } catch (err) {
          console.error(`[discord] /${commandKey} background failed:`, err);
          final = {
            content:
              "Something went wrong finishing that up. Try running the command again.",
          };
        }
        await patchOriginalResponse(
          applicationId,
          interactionToken,
          final.content,
          final.files
        );
      })();

      waitUntil(backgroundWork);

      return {
        type: InteractionResponseType.DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: result.ephemeral ? 64 : undefined,
        },
      };
    }

    return respond(result.content, result.ephemeral, result.embeds, result.components);
  } catch (err) {
    console.error(`[discord] /${commandKey} failed:`, err);
    return respond(
      "Something went wrong running that command. Try again, or ping the commissioner if it keeps failing.",
      true
    );
  }
}

/**
 * PATCHes the deferred followup message. Sends plain JSON when there
 * are no files (the original behavior, unchanged), or multipart/form-data
 * with a payload_json part plus one files[N] part per file when the
 * background work produced attachments. Discord's PATCH-original-response
 * endpoint accepts both content types, same as the initial webhook POST.
 */
async function patchOriginalResponse(
  applicationId: string,
  interactionToken: string,
  content: string,
  files?: DeferredResponseFile[]
) {
  const url = `${DISCORD_API_BASE}/webhooks/${applicationId}/${interactionToken}/messages/@original`;
  try {
    let res: Response;

    if (files && files.length > 0) {
      const form = new FormData();
      form.append(
        "payload_json",
        JSON.stringify({
          content,
          attachments: files.map((f, i) => ({ id: i, filename: f.filename })),
        })
      );
      files.forEach((f, i) => {
        // f.data is typed as Buffer | Uint8Array | ArrayBuffer, and both
        // Buffer and Uint8Array are generic over ArrayBufferLike (which
        // includes SharedArrayBuffer) in current @types/node — but
        // BlobPart only accepts a plain ArrayBuffer. At runtime this is
        // never actually a SharedArrayBuffer (attachment bytes always come
        // from a real ArrayBuffer), so this is a type-checker false
        // positive; the cast reflects that guarantee.
        const blob = new Blob([f.data as BlobPart], {
          type: f.contentType ?? "application/octet-stream",
        });
        form.append(`files[${i}]`, blob, f.filename);
      });
      // Do NOT set Content-Type manually — fetch derives the multipart
      // boundary from the FormData body itself.
      res = await fetch(url, { method: "PATCH", body: form });
    } else {
      res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
    }

    if (!res.ok) {
      console.error("[discord] followup PATCH failed:", res.status, await res.text());
    }
  } catch (err) {
    console.error("[discord] followup PATCH threw:", err);
  }
}

function respond(
  content: string | undefined,
  ephemeral = false,
  embeds?: Record<string, unknown>[],
  components?: Record<string, unknown>[]
) {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      content,
      flags: ephemeral ? 64 : undefined,
      embeds: embeds && embeds.length > 0 ? embeds : undefined,
      components: components && components.length > 0 ? components : undefined,
    },
  };
}

// Side-effect import: registers the roster_* commands.
import "./roster";
// Side-effect import: registers the kb_* commands.
import "./kb";
// Side-effect import: registers the steward_* commands.
import "./steward";
// Side-effect import: records the source channel on new steward reports.
import "./steward-src-channel";
// Side-effect import: registers the appeal_* commands.
import "./appeal";
// Side-effect import: registers the kick/ban/lockdown/endlockdown commands.
import "./moderation";
import "./dm";
// Side-effect import: registers the sign-driver/release-driver commands.
import "./driver";
// Side-effect import: registers the contract_* commands.
import "./contract";
// Side-effect import: registers the checkin/checkin-status/checkin-remind/
// checkin-create/generate-grid commands.
import "./checkin";
// Side-effect import: registers the division_* commands (create, list,
// assign, remove, link, delete).
import "./division";
// Side-effect import: registers /gamertags import.
import "./gamertags";
// Side-effect import: registers the cap_* commands.
import "./cap";
// Side-effect import: registers /wallet guide.
import "./wallet";
// Side-effect import: registers /marketplace browse, purchases and sales.
import "./marketplace";
// Side-effect import: registers the ddv_* and tp_view commands.
import "./ddv";
import "./steward-finalize";
// Side-effect import: registers the progression_* commands.
import "./progression";
// Side-effect import: registers the regression_* commands.
import "./regression";
// Side-effect import: registers the standings command.
import "./standings";
// Side-effect import: registers /game (game title, season and roster rules).
import "./game";
// Side-effect import: registers /packet (governance packet status).
import "./packet";
// Side-effect import: registers the dynasty_* commands (create, join, leave,
// info, members, add, remove, role).
import "./dynasty";
// Side-effect import: registers the teams_* commands (setup, list, assign,
// transfer, emoji).
import "./dynasty-teams";
// Side-effect import: registers the season_* commands (start, status) and
// /advance — the week and season state machine.
import "./season";
// Side-effect import: registers the week_* commands (show, post) — this week's
// matchups from the league's Rise OS fixtures.
import "./week";
// Side-effect import: registers the motion_* commands (SportsBoss governance).
import "./motion";
// Side-effect import: registers the scout_* commands (SportsBoss CFB 27 scouting).
import "./scout";
// Side-effect import: registers the draft_* commands (SportsBoss drafts).
import "./draft";
// Side-effect import: registers the /coach list and /coach profile commands.
import "./coach";
// Side-effect import: registers the development_* commands (player development).
import "./development";
// Side-effect import: registers the dispute_* commands (league dispute queue).
import "./dispute";
// Side-effect import: registers /commissioner-center and /advance-audit.
import "./commissioner-center";
import "./advance-audit";
// Side-effect import: registers the league_* commands (audit log, backups).
import "./league";
// Side-effect import: registers the matchup_* commands (game-time requests).
import "./matchup";
// Side-effect import: registers the notifications_* commands (announcements).
import "./notifications";
// Side-effect import: registers /panels refresh.
import "./panels";
// Side-effect import: registers /poll create.
import "./poll";
// Side-effect import: registers /reliability profile.
import "./reliability";
// Side-effect import: registers /reset-dynasty.
import "./reset-dynasty";
// Side-effect import: registers /season-schedule.
import "./season-schedule";
// Side-effect import: registers the teamnotifications_* commands.
import "./teamnotifications";
// Side-effect import: registers /import-screenshot.
import "./import-screenshot";
// Side-effect import: registers /week-control.
import "./week-control";
// Side-effect import: registers the weekly-ops_* commands.
import "./weekly-ops";
// Side-effect import: registers /awards review.
import "./awards";
// Side-effect import: registers the community_* commands.
import "./community";
// Side-effect import: registers the database-recovery_* commands.
import "./database-recovery";
// Side-effect import: registers the batch 4 dynasty_* subcommands (champion,
// coach-add, coach-remove, connection, gotw).
import "./dynasty-batch4";
// Side-effect import: registers the setup command.
import "./setup";
// Side-effect import: registers the results command.
import "./results";
// Side-effect import: registers the exam and cert commands.
import "./cert";
// Side-effect import: registers the signups_* commands (open, resume,
// status, list, close, test).
import "./signups";
// Side-effect import: registers the timetrial_* commands (submit,
// leaderboard). timetrial_submit must be registered with
// { leagueOptional: true } so it works from DMs.
import "./timetrial";
// Side-effect import: registers the members-sync command (syncs Discord
// server members into pitboss.drivers / driver_leagues).
import "./members-sync";
// Side-effect import: registers the calendar_* commands plus set-result,
// import-results and set-standings (owner season administration).
import "./season-admin";
// Side-effect import: wraps set-result and import-results to save
// cleanest_driver and award its points-table bonus.
import "./season-admin-cleanest";
// roles_* commands (map, unmap, list, sync) are registered by the named
// import of syncMemberRoles at the top of this file.
