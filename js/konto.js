// The account: signing in with a code from an e-mail, and keeping the learning state in the account.
// The key below is public by design. What a user may read or write is decided by the database (tools/konten).
// Recordings never come here: they are not part of the state.
import { migrate } from './store.js';

export const KONTO_KEY = 'ika-deutsch-konto';
export const BASE = 'https://xsjlpgnfreffqnolndob.supabase.co';
const KEY = 'sb_publishable_Au5eiLtSEhnjHa3KkmIpDQ_bX-8PIbD';
const CODE_LIFE = 60 * 60 * 1000;   // how long the code screen waits for a code

// owner: whose learning state is on this device. It stays after signing out, so that the next person
// who signs in here never gets a stranger's progress uploaded into the own account.
// rev: the version in the account this device last saw.
// device: written into every upload. If the newest version came from this very device, there is no conflict,
// only an answer that got lost on the way.
export function emptyKonto() {
  return { access: '', refresh: '', expiresAt: 0, userId: '', email: '', name: '', owner: '', rev: 0, dirty: false, device: '', lastPush: null, lastError: null, waiting: null, invite: '', karte: '', freunde: null };
}
export function loadKonto(storage = globalThis.localStorage) {
  try { return { ...emptyKonto(), ...JSON.parse(storage.getItem(KONTO_KEY) || '{}') }; }
  catch (_) { return emptyKonto(); }
}
export function saveKonto(k, storage = globalThis.localStorage) { storage.setItem(KONTO_KEY, JSON.stringify(k)); }

export const signedIn = k => !!k.refresh;
// The AI check is only open for accounts that carry the mark from tools/konten/03-ki.sql. The server checks it again.
export function kiFrei(k) {
  if (!signedIn(k)) return false;
  try { return JSON.parse(atob(k.access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).app_metadata?.ki === true; }
  catch (_) { return false; }
}
// iOS may close the app while the code is being looked up in the mail app. The address is kept for that.
export const waitingFor = (k, now = Date.now()) => !signedIn(k) && k.waiting && now - k.waiting.at < CODE_LIFE ? k.waiting.email : '';
export const signOut = k => ({ ...emptyKonto(), owner: k.owner, rev: k.rev, dirty: k.dirty, device: k.device });

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const cleanMail = s => s.trim().toLowerCase();
export const cleanCode = s => s.replace(/\D/g, '');
// Two codes exist: the invitation (10 characters) and the one from the mail (digits only, shorter).
// Typed into the wrong field, the app says so instead of just "wrong".
const bare = s => s.replace(/[\s-]/g, '');
export const looksLikeInvite = s => /[a-z]/i.test(bare(s)) || bare(s).length === 10;
export const looksLikeMailCode = s => /^\d{6,9}$/.test(bare(s));
export const RESEND_WAIT = 60;   // seconds, Supabase refuses a second mail to the same address before that
// next: from when on a new mail can be requested.
export const waitFor = (email, seconds = RESEND_WAIT, now = Date.now()) => ({ email, at: now, next: now + seconds * 1000 });
export const resendIn = (k, now = Date.now()) => Math.min(RESEND_WAIT, Math.max(0, Math.ceil(((k.waiting?.next || 0) - now) / 1000)));
export const cleanName = s => s.replace(/\s+/g, ' ').trim().slice(0, 30);

export function errorText(status, code = '') {
  if (status === 0) return 'Kein Internet. Versuch es gleich noch mal.';
  if (code === 'otp_expired') return 'Der Code stimmt nicht oder ist abgelaufen.';
  if (code === 'over_email_send_rate_limit' || status === 429) return 'Zu viele Versuche. Warte kurz und versuch es dann noch mal.';
  if (code === 'validation_failed' || code === 'email_address_invalid') return 'Diese E-Mail-Adresse stimmt nicht.';
  if (code === 'signup_disabled' || code === 'otp_disabled') return 'Für diese Adresse gibt es noch kein Konto.';
  if (code === 'einladung_ungueltig') return 'Der Einladungscode stimmt nicht oder ist abgelaufen.';
  if (code === 'voll') return 'Gerade sind keine Plätze frei.';
  return `Das hat nicht geklappt (Fehler ${status}). Versuch es später noch mal.`;
}

async function http(fetchFn, method, path, { token, body, prefer } = {}) {
  try {
    const r = await fetchFn(BASE + path, {
      method,
      headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(prefer ? { Prefer: prefer } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data = await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, data, code: data?.code === 'P0001' ? data.message : data?.error_code || data?.code || '' };
  } catch (e) { return { ok: false, status: 0, data: null, code: '', net: String(e?.message || e) }; }
}

/* ---------- signing in ---------- */

// Without an invitation only existing accounts get a code. neu: this address has no account yet.
// zuFrueh: seconds until the next mail to this address. It means that a mail went out just before, and its code is still valid.
// The limit for the whole project has the same error code but no seconds, then there is no mail to wait for.
export async function sendCode(email, invite = '', fetchFn = fetch) {
  const r = await http(fetchFn, 'POST', '/auth/v1/otp', { body: invite ? { email, create_user: true, data: { einladung: invite } } : { email, create_user: false } });
  const zuFrueh = r.status === 429 ? +(/after (\d+) second/.exec(r.data?.msg || r.data?.message || '')?.[1] || 0) : 0;
  return r.ok ? { ok: true } : { ok: false, neu: !invite && r.code === 'otp_disabled', zuFrueh, error: errorText(r.status, r.code) };
}

const session = (d, now) => ({ access: d.access_token, refresh: d.refresh_token, expiresAt: now + (d.expires_in || 3600) * 1000 });

export async function verify(k, email, code, fetchFn = fetch, now = Date.now()) {
  const r = await http(fetchFn, 'POST', '/auth/v1/verify', { body: { type: 'email', email, token: code } });
  if (!r.ok || !r.data?.access_token) return { ok: false, error: errorText(r.status, r.code) };
  return { ok: true, konto: { ...k, ...session(r.data, now), userId: r.data.user.id, email, waiting: null, lastError: null } };
}

// A box around the account, because the tokens change while requests are running.
// box = { get(), set(konto) }. Only one refresh at a time: a refresh token works once.
let refreshing = null;
async function refresh(box, fetchFn) {
  refreshing ||= (async () => {
    const r = await http(fetchFn, 'POST', '/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: box.get().refresh } });
    if (r.ok && r.data?.access_token) box.set({ ...box.get(), ...session(r.data, Date.now()) });
    else if (r.status === 400 || r.status === 401 || r.status === 403) box.set({ ...signOut(box.get()), lastError: 'Bitte melde dich neu an.' });
    return r.ok ? 200 : r.status;
  })().finally(() => { refreshing = null; });
  return refreshing;
}

async function call(box, method, path, opts = {}, fetchFn = fetch) {
  if (box.get().expiresAt - Date.now() < 60000) {
    const s = await refresh(box, fetchFn);
    if (s !== 200) return { ok: false, status: s, data: null, code: '' };
  }
  const r = await http(fetchFn, method, path, { ...opts, token: box.get().access });
  // A wrong clock on the device hides an expired token. One refresh settles it.
  if (r.status !== 401 || await refresh(box, fetchFn) !== 200) return r;
  return http(fetchFn, method, path, { ...opts, token: box.get().access });
}

// The recording goes to the server function, which hands it to Gemini and does not keep it.
// Two requests (write down, then judge), because Safari gives up on one request after about 60 s.
// A request that fails without an answer is tried once more. step(name) tells the screen what runs.
export const MAX_UPLOAD = 8 * 1024 * 1024;   // same as MAX_BYTES on the server
// faden: { frage, schritte }, the question and the steps the talk should have. The answer then says which were there.
export async function checkGrammar(box, blob, fetchFn = fetch, step = () => {}, faden = {}) {
  // Without an answer the message says where and when it broke off, so that a screenshot shows the cause.
  let n = 0, t0 = Date.now();
  const where = r => ` (Schritt ${n}, nach ${Math.round((Date.now() - t0) / 1000)} s${r.net ? `: ${r.net}` : ''})`;
  const fail = r => ({ ok: false, error: r.data?.error || r.data?.message || (r.status === 0 ? 'Der Server hat nicht rechtzeitig geantwortet. Versuch es gleich noch einmal.' + where(r) : errorText(r.status, r.code)) });
  const twice = async (path, opts) => { n++; t0 = Date.now(); const r = await call(box, 'POST', path, opts, fetchFn); return r.status === 0 ? call(box, 'POST', path, opts, fetchFn) : r; };
  if (blob.size > MAX_UPLOAD) return { ok: false, error: `Die Aufnahme ist zu groß für die Prüfung (${Math.round(blob.size / 1000)} KB, höchstens ${MAX_UPLOAD / 1000} KB).` };
  const mime = (blob.type || 'audio/mp4').split(';')[0];
  step('hoeren');
  // 1. The server opens an upload link at Google. 2. The recording goes straight there: uploads
  // through Supabase hang above about 450 KB. 3. The server lets Gemini write down that file.
  const s = await twice('/functions/v1/grammatik?schritt=start', { body: { size: blob.size, mime } });
  if (!s.ok || typeof s.data?.upload !== 'string') return fail(s);
  let datei;
  try {
    const u = await fetchFn(s.data.upload, { method: 'POST', headers: { 'X-Goog-Upload-Command': 'upload, finalize', 'X-Goog-Upload-Offset': '0', 'Content-Type': mime }, body: blob });
    datei = (await u.json().catch(() => null))?.file?.name;
    if (!u.ok || !datei) return { ok: false, error: `Das Hochladen hat nicht geklappt (Fehler ${u.status}).` };
  } catch (e) { return fail({ status: 0, net: String(e?.message || e) }); }
  const a = await twice('/functions/v1/grammatik?schritt=hoeren', { body: { datei, mime } });
  if (!a.ok || typeof a.data?.transkript !== 'string') return fail(a);
  step('pruefen');
  const b = await twice('/functions/v1/grammatik?schritt=pruefen', { body: { text: a.data.transkript, ...faden } });
  if (!b.ok || !Array.isArray(b.data?.fehler)) return { ...fail(b), transkript: a.data.transkript };
  return { ok: true, transkript: a.data.transkript, fehler: b.data.fehler, ...(b.data.faden ? { faden: b.data.faden } : {}) };
}

// Second look at the errors plus new sentences for the real ones. Answer: one entry per error.
export async function fetchExercises(box, fehler, fetchFn = fetch) {
  const r = await call(box, 'POST', '/functions/v1/grammatik?schritt=ueben', { body: { fehler } }, fetchFn);
  return r.ok && Array.isArray(r.data?.liste) ? { ok: true, liste: r.data.liste } : { ok: false, error: r.data?.error || errorText(r.status, r.code) };
}

export async function endSession(box, fetchFn = fetch) { await call(box, 'POST', '/auth/v1/logout?scope=local', {}, fetchFn); }

/* ---------- name ---------- */

export async function fetchName(box, fetchFn = fetch) {
  const r = await call(box, 'GET', '/rest/v1/profil?select=name', {}, fetchFn);
  return r.ok ? { ok: true, name: r.data[0]?.name || '' } : { ok: false, error: errorText(r.status, r.code) };
}
export async function saveName(box, name, fetchFn = fetch) {
  const r = await call(box, 'POST', '/rest/v1/profil?on_conflict=user_id', { body: { user_id: box.get().userId, name }, prefer: 'resolution=merge-duplicates' }, fetchFn);
  return r.ok ? { ok: true } : { ok: false, error: errorText(r.status, r.code) };
}

export async function deleteAccount(box, fetchFn = fetch) {
  const r = await call(box, 'POST', '/rest/v1/rpc/konto_loeschen', { body: {} }, fetchFn);
  return r.ok ? { ok: true } : { ok: false, error: errorText(r.status, r.code) };
}

/* ---------- friends ---------- */

const rpc = async (box, name, body, fetchFn) => {
  const r = await call(box, 'POST', `/rest/v1/rpc/${name}`, { body }, fetchFn);
  return r.ok ? { ok: true, data: r.data } : { ok: false, error: errorText(r.status, r.code) };
};
export const fetchFreunde = (box, fetchFn = fetch) => rpc(box, 'freunde', {}, fetchFn);
export const fetchInvite = (box, neu = false, fetchFn = fetch) => rpc(box, 'meine_einladung', { neu }, fetchFn);
export const askFriend = (box, code, fetchFn = fetch) => rpc(box, 'freund_anfragen', { einladungscode: code }, fetchFn);
export const confirmFriend = (box, wer, fetchFn = fetch) => rpc(box, 'freund_bestaetigen', { wer }, fetchFn);
export const removeFriend = (box, wer, fetchFn = fetch) => rpc(box, 'freund_entfernen', { wer }, fetchFn);
export async function saveKarte(box, daten, fetchFn = fetch) {
  const r = await call(box, 'POST', '/rest/v1/karte?on_conflict=user_id', { body: { user_id: box.get().userId, daten }, prefer: 'resolution=merge-duplicates' }, fetchFn);
  return r.ok ? { ok: true } : { ok: false, error: errorText(r.status, r.code) };
}

/* ---------- learning state ---------- */

// A round in progress belongs to the device it runs on.
export const forAccount = (state, device) => ({ ...state, current: null, device });
export function fromAccount(raw) { const { device, ...s } = raw; return migrate(s); }

export const isEmpty = s => !s.history.length && !s.cards.length && !Object.keys(s.practice || {}).length && !Object.keys(s.progress || {}).length;

export async function fetchStand(box, fetchFn = fetch) {
  const r = await call(box, 'GET', '/rest/v1/stand?select=state,rev', {}, fetchFn);
  if (!r.ok) return { ok: false, error: errorText(r.status, r.code) };
  const row = r.data[0];
  return { ok: true, rev: row?.rev || 0, device: row?.state.device || '', state: row ? fromAccount(row.state) : null };
}
export async function fetchRev(box, fetchFn = fetch) {
  const r = await call(box, 'GET', '/rest/v1/stand?select=rev', {}, fetchFn);
  return r.ok ? { ok: true, rev: r.data[0]?.rev || 0 } : { ok: false, error: errorText(r.status, r.code) };
}

// Writes only if the account still has the version this device knows. Otherwise another device was faster.
async function write(box, state, rev, fetchFn) {
  const body = { state: forAccount(state, box.get().device), rev: rev + 1 }, prefer = 'return=representation';
  const r = rev
    ? await call(box, 'PATCH', `/rest/v1/stand?user_id=eq.${box.get().userId}&rev=eq.${rev}&select=rev`, { body, prefer }, fetchFn)
    : await call(box, 'POST', '/rest/v1/stand?select=rev', { body, prefer }, fetchFn);
  if (r.ok && r.data?.length) return { ok: true, rev: rev + 1 };
  if (r.ok || r.status === 409) return { ok: false, conflict: true };
  return { ok: false, error: errorText(r.status, r.code) };
}

export async function push(box, state, fetchFn = fetch) {
  const r = await write(box, state, box.get().rev, fetchFn);
  if (!r.conflict) return r;
  const there = await fetchStand(box, fetchFn);
  if (!there.ok) return there;
  if (!there.state || there.device === box.get().device) return write(box, state, there.rev, fetchFn);
  return { ok: false, conflict: there };
}

// What happens to the two states right after signing in:
// hochladen = this device wins, laden = the account wins, leer = start fresh, fragen = the user decides.
export function afterSignIn(local, there, k) {
  // A state without owner was made before there were accounts and belongs to whoever signs in first.
  if (k.owner && k.owner !== k.userId) return there.state ? 'laden' : 'leer';
  if (!there.state) return 'hochladen';
  if (isEmpty(local)) return 'laden';
  if (k.owner && (there.device === k.device || there.rev === k.rev)) return 'hochladen';
  if (k.owner && !k.dirty) return 'laden';
  return 'fragen';
}
