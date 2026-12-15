// components/router.ts
import { InteractionResponseType } from "discord-interactions";
import { waitUntil } from "@vercel/functions";
import { createAdminClient } from "@/lib/supabase/server";
import { resolveLeagueFromGuild } from "../league-resolver";
import { checkDivisionMembership, getOrCreateDriver } from "../commands/checkin";
import {
  buildCheckinEmbed,
  buildCheckinComponents,
  buildCheckinContent,
  isCheckinLocked,
  fetchTeamLabels,
  fetchLeagueTeamNames,
  fetchTeamEmojiMarks,
  fetchDriverNames,
  groupedDiscordIds,
  CHECKIN_STATUSES,
  type CheckinStatus,
} from "../commands/checkin-embed";
import { buildCardUrl } from "../card-url";
import { checkinForm, fetchCardPng } from "../checkin-post";
// Clear and Manage live in their own module; only their two button prefixes
// are registered here, so the deferred status-button path above is untouched.
import { handleCheckinClear, handleCheckinManage } from "./checkin-manage";
import { handleAppealPromptComponent } from "../commands/appeal";
import {
  handleSignupButton,
  handleSignupModalSubmit,
  handleTestSignupModalSubmit,
} from "@/lib/discord-signups";

const DISCORD_API_BASE = "https://discord.com/api/v10";

/**
 * Single entry point for every MESSAGE_COMPONENT interaction (button
 * clicks, select menus, etc). Dispatches by custom_id prefix:
 *   - "checkin_btn:<postId>:<status>" -> handleCheckinButton
 *   - "appeal_prompt:<yes|no>:<incidentId>" -> handleAppealPrompt
 *   - "signup:<roundId>:<yes|no>" -> handleSignup (season signup DMs)
 *   - "signupteam:<roundId>:<rank>:<teamId|none>" -> handleSignup (team
 *     request taps after Sign Up)
 *   - "signuptest:<leagueId>:<seasonNumber>:<yes|no>:<0|1>" -> handleSignup
 *     (test invites from /signups test; Sign Up opens the details form,
 *     handled without any DB writes)
 *   - "signuptestteam:<leagueId>:<season>:<rank>:<picked>:<team|none>" ->
 *     handleSignup (team request taps in a test signup; no DB writes, no
 *     principal DMs)
 * Anything else falls through to a generic "not wired up" reply so
 * unknown components fail loudly instead of silently.
 *
 * NOTE: "signupteam:", "signuptest:" and "signuptestteam:" must each be listed
 * explicitly. None of them matches startsWith("signup:") because the
 * character after "signup" is not ":".
 */
export async function routeComponent(interaction: any) {
  const customId: string = interaction.data?.custom_id ?? "";

  if (customId.startsWith("checkin_btn:")) {
    return handleCheckinButton(interaction, customId);
  }

  if (customId.startsWith("checkin_clear:")) {
    return handleCheckinClear(interaction, customId);
  }

  if (customId.startsWith("checkin_manage:")) {
    return handleCheckinManage(interaction, customId);
  }

  if (customId.startsWith("appeal_prompt:")) {
    return handleAppealPrompt(interaction, customId);
  }

  if (
    customId.startsWith("signup:") ||
    customId.startsWith("signupteam:") ||
    customId.startsWith("signuptest:") ||
    customId.startsWith("signuptestteam:")
  ) {
    return handleSignup(interaction, customId);
  }

  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: { content: "This button isn't wired up yet.", flags: 64 },
  };
}

/**
 * Single entry point for every MODAL_SUBMIT interaction (forms opened by a
 * button). Dispatches by custom_id prefix:
 *   - "signupinfo:<roundId>" -> handleSignupModalSubmit (the details form that
 *     opens when a driver taps Sign Up)
 *   - "signuptestinfo:<leagueId>:<season>:<0|1>" -> handleTestSignupModalSubmit
 *     (the same form in a test invite; nothing is saved)
 * The response is type 7 (UPDATE_MESSAGE), which Discord allows for a form
 * that was opened from a button: it edits the invite DM in place.
 */
export async function routeModalSubmit(interaction: any) {
  const customId: string = interaction.data?.custom_id ?? "";

  if (customId.startsWith("signupinfo:")) {
    const discordUserId: string | undefined =
      interaction.member?.user?.id ?? interaction.user?.id;
    if (!discordUserId) return ephemeralError("Couldn't identify you for that action.");

    const result = await handleSignupModalSubmit(
      customId,
      discordUserId,
      interaction.data?.components ?? []
    );
    if (!result) return ephemeralError("Malformed signup form — ping the commissioner.");
    return result;
  }

  if (customId.startsWith("signuptestinfo:")) {
    const discordUserId: string | undefined =
      interaction.member?.user?.id ?? interaction.user?.id;
    if (!discordUserId) return ephemeralError("Couldn't identify you for that action.");

    const result = await handleTestSignupModalSubmit(
      customId,
      discordUserId,
      interaction.data?.components ?? [],
      interaction.message?.content ?? null
    );
    if (!result) return ephemeralError("Malformed test signup form — ping the commissioner.");
    return result;
  }

  return ephemeralError("This form isn't wired up yet.");
}

/**
 * Handles the Sign Up / No Thanks buttons on the season signup DMs sent
 * by sendPendingDms in src/lib/discord-signups.ts (Sign Up opens the details
 * form, answered by routeModalSubmit above), the team request taps
 * that follow Sign Up (custom_id prefix "signupteam:"), and the test
 * invites sent by sendTestSignup (custom_id prefixes "signuptest:" and
 * "signuptestteam:"). These clicks happen in a DM, so there is no
 * guild/member — Discord puts the clicker on interaction.user, which is why
 * the id lookup falls back to it.
 *
 * Answered inline (type 7, UPDATE_MESSAGE, or type 9 to open the form):
 * handleSignupButton is a few small Supabase queries and returns the
 * response body that edits the DM in place.
 */
async function handleSignup(interaction: any, customId: string) {
  const discordUserId: string | undefined =
    interaction.member?.user?.id ?? interaction.user?.id;

  if (!discordUserId) {
    return {
      type: InteractionResponseType.UPDATE_MESSAGE,
      data: { content: "Couldn't identify you for that action.", components: [] },
    };
  }

  const result = await handleSignupButton(customId, discordUserId);
  if (!result) {
    return ephemeralError("Malformed signup button — ping the commissioner.");
  }

  return result;
}

/**
 * Handles the Yes/No appeal buttons sent by tickets.ts's
 * sendAppealPromptDM. Deferred (type 6) rather than answered inline —
 * handleAppealPromptComponent does Supabase lookups plus, on "yes", a
 * full createAppealTicket() Discord channel-creation round trip, which
 * is the same class of slow work steward_analyse defers on the
 * commands side. Same waitUntil + PATCH-@original pattern as
 * patchOriginalResponse in commands/router.ts — components and
 * commands share the same webhooks/{app_id}/{token}/messages/@original
 * follow-up endpoint, so no new helper shape was needed, just reuse
 * of the pattern.
 */
async function handleAppealPrompt(interaction: any, customId: string) {
  const discordUserId: string =
    interaction.member?.user?.id ?? interaction.user?.id;
  const applicationId: string = interaction.application_id;
  const interactionToken: string = interaction.token;

  if (!discordUserId) {
    return {
      type: InteractionResponseType.UPDATE_MESSAGE,
      data: { content: "Couldn't identify you for that action.", components: [] },
    };
  }

  const backgroundWork = (async () => {
    let final: { content: string };
    try {
      final = await handleAppealPromptComponent(customId, discordUserId);
    } catch (err) {
      console.error("[discord] appeal_prompt background failed:", err);
      final = {
        content:
          "Something went wrong filing that appeal. Try `/appeal file` directly, or ping a steward.",
      };
    }
    await patchOriginalComponentMessage(applicationId, interactionToken, final.content);
  })();

  waitUntil(backgroundWork);

  // DEFERRED_UPDATE_MESSAGE (type 6): Discord shows the original DM
  // as-is (buttons momentarily still visible) until the PATCH below
  // lands. patchOriginalComponentMessage explicitly clears components
  // in that PATCH so the buttons still disappear once the real
  // content arrives — same end state as the synchronous UPDATE_MESSAGE
  // path, just not atomic with the ACK.
  return {
    type: InteractionResponseType.DEFERRED_UPDATE_MESSAGE,
  };
}

async function patchOriginalComponentMessage(
  applicationId: string,
  interactionToken: string,
  content: string
) {
  try {
    const res = await fetch(
      `${DISCORD_API_BASE}/webhooks/${applicationId}/${interactionToken}/messages/@original`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, components: [] }),
      }
    );
    if (!res.ok) {
      console.error(
        "[discord] appeal_prompt followup PATCH failed:",
        res.status,
        await res.text()
      );
    }
  } catch (err) {
    console.error("[discord] appeal_prompt followup PATCH threw:", err);
  }
}

// ── Interaction webhook ─────────────────────────────────────────────
// Re-rendering the card takes a dozen-plus database round trips. Doing that
// before answering Discord overruns its 3-second window on a cold start: the
// response is dropped and the driver sees "This interaction failed", while the
// row was already written — so the response was saved but never appeared on
// the card. A click is therefore acknowledged at once with
// DEFERRED_UPDATE_MESSAGE and the card is edited afterwards through the
// interaction webhook, which stays valid for 15 minutes.
function interactionWebhook(interaction: any): string | null {
  const applicationId = interaction.application_id;
  const token = interaction.token;
  if (!applicationId || !token) return null;
  return `${DISCORD_API_BASE}/webhooks/${applicationId}/${token}`;
}

/**
 * Edits the message the button belongs to (the deferred update). A FormData
 * body carries the card as an attachment; fetch sets its own content type.
 */
async function editOriginalMessage(interaction: any, body: Record<string, unknown> | FormData) {
  const hook = interactionWebhook(interaction);
  if (!hook) return;
  const isForm = body instanceof FormData;
  const res = await fetch(`${hook}/messages/@original`, {
    method: "PATCH",
    ...(isForm ? {} : { headers: { "Content-Type": "application/json" } }),
    body: isForm ? (body as FormData) : JSON.stringify(body),
  });
  if (!res.ok) {
    console.error("[checkin_btn] edit original failed:", res.status, await res.text());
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
    console.error("[checkin_btn] followup failed:", res.status, await res.text());
  }
}

async function handleCheckinButton(interaction: any, customId: string) {
  const [, postId, status] = customId.split(":");
  if (!postId || !CHECKIN_STATUSES.includes(status as CheckinStatus)) {
    return ephemeralError("Malformed check-in button — ping the commissioner.");
  }

  // Answer Discord first, do the work after — see interactionWebhook above.
  waitUntil(applyCheckinResponse(interaction, postId, status as CheckinStatus));
  return { type: InteractionResponseType.DEFERRED_UPDATE_MESSAGE };
}

async function applyCheckinResponse(
  interaction: any,
  postId: string,
  status: CheckinStatus
) {
  try {
    await saveCheckinResponse(interaction, postId, status);
  } catch (err) {
    console.error("[checkin_btn] unhandled failure:", err);
    await followupError(interaction, "Something went wrong saving your response — try again.");
  }
}

/** The work behind a click: save the response, then re-render the card. */
async function saveCheckinResponse(interaction: any, postId: string, status: CheckinStatus) {
  const guildId: string = interaction.guild_id;
  const discordUserId: string = interaction.member?.user?.id ?? interaction.user?.id;
  const username: string | undefined = interaction.member?.user?.username;

  const league = await resolveLeagueFromGuild(guildId);
  if (!league) {
    return followupError(interaction, "This server isn't linked to a PitBoss league.");
  }

  const supabase = createAdminClient();

  const { data: post, error: postError } = await supabase
    .schema("pitboss")
    .from("round_checkin_posts")
    .select(
      "id, round_id, division_id, weather_text, ping_delivery, race_time, track_override, country_override, flag_override"
    )
    .eq("id", postId)
    .maybeSingle();

  if (postError || !post) {
    console.error("[checkin_btn] post lookup failed:", postError);
    return followupError(interaction, "Couldn't find this check-in — it may have been removed.");
  }

  // Lockout: no responses (or clears) from 15 minutes before the race.
  // Checked live on every click so it holds even if the cron re-render
  // that greys out the buttons hasn't landed yet.
  if (isCheckinLocked(post.race_time)) {
    return followupError(
      interaction,
      "🔒 Check-in is locked — it closes 15 minutes before the race. Ask a steward if you need a change."
    );
  }

  const { data: division, error: divisionError } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select("division_code")
    .eq("id", post.division_id)
    .maybeSingle();

  if (divisionError || !division) {
    console.error("[checkin_btn] division lookup failed:", divisionError);
    return followupError(interaction, "Couldn't resolve the division for this check-in.");
  }

  const { data: round, error: roundError } = await supabase
    .schema("rise_os")
    .from("calendar_rounds")
    .select("id, name, round_number, circuit, country, flag_emoji, season_number")
    .eq("id", post.round_id)
    .maybeSingle();

  if (roundError || !round) {
    console.error("[checkin_btn] round lookup failed:", roundError);
    return followupError(interaction, "Couldn't resolve the round for this check-in.");
  }

  const driverResult = await getOrCreateDriver(discordUserId, username);
  if ("error" in driverResult) {
    return followupError(interaction, `Couldn't resolve your driver record: ${driverResult.error}`);
  }
  const driverId = driverResult.driver.id;

  // Buttons are scoped by the post, not the clicker: a driver who can see
  // another division's check-in must not file a response against it.
  const memberCheck = await checkDivisionMembership(
    driverId,
    league.id,
    post.division_id,
    division.division_code,
    { guildId, discordUserId }
  );
  if (!memberCheck.ok) {
    return followupError(interaction, memberCheck.message);
  }

  const { data: existing, error: existingError } = await supabase
    .schema("pitboss")
    .from("round_checkins")
    .select("status")
    .eq("round_id", post.round_id)
    .eq("driver_id", driverId)
    .maybeSingle();

  if (existingError) {
    console.error("[checkin_btn] existing-response lookup failed:", existingError);
    return followupError(interaction, `Something went wrong checking your current response: ${existingError.message}`);
  }

  if (existing && existing.status === status) {
    const { error: deleteError } = await supabase
      .schema("pitboss")
      .from("round_checkins")
      .delete()
      .eq("round_id", post.round_id)
      .eq("driver_id", driverId);

    if (deleteError) {
      console.error("[checkin_btn] deselect delete failed:", deleteError);
      return followupError(interaction, `Something went wrong clearing your response: ${deleteError.message}`);
    }
  } else {
    const { error: upsertError } = await supabase
      .schema("pitboss")
      .from("round_checkins")
      .upsert(
        {
          round_id: post.round_id,
          driver_id: driverId,
          league_id: league.id,
          division_id: post.division_id,
          status,
          checked_in_at: new Date().toISOString(),
          responded_via: "button",
        },
        { onConflict: "round_id,driver_id" }
      );

    if (upsertError) {
      console.error("[checkin_btn] upsert failed:", upsertError);
      return followupError(interaction, `Something went wrong saving your response: ${upsertError.message}`);
    }
  }

  const { data: checkins, error: checkinsError } = await supabase
    .schema("pitboss")
    .from("round_checkins")
    .select("status, drivers(discord_id)")
    .eq("round_id", post.round_id)
    .eq("division_id", post.division_id);

  if (checkinsError) {
    console.error("[checkin_btn] refetch failed:", checkinsError);
    return followupError(interaction, "Saved your response, but couldn't refresh the check-in list.");
  }

  const grouped: Partial<Record<CheckinStatus, string[]>> = {};
  for (const row of checkins ?? []) {
    const discordId = (row as any).drivers?.discord_id;
    const s = row.status as CheckinStatus;
    if (!discordId || !CHECKIN_STATUSES.includes(s)) continue;
    grouped[s] = grouped[s] ?? [];
    grouped[s]!.push(discordId);
  }

  const checkedInIds = groupedDiscordIds(grouped);
  const [teams, allTeams, teamEmoji, driverNames] = await Promise.all([
    fetchTeamLabels(league.id, checkedInIds),
    fetchLeagueTeamNames(league.id, division.division_code, round.season_number),
    // ensure: false — this runs inside the 3-second interaction window, so it
    // only reuses logo emoji the server already has and never uploads.
    fetchTeamEmojiMarks(league.id, division.division_code, round.season_number, { ensure: false }),
    fetchDriverNames(checkedInIds),
  ]);

  const cardUrl = buildCardUrl(
    {
      kind: "checkin",
      league_id: league.id,
      season: String(round.season_number ?? ""),
      round: round.id,
      division: division.division_code,
    },
    Date.now()
  );
  const embed = buildCheckinEmbed({
    round,
    divisionCode: division.division_code,
    post,
    grouped,
    teams,
    allTeams,
    teamEmoji,
    driverNames,
    cardUrl,
  });
  const components = buildCheckinComponents(post.id, post.race_time);

  // A plain attachment, not embed.image: Discord draws embeds in a box.
  const png = await fetchCardPng(cardUrl);
  await editOriginalMessage(
    interaction,
    png
      ? checkinForm({
          png,
          content: buildCheckinContent({ locked: isCheckinLocked(post.race_time) }),
          components,
        })
      : { embeds: [embed], components }
  );
}

function ephemeralError(content: string) {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: { content, flags: 64 },
  };
}
