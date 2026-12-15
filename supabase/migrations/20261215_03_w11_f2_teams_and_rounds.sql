-- W11 F2: the 11 Formula 2 teams and the same 10 rounds as F1, so the F2
-- check-in card can draw its team strip and attendance board.
--
-- The card scopes teams by the division's series label (F1 / F2), so the F1
-- teams need their label too. Without it the F2 grid would land on the F1 card
-- as well, because an unlabelled franchise matches no division and the card
-- falls back to the whole league.
--
-- Logos are the 2026 F2 white logos already used by Truth Racing League, asked
-- for at 200px wide so they stay sharp on the card.

update rise_os.franchises
set division = 'F1_26'
where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
  and division is null;

insert into rise_os.franchises (league_id, name, abbreviation, logo_url, division)
select
  'a3758f45-0cc1-4110-9e5f-49b3cceb7307',
  v.name,
  v.abbreviation,
  v.logo_url,
  'F2_26'
from (values
  ('AIX Racing', 'AIX', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/aixracing/2026aixracinglogowhite.webp'),
  ('ART Grand Prix', 'ART', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/artgrandprix/2026artgrandprixlogowhite.webp'),
  ('Campos Racing', 'CAM', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/camposracing/2026camposracinglogowhite.webp'),
  ('DAMS', 'DAM', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/damslucasoil/2026damslucasoillogowhite.webp'),
  ('Hitech Grand Prix', 'HIT', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/hitech/2026hitechlogowhite.webp'),
  ('Invicta Racing', 'INV', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/invictaracing/2026invictaracinglogowhite.webp'),
  ('MP Motorsport', 'MPM', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/mpmotorsport/2026mpmotorsportlogowhite.webp'),
  ('PREMA Racing', 'PRE', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/premaracing/2026premaracinglogowhite.webp'),
  ('Rodin Motorsport', 'ROD', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/rodinmotorsport/2026rodinmotorsportlogowhite.webp'),
  ('Trident', 'TRI', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/trident/2026tridentlogowhite.webp'),
  ('Van Amersfoort Racing', 'VAR', 'https://res.cloudinary.com/prod-f2f3/image/upload/c_lfill,w_200/q_auto/v1770000000/common/f2/2026/vanamersfoortracing/2026vanamersfoortracinglogowhite.webp')
) as v(name, abbreviation, logo_url)
where not exists (
  select 1
  from rise_os.franchises f
  where f.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
    and f.division = 'F2_26'
    and f.name = v.name
);

-- The same 10 rounds as F1, all scheduled: F2 has no results yet.
insert into rise_os.calendar_rounds (
  league_id,
  season_number,
  round_number,
  type,
  name,
  circuit,
  country,
  flag_emoji,
  race_date,
  is_sprint,
  status,
  division_id
)
select
  r.league_id,
  r.season_number,
  r.round_number,
  r.type,
  r.name,
  r.circuit,
  r.country,
  r.flag_emoji,
  r.race_date,
  r.is_sprint,
  'scheduled',
  '8fd3b61d-aca8-40c1-b8c4-c6fa0f4d9e79'
from rise_os.calendar_rounds r
where r.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
  and r.division_id = '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
  and not exists (
    select 1
    from rise_os.calendar_rounds x
    where x.league_id = r.league_id
      and x.division_id = '8fd3b61d-aca8-40c1-b8c4-c6fa0f4d9e79'
      and x.round_number = r.round_number
  );
