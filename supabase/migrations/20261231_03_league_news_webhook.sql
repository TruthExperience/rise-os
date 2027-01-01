-- League news webhook: the bot posts league news into the league's news channel.
alter table rise_os.leagues add column if not exists discord_news_channel_id text;
alter table rise_os.leagues add column if not exists news_webhook_token text;

create unique index if not exists rise_os_leagues_news_webhook_token_idx
  on rise_os.leagues (news_webhook_token)
  where news_webhook_token is not null;

create table if not exists rise_os.league_news (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  title text,
  body text not null,
  url text,
  image_url text,
  source text,
  discord_channel_id text,
  discord_message_id text,
  ok boolean not null default false,
  error text,
  created_at timestamp with time zone not null default now()
);

create index if not exists league_news_league_created_idx
  on rise_os.league_news (league_id, created_at desc);

alter table rise_os.league_news enable row level security;

grant select, insert, update, delete on rise_os.league_news to service_role;
