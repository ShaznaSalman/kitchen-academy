// Sharing with everyone: anyone reads, only the cook changes their own, the owner can hide.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../', import.meta.url);
const db = new PGlite();
await db.exec(readFileSync(new URL('tests/supabase-stub.sql', root), 'utf8'));
for (const f of readdirSync(new URL('supabase/migrations/', root)).sort())
  await db.exec(readFileSync(new URL('supabase/migrations/' + f, root), 'utf8'));

const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222';
await db.exec(`insert into auth.users (id, email) values ('${A}', 'a@example.com'), ('${B}', 'b@example.com')`);
async function as(user, sql, params = []) {
  await db.exec(user ? `set role authenticated; select set_config('request.jwt.claim.sub', '${user}', false);`
                     : `set role anon; select set_config('request.jwt.claim.sub', '', false);`);
  try { return (await db.query(sql, params)).rows } finally { await db.exec('reset role;') }
}
const share = (u, rid, name) => as(u, `insert into public.community_recipes (recipe_id, snapshot) values ($1, $2::jsonb) returning id`, [rid, JSON.stringify({ name })]);
const feed = u => as(u, `select c.recipe_id, c.snapshot->>'name' as name, p.display_name as by from public.community_recipes c join public.profiles p using (user_id) order by c.recipe_id`);

test('a cook needs a name before sharing, and the name is shown with the recipe', async () => {
  await assert.rejects(share(A, 'my_a1', 'Amma soup'), /foreign key/);
  await as(A, `insert into public.profiles (display_name) values ('Shazna')`);
  await share(A, 'my_a1', 'Amma soup');
  assert.deepEqual(await feed(null), [{ recipe_id: 'my_a1', name: 'Amma soup', by: 'Shazna' }], 'visitors see it, with the name');
  assert.deepEqual(await feed(B), [{ recipe_id: 'my_a1', name: 'Amma soup', by: 'Shazna' }], 'other cooks see it');
});

test('names are checked', async () => {
  for (const bad of ['', '  spaces  ', '<b>me</b>', 'x'.repeat(41), 'line\nbreak'])
    await assert.rejects(as(B, `insert into public.profiles (display_name) values ($1)`, [bad]), /profiles_name_ok/, JSON.stringify(bad));
  await assert.rejects(as(B, `insert into public.profiles (user_id, display_name) values ('${A}', 'Not A')`), /row-level security|duplicate/);
  await as(B, `insert into public.profiles (display_name) values ('Nimal')`);
  assert.equal((await as(B, `update public.profiles set display_name = 'Hacked' where user_id = '${A}' returning 1`)).length, 0);
});

test('only the cook can update or stop sharing their recipe', async () => {
  await share(B, 'my_b1', 'B pie');
  assert.equal((await as(B, `update public.community_recipes set snapshot = '{"name":"stolen"}' where user_id = '${A}' returning 1`)).length, 0);
  assert.equal((await as(B, `delete from public.community_recipes where user_id = '${A}' returning 1`)).length, 0);
  await assert.rejects(as(B, `insert into public.community_recipes (user_id, recipe_id, snapshot) values ('${A}', 'fake', '{}')`), /row-level security/);
  await assert.rejects(as(null, `insert into public.community_recipes (recipe_id, snapshot) values ('x', '{}')`), /permission denied/);
  await assert.rejects(share(B, 'my_b1', 'twice'), /community_one_per_recipe/);
  await as(B, `update public.community_recipes set snapshot = '{"name":"B pie v2"}' where recipe_id = 'my_b1'`);
  assert.ok((await feed(null)).some(r => r.name === 'B pie v2'));
  await as(B, `delete from public.community_recipes where recipe_id = 'my_b1'`);
  assert.ok(!(await feed(null)).some(r => r.recipe_id === 'my_b1'));
});

test('the owner can hide a recipe; its cook cannot un-hide it', async () => {
  await db.exec(`update public.community_recipes set hidden = true where recipe_id = 'my_a1'`);
  assert.deepEqual(await feed(null), [], 'gone for visitors');
  assert.deepEqual(await feed(B), [], 'gone for other cooks');
  assert.equal((await feed(A)).length, 1, 'its cook still sees it');
  await assert.rejects(as(A, `update public.community_recipes set hidden = false where recipe_id = 'my_a1'`), /permission denied/);
  await assert.rejects(as(A, `insert into public.community_recipes (recipe_id, snapshot, hidden) values ('my_a2', '{}', false)`), /permission denied/);
  await db.exec(`update public.community_recipes set hidden = false where recipe_id = 'my_a1'`);
});

test('bad recipes and too many are refused', async () => {
  await assert.rejects(share(A, 'has space', 'x'), /check/);
  await assert.rejects(as(A, `insert into public.community_recipes (recipe_id, snapshot) values ('arr', '[]')`), /community_snapshot_is_object/);
  await db.exec(`insert into public.community_recipes (user_id, recipe_id, snapshot) select '${A}', 'q' || g, '{}' from generate_series(1, 199) g`);
  await assert.rejects(share(A, 'one_too_many', 'x'), /up to 200/);
  await db.exec(`delete from public.community_recipes where recipe_id like 'q%'`);
});

test('deleting an account takes its name and shared recipes with it', async () => {
  await as(A, 'select public.delete_my_account()');
  assert.deepEqual(await feed(null), []);
  assert.equal((await as(null, `select count(*)::int n from public.profiles where user_id = '${A}'`))[0].n, 0);
});
