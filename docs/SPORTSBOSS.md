# SportsBoss — league governance

SportsBoss is the governance layer for team-sport leagues. The governance
packet (`src/lib/games/governance.ts`) says what a league must publish:
constitution, bylaws, competition rules, roster or cap rules, draft or
recruiting policy, conduct, and discipline. SportsBoss is where the league
uses those rules: members put **motions** (rule-change proposals) to a vote,
and the voted tally decides whether the motion passes.

This first slice covers motions and votes: open a motion, vote yes / no /
abstain, and close it. A closed motion is the register of passed and failed
changes the Bylaws document asks for.

## What is in this slice

| Part | Where |
| --- | --- |
| Migration (motions, votes) | `supabase/migrations/20261225_02_sportsboss_governance.sql` |
| Migration (drafts, picks) | `supabase/migrations/20261225_03_sportsboss_draft.sql` |
| Migration (scouting board, coach profiles) | `supabase/migrations/20261225_04_sportsboss_scouting_coaching.sql` |
| Migration (player development, disputes) | `supabase/migrations/20261226_02_sportsboss_development_disputes.sql` |
| Migration (dispute evidence, rulings, panel) | `supabase/migrations/20261226_03_sportsboss_dispute_discord.sql` |
| Migration (dynasty tools: coach timezones, ready marks, audit log, backups) | `supabase/migrations/20261226_04_sportsboss_dynasty_tools.sql` |
| Migration (league history records, coach careers) | `supabase/migrations/20261226_05_sportsboss_league_history.sql` |
| Migration (community requests) | `supabase/migrations/20261228_03_community_items.sql` |
| Migration (score reports) | `supabase/migrations/20261226_06_sportsboss_score_reports.sql` |
| Pure rules (validation, tally, quorum, thresholds) | `src/lib/sportsboss/governance.ts` |
| Pure rules (draft order, picks) | `src/lib/sportsboss/draft.ts` |
| Pure rules (CFB 27 prospect validation) | `src/lib/sportsboss/scouting.ts` |
| Pure rules (player growth, dispute validation) | `src/lib/sportsboss/development.ts`, `src/lib/sportsboss/disputes.ts` |
| Pure rules (league history, coach careers, legacy ranking, panels, score report numbers, audits) | `src/lib/dynasty/league-tools.ts` |
| Server data access (motions) | `src/lib/sportsboss/data.ts` |
| Server data access (coaching) | `src/lib/sportsboss/coaching.ts` |
| Server data access (draft) | `src/lib/sportsboss/draft-data.ts` |
| Server data access (scouting) | `src/lib/sportsboss/scouting-data.ts` |
| Server data access (development, disputes) | `src/lib/sportsboss/development-data.ts`, `src/lib/sportsboss/dispute-data.ts` |
| Server data access (league audits) | `src/lib/sportsboss/league-audit-data.ts` |
| Shared module list | `src/lib/sportsboss/modules.ts` |
| Signed-in actor helper | `src/lib/sportsboss/actor.ts` |
| APIs | `GET /api/sportsboss/leagues`, `/api/sportsboss/motions`, `/api/sportsboss/coaching`, `/api/sportsboss/coaching/profile`, `/api/sportsboss/draft`, `/api/sportsboss/draft/<id>`, `/api/sportsboss/draft/<id>/pick`, `/api/sportsboss/draft/<id>/reset`, `/api/sportsboss/scouting`, `/api/sportsboss/scouting/<id>`, `/api/sportsboss/discord` |
| App pages | `/sportsboss` (dashboard tile **SportsBoss**), `/sportsboss/calendar`, `/sportsboss/franchise`, `/sportsboss/draft`, `/sportsboss/scouting` (CFB 27 only), `/sportsboss/coaching`, `/sportsboss/discord` |
| Discord commands (Rise Dynasty bot) | `/motion list|open|vote|close`, `/scout list|add|update|remove`, `/draft list|board|create|pick|undo|reset|delete`, `/coach list|profile|assign`, `/teams info`, `/standings`, `/commissioner-center`, `/advance-audit`, `/development set|review|apply`, `/dispute open|submit|list|cases|assign|decide|history|panel|reconcile|retry-notifications`, `/dynasty advance-timezone`, `/dynasty bubble`, `/dynasty rankings|ready|coach-role|role|rules|timezone`, `/dynasty champion|coach-add|coach-remove|connection|gotw`, `/import-screenshot`, `/league audit-log|backup-create|backup-list|champion|history-record|coach-career|coach-legacy|coach-panel|history-panel|offseason-review|offseason-advance|panel|player-history-audit|rankings|recruit-prospect|report|result|roster-audit|roster-player|schedule|schedule-add|schedule-generate|season-audit|season-status|standings`, `/league-admin conference-set|playoff-bracket|playoff-qualify|playoff-result|playoff-setup|season-close|season-start`, `/matchup propose|list|respond|cancel`, `/notifications channel|event|test`, `/panels refresh`, `/poll create`, `/reliability profile`, `/reset-dynasty`, `/season-schedule`, `/teamnotifications alerts|export|health|history|retention|status|summary|test|timeline`, `/teams diagnostics|emoji-sync|history|refresh|repair`, `/week-control`, `/weekly-ops add|edit|feature|list|remove|team-season`, `/awards review`, `/community setup|queue|review`, `/database-recovery verify|restore` |
| Tests | `scripts/sportsboss.test.mjs` (`npm run test:sportsboss`) |

## How a motion works

1. A **governor** opens a motion. The motion gets a number per league
   (`M-001`, `M-002`, …), a category that maps to a governance packet document
   family, and a threshold.
2. **Eligible voters** vote yes, no or abstain. A voter may change their ballot
   while the motion is open; there is one ballot per voter per motion.
3. A governor **closes** the motion. The result is `passed` or `failed` from
   quorum and the threshold, or the motion can be **withdrawn**.

### Quorum and thresholds

- **Quorum**: a majority of eligible voters (`ceil(eligible / 2)`, at least one)
  must cast a ballot. Abstentions count toward quorum. A league with no eligible
  voters has no quorum.
- **Threshold** is decided on yes + no (abstentions do not count):
  - `simple_majority` — yes > no
  - `two_thirds` — yes ≥ 2/3 of (yes + no)
  - `unanimous` — at least one yes and no no votes
- A motion fails when quorum is not met, even if the threshold is met.

## Who can do what

| Action | Who |
| --- | --- |
| Read motions | Any signed-in user; Discord commands in the league's server |
| Open, close or withdraw | League commissioner (`rise_os.leagues.commissioner_id`), an active dynasty `commissioner` or `admin`, or a racing league owner / co-owner / commissioner |
| Vote | Active coaches of the league's dynasty (`rise_os.dynasty_coaches`, keyed by Discord id). For a league with no dynasty, driver members of `pitboss.driver_leagues` |
| Vote from the web | The account needs a linked Discord id, because ballots are keyed by Discord id |

## Data

Both tables live in `rise_os` with RLS enabled and grants to `service_role`
only, matching the dynasty tables:

- `rise_os.sportsboss_motions` — one motion per row. Unique `(league_id,
  motion_number)`.
- `rise_os.sportsboss_votes` — one ballot per row. Unique `(motion_id,
  voter_id)`.

A failed query is returned as an error result, not treated as an empty list.

## Coaching

The Coaching page lists a team-sport league's active dynasty coaches, the team
each one holds, the open teams, and each coach's profile (offense scheme,
defense scheme, notes).

- A coach can edit their own profile; a governor (league commissioner or active
dynasty commissioner/admin) can edit any profile.
- A governor can assign a coach to a team, move them, or release them
  (`POST /api/sportsboss/coaching` with `coach_id` and `team_id`; `team_id: null`
  releases the team). In Discord this is `/coach assign coach:@user team:"Team"`
  (`team:none` releases them), and `/coach profile coach:@user` edits another
  coach's profile as a governor.
- Profiles live in `rise_os.sportsboss_coach_profiles`, keyed by
  `(dynasty_id, discord_id)`.

## Draft

A team-sport league runs a rookie or free-agent draft from `/sportsboss/draft`.

- A governor creates a draft (rounds default to the game title's draft length:
  Madden 7, NBA 2K 2, MLB 20, NHL 7; CFB and FC keep 3 with a note that the game
  has no rookie draft). The draft order is the dynasty's team list, repeated
every round (linear, not snake).
- A pick can be recorded by a governor or the coach of the team on the clock.
  A governor can undo the last pick, reset the draft (clear all picks, reopen)
  or delete the draft. In Discord: `/draft undo`, `/draft reset`, `/draft delete`.
- The board shows every round and a picks-by-team summary.

## Scouting (CFB 27)

`/sportsboss/scouting` is the CFB 27 recruiting board for coaches. It is shown
only for leagues in the `cfb` sport family and returns 400 for other sports.

- Any signed-in member with league access can read the board.
- A governor or an active coach of the league's dynasty can add, update and
  remove prospects, even before the coach holds a team. A prospect added by a
  coach with a team records that team.
- Fields: name, position, recruit class, stars (1–5), height, weight, hometown,
  state, recruiting status (`target`, `offered`, `committed`, `signed`,
  `dropped`), priority (1–5) and notes.
- Rows live in `rise_os.sportsboss_prospects`; one prospect per league and
  position (case-insensitive name).

## Franchise and standings

The Franchise page lists a team-sport league's teams with record, coach and a
link to the team roster.

The **Standings** page (`/sportsboss/standings`) is the season standings for a
team-sport league. It picks from the signed-in user's team-sport leagues and
shows one row per franchise: rank, logo/emoji, conference and division, W–L–T,
win pct, games played, points for, points against, point difference, and the
conference record. Results come from `rise_os.games` regular-season weeks only,
up to the game title's last regular-season week (or all weeks when the league
has no dynasty yet). A game counts when it has a played date or any score, and
a tie counts as half a win — the same rules as the Discord `/standings`
command. Conference, division and emoji come from the league's `dynasty_teams`
rows when the team name matches. When teams have conferences, tabs filter to
one conference and sort by conference win pct. Data comes from
`GET /api/sportsboss/standings?league_id=…` (`src/lib/sportsboss/standings.ts`
and the pure helpers in `src/lib/sportsboss/standings-tools.ts`). Racing
leagues are refused there: PitBoss owns the racing season championships at
`/pitboss/standings` — WDC (World Drivers' Championship) on the drivers tab and
WCC (World Constructors' Championship) on the teams tab — reachable from the
PitBoss page (WDC Standings and WCC Standings cards) and each racing league
page.

- `/standings [limit]` shows every franchise best first by wins, with titles.
  On a racing league the same command still shows driver standings: the handler
  in `src/lib/discord/commands/standings.ts` branches on the league's sport.
- `/teams info team:… [limit]` shows one team's record, titles and roster from
  `rise_os.franchises` and `rise_os.players` — the same data as
  `/franchise/<leagueId>/<teamId>`. `GET /api/franchises/<leagueId>/<teamId>/roster`
  returns those players for team-sport leagues and keeps the driver-contract
  shape for racing leagues.

## Commissioner center and advance audit

- `/commissioner-center` is the commissioner's dashboard for one dynasty:
  season state, what `/advance` does next, this week's unplayed games, coaches
  without a team, open teams, open motions, open drafts and the governance
  packet documents still missing a PDF. Each item names the command that fixes
  it. Commissioners, admins and league owners only.
- `/advance-audit [limit]` lists recent week advances: who moved the dynasty,
  from which state to which, whether it was forced past unplayed games, and what
  stopped it short. Each `/advance` writes one row to
  `rise_os.dynasty_advances` (migration `20261226_01_dynasty_advances.sql`); a
  failed log write never blocks the advance.

## Player development

Growth on team-sport rosters uses `rise_os.sportsboss_player_development` (one
row per player: potential 40–99, focus, last applied season) and the player's
current overall in `rise_os.players.ovr`. Pure rules: `development.ts`.

- **Growth rule** (one offseason): dev trait first — Elite or X-Factor +4,
  Star or Superstar +3, Impact +2, Normal +1; otherwise class year — Freshman
  +4, Sophomore +3, Junior +2, Senior/Graduate +1. No trait and no recognised
  class year gives +1. Growth stops at potential and never lowers overall.
- `/development set player:… [team:…] [overall:…] [potential:…] [focus:…]` sets
  a roster player's overall, potential and focus. Staff (commissioner, admin or
  league owner) or the coach of that player's team. Potential is needed the
  first time. `focus:clear` removes the focus.
- `/development review [team:…] [limit:…]` previews the season's growth:
  overall → projected, capped at potential. Players already applied this season
  show the applied mark instead of a second gain.
- `/development apply [team:…]` (staff only) writes the projected overall to
  `rise_os.players.ovr` once per season and marks `applied_season`. Running it
  again in the same season skips those players.

## League disputes

Cases live in `rise_os.sportsboss_disputes`, numbered per league (`D-001`,
`D-002`, …). Pure rules: `disputes.ts`.

- `/dispute open title:… body:… [category:…]` — any active coach or governor
  opens a case. Categories: game result, roster, rules, conduct, other.
- `/dispute submit title:… body:… [category:…] [screenshot:file]` — the same,
  with a screenshot. The image is copied into the private `incident-evidence`
  storage bucket (`evidence_path`, `evidence_filename`), so it does not die
  when the Discord link expires.
- `/dispute list [status:…] [limit:…]` — cases in the league with status
  counts; `/dispute history [limit:…]` lists decided cases.
- `/dispute cases [status:…] [search:…] [limit:…]` — staff case queue (default:
  active = open + assigned).
- `/dispute assign dispute:… [staff:@user]` — staff assign a case to a
  commissioner, admin or league owner (default: yourself).
- `/dispute decide dispute:… decision:… [outcome:resolved|dismissed]` — staff
  record the decision. Decided cases leave the active queue and appear in
  `/dispute history`. The command also posts the public ruling in the channel
  (`ruling_channel_id`, `ruling_message_id`) and DMs the coach who filed it
  (`notify_status` = sent, failed or skipped).
- `/dispute panel` (staff) — posts the support panel in the current channel:
  how to file, case counts and the last three rulings. When `/dynasty rules`
  has saved quick rules, the panel shows them too. Running it again edits
  the same message; the location is saved in
  `rise_os.sportsboss_discord_panels`. Running it in another channel moves the
  panel there and deletes the old message.
- `/dispute reconcile` (staff) — checks the saved ruling message of every
  decided case. A deleted ruling is posted again in its channel; a case decided
  before rulings were saved is posted in the current channel. It checks the 25
  most recent decided cases per run.
- `/dispute retry-notifications` (staff) — sends the ruling DM again to the
  filer of every decided case whose DM failed or was never sent. It tries the 25
  most recent per run and reports the ones that still fail (usually DMs closed).

`/commissioner-center` lists open disputes as a to-do item.

## Dynasty settings

- `/dynasty advance-timezone timezone:…` — sets `rise_os.dynasties.timezone`
  (an IANA name such as `America/New_York`). Commissioners, admins and server
  admins only. `/dynasty info`, `/season status` and `/commissioner-center`
  show the saved timezone.
- `/dynasty bubble [teams:…]` — sets the bubble teams, e.g.
  `teams:Alabama, Georgia, Oregon` (team names or abbreviations, up to 16), or
  `teams:clear` to empty them. Without `teams` it shows the saved list. Saved in
  `rise_os.dynasties.settings.bubble_teams` and shown by `/standings`,
  `/dynasty info` and `/commissioner-center`.
- `/dynasty rankings [teams:…]` — publishes up to 25 ranked teams in order, e.g.
  `teams:Alabama, Georgia, Oregon` (team names or abbreviations; a leading
  `1.` is dropped). `teams:clear` empties the list and no `teams` shows the
  saved ranking. The set reply is public, so the ranking is posted in the
  channel. Saved in `rise_os.dynasties.settings.rankings`.
- `/dynasty ready [state:ready|not-ready]` — any active coach marks themselves
  ready or not ready for the next advance. Without `state` it shows ready,
  not-ready and no-answer coaches for the current season, week and phase. Rows
  live in `rise_os.dynasty_ready`, one per coach per season, week and phase, so
  a new week starts with no answers. `/commissioner-center` shows the count and
  not-ready names.
- `/dynasty role [role:@Role] [clear:true]` — sets the Discord role used for
  this dynasty, saved in `rise_os.dynasties.settings.discord_role_id`. Without
  options it shows the current role. `/advance` mentions the role at the top of
  the advance post. The old coach-role change is now
  `/dynasty coach-role coach:@user role:…`.
- `/dynasty rules [text:…]` — saves the quick rules text (up to 1000
  characters), or `text:clear` to empty it. No `text` shows the current text.
  Shown by `/dynasty info`, `/commissioner-center` and `/dispute panel`.
- `/dynasty timezone [timezone:…]` — sets your own IANA timezone on your coach
  row (`rise_os.dynasty_coaches.timezone`). Without `timezone` it shows your
  timezone and the next 9 PM your time, with the same moment in the league
  timezone. The bot does not send an automatic 9 PM message yet; the saved
  timezone is the input for that reminder.
- `/dynasty champion [team:…] [season:N] [runner_up:…] [record:…] [notes:…]` —
  without `team`, shows the reigning champion (the highest recorded season) and
  up to five other champions; with `season` it shows that season's champion.
  With `team`, staff record or replace the season champion (default: the current
  season) with an optional runner-up, record and notes. It writes the same
  `rise_os.league_history` champion row as `/league champion`.
- `/dynasty coach-add name:… [role:…] [team:…]` — staff add a coach by typed
  name for a person who is not in Discord yet, with an optional role
  (commissioner, admin or coach; default coach) and team. The row uses a
  `typed:<lowercase name>` placeholder in `discord_id`, because `discord_id` is
  required and unique per dynasty. If the team is already held, that holder is
  released (the same rule as `/teams assign`). When the person joins Discord,
  remove the typed row and have them run `/dynasty join`.
- `/dynasty coach-remove name:…` — staff remove an active coach by typed name
  (case-insensitive; a unique partial name also works). Their team is freed and
  their coach row is kept as `removed`, so history stays. The last commissioner
  cannot be removed.
- `/dynasty connection [action:show|link|unlink] [league:…] [confirm:true]` —
  without an action, shows the link between this Discord server and Rise OS:
  league name, slug, sport, dynasty state, Rise OS league page path, saved
  panels, and the last recorded dynasty change. `action:link league:<name or
  slug>` links this server by setting `rise_os.leagues.discord_server_id` (a
  server admin, or an owner/co-owner/commissioner of that league, only; works
  from an unlinked server). `action:unlink confirm:true` clears the link. A
  server cannot be linked to two leagues at once.
- `/dynasty gotw [home:… away:…] [week:N] [channel:…]` — without teams, shows
  this week's Game of the Week and its card channel. With `home` and `away`,
  staff pick or publish the Game of the Week for that week (default: the current
  dynasty week): it posts or updates the card (announcement channel, `channel`,
  or the current channel when publishing a new card), saves it to
  `rise_os.weekly_ops` with `featured: true`, and removes the featured banner
  from earlier cards for that week. Uses the same card as `/weekly-ops feature`.
- `/import-screenshot picture:file [kind:week|rankings] [week:N] [token:…] [confirm:true]`
  — managers only. `kind:week` (the default) runs the `/week scores` flow on
  the picture. `kind:rankings` reads the ranked teams in order, matches them to
  this dynasty's teams and shows a preview with a token; `confirm:true` saves
  the list to `settings.rankings`.

## League tools (staff)

Staff means dynasty commissioners and admins, league owners, co-owners and
commissioners, and Discord server admins. Commands answer ephemerally; the
four public panels (`panel`, `rankings`, `coach-panel`, `history-panel`) post
or edit a public message in the channel. `/league report` can also be used by
an active coach to submit a score for approval.

- `/league audit-log [limit:…]` — recent recorded changes for this dynasty,
  newest first: time, action, summary and the coach who made it. Rows live in
  `rise_os.dynasty_audit_log`, written by dynasty, team, season and league
  commands; a failed log write never blocks the change. Week advances also
  appear in `/advance-audit`.
- `/league backup-create [label:…]` — saves a timestamped copy of all dynasty
  data: the dynasty row, its teams, every coach row and its ready rows, as JSON
  in `rise_os.dynasty_backups`. It changes nothing else.
- `/league backup-list [limit:…]` — recent backups with time, short id, label,
  counts and who made them. Restore a backup with `/database-recovery restore`.

League history and coach careers live in `rise_os.league_history` and
`rise_os.league_coach_careers` (migration `20261226_05`). Both public panels
reuse `rise_os.sportsboss_discord_panels` (`panel_kind` `coach_profiles` and
`league_history`): running the panel command again edits the same message, and
moving it to another channel deletes the old message.

- `/league champion team:… [season:…] [runner_up:…] [record:…] [notes:…]` —
  records the season champion (default: the current season) with an optional
  runner-up, record such as `14-1` and notes. One champion per season: running it
  again for the same season replaces it.
- `/league history-record kind:champion|conference|division|award|other team:…
  [label:…] [season:…] [notes:…]` — adds one history record. `label` names the
  conference, division or award (for example `SEC` or `Heisman`) and is required
  for conference, division and award records. Records are keyed by dynasty,
  kind, season and label, so two conference winners in one season keep their own
  rows.
- `/league coach-career coach:@user team:… [seasons:…] [wins:N] [losses:N]
  [titles:N] [notes:…]` — adds or updates one tenure of a registered (active)
  coach with a team. A team name that matches a dynasty team is stored as that
  team's name; any other typed name is kept as typed. Fields not given keep
  their saved values. One row per dynasty, coach and team.
- `/league coach-legacy [limit:…]` — ranks the registered coaches who have a
  recorded career by titles, then win percentage, then wins. Registered coaches
  with no recorded career are listed by name.
- `/league coach-panel` — posts the public coach profile panel in the current
  channel: each active coach's team, role, offense and defense scheme, profile
  notes, and combined career record, teams and seasons. Running it again
  refreshes the same message.
- `/league history-panel` — posts the public league history panel in the current
  channel: records grouped by season, newest first, champion first. Running it
  again refreshes the same message.

Score reports live in `rise_os.sportsboss_score_reports` (migration
`20261226_06`), numbered `R-001`, `R-002`, … per league. `/league panel` and
`/league rankings` reuse `rise_os.sportsboss_discord_panels` (`panel_kind`
`competition` and `league_rankings`).

- `/league report home:… away:… home_score:… away_score:… [week:…] [notes:…]` —
  an active coach (or staff) submits a game score for manager approval. The
  teams must be a fixture on the calendar for that week (default: the current
  week). The command saves a pending report and gives its number. The score is
  not written until staff approve it. A game that already has a final score is
  refused; staff correct it with `/league result`.
- `/league report report:R-001 [decision:approve|reject] [notes:…]` — staff
  approve (default) or reject a pending report. Approval writes the score onto
  the fixture in `rise_os.games` and recomputes team records; rejection leaves
  the calendar unchanged. `notes` is saved as the review note.
- `/league result home:… away:… home_score:… away_score:… [week:…]` — staff
  record a final score or correct one already on record. It finds the fixture
  by week and teams (either home/away order), saves the scores, keeps an
  existing `played_at`, and recomputes team records.
- `/league offseason-review [team:…] [limit:…]` — previews next offseason's
  roster growth from player development (same data as `/development review`)
  and, for CFB 27 leagues, lists signed and committed recruits from the
  scouting board.
- `/league offseason-advance [team:…]` — applies player progression after the
  season closes. Works only in the `offseason` phase (use `/development apply`
  at other times). Growth follows the development rules (dev trait, else class
  year, capped at potential), once per player per season.
- `/league panel` — posts or refreshes the public competition panel: season
  state, reigning champion, rankings, team standings (best record first) and
  bubble teams.
- `/league rankings [limit:…]` — posts or refreshes the public rankings panel:
  official Top 25 for CFB leagues, or league rankings for other team sports.
  Uses the list set with `/dynasty rankings` when present, with franchise
  records beside each team; otherwise ranks teams by their Rise OS records.
  Default limit 25.
- `/league recruit-prospect team:… name:… position:… [stars:…] [status:…]
  [priority:…] [class:…] [hometown:…] [state:…] [height:…] [weight:…]
  [notes:…]` — staff add or update one CFB 27 recruiting prospect for a
  chosen dynasty team. Same name and position again updates that prospect
  (fields not given keep their saved values) and sets the team; otherwise a
  new prospect is added. Writes the same `rise_os.sportsboss_prospects` rows
  the app and `/scout` use.
- `/league roster-audit [team:…] [limit:…]` — staff check active roster
  players (missing overall, position, class year or dev trait; unreadable
  class years; duplicate names on a team) and, for CFB 27, the recruiting
  board (prospects without a team, stars or class). Lists the teams with the
  most gaps first. Read-only.
- `/league player-history-audit [limit:…]` — staff check recorded player
  history: drafts and picks (picks without a position), history records
  (champions, seasons without a champion, awards such as the Heisman) and
  applied player development by season. Read-only.

Schedule, roster and administration tools (batch 8):

- `/league roster-player name:… [team:…] [position:…] [class_year:…]
  [ovr:…] [jersey:…] [height:…] [weight:…] [hometown:…] [dev_trait:…]` — an
  active coach adds or updates a player on their own team; staff may edit any
  team. A player with the same name on the team is updated; otherwise a new
  active row is added to `rise_os.players`. Class year accepts Freshman/
  Sophomore/Junior/Senior/Graduate (and R-… spellings) and is saved in the
  clean form the development rules read. Overall 40–99, jersey 0–99, weight
  100–500 lb, dev trait Elite/Star/Impact/Normal/X-Factor.
- `/league schedule [team:…] [week:…]` — anyone: the current season's
  fixtures and completion. Shows played/total per week; `team` shows one
  team's games with its record; `week` shows that week's matchups and scores.
- `/league schedule-add home:… away:… [week:…]` — staff add one game to a
  week (default: the current week). Refuses a pairing already on the calendar
  and a team that already plays that week.
- `/league schedule-generate [start_week:…] [weeks:…]` — staff build a
  balanced no-rematch round-robin from the league's Rise OS teams. Every pair
  meets once, each team plays once a week, home games are shared evenly, and
  the weeks fit inside the regular season (CFB: Week 0–14). Runs only before
  the post-season; existing pairings are skipped.
- `/league season-audit [limit:…]` — staff check the season's schedule and
  results: weeks with unplayed games, weeks with no games, teams with two
  games in one week, repeated pairings and ties. FCS placeholder opponents
  are ignored for the twice-a-week and rematch checks. Read-only.
- `/league season-status` — anyone: season phase and week, schedule
  completion (whole season and this week), coach ready count, hand-set
  playoff field and what `/advance` does next.
- `/league standings [limit:…]` — anyone: standings calculated from recorded
  final scores (win percentage, points for/against, difference), regular
  season only. Read-only; correct a score with `/league result`.
- `/league-admin conference-set team:… conference:…` — staff assign a
  registered dynasty team to a conference (`clear` removes it). Writes
  `rise_os.dynasty_teams.conference`.
- `/league-admin playoff-bracket` — anyone: the current season's playoff
  bracket. Seeds come from the hand-set field (`/season playoffs`) or the
  standings, and each round shows its scheduled games, scores, winners, byes
  and the champion when the final is decided.

Playoff and season administration (batch 9):

- `/league-admin playoff-qualify [teams:…]` — staff set the playoff field for
  the current season. With no option, each conference's best team by record
  qualifies first (conferences come from `rise_os.dynasty_teams.conference`),
  then the best remaining teams by record fill the field size from the game
  title (CFB: 12). Records are read from final scores; ties break on point
  difference, points scored, then name. `teams` names the seeds by hand in
  order. Saves `settings.playoff_field` for this season.
- `/league-admin playoff-setup [reset:true]` — staff create or reset the
  current season bracket. Seeds come from the playoff field, or the standings
  when no field is set. In the post-season it writes round 1 (first-round
  byes are reported), refuses when a bracket already exists unless
  `reset:true`, and `reset:true` deletes this season's playoff games and
  reopens round 1 at week 1. Before the post-season it saves the field the
  bracket will use.
- `/league-admin playoff-result home:… away:… home_score:… away_score:…` —
  staff record a playoff result (post-season only, no ties). The result is
  written to the real fixture, the round's other games are checked, and when
  the round is complete the next round is written to the calendar and the
  season state moves to that round. The final round names the champion but
  leaves closing to `season-close`. A final game cannot be changed once a
  later round is on the calendar; use `playoff-setup reset:true` first.
- `/league-admin season-close [force:true]` — staff close a finished season.
  Refuses while games have no final score unless `force:true`. With a playoff
  title the final winner is champion (runner-up recorded); without playoffs
  the best record is champion. Saves the champion record in league history
  when none exists for that season, then moves the dynasty to the off-season.
- `/league-admin season-start [weeks:…]` — staff open the next season from
  the off-season: preseason, week 0, season number + 1. `weeks` sets the
  regular-season length (1–40) for this season. Clears the old playoff field
  and reports the calendar the game title uses.

Scheduling, announcements, panels and polls (batch 10):

- `/matchup propose opponent:@user time:… [note:…]` — an active coach with a
  team sends a game-time request to another active coach. The request gets a
  per-dynasty number (M-001, M-002, …), is posted as a public card in the
  channel, and is sent to the opponent as a direct message (best effort).
  Rows live in `rise_os.matchup_requests` (migration 20261227_01).
- `/matchup list [limit:…]` — anyone: recent requests for the dynasty, open
  and countered ones first, with teams, coaches, time and any note or counter.
- `/matchup respond request:… action:accept|decline|counter [time:…] [note:…]`
  — the coach who received the request (or staff) answers it. `counter` needs
  a new time and leaves the request open for the other coach. The answer is
  posted in the channel and sent by direct message (best effort).
- `/matchup cancel request:…` — the coach who sent an open request (or staff)
  cancels it.
- `/notifications channel [channel:…]` — staff set the public announcement
  channel (default: the current channel). Saved on the dynasty in
  `settings.announcements.channel_id`; the bot needs Send Messages there.
- `/notifications event event:… enabled:true|false` — staff turn one
  announcement category on or off. Categories: final scores (`results`), week
  and season advances (`advance`), playoff and season endings (`playoffs`),
  and game-time requests (`matchups`). All start on once a channel is set.
  A category posts only when its command succeeds: `/league result` (final
  scores), `/advance`, `/league-admin playoff-result` and `season-close`, and
  `/matchup propose` and `respond`.
- `/notifications test` — staff send a test message to the configured channel.
  It reports a Discord error so missing channel permissions are easy to find.
- `/panels refresh` — staff refresh every saved public panel for the league in
  one go: Competition, Coach profile, League history, Rankings and Dispute
  support (all saved in `rise_os.sportsboss_discord_panels`). Each message is
  edited in place; a deleted message is posted again in the same channel and
  the new message id is saved. Unknown panel kinds are skipped and reported.
- `/poll create question:… options:…` — staff post a public poll in the channel
  where the Competition panel is saved (`/league panel` posts it). Answers are
  separated by commas or new lines, 2–10 answers, and each gets a number
  reaction so members vote by reacting. The question is 2–200 characters.

Team tools, reliability and notifications (batch 11):

- `/reliability profile [coach:@user]` — anyone: one coach's dispute history
  in the league (default: you). Shows team and role, disputes filed, counts by
  status (open, assigned, resolved, dismissed), decided count with the last
  decision date, counts by category and the newest 8 cases with their
  decision text. Reads `rise_os.sportsboss_disputes`; a decision is free text,
  so the profile does not score who was right.
- `/reset-dynasty confirm:true [note:…]` — staff: saves a backup in
  `rise_os.dynasty_backups` (label `pre-reset`) and moves the dynasty to
  Off-Season, week 0. The season number, teams, coaches, games, results and
  history stay; `settings.playoff_field` is cleared. Without `confirm:true`
  it only explains what would happen. Logs `dynasty.reset`.
- `/season-schedule schedule:…` — staff: imports a whole season schedule from
  one paste, one game per line with the week first: `Week 1: Alabama vs
  Georgia` (first team home), `Week 2: Georgia @ Ohio State` (or `at`; the
  team before it is away), or `4, LSU, Florida` (`home, away`). Games go
  through `addWeekFixtures`, the same writer as `/league schedule-add`: a
  pairing already on the calendar is counted as existing, a team already
  playing that week is skipped, and unknown team names or bad lines are
  listed. Logs `league.season-schedule`.
- `/teamnotifications health [days:…]` — staff: delivery outcomes and counts
  from `rise_os.notification_log` (migration 20261227_02): attempted, sent,
  failed, skipped, failure rate, channel post and direct message counts,
  per-category counts and the last failure time. Default 30 days, max 90.
- `/teamnotifications alerts [days:…]` — staff: repeated failures in the
  window (default 14 days, max 90): any category with 2 or more failed sends
  and any identical Discord error seen 2 or more times, worst first, with
  common causes (missing channel permissions, closed DMs).
- `/teamnotifications export [days:…]` — staff: recent notification history
  (default 30 days, max 90, up to 1000 rows) as a CSV attachment. Columns:
  id, created_at, kind, category, status, target, error, summary,
  related_kind, related_id.

The notification log gains a row when the bot actually tries to send:
announcements from the `/notifications` categories, `/notifications test`,
`/matchup` request cards and direct messages, and dispute ruling direct
messages from `/dispute decide`.

### Team panel, repair, week control and weekly ops (batch 13)

- `/teams setup [names] [channel]` — without `names`, posts (or refreshes) the
  saved `team_selection` panel: open teams first, then claimed teams with the
  coach. Panel is saved in `sportsboss_discord_panels` and also refreshed by
  `/panels refresh`. Moving to another channel deletes the old panel message.
- `/teams refresh` — staff: edits the saved team selection panel in place;
  reposts in the same channel when Discord says the message is gone (404).
- `/teams repair [apply]` — staff: finds inconsistent claims (a holder of a
  team that is no longer registered, an inactive coach still holding a team,
  and a second active holder of one team). Preview by default; `apply:true`
  clears those `team_id` links and logs `teams.repair`.
- `/teams emoji-sync [overwrite]` — staff: reads the server's custom emojis
  (`GET /guilds/{id}/emojis`) and matches each team by full name, then
  abbreviation, then mascot word, then first word. Existing team emojis are
  kept unless `overwrite:true`. Unmatched teams are listed.
- `/teams history [limit]` — staff: filters `dynasty_audit_log` to `teams.*`
  rows (claims, transfers with releases, repairs, emoji and panel changes).
- `/week-control action:advance|set|regress [week] [phase]` — staff override
  for the dynasty clock. `advance` takes one state-machine step with no
  schedule or bracket check; `set` moves to a week in the chosen (or current)
  phase within season bounds; `regress` moves back inside the same phase.
  Logs `season.week-control`.
- `/weekly-ops add home away [week] [note] [channel]` — staff: posts an
  official matchup card to the channel option, the announcement channel, or
  the current channel, saves the row in `rise_os.weekly_ops` (migration
  `20261228_01_weekly_ops.sql`) and logs `weekly-ops.add`. `/weekly-ops list`
  shows saved items; `/weekly-ops remove id` deletes the card and the row.
- `/weekly-ops edit id [home] [away] [week] [note]` — staff: changes any
  given field, rebuilds the card from the saved row and edits the message in
  place; reposts in the saved channel when Discord says the message is gone.
  `note:-` clears the note. Logs `weekly-ops.edit`.
- `/weekly-ops feature [id] [home] [away] [week] [channel]` — staff: marks one
  published item as the Game of the Week (card heading becomes "⭐ Game of the
  Week"). Without `id`, it finds the published item for that pairing and week,
  or publishes a new GOTW card. Earlier featured items for the same season and
  week lose the banner and their messages are edited back. Logs
  `weekly-ops.feature`.
- `/weekly-ops team-season team` — anyone: resolves the team to its Rise OS
  franchise and lists every fixture for that franchise ordered by week, with
  opponent, home/away, score and W/L/T, plus the overall record. Read-only.
  `note`, `featured` and `updated_at` are added by migration
  `20261228_02_weekly_ops_edit_feature.sql`.

### Batch 1 extras (awards, community, database recovery)

These three commands were listed in batch 1 without descriptions. They are
first builds from their names; ask the commissioner to confirm what each one
should do.

- `/awards review [season] [limit]` — staff: lists `league_history` rows of
  kind `award` for the season (default: current season, max 25). Flags an award
  with no name, or a team that is not in the current team list. Read-only.
- `/community setup [channel]` — staff: saves the community requests channel
  in `settings.community.channel_id` (default: the current channel). Logs
  `community.setup`.
- `/community queue [status] [limit]` — staff: lists `rise_os.community_items`
  (migration `20261228_03_community_items.sql`) filtered by `pending`
  (default), `approved`, `declined` or `all`, newest first, with a short body
  excerpt.
- `/community review request action [note]` — staff: sets one request to
  `approved`, `declined` or back to `pending` (reopen), saves an optional note
  (max 400 characters), the reviewer and the time, and logs `community.review`.
  No submit command exists yet; rows are added by later app or Discord flows.
- `/database-recovery verify` — staff: checks the dynasty, teams, coaches and
  ready marks for problems (no teams, more teams than the team limit, duplicate
  team names, no active commissioner, inconsistent team claims) and lists
  harmless notes (open teams, coaches without a team, stale ready marks). Also
  shows the latest backups.
- `/database-recovery restore backup confirm` — staff: restores the dynasty
  row (name, game title, settings, season, week, phase), teams, coaches and
  ready marks from one `rise_os.dynasty_backups` snapshot. It always saves a
  safety copy of the current state first; the reply gives that id so the
  restore can be undone. Existing team and coach ids are kept, so links from
  other tables survive; rows not in the snapshot are removed. All changes run
  in one database transaction (`rise_os.restore_dynasty_backup`, migration
  `20261228_04_restore_dynasty_transaction.sql`), so a failure at any step
  rolls the whole restore back and nothing is left half-restored. Needs
  `confirm:true`; logs `database-recovery.restore`.

### Team tools and notification operations (batch 12)

- `/teamnotifications history [status] [limit]` — staff: the newest
  notification rows, newest first, with category, kind, target, summary and
  error. Optional `status` filter (`all`, `sent`, `failed`, `skipped`), and
  `limit` (default 10, max 25; reads the newest 200 first).
- `/teamnotifications retention [days]` — staff: view or set how many days of
  notification history this dynasty keeps (default 90, range 1–365, stored in
  `settings.notification_retention_days`). Without `days` it shows the keep
  length, stored row count and how many rows are older than that. With `days`
  it saves the setting, deletes this league's older rows at once and logs
  `teamnotifications.retention`. It does not prune on a timer.
- `/teamnotifications status` — staff: checks the configured announcement
  channel with Discord (exists, text channel, same server), lists the event
  switches, and shows the last 7 days of sends/failures. Discord does not
  report the bot's channel permissions to the bot, so the reply states the
  permissions needed and points to `/teamnotifications test`.
- `/teamnotifications summary [days]` — staff: compact delivery summary
  (default 7 days, max 90): sent, failed, skipped, failure rate, channel vs
  DM split, most active category, last failure and repeated-failure count.
- `/teamnotifications test` — staff: posts a real embed (title, description,
  state, enabled categories, timestamp) to the announcement channel through
  `postDynastyEmbed`, logs it as `notifications_test`, and reports the Discord
  error when the post fails. It ignores the event switches.
- `/teamnotifications timeline [days]` — staff: groups failed rows no more
  than 60 minutes apart into incidents (default 7 days, max 90). Each incident
  shows start/end, failure count, categories and first error, then the
  recovery: the first successful send after the incident with the wait in
  minutes, or "Open" when no successful send came after it.
- `/teams diagnostics` — staff: read-only check of team claims (claimed and
  unclaimed teams, active coaches with and without a team, coach rows that
  point at a removed team), the match between dynasty team names/abbreviations
  and `rise_os.franchises`, and every saved panel message (found, or missing
  with a pointer to `/panels refresh`).

## App and Discord sync

There is no separate sync job. The app and the Rise Dynasty bot call the same
server modules (`data.ts`, `coaching.ts`, `draft-data.ts`, `scouting-data.ts`),
which read and write the same `rise_os` tables. A prospect, pick, motion or
coach profile written in Discord appears in the app on the next load, and the
other way round. `GET /api/sportsboss/discord` reports this as
`sync.shared_data = true`; the Discord page shows an **App sync** card.

Discord commands are registered on the Rise Dynasty bot only
(`?bot=rise-dynasty`). Definitions are in `src/lib/discord/dynasty-commands.ts`;
handlers are in `src/lib/discord/commands/motion.ts`, `scout.ts`, `draft.ts`,
`coach.ts`, `development.ts`, `dispute.ts`, `dynasty.ts`, `dynasty-batch4.ts`,
`league.ts` and `import-screenshot.ts`. After a new command is added, run
`/api/discord/register-commands?bot=rise-dynasty` once to publish it to Discord.

## Environment

No new environment variables. Uses the existing Supabase variables and the
Rise Dynasty bot token already used for command registration
(`RISE_DYNASTY_DISCORD_BOT_TOKEN`, with the same fallbacks as `bots.ts`).

## Automated tests

```bash
npm run test:sportsboss
```

Covers motion input validation, category and threshold defaults, vote choice
normalisation, tally, quorum, all three thresholds, a motion with threshold met
but no quorum, abstentions, vote and close permission gates, and motion number
format and parsing.

## Known limits

- Motions do not edit a rulebook document automatically. A passed motion shows
  on `/league/<id>/rules` against the matching governance packet document (by
  category: bylaws → BYLAW, roster → ROSTER/SQUAD, draft → DRAFT/RECRUIT/TRANSFER,
  and so on), as a reminder for the commissioner to update the PDF. The notice
  shows only while the document has no PDF, or its PDF was uploaded before the
  motion passed; re-uploading the PDF after the motion passes clears it. The
  `other` category is not linked to a document.
- There is one voting body: all active coaches. No weighted votes (for example
  one vote per franchise) yet.
- The web page needs a Discord-linked account to vote. Unlinked accounts can
  read motions.
