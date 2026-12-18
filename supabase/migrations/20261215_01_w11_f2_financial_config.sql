-- ============================================================================
-- 2026-12-15  W11: F2 division finance settings (60% of T1, rulebook §16)
-- ============================================================================
-- Adds the F2 row to pitboss.league_financial_config so /ddv guide, /wallet
-- guide and /cap guide resolve F2. The guide code already scopes a league
-- with more than one finance config by division or by the division's channel.
--
-- Every amount and DDV rate is 60% of W11 T1; percentages, counts and pillar
-- weights stay as T1. 60% is the F2 multiplier in rulebook §16.1.
--
-- effective_date sits one day behind T1 on purpose: the live league-wide DDV
-- functions (_pillar_rows, calc_ddv_for_round, calc_pillars_for_round,
-- calc_attendance_for_round) still select one config per league ordered by
-- effective_date desc, created_at desc. With a newer date, adding F2 would
-- change how T1's rounds calculate. Keep this earlier until those functions
-- are division-aware.
--
-- Idempotent: on conflict the existing row is left untouched.
-- ============================================================================

insert into pitboss.league_financial_config
  (league_id, division, starting_wallet, soft_cap, hard_apron,
   setup_trade_cap, transfer_fee_cap, repeater_rule_seasons,
   contract_floor_pct, contract_ceiling_pct, performance_bonus_cap_pct,
   rookie_contract_min, rookie_contract_max, conversion_floor, hardship_floor,
   ddv_floor, ddv_ceiling, ddv_starting, ddv_pillar_weights,
   ddv_base_rate_per_bps, ddv_weekend_gain_cap, ddv_weekend_loss_cap,
   luxury_tax_bands, off_season_decay_by_tier, source_document, effective_date,
   dead_cap_counts_soft, dead_cap_counts_apron,
   elo_base_rating, elo_k, elo_k_new, elo_new_races, elo_scale, elo_quali_blend,
   attendance_config, pillar_config, dnf_parts_pct)
select
  t1.league_id,
  'F2',
  round(t1.starting_wallet * 0.6),
  round(t1.soft_cap * 0.6),
  round(t1.hard_apron * 0.6),
  round(t1.setup_trade_cap * 0.6),
  round(t1.transfer_fee_cap * 0.6),
  t1.repeater_rule_seasons,
  t1.contract_floor_pct,
  t1.contract_ceiling_pct,
  t1.performance_bonus_cap_pct,
  round(t1.rookie_contract_min * 0.6),
  round(t1.rookie_contract_max * 0.6),
  round(t1.conversion_floor * 0.6),
  round(t1.hardship_floor * 0.6),
  round(t1.ddv_floor * 0.6),
  round(t1.ddv_ceiling * 0.6),
  round(t1.ddv_starting * 0.6),
  t1.ddv_pillar_weights,
  round(t1.ddv_base_rate_per_bps * 0.6),
  round(t1.ddv_weekend_gain_cap * 0.6),
  round(t1.ddv_weekend_loss_cap * 0.6),
  (
    select jsonb_agg(
      jsonb_build_object(
        'min_overage', round((b->>'min_overage')::numeric * 0.6),
        'max_overage', case when b->>'max_overage' is null then null
                            else round((b->>'max_overage')::numeric * 0.6) end,
        'multiplier', (b->>'multiplier')::numeric)
      order by (b->>'min_overage')::numeric)
    from jsonb_array_elements(coalesce(t1.luxury_tax_bands, '[]'::jsonb)) b
  ),
  t1.off_season_decay_by_tier,
  'F2 = 60% of W11 T1 per rulebook §16',
  t1.effective_date - 1,
  t1.dead_cap_counts_soft,
  t1.dead_cap_counts_apron,
  t1.elo_base_rating,
  t1.elo_k,
  t1.elo_k_new,
  t1.elo_new_races,
  t1.elo_scale,
  t1.elo_quali_blend,
  jsonb_build_object(
    'noshow_pct', t1.attendance_config->'noshow_pct',
    'decline_pct', t1.attendance_config->'decline_pct',
    'penalty_min', round((t1.attendance_config->>'penalty_min')::numeric * 0.6),
    'penalty_max', round((t1.attendance_config->>'penalty_max')::numeric * 0.6),
    'consecutive_mult', t1.attendance_config->'consecutive_mult',
    'grace_noshows_per_season', t1.attendance_config->'grace_noshows_per_season',
    'grace_declines_per_season', t1.attendance_config->'grace_declines_per_season',
    'streak_start', t1.attendance_config->'streak_start',
    'streak_step', t1.attendance_config->'streak_step',
    'streak_bonus_step', round((t1.attendance_config->>'streak_bonus_step')::numeric * 0.6),
    'streak_bonus_cap', round((t1.attendance_config->>'streak_bonus_cap')::numeric * 0.6)
  ),
  t1.pillar_config,
  t1.dnf_parts_pct
from pitboss.league_financial_config t1
join rise_os.leagues l on l.id = t1.league_id
where l.slug = 'w11-racing-series'
  and t1.division = 'T1'
on conflict (league_id, division) do nothing;
