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
const NAMES = 'RECIPES,GEAR,PRICES,PRICE_LIST,SUBS,LESSONS,SEASONS,SEASON_DATES,BADGES,CUI_IC,UNITS,DENS,STAPLES,STICKER_GROUPS,EMOJI,PAPERS,TABLES,CORNERS,TAPES,ART_STYLES,ACCENTS,TITLE_FONTS,HAND_FONTS,INKS,DUOS,PENS,COL_IC,CAT_LOOK,TABS,PREV_ART,TAPE_CYCLE,DEF_DECO';
const builtIn = () => new Function(read('js/data.js') + `;return{${NAMES}}`)();
// the app's built-in data plus its content loader, with every drawing name treated as known
const app = new Function('ART', 'localStorage', read('js/data.js') + ';' + read('js/content.js') + `;return{Content,G:{${NAMES}}}`)(
  new Proxy({}, { get: () => ({}) }), { getItem: () => null, setItem() {} });
const Content = app.Content;
const TABLES = { seasons: 'seasons', dates: 'season_dates', recipes: 'library_recipes', gear: 'appliance_guides', prices: 'ingredient_prices', swaps: 'swaps', lessons: 'lessons', badges: 'badges', cuisines: 'cuisines', units: 'units',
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

test('easy meals: meal types survive the trip, the old table still shows them, and the guide round-trips', async () => {
  const b = builtIn(), c = await fetchAll();
  const tagged = c.recipes.filter(r => r.tags);
  assert.ok(tagged.length >= 15 && tagged.some(r => r.tags.includes('microwave')) && tagged.some(r => r.id === 'omelette'));
  assert.deepEqual(c.gear, b.GEAR);
  // a table from before meal types (no tags column, no new recipes) still gives the built-in meal types and recipes
  const raw = await rawAll(), easy = new Set(b.RECIPES.filter(r => r.sort === undefined && ['stunoodles', 'mugcake'].includes(r.id)).map(r => r.id));
  raw.recipes = raw.recipes.filter(r => !['stunoodles', 'mugcake', 'traybake'].includes(r.id)).map(({ tags, ...r }) => r);
  const old = Content.parse(raw);
  assert.deepEqual(old.recipes.map(r => r.id).sort(), b.RECIPES.map(r => r.id).sort());
  assert.deepEqual(old.recipes.find(r => r.id === 'mugcake'), b.RECIPES.find(r => r.id === 'mugcake'));
  assert.deepEqual(old.recipes.find(r => r.id === 'omelette').tags, ['student', 'quick']);
  // once the column exists, the owner's choices win (even no tags, and deleted recipes stay deleted)
  const now = await rawAll(); now.recipes = now.recipes.filter(r => r.id !== 'mugcake').map(r => r.id === 'omelette' ? { ...r, tags: [] } : r);
  const n = Content.parse(now);
  assert.ok(!n.recipes.some(r => r.id === 'mugcake')); assert.equal(n.recipes.find(r => r.id === 'omelette').tags, undefined);
  void easy;
});

test('meal types and the guide are checked by the database and cleaned by the app', async () => {
  for (const sql of [`update public.library_recipes set tags = '{caviar}' where id = 'pasta'`,
    `insert into public.appliance_guides (id, kind, name) values ('x', 'spaceship', 'Warp oven')`,
    `insert into public.appliance_guides (id, kind, name) values ('Bad id!', 'oven', 'Oven')`])
    await assert.rejects(db.exec(sql));
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role};`);
    try { await assert.rejects(db.exec(`insert into public.appliance_guides (id, kind, name) values ('x', 'oven', 'x')`)); await assert.rejects(db.exec(`update public.appliance_guides set name = 'hacked'`)); }
    finally { await db.exec('reset role;'); }
  }
  await db.exec(`update public.appliance_guides set active = false where id = 'airfryer'`);
  assert.ok(!(await fetchAll()).gear.some(g => g.id === 'airfryer'));
  await db.exec(`update public.appliance_guides set active = true where id = 'airfryer'`);
  const c = Content.parse({ recipes: [{ id: 'x', name: 'X', tags: ['student', 'student', 'caviar', 7], ingredients: [], steps: [] }],
    gear: [{ id: 'a', kind: 'oven', name: 'A', how: ['one', '', 5, '  '], tips: 'nope' }, { id: 'b', kind: 'rocket', name: 'B' }, { id: 'c', kind: 'hob' }] });
  assert.deepEqual(c.recipes[0].tags, ['student']);
  assert.deepEqual(c.gear, [{ id: 'a', g: 'oven', icon: '🍳', name: 'A', what: '', best: '', how: ['one'], tips: [], avoid: [] }]);
});

test('running the easy-meals SQL again keeps dashboard edits', async () => {
  await db.exec(`update public.library_recipes set tags = '{parent}' where id = 'omelette'; update public.appliance_guides set name = 'My microwave' where id = 'solo';`);
  await db.exec(read('supabase/migrations/20261217000000_easy_meals.sql'));
  const r = await anon(`select tags from public.library_recipes where id = 'omelette'`), g = await anon(`select name from public.appliance_guides where id = 'solo'`);
  assert.deepEqual(r[0].tags, ['parent']); assert.equal(g[0].name, 'My microwave');
  await db.exec(`update public.library_recipes set tags = '{student,quick}' where id = 'omelette'; update public.appliance_guides set name = 'Solo (basic) microwave' where id = 'solo';`);
});

test('the price list round-trips, is read-only for visitors, and odd rows are cleaned up', async () => {
  const b = builtIn(), c = await fetchAll();
  assert.deepEqual(c.prices, b.PRICES);
  assert.deepEqual(Object.fromEntries(c.settings)['PRICE_LIST'], b.PRICE_LIST);
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role};`);
    try { await assert.rejects(db.exec(`update public.ingredient_prices set price = 1`)); await assert.rejects(db.exec(`insert into public.ingredient_prices (id, name, keywords, unit, price) values ('x', 'x', '{x}', 'kg', 1)`)); }
    finally { await db.exec('reset role;'); }
  }
  for (const sql of [`insert into public.ingredient_prices (id, name, keywords, unit, price) values ('x', 'X', '{x}', 'bucket', 1)`,
    `insert into public.ingredient_prices (id, name, keywords, unit, price) values ('y', 'Y', '{y}', 'kg', -5)`,
    `insert into public.ingredient_prices (id, name, keywords, unit, price) values ('z', 'Z', '{}', 'kg', 5)`])
    await assert.rejects(db.exec(sql));
  const p = Content.parse({ prices: [{ id: 'a', name: 'A', keywords: ['Onion', 'onion', ''], unit: 'kg', price: '300', piece_grams: 120 },
    { id: 'b', name: 'B', keywords: ['b'], unit: 'bucket', price: 1 }, { id: 'c', name: 'C', keywords: [], unit: 'kg', price: 1 }],
    settings: [{ key: 'price_list', value: { currency: 'LKR', updated: 2026, source: 'shop' } }] });
  assert.deepEqual(p.prices, [{ id: 'a', n: 'A', k: ['onion'], u: 'kg', p: 300, g: 120 }]);
  assert.deepEqual(p.settings, [['PRICE_LIST', { currency: 'LKR', updated: '', source: 'shop' }]]);
});

test('market prices: the starting rows load, visitors can only read, and odd rows are dropped', async () => {
  const rows = await asJson('market_prices', 'price_id, market, source');
  const m = Content.parse({ markets: rows }).markets;
  assert.ok(m.length >= 500); assert.equal(m.length, rows.length);
  assert.deepEqual(m.find(x => x.id === 'egg' && x.m === 'pettah'), { id: 'egg', m: 'pettah', s: 'cbsl', p: 42, d: '2026-12-16', src: 'Egg (White)' });
  assert.deepEqual(m.find(x => x.id === 'egg' && x.m === 'kandy'), { id: 'egg', m: 'kandy', s: 'harti', p: 46.5, d: '2026-11-26', src: 'Eggs (brown), Eggs (white)' });
  assert.ok(m.some(x => x.id === 'pork'), 'the new price items have market prices');
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role};`);
    try { await assert.rejects(db.exec(`update public.market_prices set price = 1`)); await assert.rejects(db.exec(`delete from public.market_prices`)); }
    finally { await db.exec('reset role;'); }
  }
  for (const sql of [`insert into public.market_prices (price_id, market, price, reported_on) values ('egg', 'Mars!', 1, '2026-12-16')`,
    `insert into public.market_prices (price_id, market, source, price, reported_on) values ('egg', 'kandy', 'shop', 1, '2026-12-16')`,
    `insert into public.market_prices (price_id, market, price, reported_on) values ('nope', 'pettah', 1, '2026-12-16')`])
    await assert.rejects(db.exec(sql));
  const p = Content.parse({ markets: [{ price_id: 'egg', market: 'pettah', price: '40', reported_on: '2026-12-17', report_item: 'Egg' },
    { price_id: 'egg', market: 'kandy', source: 'harti', price: 45, reported_on: '2026-11-26', cbsl_item: 'Eggs' },
    { price_id: 'egg', market: 'mars', price: 1, reported_on: '2026-12-17' }, { price_id: 'egg', market: 'pettah', price: -1, reported_on: '2026-12-17' },
    { price_id: 'egg', market: 'pettah', price: 1, reported_on: 'today' }] }).markets;
  assert.deepEqual(p, [{ id: 'egg', m: 'pettah', s: 'cbsl', p: 40, d: '2026-12-17', src: 'Egg' }, { id: 'egg', m: 'kandy', s: 'harti', p: 45, d: '2026-11-26', src: 'Eggs' }]);
});

test('market prices: a table made by the first version of this SQL is brought up to date and keeps its rows', async () => {
  const old = new PGlite();
  await old.exec(read('tests/supabase-stub.sql'));
  for (const f of readdirSync(new URL('supabase/migrations/', root)).sort().filter(f => f < '20261219')) await old.exec(read('supabase/migrations/' + f));
  await old.exec(`create table public.market_prices (price_id text not null references public.ingredient_prices(id) on delete cascade,
      market text not null check (market in ('pettah', 'narahenpita', 'dambulla', 'negombo')), price numeric not null, cbsl_item text, reported_on date not null,
      updated_at timestamptz not null default now(), primary key (price_id, market));
    insert into public.market_prices (price_id, market, price, cbsl_item, reported_on) values ('egg', 'pettah', 39, 'Egg (White)', '2026-12-10');`);
  await old.exec(read('supabase/migrations/20261219000000_market_prices.sql'));
  const r = (await old.query(`select source, price, report_item from public.market_prices where price_id = 'egg' and market = 'pettah'`)).rows;
  assert.deepEqual(r, [{ source: 'cbsl', price: '39', report_item: 'Egg (White)' }], 'the old row is kept');
  assert.ok((await old.query(`select count(*)::int as n from public.market_prices where source = 'harti'`)).rows[0].n > 400);
  await old.exec(`insert into public.market_prices (price_id, market, source, price, reported_on) values ('egg', 'pettah', 'harti', 41, '2026-11-26')`);
  await old.exec(read('supabase/migrations/20261219000000_market_prices.sql'));
  assert.ok((await old.query(`select count(*)::int as n from public.ingredient_prices where id in ('pork', 'mutton', 'beetroot', 'okra')`)).rows[0].n === 4);
  await old.close();
});

test('the little bites: in the database, tagged as finger foods, and edits survive running the SQL again', async () => {
  const n = async s => (await db.query(s)).rows;
  assert.equal((await n(`select id from public.library_recipes where id in ('minipancakes','toppingboard','lkrolls','satay')`)).length, 4);
  assert.ok((await n(`select id from public.library_recipes where 'party' = any (tags)`)).length >= 28);
  await db.exec(`update public.library_recipes set name = 'My wings' where id = 'bakedwings'`);
  await db.exec(read('supabase/migrations/20261222000000_little_bites.sql'));
  assert.equal((await n(`select name from public.library_recipes where id = 'bakedwings'`))[0].name, 'My wings');
  assert.equal((await n(`select cardinality(array_positions(tags, 'party')) as c from public.library_recipes where id = 'samosa'`))[0].c, 1, 'tagged once');
  await db.exec(`update public.library_recipes set name = 'Baked Honey Chilli Wings' where id = 'bakedwings'`);
});

test('before the little bites SQL is run, the app adds its own copies to a full library', () => {
  const rows = Array.from({ length: 60 }, (_, i) => ({ id: i ? 'r' + i : 'samosa', name: 'R' + i, tags: [], sort: i }));
  const out = Content.parse({ recipes: rows }).recipes;
  assert.ok(out.some(r => r.id === 'minipancakes')); assert.deepEqual(out.find(r => r.id === 'samosa').tags, ['party']);
  assert.equal(Content.parse({ recipes: [...rows, { id: 'satay', name: 'Satay', tags: ['party'], sort: 99 }] }).recipes.some(r => r.id === 'minipancakes'), false, 'once the SQL is run, the database decides');
});
