// @ts-nocheck
// Kitchen Academy: the price job, in one file to paste into a Supabase Edge Function called update-prices.
// Made by tools/build-price-function.mjs: change the files in supabase/functions/update-prices instead.
import { getDocumentProxy } from 'npm:unpdf@1';
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

// ---------- reading the reports ----------
// Reads two government price reports and turns them into retail prices per market for the app:
//   cbsl:  the Central Bank of Sri Lanka's "Daily Price Report" (its last page), every weekday, 4 markets
//   harti: HARTI's "Weekly Food Commodities Bulletin" (its retail tables), once a week, about 35 markets
// Plain JavaScript with no imports, so the Supabase function and the tests both use it.
//
// Input: the pages' text pieces as pdf.js gives them: { str, x, y, w } in PDF points (y from the bottom).
// CBSL: columns are found from the "Yesterday Today" header row, so small layout shifts don't matter.
//   columns 0-3: wholesale (Pettah, Dambulla), 4-9: retail (Pettah, Dambulla, Narahenpita);
//   in the FISH part the middle retail market is Negombo.
// HARTI: one row per market, one "low− high" price range (or "−" for none) per column, in a fixed order
//   that each table's header names; a table whose header or column count changes is skipped, never guessed.

/* every market either report gives prices for (same list as js/data.js) */
const MARKETS = {
  pettah: { name: 'Pettah (Colombo 11)', lat: 6.9375, lng: 79.851 },
  narahenpita: { name: 'Narahenpita (Colombo 5)', lat: 6.8936, lng: 79.877 },
  dambulla: { name: 'Dambulla', lat: 7.86, lng: 80.651 },
  negombo: { name: 'Negombo', lat: 7.2083, lng: 79.8358 },
  colombo: { name: 'Colombo', lat: 6.9271, lng: 79.8612 },
  gampaha: { name: 'Gampaha', lat: 7.0917, lng: 79.9997 },
  kurunegala: { name: 'Kurunegala', lat: 7.4863, lng: 80.3647 },
  nikaweratiya: { name: 'Nikaweratiya', lat: 7.7468, lng: 80.1153 },
  anuradhapura: { name: 'Anuradhapura', lat: 8.3114, lng: 80.4037 },
  thambuththegama: { name: 'Thambuttegama', lat: 8.1556, lng: 80.2986 },
  polonnaruwa: { name: 'Polonnaruwa', lat: 7.9403, lng: 81.0188 },
  kalutara: { name: 'Kalutara', lat: 6.5854, lng: 79.9607 },
  badulla: { name: 'Badulla', lat: 6.9934, lng: 81.055 },
  keppetipola: { name: 'Keppetipola', lat: 6.8955, lng: 80.875 },
  moneragala: { name: 'Monaragala', lat: 6.8728, lng: 81.3507 },
  kegalle: { name: 'Kegalle', lat: 7.2513, lng: 80.3464 },
  ampara: { name: 'Ampara', lat: 7.2975, lng: 81.682 },
  dehiattakandiya: { name: 'Dehiattakandiya', lat: 7.6917, lng: 81.0539 },
  nuwaraeliya: { name: 'Nuwara Eliya', lat: 6.9497, lng: 80.7891 },
  kandy: { name: 'Kandy', lat: 7.2906, lng: 80.6337 },
  puttalam: { name: 'Puttalam', lat: 8.0362, lng: 79.8283 },
  hambantota: { name: 'Hambantota', lat: 6.1241, lng: 81.1185 },
  ratnapura: { name: 'Ratnapura', lat: 6.6828, lng: 80.3992 },
  matara: { name: 'Matara', lat: 5.9549, lng: 80.555 },
  galle: { name: 'Galle', lat: 6.0535, lng: 80.221 },
  tissamaharama: { name: 'Tissamaharama', lat: 6.2833, lng: 81.2833 },
  meegoda: { name: 'Meegoda (economic centre)', lat: 6.844, lng: 80.08 },
  embilipitiya: { name: 'Embilipitiya', lat: 6.3439, lng: 80.8494 },
  jaffna: { name: 'Jaffna', lat: 9.6615, lng: 80.0255 },
  vavuniya: { name: 'Vavuniya', lat: 8.7514, lng: 80.4971 },
  mannar: { name: 'Mannar', lat: 8.981, lng: 79.9044 },
  kilinochchi: { name: 'Kilinochchi', lat: 9.3803, lng: 80.377 },
  mullaitivu: { name: 'Mullaitivu', lat: 9.2671, lng: 80.8142 },
  batticaloa: { name: 'Batticaloa', lat: 7.731, lng: 81.6747 },
  trincomalee: { name: 'Trincomalee', lat: 8.5874, lng: 81.2152 },
  hanguranketha: { name: 'Hanguranketha', lat: 7.1775, lng: 80.7811 },
  veyangoda: { name: 'Veyangoda', lat: 7.155, lng: 80.096 },
  galenbindunuwewa: { name: 'Galenbindunuwewa', lat: 8.2833, lng: 80.7167 },
  bandarawela: { name: 'Bandarawela', lat: 6.8259, lng: 80.9982 },
  matale: { name: 'Matale', lat: 7.4675, lng: 80.6234 }
};

/* a report price → the price of one of the app's items (null if the units don't fit) */
function convert(unit, p, it) {
  if (unit === 'kg' && it.u === 'kg') return p;
  if (unit === 'kg' && it.u === 'each' && it.g) return p * it.g / 1000;
  if (['each', 'nut', 'egg'].includes(unit) && it.u === 'each') return p;
  if (unit === 'ltr' && it.u === 'l') return p;
  return null;
}
/* rows of { price_id, market, price, source }, averaging what lands on the same item and market */
function average(list) {
  const acc = {};
  for (const x of list) {
    const k = x.price_id + '|' + x.market;
    (acc[k] ||= { price_id: x.price_id, market: x.market, sum: 0, n: 0, source: [] });
    acc[k].sum += x.price; acc[k].n++; if (!acc[k].source.includes(x.source)) acc[k].source.push(x.source);
  }
  return Object.values(acc).map(a => ({ price_id: a.price_id, market: a.market, price: Math.round(a.sum / a.n * 100) / 100, source: a.source.join(', ') }));
}

// report rows → the app's price items (several rows can feed one item: they are averaged)
const ITEM_MAP = [
  [/^beans$/i, 'greenbeans'], [/^carrot/i, 'carrot'], [/^cabbage/i, 'cabbage'], [/^tomato/i, 'tomato'], [/^brinjal/i, 'brinjal'],
  [/^pumpkin/i, 'pumpkin'], [/^green chill?i/i, 'greenchilli'], [/^lime/i, 'lime'], [/^red onion/i, 'redonion'], [/^big onion/i, 'onion'],
  [/^potato/i, 'potato'], [/^dried chill?i/i, 'driedchilli'], [/^coconut \(/i, 'coconut'], [/^coconut oil/i, 'coconutoil'],
  [/^red dhal/i, 'dhal'], [/^sugar/i, 'sugar'], [/^egg/i, 'egg'], [/^banana/i, 'banana'], [/^pineapple/i, 'pineapple'],
  [/^apple/i, 'apple'], [/^samba$/i, 'rice'], [/^nadu$/i, 'rice'], [/^thalapath/i, 'fish']
];

const SECTIONS = ['VEGETABLES', 'OTHER', 'FRUITS', 'RICE', 'FISH'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const DEFAULT_COLS = [156, 203, 241, 286, 324, 371, 409, 455, 491, 539];
const TOKEN = /n\.a\.|\d[\d ,]*\.\d{2}|Rs\.\/\S+|\S+/g;

/* group the pieces into lines, and each line into one string with an x for every character */
function lines(items) {
  const rows = [];
  for (const it of items) {
    if (!it || typeof it.str !== 'string' || !it.str.trim()) continue;
    let row = rows.find(r => Math.abs(r.y - it.y) <= 3);
    if (!row) rows.push(row = { y: it.y, parts: [] });
    row.parts.push(it);
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map(r => {
    r.parts.sort((a, b) => a.x - b.x);
    let text = '', xs = [];
    for (const p of r.parts) {
      if (text) { text += ' '; xs.push(p.x) }
      const cw = (p.w || p.str.length * 4) / p.str.length;
      for (let k = 0; k < p.str.length; k++) { text += p.str[k]; xs.push(p.x + k * cw) }
    }
    const tokens = [...text.matchAll(TOKEN)].map(m => ({ s: m[0], x: xs[m.index] }));
    return { text, tokens, xs };
  });
}

const num = s => s === 'n.a.' ? null : Number(s.replace(/[ ,]/g, ''));
const isNum = s => s === 'n.a.' || /^\d[\d ,]*\.\d{2}$/.test(s);

function readReport(items) {
  const L = lines(items);
  let date = null, cols = DEFAULT_COLS, section = '';
  const rows = [];
  for (const { text, tokens } of L) {
    const m = text.match(/(\d{1,2})\s+([A-Za-z]+)\s+(20\d\d)/);
    if (!date && m && MONTHS.includes(m[2].toLowerCase()) && /prices/i.test(text))
      date = `${m[3]}-${String(MONTHS.indexOf(m[2].toLowerCase()) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    const heads = tokens.filter(t => /^(Yesterday|Today)$/.test(t.s));
    if (heads.length === 10) { cols = heads.map(t => t.x); continue }
    const squashed = text.replace(/\s+/g, '').toUpperCase();
    if (SECTIONS.includes(squashed)) { section = squashed; continue }
    const ui = tokens.findIndex(t => /^Rs\.\//.test(t.s));
    if (ui < 1) continue;
    const name = tokens.slice(0, ui).map(t => t.s).join(' ').trim(), unit = tokens[ui].s.replace(/^Rs\.\//, '').toLowerCase();
    const vals = Array(10).fill(undefined);
    for (const t of tokens.slice(ui + 1)) {
      if (!isNum(t.s)) continue;
      let best = 0;
      cols.forEach((c, i) => { if (Math.abs(t.x - c) < Math.abs(t.x - cols[best])) best = i });
      vals[best] = num(t.s);
    }
    const pick = (y, t) => vals[t] ?? vals[y] ?? null;  // today's price, or yesterday's if today wasn't reported
    const retail = { pettah: pick(4, 5), [section === 'FISH' ? 'negombo' : 'dambulla']: pick(6, 7), narahenpita: pick(8, 9) };
    for (const k in retail) if (retail[k] == null || !(retail[k] > 0)) delete retail[k];
    rows.push({ section, name, unit, retail });
  }
  return { date, rows };
}

/* report → [{ price_id, market, price, source }] in the units of the app's own price items.
   items: [{ id, u, g }] (u: kg, l, each, tin, pack; g: grams in one piece) */
function toPrices(report, items) {
  const byId = Object.fromEntries(items.map(i => [i.id, i])), out = [];
  for (const row of report.rows) {
    const hit = ITEM_MAP.find(([re]) => re.test(row.name)), it = hit && byId[hit[1]];
    if (!it) continue;
    for (const [market, p] of Object.entries(row.retail)) {
      const price = convert(row.unit, p, it);
      if (price != null) out.push({ price_id: it.id, market, price, source: row.name });
    }
  }
  return average(out);
}

/* the report's address for a day (YYYY-MM-DD) */
const reportUrl = day => `https://www.cbsl.gov.lk/sites/default/files/cbslweb_documents/statistics/pricerpt/price_report_${day.replace(/-/g, '')}_e.pdf`;

/* ======================================================================
   HARTI weekly bulletin
   ====================================================================== */
// the retail tables: a header that identifies the table, the number of columns, and what each column is
//   [label, price item id or null, report unit]
const HARTI_TABLES = [
  { name: 'rice', head: /Samba\s*1\s+Samba\s*2/i, cols: [['Samba 1', 'rice'], ['Samba 2', 'rice'], ['Keeri Samba'], ['Nadu 1', 'rice'], ['Nadu 2', 'rice'], ['Raw Red'], ['Raw White']] },
  { name: 'dry crops', head: /Green\s+Gram\s+Cowpea\s+Red\s+Dhal/i, cols: [['Dried Chillies', 'driedchilli'], ['Red Onion (Imp)', 'redonion'], ['Red Onion (Local)', 'redonion'],
    ['Big Onion', 'onion'], ['Potato (Imp)', 'potato'], ['Potato (Welimada)', 'potato'], ['Potato (Nuwara Eliya)', 'potato'], ['Green Gram'], ['Cowpea'], ['Red Dhal', 'dhal']] },
  { name: 'up-country vegetables', head: /Green\s+Beans\s+Carrot/i, cols: [['Butter Beans'], ['Green Beans', 'greenbeans'], ['Carrot', 'carrot'], ['Leeks', 'springonion'], ['Beetroot', 'beetroot'],
    ['Knol Khol'], ['Raddish'], ['Cabbage', 'cabbage'], ['Tomato', 'tomato']] },
  { name: 'low-country vegetables', head: /Ladies\s+Fingers\s+Brinjal/i, cols: [['Ladies Fingers', 'okra'], ['Brinjal', 'brinjal'], ['Capsicum', 'capsicum'], ['Pumpkin', 'pumpkin'],
    ['Cucumber', 'cucumber'], ['Bitter Gourd'], ['Snake Gourd'], ['Drumstick'], ['Luffa'], ['Long Beans']] },
  { name: 'more vegetables', head: /Ash\s+Plantain\s+Green\s+Chillies/i, cols: [['Ash Plantain'], ['Green Chillies', 'greenchilli'], ['Lime', 'lime'], ['Sweet Potato', 'sweetpotato'], ['Manioc'],
    ['Mukunuwenna'], ['Kankun'], ['Gotukola'], ['Coconut (large)', 'coconut', 'nut'], ['Coconut (small)', 'coconut', 'nut']] },
  { name: 'fruits', head: /Ambul.*Kolikuttu/i, cols: [['Banana (Ambul)', 'banana'], ['Banana (Kolikuttu)'], ['Banana (Seeni)', 'banana'], ['Banana (Anamalu)'], ['Banana (Ambun)'],
    ['Pineapple', 'pineapple'], ['Mango'], ['Mango'], ['Mango'], ['Mango']] },
  { name: 'more fruits', head: /Papaw\s+Passion/i, cols: [['Mango (Vilad)'], ['Mango (Kohu)'], ['Papaw'], ['Passion'], ['Wood Apple'], ['Orange'], ['Avocado', 'avocado'], ['Slime Apple'], ['Grapes'], ['King Coconut']] },
  { name: 'fish and eggs', head: /Salaya\s+Hurulla/i, cols: [['Salaya'], ['Hurulla'], ['Balaya'], ['Kelawalla'], ['Thora'], ['Paraw'], ['Mora'], ['Thalapath', 'fish'], ['Eggs (brown)', 'egg', 'egg'], ['Eggs (white)', 'egg', 'egg']] },
  { name: 'meat', head: /Beef\s+Broiler/i, cols: [['Beef', 'beef'], ['Chicken (broiler)', 'chicken'], ['Chicken (curry)', 'chicken'], ['Mutton', 'mutton'], ['Pork', 'pork']] }
];
/* the bulletin's market names → market ids (spellings vary between tables and weeks) */
const H_ALIAS = { kaluthara: 'kalutara', rathnapura: 'ratnapura', hambanthota: 'hambantota', killinochchi: 'kilinochchi', mullaittivu: 'mullaitivu', mullativu: 'mullaitivu',
  meegodadec: 'meegoda', thambuttegama: 'thambuththegama', monaragala: 'moneragala' };
const marketOf = name => { const k = name.toLowerCase().replace(/[^a-z]/g, ''); const id = H_ALIAS[k] || k; return MARKETS[id] ? id : null };
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const CELL = /(\d[\d,]*\.\d{2})|([\u2212\u2013-])/g;
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const median = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : null };

/* a row's prices and dashes, each with its x position on the page */
function tokensOf(text, xs, from) {
  return [...text.slice(from).matchAll(CELL)].map(m => ({ v: m[1] ? Number(m[1].replace(/,/g, '')) : '-', x: xs[from + m.index] ?? 0 }));
}
/* read in order: each cell is "low− high", one price, or "−" (none) */
function cellsOf(t) {
  const out = [];
  for (let i = 0; i < t.length;) {
    if (t[i].v === '-') { out.push({ v: null, xs: [] }); i++; continue }
    if (t[i + 1]?.v === '-' && typeof t[i + 2]?.v === 'number') { out.push({ v: (t[i].v + t[i + 2].v) / 2, xs: [t[i].x, t[i + 2].x] }); i += 3 }
    else { out.push({ v: t[i].v, xs: [t[i].x] }); i++ }
  }
  return out;
}
/* one table: find where each column sits from the rows that read cleanly, then put every price in its
   nearest column (some rows leave out the "−" between low and high, or between empty cells) */
function readTable(spec, rows, out, skipped) {
  const n = spec.cols.length, good = rows.filter(r => r.cells.length === n && r.cells.some(c => c.v != null));
  if (good.length < 3) { if (rows.some(r => r.tokens.some(t => t.v !== '-'))) skipped.push(`${spec.name}: the columns could not be found`); return }
  const centers = spec.cols.map((_, c) => median(good.map(r => r.cells[c]).filter(x => x.v != null).map(x => mean(x.xs))));
  const known = centers.map((x, c) => [x, c]).filter(([x]) => x != null);
  const gap = Math.min(...known.slice(1).map(([x], i) => x - known[i][0]));
  for (const r of rows) {
    const nums = r.tokens.filter(t => t.v !== '-');
    if (!nums.length) continue;                                  // a market with nothing this week
    const by = spec.cols.map(() => []);
    let lost = false;
    for (const t of nums) {
      const [x, c] = known.reduce((b, k) => Math.abs(k[0] - t.x) < Math.abs(b[0] - t.x) ? k : b);
      if (Math.abs(x - t.x) > gap * 0.75) { lost = true; break }
      by[c].push(t.v);
    }
    if (lost || by.some(v => v.length > 2)) { skipped.push(`${spec.name}: ${r.name} doesn't line up with the columns`); continue }
    out.push({ table: spec.name, market: r.market, values: by.map(v => v.length ? (Math.min(...v) + Math.max(...v)) / 2 : null) });
  }
}

/* pages: [{ items }] in page order → { date, week, rows: [{ table, market, values: [price or null] }], skipped } */
function readHarti(pages) {
  let date = null, week = null, retail = false, spec = null, block = [];
  const rows = [], skipped = [], flush = () => { if (spec && block.length) readTable(spec, block, rows, skipped); block = [] };
  for (const page of pages || []) {
    for (const { text, xs } of lines(page?.items || [])) {
      const title = text.match(/^Table\s*\d+\s*(\(Contd\.?\))?\s*:?\s*(.*)$/i);
      if (title) { flush(); if (!title[1]) retail = /Retail/i.test(title[2]) && !/Colombo\s*&/i.test(title[2]); spec = null; continue }
      const wk = text.match(/Week\s*(\d+)\s*:\s*\d{1,2}(?:\s*[A-Za-z]{3,})?\s*[-\u2013\u2212]\s*(\d{1,2})\s+([A-Za-z]{3,})\s+(20\d\d)/);
      if (wk && MON[wk[3].slice(0, 3).toLowerCase()]) {
        const d = `${wk[4]}-${String(MON[wk[3].slice(0, 3).toLowerCase()]).padStart(2, '0')}-${wk[2].padStart(2, '0')}`;
        if (!date || d > date) { date = d; week = Number(wk[1]) }
        continue;
      }
      if (!retail) continue;
      const h = HARTI_TABLES.find(t => t.head.test(text));
      if (h) { flush(); spec = h; continue }
      if (!spec) continue;
      const lead = text.match(/^\s*(?:\d+\s+)?/)[0].length;          // spaces, or a page number printed beside the row
      const m = text.slice(lead).match(/^([A-Za-z][A-Za-z .()&-]*?)\s*(?=[\d\u2212\u2013-]|$)/);
      const market = m && marketOf(m[1]);
      if (!market) continue;
      const tokens = tokensOf(text, xs, lead + m[0].length);
      block.push({ name: m[1], market, tokens, cells: cellsOf(tokens) });
    }
    flush();
  }
  flush();
  return { date, week, rows, skipped };
}

/* bulletin → [{ price_id, market, price, source }] in the units of the app's price items */
function hartiPrices(report, items) {
  const byId = Object.fromEntries(items.map(i => [i.id, i])), out = [];
  for (const row of report.rows) {
    const spec = HARTI_TABLES.find(t => t.name === row.table);
    spec.cols.forEach(([label, id, unit = 'kg'], i) => {
      const it = id && byId[id], p = row.values[i];
      if (!it || !(p > 0)) return;
      const price = convert(unit, p, it);
      if (price != null) out.push({ price_id: id, market: row.market, price, source: label });
    });
  }
  return average(out);
}

/* the newest English bulletin's address, from HARTI's weekly price page */
function hartiLatest(html, base = 'https://www.harti.gov.lk/') {
  const m = String(html || '').match(/href="([^"]*\/weekly\/eng\/[^"]*\.pdf)"/i);
  return m ? new URL(encodeURI(m[1].replace(/^\//, '')), base).href : null;
}

// ---------- the job ----------

const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; KitchenAcademyPrices/1.0)' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body, null, 2), { status, headers: { 'Content-Type': 'application/json' } });
type Price = { price_id: string; market: string; price: number; source: string };

/* the last 10 days, newest first, by the date in Sri Lanka */
function recentDays(): string[] {
  const now = new Date(Date.now() + 5.5 * 3600e3), out: string[] = [];
  for (let i = 0; i < 10; i++) out.push(new Date(now.getTime() - i * 864e5).toISOString().slice(0, 10));
  return out;
}

async function fetchPdf(url: string): Promise<Uint8Array | null> {
  const r = await fetch(url, { headers: { ...UA, Accept: 'application/pdf' } });
  if (!r.ok || !(r.headers.get('content-type') || '').includes('pdf')) return null;
  return new Uint8Array(await r.arrayBuffer());
}
/* a page's text pieces, as the report readers expect them */
async function pageItems(pdf: any, n: number) {
  const text = await (await pdf.getPage(n)).getTextContent();
  return (text.items as any[]).filter(i => 'str' in i).map(i => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width }));
}
async function priceItems(db: SupabaseClient) {
  const { data, error } = await db.from('ingredient_prices').select('id, unit, piece_grams');
  if (error) throw error;
  return (data ?? []).map(r => ({ id: r.id, u: r.unit, g: r.piece_grams }));
}
async function newest(db: SupabaseClient, source: string): Promise<string> {
  const { data } = await db.from('market_prices').select('reported_on').eq('source', source).order('reported_on', { ascending: false }).limit(1);
  return data?.[0]?.reported_on ?? '';
}
/* save, then drop prices a market hasn't reported for a while (the app then uses another market's or the list's) */
async function save(db: SupabaseClient, source: string, date: string, prices: Price[], keepDays: number) {
  const now = new Date().toISOString();
  const rows = prices.map(p => ({ price_id: p.price_id, market: p.market, source, price: p.price, report_item: p.source.slice(0, 120), reported_on: date, updated_at: now }));
  const { error } = await db.from('market_prices').upsert(rows, { onConflict: 'price_id,market,source' });
  if (error) throw error;
  const cutoff = new Date(new Date(date + 'T00:00:00Z').getTime() - keepDays * 864e5).toISOString().slice(0, 10);
  await db.from('market_prices').delete().eq('source', source).lt('reported_on', cutoff);
  return rows.length;
}

async function updateCbsl(db: SupabaseClient) {
  const have = await newest(db, 'cbsl');
  for (const day of recentDays()) {
    if (day <= have) return json({ ok: true, source: 'cbsl', message: `already have the newest report (${have})` });
    const bytes = await fetchPdf(reportUrl(day));
    if (!bytes) continue;
    const pdf = await getDocumentProxy(bytes), report = readReport(await pageItems(pdf, pdf.numPages));
    const prices = toPrices(report, await priceItems(db));
    if (!report.date || prices.length < 5) return json({ error: `could not read the Central Bank report for ${day}`, rows: report.rows.length }, 500);
    const saved = await save(db, 'cbsl', report.date, prices, 14);
    return json({ ok: true, source: 'cbsl', report: report.date, url: reportUrl(day), saved });
  }
  return json({ ok: true, source: 'cbsl', message: 'no report found in the last 10 days' });
}

async function updateHarti(db: SupabaseClient) {
  const page = await fetch('https://www.harti.gov.lk/weekly-price.php', { headers: UA });
  if (!page.ok) return json({ error: `HARTI's weekly price page answered ${page.status}` }, 502);
  const url = hartiLatest(await page.text());
  if (!url) return json({ error: 'no English bulletin found on HARTI\'s weekly price page' }, 500);
  const bytes = await fetchPdf(url);
  if (!bytes) return json({ error: `could not download ${url}` }, 502);
  // the retail tables are on pages 9-27; reading only those keeps the work small
  const pdf = await getDocumentProxy(bytes), pages = [];
  for (let n = 9; n <= Math.min(pdf.numPages, 27); n++) pages.push({ n, items: await pageItems(pdf, n) });
  const report = readHarti(pages);
  if (!report.date) return json({ error: `could not find the week in ${url}` }, 500);
  const have = await newest(db, 'harti');
  if (report.date <= have) return json({ ok: true, source: 'harti', message: `already have the newest bulletin (week to ${have})` });
  const prices = hartiPrices(report, await priceItems(db));
  if (prices.length < 50) return json({ error: `could not read the HARTI bulletin (${prices.length} prices)`, skipped: report.skipped.slice(0, 20) }, 500);
  const saved = await save(db, 'harti', report.date, prices, 42);
  return json({ ok: true, source: 'harti', week: report.week, report: report.date, url, saved, skipped: report.skipped });
}

Deno.serve(async req => {
  const given = req.headers.get('x-cron-secret');
  if (!given) return json({ error: 'not allowed' }, 401);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: allowed } = await db.rpc('price_job_ok', { p_secret: given });
  if (allowed !== true) return json({ error: 'not allowed' }, 401);
  const source = new URL(req.url).searchParams.get('source') || 'cbsl';
  try {
    if (source === 'harti') return await updateHarti(db);
    if (source === 'cbsl') return await updateCbsl(db);
    return json({ error: 'source must be cbsl or harti' }, 400);
  } catch (e) {
    return json({ error: (e as Error).message || String(e) }, 500);
  }
});
