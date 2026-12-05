// src/app/api/discord/register-commands/route.ts
//
// Registers /setup, /division, /signups (open, resume, status, list, close, invite,
// tracks, test), /signup (photos), /timetrial, /steward and /appeal and /progression
// and /ddv with Discord. Each command is POSTed BY NAME, which overwrites that one command
// and leaves every other registered command alone, so this contains EVERY
// option/subcommand of each command listed here, not just the new ones.
//
// (Do NOT replace this with a bulk PUT of the whole command list: a bulk PUT
// deletes every command that isn't in the list.)
//
// The rest of what the router implements — /ban, /kick, /checkin, /results,
// /calendar, /roles and the others — is defined in ./restored.ts and spread
// into the list below. See the header there: those definitions were deleted
// from this file in 19526c6 while their handlers stayed.
//
// Safe to call as often as you like: it reads the commands Discord already has
// and only rewrites the ones whose definition here differs, a few at a time,
// inside a time budget. If any are still pending when the budget runs out, the
// response lists them — call the same URL again to finish.
//
// Two ways to call it after deploying:
//   1. Browser / link:
//        https://<your-domain>/api/discord/register-commands?secret=<REGISTER_COMMANDS_SECRET>
//   2. curl:
//        curl -X POST https://<your-domain>/api/discord/register-commands \
//          -H "Authorization: Bearer $REGISTER_COMMANDS_SECRET"
//
// Env: PITBOSS_DISCORD_BOT_TOKEN, PITBOSS_DISCORD_APPLICATION_ID (or
//      DISCORD_APPLICATION_ID), REGISTER_COMMANDS_SECRET (any long random
//      string, you choose it)
//
// A bot token is not the only credential that writes commands: the app's
// OAuth2 client id + client secret are exchanged for a bearer token with the
// applications.commands.update scope (see src/lib/discord/bots.ts). A bot token
// is preferred when both are present, because it does not expire.
//
// Which bot gets the commands: add &bot=rise-dynasty for the Rise Dynasty bot.
// Its token is read from RISE_DYNASTY_DISCORD_BOT_TOKEN, RISE_DYNASTY_BOT_TOKEN
// or DISCORD_BOT_TOKEN, and its application id from
// RISE_DYNASTY_DISCORD_APPLICATION_ID / RISE_DYNASTY_APP_ID — or, when neither
// is set, straight off the token (GET /users/@me), so the id can never be
// paired with the wrong application. When no bot token is set, its OAuth2
// client id + secret are used instead (RISE_DYNASTY_DISCORD_CLIENT_ID /
// RISE_DYNASTY_DISCORD_CLIENT_SECRET, or DISCORD_CLIENT_ID /
// DISCORD_CLIENT_SECRET), exchanged for a commands-update bearer token; Discord
// names that application in the exchange, so credentials belonging to the other
// bot are refused rather than writing that app's commands.
// ?bot=all does both bots, ?bot=list reports which credential names are set
// without showing any values. Omit it for PitBoss, which keeps the racing
// command set; Rise Dynasty carries /game and /packet.
//      DISCORD_GUILD_ID (optional: set to register in ONE server and it
//                        updates instantly. Omit for a global command, which
//                        is what every league needs. A guild-scoped command
//                        does NOT show up in DMs with the bot or in other
//                        servers, so leave it unset for /setup and /signups
//                        to work in all leagues and for /signup photos and
//                        /timetrial submit to work from a DM. A guild-scoped
//                        command also overrides a global one of the same
//                        name in that server.)

import { NextRequest, NextResponse } from "next/server";
import type { DiscordCommandDefinition } from "./restored";
import { PITBOSS_COMMANDS } from "./definitions";
import { RISE_DYNASTY_COMMANDS } from "@/lib/discord/dynasty-commands";
import { commandListProblems } from "@/lib/discord/command-validation";
import {
  BOTS,
  BOT_IDS,
  isBotId,
  resolveBotCredentials,
  credentialReport,
  type BotId,
} from "@/lib/discord/bots";

export const dynamic = "force-dynamic";
// Allow time for rate-limit waits while registering several commands.
export const maxDuration = 60;

// 39 commands (17 above + RESTORED_COMMANDS) POSTed one after another, each
// with up to five 429 waits of up to 10s, does not fit in 60 seconds — Vercel
// killed the function and the browser got a bare 504 with nothing to show for
// it. Three things keep it inside the budget:
//   - read what Discord already has and only write what is missing or changed,
//     so a repeat call is one GET and no writes;
//   - write the remaining commands a few at a time instead of in single file;
//   - stop starting writes at REGISTER_BUDGET_MS and answer with what is left,
//     so a second call can finish instead of Vercel timing the request out.
const REGISTER_CONCURRENCY = 6;
const REGISTER_BUDGET_MS = 45_000;
const DISCORD_TIMEOUT_MS = 10_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** fetch with a timeout, so one stalled Discord request can't eat the budget. */
async function discordFetch(url: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * True when every field we would send is already what Discord has stored.
 * Discord fills in defaults we never send (nsfw, description_localizations, …)
 * and leaves out fields whose value is false — an option we mark
 * `required: false` comes back with no `required` key at all. Comparing that
 * naively reported every command with an optional option as changed, so each
 * call rewrote the same commands, spent the command-write rate limit on them
 * and never reached the ones still missing. A false on our side therefore
 * matches an absent field; everything else must be equal.
 *
 * Only our own keys are compared, and a null or undefined on our side means
 * "no opinion".
 */
function matchesRegistered(want: unknown, have: unknown): boolean {
  if (Array.isArray(want)) {
    if (!Array.isArray(have) || have.length !== want.length) return false;
    return want.every((item, i) => matchesRegistered(item, have[i]));
  }
  if (want !== null && typeof want === "object") {
    if (have === null || typeof have !== "object") return false;
    return Object.entries(want as Record<string, unknown>).every(([key, value]) => {
      const stored = (have as Record<string, unknown>)[key];
      if (value === null || value === undefined) return true;
      if (value === false && stored === undefined) return true;
      return matchesRegistered(value, stored);
    });
  }
  return want === have;
}


/** Commands Discord already has, by name. null when the lookup itself failed. */
async function fetchRegisteredCommands(url: string, authHeader: string) {
  try {
    const res = await discordFetch(
      `${url}?limit=200`,
      { method: "GET", headers: { Authorization: authHeader } },
      DISCORD_TIMEOUT_MS
    );
    if (!res.ok) {
      console.error("[register-commands] list failed:", res.status, await res.text());
      return null;
    }
    const json: unknown = await res.json().catch(() => null);
    if (!Array.isArray(json)) return null;
    const byName = new Map<string, unknown>();
    for (const command of json) {
      if (command && typeof command.name === "string") byName.set(command.name, command);
    }
    return byName;
  } catch (err) {
    console.error("[register-commands] list threw:", err);
    return null;
  }
}

type RegisterOutcome =
  | { kind: "ok"; command: string; json: any }
  | { kind: "failed"; command: string; status: number; json: any }
  | { kind: "pending"; command: string; reason: string };

/**
 * POST one command by name.
 *
 * Discord rate-limits command writes: a 429 comes back with `retry_after` in
 * seconds, and the whole create/overwrite route shares one bucket, so a 429 on
 * one command means the next command would be limited too. Waiting the few
 * seconds Discord actually asks for is correct; the old code instead clamped
 * every wait to 10s and retried four times, which turned a single rate-limit
 * window into five more requests from each of six workers and left the command
 * pending at the end of the budget anyway.
 *
 * `cooldown` is shared by every worker, so after one 429 the others wait with
 * it instead of each collecting their own 429. If the wait does not fit in the
 * caller's budget the command is reported pending with the reason, rather than
 * letting the function time out.
 */
async function registerCommand(
  url: string,
  authHeader: string,
  command: { name: string },
  deadline: number,
  cooldown: { until: number; reason: string }
): Promise<RegisterOutcome> {
  for (let attempt = 0; ; attempt++) {
    const pause = cooldown.until - Date.now();
    if (pause > 0) {
      if (Date.now() + pause > deadline) {
        return { kind: "pending", command: command.name, reason: cooldown.reason };
      }
      await sleep(pause);
    }

    let res: Response;
    let json: any = {};
    try {
      res = await discordFetch(
        url,
        {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(command),
        },
        DISCORD_TIMEOUT_MS
      );
      json = await res.json().catch(() => ({}));
    } catch (err) {
      return { kind: "failed", command: command.name, status: 0, json: { error: String(err) } };
    }

    if (res.status !== 429) {
      return res.ok
        ? { kind: "ok", command: command.name, json }
        : { kind: "failed", command: command.name, status: res.status, json };
    }

    const retryAfter = Math.max(Number(json?.retry_after ?? 2), 1);
    cooldown.until = Date.now() + retryAfter * 1000;
    cooldown.reason = `Discord rate limited command writes; retry after ${Math.ceil(retryAfter)}s`;
    if (attempt >= 4) {
      return { kind: "pending", command: command.name, reason: cooldown.reason };
    }
  }
}


async function register(botId: BotId): Promise<NextResponse> {
  const credentials = await resolveBotCredentials(botId);
  const guildId = process.env.DISCORD_GUILD_ID;

  if (!credentials.authorization || !credentials.applicationId) {
    const foreign = credentials.foreignApplication;
    const error = foreign
      ? `Those credentials belong to another Discord application (${foreign.name ?? foreign.id}), not the ${BOTS[botId].label} bot`
      : `Missing Discord credentials for the ${BOTS[botId].label} bot`;
    const hint = foreign
      ? `Discord reports these credentials as application ${foreign.id}${foreign.name ? ` (${foreign.name})` : ""}, but this URL registers ${foreign.expected}'s commands. Put that application's client id and secret in ${BOTS[botId].clientIdEnv.join(" / ")} and ${BOTS[botId].clientSecretEnv.join(" / ")}, then call this URL again.`
      : credentials.mismatch
        ? `The credential belongs to application ${credentials.mismatch.token}, but this bot's configured id is ${credentials.mismatch.configured}. Set the credential for application ${credentials.mismatch.configured} (or fix the id), then call this URL again.`
        : credentials.tokenRejected
          ? "A credential was found but Discord would not accept it — a bot token may be revoked, or the client id and secret are not a valid pair. Check them, or set the application id explicitly."
          : "Set one of these in Vercel, then call this URL again. A bot token works, and so does the application's OAuth2 client id + client secret (exchanged for a commands-update bearer token). The application id is derived from the credential when no id variable is set. ?bot=list shows which credential names are already set.";

    return NextResponse.json(
      {
        ok: false,
        bot: botId,
        botLabel: BOTS[botId].label,
        error,
        // Env names only — no values are ever returned. Application ids and
        // names are public, so a mismatch reports what was compared.
        needs: credentials.missing,
        tokenFound: !!credentials.token,
        clientCredentialsFound: !!credentials.clientApplication,
        credentialSource: credentials.credentialSource,
        tokenRejected: credentials.tokenRejected,
        mismatch: credentials.mismatch,
        foreignApplication: credentials.foreignApplication,
        hint
      },
      { status: 500 }
    );
  }

  // Narrowed once here: the workers below are closures, and TypeScript drops
  // the `if (!credentials.authorization)` narrowing inside those. The header is
  // either `Bot <token>` or `Bearer <client-credentials token>`; Discord accepts
  // both for command writes.
  const authHeader: string = credentials.authorization;
  const appId: string = credentials.applicationId;

  const url = guildId
    ? `https://discord.com/api/v10/applications/${appId}/guilds/${guildId}/commands`
    : `https://discord.com/api/v10/applications/${appId}/commands`;

  // Each bot advertises what its handlers can actually serve: the racing set on
  // PitBoss, the dynasty set on Rise Dynasty.
  const commands: DiscordCommandDefinition[] =
    botId === "rise-dynasty" ? [...RISE_DYNASTY_COMMANDS] : PITBOSS_COMMANDS;

  // Before any request goes out: Discord rejects a command whose definition
  // breaks any of its rules (option order, counts, lengths, value ranges,
  // nesting), and refusing here names every offender at once instead of
  // spending the write budget to hear about them one at a time. The rules are
  // in src/lib/discord/command-validation.ts.
  const invalid = commandListProblems(commands);
  if (invalid.length) {
    return NextResponse.json(
      {
        ok: false,
        bot: botId,
        botLabel: BOTS[botId].label,
        error: "Registration refused before writing",
        invalid,
        hint: "Each entry names the field Discord would refuse, with the path its own 50035 error uses. Fix it in the command definition, then call this URL again — nothing was sent to Discord.",
      },
      { status: 400 }
    );
  }

  const deadline = Date.now() + REGISTER_BUDGET_MS;

  // Only write what Discord does not already have with these exact fields.
  // Registering is not a change to most commands, and skipping them is what
  // makes a second call finish quickly after a timeout.
  const registered = await fetchRegisteredCommands(url, authHeader);
  const unchanged: string[] = [];
  // Names Discord already holds, when the list above could not be read: the
  // stored definition is unknown, so these are neither confirmed unchanged nor
  // rewritten. Nothing was lost, and the next call can rewrite them.
  const alreadyPresent: string[] = [];
  const pendingCommands = commands.filter((command) => {
    if (registered?.has(command.name) && matchesRegistered(command, registered.get(command.name))) {
      unchanged.push(command.name);
      return false;
    }
    return true;
  });

  const results: {
    command: string;
    commandId: string;
    options: string[];
  }[] = [];
  const remaining = pendingCommands.map((command) => command.name);
  // Why each command the call could not write is still pending, so the next
  // call's response says whether waiting will help.
  const pendingReasons: Record<string, string> = {};
  const cooldown = { until: 0, reason: "" };
  // In an object, not a bare `let`: the failure is set inside the workers, and
  // a bare local would be narrowed to null at the reads further down.
  const state: { failure: { command: string; status: number; json: any } | null } = {
    failure: null,
  };

  let next = 0;
  async function worker() {
    while (!state.failure && Date.now() <= deadline) {
      const index = next++;
      if (index >= pendingCommands.length) return;

      const command = pendingCommands[index];
      const outcome = await registerCommand(url, authHeader, command, deadline, cooldown);

      if (outcome.kind === "ok") {
        results.push({
          command: outcome.command,
          commandId: outcome.json.id,
          // Subcommand names for /signups etc., option names for /setup.
          options: (outcome.json.options ?? []).map((o: { name: string }) => o.name),
        });
        const left = remaining.indexOf(outcome.command);
        if (left !== -1) remaining.splice(left, 1);
      } else if (outcome.kind === "failed") {
        // A name Discord already holds is not a failure: create-by-name cannot
        // replace it (one command per name and scope), which only happens when
        // the list above could not be read. Keep going and report it.
        if (JSON.stringify(outcome.json).includes("COMMAND_NAME_ALREADY_EXISTS")) {
          alreadyPresent.push(outcome.command);
          const left = remaining.indexOf(outcome.command);
          if (left !== -1) remaining.splice(left, 1);
          continue;
        }
        console.error("[register-commands] failed:", outcome.command, outcome.status, outcome.json);
        state.failure = { command: outcome.command, status: outcome.status, json: outcome.json };
        return;
      } else {
        // Rate-limited past the budget: leave it in `remaining` for the next call.
        pendingReasons[outcome.command] = outcome.reason;
        return;
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(REGISTER_CONCURRENCY, pendingCommands.length) }, worker)
  );

  const order = new Map(commands.map((command, i) => [command.name, i] as const));
  results.sort((a, b) => (order.get(a.command) ?? 0) - (order.get(b.command) ?? 0));

  // Anything left that no worker reached: the budget ran out before it started.
  for (const name of remaining) {
    if (!pendingReasons[name]) {
      pendingReasons[name] = "Not started: the 45s write budget ran out";
    }
  }

  return NextResponse.json(
    {
      ok: !state.failure && remaining.length === 0,
      bot: botId,
      botLabel: BOTS[botId].label,
      applicationId: appId,
      applicationIdSource: credentials.applicationIdDerived
        ? credentials.credentialKind === "client-credentials"
          ? "the OAuth2 client id"
          : "derived from the bot token"
        : credentials.applicationIdVar,
      // Which credential wrote these commands, and the application Discord
      // reported for it, so the right app can be confirmed at a glance.
      credential: credentials.credentialKind,
      credentialSource: credentials.credentialSource,
      applicationName: credentials.clientApplication?.name ?? null,
      // True when Discord confirmed the credential and the id are the same app.
      tokenVerified: credentials.tokenVerified,
      scope: guildId ? `guild ${guildId}` : "global",
      // `commands` are the ones written by this call (with their ids);
      // `unchanged` were already registered exactly like this.
      commands: results,
      ...(unchanged.length ? { unchanged } : {}),
      ...(alreadyPresent.length ? { alreadyPresent } : {}),
      ...(state.failure
        ? {
            error: "Registration failed",
            command: state.failure.command,
            status: state.failure.status,
            details: state.failure.json,
          }
        : {}),
      ...(remaining.length
        ? {
            pending: remaining,
            // One reason per pending command; a rate-limit reason means wait
            // out the seconds it names before calling this URL again.
            pendingReasons,
            retry: "Call this URL again to register the commands still pending.",
          }
        : {}),
    },
    { status: state.failure ? 502 : 200 }
  );
}

// Which bot the request targets. Defaults to PitBoss so the existing links and
// curl calls keep registering the racing set unchanged.
async function dispatch(req: NextRequest): Promise<NextResponse> {
  const requested = (req.nextUrl.searchParams.get("bot") ?? "pitboss")
    .trim()
    .toLowerCase();

  // Diagnostics: which credential names exist, as booleans.
  if (requested === "list") {
    return NextResponse.json(credentialReport());
  }

  if (requested === "all") {
    const results: {
      bot: BotId;
      label: string;
      status: number;
      body: unknown;
    }[] = [];

    for (const botId of BOT_IDS) {
      const res = await register(botId);
      results.push({
        bot: botId,
        label: BOTS[botId].label,
        status: res.status,
        body: await res.json().catch(() => null),
      });
    }

    return NextResponse.json(
      {
        ok: results.every((r) => r.status === 200),
        bots: results,
      },
      { status: results.every((r) => r.status !== 200) ? 500 : 200 }
    );
  }

  if (!isBotId(requested)) {
    return NextResponse.json(
      {
        error: `Unknown bot "${requested}"`,
        bots: BOT_IDS,
        hint: 'Use ?bot=pitboss, ?bot=rise-dynasty, ?bot=all or ?bot=list.',
      },
      { status: 400 }
    );
  }

  return register(requested);
}

// curl / scripts: Authorization: Bearer <secret>
export async function POST(req: NextRequest) {
  const secret = process.env.REGISTER_COMMANDS_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  return dispatch(req);
}

// Browser / link: ?secret=<secret>
export async function GET(req: NextRequest) {
  const secret = process.env.REGISTER_COMMANDS_SECRET;
  if (!secret || req.nextUrl.searchParams.get("secret") !== secret) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  return dispatch(req);
}
