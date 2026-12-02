-- DDV pole bonus
--
-- A pole (qualifying_position = 1) earns pillar_config.pole_elo_points
-- (default 5) worth of race-performance Elo, scaled by the league's
-- elo_scale, DDV rate and race_performance pillar weight. At the default
-- config that is 5 * 5 * 15,000 * 0.40 = 150,000 DDV, clamped by the DDV
-- floor/ceiling. Set pole_elo_points to 0 to switch it off.
--
-- This only adds a row to _pillar_rows; the existing pillar pass claims it
-- once per round (driver_ddv_history source = 'pole'), so re-running the
-- calculation is safe.

create or replace function pitboss._pillar_rows(p_league uuid, p_round uuid)
returns table (driver_id uuid, source text, elo_points numeric, ddv_delta numeric, detail jsonb)
language plpgsql
stable
set search_path to 'pitboss', 'public'
as $function$
#variable_conflict use_column
declare
  c record; cfg jsonb; v_assist jsonb;
  v_k numeric; v_k_new numeric; v_new_races int; v_scale numeric; v_blend numeric; v_rate numeric;
  v_w_race numeric; v_w_h2h numeric; v_w_disc numeric; v_w_assist numeric;
  v_sprint_k numeric; v_sprint_w numeric; v_h2h_pts numeric; v_disc_pp numeric; v_disc_clean numeric; v_assist_cap numeric;
  v_pole_pts numeric;
begin
  select * into c from pitboss.league_financial_config
   where league_id = p_league order by effective_date desc nulls last, created_at desc limit 1;
  cfg := coalesce(c.pillar_config, '{}'::jsonb);
  v_assist := coalesce(cfg->'assist', '{}'::jsonb);

  v_k         := coalesce(c.elo_k, 24);
  v_k_new     := coalesce(c.elo_k_new, 40);
  v_new_races := coalesce(c.elo_new_races, 5);
  v_scale     := coalesce(c.elo_scale, 5);
  v_blend     := coalesce(c.elo_quali_blend, 0.30);
  v_rate      := coalesce(c.ddv_base_rate_per_bps, 15000);
  v_w_race    := coalesce((c.ddv_pillar_weights->>'race_performance')::numeric, 0.40);
  v_w_h2h     := coalesce((c.ddv_pillar_weights->>'h2h')::numeric, 0.15);
  v_w_disc    := coalesce((c.ddv_pillar_weights->>'disciplinary')::numeric, 0.08);
  v_w_assist  := coalesce((c.ddv_pillar_weights->>'assist_tier')::numeric, 0.25);

  v_sprint_k    := coalesce((cfg->>'sprint_k_mult')::numeric, 0.5);
  v_sprint_w    := coalesce((cfg->>'sprint_weight')::numeric, 0.5);
  v_h2h_pts     := coalesce((cfg->>'h2h_points')::numeric, 30);
  v_disc_pp     := coalesce((cfg->>'disc_points_per_penalty_point')::numeric, 5);
  v_disc_clean  := coalesce((cfg->>'disc_clean_bonus')::numeric, 2);
  v_assist_cap  := coalesce((v_assist->>'cap')::numeric, 20);
  v_pole_pts    := greatest(coalesce((cfg->>'pole_elo_points')::numeric, 5), 0);

  return query
  with res as (
    select r.driver_id, r.franchise_id, r.qualifying_position as qpos,
      case
        when coalesce(r.dnf, false) then
          case when coalesce(r.dnf_reason,'') ~* '(mech|lag|disconn|connect|server|technical|power|engine|gearbox)'
                    and not exists (select 1 from pitboss.penalty_ledger pl
                                     where pl.driver_id = r.driver_id and pl.league_id = r.league_id
                                       and pl.round_id = r.round_id and pl.removed_at is null)
               then null else 1000 end
        else r.finish_position
      end as rpos,
      r.sprint_finish_position as spos, coalesce(r.sprint_dnf, false) as sdnf
    from pitboss.results r
    where r.league_id = p_league and r.round_id = p_round
  ),
  -- ---- Sprint Elo: separate, smaller-K rating from sprint finish order
  sp as (
    select res.driver_id,
           case when res.sdnf then 1000 else res.spos end as pos,
           e.sprint_rating as rating, e.rating_deviation as rd, e.sprint_races as n
      from res
      join pitboss.driver_elo e on e.driver_id = res.driver_id and e.league_id = p_league
     where res.spos is not null or res.sdnf
  ),
  sp_pr as (
    select a.driver_id,
           avg(case when a.pos < b.pos then 1.0 when a.pos = b.pos then 0.5 else 0.0 end) as act,
           avg(1.0 / (1.0 + power(10::numeric, (b.rating - a.rating) / 400.0))) as expd
      from sp a join sp b on a.driver_id <> b.driver_id
     group by a.driver_id
  ),
  sp_calc as (
    select sp.driver_id, sp.rating as r_before,
           sp.rating + (case when sp.n < v_new_races then v_k_new else v_k end) * v_sprint_k
                     * (0.5 + sp.rd / 350.0) * (sp_pr.act - sp_pr.expd) as r_after
      from sp join sp_pr on sp_pr.driver_id = sp.driver_id
  ),
  -- ---- H2H: result vs every teammate in the same franchise this round
  tm as (
    select a.driver_id,
           avg(case when a.rpos is null or b.rpos is null then null
                    when a.rpos < b.rpos then 1.0 when a.rpos = b.rpos then 0.5 else 0.0 end) as rs,
           avg(case when a.qpos is null or b.qpos is null then null
                    when a.qpos < b.qpos then 1.0 when a.qpos = b.qpos then 0.5 else 0.0 end) as qs
      from res a join res b on a.franchise_id = b.franchise_id and a.driver_id <> b.driver_id
     where a.franchise_id is not null
     group by a.driver_id
  ),
  h2h as (
    select tm.driver_id, tm.rs, tm.qs,
           case when tm.rs is null then tm.qs
                when tm.qs is null then tm.rs
                else (1 - v_blend) * tm.rs + v_blend * tm.qs end as score
      from tm
  ),
  -- ---- Disciplinary: active penalty points this round (decay rows excluded)
  disc as (
    select u.driver_id,
           coalesce((select sum(greatest(pl.points, 0)) from pitboss.penalty_ledger pl
                      where pl.driver_id = u.driver_id and pl.league_id = p_league and pl.round_id = p_round
                        and pl.removed_at is null and coalesce(pl.source,'') <> 'decay'), 0) as pts,
           exists (select 1 from pitboss.penalty_ledger pl
                    where pl.driver_id = u.driver_id and pl.league_id = p_league and pl.round_id = p_round
                      and pl.removed_at is null and coalesce(pl.source,'') <> 'decay') as has_pen
      from (select distinct res.driver_id from res) u
  ),
  disc2 as (
    select disc.driver_id, disc.pts,
           case when disc.has_pen then -disc.pts * v_disc_pp else v_disc_clean end as ep
      from disc
  ),
  -- ---- Assist tier: per-league mapping of assist settings to Elo points
  assist as (
    select u.driver_id,
           least(v_assist_cap, greatest(-v_assist_cap, (
             select coalesce(sum(coalesce((v_assist->'points'->k.key->>(sp2.assists->>k.key))::numeric, 0)), 0)
               from jsonb_each(coalesce(v_assist->'points', '{}'::jsonb)) as k(key, value)
           ))) as ep
      from (select distinct res.driver_id from res) u
      join pitboss.driver_style_profiles sp2 on sp2.driver_id = u.driver_id
     where coalesce((v_assist->>'enabled')::boolean, false)
  )
  select sp_calc.driver_id, 'sprint'::text,
         sp_calc.r_after - sp_calc.r_before,
         (sp_calc.r_after - sp_calc.r_before) * v_scale * v_rate * v_w_race * v_sprint_w,
         jsonb_build_object('r_before', round(sp_calc.r_before, 4), 'r_after', round(sp_calc.r_after, 4), 'sprint_weight', v_sprint_w)
    from sp_calc
  union all
  select h2h.driver_id, 'h2h'::text,
         (h2h.score - 0.5) * 2 * v_h2h_pts,
         (h2h.score - 0.5) * 2 * v_h2h_pts * v_scale * v_rate * v_w_h2h,
         jsonb_build_object('score', round(h2h.score, 3), 'race_score', h2h.rs, 'quali_score', h2h.qs, 'pillar_weight', v_w_h2h)
    from h2h where h2h.score is not null
  union all
  select disc2.driver_id, 'disciplinary'::text,
         disc2.ep,
         disc2.ep * v_scale * v_rate * v_w_disc,
         jsonb_build_object('penalty_points', disc2.pts, 'pillar_weight', v_w_disc)
    from disc2 where disc2.ep <> 0
  union all
  select assist.driver_id, 'assist_tier'::text,
         assist.ep,
         assist.ep * v_scale * v_rate * v_w_assist,
         jsonb_build_object('pillar_weight', v_w_assist)
    from assist where assist.ep <> 0
  union all
  -- ---- Pole: qualifying_position = 1, paid like race performance
  select res.driver_id, 'pole'::text,
         v_pole_pts,
         v_pole_pts * v_scale * v_rate * v_w_race,
         jsonb_build_object('qualifying_position', res.qpos, 'elo_points', v_pole_pts, 'pillar_weight', v_w_race)
    from res where res.qpos = 1;
end;
$function$;
