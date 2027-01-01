# Phase 4 — Certification: exams, AI questions, lockout, tokens, practical scenario

## Goal

From the PitBoss Overview phased build plan:

- **Build:** Exams, AI questions, lockout, tokens, practical scenario
- **QA gate:** Full exam flow end to end
- Every phase also passes six QA gates: Functional, Secure, Synced,
  Performant, Commissioner-verified, Mobile.

## What this repository provides

| Part | Where |
| --- | --- |
| Migration (practical scenario step) | `supabase/migrations/20261224_01_certification_practical.sql` |
| Written exam start / submit / status | `/api/pitboss/cert/start`, `/submit`, `/status`, `/requirements` |
| Exam page and results page | `/pitboss/cert`, `/pitboss/cert/[certId]`, `/pitboss/cert/[certId]/results` |
| AI question generation | `POST /api/pitboss/admin/rulebook/upload` (existing AI question generator) |
| Practical scenario API | `GET/POST /api/pitboss/cert/practical` |
| Practical scenario page | `/pitboss/cert/[certId]/practical` |
| Pure practical helpers | `src/lib/pitboss/practical-scenario.ts` |
| Pass completion helper (licence + sheet sync) | `src/lib/pitboss/cert-completion.ts` |
| Tests | `scripts/certification.test.mjs` (`npm run test:cert`) |

## Exam flow end to end

1. A league admin uploads the rulebook at `/pitboss/admin` or through the
   onboarding wizard. The AI question generator creates questions in
   `pitboss.questions`.
2. The driver opens `/pitboss/cert`, picks a league and role, and starts the
   exam. `cert/start` draws a per-driver question set, stores it on the
   certification and records question history.
3. The exam timer is **server-side** (`CERT_WINDOW_MS`). Clearing the browser
   cache cannot reset it. Submitting after time expires fails the exam.
4. The server grades the answers against the stored question set. Unanswered
   questions count as wrong. A failed attempt sets a **24-hour lockout**
   (`locked_until`) on the certification row.
5. If the written score meets the pass mark and the role does **not** require
   a practical scenario, the server issues a certification token, marks the
   driver certified and issues the licence.
6. If the role requires a **practical incident scenario** (`STW` steward and
   `BSAC`; `role_requirements.practical_required = true`), the certification
   moves to `practical_pending`. No token or licence is issued yet.
7. The driver opens `/pitboss/cert/[certId]/practical`, reads the scenario and
   submits a written ruling. The server scores the answer against required
   points (fault, rule reference, penalty, evidence, process) and:
   - **pass** — status `passed`, `practical_status = passed`, token issued,
     driver certified for the role (see below), licence issued;
   - **fail** — the certification **stays `practical_pending`** with
     `practical_status = failed` and a 24-hour lockout. The written pass is
     kept, so the driver retries **only the practical** after the lockout.
     `cert/start` does not allow a new full exam attempt while the practical
     is pending.

### Practical scoring

An answer passes only when it meets **all** of these conditions:

- score of 80% or more of the required points;
- at least 30 substantive words and 18 different substantive words;
- word diversity of at least 0.35 (repeated words do not count);
- at least two full sentences of 6+ words;
- each required point matches inside a full sentence, not a keyword list.

Repeating keywords, writing a short keyword list, or padding a list with
unrelated words does not pass. Failed practicals keep the written score and
only the practical can be retried.

### Role-specific certification

`pitboss.driver_leagues.certified_roles` records the role codes a driver has
passed in that league. `certified = true` (used for driver and reserve
licences) is set only by a `DRV` pass. Passing a steward (`STW`) or `BSAC`
practical records that role and issues its licence, but does not mark the
driver as certified for the driver role or any other role.
8. The pass token is verified server-side. `/verify/[token]` and the licence QR
   page read the token from the database; tokens are never minted client-side.

The `pitboss.certifications` status check now allows `practical_pending`.
`cert/start` refuses to start a second attempt while a practical is pending and
`cert/status` returns `practical_pending` so `/pitboss/cert` shows a
**Practical →** button.

## AI questions

- Uploading a rulebook in `/pitboss/admin` calls the LLM gateway to generate a
  question bank for the selected role.
- `cert/submit` triggers a background pool regeneration every fourth completed
  exam for a league and role.
- Questions are drawn per driver so two drivers rarely see the same set.

## Lockout and tokens (server-side)

- Lockout: `certifications.locked_until` is set by the server on written or
  practical failure. `cert/start` returns `423 Locked out` while it is active.
- Tokens: `certifications.token` is a server-generated UUID written only on a
  full pass. `GET /api/pitboss/verify/[token]` requires the signed-in driver to
  own the certification.

## Phase 4 QA checklist

Automated readiness checks on `/pitboss/admin/qa` for **Phase 4**:

- at least one role requirement;
- at least one active question;
- at least one passed certification;
- at least one active licence;
- at least one role with `practical_required = true`;
- at least one certification with `practical_status = passed`.

Manual checks for **"Full exam flow end to end"**:

1. Open `/pitboss/cert`, pick a league and a driver role, answer all questions
   and submit.
2. Check the result page. A fail shows the 24-hour lockout; retry is blocked
   until it expires.
3. Pass a **STW** (or **BSAC**) written exam. Confirm the result shows
   **Practical Scenario Required** (no licence yet).
4. Open the practical page, submit a ruling covering fault, rule reference,
   penalty, evidence and process. Confirm it passes, the certification shows
   **Certified**, and a licence is issued.
5. Submit a weak practical (for example repeated keywords) and confirm it
   fails, sets the 24-hour lockout, and keeps `status = practical_pending`.
   After the lockout, confirm the driver can retry the practical without
   retaking the written exam.
6. Open `/pitboss/admin/qa`, select **Phase 4 — Certification**, confirm no
   blockers, mark all six gates and sign off.

## Environment

No new environment variables. Uses the existing Supabase variables and the
existing rulebook upload / LLM setup.

## Automated tests

```bash
npm run test:cert
```

Covers practical requirement by role, scenario prompts and criteria, server-side
scoring (pass, short answer, empty answer, partial answer) and Phase 4 QA
readiness blockers.

## Known limits

- The practical scenario uses a fixed scenario per role (steward contact case
  and BSAC cap audit case), graded by keyword rubric. It does not call the LLM.
- The separate `/cert/[leagueSlug]/exam` exam-session page predates this flow
  and is unchanged.
- Practical failure triggers a full retake after the 24-hour lockout.
