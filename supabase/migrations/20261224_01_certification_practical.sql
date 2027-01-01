-- Phase 4 — Certification: practical incident scenario step.
--
-- Steward and BSAC exams now require a practical scenario after a written
-- pass. The certification stays open as practical_pending until the
-- practical is graded. Tokens and licences are issued only after both pass.
--
-- Rollback (only before any practical_pending rows exist):
--   alter table pitboss.certifications drop constraint if exists certifications_practical_status_check;
--   alter table pitboss.certifications drop constraint if exists certifications_status_check;
--   alter table pitboss.certifications add constraint certifications_status_check
--     check (status = any (array['pending','in_progress','passed','failed']));
--   alter table pitboss.certifications drop column if exists practical_required;
--   alter table pitboss.certifications drop column if exists practical_prompt;
--   alter table pitboss.certifications drop column if exists practical_answer;
--   alter table pitboss.certifications drop column if exists practical_status;
--   alter table pitboss.certifications drop column if exists practical_score;
--   alter table pitboss.certifications drop column if exists practical_feedback;
--   alter table pitboss.certifications drop column if exists practical_submitted_at;
--   alter table pitboss.role_requirements drop column if exists practical_required;

alter table pitboss.role_requirements
  add column if not exists practical_required boolean not null default false;

update pitboss.role_requirements
  set practical_required = true
  where role_code in ('STW', 'BSAC')
    and practical_required = false;

alter table pitboss.certifications
  add column if not exists practical_required boolean not null default false,
  add column if not exists practical_prompt text,
  add column if not exists practical_answer text,
  add column if not exists practical_status text not null default 'not_required',
  add column if not exists practical_score numeric,
  add column if not exists practical_feedback text,
  add column if not exists practical_submitted_at timestamptz;

alter table pitboss.certifications
  drop constraint if exists certifications_practical_status_check;
alter table pitboss.certifications
  add constraint certifications_practical_status_check
  check (practical_status in ('not_required', 'pending', 'passed', 'failed'));

alter table pitboss.certifications
  drop constraint if exists certifications_status_check;
alter table pitboss.certifications
  add constraint certifications_status_check
  check (status in ('pending', 'in_progress', 'passed', 'failed', 'practical_pending'));
