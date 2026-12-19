-- W11 F2: point the division at its Discord category.
--
-- The F2 division row had category 1583954190898700288; the F2 category
-- in the server is 1576662030126030909.

update rise_os.league_divisions
   set discord_category_id = '1576662030126030909'
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and division_code = 'F2';
