# Phase 2 — Authentication: Email + Discord OAuth + bidirectional role sync

## Goal

From the PitBoss Overview phased build plan:

- **Build:** Email + Discord OAuth + bidirectional role sync
- **QA gate:** Login works, Discord role assigned
- Every phase also passes six QA gates: Functional, Secure, Synced,
  Performant, Commissioner-verified, Mobile.

## What this repository provides

| Part | Where |
| --- | --- |
| Sign in / sign up (email + Discord OAuth) | `/login`, `/auth/callback` |
| Forgot password / set new password | `/forgot-password`, `/reset-password` |
| Auth diagnostics API | `GET /api/pitboss/auth/status` |
| Role sync API (pull, push, preview, apply) | `POST /api/pitboss/roles/sync` |
| Admin authentication page | `/pitboss/admin/authentication` |
| Pure push planner | `src/lib/pitboss/role-sync-plan.ts` |
| Server role sync + audit | `src/lib/pitboss/role-sync.ts` |
| Role sync audit table | `supabase/migrations/20261222_02_auth_role_sync.sql` |
| Tests | `scripts/auth-role-sync.test.mjs` (`npm run test:auth`) |

## Sign-in

- Email and password sign-in and sign-up use Supabase Auth on `/login`.
- Discord OAuth uses Supabase Auth with the callback at `/auth/callback`.
- `/forgot-password` sends a reset link. The link returns through
  `/auth/callback` to `/reset-password`, where the user sets a new password.
- Supabase Auth must have the **Email** and **Discord** providers enabled.
  Enable them in Supabase Dashboard → Authentication → Providers.

## Bidirectional role sync

Open `/pitboss/admin/authentication` (platform owner only: a Discord id in
`PITBOSS_ADMIN_DISCORD_IDS` when set, otherwise a league owner with
`is_owner = true`). Other signed-in users get a 404.

**Pull (Discord → PitBoss)** uses the existing role sync:

- Reads the league's Discord server member roles.
- Copies mapped roles into `pitboss.driver_leagues.is_*` flags.
- Snapshots all Discord roles into `driver_leagues.discord_roles`.
- Adds server members who are not in the league yet.
- Never deletes members who left (use the Discord `/roles sync apply:true`
  command for that).

**Push (PitBoss → Discord)** is the reverse direction:

- Reads PitBoss flags and the member's current Discord roles.
- Grants or removes the Discord role for each mapped flag.
- Only flags mapped to **one** Discord role are pushed.
- `is_driver` is pushed when the league sets `discord_driver_role_id`, even if
  several driver roles are mapped.
- Flags mapped to more than one Discord role are skipped and shown in the
  result. Map one role, or set the driver role, to sync those flags.
- Unmapped flags and `is_owner` are never changed.
- League owners (`is_owner`) and the Discord server owner never lose mapped
  roles. Missing roles can still be granted to them.
- If the server owner cannot be read from Discord, push stops with an error
  instead of risking an owner lockout.
- A mapped role is not removed while another true flag still needs it.
- `@everyone` is never granted or removed.

**Preview** computes the plan and writes nothing to Discord or PitBoss.
**Apply** performs the changes. Push apply needs the PitBoss bot in the server
with **Manage Roles** and **Server Members Intent**, and the bot's role must be
above the roles it changes.

Each preview and apply run is stored in `pitboss.role_sync_runs` with the
actor, league, direction, mode, result and summary.

## Phase 2 QA gate checklist

Automated checks on `/pitboss/admin/authentication`:

1. **Email and password sign-in** — Email provider enabled in Supabase Auth.
2. **Discord OAuth sign-in** — Discord provider enabled in Supabase Auth.
3. **Discord bot configured** — `PITBOSS_DISCORD_BOT_TOKEN` is set.
4. **Discord accounts linked** — at least one user row has a Discord id.
5. **Discord roles mapped** — at least one league has role mappings.
6. **Successful role sync apply** — at least one apply run succeeded.

Manual QA gate **"Login works, Discord role assigned"**:

1. Sign in with an email account and with Discord OAuth. Confirm both reach
   `/dashboard`. Test the forgot-password flow.
2. On `/pitboss/admin/authentication`, pick a league, **Preview pull** to check
   changes, then **Apply pull**.
3. Choose a test member whose PitBoss flag maps to one Discord role. Toggle
   that flag (or use a member whose flag differs from their Discord roles),
   **Preview push**, then **Apply push**.
4. Confirm in Discord that the member received or lost the mapped role.
5. Confirm the run appears in **Recent role sync runs** with status `Ok`.

Then mark the six gates on `/pitboss/admin/qa` for Phase 2 and sign off.

## Environment

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (existing) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Reads Auth provider settings and browser sign-in (existing) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side profile, role sync and audit access (existing) |
| `PITBOSS_DISCORD_BOT_TOKEN` | Required to push role changes to Discord |
| `PITBOSS_ADMIN_DISCORD_IDS` | Optional comma-separated Discord ids with platform owner access. If set, only these ids can open QA, infrastructure and authentication pages |

## Automated tests

```bash
npm run test:auth
```

Tests cover push planning: grant/remove single-role flags, skipping flags with
multiple roles, configured driver role, shared roles, unmapped flags,
`@everyone`, league owner and Discord server owner protection, and unlinked
members.

## Known limits

- Push needs the member to be in the Discord server and to have a linked
  Discord id.
- Roles mapped to several Discord roles cannot be pushed without choosing one
  role; pull still manages those flags from Discord roles.
- Email-only accounts can sign in, but need Discord OAuth or a linked Discord
  id to receive Discord roles.
