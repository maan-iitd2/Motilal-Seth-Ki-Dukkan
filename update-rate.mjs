// Reads GOLD 999 (WITH GST), 10 gram, from KD Jewellers' public page and saves it when it has changed.
// Their rate socket only accepts their own site, so this opens the page like any visitor would.
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { beforeGst } from './calc.js';

const browser = await chromium.launch({ channel: 'chrome' });
let text;
try {
  const page = await browser.newPage();
  await page.goto('https://kdbullion.in/', { waitUntil: 'domcontentloaded', timeout: 90000 });
  const row = page.locator('#divProduct tr', { hasText: 'GOLD 999 (WITH GST)' });
  await row.waitFor({ timeout: 90000 });
  text = (await row.innerText()).replace(/\s+/g, ' ').trim();
} finally {
  await browser.close();
}

// Strict on purpose: if KD renames the row or adds a column, stop instead of saving a wrong price.
const withGst = Number(text.match(/^GOLD 999 \(WITH GST\) (\d{5,6})$/)?.[1]);
if (!(withGst > 50000 && withGst < 500000)) throw new Error('Could not read a sane rate from: ' + text);

let old = {};
try { old = JSON.parse(readFileSync('rate.json', 'utf8')); } catch { /* first run */ }
if (old.withGst === withGst) console.log('unchanged', withGst);
else {
  writeFileSync('rate.json', JSON.stringify({ rate: beforeGst(withGst), withGst, updated: new Date().toISOString(), source: 'kdbullion.in' }) + '\n');
  console.log('saved', withGst);
}
