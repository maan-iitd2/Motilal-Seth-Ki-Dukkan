// The GitHub key that saves prices is published in key.json, locked with the shop password.
// ponytail: only as strong as the password, since anyone can download key.json and guess. The key can only run
// this repository's jobs, so the worst case is wrong prices. Move the key to a small server if that ever matters.
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const text = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));

async function lockFor(password, salt) {
  const plain = new TextEncoder().encode(password.trim().toLowerCase()); // phones like to type a capital first letter
  const base = await crypto.subtle.importKey('raw', plain, 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1000000 }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function lockKey(key, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await lockFor(password, salt), new TextEncoder().encode(key));
  return { salt: text(salt), iv: text(iv), data: text(data), updated: new Date().toISOString() };
}

// Returns the key, or null when the password is wrong.
export async function unlockKey(locked, password) {
  try {
    const lock = await lockFor(password, bytes(locked.salt));
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(locked.iv) }, lock, bytes(locked.data)));
  } catch { return null; }
}
