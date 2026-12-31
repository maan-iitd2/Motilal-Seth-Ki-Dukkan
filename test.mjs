import assert from 'node:assert/strict';
import { price, readTag, tagUrl } from './calc.js';
import { ITEMS } from './items.js';

// 10 g, 20 karat, 24K at 1,20,000: gold 1,00,000 + making 18,000 = 1,18,000, then 3% GST
assert.deepEqual(price({ weight: 10, karat: 20, rate10: 120000 }),
  { gold: 100000, makingCharge: 18000, cgst: 1770, sgst: 1770, total: 121540 });
assert.equal(price({ weight: 10, karat: 20, rate10: 120000, gst: false }).total, 118000);
assert.equal(price({ weight: 10, karat: 20, rate10: 120000, making: 10, gst: false }).total, 112000);

assert.equal(ITEMS.length, 10);
for (const item of ITEMS) {
  const { id, name, weight, karat } = item;
  assert.deepEqual(readTag(tagUrl(item, 'https://example.com/shop/')), { id, name, weight, karat });
}
for (const bad of ['', 'hello', 'https://example.com/', 'https://x.com/?w=-5&k=22', 'https://x.com/?w=5&k=99', 'https://x.com/?w=abc&k=22'])
  assert.equal(readTag(bad), null, bad);
console.log('ok');
