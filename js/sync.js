// Sends the learning state to a private GitHub repo so Claude can read it on the Mac.
// The token lives in its own localStorage key and is never part of a backup file.
import { toBackup, parseBackup } from './store.js';

export const SYNC_KEY = 'ika-deutsch-sync';
export const REPO = 'kelvinaiworks/IKA-Deutsch-Daten';
export const FILE = 'stand.json';
const API = `https://api.github.com/repos/${REPO}`;

export function emptySync() {
  return { token: '', lastPush: null, lastError: null, dirty: false };
}

export function loadSync(storage = globalThis.localStorage) {
  try { return { ...emptySync(), ...JSON.parse(storage.getItem(SYNC_KEY) || '{}') }; }
  catch (_) { return emptySync(); }
}

export function saveSync(cfg, storage = globalThis.localStorage) {
  storage.setItem(SYNC_KEY, JSON.stringify(cfg));
}

// GitHub wants base64; btoa alone breaks on umlauts, so encode as UTF-8 bytes first.
export function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function fromBase64(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

function headers(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

// Turns an HTTP status into a message Kelvin can act on.
export function errorText(status) {
  if (status === 401) return 'Schlüssel ungültig oder abgelaufen. Neuen Schlüssel anlegen.';
  if (status === 403 || status === 404) return 'Schlüssel hat keinen Schreibzugriff auf IKA-Deutsch-Daten.';
  if (status === 0) return 'Kein Internet. Wird beim nächsten Mal nachgeholt.';
  return `GitHub-Fehler ${status}. Wird beim nächsten Mal nachgeholt.`;
}

async function call(fetchFn, url, opts) {
  try { return await fetchFn(url, opts); }
  catch (_) { return { ok: false, status: 0, json: async () => ({}) }; }
}

// Checks that the token can write to the data repo.
export async function testToken(token, fetchFn = fetch) {
  const r = await call(fetchFn, API, { headers: headers(token) });
  if (!r.ok) return { ok: false, error: errorText(r.status) };
  const d = await r.json();
  if (!d.permissions || !d.permissions.push) return { ok: false, error: errorText(403) };
  return { ok: true };
}

async function currentSha(token, fetchFn, file) {
  const r = await call(fetchFn, `${API}/contents/${file}`, { headers: headers(token) });
  if (r.status === 404) return { sha: null };
  if (!r.ok) return { error: r.status };
  return { sha: (await r.json()).sha };
}

// Writes one file; one retry covers the case where another device wrote in between (409).
async function putFile(file, text, message, token, fetchFn) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const cur = await currentSha(token, fetchFn, file);
    if (cur.error !== undefined) return { ok: false, error: errorText(cur.error) };
    const r = await call(fetchFn, `${API}/contents/${file}`, {
      method: 'PUT',
      headers: { ...headers(token), 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, content: toBase64(text), ...(cur.sha ? { sha: cur.sha } : {}) }),
    });
    if (r.ok) return { ok: true };
    if (r.status !== 409 && r.status !== 422) return { ok: false, error: errorText(r.status) };
  }
  return { ok: false, error: 'Konflikt beim Speichern. Wird beim nächsten Mal nachgeholt.' };
}

export function push(state, token, fetchFn = fetch, now = new Date()) {
  return putFile(FILE, toBackup(state, now),
    `Stand ${now.toISOString().slice(0, 16).replace('T', ' ')} (${state.history.length} Runden)`, token, fetchFn);
}

// The push subscription for the daily reminder. The GitHub job "Erinnerung" reads it from here.
export const PUSH_FILE = 'push.json';
// zeiten: { morgen: 8, abend: 20 }, full hours in Berlin time, null = off.
export function savePush(subscription, zeiten, token, fetchFn = fetch, now = new Date()) {
  return putFile(PUSH_FILE, JSON.stringify({ savedAt: now.toISOString(), zeiten, subscription }, null, 1),
    `Erinnerung: morgens ${zeiten.morgen ?? 'aus'}, abends ${zeiten.abend ?? 'aus'}`, token, fetchFn);
}

// Reads stand.json back, e.g. on a new iPhone. Returns the parsed state.
export async function pull(token, fetchFn = fetch) {
  const r = await call(fetchFn, `${API}/contents/${FILE}`, { headers: headers(token) });
  if (r.status === 404) throw new Error('Auf GitHub liegt noch kein Stand.');
  if (!r.ok) throw new Error(errorText(r.status));
  return parseBackup(fromBase64((await r.json()).content));
}
