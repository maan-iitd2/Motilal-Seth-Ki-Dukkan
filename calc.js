// The shop's four prices, typed each morning: rupees for 10 gram, before GST.
export const KINDS = ['g22', 'g20', 'sf', 'sp']; // gold 22 karat, gold 20 karat, silver jewellery fancy, pure silver jewellery

// Ranges catch the easy slips: a price for 1 gram or 1 kg, or 22 and 20 karat swapped.
export function goodPrices(p) {
  const within = (v, low, high) => Number.isFinite(v) && v >= low && v <= high;
  return !!p && within(p.g22, 20000, 500000) && within(p.g20, 20000, 500000) && p.g20 < p.g22
    && within(p.sf, 300, 20000) && within(p.sp, 300, 20000);
}

// Price of one item, in whole rupees. Gold uses the 22 karat price, or the 20 karat price when paid in cash.
export function price({ metal, weight, prices, cash = false, making = 15, gst = true }) {
  const gold = metal === 'gold';
  const rate = prices[gold ? (cash ? 'g20' : 'g22') : metal];
  const makingRate = gold ? (prices.g22 * 24) / 22 : rate; // making on gold is charged on the pure (24 karat) value
  const metalPrice = Math.round((rate / 10) * weight);
  const makingCharge = Math.round(((makingRate / 10) * weight * making) / 100);
  const halfGst = gst ? Math.round((metalPrice + makingCharge) * 0.015) : 0; // CGST and SGST, 1.5% each
  return { metalPrice, makingCharge, cgst: halfGst, sgst: halfGst, total: metalPrice + makingCharge + 2 * halfGst };
}

// KD Jewellers quotes gold with 3% GST inside. Take it out, or GST would be charged twice.
export const beforeGst = (rate) => Math.round(rate / 1.03);

export function tagUrl(item, base) {
  const url = new URL('./', base);
  url.search = new URLSearchParams({ ...(item.id && { id: item.id }), n: item.name, w: item.weight, m: item.metal });
  return url.href;
}

// Returns the item written in a tag, or null when the QR is not one of ours.
export function readTag(text) {
  let q;
  try { q = new URL(text).searchParams; } catch { return null; }
  const weight = Number(q.get('w'));
  // The first tags carried a karat instead. Only 22 karat ones still have a matching price.
  const metal = q.get('m') ?? (q.get('k') === '22' ? 'gold' : null);
  if (!(weight > 0 && weight <= 5000) || !['gold', 'sf', 'sp'].includes(metal)) return null;
  return { id: q.get('id') || '', name: (q.get('n') || 'Item').slice(0, 40), weight, metal };
}
