-- Check-in attendance: three statuses only — confirmed, declined, reserve.
--
-- Tentative, healer and damage were raid-bot leftovers that do not apply to
-- racing. Old rows are mapped before the CHECK constraint is narrowed, so a
-- check-in posted before this deploy still renders:
--   tentative -> reserve   (standby: may race if a seat opens)
--   healer    -> declined  (cannot race)
--   damage    -> declined  (cannot race)
--   no_response rows are deleted: "no answer" is the absence of a row, and the
--   card lists those drivers in the "No Answer Yet" column.
--
-- The old CHECK is dropped BEFORE the mapping, because it does not allow
-- 'reserve'. A new tighter one is added after it, so no row can slip in
-- between that the new card cannot render.
--
-- round_checkin_posts.lineup_text backs the LINEUP cell of the card header.
-- Null means "show the division name", so existing events need no backfill.
begin;

alter table pitboss.round_checkins drop constraint if exists round_checkins_status_check;

update pitboss.round_checkins set status = 'reserve' where status = 'tentative';
update pitboss.round_checkins set status = 'declined' where status in ('healer', 'damage');
delete from pitboss.round_checkins where status = 'no_response';

alter table pitboss.round_checkins
  add constraint round_checkins_status_check
  check (status in ('confirmed', 'declined', 'reserve'));

alter table pitboss.round_checkin_posts add column if not exists lineup_text text;

comment on column pitboss.round_checkin_posts.lineup_text is
  'LINEUP cell on the check-in card (e.g. "Open social race"). Null shows the division name.';

commit;
