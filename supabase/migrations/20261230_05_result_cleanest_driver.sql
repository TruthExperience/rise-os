-- Add a Cleanest Driver flag to race results so the league points table's
-- cleanest_driver_bonus can be awarded.
alter table pitboss.results
  add column if not exists cleanest_driver boolean not null default false;
