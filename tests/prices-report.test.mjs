// The Central Bank report reader (supabase/functions/update-prices/parse.js), run on text taken from
// real reports: two different PDF text splits of each report must read the same, with known prices.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readReport, toPrices, MARKETS, ITEM_MAP, reportUrl, readHarti, hartiPrices, hartiLatest, HARTI_TABLES } from '../supabase/functions/update-prices/parse.js';

const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');
const fx = (day, kind) => readReport(JSON.parse(read(`tests/fixtures/cbsl_${day}_${kind}.json`)).items);
const data = new Function(read('js/data.js') + ';return{PRICES,MARKETS,TOWNS}')();
const row = (r, name) => r.rows.find(x => x.name === name)?.retail;

test('both text splits of a report read the same', () => {
  for (const day of ['20261211', '20261215', '20261216']) {
    const a = fx(day, 'fine'), b = fx(day, 'coarse');
    assert.deepEqual(a, b, day);
    assert.equal(a.date, `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}`);
    assert.ok(a.rows.length >= 40, `${day}: only ${a.rows.length} rows`);
  }
});

test('known prices land in the right market', () => {
  const r = fx('20261215', 'fine');
  assert.deepEqual(row(r, 'Beans'), { pettah: 700, dambulla: 705, narahenpita: 1000 });
  assert.deepEqual(row(r, 'Egg (White)'), { pettah: 42, narahenpita: 45 });
  assert.deepEqual(row(r, 'Samba'), { pettah: 240, dambulla: 245, narahenpita: 240 });
  assert.deepEqual(row(r, 'Kelawalla'), { negombo: 1880, narahenpita: 2700 }, 'fish: the middle market is Negombo');
  assert.deepEqual(row(r, 'Coconut oil'), { pettah: 878, narahenpita: 852 });
  assert.deepEqual(row(fx('20261216', 'fine'), 'Beans'), { pettah: 600, dambulla: 630, narahenpita: 900 });
});

test('report prices become the app’s units', () => {
  const r = fx('20261216', 'fine'), p = toPrices(r, data.PRICES), at = (id, m) => p.find(x => x.price_id === id && x.market === m)?.price;
  const banana = data.PRICES.find(x => x.id === 'banana'), sour = row(r, 'Banana (Sour)');
  assert.equal(at('banana', 'pettah'), Math.round(sour.pettah * banana.g / 1000 * 100) / 100, 'per kg → each');
  assert.equal(at('egg', 'pettah'), 42);
  assert.equal(at('coconutoil', 'pettah'), 878, 'per litre');
  assert.equal(at('greenbeans', 'dambulla'), 630);
  assert.equal(at('rice', 'pettah'), (row(r, 'Samba').pettah + row(r, 'Nadu').pettah) / 2, 'rice averages samba and nadu');
  const ids = new Set(data.PRICES.map(x => x.id));
  for (const x of p) { assert.ok(ids.has(x.price_id), x.price_id); assert.ok(MARKETS[x.market], x.market); assert.ok(x.price > 0) }
  for (const [, id] of ITEM_MAP) assert.ok(ids.has(id), `${id} is not in the price list`);
  assert.ok(p.length >= 40);
});

test('the app and the job know the same markets, and odd input is harmless', () => {
  assert.deepEqual(data.MARKETS, MARKETS);
  assert.deepEqual(readReport([]), { date: null, rows: [] });
  assert.deepEqual(readReport([null, { str: 5 }, { str: '  ' }]).rows, []);
  assert.equal(reportUrl('2026-12-16'), 'https://www.cbsl.gov.lk/sites/default/files/cbslweb_documents/statistics/pricerpt/price_report_20261216_e.pdf');
});

// ---------------------------------------------------------------- HARTI weekly bulletin
const hx = (w, kind) => readHarti(JSON.parse(read(`tests/fixtures/harti_w${w}_${kind}.json`)).pages);
const hrow = (r, table, market) => r.rows.find(x => x.table === table && x.market === market)?.values;

test('HARTI: both text splits of a bulletin read the same, every table is found and no row is left out', () => {
  for (const [w, date] of [['45', '2026-11-12'], ['47', '2026-11-26']]) {
    const a = hx(w, 'fine'), b = hx(w, 'coarse');
    assert.deepEqual(a, b, 'week ' + w);
    assert.equal(a.date, date); assert.equal(a.week, Number(w));
    assert.deepEqual(a.skipped, []);
    for (const t of HARTI_TABLES) assert.ok(a.rows.filter(r => r.table === t.name).length >= 30, `${t.name}: too few markets`);
  }
});

test('HARTI: known prices land in the right market and column', () => {
  const r = hx('47', 'fine');
  assert.deepEqual(hrow(r, 'meat', 'kandy'), [2750, 1110, 1215, 4200, 2850]);
  assert.deepEqual(hrow(r, 'rice', 'kandy'), [245, 232.5, 290, 227.5, 195, 210, 210]);
  assert.deepEqual(hrow(r, 'fish and eggs', 'kandy').slice(7), [2650, 47.5, 45.5]);
  assert.deepEqual(hrow(r, 'meat', 'veyangoda'), [3000, 1290, 1325, 4450, 2450], 'rows that start with spaces');
  assert.deepEqual(hrow(r, 'meat', 'tissamaharama'), [null, 1275, null, null, null], 'empty cells stay empty');
  // Trincomalee leaves out the "−" in most of its ranges: the columns come from where the prices sit
  assert.deepEqual(hrow(r, 'more vegetables', 'trincomalee'), [380, 575, 1550, 285, 210, 430, 470, 290, 185, 132.5]);
  assert.equal(r.rows.find(x => x.market === 'hanguranketha' && x.table === 'low-country vegetables'), undefined, 'a market with nothing that week is left out');
});

test('HARTI: bulletin prices become the app’s units', () => {
  const r = hx('47', 'fine'), p = hartiPrices(r, data.PRICES), at = (id, m) => p.find(x => x.price_id === id && x.market === m)?.price;
  const banana = data.PRICES.find(x => x.id === 'banana'), b = hrow(r, 'fruits', 'kandy');
  assert.equal(at('banana', 'kandy'), Math.round((b[0] + b[2]) / 2 * banana.g / 1000 * 100) / 100, 'ambul and seeni, per kg → each');
  assert.equal(at('egg', 'kandy'), 46.5, 'brown and white eggs, each');
  assert.equal(at('chicken', 'kandy'), (1110 + 1215) / 2);
  assert.equal(at('coconut', 'kandy'), 143.75, 'large and small nuts');
  assert.equal(at('rice', 'kandy'), (245 + 232.5 + 227.5 + 195) / 4, 'samba and nadu');
  const ids = new Set(data.PRICES.map(x => x.id));
  for (const x of p) { assert.ok(ids.has(x.price_id), x.price_id); assert.ok(MARKETS[x.market], x.market); assert.ok(x.price > 0) }
  for (const t of HARTI_TABLES) for (const [, id] of t.cols) if (id) assert.ok(ids.has(id), `${id} is not in the price list`);
  assert.ok(new Set(p.map(x => x.market)).size >= 30); assert.ok(p.length >= 800);
});

test('HARTI: the newest bulletin is found on the weekly page, and odd input is harmless', () => {
  const html = '<a href="assets/pdf/food_price/weekly/eng/2026/Final English Bulletin - week 47.pdf">x</a><a href="assets/pdf/food_price/weekly/sin/2026/x.pdf">';
  assert.equal(hartiLatest(html), 'https://www.harti.gov.lk/assets/pdf/food_price/weekly/eng/2026/Final%20English%20Bulletin%20-%20week%2047.pdf');
  assert.equal(hartiLatest('<p>nothing</p>'), null);
  assert.deepEqual(readHarti([]), { date: null, week: null, rows: [], skipped: [] });
  assert.deepEqual(readHarti([{ items: [null, { str: 5 }] }, null]).rows, []);
});

test('every market and town has a sensible place in Sri Lanka', () => {
  for (const [k, v] of Object.entries({ ...data.MARKETS, ...data.TOWNS })) {
    assert.ok(v.lat > 5.8 && v.lat < 9.9 && v.lng > 79.5 && v.lng < 81.95, k);
    assert.ok(/^[a-z]+$/.test(k) && v.name, k);
  }
  for (const k of Object.keys(data.TOWNS)) assert.ok(!data.MARKETS[k], k + ' is both a market and a town');
});
