// Backup: copies the newest signed prices from the broker to prices.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { goodPrices } from './calc.js';
import { readPrices } from './store.js';

const read = (name) => JSON.parse(readFileSync(name, 'utf8'));
let newest = read('prices.json');
const got = await readPrices(read('key.json').public);
if (goodPrices(got) && new Date(got.updated) > new Date(newest.updated)) newest = got;
writeFileSync('prices.json', JSON.stringify(newest) + '\n');
console.log(newest);
