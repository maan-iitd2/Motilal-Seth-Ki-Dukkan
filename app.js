import { KINDS, beforeGst, goodPrices, price, readTag } from './calc.js';
import { ITEMS, artSvg } from './items.js';
import { unlockKey } from './key.js';

const TEXT = {
  en: {
    shop: 'Motilal Seth Ki Dukkan', other: 'हिंदी', scan: 'SCAN', setPrices: "Put today's prices", demoTags: 'Demo tags',
    g22: 'Gold 22 karat', g20: 'Gold 20 karat', sf: 'Silver jewellery fancy', sp: 'Pure silver jewellery',
    per10: 'Price for 10 gram, before GST', updated: 'For 10 gram, before GST. Updated', old: 'Old prices! From',
    demo: "Demo prices! Put today's prices.", noPrice: 'No prices found. Turn on internet.', loading: 'Getting prices…',
    stop: 'Stop', retry: 'Try again', home: '‹ Home', total: 'Total price', recalc: 'Recalculate', next: 'Scan next',
    payHow: 'How will the customer pay?', normal: 'Normal', cash: 'Cash', use22: '22 karat price', use20: '20 karat price',
    making: 'Making charge', gst: 'GST', gstYes: 'With GST 3%', gstNo: 'No GST', newPrice: 'New price', done: 'Show this price',
    point: 'Put the tag inside the box', wrong: 'This is not a shop tag. Try another tag.', opening: 'Opening camera…',
    blocked: 'Camera is blocked. Allow the camera for this site in your phone settings, then press Try again.',
    noCamera: 'Camera did not open. Close other camera apps, then press Try again.', gram: 'gram',
    key: 'Password (only the first time on this phone)', save: 'Save for all phones', saving: 'Saving… wait about 30 seconds.',
    saved: 'Saved! Other phones get it in about 5 minutes.', kd: 'KD Jewellers today, before GST:',
    badPrices: 'Check the prices. They must be for 10 gram, and 22 karat must be more than 20 karat.',
    badKey: 'The password is wrong or too old. Type it again.', noKey: 'The password is not ready yet. Ask the owner.', notSaved: 'Not saved. Check internet and press Save again.',
  },
  hi: {
    shop: 'मोतीलाल सेठ की दुकान', other: 'English', scan: 'स्कैन करें', setPrices: 'आज के भाव डालें', demoTags: 'डेमो टैग',
    g22: 'सोना 22 कैरेट', g20: 'सोना 20 कैरेट', sf: 'चाँदी ज़ेवर फैंसी', sp: 'शुद्ध चाँदी ज़ेवर',
    per10: '10 ग्राम का भाव, बिना जीएसटी', updated: '10 ग्राम, बिना जीएसटी। अपडेट', old: 'पुराने भाव! तारीख',
    demo: 'ये डेमो भाव हैं! आज के भाव डालें।', noPrice: 'भाव नहीं मिले। इंटरनेट चालू करें।', loading: 'भाव आ रहे हैं…',
    stop: 'बंद करें', retry: 'फिर से करें', home: '‹ होम', total: 'कुल कीमत', recalc: 'फिर से हिसाब', next: 'अगला स्कैन',
    payHow: 'ग्राहक पैसे कैसे देगा?', normal: 'सामान्य', cash: 'नकद', use22: '22 कैरेट का भाव', use20: '20 कैरेट का भाव',
    making: 'बनवाई (मेकिंग चार्ज)', gst: 'जीएसटी', gstYes: 'जीएसटी 3%', gstNo: 'बिना जीएसटी', newPrice: 'नई कीमत', done: 'यह कीमत दिखाएँ',
    point: 'टैग को डिब्बे के अंदर रखें', wrong: 'यह दुकान का टैग नहीं है। दूसरा टैग दिखाएँ।', opening: 'कैमरा खुल रहा है…',
    blocked: 'कैमरा बंद है। फ़ोन की सेटिंग में कैमरा चालू करें, फिर दोबारा दबाएँ।',
    noCamera: 'कैमरा नहीं खुला। दूसरे कैमरा ऐप बंद करें, फिर दोबारा दबाएँ।', gram: 'ग्राम',
    key: 'पासवर्ड (इस फ़ोन पर सिर्फ़ पहली बार)', save: 'सभी फ़ोन के लिए सेव करें', saving: 'सेव हो रहा है… 30 सेकंड रुकें।',
    saved: 'सेव हो गया! दूसरे फ़ोन पर 5 मिनट में दिखेगा।', kd: 'KD Jewellers आज, बिना जीएसटी:',
    badPrices: 'भाव जाँचें। भाव 10 ग्राम का हो, और 22 कैरेट का भाव 20 कैरेट से ज़्यादा हो।',
    badKey: 'पासवर्ड गलत या पुराना है। फिर से लिखें।', noKey: 'पासवर्ड अभी तैयार नहीं है। मालिक से पूछें।', notSaved: 'सेव नहीं हुआ। इंटरनेट देखें और फिर से दबाएँ।',
  },
};
const REPO = 'maan-iitd2/Motilal-Seth-Ki-Dukkan';

const $ = (id) => document.getElementById(id);
const all = (sel) => document.querySelectorAll(sel);
const rupees = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const today = () => new Date().toDateString();
const load = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: works without saving */ } };

let lang = load('lang') === 'hi' ? 'hi' : 'en';
let prices = goodPrices(load('prices')) ? load('prices') : null; // last known, so the app opens without internet
let loading = true;
let item = null;
const t = (key) => TEXT[lang][key];

/* ---------- prices ---------- */
// Two copies of each saved file: this site's own (fresh in about a minute) and GitHub's raw one (up to 5 minutes,
// but works even if the site did not rebuild). Take whichever is newer.
async function getFile(name) {
  const copies = await Promise.all([name, `https://raw.githubusercontent.com/${REPO}/main/${name}`].map(async (url) => {
    try {
      const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      return res.ok ? await res.json() : null;
    } catch { return null; }
  }));
  return copies.filter(Boolean).sort((a, b) => new Date(b.updated) - new Date(a.updated))[0] ?? null;
}

function usePrices(got) {
  if (!goodPrices(got) || (prices && new Date(got.updated) <= new Date(prices.updated))) return;
  prices = got;
  store('prices', got);
}

async function loadPrices() {
  usePrices(await getFile('prices.json'));
  loading = false;
  draw();
}

const isToday = (time) => new Date(time).toDateString() === new Date().toDateString();
const isOld = () => (prices ? prices.demo || !isToday(prices.updated) : !loading);

function priceNote() {
  if (!prices) return t(loading ? 'loading' : 'noPrice');
  if (prices.demo) return t('demo');
  const when = new Date(prices.updated).toLocaleString(lang + '-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return `${t(isOld() ? 'old' : 'updated')} ${when}`;
}

// A GitHub job checks and saves the prices. The shop key can only start jobs, it cannot change this site.
async function savePrices(next, key) {
  const api = (path, init) => fetch(`https://api.github.com/repos/${REPO}/actions/${path}`, {
    ...init, cache: 'no-store', signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
  });
  const inputs = Object.fromEntries(KINDS.map((kind) => [kind, String(next[kind])]));
  const sent = await api('workflows/prices.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main', inputs, return_run_details: true }) });
  if ([401, 403, 404].includes(sent.status)) return 'badKey';
  if (!sent.ok) return 'notSaved';
  const { workflow_run_id: id } = await sent.json();
  for (let tries = 0; tries < 45; tries++) {
    await new Promise((done) => setTimeout(done, 4000));
    const run = await (await api('runs/' + id)).json();
    if (run.status === 'completed') return run.conclusion === 'success' ? 'saved' : 'notSaved';
  }
  return 'notSaved';
}

/* ---------- drawing ---------- */
function draw() {
  document.documentElement.lang = lang;
  for (const el of all('[data-t]')) el.textContent = t(el.dataset.t);
  $('lang').textContent = t('other');
  rows($('board'), KINDS.map((kind) => [t(kind), prices ? rupees(prices[kind]) : '—']));
  for (const el of all('[data-when]')) { el.textContent = priceNote(); el.classList.toggle('old', !!isOld()); }
  if (!item) return;

  const form = new FormData($('opts'));
  const making = Number(form.get('making')), gst = form.get('gst') === '1', cash = form.get('cash') === '1';
  const gold = item.metal === 'gold';
  const known = ITEMS.find((i) => i.id === item.id && i.name === item.name);
  $('art').innerHTML = artSvg(known ?? { metal: item.metal }); // our own drawings only, never text from the tag
  $('name').textContent = lang === 'hi' && known ? known.hi : item.name;
  $('spec').textContent = `${item.weight} ${t('gram')} · ${t(gold ? 'g22' : item.metal)}`;
  $('pay').hidden = !gold; // cash changes only the gold price

  const p = prices && price({ ...item, prices, cash, making, gst });
  for (const el of all('[data-total]')) el.textContent = p ? rupees(p.total) : '—';
  rows($('lines'), p ? [
    [`${item.weight} ${t('gram')}, ${t(gold ? (cash ? 'use20' : 'use22') : item.metal)}`, rupees(p.metalPrice)],
    [`${t('making')} ${making}%`, rupees(p.makingCharge)],
    ...(gst ? [['CGST 1.5%', rupees(p.cgst)], ['SGST 1.5%', rupees(p.sgst)]] : [[t('gstNo'), rupees(0)]]),
  ] : []);
}

function rows(list, pairs) {
  list.replaceChildren(...pairs.map(([label, amount]) => {
    const row = document.createElement('div');
    row.append(Object.assign(document.createElement('dt'), { textContent: label }),
      Object.assign(document.createElement('dd'), { textContent: amount }));
    return row;
  }));
}

const tiles = (name, values, checked, unit = '') => values.map((v) =>
  `<label class="tile"><input type="radio" name="${name}" value="${v}"${v === checked ? ' checked' : ''}>${v}${unit}</label>`).join('');

function setItem(next) {
  item = next;
  // every new item starts again at the 22 karat price, 15% making, with GST
  $('opts').reset();
  $('makingTiles').innerHTML = tiles('making', [10, 11, 12, 13, 14, 15], 15, '%');
}

/* ---------- screens: kept in the address, so the phone's back button works ---------- */
function route() {
  let screen = location.hash.slice(1);
  if (!['scan', 'bill'].includes(screen) || (screen === 'bill' && !item)) screen = 'home';
  for (const s of ['home', 'scan', 'bill']) $(s).hidden = s !== screen;
  for (const d of all('dialog[open]')) d.close();
  screen === 'scan' ? startCamera() : stopCamera();
  loadPrices();
  draw();
  scrollTo(0, 0);
}

/* ---------- camera ---------- */
const video = $('video');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
let stream = null, timer = 0, run = 0;

function stopCamera() {
  run++;
  clearTimeout(timer);
  stream?.getTracks().forEach((track) => track.stop());
  stream = video.srcObject = null;
}

async function startCamera() {
  stopCamera();
  const mine = run;
  $('retry').hidden = true;
  $('say').textContent = t('opening');
  try {
    const got = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (mine !== run) return got.getTracks().forEach((track) => track.stop()); // left the screen while the phone was asking
    video.srcObject = stream = got;
    await video.play();
    if (mine !== run) return;
    $('say').textContent = t('point');
    look();
  } catch (err) {
    if (mine !== run) return;
    stopCamera();
    $('say').textContent = t(err.name === 'NotAllowedError' ? 'blocked' : 'noCamera');
    $('retry').hidden = false;
  }
}

function look() {
  const side = Math.min(video.videoWidth, video.videoHeight);
  if (side) {
    const size = canvas.width = canvas.height = Math.min(side, 640);
    ctx.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, size, size);
    const code = jsQR(ctx.getImageData(0, 0, size, size).data, size, size, { inversionAttempts: 'dontInvert' });
    if (code?.data) {
      const found = readTag(code.data);
      if (found) {
        navigator.vibrate?.(80);
        setItem(found);
        return location.replace('#bill');
      }
      $('say').textContent = t('wrong');
    }
  }
  timer = setTimeout(look, 120);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return stopCamera();
  if (!$('scan').hidden) startCamera();
  loadPrices();
});

/* ---------- buttons ---------- */
$('lang').onclick = () => { lang = lang === 'en' ? 'hi' : 'en'; store('lang', lang); draw(); };
$('scanBtn').onclick = $('next').onclick = () => { location.hash = 'scan'; };
$('stop').onclick = () => { location.replace('#home'); };
$('retry').onclick = startCamera;
$('recalc').onclick = () => $('sheet').showModal();
$('opts').onchange = $('pay').onchange = draw;
$('setBtn').onclick = async () => {
  const form = $('setForm');
  form.reset();
  for (const kind of KINDS) form[kind].placeholder = prices?.[kind] ?? '';
  $('keyRow').hidden = !!load('shopKey');
  $('setSay').textContent = $('kdHint').textContent = '';
  $('setSheet').showModal();
  const kd = await getFile('rate.json');
  if (!(kd?.withGst > 0) || !isToday(kd.updated)) return;
  const pure = beforeGst(kd.withGst);
  $('kdHint').textContent = `${t('kd')} ${t('g22')} ${rupees((pure * 22) / 24)}, ${t('g20')} ${rupees((pure * 20) / 24)}`;
};
$('setForm').onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target, say = (key) => { $('setSay').textContent = t(key); };
  const next = Object.fromEntries(KINDS.map((kind) => [kind, Number(form[kind].value)]));
  const typed = form.key.value.trim();
  let key = load('shopKey');
  if (!goodPrices(next)) return say('badPrices');
  if (!key && !typed) return say('badKey');
  $('saveBtn').disabled = true;
  say('saving');
  let result = 'badKey';
  if (!key) {
    const locked = await getFile('key.json');
    if (locked) key = await unlockKey(locked, typed);
    else result = navigator.onLine ? 'noKey' : 'notSaved';
  }
  if (key) result = await savePrices(next, key).catch(() => 'notSaved');
  $('saveBtn').disabled = false;
  say(result);
  if (result === 'badKey') { store('shopKey', null); $('keyRow').hidden = false; form.key.value = ''; }
  if (result !== 'saved') return;
  store('shopKey', key);
  usePrices({ ...next, updated: new Date().toISOString() });
  draw();
};
for (const d of all('dialog')) d.onclick = (e) => { if (e.target === d) d.close(); };

// A tag scanned with the phone's normal camera opens this page with the item in the address.
const fromLink = readTag(location.href);
if (fromLink) {
  setItem(fromLink);
  history.replaceState(null, '', location.pathname + '#bill');
}
addEventListener('hashchange', route);
route();
setInterval(loadPrices, 120000); // phones left open on the counter also get new prices
