# How to sign a driver

**For W11 Team Principals.** Use the bot in Discord. The bot saves the contract and the roster seat for you. Do not ask for database edits.

**In Discord:** run `/sign-guide` to post the short guide in the channel. The guide is the same for every division, and an admin can pin it.

> **New drivers cannot be signed for less than £5,000,000 per season.**
> A new driver has no W11 DDV yet. Their DDV starts at £5,000,000 and the contract floor is 100% of DDV. The bot refuses any lower value. The highest value for a new driver is £5,500,000 (110% of DDV).

## Before you sign

**1. Check the driver's DDV**

Run `/ddv view driver:@Driver`. A Team Principal can look up any W11 driver.

- It shows the current DDV, the career peak and the tier at last calculation.
- If the driver has no DDV record, the bot says so. That driver is new. Their first deal must be £5,000,000 to £5,500,000 per season.
- If the driver has a DDV record, the value must sit between 100% and 110% of that DDV. The bot shows the exact band when you sign.
- `/ddv leaderboard` lists every driver's DDV. `/ddv guide` explains how DDV changes.

**2. Check your cap room**

Run `/cap view franchise: <your team> season: 2`.

T1 and T2 share one cap group. The soft cap is £150,000,000 and the hard apron is £175,000,000. The bot refuses a deal that would push your team over the hard apron.

**3. Agree the deal**

Agree the salary per season, the number of seasons and any conditions with the driver before you run the command.

## Sign the driver

Run `/sign-driver` and fill in these fields:

- `franchise` — your team name or short code (for example `McLaren`, `MCL`, `Aston Martin`, `AMR`, `Audi` or `AUD`)
- `season` — the season the deal starts in. Type `2` for Season 2. Type the season number only, not a year.
- `driver` — pick the driver from the member list.
- `driver_username` — only if the driver is not in the member list. Type their Discord username. Do not fill in both `driver` and `driver_username`.
- `tier` — `T2` for a T2 signing. Leave it blank for a T1 signing.
- `value` — salary per season. Leave it blank to price a new deal at the DDV floor. For a new driver that is £5,000,000. If you type a value for a new driver, it must be £5,000,000 or more. When you change a contract, leave it blank to keep the current value.
- `seasons` — deal length in seasons (1 to 10). The default for a new deal is 1. When you change a contract, give the new total length.
- `conditions` — clauses for the deal, up to 400 characters. When you change a contract, this replaces the conditions note.
- `signing_bonus` — only if the deal has one (default 0). Paid once from the team wallet. New signings only.
- `reserve` — turn it on for a reserve driver. The bot files the deal under T2 and adds the driver to the division and to the T1 reserve list. Leave `tier` blank or set it to T2. New signings only.

Leave these fields blank unless the league owner tells you otherwise:

- `rookie` — leave it off. Sign new drivers as normal deals under the £5,000,000 minimum.
- `performance_bonus`, `bonus_schedule`, `bonus_template` — a bare bonus pool is refused.

**T2 example**

`/sign-driver franchise: Aston Martin season: 2 driver: @Driver tier: T2 seasons: 2 conditions: T2 driver; finish top 6 in the Constructors; do not fight your teammate; score 40+ points`

**T1 example**

`/sign-driver franchise: McLaren season: 2 driver: @Driver seasons: 1 conditions: ...`

Leave `value` blank. The bot prices the deal at the driver's DDV floor. For a new driver that is £5,000,000.

## What the bot checks

- The value is inside the driver's DDV band: floor 100%, ceiling 110%.
- The deal does not push your team over the £175,000,000 hard apron.
- The driver does not already hold an active seat at another team.

If a check fails, the bot tells you why and saves nothing. Fix the deal and run the command again.

If the deal is accepted, the bot replies with the contract class, the value, the DDV basis and the allowed band. The contract and the roster seat are saved.

## Extend or change a contract

Run `/sign-driver` again with the same team and the same driver. The bot finds the active contract and changes it. It does not make a second seat.

Fill in only the fields you want to change:

- `seasons` — the new total length of the deal. For example, `seasons: 3` on a 2-season deal adds one season.
- `value` — the new salary per season.
- `conditions` — the full new conditions note. This replaces the old note.
- `bonus_schedule` or `bonus_template` — the new bonus schedule. This replaces the old schedule.

Leave a field blank to keep it as it is. Give at least one change.

The `season` field does not move the start of an existing contract. The contract keeps its start season.

`tier`, `signing_bonus`, `performance_bonus`, `rookie` and `reserve` only apply to a new signing. The bot refuses them on a change.

A contract change gets the same checks as a new signing: the DDV band and the hard apron. A change that breaks a rule is refused and nothing is saved. The bot logs the change on the contract.

To move a driver to a different team, release them first.

**Example:** `/sign-driver franchise: Red Bull season: 2 driver: @Driver seasons: 3 value: 7000000 conditions: 3 seasons; score points in most races`

## After you sign

Ask a league owner, co-owner or commissioner to run:

`/division assign driver:@Driver division:T2` (or `division:T1`)

This adds the driver to the division and gives their Discord check-in roles:

- T1: Saturday pitlane drivers.
- T2: Thursday Pitlane Driver and Saturday pitlane drivers.

## Quick checklist

- [ ] `/ddv view driver:@Driver` checked.
- [ ] New driver? Value is £5,000,000 or more per season.
- [ ] `season: 2`.
- [ ] `tier: T2` for a T2 signing.
- [ ] `reserve` on for a reserve driver (files the deal under T2 and adds the T1 reserve row).
- [ ] `value` is blank (floor) or inside the DDV band.
- [ ] Terms agreed with the driver.
- [ ] Owner asked to run `/division assign` after the signing.

## Common messages

- **"You don't have permission to sign drivers"** — your Discord role is not set as Team Principal in PitBoss. Ask the league owner.
- **"Value ... is below the floor of ..."** — the value is too low. Use at least the floor shown. For a new driver, use £5,000,000 or more.
- **"Value ... is above the ceiling of ..."** — the value is too high. Use no more than the ceiling shown.
- **"already signed to another franchise"** — release the driver first. To change a contract, use the driver's current team.
- **"Nothing to change"** — give at least one of `value`, `seasons`, `conditions` or a bonus schedule.
- **"Would push apron payroll ... over the hard apron"** — the team has no room under the £175,000,000 apron. Free up cap first.
