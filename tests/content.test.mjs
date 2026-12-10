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
const NAMES = 'RECIPES,SUBS,LESSONS,SEASONS,SEASON_DATES,BADGES,CUI_IC,UNITS,DENS,STAPLES,STICKER_GROUPS,EMOJI,PAPERS,TABLES,CORNERS,TAPES,ART_STYLES,ACCENTS,TITLE_FONTS,HAND_FONTS,INKS,DUOS,PENS,COL_IC,CAT_LOOK,TABS,PREV_ART,TAPE_CYCLE,DEF_DECO';
const builtIn = () => new Function(read('js/data.js') + `;return{${NAMES}}`)();
// the app's built-in data plus its content loader, with every drawing name treated as known
const app = new Function('ART', 'localStorage', read('js/data.js') + ';' + read('js/content.js') + `;return{Content,G:{${NAMES}}}`)(
  new Proxy({}, { get: () => ({}) }), { getItem: () => null, setItem() {} });
const Content = app.Content;
const TABLES = { seasons: 'seasons', dates: 'season_dates', recipes: 'library_recipes', swaps: 'swaps', lessons: 'lessons', badges: 'badges', cuisines: 'cuisines', units: 'units',
  densities: 'ingredient_densities', staples: 'pantry_staples', groups: 'sticker_groups', options: 'style_options', settings: 'app_settings' };
const ORDER = { seasons: 'sort', dates: 'priority, id', options: 'kind, sort, id', settings: 'key', cuisines: 'sort, name', densities: 'sort', staples: 'sort' };
const rawAll = async () => Object.fromEntries(await Promise.all(Object.entries(TABLES).map(async ([k, t]) => [k, await asJson(t, ORDER[k] || 'sort, id')])));
const fetchAll = async () => Content.parse(await rawAll());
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

test('every new table turns back into exactly the app’s built-in copy', async () => {
  const b = builtIn();
  Content.apply(await fetchAll());
  for (const name of NAMES.split(',')) name === 'SEASON_DATES' ? assert.deepEqual(sortDates(app.G[name]), sortDates(b[name])) : assert.deepEqual(app.G[name], b[name], name);
  Content.apply(null);
  for (const name of NAMES.split(',')) assert.deepEqual(app.G[name], b[name], name + ' (built-in copy)');
});

test('a table that is missing or empty keeps the built-in copy', async () => {
  const raw = await rawAll(); raw.badges = null; raw.units = []; raw.options = raw.options.filter(o => o.kind !== 'paper');
  Content.apply(Content.parse(raw));
  const b = builtIn();
  assert.deepEqual(app.G.BADGES, b.BADGES); assert.deepEqual(app.G.UNITS, b.UNITS); assert.deepEqual(app.G.PAPERS, b.PAPERS);
  Content.apply(null);
});

test('visitors cannot change content through the API', async () => {
  for (const sql of [`insert into public.swaps (missing, swap) values ('x', 'y')`, `update public.seasons set name = 'hacked'`,
    `delete from public.library_recipes`, `insert into public.season_dates (season_id, starts_on) values ('christmas', '2026-01-01')`,
    `update public.badges set amount = 1`, `insert into public.style_options (kind, id) values ('pen', '#000000')`, `delete from public.units`,
    `update public.app_settings set value = '[]'`, `delete from public.sticker_groups`, `insert into public.pantry_staples (name) values ('x')`]) {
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

test('visitors can read the new tables, but hidden rows stay hidden', async () => {
  for (const t of ['badges', 'cuisines', 'units', 'ingredient_densities', 'pantry_staples', 'sticker_groups', 'style_options', 'app_settings'])
    assert.ok((await anon(`select count(*)::int n from public.${t}`))[0].n > 0, t);
  await db.exec(`update public.badges set active = false where id = 'stylist'; insert into public.style_options (kind, id, label, value, value2) values ('accent', 'sunset', 'Sunset', '#e8743b', '#fbe2d4');`);
  const c = await fetchAll();
  assert.ok(!c.badges.some(b => b.id === 'stylist'));
  Content.apply(c);
  assert.deepEqual(app.G.ACCENTS.sunset, ['#e8743b', '#fbe2d4'], 'a new colour can be added');
  Content.apply(null);
});

test('bad rows in the new tables are refused by the database', async () => {
  await assert.rejects(db.query(`insert into public.badges (id, title, rule) values ('b1', 'B', 'be-nice')`), /check/);
  await assert.rejects(db.query(`insert into public.units (id, label, factor, kind) values ('pinch', 'Pinch', -1, 'mass')`), /check/);
  await assert.rejects(db.query(`insert into public.style_options (kind, id) values ('wallpaper', 'x')`), /check/);
  await assert.rejects(db.query(`insert into public.app_settings (key, value) values ('anything', '1')`), /check/);
});

test('odd look choices are cleaned up by the app', () => {
  const c = Content.parse({ options: [{ kind: 'paper', id: 'no-such-paper', label: 'X' }, { kind: 'paper', id: 'kraft', label: 'Brown paper' },
    { kind: 'accent', id: 'bad', value: 'red', value2: '#fff' }, { kind: 'title_font', id: 'Comic Sans</style>' }, { kind: 'ink', id: '#123456', label: 'Deep' },
    { kind: 'tab', id: 'recipes', label: 'Cookbook' }, { kind: 'tab', id: 'admin', label: 'Hack' }],
    badges: [{ id: 'x', title: 'X', rule: 'cooked' }, { id: 'y', title: 'Y', rule: 'hack' }],
    groups: [{ id: 'festive', label: 'Festive', items: ['holly', 7, null] }],
    settings: [{ key: 'default_stickers', value: { Mains: [{ k: 'spoon', p: 'Z', x: 'a', s: 99 }] } }, { key: 'nope', value: 1 }] });
  assert.deepEqual(c.options.map(o => o.k + ':' + o.id), ['paper:kraft', 'ink:#123456', 'tab:recipes']);
  assert.deepEqual(c.badges, [{ id: 'x', ic: '🏅', t: 'X', d: '', rule: 'cooked', n: 1 }]);
  assert.deepEqual(c.groups, [['festive', 'Festive', ['holly']]]);
  assert.deepEqual(c.settings, [['DEF_DECO', { Mains: [{ k: 'spoon', p: 'L', x: 50, y: 50, s: 1, r: 0 }] }]]);
});
