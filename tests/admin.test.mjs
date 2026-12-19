// Usage counts, messages, reports and the admin panel: the real database files in an in-memory Postgres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../', import.meta.url), db = new PGlite(), sql = f => readFileSync(new URL(f, root), 'utf8');
await db.exec(sql('tests/supabase-stub.sql'));
for (const f of readdirSync(new URL('supabase/migrations/', root)).sort()) await db.exec(sql('supabase/migrations/' + f));
await db.exec(sql('supabase/migrations/20261221000000_admin.sql'));   // safe to run twice
const id = n => `${n}1111111-1111-4111-8111-111111111111`, BOSS = id(1), COOK = id(2), dev = n => `${n}2222222-2222-4222-8222-222222222222`;
for (const u of [BOSS, COOK]) await db.query('insert into auth.users (id, email) values ($1, $2)', [u, u[0] + '@example.com']);
await db.query('insert into public.app_admins (user_id) values ($1)', [BOSS]);
async function as(user, text, params = []) {
  await db.exec(user ? `set role authenticated; select set_config('request.jwt.claim.sub', '${user}', false);` : `set role anon; select set_config('request.jwt.claim.sub', '', false);`);
  try { return (await db.query(text, params)).rows } finally { await db.exec('reset role') }
}
const ping = (u, n, kind = 'phone', inst = false) => as(u, 'select public.app_ping($1, $2, $3)', [dev(n), kind, inst]);
const overview = async () => (await as(BOSS, 'select public.admin_overview() as o'))[0].o;

test('each device counts once a day, and its kind and installing are noted', async () => {
  await ping(null, 1); await ping(null, 1); await ping(null, 2, 'computer', true); await ping(COOK, 3, 'tablet');
  const o = await overview();
  assert.equal(o.active_today, 3); assert.equal(o.devices, 3); assert.equal(o.installed, 1); assert.deepEqual(o.kinds, { phone: 1, tablet: 1, computer: 1 });
  assert.equal(o.days.length, 30); assert.equal(o.days.at(-1).n, 3); assert.equal(o.days[0].n, 0); assert.equal(o.accounts, 2);
});
test('earlier days count toward the week and month, and people who came back are counted', async () => {
  await db.query(`insert into public.app_days (day, device) values (public.app_today() - 10, $1)`, [dev(1)]); await db.query(`update public.app_devices set first_seen = public.app_today() - 10 where id = $1`, [dev(1)]);
  const o = await overview(); assert.equal(o.active_30, 3); assert.equal(o.new_7, 2); assert.equal(o.back, 1); assert.equal(o.days[19].n, 1);
});
test('a device can ask to be forgotten', async () => {
  await as(null, 'select public.app_forget($1)', [dev(3)]); const o = await overview(); assert.equal(o.devices, 2); assert.equal(o.active_today, 2);
});
test('made-up kinds are refused, and a flood of new devices is cut off', async () => {
  await assert.rejects(ping(null, 4, 'toaster'), /kind/);
  await db.exec(`insert into public.app_devices select gen_random_uuid(), public.app_today(), public.app_today(), 'phone' from generate_series(1, 3000)`);
  await ping(null, 5); assert.equal((await db.query('select * from public.app_devices where id = $1', [dev(5)])).rows.length, 0);
  await db.query('delete from public.app_devices where id not in ($1, $2)', [dev(1), dev(2)]);
});
test('only the admin gets in; nobody else sees numbers, devices, reports or who the admin is', async () => {
  for (const f of ['admin_overview()', 'admin_shared()', `admin_notice('hi')`, `admin_hide('${id(9)}', true)`]) {
    await assert.rejects(as(COOK, `select * from public.${f}`), /Only an admin/); await assert.rejects(as(null, `select * from public.${f}`), /permission denied/);
  }
  for (const t of ['app_admins', 'app_devices', 'app_days', 'app_reports']) for (const u of [null, COOK, BOSS]) await assert.rejects(as(u, `select * from public.${t}`), /permission denied/);
  await assert.rejects(as(COOK, `insert into public.app_admins (user_id) values ('${COOK}')`), /permission denied/);
  assert.equal((await as(COOK, 'select public.app_is_admin() as a'))[0].a, false); assert.equal((await as(BOSS, 'select public.app_is_admin() as a'))[0].a, true);
});
test('a message reaches everyone, a new one replaces it, and it can be taken down', async () => {
  const seen = u => as(u, 'select id, body from public.app_notices');
  await as(BOSS, `select public.admin_notice('New soups!')`); assert.equal((await seen(null))[0].body, 'New soups!');
  await as(BOSS, `select public.admin_notice('Family cookbooks')`); assert.deepEqual((await seen(COOK)).map(r => r.body), ['Family cookbooks']);
  await assert.rejects(as(BOSS, `select public.admin_notice('<script>')`), /check/);
  await assert.rejects(as(COOK, `insert into public.app_notices (body) values ('spam')`), /permission denied/);
  await as(BOSS, `select public.admin_notice('')`); assert.equal((await seen(null)).length, 0);
});
test('a reported recipe reaches the admin, who can hide it from everyone and bring it back', async () => {
  await as(COOK, `insert into public.profiles (display_name) values ('Nimal')`);
  const [{ id: rid }] = await as(COOK, `insert into public.community_recipes (recipe_id, snapshot) values ('my_x', '{"name":"Odd soup"}') returning id`);
  await as(null, 'select public.app_report($1, $2, $3)', [rid, 'unsafe', 'raw chicken']); await as(BOSS, `select public.app_report($1, 'rude')`, [rid]); await as(BOSS, `select public.app_report($1, 'rude')`, [rid]);
  let [r] = await as(BOSS, 'select * from public.admin_shared()'); assert.equal(Number(r.reports), 2, 'the same person counts once'); assert.equal(r.cook, 'Nimal'); assert.ok(r.reasons.some(x => x.note === 'raw chicken'));
  await as(BOSS, 'select public.admin_hide($1, true)', [rid]); assert.equal((await as(null, 'select id from public.community_recipes')).length, 0);
  [r] = await as(BOSS, 'select * from public.admin_shared()'); assert.equal(r.hidden, true); assert.equal(Number(r.reports), 0);
  await assert.rejects(as(null, `select public.app_report($1, 'spam')`, [rid]), /isn't shared/);
  await as(BOSS, 'select public.admin_hide($1, false)', [rid]); assert.equal((await as(null, 'select id from public.community_recipes')).length, 1);
  await assert.rejects(as(null, `select public.app_report($1, 'because')`, [rid]), /reason/);
});
