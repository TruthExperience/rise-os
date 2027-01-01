import { registerCommand } from "./registry";
import { createAdminClient } from "@/lib/supabase/server";
import { getLeagueMembership, hasAnyFlag } from "../permissions";
import { resolveDriverRole } from "../driver-role";
import { getOrCreateDriver } from "./checkin";

// /division create | list | assign | remove | link | sync | delete
//
// Divisions live in rise_os.league_divisions — the same table check-in
// already resolves against (resolveDivision / resolveDivisionByChannel in
// checkin.ts). Creating a division here is what makes check-in recognize
// it: /checkin-create takes the division code, and the check-in channel
// registered on the row scopes /checkin, /checkin-status, etc.
//
// Driver membership lives in pitboss.division_members (one active
// division per driver per league). Reserves live in
// pitboss.division_reserves (many divisions per driver allowed);
// pitboss.division_roster unions both with a `slot` column. pitboss and rise_os are separate
// PostgREST schemas, so there are NO cross-schema embeds anywhere in this
// file — every join is done as two queries and merged in memory.
//
// Column notes on rise_os.league_divisions:
//   discord_checkin_channel_id  -> the division's check-in text channel
//   discord_checkin_role_id     -> the division's Discord role
//   discord_category_id         -> the category holding the channel(s)

const DISCORD_API_BASE = "https://discord.com/api/v10";

// /checkin resolves the division from the channel it is run in, not from the
// caller's membership, so a check-in channel every driver can see and post in
// lets a driver file a check-in against another division. Channels this file
// creates therefore deny @everyone and let in only the division's role and the
// bot (a bot's user id is its application id). Bit 10 is View Channel; the
// role also needs Send Messages (11) and Read Message History (16).
const VIEW_CHANNEL = 1n << 10n;
const CHECKIN_CHANNEL_ALLOW = String((1n << 10n) | (1n << 11n) | (1n << 16n));

type ChannelOverwrite = { id: string; type: 0 | 1; allow?: string; deny?: string };

function checkinOverwrites(guildId: string, roleId: string | null, allow: string): ChannelOverwrite[] {
  // The guild id doubles as @everyone's role id.
  const overwrites: ChannelOverwrite[] = [{ id: guildId, type: 0, deny: String(VIEW_CHANNEL) }];
  if (roleId) overwrites.push({ id: roleId, type: 0, allow });
  const botId = process.env.PITBOSS_DISCORD_APPLICATION_ID;
  if (botId) overwrites.push({ id: botId, type: 1, allow });
  return overwrites;
}

const DIVISION_ADMIN_FLAGS = ["is_owner", "is_co_owner", "is_commissioner"] as const;

type DiscordResult =
  | { ok: true; data: any }
  | { ok: false; status: number; error: string };

// Discord limits role additions to about 10 requests per 10 seconds per guild.
// A division with a few dozen members needs more than one bucket, so every
// call waits out a rate-limited or exhausted bucket instead of returning 429
// as a failed role grant.
const MAX_RATE_LIMIT_RETRIES = 5;
const MAX_RATE_LIMIT_WAIT_MS = 30_000;
let discordRateLimitUntil = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function discordRequest(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body?: Record<string, unknown>
): Promise<DiscordResult> {
  const token = process.env.PITBOSS_DISCORD_BOT_TOKEN;
  if (!token) {
    return { ok: false, status: 0, error: "PITBOSS_DISCORD_BOT_TOKEN not set" };
  }

  for (let attempt = 0; ; attempt += 1) {
    const bucketWait = discordRateLimitUntil - Date.now();
    if (bucketWait > 0) await sleep(bucketWait);

    try {
      const res = await fetch(`${DISCORD_API_BASE}${path}`, {
        method,
        headers: {
          Authorization: `Bot ${token}`,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const responseText = res.status === 204 ? "" : await res.text();
      const resetAfterHeader = Number(res.headers.get("x-ratelimit-reset-after") ?? "");
      const remainingHeader = res.headers.get("x-ratelimit-remaining");

      if (res.status === 429) {
        let retryAfterMs = 1_000;
        try {
          const parsed = JSON.parse(responseText) as { retry_after?: number };
          if (typeof parsed.retry_after === "number" && parsed.retry_after > 0) {
            retryAfterMs = Math.ceil(parsed.retry_after * 1_000);
          }
        } catch {
          // Not JSON: keep the default wait.
        }
        const retryAfterHeader = Number(res.headers.get("retry-after") ?? "");
        if (Number.isFinite(retryAfterHeader) && retryAfterHeader > 0) {
          retryAfterMs = Math.max(retryAfterMs, Math.ceil(retryAfterHeader * 1_000));
        }
        if (Number.isFinite(resetAfterHeader) && resetAfterHeader > 0) {
          retryAfterMs = Math.max(retryAfterMs, Math.ceil(resetAfterHeader * 1_000));
        }
        const waitMs = Math.min(Math.max(retryAfterMs, 250) + 250, MAX_RATE_LIMIT_WAIT_MS);
        discordRateLimitUntil = Math.max(discordRateLimitUntil, Date.now() + waitMs);
        if (attempt < MAX_RATE_LIMIT_RETRIES) {
          await sleep(waitMs);
          continue;
        }
        return { ok: false, status: 429, error: responseText };
      }

      if (
        remainingHeader === "0" &&
        Number.isFinite(resetAfterHeader) &&
        resetAfterHeader > 0
      ) {
        discordRateLimitUntil = Math.max(
          discordRateLimitUntil,
          Date.now() + Math.ceil(resetAfterHeader * 1_000) + 100
        );
      }

      if (!res.ok) {
        return { ok: false, status: res.status, error: responseText };
      }
      const data = responseText ? JSON.parse(responseText) : null;
      return { ok: true, data };
    } catch (err) {
      return { ok: false, status: 0, error: String(err) };
    }
  }
}

/**
 * Grants the league's driver role to one member, pushing a line into `notes`
 * when the grant fails so the caller can show it instead of staying quiet.
 * A league with no unambiguous driver role grants nothing (see
 * resolveDriverRole) and says nothing: there is no role to report on.
 */
async function grantDriverRole(
  leagueId: string,
  guildId: string | undefined,
  discordUserId: string,
  notes: string[]
): Promise<void> {
  if (!guildId) return;
  const { roleId } = await resolveDriverRole(leagueId);
  if (!roleId) return;
  const res = await discordRequest(
    "PUT",
    `/guilds/${guildId}/members/${discordUserId}/roles/${roleId}`
  );
  if (!res.ok) {
    notes.push(
      `Couldn't grant the league driver role <@&${roleId}> (${res.status || res.error}) — does the bot have Manage Roles, above that role?`
    );
  }
}

async function isDivisionAdmin(discordUserId: string, leagueId: string) {
  const membership = await getLeagueMembership(discordUserId, leagueId);
  return hasAnyFlag(membership, [...DIVISION_ADMIN_FLAGS]);
}

// Division codes may contain spaces ("T1 F1 26"), so internal runs of
// whitespace collapse to one before the guard runs; the guard still caps a
// code at 12 characters of letters, numbers, "-", "_" and single spaces.
function cleanCode(raw: unknown): string | null {
  const code = String(raw ?? "").trim().replace(/\s+/g, " ").toUpperCase();
  return /^[A-Z0-9][A-Z0-9 _-]{0,11}$/.test(code) ? code : null;
}

function channelSlug(code: string) {
  return `${code.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-check-in`;
}

const DIVISION_COLUMNS =
  "id, league_id, division_code, division_name, series_label, discord_incident_channel_id, discord_transcript_channel_id, discord_checkin_channel_id, discord_checkin_role_id, discord_category_id, max_drivers, tier_order";

// F2 uses its own division role (W11: Friday Pitlane Drivers) as the driver
// role. Granting the league driver role on top would also hand F2 members the
// T1 check-in role (W11: Saturday pitlane drivers).
function isF2Division(d: { series_label?: string | null; division_code?: string | null }) {
  const series = String(d.series_label ?? "").trim().toUpperCase();
  if (series) return series === "F2";
  return String(d.division_code ?? "").trim().toUpperCase() === "F2";
}

// Every Discord role a division's drivers must hold: the division's own
// check-in role plus the league driver role, EXCEPT F2, whose own role is its
// driver role. T2 is an F1 division, so T2 members get both the T2 check-in
// role (W11: Thursday Pitlane Driver) and the league driver role (W11:
// Saturday pitlane drivers).
function divisionMemberRoleIds(
  d: { series_label?: string | null; division_code?: string | null; discord_checkin_role_id?: string | null },
  leagueDriverRoleId: string | null
): string[] {
  const ids: string[] = [];
  const own = String(d.discord_checkin_role_id ?? "").trim();
  if (own) ids.push(own);
  if (!isF2Division(d) && leagueDriverRoleId && !ids.includes(leagueDriverRoleId)) {
    ids.push(leagueDriverRoleId);
  }
  return ids;
}

// Grants a driver every role their division gives them (see
// divisionMemberRoleIds). Every /division assign path calls this, including a
// repeat assign, so a missing role is repaired instead of left behind.
async function grantDivisionRoles(
  guildId: string | undefined,
  discordUserId: string,
  division: { division_code?: string | null; series_label?: string | null; discord_checkin_role_id?: string | null },
  leagueId: string,
  notes: string[],
  missingRoleNote?: string
): Promise<void> {
  if (guildId) {
    if (division.discord_checkin_role_id) {
      const granted = await discordRequest(
        "PUT",
        `/guilds/${guildId}/members/${discordUserId}/roles/${division.discord_checkin_role_id}`
      );
      if (!granted.ok) {
        notes.push(
          `Couldn't grant the ${division.division_code} role ${grantRefusal(granted)} — is the driver in this server?`
        );
      }
    } else {
      notes.push(
        missingRoleNote ??
          `Division ${division.division_code} has no role linked yet (\`/division link\`), so they can't see its check-in channel.`
      );
    }
  }
  if (!isF2Division(division)) await grantDriverRole(leagueId, guildId, discordUserId, notes);
}

async function findDivision(leagueId: string, code: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select(DIVISION_COLUMNS)
    .eq("league_id", leagueId)
    .ilike("division_code", code)
    .maybeSingle();

  if (error) return { error: error.message } as const;
  if (!data) return { error: `No division "${code}" in this league.` } as const;
  return { division: data } as const;
}

async function countActiveMembers(divisionId: string) {
  const supabase = createAdminClient();
  const { count } = await supabase
    .schema("pitboss")
    .from("division_members")
    .select("id", { count: "exact", head: true })
    .eq("division_id", divisionId)
    .eq("active", true);
  return count ?? 0;
}

// ---------------------------------------------------------------------
// /division create
// ---------------------------------------------------------------------
registerCommand("division_create", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league server.", ephemeral: true };
  }
  if (!(await isDivisionAdmin(ctx.discordUserId, leagueId))) {
    return { content: "You don't have permission to create divisions.", ephemeral: true };
  }

  const code = cleanCode(ctx.options.code);
  if (!code) {
    return {
      content: "Division code must be 1-12 characters: letters, numbers, spaces, `-` or `_` (e.g. D1, T1 F1 26).",
      ephemeral: true,
    };
  }

  const guildId = ctx.guildId;
  const displayName = (ctx.options.name as string | undefined)?.trim() || code;
  const maxDrivers = ctx.options.max_drivers as number | undefined;
  const tierOrderInput = ctx.options.tier_order as number | undefined;
  const createDiscord = ctx.options.create_discord !== false; // default: yes

  if (createDiscord && !guildId) {
    return { content: "Can't create Discord role/channels outside a server.", ephemeral: true };
  }

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const existing = await findDivision(leagueId, code);
      if (!("error" in existing)) {
        return { content: `Division **${code}** already exists in this league. Use \`/division link\` to change its channel or role.` };
      }

      const supabase = createAdminClient();

      let tierOrder = tierOrderInput;
      if (tierOrder == null) {
        const { count } = await supabase
          .schema("rise_os")
          .from("league_divisions")
          .select("id", { count: "exact", head: true })
          .eq("league_id", leagueId);
        tierOrder = (count ?? 0) + 1;
      }

      let roleId: string | null = null;
      let categoryId: string | null = null;
      let channelId: string | null = null;
      const warnings: string[] = [];

      if (createDiscord && guildId) {
        const role = await discordRequest("POST", `/guilds/${guildId}/roles`, {
          name: displayName,
          mentionable: true,
        });
        if (!role.ok) {
          return { content: `Couldn't create the Discord role (${role.status}). Check the bot has Manage Roles. ${role.error}`.slice(0, 1800) };
        }
        roleId = role.data.id;

        const category = await discordRequest("POST", `/guilds/${guildId}/channels`, {
          name: displayName,
          type: 4,
          permission_overwrites: checkinOverwrites(guildId, roleId, String(VIEW_CHANNEL)),
        });
        if (!category.ok) {
          await discordRequest("DELETE", `/guilds/${guildId}/roles/${roleId}`);
          return { content: `Couldn't create the category (${category.status}). Check the bot has Manage Channels. ${category.error}`.slice(0, 1800) };
        }
        categoryId = category.data.id;

        const channel = await discordRequest("POST", `/guilds/${guildId}/channels`, {
          name: channelSlug(code),
          type: 0,
          parent_id: categoryId,
          permission_overwrites: checkinOverwrites(guildId, roleId, CHECKIN_CHANNEL_ALLOW),
        });
        if (!channel.ok) {
          await discordRequest("DELETE", `/channels/${categoryId}`);
          await discordRequest("DELETE", `/guilds/${guildId}/roles/${roleId}`);
          return { content: `Couldn't create the check-in channel (${channel.status}). ${channel.error}`.slice(0, 1800) };
        }
        channelId = channel.data.id;
      }

      const { error: insertError } = await supabase
        .schema("rise_os")
        .from("league_divisions")
        .insert({
          league_id: leagueId,
          division_code: code,
          division_name: displayName,
          discord_checkin_channel_id: channelId,
          discord_checkin_role_id: roleId,
          discord_category_id: categoryId,
          max_drivers: maxDrivers ?? null,
          tier_order: tierOrder,
        });

      if (insertError) {
        console.error("[division_create] insert failed:", insertError);
        // Roll back the Discord objects so we don't leave orphans behind.
        if (guildId) {
          if (channelId) await discordRequest("DELETE", `/channels/${channelId}`);
          if (categoryId) await discordRequest("DELETE", `/channels/${categoryId}`);
          if (roleId) await discordRequest("DELETE", `/guilds/${guildId}/roles/${roleId}`);
        }
        return { content: `Couldn't save the division: ${insertError.message}` };
      }

      const lines = [`Division **${code}** created${displayName !== code ? ` (${displayName})` : ""}.`];
      if (channelId) lines.push(`Check-in channel: <#${channelId}>`);
      if (roleId) lines.push(`Role: <@&${roleId}>`);
      if (maxDrivers) lines.push(`Max drivers: ${maxDrivers}`);
      if (!createDiscord) {
        lines.push("No Discord objects created. Use `/division link` to attach a channel and role before running `/checkin-create`.");
      } else {
        lines.push(`Next: \`/checkin-create division:${code}\` to post a check-in, and \`/division assign\` to add drivers.`);
      }
      lines.push(...warnings);
      return { content: lines.join("\n") };
    },
  };
});

// A refused grant is 403 (Manage Roles, or the bot's role below the one it
// grants) or 404 (no such member here, or the saved role id is gone), and
// Discord's message says which of the two it found missing.
function grantRefusal(res: { status: number; error: string }): string {
  let reason = "";
  try {
    reason = (JSON.parse(res.error) as { message?: string }).message ?? "";
  } catch {
    // Not JSON: the status is all there is to report.
  }
  return `(${[String(res.status), reason].filter(Boolean).join(" ")})`;
}

// Discord reports a member who is no longer in the server as 404 Unknown
// Member (code 10007). A 404 Unknown Role is a different problem and must not
// remove anyone from a division.
function isUnknownMember(res: { status: number; error: string }): boolean {
  if (res.status !== 404 || !res.error) return false;
  try {
    const parsed = JSON.parse(res.error) as { code?: number; message?: string };
    if (parsed.code === 10007) return true;
    if (typeof parsed.message === "string" && /unknown member/i.test(parsed.message)) return true;
  } catch {
    // Not JSON: fall back to the text below.
  }
  return /unknown member/i.test(res.error);
}

// Live roles for every human member of the guild, so a sync does not spend a
// role-edit request on someone who already holds the role. Returns null when
// Discord refuses the member list; the caller then grants without skipping.
async function fetchGuildMemberRoles(guildId: string): Promise<Map<string, string[]> | null> {
  const rolesByMember = new Map<string, string[]>();
  let after = "0";
  for (let page = 0; page < 10; page += 1) {
    const res = await discordRequest("GET", `/guilds/${guildId}/members?limit=1000&after=${after}`);
    if (!res.ok) {
      console.error("[division_sync] guild member roles lookup failed:", res.status, res.error);
      return null;
    }
    const batch = Array.isArray(res.data)
      ? (res.data as { user?: { id?: string }; roles?: string[] }[])
      : [];
    for (const member of batch) {
      if (member.user?.id) {
        rolesByMember.set(member.user.id, Array.isArray(member.roles) ? member.roles : []);
      }
    }
    if (batch.length < 1000) break;
    const lastId = batch[batch.length - 1]?.user?.id;
    if (!lastId || lastId === after) break;
    after = lastId;
  }
  return rolesByMember;
}

// Creates one Discord object and returns its id, or the status Discord
// refused with (a channel/role creation failure is reported, not thrown).
async function createDiscordObject(
  path: string,
  body: Record<string, unknown>
): Promise<{ id: string } | { error: string }> {
  const res = await discordRequest("POST", path, body);
  return res.ok ? { id: res.data.id as string } : { error: String(res.status) };
}

// ---------------------------------------------------------------------
// /division sync — give every division row the Discord objects it lacks.
//
// Divisions can be seeded straight into rise_os.league_divisions (TRL's
// ten arrived that way), so the database — not the command that made the
// row — is the source of truth for what a division is called. This reads
// the league's rows and fills in the missing pieces: a mentionable role,
// a category and the check-in text channel inside it. Names come from the
// row (division_name, else division_code), the channel from
// channelSlug(division_code). Every object is written back to its row as
// it is created, so a run that fails half way through can simply be run
// again — completed divisions are skipped.
// ---------------------------------------------------------------------
registerCommand("division_sync", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league server.", ephemeral: true };
  }
  if (!(await isDivisionAdmin(ctx.discordUserId, leagueId))) {
    return { content: "You don't have permission to create division channels.", ephemeral: true };
  }

  const guildId = ctx.guildId;
  if (!guildId) {
    return { content: "Can't create Discord channels outside a server.", ephemeral: true };
  }

  const rawCode = ctx.options.code;
  const code = rawCode ? cleanCode(rawCode) : null;
  if (rawCode && !code) {
    return {
      content: `"${String(rawCode)}" isn't a division code (max 12 characters: letters, numbers, spaces, \`-\` or \`_\`).`,
      ephemeral: true,
    };
  }
  const supabase = createAdminClient();
  // Resolved once: every division in the run grants the same league role.
  const driverRole = await resolveDriverRole(leagueId);

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const base = supabase
        .schema("rise_os")
        .from("league_divisions")
        .select(
          "id, division_code, division_name, series_label, discord_checkin_role_id, discord_category_id, discord_checkin_channel_id"
        )
        .eq("league_id", leagueId)
        .order("tier_order", { ascending: true })
        .order("division_code", { ascending: true });

      const { data: divisions, error } = code ? await base.ilike("division_code", code) : await base;

      if (error) {
        console.error("[division_sync] lookup failed:", error);
        return { content: `Something went wrong pulling divisions: ${error.message}` };
      }
      if (!divisions || divisions.length === 0) {
        return {
          content: code
            ? `No division "${code}" in this league.`
            : "No divisions set up for this league yet. Use `/division create`.",
        };
      }

      const lines: string[] = [];
      let touched = 0;
      let skipped = 0;
      let failed = 0;
      let grantedTotal = 0;
      let driverGrantedTotal = 0;
      let removedTotal = 0;
      let alreadyHadTotal = 0;
      // One read for the whole run: lets every division skip roles a member
      // already holds instead of spending a rate-limited edit on them.
      const guildMemberRoles = await fetchGuildMemberRoles(guildId);
      // A broken permission fails every grant (403), a member who left or a
      // stale role id fails them too (404) — one per member, per role — and
      // Discord rejects a message over 2000 characters. So the first few
      // failures are named and the rest are only counted; the count is exact,
      // only the detail is capped.
      const MAX_GRANT_FAILURES_SHOWN = 4;
      const grantFailures: string[] = [];
      let grantFailuresTotal = 0;
      const noteGrantFailure = (line: string) => {
        grantFailuresTotal += 1;
        if (grantFailures.length < MAX_GRANT_FAILURES_SHOWN) grantFailures.push(line);
      };

      for (const d of divisions) {
        const name = String(d.division_name ?? "").trim() || d.division_code;
        const made: string[] = [];
        const problems: string[] = [];
        const updates: Record<string, string> = {};
        let categoryId: string | null = d.discord_category_id;
        let roleId: string | null = d.discord_checkin_role_id;
        let roleFailed = false;

        if (!roleId) {
          const role = await createDiscordObject(`/guilds/${guildId}/roles`, { name, mentionable: true });
          if ("id" in role) {
            roleId = role.id;
            updates.discord_checkin_role_id = role.id;
            made.push(`role <@&${role.id}>`);
          } else {
            roleFailed = true;
            problems.push(`role (${role.error}) — check the bot has Manage Roles`);
          }
        }

        // No role means nobody but the bot would ever see the channel:
        // checkinOverwrites can only let the division's role in, so @everyone
        // stays denied and the channel is stranded until someone finds it in
        // the server settings. Leave the category and channel for the next run
        // instead — creating them now would be worse than creating nothing.
        if (roleFailed) {
          problems.push("category and check-in channel not created until the role exists");
        }

        if (!roleFailed && !categoryId) {
          const category = await createDiscordObject(`/guilds/${guildId}/channels`, {
            name,
            type: 4,
            permission_overwrites: checkinOverwrites(guildId, roleId, String(VIEW_CHANNEL)),
          });
          if ("id" in category) {
            categoryId = category.id;
            updates.discord_category_id = category.id;
            made.push(`category "${name}"`);
          } else {
            problems.push(`category (${category.error}) — check the bot has Manage Channels`);
          }
        }

        // Without a category there is nowhere to put the channel, and without
        // a role the channel would be invisible (see roleFailed above).
        if (!roleFailed && !d.discord_checkin_channel_id && categoryId) {
          const channel = await createDiscordObject(`/guilds/${guildId}/channels`, {
            name: channelSlug(d.division_code),
            type: 0,
            parent_id: categoryId,
            permission_overwrites: checkinOverwrites(guildId, roleId, CHECKIN_CHANNEL_ALLOW),
          });
          if ("id" in channel) {
            updates.discord_checkin_channel_id = channel.id;
            made.push(`channel <#${channel.id}>`);
          } else {
            problems.push(`check-in channel (${channel.error}) — check the bot has Manage Channels`);
          }
        }

        if (Object.keys(updates).length > 0) {
          const { error: saveError } = await supabase
            .schema("rise_os")
            .from("league_divisions")
            .update(updates)
            .eq("id", d.id);
          if (saveError) {
            console.error("[division_sync] save failed:", saveError);
            problems.push(`couldn't save the ids (${saveError.message})`);
            // Nothing points at the new objects, so remove them rather than
            // leave orphans behind for the retry to duplicate.
            if (updates.discord_checkin_channel_id) {
              await discordRequest("DELETE", `/channels/${updates.discord_checkin_channel_id}`);
            }
            if (updates.discord_category_id) {
              await discordRequest("DELETE", `/channels/${updates.discord_category_id}`);
            }
            if (updates.discord_checkin_role_id) {
              await discordRequest("DELETE", `/guilds/${guildId}/roles/${updates.discord_checkin_role_id}`);
            }
            made.length = 0;
          }
        }

        // The database is not enough: a membership row created outside
        // /division assign never got the role, and the channel's overwrites
        // deny @everyone and admit only this role, so the driver sees nothing.
        // Grant it to every active member here — one run repairs a whole
        // division. Members whose live Discord roles already include a role are
        // skipped, so the run spends its rate-limited edits only on members
        // who still need one.
        // Two different roles get a driver into check-in: the division's own
        // role (division-scoped channels) and the league's driver role (what
        // actually gates check-in in leagues like W11). A division_members row
        // created outside /division assign carries neither, so both are
        // granted here; every failure is reported per member and per role,
        // instead of being visible only to whoever happened to run the single
        // command that failed.
        // A 404 Unknown Member means the person is no longer in the server, so
        // their division row is deactivated and the run moves on instead of
        // reporting the same stale row on every sync.
        let roleGrants = 0;
        let driverGrants = 0;
        let grantFailuresHere = 0;
        let removedHere = 0;
        const removedMentions: string[] = [];
        // T2 members hold both their own check-in role (Thursday Pitlane
        // Driver) and the league driver role (Saturday pitlane drivers); only
        // F2 uses its own role alone (Friday Pitlane Drivers).
        const memberRoleIds = divisionMemberRoleIds(
          { ...d, discord_checkin_role_id: roleId },
          driverRole.roleId
        );
        {
          const { data: members, error: membersError } = await supabase
            .schema("pitboss")
            .from("division_members")
            .select("driver_id, drivers(discord_id)")
            .eq("league_id", leagueId)
            .eq("division_id", d.id)
            .eq("active", true);
          // Reserves get the same division roles as main drivers (assign
          // reserve:true grants them), so a reserve row created outside the
          // command is repaired here too.
          const { data: reserves, error: reservesError } = await supabase
            .schema("pitboss")
            .from("division_reserves")
            .select("driver_id, drivers(discord_id)")
            .eq("league_id", leagueId)
            .eq("division_id", d.id)
            .eq("active", true);
          if (membersError) {
            console.error("[division_sync] member lookup failed:", membersError);
            problems.push(`member roles (${membersError.message})`);
          }
          if (reservesError) {
            console.error("[division_sync] reserve lookup failed:", reservesError);
            problems.push(`reserve roles (${reservesError.message})`);
          }
          if (!membersError || !reservesError) {
            // One entry per driver, so a driver who is both a member and a
            // reserve of this division is not granted the same role twice.
            const seats = new Map<string, { driverId: string; discordId: string }>();
            for (const row of [...(members ?? []), ...(reserves ?? [])]) {
              const driverId = (row as any).driver_id as string | undefined;
              const discordId = (row as any).drivers?.discord_id as string | undefined;
              if (!driverId || !discordId) continue;
              if (!seats.has(discordId)) seats.set(discordId, { driverId, discordId });
            }
            for (const { driverId, discordId } of seats.values()) {
              const currentRoles = guildMemberRoles?.get(discordId);
              const grants: { label: string; roleId: string; kind: "division" | "driver" }[] = [];
              for (const memberRoleId of memberRoleIds) {
                const kind: "division" | "driver" = memberRoleId === roleId ? "division" : "driver";
                const label = kind === "division" ? "division role" : "driver role";
                if (currentRoles?.includes(memberRoleId)) alreadyHadTotal += 1;
                else grants.push({ label, roleId: memberRoleId, kind });
              }
              if (grants.length === 0) continue;

              for (const grant of grants) {
                const res = await discordRequest(
                  "PUT",
                  `/guilds/${guildId}/members/${discordId}/roles/${grant.roleId}`
                );
                if (res.ok) {
                  if (grant.kind === "division") roleGrants += 1;
                  else driverGrants += 1;
                  continue;
                }
                if (isUnknownMember(res)) {
                  const { data: deactivated, error: deactivateError } = await supabase
                    .schema("pitboss")
                    .from("division_members")
                    .update({ active: false })
                    .eq("league_id", leagueId)
                    .eq("division_id", d.id)
                    .eq("driver_id", driverId)
                    .eq("active", true)
                    .select("id");
                  if (deactivateError) {
                    grantFailuresHere += 1;
                    noteGrantFailure(
                      `${grant.label} for <@${discordId}> (404 Unknown Member; couldn't remove the ${d.division_code} row: ${deactivateError.message})`
                    );
                  } else if ((deactivated?.length ?? 0) > 0) {
                    removedHere += 1;
                    removedMentions.push(`<@${discordId}>`);
                  } else {
                    grantFailuresHere += 1;
                    noteGrantFailure(`${grant.label} for <@${discordId}> ${grantRefusal(res)}`);
                  }
                  break;
                }
                grantFailuresHere += 1;
                noteGrantFailure(`${grant.label} for <@${discordId}> ${grantRefusal(res)}`);
              }
            }
            if (roleGrants > 0) {
              grantedTotal += roleGrants;
              lines.push(
                `**${d.division_code}** — division role granted to ${roleGrants} member${roleGrants === 1 ? "" : "s"}.`
              );
            }
            if (driverGrants > 0) {
              driverGrantedTotal += driverGrants;
              lines.push(
                `**${d.division_code}** — driver role <@&${driverRole.roleId}> granted to ${driverGrants} member${driverGrants === 1 ? "" : "s"}.`
              );
            }
            if (removedHere > 0) {
              removedTotal += removedHere;
              const shown = removedMentions.slice(0, 8);
              const more = removedHere > shown.length ? ` and ${removedHere - shown.length} more` : "";
              lines.push(
                `**${d.division_code}** — removed ${removedHere} member${removedHere === 1 ? "" : "s"} no longer in the server: ${shown.join(", ")}${more}.`
              );
            }
          }
        }

        if (grantFailuresHere > 0) {
          failed += 1;
          const createdNote = made.length > 0 ? `created ${made.join(", ")}; ` : "";
          lines.push(
            `**${d.division_code}** — ${createdNote}${grantFailuresHere} member role grant${grantFailuresHere === 1 ? "" : "s"} failed.`
          );
        }

        if (problems.length > 0) {
          failed += 1;
          const createdNote = made.length > 0 ? `created ${made.join(", ")}; ` : "";
          lines.push(`**${d.division_code}** — ${createdNote}${problems.join("; ")}.`);
        } else if (made.length > 0) {
          touched += 1;
          lines.push(`**${d.division_code}** — created ${made.join(", ")}.`);
        } else {
          skipped += 1;
        }
      }

      const summary = [
        touched > 0
          ? `Created Discord objects for ${touched} division${touched === 1 ? "" : "s"}.`
          : "Every division already has its channel, category and role.",
      ];
      if (skipped > 0) summary.push(`${skipped} already linked.`);
      if (grantedTotal > 0) {
        summary.push(`Granted the division role to ${grantedTotal} member${grantedTotal === 1 ? "" : "s"}.`);
      }
      if (driverGrantedTotal > 0) {
        summary.push(
          `Granted the league driver role to ${driverGrantedTotal} member${driverGrantedTotal === 1 ? "" : "s"}.`
        );
      }
      if (alreadyHadTotal > 0) {
        summary.push(
          `Skipped ${alreadyHadTotal} role grant${alreadyHadTotal === 1 ? "" : "s"} — the member already had the role.`
        );
      }
      if (removedTotal > 0) {
        summary.push(
          `Removed ${removedTotal} member${removedTotal === 1 ? "" : "s"} from their division — no longer in the server.`
        );
      }
      if (grantFailuresTotal > 0) {
        summary.push(
          `${grantFailuresTotal} member role grant${grantFailuresTotal === 1 ? "" : "s"} failed — 403 is Manage Roles or role order, 404 is an unknown role, 429 is rate limiting.`
        );
      }
      if (!driverRole.roleId && divisions.some((d) => !isF2Division(d))) {
        summary.push(
          "No league driver role is set, so only division roles were granted — set rise_os.leagues.discord_driver_role_id (or map exactly one is_driver role) to include it."
        );
      }
      if (failed > 0) summary.push(`${failed} need attention — run \`/division sync\` again once fixed.`);
      if (touched > 0) {
        summary.push(
          "Drivers can't see a check-in channel until they hold its role — this run grants it to every member; \`/division assign\` does one."
        );
      }

      // Names the first few failed grants and counts all of them. Nothing here
      // scales with the roster: the cap keeps a run where every member fails
      // inside Discord's 2000-character message limit.
      const failureNote =
        grantFailures.length === 0
          ? ""
          : [
              `First ${grantFailures.length} of ${grantFailuresTotal} failed grants:`,
              ...grantFailures.map((f) => `· ${f}`),
              grantFailuresTotal > grantFailures.length
                ? `· …and ${grantFailuresTotal - grantFailures.length} more.`
                : "",
            ]
              .filter(Boolean)
              .join("\n");

      const content = [summary.join(" "), failureNote, "", ...lines].join("\n").trim();
      // Last resort: many divisions can still add up, and a rejected message
      // would report nothing at all.
      return {
        content:
          content.length > 1980 ? `${content.slice(0, 1960).trimEnd()}\n… (truncated)` : content,
      };
    },
  };
});

// ---------------------------------------------------------------------
// /division list
// ---------------------------------------------------------------------
registerCommand("division_list", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league server.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const { data: divisions, error } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select(DIVISION_COLUMNS)
    .eq("league_id", leagueId)
    .order("tier_order", { ascending: true });

  if (error) {
    console.error("[division_list] lookup failed:", error);
    return { content: `Something went wrong pulling divisions: ${error.message}`, ephemeral: true };
  }
  if (!divisions || divisions.length === 0) {
    return { content: "No divisions set up for this league yet. Use `/division create`.", ephemeral: true };
  }

  const { data: members } = await supabase
    .schema("pitboss")
    .from("division_members")
    .select("division_id")
    .eq("league_id", leagueId)
    .eq("active", true);

  const counts = new Map<string, number>();
  for (const m of members ?? []) {
    counts.set(m.division_id, (counts.get(m.division_id) ?? 0) + 1);
  }

  // Reserves: count only; they don't count against max_drivers.
  const { data: reserves } = await supabase
    .schema("pitboss")
    .from("division_reserves")
    .select("division_id")
    .eq("league_id", leagueId)
    .eq("active", true);

  const reserveCounts = new Map<string, number>();
  for (const r of reserves ?? []) {
    reserveCounts.set(r.division_id, (reserveCounts.get(r.division_id) ?? 0) + 1);
  }

  const lines = ["**Divisions**"];
  for (const d of divisions) {
    const count = counts.get(d.id) ?? 0;
    const cap = d.max_drivers ? `${count}/${d.max_drivers}` : `${count}`;
    const name = d.division_name && d.division_name !== d.division_code ? ` — ${d.division_name}` : "";
    const channel = d.discord_checkin_channel_id ? `<#${d.discord_checkin_channel_id}>` : "no check-in channel";
    const role = d.discord_checkin_role_id ? ` · <@&${d.discord_checkin_role_id}>` : "";
    const reserveCount = reserveCounts.get(d.id) ?? 0;
    const reserveText = reserveCount > 0 ? ` + ${reserveCount} reserves` : "";
    lines.push(`**${d.division_code}**${name} · ${cap} drivers${reserveText} · ${channel}${role}`);
  }

  return { content: lines.join("\n"), ephemeral: true };
});

// ---------------------------------------------------------------------
// /division assign
// ---------------------------------------------------------------------
registerCommand("division_assign", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league server.", ephemeral: true };
  }
  if (!(await isDivisionAdmin(ctx.discordUserId, leagueId))) {
    return { content: "You don't have permission to assign divisions.", ephemeral: true };
  }

  const targetId = ctx.options.driver as string | undefined;
  const code = cleanCode(ctx.options.division);
  if (!targetId || !code) {
    return { content: "driver and division are required.", ephemeral: true };
  }

  const divisionResult = await findDivision(leagueId, code);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Couldn't find that division.", ephemeral: true };
  }
  const division = divisionResult.division;

  const driverResult = await getOrCreateDriver(targetId, ctx.resolvedUsers[targetId]?.username);
  if ("error" in driverResult) {
    return { content: `Couldn't resolve the driver record: ${driverResult.error}`, ephemeral: true };
  }
  const driverId = driverResult.driver.id;

  const supabase = createAdminClient();

  // Reserve: separate table, a driver can reserve for many divisions, no
  // cap check and the main membership is left untouched. The division's
  // Discord role IS granted, though — the check-in channel's permission
  // overwrites only let that role (and the bot) see and post in it, so a
  // reserve without the role could never reach the check-in the reserve slot
  // is there for. /division remove reserve:true takes the role back again.
  if (ctx.options.reserve === true) {
    const { data: existingReserve, error: reserveLookupError } = await supabase
      .schema("pitboss")
      .from("division_reserves")
      .select("id")
      .eq("driver_id", driverId)
      .eq("division_id", division.id)
      .eq("active", true)
      .maybeSingle();
    if (reserveLookupError) {
      console.error("[division_assign] reserve lookup failed:", reserveLookupError);
      return { content: `Something went wrong: ${reserveLookupError.message}`, ephemeral: true };
    }
    if (existingReserve) {
      const notes: string[] = [];
      await grantDivisionRoles(ctx.guildId, targetId, division, leagueId, notes, `Division ${division.division_code} has no role linked yet (\`/division link\`), so they can't see its check-in channel.`);
      return {
        content: [`<@${targetId}> is already a reserve for Division **${division.division_code}**.`, ...notes].join("\n"),
        ephemeral: true,
      };
    }
    const { error: reserveInsertError } = await supabase
      .schema("pitboss")
      .from("division_reserves")
      .insert({
        division_id: division.id,
        driver_id: driverId,
        league_id: leagueId,
        assigned_by: ctx.discordUserId,
      });
    if (reserveInsertError) {
      console.error("[division_assign] reserve insert failed:", reserveInsertError);
      return { content: `Couldn't add the reserve: ${reserveInsertError.message}`, ephemeral: true };
    }

    const notes: string[] = [];
    await grantDivisionRoles(ctx.guildId, targetId, division, leagueId, notes);

    return {
      content: [
        `<@${targetId}> added as a reserve for Division **${division.division_code}**. Reserves don't count toward the cap, and can check in for the division they reserve for.`,
        ...notes,
      ].join("\n"),
      ephemeral: true,
    };
  }

  const { data: current, error: currentError } = await supabase
    .schema("pitboss")
    .from("division_members")
    .select("id, division_id")
    .eq("driver_id", driverId)
    .eq("league_id", leagueId)
    .eq("active", true)
    .maybeSingle();

  if (currentError) {
    console.error("[division_assign] membership lookup failed:", currentError);
    return { content: `Something went wrong: ${currentError.message}`, ephemeral: true };
  }
  if (current && current.division_id === division.id) {
    // Already assigned — but the role is what lets them into the division's
    // check-in channel, and until now it was only granted on the write below.
    // A membership created any other way (imported, backfilled, or a grant
    // that failed) left the driver in the division on paper while the channel
    // denied them, and this branch used to refuse before granting anything, so
    // there was no way to repair it. Grant on the no-op path too: Discord
    // treats a repeat PUT as success, so this is safe to run any number of
    // times.
    const notes: string[] = [];
    await grantDivisionRoles(ctx.guildId, targetId, division, leagueId, notes);

    return {
      content: [`<@${targetId}> is already in Division **${division.division_code}**.`, ...notes].join("\n"),
      ephemeral: true,
    };
  }

  if (division.max_drivers) {
    const count = await countActiveMembers(division.id);
    if (count >= division.max_drivers) {
      return {
        content: `Division ${division.division_code} is full (${count}/${division.max_drivers}). Raise the cap with \`/division link\` or remove someone first.`,
        ephemeral: true,
      };
    }
  }

  let previousDivision: { division_code: string; discord_checkin_role_id: string | null } | null = null;
  if (current) {
    const { data: prev } = await supabase
      .schema("rise_os")
      .from("league_divisions")
      .select("division_code, discord_checkin_role_id")
      .eq("id", current.division_id)
      .maybeSingle();
    previousDivision = prev ?? null;

    const { error: deactivateError } = await supabase
      .schema("pitboss")
      .from("division_members")
      .update({ active: false })
      .eq("id", current.id);
    if (deactivateError) {
      console.error("[division_assign] deactivate failed:", deactivateError);
      return { content: `Couldn't move the driver: ${deactivateError.message}`, ephemeral: true };
    }
  }

  const { error: insertError } = await supabase
    .schema("pitboss")
    .from("division_members")
    .insert({
      division_id: division.id,
      driver_id: driverId,
      league_id: leagueId,
      assigned_by: ctx.discordUserId,
    });

  if (insertError) {
    console.error("[division_assign] insert failed:", insertError);
    if (current) {
      await supabase.schema("pitboss").from("division_members").update({ active: true }).eq("id", current.id);
    }
    return { content: `Couldn't assign the driver: ${insertError.message}`, ephemeral: true };
  }

  const notes: string[] = [];
  const guildId = ctx.guildId;
  if (
    guildId &&
    previousDivision?.discord_checkin_role_id &&
    previousDivision.discord_checkin_role_id !== division.discord_checkin_role_id
  ) {
    const removed = await discordRequest(
      "DELETE",
      `/guilds/${guildId}/members/${targetId}/roles/${previousDivision.discord_checkin_role_id}`
    );
    if (!removed.ok) notes.push(`Couldn't remove the old ${previousDivision.division_code} role (${removed.status}).`);
  }
  await grantDivisionRoles(guildId, targetId, division, leagueId, notes, `Division ${division.division_code} has no role linked yet (\`/division link\`).`);

  const moved = previousDivision ? ` (moved from ${previousDivision.division_code})` : "";
  return {
    content: [`<@${targetId}> assigned to Division **${division.division_code}**${moved}.`, ...notes].join("\n"),
    ephemeral: true,
  };
});

// ---------------------------------------------------------------------
// /division remove
// ---------------------------------------------------------------------
registerCommand("division_remove", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league server.", ephemeral: true };
  }
  if (!(await isDivisionAdmin(ctx.discordUserId, leagueId))) {
    return { content: "You don't have permission to remove drivers from divisions.", ephemeral: true };
  }

  const targetId = ctx.options.driver as string | undefined;
  if (!targetId) {
    return { content: "driver is required.", ephemeral: true };
  }

  const supabase = createAdminClient();
  const { data: driver } = await supabase
    .schema("pitboss")
    .from("drivers")
    .select("id")
    .eq("discord_id", targetId)
    .maybeSingle();

  if (!driver) {
    return { content: "That user has no driver record.", ephemeral: true };
  }

  // Reserve removal needs the division, since a driver can reserve for several.
  if (ctx.options.reserve === true) {
    const code = cleanCode(ctx.options.division);
    if (!code) {
      return { content: "division is required when removing a reserve (e.g. T1).", ephemeral: true };
    }
    const divisionResult = await findDivision(leagueId, code);
    if ("error" in divisionResult) {
      return { content: divisionResult.error ?? "Couldn't find that division.", ephemeral: true };
    }
    const { data: reserveRows, error: reserveError } = await supabase
      .schema("pitboss")
      .from("division_reserves")
      .update({ active: false })
      .eq("driver_id", driver.id)
      .eq("division_id", divisionResult.division.id)
      .eq("active", true)
      .select("id");
    if (reserveError) {
      console.error("[division_remove] reserve update failed:", reserveError);
      return { content: `Something went wrong: ${reserveError.message}`, ephemeral: true };
    }
    if (!reserveRows || reserveRows.length === 0) {
      return { content: `<@${targetId}> isn't a reserve for Division ${divisionResult.division.division_code}.`, ephemeral: true };
    }

    // Take back the role granted on /division assign reserve:true — unless the
    // driver is still in this division as a main driver, who needs it too.
    const notes: string[] = [];
    if (ctx.guildId && divisionResult.division.discord_checkin_role_id) {
      const { data: stillMember } = await supabase
        .schema("pitboss")
        .from("division_members")
        .select("id")
        .eq("driver_id", driver.id)
        .eq("division_id", divisionResult.division.id)
        .eq("active", true)
        .maybeSingle();
      if (!stillMember) {
        const removed = await discordRequest(
          "DELETE",
          `/guilds/${ctx.guildId}/members/${targetId}/roles/${divisionResult.division.discord_checkin_role_id}`
        );
        if (!removed.ok) notes.push(`Couldn't remove the Discord role (${removed.status}).`);
      }
    }

    return {
      content: [
        `<@${targetId}> removed as a reserve from Division **${divisionResult.division.division_code}**.`,
        ...notes,
      ].join("\n"),
      ephemeral: true,
    };
  }

  const { data: current } = await supabase
    .schema("pitboss")
    .from("division_members")
    .select("id, division_id")
    .eq("driver_id", driver.id)
    .eq("league_id", leagueId)
    .eq("active", true)
    .maybeSingle();

  if (!current) {
    return { content: `<@${targetId}> isn't in a division.`, ephemeral: true };
  }

  const { data: division } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .select("division_code, discord_checkin_role_id")
    .eq("id", current.division_id)
    .maybeSingle();

  const { error } = await supabase
    .schema("pitboss")
    .from("division_members")
    .update({ active: false })
    .eq("id", current.id);

  if (error) {
    console.error("[division_remove] update failed:", error);
    return { content: `Something went wrong: ${error.message}`, ephemeral: true };
  }

  const notes: string[] = [];
  if (ctx.guildId && division?.discord_checkin_role_id) {
    const removed = await discordRequest(
      "DELETE",
      `/guilds/${ctx.guildId}/members/${targetId}/roles/${division.discord_checkin_role_id}`
    );
    if (!removed.ok) notes.push(`Couldn't remove the Discord role (${removed.status}).`);
  }

  return {
    content: [`<@${targetId}> removed from Division **${division?.division_code ?? "?"}**.`, ...notes].join("\n"),
    ephemeral: true,
  };
});

// ---------------------------------------------------------------------
// /division link — attach an existing channel/role, or change name/cap.
// Use this for divisions that already exist (e.g. WSC F2, which has no
// check-in channel yet) so check-in can start recognizing them.
// ---------------------------------------------------------------------
registerCommand("division_link", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league server.", ephemeral: true };
  }
  if (!(await isDivisionAdmin(ctx.discordUserId, leagueId))) {
    return { content: "You don't have permission to edit divisions.", ephemeral: true };
  }

  const code = cleanCode(ctx.options.code);
  if (!code) {
    return { content: "code is required (e.g. D1).", ephemeral: true };
  }

  const divisionResult = await findDivision(leagueId, code);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Couldn't find that division.", ephemeral: true };
  }
  const division = divisionResult.division;

  const updates: Record<string, unknown> = {};
  const changed: string[] = [];

  const channel = ctx.options.checkin_channel as string | undefined;
  const role = ctx.options.role as string | undefined;
  const maxDrivers = ctx.options.max_drivers as number | undefined;
  const name = (ctx.options.name as string | undefined)?.trim();
  const incidentChannel = ctx.options.incident_channel as string | undefined;
  const transcriptChannel = ctx.options.transcript_channel as string | undefined;
  const newsChannel = ctx.options.news_channel as string | undefined;
  if (newsChannel) {
    updates.discord_news_channel_id = newsChannel;
    changed.push(`news channel <#${newsChannel}>`);
  }
  if (transcriptChannel) {
    updates.discord_transcript_channel_id = transcriptChannel;
    changed.push(`transcript channel <#${transcriptChannel}>`);
  }

  if (incidentChannel) {
    updates.discord_incident_channel_id = incidentChannel;
    changed.push(`incident channel <#${incidentChannel}>`);
  }
  if (channel) {
    updates.discord_checkin_channel_id = channel;
    changed.push(`check-in channel <#${channel}>`);
  }
  if (role) {
    updates.discord_checkin_role_id = role;
    changed.push(`role <@&${role}>`);
  }
  if (maxDrivers != null) {
    updates.max_drivers = maxDrivers;
    changed.push(`max drivers ${maxDrivers}`);
  }
  if (name) {
    updates.division_name = name;
    changed.push(`name "${name}"`);
  }

  if (changed.length === 0) {
    return {
      content: "Nothing to change — pass at least one of checkin_channel, incident_channel, transcript_channel, news_channel, role, max_drivers or name.",
      ephemeral: true,
    };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .schema("rise_os")
    .from("league_divisions")
    .update(updates)
    .eq("id", division.id);

  if (error) {
    console.error("[division_link] update failed:", error);
    return { content: `Something went wrong: ${error.message}`, ephemeral: true };
  }

  return {
    content: `Division **${division.division_code}** updated: ${changed.join(", ")}.`,
    ephemeral: true,
  };
});

// ---------------------------------------------------------------------
// /division delete — removes the division row (and its memberships).
// Blocked by the database if the division already has rounds or
// check-ins attached, so history is never silently wiped.
// ---------------------------------------------------------------------
registerCommand("division_delete", async (ctx) => {
  const leagueId = ctx.leagueId;
  if (!leagueId) {
    return { content: "This command must be used in a league server.", ephemeral: true };
  }
  if (!(await isDivisionAdmin(ctx.discordUserId, leagueId))) {
    return { content: "You don't have permission to delete divisions.", ephemeral: true };
  }

  const code = cleanCode(ctx.options.code);
  if (!code) {
    return { content: "code is required (e.g. D1).", ephemeral: true };
  }

  const divisionResult = await findDivision(leagueId, code);
  if ("error" in divisionResult) {
    return { content: divisionResult.error ?? "Couldn't find that division.", ephemeral: true };
  }
  const division = divisionResult.division;
  const deleteDiscord = Boolean(ctx.options.delete_discord);
  const guildId = ctx.guildId;

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const supabase = createAdminClient();
      const { error } = await supabase
        .schema("rise_os")
        .from("league_divisions")
        .delete()
        .eq("id", division.id);

      if (error) {
        console.error("[division_delete] delete failed:", error);
        if (error.code === "23503") {
          return {
            content: `Division **${division.division_code}** has rounds or check-ins attached, so it can't be deleted without losing that history.`,
          };
        }
        return { content: `Couldn't delete the division: ${error.message}` };
      }

      const notes: string[] = [];
      if (deleteDiscord && guildId) {
        if (division.discord_checkin_channel_id) {
          const r = await discordRequest("DELETE", `/channels/${division.discord_checkin_channel_id}`);
          if (!r.ok) notes.push(`Couldn't delete the check-in channel (${r.status}).`);
        }
        if (division.discord_category_id) {
          const r = await discordRequest("DELETE", `/channels/${division.discord_category_id}`);
          if (!r.ok) notes.push(`Couldn't delete the category (${r.status}).`);
        }
        if (division.discord_checkin_role_id) {
          const r = await discordRequest("DELETE", `/guilds/${guildId}/roles/${division.discord_checkin_role_id}`);
          if (!r.ok) notes.push(`Couldn't delete the role (${r.status}).`);
        }
      }

      return {
        content: [
          `Division **${division.division_code}** deleted.${deleteDiscord ? "" : " Its Discord role and channels were left in place."}`,
          ...notes,
        ].join("\n"),
      };
    },
  };
});
