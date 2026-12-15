-- Series line on the check-in card: "W11 Racing Series F1".
--
-- The card used to print the league name plus the season year. Leagues name
-- their classes differently from their division codes ("T1" is the F1 class in
-- W11), so the class gets its own optional label. When it is null the card
-- shows just the league name, so no league breaks by leaving it empty.
alter table rise_os.league_divisions add column if not exists series_label text;

comment on column rise_os.league_divisions.series_label is
  'Series label on cards, e.g. "F1". Null shows only the league name.';

-- W11 tier 1 is its F1 class.
update rise_os.league_divisions
   set series_label = 'F1'
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and division_code = 'T1'
   and series_label is null;
