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
| Migration (motions, votes, grants) | `supabase/migrations/20261225_02_sportsboss_governance.sql` |
| Pure rules (validation, tally, quorum, thresholds) | `src/lib/sportsboss/governance.ts` |
| Server data access | `src/lib/sportsboss/data.ts` |
| Signed-in actor helper | `src/lib/sportsboss/actor.ts` |
| APIs | `GET /api/sportsboss/leagues`, `GET/POST /api/sportsboss/motions`, `GET/PATCH /api/sportsboss/motions/<id>`, `POST /api/sportsboss/motions/<id>/vote` |
| App page | `/sportsboss` (dashboard tile **SportsBoss**) |
| Discord commands (Rise Dynasty bot) | `/motion list`, `/motion open`, `/motion vote`, `/motion close` |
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

## Discord

The `/motion` commands are registered on the Rise Dynasty bot only
(`?bot=rise-dynasty`). Definitions are in `src/lib/discord/dynasty-commands.ts`;
handlers are in `src/lib/discord/commands/motion.ts`.

## Environment

No new environment variables. Uses the existing Supabase variables.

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
