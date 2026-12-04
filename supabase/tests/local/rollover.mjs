// Runs section 3 (the apply block) of supabase/queries/w11_season2_rollover.sql
// against a throwaway PGlite database (real PostgreSQL compiled to WASM), seeded
// with W11's season 1 state and the season 2 wallets the block requires.
// Nothing here touches Supabase.
//
//   bash supabase/tests/local/run.sh          # installs PGlite in a temp dir (one-off)
//   node supabase/tests/local/rollover.mjs /tmp/rise-sql-test
//
// The block under test is executed verbatim, including its trailing ROLLBACK,
// so the database is left exactly as it was. That is the point: the run shows
// the roster rows and contracts really are written inside the transaction, and
// that rolling back restores every count.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../..');
const tmp = process.argv[2];
if (!tmp) {
  console.error('usage: node rollover.mjs <dir containing node_modules/@electric-sql/pglite>');
  process.exit(2);
}

const requireFromTmp = createRequire(join(tmp, 'noop.js'));
const { PGlite } = await import(pathToFileURL(requireFromTmp.resolve('@electric-sql/pglite')).href);

const LEAGUE = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
const ROLLOVER = 'supabase/queries/w11_season2_rollover.sql';

// PGlite 0.6 drops RAISE NOTICE output, so the run's evidence is the
// verification SELECT at the end of section 3 rather than the notice text.
const db = new PGlite();

let failures = 0;
function check(label, actual, expected) {
  const ok = String(actual) === String(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}${ok ? ` = ${actual}` : ` — expected ${expected}, got ${actual}`}`);
}
function checkAtLeast(label, actual, min) {
  const ok = Number(actual) >= min;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label} = ${actual}${ok ? '' : ` — expected at least ${min}`}`);
}

async function apply(rel) {
  await db.exec(readFileSync(join(repo, rel), 'utf8'));
  console.log('applied  ' + rel);
}

// ---- schema and the functions the apply block calls ------------------------
await apply('supabase/tests/local/schema_min.sql');
await apply('supabase/migrations/20261125_01_bonus_ceiling_and_divisions.sql');
await apply('supabase/migrations/20261125_02_contract_schedule_rewrites.sql');

// ---- fixture: W11's season 1 state, plus season 2 wallets ------------------
// 11 franchises, 35 drivers over 3-4 each, 35 open season 1 roster rows with a
// live season 1 contract each, a season 1 and a season 2 wallet for every
// franchise, and the T1 config. Three drivers deliberately have no driver_ddv
// row, so the rollover's "seed her at ddv_starting" path is exercised too.
//
// The season 1 contracts are the point: create_driver_contract refuses a driver
// who already has an ACTIVE contract whatever its season, so without 3c these
// 35 signings would be refused and the whole rollover would fail.
await db.exec(`
  insert into rise_os.leagues (id, slug, name)
  values ('${LEAGUE}', 'w11-racing-series', 'W11 Racing Series');

  insert into rise_os.franchises (league_id, name)
  select '${LEAGUE}', f.name
    from unnest(array['Alpine','Aston Martin','Williams','Audi','Cadillac','Haas',
                      'McLaren','Mercedes','Red Bull','Ferrari','Racing Bulls']) as f(name);

  insert into pitboss.drivers (discord_id, display_name, discord_username)
  select 'discord' || lpad(i::text, 2, '0'), 'Test Driver ' || i, 'driver' || i
    from generate_series(1, 35) i;

  insert into pitboss.driver_ddv (driver_id, league_id, current_ddv, career_peak_ddv, tier_at_calc)
  select d.id, '${LEAGUE}',
         5000000 + (right(d.discord_id, 2)::int % 6) * 100000,
         5500000, 'T1'
    from pitboss.drivers d
   where right(d.discord_id, 2)::int not in (11, 22, 33);

  with fr as (
    select id, row_number() over (order by name) as rn
      from rise_os.franchises where league_id = '${LEAGUE}'
  ), dr as (
    select id, right(discord_id, 2)::int as i from pitboss.drivers
  )
  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  select dr.id, fr.id, '${LEAGUE}', null, '1', null, 'test:seed', 'test:seed'
    from dr join fr on fr.rn = ((dr.i - 1) * 11) / 35 + 1;

  insert into pitboss.driver_contracts
    (driver_id, franchise_id, league_id, contract_class, division, season_start, season_end,
     base_salary_per_season, signing_bonus, performance_bonuses, status, contract_value,
     ddv_at_signing, contract_floor, contract_ceiling, source_document)
  select r.driver_id, r.franchise_id, '${LEAGUE}', 'T1', 'T1', '1', '1',
         jsonb_build_object('1', 5000000), 0, '[]'::jsonb, 'active', 5000000,
         5000000, 5000000, 5500000, 'test:seed'
    from pitboss.franchise_rosters r
   where r.league_id = '${LEAGUE}' and r.season = '1';

  insert into pitboss.franchise_wallets
    (franchise_id, league_id, division, season, balance, starting_wallet)
  select f.id, '${LEAGUE}', 'T1', s.season, 40000000, 40000000
    from rise_os.franchises f
    cross join (values ('1'), ('2')) as s(season)
   where f.league_id = '${LEAGUE}';

  insert into pitboss.league_financial_config
    (league_id, division, effective_date, soft_cap, hard_apron, starting_wallet, dnf_parts_pct,
     performance_bonus_cap_pct, contract_floor_pct, contract_ceiling_pct, ddv_starting)
  values ('${LEAGUE}', 'T1', '2026-11-01', 150000000, 175000000, 40000000, 0.02, 0.25, 1.00, 1.10, 5000000);
`);
console.log('applied  fixture (11 franchises, 35 drivers, 35 season 1 roster rows, 35 season 1 contracts, 22 wallets)');

// Needs the league row above, so it runs after the fixture.
await apply('supabase/migrations/20261202_02_w11_t1_contract_template.sql');

// ---- the block under test --------------------------------------------------
const source = readFileSync(join(repo, ROLLOVER), 'utf8');
const startMarker = '-- 3. APPLY';
const endMarker = '\nrollback;';
const startAt = source.indexOf(startMarker);
const beginAt = startAt < 0 ? -1 : source.indexOf('\nbegin;', startAt);
const rollbackAt = beginAt < 0 ? -1 : source.indexOf(endMarker, beginAt);
if (beginAt < 0 || rollbackAt < 0) {
  console.error('FAILED: could not find section 3 (begin ... rollback) in ' + ROLLOVER);
  process.exit(1);
}
const section3 = source.slice(beginAt + 1, rollbackAt + endMarker.length);

async function counts() {
  const { rows } = await db.query(`
    select (select count(*) from pitboss.franchise_rosters
             where league_id = '${LEAGUE}' and season = '2')::int              as s2_rosters,
           (select count(*) from pitboss.franchise_rosters
             where league_id = '${LEAGUE}' and season = '1'
               and released_at is null)::int                                   as s1_open,
           (select count(*) from pitboss.driver_contracts
             where league_id = '${LEAGUE}' and status = 'active')::int         as active_contracts,
           (select count(*) from pitboss.driver_contracts
             where league_id = '${LEAGUE}' and status = 'active'
               and season_start = '2')::int                                    as s2_contracts,
           (select count(*) from pitboss.driver_contracts
             where league_id = '${LEAGUE}' and status = 'expired')::int        as expired_contracts,
           (select count(*) from pitboss.driver_ddv
             where league_id = '${LEAGUE}')::int                               as ddv_rows,
           (select count(*) from pitboss.franchise_wallets
             where league_id = '${LEAGUE}' and season = '2')::int              as s2_wallets,
           (select coalesce(sum(balance), 0) from pitboss.franchise_wallets
             where league_id = '${LEAGUE}')::bigint                            as wallet_balance`);
  return rows[0];
}

const baseline = await counts();
console.log('\nbefore  ', JSON.stringify(baseline));

// ---- run 1: the section exactly as shipped (ends in ROLLBACK) --------------
const results = await db.exec(section3);
console.log('\n--- section 3 as shipped (ends in ROLLBACK) ---');

const verify = results.filter((r) => r.rows && r.rows.length).pop();
if (!verify) {
  console.error('FAILED: section 3 returned no verification row');
  failures++;
} else {
  const v = verify.rows[0];
  console.log('inside    ' + JSON.stringify(v));
  check('season 2 roster rows written', v.s2_rosters, 35);
  check('season 1 roster rows still open', v.s1_still_open, 0);
  check('season 1 contracts still active', v.s1_contracts_still_active, 0);
  check('season 2 contracts written', v.s2_contracts, 35);
  check('contracts without a bonus schedule', v.contracts_without_bonuses, 0);
}

const afterRollback = await counts();
console.log('after     ' + JSON.stringify(afterRollback));
check('rollback left no season 2 roster rows', afterRollback.s2_rosters, 0);
check('rollback left every season 1 roster row open', afterRollback.s1_open, baseline.s1_open);
check('rollback left no season 2 contracts', afterRollback.s2_contracts, 0);
check('rollback left the season 1 contracts active', afterRollback.active_contracts, baseline.active_contracts);
check('rollback left no expired contracts', afterRollback.expired_contracts, baseline.expired_contracts);
check('rollback left the DDV rows untouched', afterRollback.ddv_rows, baseline.ddv_rows);
check('rollback left the wallet balances untouched', afterRollback.wallet_balance, baseline.wallet_balance);

// ---- run 2: same block, with the written rows inspected before the rollback -
const detail = `
select 'season2_rosters' as what,
       count(*)::int                                                          as n,
       count(*) filter (where division = 'T1' and season = '2'
                          and source = 'rollover:w11-s2')::int                as correct_fields
  from pitboss.franchise_rosters where league_id = '${LEAGUE}' and season = '2';

select 'season1_rosters' as what,
       count(*)::int                                                          as n,
       count(*) filter (where released_reason = 'Season 2 rollover')::int     as correct_reason
  from pitboss.franchise_rosters where league_id = '${LEAGUE}' and season = '1';

select 'season1_contracts' as what,
       count(*)::int                                                          as n,
       count(*) filter (where status = 'expired')::int                         as expired,
       count(*) filter (where status = 'active')::int                          as still_active
  from pitboss.driver_contracts where league_id = '${LEAGUE}' and season_start = '1';

select 'contracts' as what,
       count(*)::int                                                          as n,
       count(*) filter (where contract_value = contract_floor)::int           as priced_at_floor,
       count(*) filter (where jsonb_array_length(
                          coalesce(performance_bonuses, '[]'::jsonb)) > 0)::int as with_bonus_schedule,
       sum(contract_value)::bigint                                            as total_value
  from pitboss.driver_contracts where league_id = '${LEAGUE}' and status = 'active';
`;

const detailResults = await db.exec(section3.replace(/rollback;\s*$/, `${detail}\nrollback;`));
console.log('\n--- same block, rows inspected before ROLLBACK ---');
const rows = detailResults.filter((r) => r.rows && r.rows.length).map((r) => r.rows[0]);
for (const r of rows) console.log('written   ' + JSON.stringify(r));

const s2 = rows.find((r) => r.what === 'season2_rosters');
const s1 = rows.find((r) => r.what === 'season1_rosters');
const c1 = rows.find((r) => r.what === 'season1_contracts');
const ct = rows.find((r) => r.what === 'contracts');
if (s2) {
  check('season 2 roster rows carry division T1, season 2, rollover source', s2.correct_fields, 35);
}
if (s1) {
  check('season 1 roster rows carry the rollover release reason', s1.correct_reason, 35);
}
if (c1) {
  check('season 1 contracts are expired, not released', c1.expired, 35);
  check('season 1 contracts left active', c1.still_active, 0);
}
if (ct) {
  check('every contract is priced at the DDV floor', ct.priced_at_floor, 35);
  check('every contract carries the W11 T1 standard schedule', ct.with_bonus_schedule, 35);
  checkAtLeast('contracts total value', ct.total_value, 35 * 5000000);
}

const finalState = await counts();
console.log('\nfinal     ' + JSON.stringify(finalState));
check('second rollback left no season 2 roster rows', finalState.s2_rosters, 0);
check('second rollback left no season 2 contracts', finalState.s2_contracts, 0);
check('second rollback left the season 1 contracts active', finalState.active_contracts, baseline.active_contracts);
check('second rollback restored the season 1 roster', finalState.s1_open, baseline.s1_open);

await db.close();
if (failures) {
  console.error(`\n${failures} CHECK(S) FAILED`);
  process.exit(1);
}
console.log('\nALL ROLLOVER CHECKS PASSED');
