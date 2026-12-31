# Motilal Seth Ki Dukkan

Scan a jewellery tag with a phone camera and see its price at today's gold rate.

- App: https://maan-iitd2.github.io/Motilal-Seth-Ki-Dukkan/
- 10 demo tags to scan or print: https://maan-iitd2.github.io/Motilal-Seth-Ki-Dukkan/tags.html

## How the price is worked out

| Step | 10 gram, 20 karat, 24K at ₹1,20,000 |
|---|---|
| Gold: 24K price × weight × karat ÷ 24 | ₹1,00,000 |
| Making: 15% of the 24K price of that weight | ₹18,000 |
| CGST 1.5% + SGST 1.5% | ₹3,540 |
| **Total** | **₹1,21,540** |

## Gold rate

A GitHub Action checks the IBJA 999 rate every 30 minutes in the day and saves changes to `rate.json`.
IBJA publishes twice each working day, morning and evening. It is not a second-by-second price.

## Change things

- New item: add a line in `items.js`. Its tag appears on `tags.html`.
- Run locally: `npx serve`, then open the address it prints.
- Check the maths: `node test.mjs`
