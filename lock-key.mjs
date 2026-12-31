// Once a year: locks a new GitHub key with the shop password and writes key.json.
// The key comes in on stdin and the password in SHOP_PASSWORD, so neither is saved anywhere.
import { readFileSync, writeFileSync } from 'node:fs';
import { lockKey } from './key.js';

const key = readFileSync(0, 'utf8').trim(), password = process.env.SHOP_PASSWORD;
if (!/^github_pat_\w{50,}$/.test(key)) throw new Error('That is not a fine-grained GitHub key (it should start with github_pat_)');
if (!password) throw new Error('Set SHOP_PASSWORD');
const res = await fetch('https://api.github.com/repos/maan-iitd2/Motilal-Seth-Ki-Dukkan/actions/workflows/prices.yml',
  { headers: { Authorization: 'Bearer ' + key } });
if (!res.ok) throw new Error('GitHub refused this key: ' + res.status);
writeFileSync('key.json', JSON.stringify(await lockKey(key, password)) + '\n');
console.log('key.json written');
