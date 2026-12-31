// Price of one item, in whole rupees. rate10 = 24 karat price for 10 gram.
export function price({ weight, karat, rate10, making = 15, gst = true }) {
  const pure = (rate10 / 10) * weight;
  const gold = Math.round((pure * karat) / 24);
  const makingCharge = Math.round((pure * making) / 100); // charged on the pure gold rate, not the item's karat
  const halfGst = gst ? Math.round((gold + makingCharge) * 0.015) : 0; // CGST and SGST, 1.5% each
  return { gold, makingCharge, cgst: halfGst, sgst: halfGst, total: gold + makingCharge + 2 * halfGst };
}

export function tagUrl(item, base) {
  const url = new URL('./', base);
  url.search = new URLSearchParams({ id: item.id, n: item.name, w: item.weight, k: item.karat });
  return url.href;
}

// Returns the item written in a tag, or null when the QR is not one of ours.
export function readTag(text) {
  let q;
  try { q = new URL(text).searchParams; } catch { return null; }
  const weight = Number(q.get('w'));
  const karat = Number(q.get('k'));
  if (!(weight > 0 && weight <= 5000) || !(Number.isInteger(karat) && karat >= 9 && karat <= 24)) return null;
  return { id: q.get('id') || '', name: (q.get('n') || 'Gold item').slice(0, 40), weight, karat };
}
