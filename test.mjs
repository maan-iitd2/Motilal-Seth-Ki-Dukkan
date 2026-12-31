import assert from 'node:assert/strict';
import { beforeGst, goodPrices, price, readTag, tagUrl } from './calc.js';
import { ITEMS } from './items.js';
import { lockKey, unlockKey } from './key.js';

// 22 karat at 1,10,000 means pure gold at 1,20,000. 10 g making at 15% = 18,000.
const prices = { g22: 110000, g20: 100000, sf: 1400, sp: 1500 };
const gold = { metal: 'gold', weight: 10, prices };
assert.deepEqual(price(gold), { metalPrice: 110000, makingCharge: 18000, cgst: 1920, sgst: 1920, total: 131840 });
assert.deepEqual(price({ ...gold, cash: true }), { metalPrice: 100000, makingCharge: 18000, cgst: 1770, sgst: 1770, total: 121540 });
assert.equal(price({ ...gold, cash: true, gst: false, making: 10 }).total, 112000);
assert.equal(price({ metal: 'sf', weight: 50, prices, gst: false }).total, 8050); // 7,000 + 15%
assert.equal(price({ metal: 'sp', weight: 10, prices, gst: false, cash: true }).total, 1725); // cash changes gold only

assert.ok(goodPrices(prices));
for (const slip of [{ g22: 11000 }, { g22: 100000, g20: 110000 }, { sp: 150000 }, { sf: 140 }, { sf: NaN }, { g20: undefined }])
  assert.ok(!goodPrices({ ...prices, ...slip }), JSON.stringify(slip));
assert.ok(!goodPrices(null));
assert.equal(beforeGst(127632), 123915); // KD Jewellers, 31 Dec 2026

assert.equal(ITEMS.length, 10);
for (const item of ITEMS) {
  const { id, name, weight, metal } = item;
  assert.deepEqual(readTag(tagUrl(item, 'https://example.com/shop/')), { id, name, weight, metal });
}
const own = { name: 'चूड़ी & कड़ा', weight: 12.345, metal: 'sf' }; // made on make.html, without an id
assert.deepEqual(readTag(tagUrl(own, 'https://example.com/shop/')), { id: '', ...own });
assert.equal(readTag('https://x.com/?w=5&k=22').metal, 'gold');
for (const bad of ['', 'hello', 'https://example.com/', 'https://x.com/?w=-5&m=gold', 'https://x.com/?w=5&k=18', 'https://x.com/?w=5&m=__proto__', 'https://x.com/?w=abc&m=sf'])
  assert.equal(readTag(bad), null, bad);
const locked = await lockKey('the key', 'open sesame');
assert.equal(await unlockKey(locked, ' Open Sesame'), 'the key');
assert.equal(await unlockKey(locked, 'open'), null);
assert.ok(!JSON.stringify(locked).includes('the key'));
console.log('ok');
