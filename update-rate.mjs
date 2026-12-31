// Reads the 24 karat (999) rate for 10 gram from IBJA and saves it when it has changed.
import { readFileSync, writeFileSync } from 'node:fs';

const res = await fetch('https://ibjarates.com/', { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(30000) });
if (!res.ok) throw new Error('IBJA answered ' + res.status);
const html = await res.text();
const num = (id) => Number(html.match(new RegExp(`id="${id}">\\s*(\\d+)`))?.[1]);

// The headline is the newest rate but per gram and cut short, so take whichever session's full figure matches it.
const headline = num('GoldRatesCompare999') * 10;
const rate = [num('lblGold999_PM'), num('lblGold999_AM')].find((r) => Math.abs(r - headline) <= 10) ?? headline;
if (!(rate > 50000 && rate < 500000)) throw new Error('Could not read a sane rate, got ' + rate);

let old = {};
try { old = JSON.parse(readFileSync('rate.json', 'utf8')); } catch { /* first run */ }
if (old.rate === rate) console.log('unchanged', rate);
else {
  writeFileSync('rate.json', JSON.stringify({ rate, updated: new Date().toISOString(), source: 'ibjarates.com' }) + '\n');
  console.log('saved', rate);
}
