// Content tables: the starting rows must turn back into exactly the app's built-in
// content, visitors may only read active rows, and nobody can change them via the API.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');
const db = new PGlite();
await db.exec(read('tests/supabase-stub.sql'));
for (const f of readdirSync(new URL('supabase/migrations/', root)).sort()) await db.exec(read('supabase/migrations/' + f));

const anon = async sql => { await db.exec(`set role anon;`); try { return (await db.query(sql)).rows } finally { await db.exec('reset role;') } };
const asJson = (t, order) => anon(`select to_jsonb(x) as j from public.${t} x order by ${order}`).then(r => r.map(x => x.j));
const builtIn = () => new Function(read('js/data.js') + ';return{RECIPES,SUBS,LESSONS,SEASONS,SEASON_DATES}')();
// the app's content loader, with every drawing and tape name treated as known
const Content = new Function('ART', 'TAPES', 'localStorage', read('js/content.js') + ';return Content')(
  new Proxy({}, { get: () => ({}) }), new Proxy({}, { get: () => 'x' }), { getItem: () => null, setItem() {} });
const fetchAll = async () => Content.parse({
  seasons: await asJson('seasons', 'sort'), dates: await asJson('season_dates', 'priority, id'),
  recipes: await asJson('library_recipes', 'sort'), swaps: await asJson('swaps', 'sort'), lessons: await asJson('lessons', 'sort') });
const sortDates = a => a.map(r => JSON.stringify(r)).sort();

test('the starting rows are exactly the app’s built-in content', async () => {
  const c = await fetchAll(), b = builtIn();
  assert.deepEqual(c.recipes, b.RECIPES);
  assert.deepEqual(c.swaps, b.SUBS);
  assert.deepEqual(c.lessons, b.LESSONS);
  assert.deepEqual(Object.fromEntries(c.seasons), b.SEASONS);
  assert.deepEqual(Object.keys(Object.fromEntries(c.seasons)), Object.keys(b.SEASONS), 'themes keep their order');
  assert.deepEqual(sortDates(c.dates), sortDates(b.SEASON_DATES));
});

test('visitors cannot change content through the API', async () => {
  for (const sql of [`insert into public.swaps (missing, swap) values ('x', 'y')`, `update public.seasons set name = 'hacked'`,
    `delete from public.library_recipes`, `insert into public.season_dates (season_id, starts_on) values ('christmas', '2026-01-01')`]) {
    for (const role of ['anon', 'authenticated']) {
      await db.exec(`set role ${role};`);
      try { await assert.rejects(db.query(sql), /permission denied/, `${role}: ${sql}`) } finally { await db.exec('reset role;') }
    }
  }
});

test('the owner edits in the dashboard; hidden rows disappear for visitors', async () => {
  await db.exec(`update public.seasons set greeting = '🎄 Happy holidays!' where id = 'christmas';
                 update public.library_recipes set active = false where id = 'pancakes';
                 insert into public.season_dates (season_id, starts_on, ends_on, priority) values ('ramadan', '2031-01-25', '2031-02-23', 95);`);
  const c = await fetchAll();
  assert.equal(Object.fromEntries(c.seasons).christmas[1], '🎄 Happy holidays!');
  assert.ok(!c.recipes.some(r => r.id === 'pancakes'));
  assert.ok(c.dates.some(d => d.s === 'ramadan' && d.from === '2031-01-25'));
});

test('bad rows are refused by the database', async () => {
  await assert.rejects(db.query(`insert into public.library_recipes (id, name) values ('has space', 'x')`), /check/);
  await assert.rejects(db.query(`insert into public.library_recipes (id, name, difficulty) values ('ok1', 'x', 'Impossible')`), /check/);
  await assert.rejects(db.query(`insert into public.season_dates (season_id, starts_on) values ('no-such-theme', '2026-01-01')`), /foreign key/);
  await assert.rejects(db.query(`insert into public.season_dates (season_id, starts_on, ends_on) values ('christmas', '2026-12-31', '2026-12-01')`), /season_dates_order/);
});

test('odd values in a row are cleaned up by the app instead of breaking it', () => {
  const c = Content.parse({ recipes: [{ id: 'x1', name: 'Test', difficulty: 'Easy', minutes: 'soon', colour: 'red;x', ingredients: [[1, 'cup', 'rice'], 'oops'], steps: [{ t: 'Cook', timer: -5 }, null] }, { id: 'bad id', name: 'x' }],
    seasons: [{ id: 'mine', name: 'Mine', tapes: ['nope'], drawings: [] }], dates: [{ season_id: 'mine', starts_on: 'tomorrow' }] });
  assert.equal(c.recipes.length, 1);
  assert.deepEqual(c.recipes[0].ing, [[1, 'cup', 'rice']]);
  assert.deepEqual(c.recipes[0].steps, [{ t: 'Cook' }]);
  assert.equal(c.recipes[0].time, 30); assert.equal(c.recipes[0].bg, '#f3ead6');
  assert.equal(c.seasons[0][1][3].length, 3, 'missing drawings are filled in');
  assert.equal(c.dates.length, 0, 'a row with a bad date is skipped');
});
