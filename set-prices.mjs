// Run by the "Set today's prices" job. Checks the four typed prices and saves them for every phone.
import { writeFileSync } from 'node:fs';
import { KINDS, goodPrices } from './calc.js';

const prices = Object.fromEntries(KINDS.map((kind) => [kind, Number(process.env[kind] || NaN)]));
if (!goodPrices(prices)) throw new Error('These prices look wrong: ' + JSON.stringify(prices));
writeFileSync('prices.json', JSON.stringify({ ...prices, updated: new Date().toISOString() }) + '\n');
console.log('saved', prices);
