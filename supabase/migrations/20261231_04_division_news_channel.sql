-- Per-division news channels. Each division can post its news to its own
-- channel through the league news webhook (pass "division": "<code>").
alter table rise_os.league_divisions add column if not exists discord_news_channel_id text;

-- W11 Racing Series: D2 (T2) and F2 news channels. The league-wide channel
-- stays on rise_os.leagues.discord_news_channel_id for T1.
update rise_os.league_divisions
   set discord_news_channel_id = '1585336333214286015'
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and division_code = 'T2'
   and discord_news_channel_id is null;

update rise_os.league_divisions
   set discord_news_channel_id = '1582212772492615761'
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and division_code = 'F2'
   and discord_news_channel_id is null;
