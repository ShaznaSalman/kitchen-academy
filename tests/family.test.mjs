// The family cookbook: run its real database file in an in-memory Postgres and check who can
// see and change what, that nobody overwrites anybody, and that the names are written down.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../', import.meta.url), db = new PGlite();
await db.exec(readFileSync(new URL('tests/supabase-stub.sql', root), 'utf8'));
const sql = readFileSync(new URL('supabase/migrations/20261220000000_family_cookbook.sql', root), 'utf8');
await db.exec(sql); await db.exec(sql);   // safe to run twice
const id = n => `${n}1111111-1111-4111-8111-111111111111`, [A, B, C, D, E, X] = [1, 2, 3, 4, 5, 6].map(id);
for (const u of [A, B, C, D, E, X]) await db.query('insert into auth.users (id, email) values ($1, $2)', [u, u[0] + '@example.com']);

async function as(user, text, params = []) {
  await db.exec(user ? `set role authenticated; select set_config('request.jwt.claim.sub', '${user}', false);` : `set role anon; select set_config('request.jwt.claim.sub', '', false);`);
  try { return (await db.query(text, params)).rows } finally { await db.exec('reset role') }
}
const val = async p => Object.values((await p)[0])[0];
const save = (u, rid, data, base = null) => val(as(u, 'select public.family_save($1, $2::jsonb, $3)', [rid, JSON.stringify(data), base]));
const code = () => val(as(A, 'select invite_code from public.family_groups'));
const seen = async (u, rid) => (await as(u, 'select * from public.family_recipes where recipe_id = $1', [rid]))[0];

test('A starts a family and B, C, D and E join with the code', async () => {
  await as(A, `select public.family_create('Perera family', 'Amma')`);
  const c = await code(); assert.match(c, /^[A-HJKMNP-Z2-9]{10}$/);
  await as(B, 'select public.family_join($1, $2)', [c.slice(0, 5).toLowerCase() + '-' + c.slice(5), 'Dila']);
  for (const [u, n] of [[C, 'Nimal'], [D, 'Sana'], [E, 'Seeya']]) await as(u, 'select public.family_join($1, $2)', [c, n]);
  assert.equal((await as(E, 'select name from public.family_members')).length, 5);
  await assert.rejects(as(X, `select public.family_join('AAAAABBBBB', 'X')`), /doesn't match/);
  await assert.rejects(as(B, `select public.family_create('Second', 'Dila')`), /already in/);
});

test('when A changes a library recipe, everyone in the family sees it, with who did it', async () => {
  assert.equal((await save(A, 'pancakes', { name: 'Fluffy Pancakes', notes: 'less sugar' })).saved, true);
  for (const u of [B, C, D, E]) { const r = await seen(u, 'pancakes'); assert.equal(r.data.notes, 'less sugar'); assert.equal(r.created_name, 'Amma'); assert.equal(r.updated_name, 'Amma') }
  const r2 = await save(B, 'pancakes', { name: 'Fluffy Pancakes', notes: 'add cinnamon' }, 1);
  assert.equal(r2.row.version, 2); assert.equal(r2.row.created_name, 'Amma'); assert.equal(r2.row.updated_name, 'Dila'); assert.equal(r2.row.updated_by, B);
  assert.equal((await seen(A, 'pancakes')).data.notes, 'add cinnamon');
});

test('a change made from an old copy is not saved over someone else’s', async () => {
  const r = await save(C, 'pancakes', { name: 'Fluffy Pancakes', notes: 'C was looking at version 1' }, 1);
  assert.equal(r.saved, false); assert.equal(r.row.updated_name, 'Dila');
  assert.equal((await seen(C, 'pancakes')).data.notes, 'add cinnamon');
  assert.equal((await save(D, 'pancakes', { name: 'New from D' })).saved, false, 'adding one that is already there asks too');
});

test('earlier versions are kept, at most 10, with who saved each', async () => {
  let v = 2; for (let i = 0; i < 12; i++) v = (await save(A, 'pancakes', { name: 'Fluffy Pancakes', n: i }, v)).row.version;
  const h = await as(E, `select version, saved_name, data from public.family_history where recipe_id = 'pancakes' order by version desc`);
  assert.equal(h.length, 10); assert.equal(h[0].version, 13); assert.equal(h[0].data.n, 10);
});

test('removing a recipe hides it for everyone, and it can be added again', async () => {
  await save(B, 'my_soup', { name: 'Dila’s soup' }); await as(C, `select public.family_remove('my_soup')`);
  const r = await seen(A, 'my_soup'); assert.equal(r.deleted, true); assert.equal(r.updated_name, 'Nimal');
  const back = await save(A, 'my_soup', { name: 'Dila’s soup' }); assert.equal(back.saved, true); assert.equal(back.row.deleted, false); assert.equal(back.row.created_name, 'Dila');
});

test('outsiders and signed-out visitors can see and change nothing', async () => {
  for (const t of ['groups', 'members', 'recipes', 'history']) {
    assert.equal((await as(X, `select * from public.family_${t}`)).length, 0);
    await assert.rejects(as(null, `select * from public.family_${t}`), /permission denied/);
    await assert.rejects(as(B, `delete from public.family_${t}`), /permission denied/);
  }
  await assert.rejects(save(X, 'pancakes', { name: 'hacked' }, 14), /not in a family/);
  await assert.rejects(as(null, `select public.family_join('x', 'y')`), /permission denied/);
  await assert.rejects(as(B, `update public.family_recipes set created_name = 'Dila'`), /permission denied/);
  await assert.rejects(as(B, 'select * from public.family_me()'), /permission denied/);
});

test('bad recipes and names are refused', async () => {
  await assert.rejects(save(A, 'x y', { name: 'bad id' }), /family_recipe_id/);
  await assert.rejects(save(A, 'empty', { name: ' ' }), /needs a name/);
  await assert.rejects(as(X, `select public.family_create('<b>', 'X')`), /family_group_name/);
});

test('only the person who runs it can remove people, and the old code stops working', async () => {
  const old = await code();
  await assert.rejects(as(B, 'select public.family_remove_person($1)', [C]), /Only the person/);
  await as(A, 'select public.family_remove_person($1)', [C]);
  assert.equal((await as(C, 'select * from public.family_recipes')).length, 0);
  await assert.rejects(as(C, 'select public.family_join($1, $2)', [old, 'Nimal']), /doesn't match/);
});

test('if A leaves or deletes their account, the family and the names stay; an empty family goes', async () => {
  await db.query('delete from auth.users where id = $1', [A]);
  const r = await seen(B, 'pancakes'); assert.equal(r.created_name, 'Amma'); assert.equal(r.created_by, null);
  assert.equal((await as(B, 'select name from public.family_members where owner'))[0].name, 'Dila');
  for (const u of [B, D, E]) await as(u, 'select public.family_leave()');
  for (const t of ['groups', 'members', 'recipes', 'history']) assert.equal((await db.query(`select * from public.family_${t}`)).rows.length, 0);
});
