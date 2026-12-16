// Cook on a budget: ingredients are matched to the right price and amounts are converted sensibly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');
const S = { prices: {} };
const LS = new Map(), store = { getItem: k => LS.has(k) ? LS.get(k) : null, setItem: (k, v) => LS.set(k, String(v)) };
const B = new Function('S', 'esc', 'fmtQ', 'localStorage', read('js/data.js') + ';' + read('js/budget.js') + ';return{priceItem,unitsOf,costOf,priceSrc,originNow,nearestPlace,priceNote,marketPrice,PRICES,RECIPES,MARKET_PRICES,MARKETS}')(S, s => s, n => String(n), store);

test('the best-fitting price item wins', () => {
  const id = n => B.priceItem(n)?.id;
  assert.equal(id('coconut milk'), 'coconutmilk');
  assert.equal(id('milk'), 'milk');
  assert.equal(id('peanut butter'), 'peanutbutter');
  assert.equal(id('sweet potatoes, in chunks'), 'sweetpotato');
  assert.equal(id('black pepper'), 'spices');
  assert.equal(id('salt and pepper'), 'salt');
  assert.equal(id('red pepper, sliced'), 'capsicum');
  assert.equal(id('rice flour'), 'riceflour');
  assert.equal(id('boiling water'), 'water');
  assert.equal(id('rice'), 'rice');
  assert.equal(id('cornflour'), 'cornflour');
  assert.equal(id('pumpkin seeds'), 'nuts');
  assert.equal(id('unobtainium'), undefined);
});

test('amounts become the price unit', () => {
  const it = id => B.PRICES.find(p => p.id === id);
  assert.equal(B.unitsOf(it('flour'), 500, 'g'), 0.5);
  assert.equal(B.unitsOf(it('onion'), 2, ''), 0.24);
  assert.equal(B.unitsOf(it('egg'), 3, ''), 3);
  assert.equal(B.unitsOf(it('tintomato'), 2, 'tins'), 2);
  assert.equal(B.unitsOf(it('milk'), 250, 'ml'), 0.25);
  assert.equal(B.unitsOf(it('garlic'), 4, 'cloves'), 0.02);
  assert.equal(B.unitsOf(it('oil'), 1, ''), null);
});

test('every built-in recipe can be costed, most ingredients have a price, and your own prices win', () => {
  let lines = 0, priced = 0;
  for (const r of B.RECIPES) { const c = B.costOf(r); assert.ok(c.total > 0, r.id); lines += c.lines.length; priced += c.lines.filter(l => l.cost != null).length }
  assert.ok(priced / lines > 0.9, `only ${priced} of ${lines} ingredient lines priced`);
  const r = B.RECIPES.find(r => r.id === 'beanstoast'), before = B.costOf(r).total;
  S.prices.tinbeans = 0; assert.ok(B.costOf(r).total < before); delete S.prices.tinbeans;
  assert.ok(Math.abs(B.costOf(r, 2).total - before * 2) < 1e-6, 'doubling the recipe doubles the cost');
});

test('prices: yours, then the nearest market that has it, then the country, then the list', () => {
  const egg = B.PRICES.find(p => p.id === 'egg'), rice = B.PRICES.find(p => p.id === 'rice'), chicken = B.PRICES.find(p => p.id === 'chicken');
  assert.deepEqual(B.priceSrc(egg), { p: egg.p, from: 'list' }, 'no market prices yet');
  B.MARKET_PRICES.push(
    { id: 'egg', m: 'pettah', s: 'cbsl', p: 40, d: '2026-12-16', src: 'Egg' }, { id: 'egg', m: 'narahenpita', s: 'cbsl', p: 50, d: '2026-12-16', src: 'Egg' },
    { id: 'egg', m: 'kandy', s: 'harti', p: 46, d: '2026-11-26', src: 'Eggs' }, { id: 'egg', m: 'dambulla', s: 'harti', p: 44, d: '2026-11-26', src: 'Eggs' },
    { id: 'egg', m: 'dambulla', s: 'cbsl', p: 41, d: '2026-12-16', src: 'Egg' }, { id: 'chicken', m: 'jaffna', s: 'harti', p: 1400, d: '2026-11-26', src: 'Broiler' });
  try {
    assert.equal(B.originNow(), null, 'no location yet: the whole country');
    assert.equal(B.priceSrc(egg).p, (40 + 50 + 46 + 41) / 4, "each market's newest price, averaged");
    LS.set('kitchenNearMarket', JSON.stringify({ t: 'kandy', km: 2 }));
    assert.equal(B.originNow().id, 'kandy');
    assert.deepEqual(B.priceSrc(egg), { p: 46, m: 'kandy', s: 'harti', d: '2026-11-26', src: 'Eggs', km: 0, from: 'market' });
    assert.deepEqual([B.priceSrc(chicken).m, B.priceSrc(chicken).p], ['avg', 1400], 'Jaffna is too far from Kandy: the country average');
    LS.set('kitchenMarket', 'town:dambulla');
    assert.deepEqual([B.priceSrc(egg).p, B.priceSrc(egg).s], [41, 'cbsl'], 'the same market in both reports: the newer report wins');
    LS.set('kitchenMarket', 'town:hatton');
    assert.equal(B.priceSrc(egg).m, 'kandy', 'a town without a market uses the nearest market');
    LS.set('kitchenMarket', 'pettah'); assert.equal(B.priceSrc(egg).p, 40, 'a market saved by an older version still works');
    LS.set('kitchenMarket', 'town:kurunegala'); assert.ok(['kandy', 'dambulla'].includes(B.priceSrc(egg).m));
    assert.equal(B.priceSrc(rice).from, 'list', 'items the reports lack keep the list price');
    S.prices.egg = 30; assert.deepEqual(B.priceSrc(egg), { p: 30, from: 'mine' }); delete S.prices.egg;
    LS.set('kitchenMarket', 'list'); assert.equal(B.priceSrc(egg).p, egg.p);
    LS.set('kitchenMarket', 'nonsense'); assert.equal(B.originNow().id, 'kandy', 'odd saved values mean "near me"');
    LS.set('kitchenNearMarket', JSON.stringify({ m: 'narahenpita', km: 3 })); assert.equal(B.originNow().id, 'narahenpita', 'an older saved "nearest market" still works');
    LS.set('kitchenNearMarket', JSON.stringify({ t: 'kandy', km: 2 }));
    const r = B.RECIPES.find(r => r.ing.some(i => /\beggs?\b/.test(i[2]) && i[0] != null));
    assert.ok(B.costOf(r).lines.some(l => l.src?.from === 'market'));
    assert.match(B.priceNote(B.costOf(r)), /Kandy \(HARTI, 26 Nov/);
    assert.match(B.priceNote(), /Market prices for <b>2<\/b> ingredients/);
  } finally { B.MARKET_PRICES.length = 0; LS.clear() }
});

test('the nearest town', () => {
  const t = (lat, lng) => B.nearestPlace({ lat, lng }).t;
  assert.equal(t(6.9375, 79.851), 'pettah', 'Pettah');
  assert.equal(t(7.293, 80.635), 'kandy', 'Kandy');
  assert.equal(t(7.487, 80.365), 'kurunegala', 'Kurunegala');
  assert.equal(t(6.89, 80.59), 'hatton', 'Hatton');
  assert.equal(t(9.66, 80.02), 'jaffna');
  assert.ok(B.nearestPlace({ lat: 51.5, lng: -0.12 }).km > 8000, 'London is far from all of them');
});
