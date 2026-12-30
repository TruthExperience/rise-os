-- Channel where the incident ticket was opened, so division routing can use
-- the channel's division (general chat or report channel) first.
alter table pitboss.incidents
  add column if not exists reported_channel_id text;
