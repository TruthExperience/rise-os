# Phase 5 — Discord Bot

QA gate: **Bot live, roles sync, DMs firing**.

## What is in place

- Interaction webhook `/api/discord/interactions` serves all registered slash
  commands and button clicks. Command definitions live in
  `/api/discord/register-commands/definitions.ts` and `restored.ts`.
- Role sync: `/roles map`, `/roles sync` and `/roles list`, plus live member
  sync when a member runs a command. Role sync runs are recorded in
  `pitboss.role_sync_runs`.
- Event attendance: check-in posts (`pitboss.round_checkin_posts`) with
  **Confirmed**, **Declined** and **Reserve** buttons and the `/checkin` command
  (`pitboss.round_checkins`). Check-in locks 15 minutes before the race.
- DMs: `/dm` command, signup invites, appeal prompts, check-in reminders, and
  the Phase 5 notifications below.

## Phase 5 additions

### Logged DMs

Every Phase 5 notification is sent with `sendLoggedDm` in
`src/lib/pitboss/discord-dm.ts`. Each DM is written to `pitboss.discord_dm_log`
once per event and recipient, with `kind`, recipient, `ok`, `error` and context.
A `dedupe_key` (event id + recipient) claims the row before the Discord call, so
a Discord interaction retry or a duplicate hook does not send or log the same
DM twice. Migrations: `supabase/migrations/20261224_03_discord_dm_log.sql` and
`supabase/migrations/20261231_01_discord_dm_dedupe.sql`.

1. **Certification pass result** — when a written exam passes, or a practical
   scenario passes after the written pass, the bot DMs the league owners and
   commissioners with the driver name, role, score and licence number.
   `kind = cert_pass`.
2. **Event attendance change** — when a driver clicks a check-in button or runs
   `/checkin`, the bot DMs the league owners and commissioners with the driver,
   round and new status (including **Cleared** when a driver removes their
   answer). `kind = checkin_status`.

Certification pass DMs are queued after the exam response with `waitUntil`, so
a slow Discord call cannot delay the result to the driver.

A failed DM (for example, the recipient has DMs disabled) is logged as failed
and never blocks the exam result or the check-in update.

### Platform admin panel

- Page: `/pitboss/admin/discord` — platform owner only; other signed-in users
  get 404.
- API: `/api/pitboss/admin/discord` — platform owner only; 404 for other
  signed-in users.
- Shows the four bot checks (bot live, roles sync, event attendance, DMs
  firing), recent DMs and recent role sync runs. No secret values are shown.

### White-label bot

The bot is white-labelled per league and named after the league it runs in.
Discord bot usernames are global per application, so the bot sets its
per-server nickname to the league name with
`PATCH /guilds/{guildId}/members/@me` (`src/lib/discord/bot-identity.ts`,
nicks capped at Discord's 32-character limit in `src/lib/discord/white-label.ts`).
The bot name comes from `rise_os.leagues.bot_name`. If that field is empty, the
bot uses the league name. League admins can change `bot_name` in the setup
dashboard (`/pitboss/admin/setup`, Bot name) or with `/setup bot_name:`. The
nickname syncs when the bot joins or auto-provisions a server, after commands
run in a linked server (cached per guild for an hour), and right after the
setup dashboard saves a new bot name. The check-in card footer shows the bot
name, and bot replies use the bot name or neutral wording instead of
"PitBoss". Missing or invalid names fall back to "PitBoss".

### League news webhook

Each league can post news to its Discord server through the bot.

- Setting: `rise_os.leagues.discord_news_channel_id` (news channel) and
  `rise_os.leagues.news_webhook_token` (secret token). Migration:
  `supabase/migrations/20261231_03_league_news_webhook.sql` also adds
  `rise_os.league_news`, one row per webhook post with the Discord message ID
  and any error.
- Set the news channel with `/setup news_channel:` or the setup dashboard
  (`/pitboss/admin/setup`, **News webhook**). Auto-detect picks a channel named
  like `news`, `announcements` or `updates`. A token is created automatically.
- The dashboard shows the full webhook URL. **New webhook link** replaces the
  token and stops the old link.
- Endpoint: `POST /api/discord/news`. Send the token as `?token=`, an
  `Authorization: Bearer <token>` header, or `X-Webhook-Token`. JSON body:
  `{ "title": "…", "message": "…", "url": "…", "image_url": "…", "division": "T2" }`
  (`title`, `url`, `image_url`, `source` and `division` are optional;
  `content` is an alias for `message`).
- Per-division news channels live on
  `rise_os.league_divisions.discord_news_channel_id` (set with
  `/division link code:T2 news_channel:#…`, or filled by auto-detect from a
  channel named like `news`, `newspaper` or `announcements`). Pass `division`
  with a code (`T2`, `F2`) or a name (`Division 2`, `D2` for a division named
  "Division 2") to post there. Without `division`, the league-wide
  `discord_news_channel_id` is used. A division with no news channel returns
  409 instead of posting in the league channel.
- The bot posts an embed whose poster name is the news channel's own name
  (read live from Discord). The footer shows the league's white-label bot name.
  If the channel name cannot be read, the embed has no poster name. Mentions are
  disabled, and links must start with `http://` or `https://`. The bot needs
  Send Messages in the news channel.

### QA readiness

Phase 5 on the QA page now requires:

- Discord bot token and application ID configured;
- at least one successful role sync run;
- at least one check-in post and one check-in response;
- at least one successful logged DM.

## Manual QA steps

1. Open `/pitboss/admin/discord` as the platform owner. Confirm the checks and
   recent lists load. Confirm a non-owner gets 404.
2. Click a check-in button on a live check-in post, or run `/checkin`.
   Confirm the league owner or commissioner gets a DM and a `checkin_status`
   row appears in Recent DMs with **Sent**.
3. Pass a certification (written exam, or practical after the written pass).
   Confirm a `cert_pass` DM arrives and is logged as **Sent**.
4. Run `/roles sync`. Confirm a role sync run appears as OK.
5. Run `/ping` in a league's Discord server. Confirm the bot's server nickname
   is the league name and the reply uses the league name.
6. Set all six QA gates for Phase 5 to pass on `/pitboss/admin/qa`. Confirm
   sign-off is allowed only when all Phase 5 checks pass.
