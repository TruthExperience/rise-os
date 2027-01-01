-- White-label Discord bot name per league.
-- Null means the bot uses the league name.
alter table rise_os.leagues add column if not exists bot_name text;
alter table pitboss.leagues add column if not exists bot_name text;
