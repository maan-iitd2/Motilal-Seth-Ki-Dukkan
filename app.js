import { price, readTag } from './calc.js';
import { ITEMS, artSvg } from './items.js';

const TEXT = {
  en: {
    shop: 'Motilal Seth Ki Dukkan', other: 'हिंदी', todayRate: "Today's gold rate", per10: '24 karat, 10 gram',
    scan: 'SCAN', changeRate: 'Change rate', demoTags: 'Demo tags', stop: 'Stop', retry: 'Try again', home: '‹ Home',
    total: 'Total price', recalc: 'Recalculate', next: 'Scan next', making: 'Making charge', gst: 'GST',
    gstYes: 'With GST 3%', gstNo: 'No GST', karat: 'Karat', newPrice: 'New price', done: 'Show this price',
    typeRate: 'Type the rate for 24 karat, 10 gram', save: 'Save rate', useLive: 'Use online rate',
    point: 'Put the tag inside the box', wrong: 'This is not a gold tag. Try another tag.',
    blocked: 'Camera is blocked. Allow the camera for this site in your phone settings, then press Try again.',
    noCamera: 'Camera did not open. Close other camera apps, then press Try again.', opening: 'Opening camera…',
    gold: 'Gold', gram: 'gram', kt: 'karat', updated: 'IBJA rate, updated', mine: 'Your own rate',
    old: 'Old rate! From', noRate: 'No rate found. Turn on internet, or press Change rate and type it.', loading: 'Getting rate…',
  },
  hi: {
    shop: 'मोतीलाल सेठ की दुकान', other: 'English', todayRate: 'आज का सोने का भाव', per10: '24 कैरेट, 10 ग्राम',
    scan: 'स्कैन करें', changeRate: 'भाव बदलें', demoTags: 'डेमो टैग', stop: 'बंद करें', retry: 'फिर से करें', home: '‹ होम',
    total: 'कुल कीमत', recalc: 'फिर से हिसाब', next: 'अगला स्कैन', making: 'बनवाई (मेकिंग चार्ज)', gst: 'जीएसटी',
    gstYes: 'जीएसटी 3%', gstNo: 'बिना जीएसटी', karat: 'कैरेट', newPrice: 'नई कीमत', done: 'यह कीमत दिखाएँ',
    typeRate: '24 कैरेट, 10 ग्राम का भाव लिखें', save: 'भाव सेव करें', useLive: 'ऑनलाइन भाव लें',
    point: 'टैग को डिब्बे के अंदर रखें', wrong: 'यह सोने का टैग नहीं है। दूसरा टैग दिखाएँ।',
    blocked: 'कैमरा बंद है। फ़ोन की सेटिंग में कैमरा चालू करें, फिर दोबारा दबाएँ।',
    noCamera: 'कैमरा नहीं खुला। दूसरे कैमरा ऐप बंद करें, फिर दोबारा दबाएँ।', opening: 'कैमरा खुल रहा है…',
    gold: 'सोना', gram: 'ग्राम', kt: 'कैरेट', updated: 'IBJA भाव, अपडेट', mine: 'आपका लिखा भाव',
    old: 'पुराना भाव! तारीख', noRate: 'भाव नहीं मिला। इंटरनेट चालू करें, या भाव बदलें दबाकर लिखें।', loading: 'भाव आ रहा है…',
  },
};
// raw.githubusercontent shows a new rate within minutes; the copy on this site is the fallback.
const RATE_URLS = ['https://raw.githubusercontent.com/maan-iitd2/Motilal-Seth-Ki-Dukkan/main/rate.json', 'rate.json'];

const $ = (id) => document.getElementById(id);
const all = (sel) => document.querySelectorAll(sel);
const rupees = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const today = () => new Date().toDateString();
const load = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: works without saving */ } };

let lang = load('lang') === 'hi' ? 'hi' : 'en';
let rate = null; // { rate, updated } or { rate, day } when typed by hand
let loading = true;
let item = null;
const t = (key) => TEXT[lang][key];

/* ---------- rate ---------- */
const goodRate = (r) => r && r.rate >= 10000 && r.rate <= 1000000;

async function loadRate() {
  const mine = load('myRate');
  if (goodRate(mine) && mine.day === today()) rate = mine; // a typed rate lasts for that day only
  else {
    for (const url of RATE_URLS) {
      try {
        const got = await (await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) })).json();
        if (goodRate(got)) { rate = got; store('rate', got); break; }
      } catch { /* try the next source, then the saved rate */ }
    }
    if (!rate || rate.day) rate = goodRate(load('rate')) ? load('rate') : null;
  }
  loading = false;
  draw();
}

function rateNote() {
  if (!rate) return loading ? t('loading') : t('noRate');
  if (rate.day) return t('mine');
  const at = new Date(rate.updated);
  const when = at.toLocaleString(lang + '-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return `${isOld() ? t('old') : t('updated')} ${when}`;
}
// IBJA gives no rate on weekends and holidays, so 4 days is the first gap that means trouble.
const isOld = () => rate?.updated && Date.now() - new Date(rate.updated) > 4 * 864e5;

/* ---------- drawing ---------- */
function draw() {
  document.documentElement.lang = lang;
  for (const el of all('[data-t]')) el.textContent = t(el.dataset.t);
  $('lang').textContent = t('other');
  for (const el of all('[data-rate]')) el.textContent = rate ? rupees(rate.rate) : '—';
  for (const el of all('[data-when]')) { el.textContent = rateNote(); el.classList.toggle('old', !rate && !loading || !!isOld()); }
  if (!item) return;

  const form = new FormData($('opts'));
  const making = Number(form.get('making')), karat = Number(form.get('karat')), gst = form.get('gst') === '1';
  const known = ITEMS.find((i) => i.id === item.id && i.name === item.name);
  $('art').innerHTML = artSvg(known); // our own drawings only, never text from the tag
  $('name').textContent = lang === 'hi' && known ? known.hi : item.name;
  $('spec').textContent = `${item.weight} ${t('gram')} · ${karat} ${t('kt')}`;

  const p = rate && price({ weight: item.weight, karat, rate10: rate.rate, making, gst });
  for (const el of all('[data-total]')) el.textContent = p ? rupees(p.total) : '—';
  const rows = p ? [
    [`${t('gold')} (${karat} ${t('kt')})`, p.gold],
    [`${t('making')} ${making}%`, p.makingCharge],
    ...(gst ? [['CGST 1.5%', p.cgst], ['SGST 1.5%', p.sgst]] : [[t('gstNo'), 0]]),
  ] : [];
  $('lines').replaceChildren(...rows.map(([label, amount]) => {
    const row = document.createElement('div');
    row.append(Object.assign(document.createElement('dt'), { textContent: label }),
      Object.assign(document.createElement('dd'), { textContent: rupees(amount) }));
    return row;
  }));
}

const tiles = (name, values, checked, unit = '') => values.map((v) =>
  `<label class="tile"><input type="radio" name="${name}" value="${v}"${v === checked ? ' checked' : ''}>${v}${unit}</label>`).join('');

function setItem(next) {
  item = next;
  // every new item starts again at 15% making, with GST, and its own karat
  $('opts').reset();
  $('makingTiles').innerHTML = tiles('making', [10, 11, 12, 13, 14, 15], 15, '%');
  $('karatTiles').innerHTML = tiles('karat', [...new Set([24, 22, 20, 18, 14, item.karat])].sort((a, b) => b - a), item.karat);
}

/* ---------- screens: kept in the address, so the phone's back button works ---------- */
function route() {
  let screen = location.hash.slice(1);
  if (!['scan', 'bill'].includes(screen) || (screen === 'bill' && !item)) screen = 'home';
  for (const s of ['home', 'scan', 'bill']) $(s).hidden = s !== screen;
  for (const d of all('dialog[open]')) d.close();
  screen === 'scan' ? startCamera() : stopCamera();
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
  loadRate();
});

/* ---------- buttons ---------- */
$('lang').onclick = () => { lang = lang === 'en' ? 'hi' : 'en'; store('lang', lang); draw(); };
$('scanBtn').onclick = $('next').onclick = () => { location.hash = 'scan'; };
$('stop').onclick = () => { location.replace('#home'); };
$('retry').onclick = startCamera;
$('recalc').onclick = () => { loadRate(); $('sheet').showModal(); };
$('opts').onchange = draw;
$('rateBtn').onclick = () => { $('rateInput').value = rate?.rate ?? ''; $('rateSheet').showModal(); };
$('rateForm').onsubmit = (e) => {
  e.preventDefault();
  store('myRate', rate = { rate: Number($('rateInput').value), day: today() });
  $('rateSheet').close();
  draw();
};
$('liveRate').onclick = () => { store('myRate', null); $('rateSheet').close(); loadRate(); };
for (const d of all('dialog')) d.onclick = (e) => { if (e.target === d) d.close(); };

// A tag scanned with the phone's normal camera opens this page with the item in the address.
const fromLink = readTag(location.href);
if (fromLink) {
  setItem(fromLink);
  history.replaceState(null, '', location.pathname + '#bill');
}
addEventListener('hashchange', route);
route();
loadRate();
