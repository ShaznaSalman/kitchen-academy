// The one-file price job that is pasted into Supabase: run it with pretend downloads, a pretend PDF
// reader (text from real reports) and a pretend database. Then its SQL, in an in-memory Postgres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { PGlite } from '@electric-sql/pglite';

const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n');
const PRICES = new Function(read('js/data.js') + ';return PRICES')(), fixture = f => JSON.parse(read('tests/fixtures/' + f));
const file = read('supabase/setup/update-prices-function.ts');

function job({ have = {}, reports = {}, harti = null, ok = true }) {
  const saved = [], removed = [], asked = [];
  const item = i => ({ str: i.str, transform: [1, 0, 0, 1, i.x, i.y], width: i.w });
  const getDocumentProxy = async bytes => { const what = new TextDecoder().decode(bytes);
    const pages = what === 'harti' ? Object.fromEntries(harti.pages.map(p => [p.n, p.items])) : { 1: fixture(reports[what]).items };
    return { numPages: what === 'harti' ? 60 : 1, getPage: async n => ({ getTextContent: async () => ({ items: (pages[n] || []).map(item) }) }) } };
  const createClient = () => ({ rpc: async (n, a) => ({ data: n === 'price_job_ok' && ok && a.p_secret === 'right' }), from: t => {
    let src; const q = { select: () => q, eq: (c, v) => { if (c === 'source') src = v; return q }, order: () => q, lt: async () => ({}), delete: () => { removed.push(1); return q }, limit: async () => ({ data: have[src] ? [{ reported_on: have[src] }] : [] }),
      upsert: async rows => { saved.push(...rows); return {} }, then: f => f({ data: PRICES.map(p => ({ id: p.id, unit: p.u, piece_grams: p.g ?? null })) }) }; return q } });
  const pdf = w => new Response(new TextEncoder().encode(w), { headers: { 'content-type': 'application/pdf' } });
  const fetch = async url => { asked.push(url); if (url.includes('weekly-price.php')) return new Response('<a href="assets/pdf/food_price/weekly/eng/2026/Final English Bulletin - week 47.pdf">Week 47</a>');
    if (url.includes('harti.gov.lk')) return pdf('harti'); const d = /price_report_(\d{8})/.exec(url)?.[1]; return reports[d] ? pdf(d) : new Response('no', { status: 404 }) };
  let handler; const Deno = { env: { get: () => 'x' }, serve: f => { handler = f } };
  const FakeDate = class extends Date { constructor(...a) { if (a.length) super(...a); else super('2026-12-16T15:00:00Z') } static now() { return Date.parse('2026-12-16T15:00:00Z') } };
  const code = stripTypeScriptTypes(file).replace(/^import .*$/gm, '');
  new Function('getDocumentProxy', 'createClient', 'fetch', 'Deno', 'Date', code)(getDocumentProxy, createClient, fetch, Deno, FakeDate);
  return { saved, removed, asked, call: async (source, secret = 'right') => { const r = await handler(new Request('https://x/update-prices?source=' + source, { method: 'POST', headers: secret ? { 'x-cron-secret': secret } : {} })); return { status: r.status, ...await r.json() } } };
}

test('the file to paste is up to date with the two files it is made from', () => {
  const squash = s => s.replace(/\s+/g, '');
  assert.ok(squash(file).includes(squash(read('supabase/functions/update-prices/parse.js').replace(/^export /gm, ''))), 'run node tools/build-price-function.mjs');
  assert.ok(squash(file).includes(squash(read('supabase/functions/update-prices/index.ts').split("from './parse.js';")[1])), 'run node tools/build-price-function.mjs');
  assert.doesNotMatch(file, /sb_secret|PRICES_CRON_SECRET/);
});
test('only the schedule can run it', async () => {
  const j = job({ reports: { 20261216: 'cbsl_20261216_fine.json' } });
  assert.equal((await j.call('cbsl', '')).status, 401); assert.equal((await j.call('cbsl', 'wrong')).status, 401); assert.equal(j.asked.length + j.saved.length, 0);
});
test('a new Central Bank report is read and saved; one it already has is left alone', async () => {
  const j = job({ have: { cbsl: '2026-12-15' }, reports: { 20261216: 'cbsl_20261216_fine.json' } }), r = await j.call('cbsl');
  assert.equal(r.status, 200, JSON.stringify(r)); assert.equal(r.report, '2026-12-16'); assert.ok(r.saved > 50); assert.equal(j.saved.find(x => x.price_id === 'egg' && x.market === 'pettah').price, 42);
  const again = job({ have: { cbsl: '2026-12-16' }, reports: { 20261216: 'cbsl_20261216_fine.json' } }); assert.match((await again.call('cbsl')).message, /already have/); assert.equal(again.saved.length, 0);
});
test('a holiday without a report falls back to the newest one before it', async () => {
  const j = job({ have: { cbsl: '2026-12-11' }, reports: { 20261215: 'cbsl_20261215_fine.json' } }); assert.equal((await j.call('cbsl')).report, '2026-12-15');
});
test('the HARTI bulletin is read and saved', async () => {
  const j = job({ harti: fixture('harti_w47_fine.json') }), r = await j.call('harti'); assert.equal(r.status, 200, JSON.stringify(r)); assert.ok(r.saved > 400, String(r.saved)); assert.ok(j.saved.some(x => x.market === 'kandy'));
});

test('the timetable SQL: makes its own secret once, can be run again, and nobody else can use it', async () => {
  const db = new PGlite(); await db.exec(read('tests/supabase-stub.sql'));
  await db.exec(`create schema vault; create table vault.secrets (id uuid default gen_random_uuid(), name text unique, secret text); create view vault.decrypted_secrets as select name, secret as decrypted_secret from vault.secrets;
    create function vault.create_secret(s text, n text, d text) returns uuid language sql as $$ insert into vault.secrets (name, secret) values (n, s) returning id $$;
    create schema cron; create table cron.job (jobname text primary key, schedule text, command text);
    create function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job values (n, s, c) on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command returning 1::bigint $$;
    create schema net; create table net.calls (url text, headers jsonb); create function net.http_post(url text, headers jsonb, body jsonb, timeout_milliseconds int) returns bigint language sql as $$ insert into net.calls values (url, headers) returning 1::bigint $$;`);
  const sql = read('supabase/setup/schedule_price_updates.sql').replace(/^create extension.*$/gm, ''); await db.exec(sql); const one = async s => (await db.query(s)).rows;
  const [{ secret }] = await one('select secret from vault.secrets'); assert.ok(secret.length > 60); await db.exec(sql);
  assert.equal((await one('select secret from vault.secrets'))[0].secret, secret, 'the secret stays the same'); assert.equal((await one('select * from cron.job')).length, 2);
  for (const { command } of await one('select command from cron.job')) await db.exec(command);
  const calls = await one('select * from net.calls'); assert.equal(calls.length, 4); assert.ok(calls.every(c => c.headers['x-cron-secret'] === secret && /source=(cbsl|harti)$/.test(c.url)));
  assert.deepEqual((await one(`select public.price_job_ok('${secret}') a, public.price_job_ok('nope') b, public.price_job_ok(null) c`))[0], { a: true, b: false, c: false });
  for (const role of ['anon', 'authenticated']) for (const f of [`price_job_ok('x')`, `price_job_run('cbsl')`]) { await db.exec('set role ' + role); try { await assert.rejects(db.query('select public.' + f), /permission denied/) } finally { await db.exec('reset role') } }
});
