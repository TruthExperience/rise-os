# Phase 3 — League system: multi-league, onboarding wizard, application flow

## Goal

From the PitBoss Overview phased build plan:

- **Build:** Multi-league, onboarding wizard, application flow
- **QA gate:** TRL + WSC created, sovereign
- Every phase also passes six QA gates: Functional, Secure, Synced,
  Performant, Commissioner-verified, Mobile.

## What this repository provides

| Part | Where |
| --- | --- |
| Migration (tiers, verified, organizations, applications) | `supabase/migrations/20261223_01_league_system.sql` |
| Pure helpers (tiers, sovereignty, applications, onboarding) | `src/lib/league-system.ts` |
| Server data access | `src/lib/pitboss/league-system-data.ts` |
| Public league registry page | `/leagues` |
| Registry API | `GET /api/leagues/registry` |
| Application API (apply, list) | `GET/POST /api/leagues/applications` |
| Commissioner approval gate | `PATCH /api/leagues/applications/<id>` |
| Organizations API | `GET/POST /api/leagues/orgs`, `POST /api/leagues/orgs/link` |
| Platform dashboard | `/pitboss/admin/leagues` (platform owner only) |
| Platform admin API | `GET/PATCH /api/pitboss/admin/leagues` |
| Onboarding wizard | `/leagues/onboarding` |
| League creation (existing) | `/leagues/create`, `POST /api/leagues/create` |
| Tests | `scripts/league-system.test.mjs` (`npm run test:league`) |

## Multi-league and sovereignty

- Leagues live in `rise_os.leagues` and mirror to `pitboss.leagues`. All
  league data is scoped by `league_id`.
- `is_isolated` (`isolated`) must stay `true` on every league. The Phase 3 QA
  readiness check fails while any league is not isolated.
- The QA gate **"TRL + WSC created, sovereign"** checks that leagues with slugs
  `trl` and `wsc` exist and every league is isolated. The check blocks Phase 3
  sign-off on `/pitboss/admin/qa`.

## Subscription tiers

`rise_os.leagues.tier` holds one of `free`, `pro`, `enterprise`,
`white_label`. New leagues start on `free`. The platform owner changes the
tier on `/pitboss/admin/leagues`.

## Verified badge and public registry

- `/leagues` is public (no sign-in needed). It lists public, non-inactive,
  non-placeholder leagues. Each card shows the sport, tier, organization and a
  **Verified** badge when `verified = true`.
- Only `PITBOSS_ADMIN_DISCORD_IDS` (or a league owner when that variable is
  unset) can open `/pitboss/admin/leagues` and toggle **Verified**.
- The verified toggle stores `verified_at` and `verified_by`.

## Application flow

1. A signed-in user opens `/leagues` and clicks **Apply** on an open league.
2. `POST /api/leagues/applications` stores a `pending` row in
   `rise_os.league_applications`.
   - Rejected when the league is private, inactive, closed to applications, or
     a placeholder; when the user is already a member; or when the user
     already has a pending application (one pending row per league and user).
3. The commissioner or a league admin approves or denies with
   `PATCH /api/leagues/applications/<id>` (`action: "approve"` or `"deny"`).
   The platform owner can do the same from `/pitboss/admin/leagues`.
4. **Approve** calls `rise_os.join_league()` for the applicant, which creates
   the membership, driver record and `pitboss.driver_leagues` row (with the
   licence check).
5. Only `pending` applications can be reviewed. Reviewed rows keep the
   reviewer, time and optional note.
6. A denied applicant can apply again from `/leagues`.

## Direct join is closed for application leagues

`rise_os.leagues.requires_application` defaults to `true`. While it is true,
`POST /api/leagues/join` returns `403` and the user must apply through
`/leagues` for commissioner approval. The `/leagues/join` page shows an
**Apply** button for these leagues and sends the user to the registry.
Leagues set to `requires_application = false` keep direct self-service join
when they are public and active.

## Organizations

`rise_os.organizations` holds an esports organization with an owner and tier.
`rise_os.leagues.org_id` links a league to one organization.
`POST /api/leagues/orgs` creates an organization you own.
`POST /api/leagues/orgs/link` links a league when you own the organization
and are a league admin (or platform owner).

## Onboarding wizard

`/leagues/onboarding?league_id=<id>` walks a league admin through the existing
setup checklist as seven steps:

1. League profile
2. Discord server, roles and drivers
3. League leadership
4. Rulebook and exam
5. Competition setup
6. Governance packet
7. Go live

The wizard reads `GET /api/pitboss/admin/setup`, uploads the rulebook through
the existing `POST /api/pitboss/admin/rulebook/upload` route (question
generation included), and sets the league active and public through
`PATCH /api/pitboss/admin/setup`. The existing full setup dashboard stays at
`/pitboss/admin/setup`.

## Phase 3 QA gate checklist

Automated checks on `/pitboss/admin/leagues`:

1. **TRL league created** — slug `trl` exists.
2. **WSC league created** — slug `wsc` exists.
3. **League sovereignty** — every league has `isolated = true`.
4. **Public league registry** — at least one public active league.
5. **Subscription tiers** — every league has a valid tier.
6. **Application system** — pending applications list (approve/deny works).
7. **Esports organizations** — organizations list and create works.

Manual checks for **"TRL + WSC created, sovereign"**:

1. Open `/leagues` signed out. Confirm TRL and WSC are listed with their
   sport and tier.
2. Sign in with a test account that is not a member. Open `/leagues`, click
   **Apply** on a league, send an application.
3. Open `/pitboss/admin/leagues` as the platform owner. Confirm the pending
   application appears. Click **Approve** and confirm the applicant becomes a
   member (or **Deny** and confirm the status changes).
4. Toggle **Verified** on TRL and WSC. Reload `/leagues` and confirm the
   **Verified** badge shows.
5. Open `/pitboss/admin/qa`, select **Phase 3 — League system**, confirm the
   readiness blockers are empty, mark the six gates and sign off.

## Environment

No new environment variables. Uses existing Supabase variables and
`PITBOSS_ADMIN_DISCORD_IDS` for platform owner access.

## Automated tests

```bash
npm run test:league
```

Covers tier normalization, TRL/WSC sovereignty and isolation, application
validation rules, pending-only review transitions, onboarding step grouping,
and the Phase 3 QA readiness gate.

## Known limits

- Applications only accept public, active leagues.
- Approving calls `rise_os.join_league()`, so a league made private after the
  application was submitted will reject the approval.
- Verified status and tier are changed by the platform owner only.
- The onboarding wizard uses the same setup checks as `/pitboss/admin/setup`;
  it does not replace the full setup dashboard.
