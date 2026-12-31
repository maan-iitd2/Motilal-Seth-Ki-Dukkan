// Today's prices are left as a kept message on HiveMQ's free public broker (MQTT, no account).
// Anyone can write there, so every message is signed and others are ignored.
// ponytail: a free broker promises nothing. sync-prices.mjs copies the prices to GitHub as a backup; get a paid store if it fails often.
const BROKER = 'wss://broker.hivemq.com:8884/mqtt';
const TOPIC = '609cdcb9bcf04a0a8b042d4f8da198e3/prices';
const SIGN = { name: 'ECDSA', namedCurve: 'P-256', hash: 'SHA-256' };

const utf8 = (text) => [...new TextEncoder().encode(text)];
const short = (n) => [n >> 8, n & 255];
const string = (text) => [...short(utf8(text).length), ...utf8(text)];
function packet(type, body) {
  const length = [];
  let n = body.length;
  do { length.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n);
  return new Uint8Array([type, ...length, ...body]);
}

// One short visit. With a message: leaves it there. Without: resolves to the message kept there, or null.
function visit(message) {
  return new Promise((resolve) => {
    const socket = new WebSocket(BROKER, 'mqtt');
    socket.binaryType = 'arraybuffer';
    let buffer = [];
    const finish = (result) => { clearTimeout(timer); socket.close(); resolve(result); };
    let timer = setTimeout(() => finish(null), 12000);
    socket.onerror = socket.onclose = () => finish(null);
    socket.onopen = () => socket.send(packet(0x10, [...string('MQTT'), 4, 2, ...short(60), ...string('p' + Math.random().toString(36).slice(2, 14))]));
    socket.onmessage = ({ data }) => {
      buffer.push(...new Uint8Array(data));
      for (;;) {
        let length = 0, at = 1, byte;
        do { if (at >= buffer.length) return; byte = buffer[at]; length += (byte & 127) * 128 ** (at++ - 1); } while (byte & 128);
        if (buffer.length < at + length) return;
        const type = buffer[0] >> 4, body = buffer.slice(at, at + length);
        buffer = buffer.slice(at + length);
        if (type === 2) { // connected
          if (body[1] !== 0) return finish(null);
          socket.send(message === undefined ? packet(0x82, [...short(1), ...string(TOPIC), 0])
            : packet(0x33, [...string(TOPIC), ...short(1), ...utf8(message)])); // delivery confirmed, and kept
        }
        if (type === 4) return finish(true); // the broker has it
        if (type === 9) { clearTimeout(timer); timer = setTimeout(() => finish(null), 3000); } // a kept message comes at once
        if (type === 3) return finish(new TextDecoder().decode(new Uint8Array(body.slice(2 + body[0] * 256 + body[1]))));
      }
    };
  });
}

const encode = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));
const decode = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function openMessage(message, publicKey) {
  try {
    const { prices, seal } = JSON.parse(message);
    const key = await crypto.subtle.importKey('jwk', publicKey, SIGN, false, ['verify']);
    return await crypto.subtle.verify(SIGN, key, decode(seal), new TextEncoder().encode(prices)) ? JSON.parse(prices) : null;
  } catch { return null; }
}

export const readPrices = async (publicKey) => openMessage(await visit(), publicKey);

// True only when the broker gives the new prices back.
export async function sendPrices(prices, privateKey, publicKey) {
  const text = JSON.stringify(prices);
  const key = await crypto.subtle.importKey('jwk', JSON.parse(privateKey), SIGN, false, ['sign']);
  const seal = encode(await crypto.subtle.sign(SIGN, key, new TextEncoder().encode(text)));
  const message = JSON.stringify({ prices: text, seal });
  for (let tries = 0; tries < 4; tries++) { // the broker can drop a visit or answer a moment late
    await visit(message);
    if ((await readPrices(publicKey))?.updated === prices.updated) return true;
  }
  return false;
}

export const clearPrices = () => visit(''); // for testing
