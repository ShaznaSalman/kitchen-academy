// Database rules: run the real migration in an in-memory Postgres and check
// that people can only reach their own data.   npm test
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

// run SQL as a signed-in person (or as nobody), like a request through the API
async function as(user, sql, params = []) {
  await db.exec(user ? `set role authenticated; select set_config('request.jwt.claim.sub', '${user}', false);`
                     : `set role anon; select set_config('request.jwt.claim.sub', '', false);`);
  try { return (await db.query(sql, params)).rows } finally { await db.exec('reset role;') }
}
const fails = async (p, re) => { await assert.rejects(p, re) };
const push = (user, rows) => as(user, 'select * from public.sync_push_recipes($1::jsonb)', [JSON.stringify(rows)]);

test('a person only sees their own recipes', async () => {
  await push(A, [{ id: 'my_a1', data: { mine: { id: 'my_a1', name: 'A soup' } }, client_updated_at: '2026-12-01T10:00:00Z' }]);
  await push(B, [{ id: 'my_b1', data: { mine: { id: 'my_b1', name: 'B cake' } }, client_updated_at: '2026-12-01T10:00:00Z' }]);
  assert.deepEqual((await as(A, 'select id from public.recipes')).map(r => r.id), ['my_a1']);
  assert.deepEqual((await as(B, 'select id from public.recipes')).map(r => r.id), ['my_b1']);
});

test('nobody can write into someone else’s rows', async () => {
  await fails(as(A, `insert into public.recipes (user_id, id, data) values ('${B}', 'sneaky', '{}')`), /row-level security/);
  const n = await as(A, `update public.recipes set data = '{"x":1}' where user_id = '${B}' returning id`);
  assert.equal(n.length, 0);
  const d = await as(A, `delete from public.recipes where user_id = '${B}' returning id`);
  assert.equal(d.length, 0);
  assert.equal((await as(B, 'select count(*)::int as n from public.recipes'))[0].n, 1);
});

test('signed-out visitors cannot read or write any table', async () => {
  await fails(as(null, 'select * from public.recipes'), /permission denied/);
  await fails(as(null, 'select * from public.journals'), /permission denied/);
  await fails(as(null, 'select * from public.shares'), /permission denied/);
  await fails(as(null, `select * from public.sync_push_recipes('[]'::jsonb)`), /permission denied/);
  await fails(as(null, 'select public.delete_my_account()'), /permission denied/);
});

test('the newest edit wins, a late older edit is ignored', async () => {
  const r1 = await push(A, [{ id: 'my_a1', data: { mine: { id: 'my_a1', name: 'newer' } }, client_updated_at: '2026-12-01T12:00:00Z' }]);
  assert.equal(r1[0].data.mine.name, 'newer');
  const r2 = await push(A, [{ id: 'my_a1', data: { mine: { id: 'my_a1', name: 'older' } }, client_updated_at: '2026-12-01T11:00:00Z' }]);
  assert.equal(r2[0].data.mine.name, 'newer', 'the older edit came back as the winner it lost to');
});

test('a device clock far in the future is pulled back to now, and cannot pin a recipe forever', async () => {
  const r = await push(A, [{ id: 'my_clock', data: { v: 'future' }, client_updated_at: '2099-01-01T00:00:00Z' }]);
  assert.ok(new Date(r[0].client_updated_at) < new Date(Date.now() + 6 * 60e3));
  const later = new Date(Date.now() + 10 * 60e3).toISOString();
  const r2 = await push(A, [{ id: 'my_clock', data: { v: 'fixed clock' }, client_updated_at: later }]);
  assert.equal(r2[0].data.v, 'fixed clock');
});

test('deleting leaves a tombstone without the recipe', async () => {
  const r = await push(A, [{ id: 'my_a1', data: { mine: { name: 'x' } }, deleted: true, client_updated_at: '2026-12-01T13:00:00Z' }]);
  assert.equal(r[0].deleted, true); assert.equal(r[0].data, null);
});

test('bad input is refused', async () => {
  await fails(push(A, [{ id: 'has space', data: {} }]), /recipes_id_format/);
  await fails(push(A, [{ id: 'arr', data: [] }]), /recipes_data_shape/);
  await fails(push(A, Array.from({ length: 201 }, (_, i) => ({ id: 'r' + i, data: {} }))), /at most 200/);
  await fails(push(A, [{ id: 'big', data: { s: 'x'.repeat(5_000_000) } }]), /recipes_data_size/);
});

test('the journal only saves over the version the device last saw', async () => {
  const [first] = await as(A, 'select * from public.sync_push_journal($1::jsonb, null)', [JSON.stringify({ pts: 10 })]);
  assert.equal(first.applied, true);
  const [ok] = await as(A, 'select * from public.sync_push_journal($1::jsonb, $2)', [JSON.stringify({ pts: 20 }), first.updated_at]);
  assert.equal(ok.applied, true); assert.equal(ok.data.pts, 20);
  // a second device still holding the first version must not overwrite
  const [stale] = await as(A, 'select * from public.sync_push_journal($1::jsonb, $2)', [JSON.stringify({ pts: 5 }), first.updated_at]);
  assert.equal(stale.applied, false); assert.equal(stale.data.pts, 20);
  // B's journal is separate
  const [b] = await as(B, 'select * from public.sync_push_journal($1::jsonb, null)', [JSON.stringify({ pts: 1 })]);
  assert.equal(b.applied, true); assert.equal(b.data.pts, 1);
  assert.equal((await as(A, 'select data from public.journals'))[0].data.pts, 20);
});

test('share links: made by the owner, readable by anyone with the link, nothing else', async () => {
  const [s] = await as(A, `insert into public.shares (recipe_id, snapshot) values ('my_a1', '{"name":"A soup"}') returning slug, user_id`);
  assert.match(s.slug, /^[a-f0-9]{20}$/); assert.equal(s.user_id, A);
  assert.deepEqual((await as(null, 'select public.get_shared_recipe($1) as r', [s.slug]))[0].r, { name: 'A soup' });
  assert.equal((await as(null, 'select public.get_shared_recipe($1) as r', ['0'.repeat(20)]))[0].r, null);
  assert.equal((await as(B, 'select count(*)::int as n from public.shares'))[0].n, 0, 'B cannot list A’s links');
  assert.equal((await as(B, 'delete from public.shares where slug = $1 returning slug', [s.slug])).length, 0);
  await fails(as(A, `update public.shares set snapshot = '{}' where slug = $1`, [s.slug]), /permission denied/);
  await fails(as(B, `insert into public.shares (user_id, recipe_id, snapshot) values ('${A}', 'x', '{}')`), /row-level security/);
});

test('photos: each person only reaches their own folder', async () => {
  await as(A, `insert into storage.objects (bucket_id, name) values ('photos', '${A}/img_1')`);
  await fails(as(A, `insert into storage.objects (bucket_id, name) values ('photos', '${B}/img_evil')`), /row-level security/);
  await fails(as(A, `insert into storage.objects (bucket_id, name) values ('photos', 'img_loose')`), /row-level security/);
  assert.equal((await as(B, `select count(*)::int as n from storage.objects`))[0].n, 0);
  assert.equal((await as(A, `select count(*)::int as n from storage.objects`))[0].n, 1);
  const [bk] = (await db.query(`select public, file_size_limit from storage.buckets where id = 'photos'`)).rows;
  assert.equal(bk.public, false); assert.equal(Number(bk.file_size_limit), 5242880);
});

test('deleting an account removes all of that person’s data, and only theirs', async () => {
  await as(B, 'select public.delete_my_account()');
  assert.equal((await db.query(`select count(*)::int as n from public.recipes where user_id = '${B}'`)).rows[0].n, 0);
  assert.equal((await db.query(`select count(*)::int as n from public.journals where user_id = '${B}'`)).rows[0].n, 0);
  assert.equal((await db.query(`select count(*)::int as n from auth.users`)).rows[0].n, 1);
  assert.ok((await db.query(`select count(*)::int as n from public.recipes where user_id = '${A}'`)).rows[0].n > 0);
});
