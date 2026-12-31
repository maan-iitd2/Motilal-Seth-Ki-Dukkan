# Motilal Seth Ki Dukkan

Scan a jewellery tag with a phone camera and see its price at today's shop prices.

- App: https://maan-iitd2.github.io/Motilal-Seth-Ki-Dukkan/
- 10 demo tags to scan or print: https://maan-iitd2.github.io/Motilal-Seth-Ki-Dukkan/tags.html

## Every morning

Press **Put today's prices**, type the four prices, press **Save for all phones**.
All prices are for 10 gram, before GST: gold 22 karat, gold 20 karat, silver jewellery fancy, pure silver jewellery.

The phone starts the `Set today's prices` job, which checks the prices and saves them to `prices.json`.
Every phone reads that file, so it takes up to about 5 minutes to reach all of them.

The first save on a phone asks for the shop password. The password unlocks `key.json`, which holds a GitHub
fine-grained token for this repository only, with **Actions: read and write** and nothing else. It can start jobs
but cannot change the site. `key.json` is public, so a password that is easy to guess is a real risk to the prices.

The token lasts at most a year. To replace it, copy the new token and run `lock-key.mjs` with it on stdin and the
password in `SHOP_PASSWORD`, then push `key.json`. Without the app, the same job can be run from the Actions tab.

## How the price is worked out

| Step | 10 gram, 22K at ₹1,10,000 | Same item in cash, 20K at ₹1,00,000 |
|---|---|---|
| Gold | ₹1,10,000 | ₹1,00,000 |
| Making: 15% of the pure value (22K price × 24 ÷ 22) | ₹18,000 | ₹18,000 |
| CGST 1.5% + SGST 1.5% | ₹3,840 | ₹3,540 |
| **Total** | **₹1,31,840** | **₹1,21,540** |

For silver, making is a percentage of the silver price, and cash changes nothing.

## KD Jewellers

In the morning a job reads GOLD 999 (WITH GST) from kdbullion.in, takes the GST out, and saves it to `rate.json`.
It is only shown as a hint on the price screen. It never changes a bill.

## Change things

- New item: add a line in `items.js`. Its tag appears on `tags.html`.
- Run locally: `npx serve`, then open the address it prints.
- Check the maths: `node test.mjs`
