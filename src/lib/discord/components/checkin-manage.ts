// FILE: src/lib/discord/components/checkin-manage.ts
//
// The two extra check-in buttons: Clear and Manage.
//
//   checkin_clear:<postId>
//     Removes the clicker's own response. Same defer-then-edit pattern as the
//     status buttons in components/router.ts: Discord gets an ACK in the 3
//     second window and the card is edited afterwards through the interaction
//     webhook.
//
//   checkin_manage:<postId>                    first tap -> driver picker
//   checkin_manage:<postId>  (user select)     driver picked -> status buttons
//   checkin_manage:<postId>:<discordId>:<status>  apply on that driver's behalf
//
//   checkin_delete:<postId>                    first tap -> confirm delete
//   checkin_delete:<postId>:confirm            delete the card + responses
//   checkin_delete:<postId>:cancel             dismiss the prompt
//
// Delete removes the public check-in card from Discord and clears the stored
// post and every response for that round + division, so the round can be
// posted fresh with /checkin-create. Steward/admin only.
//
// Manage is steward/admin only. The picker replies ephemerally, so nothing is
// posted in the channel, and a steward can still change a response after the
// 15 minute lockout — that is the point of the button.
//
// The card message itself is re-rendered with the bot token, because the
// picker's interactions belong to the ephemeral message, not to the card.

import { InteractionResponseType } from "discord-interactions";
import { waitUntil } from "@vercel/functions";
import { createAdminClient } from "@/lib/supabase/server";
import { resolveLeagueFromGuild } from "../league-resolver";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { getOrCreateDriver } from "../commands/checkin";
import {
  buildCheckinEmbed,
  buildCheckinComponents,
  isCheckinLocked,
  roundLabel,
  CHECKIN_STATUSES,
  type CheckinStatus,
} from "../commands/checkin-embed";
import { loadCheckinCardData } from "../checkin-card-data";

const DISCORD_API_BASE = "https://discord.com/api/v10";

/** Same flags the slash commands treat as steward access. */
const ADMIN_FLAGS = [
  "is_owner",
  "is_co_owner",
  "is_commissioner",
  "is_team_principal",
  "is_head_steward",
  "is_steward",
] as const;

type PostRow = {
  id: string;
  round_id: string;
  division_id: string;
  discord_channel_id: string;
  discord_message_id: string | null;
  weather_text: string | null;
  ping_delivery: string | null;
  lineup_text: string | null;
  race_time: string | null;
  track_override: string | null;
  country_override: string | null;
  flag_override: string | null;
};

type RoundRow = {
  id: string;
  name: string;
  round_number: number | null;
  season_number: number | null;
  circuit: string | null;
  country: string | null;
  flag_emoji: string | null;
};

type DivisionRow = { id: string; division_code: string };

type PostContext = {
  post: PostRow;
  round: RoundRow;
  division: DivisionRow;
};

function ephemeral(content: string, components: unknown[] = []) {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: { content, flags: 64, ...(components.length ? { components } : {}) },
  };
}

function updateEphemeral(content: string, components: unknown[] = []) {
  return { type: InteractionResponseType.UPDATE_MESSAGE, data: { content, components } };
}

function interactionWebhook(interaction: any): string | null {
  const applicationId = interaction.application_id;
  const token = interaction.token;
  if (!applicationId || !token) return null;
  return `${DISCORD_API_BASE}/webhooks/${applicationId}/${token}`;
}

/** Edits the message the component belongs to (the deferred update). */
async function editOriginalMessage(interaction: any, body: Record<string, unknown>) {
  const hook = interactionWebhook(interaction);
  if (!hook) return;
  const res = await fetch(`${hook}/messages/@original`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error("[checkin_clear] edit original failed:", res.status, await res.text());
  }
}

/** Tells the clicker why nothing changed, without posting to the channel. */
async function followupError(interaction: any, content: string) {
  const hook = interactionWebhook(interaction);
  if (!hook) return;
  const res = await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, flags: 64 }),
  });
  if (!res.ok) {
    console.error("[checkin_manage] followup failed:", res.status, await res.text());
  }
}

async function loadPostContext(postId: string): Promise<PostContext | null> {
  const supabase = createAdminClient();
  const { data: post, error } = await supabase
    .schema("pitboss")
    .from("round_checkin_posts")
    .select(
      "id, round_id, division_id, discord_channel_id, discord_message_id, weather_text, ping_delivery, lineup_text, race_time, track_override, country_override, flag_override"
    )
    .eq("id", postId)
    .maybeSingle();

  if (error || !post) {
    console.error("[checkin_manage] post lookup failed:", error);
    return null;
  }

  const [{ data: round }, { data: division }] = await Promise.all([
    supabase
      .schema("rise_os")
      .from("calendar_rounds")
      .select("id, name, round_number, season_number, circuit, country, flag_emoji")
      .eq("id", (post as PostRow).round_id)
      .maybeSingle(),
    supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("id, division_code")
      .eq("id", (post as PostRow).division_id)
      .maybeSingle(),
  ]);

  if (!round || !division) {
    console.error("[checkin_manage] round or division missing for post", postId);
    return null;
  }
  return { post: post as PostRow, round: round as RoundRow, division: division as DivisionRow };
}

/** The card message body for one post, from live check-in data. */
async function cardBody(ctx: PostContext, leagueId: string) {
  const cardData = await loadCheckinCardData({
    leagueId,
    roundId: ctx.round.id,
    divisionId: ctx.division.id,
    seasonNumber: ctx.round.season_number,
  });
  const embed = buildCheckinEmbed({
    round: ctx.round,
    divisionCode: ctx.division.division_code,
    post: ctx.post,
    grouped: cardData.grouped,
    teams: cardData.teams,
    allTeams: cardData.allTeams,
    teamEmoji: cardData.teamEmoji,
    driverNames: cardData.driverNames,
    pending: cardData.pending,
    seriesName: cardData.seriesName,
    brandName: cardData.brandName,
    trackMapUrl: cardData.trackMapUrl,
  });
  // content: "" clears text left by an older build, which Discord drew as
  // link previews under the card.
  return {
    content: "",
    embeds: [embed],
    components: buildCheckinComponents(ctx.post.id, ctx.post.race_time),
  };
}

/** Re-renders the posted card after a steward change. */
async function refreshCardMessage(ctx: PostContext, leagueId: string) {
  const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
  if (!token) {
    console.error("[checkin_manage] PITBOSS_DISCORD_BOT_TOKEN not set");
    return;
  }
  if (!ctx.post.discord_message_id) return;
  const body = await cardBody(ctx, leagueId);
  const res = await fetch(
    `${DISCORD_API_BASE}/channels/${ctx.post.discord_channel_id}/messages/${ctx.post.discord_message_id}`,
    {
      method: "PATCH",
      headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) {
    console.error("[checkin_manage] card refresh failed:", res.status, await res.text());
  }
}

// ── Clear ──────────────────────────────────────────────────────────

/**
 * Clear removes the clicker's own response, exactly like tapping the same
 * status button twice. It is locked with the status buttons: after the
 * 15 minute lock, only a steward can change a response.
 */
export async function handleCheckinClear(interaction: any, customId: string) {
  const [, postId] = customId.split(":");
  if (!postId) return ephemeral("Malformed Clear button — ping the commissioner.");

  waitUntil(clearOwnResponse(interaction, postId));
  return { type: InteractionResponseType.DEFERRED_UPDATE_MESSAGE };
}

async function clearOwnResponse(interaction: any, postId: string) {
  try {
    const guildId: string = interaction.guild_id;
    const discordUserId: string = interaction.member?.user?.id ?? interaction.user?.id;
    const username: string | undefined = interaction.member?.user?.username;

    const league = await resolveLeagueFromGuild(guildId);
    if (!league) return followupError(interaction, "This server isn't linked to a league.");

    const ctx = await loadPostContext(postId);
    if (!ctx) return followupError(interaction, "Couldn't find this check-in — it may have been removed.");

    if (isCheckinLocked(ctx.post.race_time)) {
      return followupError(
        interaction,
        "🔒 Check-in is locked — it closes 15 minutes before the race. Ask a steward for a change."
      );
    }

    const driverResult = await getOrCreateDriver(discordUserId, username);
    if ("error" in driverResult) {
      return followupError(interaction, `Couldn't resolve your driver record: ${driverResult.error}`);
    }

    const supabase = createAdminClient();
    const { error } = await supabase
      .schema("pitboss")
      .from("round_checkins")
      .delete()
      .eq("round_id", ctx.post.round_id)
      .eq("driver_id", driverResult.driver.id);

    if (error) {
      console.error("[checkin_clear] delete failed:", error);
      return followupError(interaction, `Something went wrong clearing your response: ${error.message}`);
    }

    await editOriginalMessage(interaction, await cardBody(ctx, league.id));
  } catch (err) {
    console.error("[checkin_clear] unhandled failure:", err);
    await followupError(interaction, "Something went wrong clearing your response — try again.");
  }
}

// ── Manage (stewards) ──────────────────────────────────────────────

export async function handleCheckinManage(interaction: any, customId: string) {
  const parts = customId.split(":");
  const postId = parts[1];
  if (!postId) return ephemeral("Malformed Manage button — ping the commissioner.");

  const guildId: string | undefined = interaction.guild_id;
  const discordUserId: string | undefined =
    interaction.member?.user?.id ?? interaction.user?.id;
  if (!guildId || !discordUserId) {
    return ephemeral("Manage only works inside the league server.");
  }

  const league = await resolveLeagueFromGuild(guildId);
  if (!league) return ephemeral("This server isn't linked to a league.");

  const membership = await getLeagueMembership(discordUserId, league.id);
  if (!hasAnyFlag(membership, [...ADMIN_FLAGS])) {
    return ephemeral("Only stewards and admins can change another driver's response.");
  }

  // A user select sends its choice in data.values; the status buttons carry it
  // in the custom_id.
  const picked = (interaction.data?.values ?? [])[0] as string | undefined;
  const targetId = parts[2] ?? picked;
  const rawStatus = parts[3];

  if (targetId && rawStatus && CHECKIN_STATUSES.includes(rawStatus as CheckinStatus)) {
    return applyManagedResponse(interaction, postId, targetId, rawStatus as CheckinStatus, league.id);
  }
  if (targetId) return showStatusButtons(postId, targetId);
  return showDriverPicker(interaction, postId);
}

/** First tap and "pick another": a user select, answered in private. */
function showDriverPicker(interaction: any, postId: string) {
  const content = "Pick a driver, then choose their response. This stays private.";
  const components = [
    {
      type: 1,
      components: [
        {
          type: 5, // user select
          custom_id: `checkin_manage:${postId}`,
          placeholder: "Pick a driver",
          min_values: 1,
          max_values: 1,
        },
      ],
    },
    {
      type: 1,
      components: [
        {
          type: 2,
          style: 4, // danger (red)
          label: "Delete check-in",
          emoji: { name: "🗑️" },
          custom_id: `checkin_delete:${postId}`,
        },
      ],
    },
  ];
  // The public card has no ephemeral flag, so the first tap must CREATE the
  // private message; a later tap edits the one the steward already has.
  const inEphemeral = Boolean((interaction.message?.flags ?? 0) & 64);
  if (inEphemeral) return updateEphemeral(content, components);
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: { content, flags: 64, components },
  };
}

/** Second step: the picked driver gets three status buttons. */
function showStatusButtons(postId: string, targetId: string) {
  return updateEphemeral(`<@${targetId}> — choose their response.`, [
    {
      type: 1,
      components: CHECKIN_STATUSES.map((status) => ({
        type: 2,
        style: status === "confirmed" ? 3 : status === "declined" ? 4 : 1,
        label: status === "confirmed" ? "Confirmed" : status === "declined" ? "Declined" : "Reserve",
        custom_id: `checkin_manage:${postId}:${targetId}:${status}`,
      })),
    },
    {
      type: 1,
      components: [
        {
          type: 2,
          style: 2,
          label: "Pick another driver",
          custom_id: `checkin_manage:${postId}`,
        },
      ],
    },
  ]);
}

/** Third step: write the response and re-render the card. */
async function applyManagedResponse(
  interaction: any,
  postId: string,
  targetDiscordId: string,
  status: CheckinStatus,
  leagueId: string
) {
  const ctx = await loadPostContext(postId);
  if (!ctx) return updateEphemeral("Couldn't find this check-in — it may have been removed.");

  const driverResult = await getOrCreateDriver(targetDiscordId, undefined);
  if ("error" in driverResult) {
    return updateEphemeral(`Couldn't resolve that driver: ${driverResult.error}`);
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .schema("pitboss")
    .from("round_checkins")
    .upsert(
      {
        round_id: ctx.post.round_id,
        driver_id: driverResult.driver.id,
        league_id: leagueId,
        division_id: ctx.post.division_id,
        status,
        checked_in_at: new Date().toISOString(),
        responded_via: "manage",
      },
      { onConflict: "round_id,driver_id" }
    );

  if (error) {
    console.error("[checkin_manage] upsert failed:", error);
    return updateEphemeral(`Something went wrong saving that response: ${error.message}`);
  }

  // No lock check: stewards override after the lock by design.
  await refreshCardMessage(ctx, leagueId);

  return updateEphemeral(
    `✅ <@${targetDiscordId}> is now **${status}**. The card has been updated.`,
    [
      {
        type: 1,
        components: [
          {
            type: 2,
            style: 2,
            label: "Pick another driver",
            custom_id: `checkin_manage:${postId}`,
          },
        ],
      },
    ]
  );
}

// ── Delete (stewards) ──────────────────────────────────────────────

async function checkDeleteAdmin(
  interaction: any
): Promise<{ ok: true } | { message: string }> {
  const guildId: string | undefined = interaction.guild_id;
  const discordUserId: string | undefined =
    interaction.member?.user?.id ?? interaction.user?.id;
  if (!guildId || !discordUserId) {
    return { message: "Delete only works inside the league server." };
  }
  const league = await resolveLeagueFromGuild(guildId);
  if (!league) return { message: "This server isn't linked to a league." };
  const membership = await getLeagueMembership(discordUserId, league.id);
  if (!hasAnyFlag(membership, [...ADMIN_FLAGS])) {
    return { message: "Only stewards and admins can delete a check-in." };
  }
  return { ok: true };
}

export async function handleCheckinDelete(interaction: any, customId: string) {
  const [, postId, action] = customId.split(":");
  if (!postId) return ephemeral("Malformed Delete button — ping the commissioner.");

  const admin = await checkDeleteAdmin(interaction);
  if ("message" in admin) return ephemeral(admin.message);

  if (action === "cancel") return updateEphemeral("Check-in deletion cancelled.");

  if (action === "confirm") {
    waitUntil(deleteCheckinCard(interaction, postId));
    return { type: InteractionResponseType.DEFERRED_UPDATE_MESSAGE };
  }

  const ctx = await loadPostContext(postId);
  if (!ctx) return ephemeral("Couldn't find this check-in — it may have been removed.");

  const content =
    `Delete the check-in for **${roundLabel(ctx.round)}** — Division **${ctx.division.division_code}**?\n` +
    "This removes the card from Discord and clears every response for this round. It cannot be undone.";
  const components = [
    {
      type: 1,
      components: [
        {
          type: 2,
          style: 4, // danger (red)
          label: "Delete check-in",
          emoji: { name: "🗑️" },
          custom_id: `checkin_delete:${postId}:confirm`,
        },
        {
          type: 2,
          style: 2, // grey
          label: "Cancel",
          custom_id: `checkin_delete:${postId}:cancel`,
        },
      ],
    },
  ];

  const inEphemeral = Boolean((interaction.message?.flags ?? 0) & 64);
  if (inEphemeral) return updateEphemeral(content, components);
  return ephemeral(content, components);
}

async function deleteCheckinCard(interaction: any, postId: string) {
  try {
    const ctx = await loadPostContext(postId);
    if (!ctx) {
      await editOriginalMessage(interaction, {
        content: "This check-in was already removed.",
        components: [],
      });
      return;
    }

    const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
    if (!token) {
      console.error("[checkin_delete] PITBOSS_DISCORD_BOT_TOKEN not set");
      await editOriginalMessage(interaction, {
        content: "❌ Bot token is not set — the card was not deleted.",
        components: [],
      });
      return;
    }

    if (ctx.post.discord_message_id) {
      const res = await fetch(
        `${DISCORD_API_BASE}/channels/${ctx.post.discord_channel_id}/messages/${ctx.post.discord_message_id}`,
        { method: "DELETE", headers: { Authorization: `Bot ${token}` } }
      );
      if (!res.ok) {
        const text = await res.text();
        // 404 / 10008 = the message is already gone; clear the stale row.
        if (res.status !== 404 && !text.includes("10008")) {
          console.error("[checkin_delete] discord delete failed:", res.status, text);
          await editOriginalMessage(interaction, {
            content: `❌ Couldn't delete the Discord card (${res.status}). Nothing was changed — try again.`,
            components: [],
          });
          return;
        }
      }
    }

    const supabase = createAdminClient();
    const { error: checkinsError } = await supabase
      .schema("pitboss")
      .from("round_checkins")
      .delete()
      .eq("round_id", ctx.post.round_id)
      .eq("division_id", ctx.post.division_id);
    if (checkinsError) {
      console.error("[checkin_delete] checkins delete failed:", checkinsError);
      await editOriginalMessage(interaction, {
        content: `The card was deleted, but its responses could not be cleared: ${checkinsError.message}`,
        components: [],
      });
      return;
    }

    const { error: postError } = await supabase
      .schema("pitboss")
      .from("round_checkin_posts")
      .delete()
      .eq("id", postId);
    if (postError) {
      console.error("[checkin_delete] post delete failed:", postError);
      await editOriginalMessage(interaction, {
        content: `The card was deleted, but its stored record could not be removed: ${postError.message}`,
        components: [],
      });
      return;
    }

    await editOriginalMessage(interaction, {
      content: "🗑️ Check-in deleted — the card and its responses are removed.",
      components: [],
    });
  } catch (err) {
    console.error("[checkin_delete] unhandled failure:", err);
    await followupError(interaction, "Something went wrong deleting this check-in — try again.");
  }
}
