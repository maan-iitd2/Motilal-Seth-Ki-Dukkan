// Makes a new password: SHOP_PASSWORD=... node new-password.mjs, then push key.json. Phones ask for it again.
import { writeFileSync } from 'node:fs';
import { lockKey } from './key.js';

if (!process.env.SHOP_PASSWORD) throw new Error('Set SHOP_PASSWORD');
const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const jwk = (key) => crypto.subtle.exportKey('jwk', key);
const locked = await lockKey(JSON.stringify(await jwk(pair.privateKey)), process.env.SHOP_PASSWORD);
writeFileSync('key.json', JSON.stringify({ public: await jwk(pair.publicKey), ...locked }) + '\n');
console.log('key.json written');
