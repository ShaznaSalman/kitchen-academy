// Supabase Edge Function: update-prices
// Reads the newest government price report and saves its retail prices per market into public.market_prices:
//   ?source=cbsl  (the default) the Central Bank of Sri Lanka's Daily Price Report, 4 markets, each weekday
//   ?source=harti HARTI's Weekly Food Commodities Bulletin, about 35 markets around the island, once a week
// A schedule calls it (see supabase/setup/schedule_price_updates.sql).
//
// To put it on Supabase, paste supabase/setup/update-prices-function.ts (this file and parse.js in one,
// made by tools/build-price-function.mjs) into a new Edge Function called update-prices.
// Only the schedule may call it: each call carries a secret that the database made for itself and keeps in
// Supabase Vault. The function only reads public reports and writes prices, and it does nothing if it
// already has the newest report.
import { getDocumentProxy } from 'npm:unpdf@1';
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { readReport, toPrices, reportUrl, readHarti, hartiPrices, hartiLatest } from './parse.js';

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
