# Rise OS

Rise OS is a Next.js and Supabase platform that runs multiple sim racing leagues (including AARL, WSC, TRL, SRH and HRL) and team-sport dynasties on EA SPORTS College Football 25/26/27 and Madden NFL 25/26/27, plus NBA 2K, MLB The Show, NHL and EA SPORTS FC leagues. It covers league and franchise pages, driver profiles, certification exams and licences, stewarding (incidents, appeals, penalties), results and standings, telemetry and car setups, the per-game governance packet, and a Discord bot (PitBoss) that exposes much of the same data as slash commands. Warboss is a public loadout and field guide hub at `/warboss` for live shooter boards: Call of Duty (Warzone 30 ranked weapons; MW4 Multiplayer and DMZ 31 each; Black Ops 7 50; Black Ops 6 52; Modern Warfare 3 71 of 119; Call of Duty: Mobile Multiplayer and DMZ: Recon 28 current BestLoadout builds each), Battlefield 6 Multiplayer (67) and BF6 REDSEC (69), Delta Force Warfare (19 TopBuilds meta builds) and Operations (10), and WARDOGS (16 of 38 weapons). Dead or support-ended games are not listed; Warzone Mobile closed on Apr 17, 2026. Warzone Legacy weapons (MWII-BO7) are explained in a Warzone board note and guide 06; the five fixed preset attachments are unpublished, so they have no build sheets. CODM builds publish no import codes, the BestLoadout set covers 28 weapons (15 untiered), and guide 07 covers the DMZ: Recon kit. Delta Force sheets use TopBuilds' Season 12 Aurora builds and include share codes. WARDOGS uses DontLag's Season 3 builds, publishes no share codes, and covers only the 16 weapons with a published build.

Current version: **1.2.0-beta**

## Stack

| Piece | What it is |
| --- | --- |
| Web app | Next.js 14 (App Router), React 18, Tailwind CSS, installable PWA |
| Database and auth | Supabase (Postgres, Supabase Auth) |
| Hosting | Vercel for the web app |
| Workers | Two Cloudflare Workers: `pitboss-guardian` and `pitboss-proxy` |
| Discord | Interactions endpoint inside the Next.js app, plus the guardian Worker for gateway-level moderation |

Vercel and Cloudflare are separate deployment pipelines. A push to GitHub triggers both, but they build and fail independently.

## Repository layout

```
src/
  app/                  Pages and API routes (App Router)
    api/pitboss/        Racing APIs: incidents, appeals, steward, results, standings, licences, telemetry, fm setups, llm, ...
    api/franchises/     College football franchise APIs
    api/discord/        Interactions endpoint and command registration
    api/cron/           Scheduled jobs (see "Cron jobs")
    pitboss/            Racing UI
    franchise/, league/ League and franchise UI
    warboss/            Warboss meta board and field guides
  components/           Shared UI (BottomNav lives in components/ui)
  lib/
    games/              Game-title catalog (CFB/Madden/NBA/MLB/NHL/FC/F1) and governance packets
    session.ts          Server-side session (use this in API routes)
    supabase/           Supabase clients: server.ts (also getAuthedDriver), client, browser, admin
    compat/             next-auth/react compatibility shim backed by Supabase Auth
    discord/            Command router, command modules, permissions
    pitboss/            Racing domain logic (setup engine, telemetry, stewarding access, ...)
    warboss/            Warboss weapon, guide and reference-source data
  middleware.ts         Session refresh and login redirect
telemetry-forwarder/    VM-side UDP forwarder + Azure setup for live telemetry
pitboss-guardian/       Cloudflare Worker: anti-raid and anti-nuke
pitboss-proxy/          Cloudflare Worker: LLM proxy, ESPN relay, check-in countdown cron
vercel.json             Function durations and cron schedules
```

## Database

One Supabase project with three schemas:

- `public`: users and profile linkage (`users.auth_user_id`, `users.discord_id`).
- `pitboss`: racing data (drivers, contracts, licences, incidents, results, guardian config, ...).
- `rise_os`: college football data (franchises, players, ratings, ...).

Conventions every route follows:

- Name the schema explicitly on every client (`.schema('pitboss')` or `.schema('rise_os')`).
- Routes backed by Supabase data set `export const dynamic = 'force-dynamic'` and return `Cache-Control: no-store`.
- The service-role key is used only on the server. Never import a service-role client into a client component.

## Authentication

Sign-in is Supabase Auth only, either Discord OAuth or email and password (`/login`, callback at `/auth/callback`). NextAuth is no longer used.

- **Middleware** (`src/middleware.ts`) refreshes the session and redirects signed-out users to `/login`. Public paths: `/login`, `/auth`, `/api`, `/directory`, `/l/`, `/open-in-safari`. API routes do their own checks.
- **API routes** call `getSession()` from `src/lib/session.ts`. It returns `{ user }` with `id`, `userId`, `discordId`, `username`, `avatar`, or `null` when signed out. `discordId` is undefined for accounts with no Discord link.
- **Routes that need the driver record** use `getAuthedDriver()` from `src/lib/supabase/server.ts`. `src/lib/getSupabaseUserId.ts` re-exports it for older imports.
- **Client pages** still import `useSession`, `signIn` and `signOut` from `next-auth/react`. That specifier is aliased (in `next.config.js` for webpack and in `tsconfig.json` for types) to `src/lib/compat/next-auth-react.tsx`, which reads the Supabase session. The real `next-auth` package is not installed.
- **Server-to-server calls** inside the platform authenticate with the shared `PITBOSS_INTERNAL_KEY`, sent as an `X-PitBoss-Key` header.

## Discord bot (PitBoss)

Discord posts every slash command and component interaction to `/api/discord/interactions`, which verifies the signature and hands off to `src/lib/discord/commands/router.ts`. Both applications post to that one endpoint, so `src/lib/discord/verify.ts` accepts a request signed by either `PITBOSS_DISCORD_PUBLIC_KEY` or `RISE_DYNASTY_DISCORD_PUBLIC_KEY`, and rejects anything signed by neither.

To add a command:

1. Create or extend a module in `src/lib/discord/commands/` and call `registerCommand("name", handler)`.
2. Add a side-effect import for that module at the bottom of `router.ts`. If this is missed, the command silently does nothing.
3. Add the command definition to the list in `src/app/api/discord/register-commands/route.ts` (PitBoss) or `src/lib/discord/dynasty-commands.ts` (Rise Dynasty).
4. Re-register with the Discord API by opening `/api/discord/register-commands?secret=<REGISTER_COMMANDS_SECRET>`.

### Two bots

Two Discord applications sit behind the same interactions endpoint, and each registers only the commands its handlers can actually serve:

| Bot | `?bot=` | Serves | Commands |
| --- | --- | --- | --- |
| PitBoss | `pitboss` (default) | Sim racing leagues | Racing set: setup, steward, appeal, division, cap, ddv, standings, … |
| Rise Dynasty | `rise-dynasty` | College football, Madden and other team-sport leagues | `/game`, `/packet`, `/dynasty`, `/teams`, `/standings`, `/season`, `/week`, `/advance`, `/commissioner-center`, `/advance-audit`, `/motion`, `/scout`, `/draft`, `/coach`, `/development`, `/dispute` |

The Rise Dynasty token is read from `RISE_DYNASTY_DISCORD_BOT_TOKEN`, `RISE_DYNASTY_BOT_TOKEN` or `DISCORD_BOT_TOKEN`. Its application id comes from `RISE_DYNASTY_DISCORD_APPLICATION_ID`, `RISE_DYNASTY_APP_ID` or `DISCORD_CLIENT_ID` — the last is the dynasty application's own client id under its Vercel name — and, when none is set, straight off the token via `GET /users/@me`. Credential resolution lives in `src/lib/discord/bots.ts`.

A bot token is not the only way to register. When no bot token is set, the route uses the application's **OAuth2 client id + client secret** — `RISE_DYNASTY_DISCORD_CLIENT_ID` / `RISE_DYNASTY_DISCORD_CLIENT_SECRET`, or `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` — exchanging the pair at `POST /oauth2/token` (`grant_type=client_credentials`, `scope=applications.commands.update`) for a bearer token, then writing commands with `Authorization: Bearer …`. The exchange is the only way a client secret can write commands: Discord's Bot-tab token is still a separate value, and a client secret cannot be used as one for any other API call. A bot token is preferred when both exist because it does not expire.

The credential is checked against the application: the bot-token path compares the configured id with `GET /users/@me`, and the client-credentials path compares it with the application Discord names in `GET /oauth2/@me`. If they disagree the call refuses with a `mismatch` block naming both ids, instead of POSTing this bot's commands into that other application — and client credentials that resolve to the PitBoss application (by id or by name) are refused with `foreignApplication`. `tokenVerified` in a successful response means Discord confirmed the pairing; `credential` says which kind was used (`bot-token` or `client-credentials`).

- `?bot=all` registers both bots in one call.
- `?bot=list` reports which credential names are set, as booleans and never values — use it when a registration returns 500 with `needs`.
- A missing token returns `needs: ["RISE_DYNASTY_DISCORD_BOT_TOKEN", …]` rather than a generic error.

## Game titles and the governance packet

Rise OS governs more than racing. `src/lib/games/titles.ts` is the catalog of supported editions — EA SPORTS College Football 25/26/27, Madden NFL 25/26/27, NBA 2K25/26/27, MLB The Show 25/26, NHL 25/26/27, EA SPORTS FC 25/26/27 and F1 23/24/25/26 — with each edition's season shape, roster rules and the governance topics its rulebook must cover.

`rise_os.leagues.sport` holds a title id (`cfb27`, `madden26`, `f1_26`) or a family id (`cfb`, `sim_racing`) for leagues that run across editions or predate the catalog. Never compare `sport` to a literal: use `sportFamilyOf()`, `isSimRacing()`, `sportLabel()` and `sportEmoji()` from `src/lib/games/titles.ts`, which normalise both forms.

The catalog lists one edition per sport — CFB 27, Madden 27, NBA 2K27, The Show 27, NHL 27, FC 27 — because its numbers become rulebook numbers and they have to match the edition leagues are running. Racing keeps its full set (F1 23–26) since PitBoss's track and telemetry lists key off those ids. Retired ids (cfb26, madden25, …) still resolve to their family through `LEGACY_ALIASES`, so a league on an older edition labels correctly instead of dropping to "Other".

`src/lib/games/governance.ts` defines the **governance packet** for each sport family — the documents a league must publish: constitution, bylaws, competition rules, roster/cap rules, draft or recruiting policy, code of conduct, and discipline and appeals. `POST /api/leagues/create` seeds one `pitboss.rule_books` row per packet document (status `draft`), so `/league/<id>/rules` lists the whole packet immediately and commissioners only upload PDFs.

`GET /api/pitboss/admin/setup?league_id=…` grades the packet. Its **Governance packet** group has one check per required document (`todo` when the row is missing, `partial` when no PDF is uploaded, `done` when published), and its **Competition** group swaps racing checks (points table, cap config) for team-sport checks (season schedule) based on the league's title.

Catalogs are public and need no session:

| Route | Returns |
| --- | --- |
| `GET /api/games/titles` | Every title, grouped by sport family, each with its packet |
| `GET /api/games/titles/<titleId>` | One title: season shape, roster rules, topics and packet |

## SportsBoss — league governance

SportsBoss (`/sportsboss`) is the governance layer for team-sport leagues: it uses the governance packet's rules by putting **motions** (rule-change proposals) to a vote. A commissioner or governor opens a motion (`M-001`, `M-002`, …) with a category and a threshold (`simple_majority`, `two_thirds`, `unanimous`); active coaches vote yes, no or abstain; closing the motion records `passed` or `failed` from quorum (a majority of eligible voters, abstentions included) and the threshold (decided on yes + no). Pure rules live in `src/lib/sportsboss/governance.ts`, data access in `src/lib/sportsboss/data.ts`, tables in `rise_os.sportsboss_motions` and `rise_os.sportsboss_votes` (migration `20261225_02_sportsboss_governance.sql`), APIs under `/api/sportsboss/*`, and the Rise Dynasty bot serves `/motion list|open|vote|close`. The **Standings** page (`/sportsboss/standings`) shows team-sport season standings from recorded results (`rise_os.games`), with W–L–T, win pct, points for/against, point difference and conference records; racing season standings stay in PitBoss at `/pitboss/standings`, with WDC (World Drivers' Championship) and WCC (World Constructors' Championship) tabs and cards on the PitBoss page. See `docs/SPORTSBOSS.md`. Tests: `npm run test:sportsboss`.

## Dynasty backbone

A team-sport league runs a **dynasty**: the teams taking part and the coaches who hold them. `rise_os.dynasties`, `rise_os.dynasty_teams` and `rise_os.dynasty_coaches` (migration `20261130_01_dynasty_backbone.sql`) hold it; they live in `rise_os` rather than a new schema because Supabase only serves schemas listed under Project Settings → API → Exposed schemas. Access goes through `src/lib/dynasty/store.ts`, never straight from a handler.

One dynasty per league (`league_id` is unique). The dynasty carries the state every later feature advances — `season_number`, `week`, `phase` (`setup` → `preseason` → `regular` → `postseason` → `offseason`) — plus the advance `timezone`, `max_teams` and a `settings` bag for options that are still being decided, so changing them needs no migration. A coach row is a Discord member with a role (`commissioner`, `admin`, `coach`) and an optional `team_id`; leaving sets `status` to `left` and releases the team instead of deleting the row, so history keeps the name and a rejoining coach gets the same row back.

Rules the database enforces: one team name per dynasty (case-insensitive), one coach row per Discord member per dynasty, and **one active coach per team** (a partial unique index). `/teams assign` and `/teams transfer` apply that by releasing whoever held the team before assigning it.

| Command | Who | What |
| --- | --- | --- |
| `/dynasty create [name] [timezone]` | league owner/commissioner or server admin | Creates the dynasty; the caller becomes its first commissioner |
| `/dynasty join` / `leave` | anyone | Adds or removes you from the coach list |
| `/dynasty info` / `members` | anyone | State, counts, your role and team; who coaches what |
| `/dynasty add` / `remove` / `coach-role` | dynasty commissioner/admin or server admin | Manage the coach list and coach roles |
| `/dynasty advance-timezone <timezone>` | dynasty commissioner/admin or server admin | Sets the dynasty's advance timezone (IANA name) |
| `/dynasty bubble [teams]` | dynasty commissioner/admin or server admin | Sets or shows the bubble teams; `/standings`, `/dynasty info` and `/commissioner-center` show them |
| `/dynasty rankings [teams]` | show: anyone; set: managers | Publishes, shows or clears up to 25 ranked teams (public reply when set) |
| `/dynasty ready [state]` | active coaches | Marks yourself ready or not ready for the next advance; shows who is ready |
| `/dynasty role [role] [clear]` | managers | Sets the Discord role used for the dynasty; `/advance` mentions it |
| `/dynasty rules [text]` | managers (text); anyone (show) | Quick rules shown by `/dynasty info`, `/commissioner-center` and `/dispute panel` |
| `/dynasty timezone [timezone]` | active coaches | Sets your own timezone and shows the next 9 PM your time in league time |
| `/dynasty champion [team] [season] [runner_up] [record] [notes]` | show: anyone; set: staff | Shows the reigning or a season's champion; with `team`, records or replaces it in league history |
| `/dynasty coach-add name:… [role] [team]` | managers | Adds a coach by typed name (no Discord account yet), with optional role and team |
| `/dynasty coach-remove name:…` | managers | Removes a coach by typed name, frees their team, and keeps the row in history |
| `/dynasty connection [action] [league] [confirm]` | show: anyone; link/unlink: staff | Shows the server ↔ Rise OS league link, panels and last change; staff can link or unlink the server |
| `/dynasty gotw [home] [away] [week] [channel]` | show: anyone; pick: staff | Shows this week's Game of the Week, or picks it and posts or updates its card |
| `/import-screenshot [picture] [kind] [week] [token] [confirm]` | managers | Reads a screenshot and imports week results or the rankings |
| `/league audit-log [limit]` | staff | Recent recorded changes for the dynasty |
| `/league backup-create [label]` | staff | Saves a timestamped JSON backup of all dynasty data |
| `/league backup-list [limit]` | staff | Lists recent dynasty backups |
| `/league champion team:… [season] [runner_up] [record] [notes]` | staff | Records the season champion and championship details |
| `/league history-record kind:… team:… [label] [season] [notes]` | staff | Adds a historical champion, conference winner, division, award or note |
| `/league coach-career coach:… team:… [seasons] [wins] [losses] [titles] [notes]` | staff | Adds or updates a registered coach's career tenure |
| `/league coach-legacy [limit]` | staff | Ranks registered coaches using recorded careers |
| `/league coach-panel` | staff | Posts or refreshes the public coach profile panel |
| `/league history-panel` | staff | Posts or refreshes the public league history panel |
| `/league offseason-review [team] [limit]` | staff | Previews roster progression and signed recruits |
| `/league offseason-advance [team]` | staff | Applies player progression in the off-season |
| `/league panel` | staff | Posts or refreshes the public competition panel |
| `/league player-history-audit [limit]` | staff | Checks drafts, awards, history records and applied growth |
| `/league rankings [limit]` | staff | Posts or refreshes the official Top 25 (CFB) or league rankings |
| `/league recruit-prospect team:… name:… position:… [stars] [status] [priority] [class] [hometown] [state] [height] [weight] [notes]` | staff | Adds or updates a CFB 27 recruiting prospect for a team |
| `/league report home:… away:… home_score:… away_score:… [week] [notes]` | active coaches and staff | Submits a game score for manager approval |
| `/league report report:R-001 [decision] [notes]` | staff | Approves or rejects a pending score report |
| `/league result home:… away:… home_score:… away_score:… [week]` | staff | Records or corrects a final game score |
| `/league roster-audit [team] [limit]` | staff | Checks roster and recruiting records for data gaps |
| `/league roster-player name:… [team] [position] [class_year] [ovr] [jersey] [height] [weight] [hometown] [dev_trait]` | active coaches (own team) and staff | Adds or updates a roster player |
| `/league schedule [team] [week]` | anyone | Shows the current season schedule and completion |
| `/league schedule-add home:… away:… [week]` | staff | Adds a game to the current season schedule |
| `/league schedule-generate [start_week] [weeks]` | staff | Builds a balanced no-rematch round-robin schedule |
| `/league season-audit [limit]` | staff | Checks the season schedule and results for problems |
| `/league season-status` | anyone | Reviews season phase, schedule completion and readiness |
| `/league standings [limit]` | anyone | Calculates standings from recorded final scores |
| `/league-admin conference-set team:… conference:…` | staff | Assigns a registered team to a conference |
| `/league-admin playoff-bracket` | anyone | Shows the current season playoff bracket |
| `/league-admin playoff-qualify [teams]` | staff | Picks the playoff field: conference champions, then at-large teams |
| `/league-admin playoff-setup [reset]` | staff | Creates or resets the current season playoff bracket |
| `/league-admin playoff-result home:… away:… home_score:… away_score:…` | staff | Records a playoff result; winner advances automatically |
| `/league-admin season-close [force]` | staff | Checks the season, records the champion, opens the off-season |
| `/league-admin season-start [weeks]` | staff | Starts the next season after the prior season closed |
| `/matchup propose opponent:… time:… [note]` | active coaches | Proposes a game time to another coach; posts the request and DMs them |
| `/matchup list [limit]` | anyone | Lists recent game-time requests, open ones first |
| `/matchup respond request:… action:… [time] [note]` | the opponent or staff | Accepts, declines or counters a game-time request |
| `/matchup cancel request:…` | the requester or staff | Cancels an open game-time request |
| `/notifications channel [channel]` | staff | Sets the public announcement channel |
| `/notifications event event:… enabled:…` | staff | Turns an announcement category on or off |
| `/notifications test` | staff | Sends a test message to the configured announcement channel |
| `/panels refresh` | staff | Refreshes every saved public panel for the league in one go |
| `/poll create question:… options:…` | staff | Posts a public reaction poll in the Competition panel channel |
| `/reliability profile [coach]` | anyone | Shows a coach's dispute history in this dynasty |
| `/reset-dynasty confirm:… [note]` | staff | Backs up the dynasty, then restarts it at Off-Season week 0 |
| `/season-schedule schedule:…` | staff | Imports a whole season schedule from one paste |
| `/teamnotifications alerts [days]` | staff | Checks for repeated notification failures and counts |
| `/teamnotifications export [days]` | staff | Exports recent notification history as a CSV attachment |
| `/teamnotifications health [days]` | staff | Shows notification delivery outcomes and counts |
| `/teamnotifications history [status] [limit]` | staff | Recent notification sends and failures, newest first |
| `/teamnotifications retention [days]` | staff | Shows or sets how many days of notification history to keep (1–365) |
| `/teamnotifications status` | staff | Checks the announcement channel, event switches and 7-day delivery |
| `/teamnotifications summary [days]` | staff | Compact delivery summary for the last 7 days |
| `/teamnotifications test` | staff | Posts a test embed in the configured announcement channel |
| `/teamnotifications timeline [days]` | staff | Groups failures into incidents and shows recovery |
| `/awards review [season] [limit]` | staff | Lists recorded season awards and flags records that need a look |
| `/community setup [channel]` | staff | Sets the community requests channel for this dynasty |
| `/community queue [status] [limit]` | staff | Lists community requests waiting for review |
| `/community review request:… action:… [note]` | staff | Approves, declines or reopens one community request |
| `/database-recovery verify` | staff | Checks dynasty data for problems and shows the latest backups |
| `/database-recovery restore backup:… confirm:true` | staff | Restores dynasty data from a saved backup in one transaction; saves a safety copy first |
| `/teams setup [names:…] [conference] [division] [channel]` | same managers | Adds teams by name (existing names are reported, never renamed or reset); with no names, posts the team selection panel in `channel` or the current channel |
| `/teams list` | anyone | Every team and the coach holding it |
| `/teams assign` / `transfer` | same managers | First team, or moving between teams |
| `/teams emoji` | same managers | Emoji shown beside a team in lists |
| `/teams sync` | same managers | Pulls the team list from the league's Rise OS franchises |
| `/teams emoji-sync [overwrite]` | same managers | Matches server custom emojis to team names; keeps existing emojis unless `overwrite:true` |
| `/teams history [limit]` | same managers | Recent team claim, release, repair and panel events |
| `/teams refresh` | same managers | Refreshes the existing team selection panel message |
| `/teams repair [apply]` | same managers | Finds inconsistent team claims; previews unless `apply:true` |
| `/teams diagnostics` | same managers | Inspects team claims, franchise matches and saved panel messages |
| `/week-control action:… [week] [phase]` | staff | Commissioner override: advance one step, set a week/phase, or regress a week |
| `/weekly-ops add home:… away:… [week] [note] [channel]` | staff | Publishes an official matchup card and saves it |
| `/weekly-ops edit id:… [home] [away] [week] [note]` | staff | Edits a published matchup card in place (`note:-` clears the note) |
| `/weekly-ops feature [id] [home] [away] [week] [channel]` | staff | Sets the Game of the Week card; one per week |
| `/weekly-ops list [week]` | staff | Lists published weekly ops items |
| `/weekly-ops remove id:…` | staff | Removes a weekly ops item and its card |
| `/weekly-ops team-season team:…` | anyone | Shows every scheduled game and result for one team this season |
| `/week show` | anyone | The current week's matchups and what's still unplayed |
| `/week post` | same managers | Posts that card in the channel |
| `/week scores [week:…] [picture:…] [token:…] [confirm:true]` | same managers | Records a week's results from a screenshot — the week being played by default, or any past week or bowl week (`week:16`); a result already recorded is reported, never replaced |
| `/week schedule [picture:…] [token:…] [confirm:true]` | same managers | Adds fixtures from a screenshot of the schedule; pairings already on the calendar are skipped |
| `/season playoffs` | same managers | Names the post-season field by hand, in seed order |
| `/season bowls week [games:…] [picture:…] [token:…] [confirm:true]` | same managers | Names the bowl games for a post-season week; no `games` lists the game's bowls, `auto` fills from that list, a `picture` of the bowl screen is read for them |
| `/season start [weeks]` | same managers | Opens the preseason, optionally setting the regular-season length |
| `/season status` | anyone | Season, phase and week, weeks remaining, and what `/advance` does next |
| `/advance [weeks]` | same managers | Closes one week (or several) and posts the result publicly |

### Week and season state

`src/lib/dynasty/season.ts` is the state machine behind `/season` and `/advance`. It is pure — it computes the next state and describes it — and `store.applyDynastyState` performs the one write.

```
setup ──/season start──▶ preseason (week 0) ──/advance──▶ regular week 1
regular week n ──/advance──▶ regular week n+1        (n < regularWeeks)
regular week N ──/advance──▶ postseason round 1      (when the title has playoffs)
postseason round r ──/advance──▶ postseason round r+1
postseason round R ──/advance──▶ offseason ──/season start──▶ preseason, season n+1
```

`setup` and `offseason` are the only phases `/advance` cannot leave: the season has to be opened on purpose, so nobody can skip a season by holding down the advance button. Week `0` is reserved for the preseason and the off-season, which means a non-zero week always means "in the regular season or the playoffs", and the phase says which.

Regular-season length and playoff depth come from the game title's season shape (`src/lib/games/titles.ts`) — CFB runs 16 playing weeks, Week 0 through conference championship week; Madden 18 from Week 1 — so a new dynasty is scheduled without anyone typing the numbers. `settings.regular_weeks` and `settings.playoff_weeks` on the dynasty row override them when a league's rulebook says otherwise, and `/season start weeks:…` writes the first.

Every transition is written with the state it was read from: the update matches `season_number`, `week` and `phase`, so two commissioners running `/advance` at the same moment get one advance and one refusal instead of a skipped week. `/advance` also records `settings.last_advance`, which `/season status` shows.

### Teams come from the app

`/teams sync` is the bridge between the PWA and the bot. It reads the league's `rise_os.franchises` — the rows the Rise OS Franchises screen lists — adds any franchise the dynasty is missing, updates abbreviation, division, colour and the GM flag where the app's copy differs, and puts a coach on the team their franchise names them GM of. It never deletes: a team added with `/teams setup` that no franchise matches is reported back and left alone, so re-running it is safe and says how much actually moved.

Reads in `src/lib/dynasty/store.ts` return a `Result` instead of a bare value. A failed query used to be indistinguishable from an empty one, which is how a missing table `GRANT` surfaced as "this league doesn't have a dynasty yet" and sent a commissioner to `/dynasty create`; a failure now carries the database's own message and every command shows it.

### Schedule, results and playoffs

A dynasty's week *is* the league's calendar week in `rise_os.games`, starting at the title's first week — Week 0 for college football, which plays a real Week 0 slate. The preseason is the phase *before* Week 0 and has no week of its own; there is nothing to play and nothing to check. Each playoff round lands on the week `rise_os.week_labels` names for it — "Playoffs - First Round" is week 17 on a CFB calendar, the championship week 20. `/season status` lists the exact weeks the bracket will use, so the labels can be checked against the game's own calendar before a season's bracket is written. `/week show` reads those fixtures, `/week post` puts the same card in the channel, and nothing is retyped.

`/advance` refuses to close a week that still has unplayed games on record and lists them; `force:true` moves on anyway. A week with no fixtures at all never blocks, so a league that keeps its schedule somewhere else can still advance.

Two of the commands read the game's own screens instead of the app. `/week scores [week:…] picture:…` takes a screenshot of results and records the scores it can place on them — the week being played by default, or the week named with `week:`, which is how a past week or the bowl week (week 16 on a CFB calendar) gets filled in after the dynasty has moved on; `/week schedule picture:…` takes a screenshot of the schedule and adds the fixtures it shows to the regular-season weeks it names. Both are for the same managers as `/week post`, both go through the vision model `/steward` uses (so they need `PITBOSS_INTERNAL_KEY` and the PitBoss worker on the deployment), and both answer after Discord's three-second window, so the reply lands when the read finishes rather than inside the interaction. Neither replaces a decision already made: a result the app holds is left alone and printed beside the picture's score where the two disagree, and a pairing already on the calendar is skipped. A game the picture doesn't place is listed rather than guessed at — no week printed beside it and it isn't added, because Week 0 is a real slate and a missing week can't be read as zero; no score printed and it isn't recorded, because the app reads 0–0 as unplayed. A team plays one game a week, so a picture that names a team twice drops the second game and says which — FCS placeholders aside, since the game itself reuses the same FCS schools as opponents in several games in a week. A read that places nothing saves nothing, and says so.

All three picture commands are a preview first. The first pass writes no league data at all — it keeps the plan it printed against a token, in the dynasty's settings, for half an hour: it reads the picture, works out what it would do, and prints it — what it would add, how many are already there, what it would skip and why, and which teams it couldn't match — headed `Preview — nothing saved yet.` A schedule preview names the fixtures it would add, week by week — up to six a week for the first four weeks, then a count of the rest — and the confirming pass reports what it wrote with those same lines: a misread that finds the right number of games in the wrong places looks perfect as a count, so the names are the point. The preview hands back a token (`**Token ABC123**`), and sending that token with `confirm:true` writes exactly the plan it printed: the confirming pass replays the plan the preview kept instead of reading the picture a second time, so a screenshot re-encoded on its second send, or a vision answer that varies by a game, cannot change what is saved. The token lives in the dynasty's settings alongside the bowl names and the playoff field, and the write only lands while those settings still read exactly as they did when the plan was merged onto them, so a preview can never drop a name or a field written in the same minute. A scores replay also checks each fixture before writing it: a result recorded after the preview stands, and the replay lists it as left alone instead of overwriting it. Sending the same picture again with `confirm:true` and no token is the fallback — it does the writing the old way, reading the picture once more — and so is a token that has expired (tokens last 30 minutes) or was already used. The numbers in the preview are the guard's own answer, not a second guess: the fixture writer runs the identical walk with an insert suppressed, so a preview can't claim a game the write would skip. This is what keeps a bad reading of a 14-week schedule out of the database — the cost of a wrong read is one re-read, not a clean-up.

Bowls don't pause the playoffs: the quarterfinals and semifinals are bowl games themselves, and everyone else's bowls are played in those same weeks. The one week that carries bowls and no round — week 16 on a CFB calendar — gets a card of its own, so it isn't a dead week between the conference championship and the first round: once a dynasty is in the post-season, `/week show` and `/week post` append each bowl week with fixtures on record, listing its fixtures and counting how many are still unplayed. Bowl rows are the app's imports rather than the bracket's, so a bowl result never seeds the field and an unplayed bowl never blocks `/advance`; the card says so, because 30 unplayed bowls otherwise look like they should hold the playoffs up.

The game's bowl names aren't in `rise_os.games`, so the commissioner supplies them once: `/season bowls week:16 games:"Memphis = Citrus Bowl, Toledo = Las Vegas Bowl"` names the week's games, and the same command names the quarterfinals, semifinals and final on their weeks (`week:18 games:"Michigan = Rose Bowl, …"`). The game's own lineup ships in the title's season shape (`bowls` in `src/lib/games/titles.ts`) — the 37 bowl-week bowls and the New Year's Six rounds — so `/season bowls week:18` with no `games` lists the names to copy, and `games:auto` fills that week's card from the list in order. Auto is a starting point, not an answer: Rise OS records no bowl assignment, so the order is the card's, and a commissioner still checks each game against the game and renames the ones that differ. `/season status` carries a **Bowl names** line showing every post-season week as `23 named` or `not named`. Names are stored against the team, so a name follows its game whichever side of the fixture that team is on, and they're scoped to the season they were named for. They are a label only — naming a bowl changes no result, seed or advance — and `games:clear` removes a week's names. A screenshot works as well as typing: attach it as `picture:` on the same command and the bowl names are read off the game's bowl screen by the vision model `/steward` uses, then printed back against the week's games so a commissioner can check each one and saved when the same picture comes back with `confirm:true` — the picture path only produces what `games:"Team = Bowl"` would, and it never replaces a name set by hand: it fills the games that have none and lists the ones where the picture disagrees with yours, so a bad read can't quietly rename a bowl. As with the other two, a picture preview hands back a token and confirming replays that plan rather than reading the picture again, and a bowls replay fills only the games that still have no name set: a name set after the preview stands, and the replay lists it as left alone instead of overwriting it. It needs `PITBOSS_INTERNAL_KEY` and the PitBoss worker on the deployment, and says so plainly when they're missing. When `/advance` opens a round, the round's post lists its pairings with the name set for each game in front (`• **Rose Bowl** — Michigan @ Oregon`), so the channel sees the bowls alongside the matchups the bracket just drew; a round with no names set reads exactly as before, and an unnamed game in a named round keeps the bare pairing.

When the regular season ends, the post-season is built from the standings the results support: seeds 1–4 get byes in a 12-team, 4-round field, and 5v12, 6v11, 7v10, 8v9 go on the calendar in the first-round week. Later rounds follow the fixed bracket: standard seeding order, so the 1 seed's half cannot meet the 2 seed's before the final, and a 5 seed that beats the 12 travels to the 4 rather than being handed the 1. Survivors are read from the recorded results round by round. Every pairing is written back to `rise_os.games`, which means the app shows the round and an unplayed playoff game blocks the next `/advance` exactly like a regular-season one. Those rows carry the league's season from `rise_os.seasons` (created on first use), and the playoff weeks are read back through it, so one season's week 17 is never read as the next season's — a new season starts with an empty bracket, not last year's. A league with no results on record gets a note instead of an invented bracket.

Seeding has a floor: every seed must have played **9 of 12** regular-season games (three quarters of the title's season, `BRACKET_SAMPLE_RATIO`) before the bracket builds itself, because two weeks of results leaves half a league undefeated and the tiebreak then settles the field on two games of point differential. `/advance` refuses and names the rule and the short seeds; `confirm:true` overrides it and says so on the round it built. A commissioner who knows the field from the game's own CFP screen can skip the standings entirely with `/season playoffs teams:…` in seed order (`teams:clear` to go back), and the bracket uses that order for every round. The field is scoped to the season it was named for, so last year's seeds cannot seed this year's bracket.

These commands are registered on the Rise Dynasty bot only (`?bot=rise-dynasty`); PitBoss keeps the racing set. SportsBoss commands (`/motion`, `/scout`, `/draft`, `/coach`) share the app's data modules — see `docs/SPORTSBOSS.md`.

## Workers

### pitboss-guardian

Multi-tenant anti-raid and anti-nuke worker. One Durable Object holds the single Discord Gateway connection for the whole bot and auto-provisions every guild's settings into `pitboss.guardian_guild_config`. A cron trigger pings `/start` every five minutes as a self-heal. Admin endpoints: `/start`, `/guilds`, `/status`, `/lockdown`, `/endlockdown`, `/reload-config`.

### pitboss-proxy

Endpoints: `/infer`, `/steward`, `/setup-feedback`, `/espn-relay` and `/health`. It fronts the LLM providers (OpenRouter, Groq, OpenAI, Anthropic) so slow model calls stay out of Vercel function limits, and a one-minute cron updates check-in countdown posts.

The Next.js app reaches it through `PITBOSS_WORKER_URL`. `/api/pitboss/llm` accepts either a signed-in session or `X-PitBoss-Key`.

Both Workers use Wrangler 4 and have a `build` script (`wrangler deploy --dry-run --outdir dist`) so Cloudflare's default `npm run build` step succeeds.

## Cron jobs

Schedules live in `vercel.json` and run in UTC. Each route checks `Authorization: Bearer $CRON_SECRET`.

| Route | Schedule |
| --- | --- |
| `/api/cron/ea-ratings-all` | Daily 06:00 |
| `/api/cron/hbcu-rosters` | Mondays 09:00 |
| `/api/cron/cfb-irl-records` | Mondays 10:00 |
| `/api/cron/racing-team-records` | Mondays 11:00 |

`/api/cron/ea-ratings` (single team) exists and is not scheduled.

## Environment variables

Names only. Set values in Vercel (web app) and with `wrangler secret put` (Workers).

**Web app (Vercel)**

- Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`
- Discord: `PITBOSS_DISCORD_BOT_TOKEN`, `PITBOSS_DISCORD_APPLICATION_ID`, `PITBOSS_DISCORD_PUBLIC_KEY`, `DISCORD_BOT_TOKEN`, `DISCORD_APP_ID`, `RISE_DYNASTY_DISCORD_BOT_TOKEN` (or `RISE_DYNASTY_BOT_TOKEN` / `DISCORD_BOT_TOKEN` — a token for the other application is refused, not used), `RISE_DYNASTY_DISCORD_PUBLIC_KEY` (the dynasty app's Interactions Endpoint key; without it that app's signed requests are rejected), `RISE_DYNASTY_DISCORD_APPLICATION_ID` (optional — the Rise Dynasty app id is also read from `DISCORD_CLIENT_ID`, and derived from the token when both are absent), `RISE_DYNASTY_DISCORD_CLIENT_ID` / `RISE_DYNASTY_DISCORD_CLIENT_SECRET` (optional — the dynasty app's OAuth2 pair, used to register commands when no bot token is set; the generic `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` are read as the same application), `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` (the dynasty app's OAuth2 pair: registers commands via a client-credentials bearer token; does not verify interactions and is not a bot token), `REGISTER_COMMANDS_SECRET`
- Platform: `PITBOSS_INTERNAL_KEY`, `PITBOSS_WORKER_URL`, `GUARDIAN_WORKER_URL`, `NEXT_PUBLIC_APP_URL`, `TELEMETRY_UDP_HOST` (public IP of the telemetry VM, shown to drivers on `/pitboss/telemetry`)
- Jobs: `CRON_SECRET`, `PITBOSS_CHECKIN_REMINDER_CRON_SECRET`
- Other: `GROQ_API_KEY` (voice transcription), `GOOGLE_SHEETS_CLIENT_EMAIL`, `GOOGLE_SHEETS_PRIVATE_KEY`, `GOOGLE_SHEETS_EFRL_JURY_ID`
- Provided by Vercel: `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`

**pitboss-guardian secrets**: `DISCORD_BOT_TOKEN`, `DISCORD_APP_ID`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

**pitboss-proxy secrets**: `PITBOSS_INTERNAL_KEY`, `PITBOSS_DISCORD_BOT_TOKEN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_KEY`, `ANTHROPIC_KEY`

## Running locally

```
npm install
npm run dev          # web app on http://localhost:3000
npm run build        # production build
npm run lint
```

Workers (run inside `pitboss-guardian/` or `pitboss-proxy/`):

```
npm install
npm run dev          # wrangler dev
npm run deploy       # wrangler deploy
```

`pitboss-proxy` and `ticket-sweep` also have `npm run typecheck`. `pitboss-guardian/src/index.ts` is
checked in as an untyped bundle, so it has no typecheck script rather than one that always fails.

## Things worth knowing

- Next.js 14 passes `params` to routes and pages as a plain object. Do not write them as promises until the framework upgrade.
- The PWA service worker never caches `/api/*`, league rules pages or driver profile pages (`NetworkOnly` rules in `next.config.js`). If a page looks stale, check there first.
- Track deep links for the FM setup tool work at `/pitboss/fm-setups/<track-slug>` or `/pitboss/fm-setups?track=<track-slug>`.
- The racing team roster is served by `/api/pitboss/franchises/<leagueId>/<franchiseId>/roster`; `/franchise/<leagueId>/<franchiseId>/roster` delegates to the same handler.
