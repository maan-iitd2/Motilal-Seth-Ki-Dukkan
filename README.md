# Motilal Seth Ki Dukkan

Scan a jewellery tag with a phone camera and see its price at today's shop prices.

- App: https://maan-iitd2.github.io/Motilal-Seth-Ki-Dukkan/
- 10 demo tags to scan or print: https://maan-iitd2.github.io/Motilal-Seth-Ki-Dukkan/tags.html

## Make and print tags

Press **Make tags** on the home screen, pick the item, type its weight, press **Add**, then **Print tags**.
An A4 page holds 36 tags of 3 x 4 cm. Print at 100% size. The list stays on that phone; the tags work on every phone.

## Every morning

Press **Put today's prices**, type the four prices, press **Save for all phones**.
All prices are for 10 gram, before GST: gold 22 karat, gold 20 karat, silver jewellery fancy, pure silver jewellery.

The first save on a phone asks for the shop password. No GitHub key or account is needed.

The prices go to HiveMQ's free public message broker, signed so that only someone with the password can change them. Phones read them on opening, on every scan, and every 2 minutes. A GitHub job copies them to
`prices.json` as a backup. The locked signing key in `key.json` is public, so an easy password can be guessed.

New password: `SHOP_PASSWORD=... node new-password.mjs`, then push `key.json`.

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

- New item picture: add a line in `items.js`. It appears on `make.html` and `tags.html`.
- Run locally: `npx serve`, then open the address it prints.
- Check the maths: `node test.mjs`
