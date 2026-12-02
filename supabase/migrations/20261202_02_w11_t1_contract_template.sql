-- W11 T1 contract bonus template.
--
-- The only template in the database was VRC's F1_26 "T2 development" one, so
-- W11 signings had no schedule to reference and /sign-driver stored
-- performance_bonuses = null (every bonus, pole included, paid nothing).
--
-- Weekend amounts are per round; the WDC and WCC keys are season-end awards,
-- grouped so only the highest tier in each group pays. The total schedule
-- (1,518,000) stays under the 25% bonus ceiling for a T1 contract at the
-- division's typical DDV; the ceiling still clips at payout either way.
--
-- Idempotent and convergent: updates an existing template of this name and
-- inserts it when missing.

update pitboss.contract_templates
   set bonus_schedule = '[
    {"key": "race_win", "amount": 50000},
    {"key": "podium", "amount": 25000},
    {"key": "pole", "amount": 15000},
    {"key": "fastest_lap", "amount": 10000},
    {"key": "sprint_win", "amount": 10000},
    {"key": "sprint_podium", "amount": 5000},
    {"key": "sprint_pole", "amount": 3000},
    {"key": "wdc_p1", "amount": 600000, "group": "wdc"},
    {"key": "wdc_p2", "amount": 300000, "group": "wdc"},
    {"key": "wdc_p3", "amount": 150000, "group": "wdc"},
    {"key": "wdc_top5", "amount": 50000, "group": "wdc"},
    {"key": "wcc_p1", "amount": 250000, "group": "wcc"},
    {"key": "wcc_top5", "amount": 50000, "group": "wcc"}
  ]'::jsonb
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and division = 'T1'
   and name = 'W11 T1 standard';

insert into pitboss.contract_templates (league_id, division, name, bonus_schedule)
select
  'a3758f45-0cc1-4110-9e5f-49b3cceb7307'::uuid,
  'T1',
  'W11 T1 standard',
  '[
    {"key": "race_win", "amount": 50000},
    {"key": "podium", "amount": 25000},
    {"key": "pole", "amount": 15000},
    {"key": "fastest_lap", "amount": 10000},
    {"key": "sprint_win", "amount": 10000},
    {"key": "sprint_podium", "amount": 5000},
    {"key": "sprint_pole", "amount": 3000},
    {"key": "wdc_p1", "amount": 600000, "group": "wdc"},
    {"key": "wdc_p2", "amount": 300000, "group": "wdc"},
    {"key": "wdc_p3", "amount": 150000, "group": "wdc"},
    {"key": "wdc_top5", "amount": 50000, "group": "wdc"},
    {"key": "wcc_p1", "amount": 250000, "group": "wcc"},
    {"key": "wcc_top5", "amount": 50000, "group": "wcc"}
  ]'::jsonb
where not exists (
  select 1
    from pitboss.contract_templates
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and division = 'T1'
     and name = 'W11 T1 standard'
);
