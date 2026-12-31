-- EFRL (European Formula League Racing) newspaper channels per division.
-- T1 is also the league-wide news channel. A random webhook token is created
-- when none exists, so the setup dashboard shows a working link.
update rise_os.league_divisions
   set discord_news_channel_id = '1574696387482755102'
 where league_id = '992e968c-c0e5-4aea-9fb2-bc19c3468fc6'
   and division_code = 'T1';

update rise_os.league_divisions
   set discord_news_channel_id = '1574697048861581402'
 where league_id = '992e968c-c0e5-4aea-9fb2-bc19c3468fc6'
   and division_code = 'T2';

update rise_os.league_divisions
   set discord_news_channel_id = '1574697125617602650'
 where league_id = '992e968c-c0e5-4aea-9fb2-bc19c3468fc6'
   and division_code = 'T3';

update rise_os.leagues
   set discord_news_channel_id = '1574696387482755102',
       news_webhook_token = coalesce(
         news_webhook_token,
         md5(random()::text || clock_timestamp()::text) ||
         md5(random()::text || clock_timestamp()::text)
       ),
       updated_at = now()
 where id = '992e968c-c0e5-4aea-9fb2-bc19c3468fc6';
