// Run: deno test tests/
import { assert, assertEquals } from 'jsr:@std/assert@1';
import * as O from '../js/konto.js';
import * as S from '../js/store.js';

const HOUR = 3600e3;
const user = { access: 'a', refresh: 'r', expiresAt: Date.now() + HOUR, userId: 'u1', owner: 'u1', device: 'handy' };
const boxOf = (k = {}) => { let v = { ...O.emptyKonto(), ...user, ...k }; return { get: () => v, set: n => { v = n; } }; };
const res = (status, data) => ({ ok: status < 300, status, json: async () => data });
const practised = n => ({ ...S.emptyState(), practice: { '2026-12-22': n } });

// A tiny account server: one row, version check like in the database.
function server({ row = null, loseAnswer = 0, offline = false, tokenStatus = 200, reject = 0 } = {}) {
  const s = { row, calls: [], refreshes: 0 };
  s.fn = async (url, o) => {
    s.calls.push(`${o.method} ${url.replace(O.BASE, '')}`);
    if (offline) throw new Error('offline');
    if (url.includes('/token')) { s.refreshes++; return res(tokenStatus, tokenStatus === 200 ? { access_token: 'a2', refresh_token: 'r2', expires_in: 3600 } : {}); }
    if (reject-- > 0) return res(401, {});
    if (o.method === 'GET') return res(200, s.row ? [s.row] : []);
    const body = JSON.parse(o.body);
    if (o.method === 'POST' && s.row) return res(409, { code: '23505' });
    if (o.method === 'PATCH' && s.row?.rev !== +url.match(/rev=eq\.(\d+)/)[1]) return res(200, []);
    s.row = body;
    if (loseAnswer-- > 0) throw new Error('lost');
    return res(200, [{ rev: body.rev }]);
  };
  return s;
}

Deno.test('first upload, then updates count the version up', async () => {
  const s = server(), box = boxOf();
  assertEquals(await O.push(box, practised(1), s.fn), { ok: true, rev: 1 });
  box.set({ ...box.get(), rev: 1 });
  assertEquals((await O.push(box, practised(2), s.fn)).rev, 2);
  assertEquals(s.row.state.practice, { '2026-12-22': 2 });
});

Deno.test('a round in progress stays on the device, the device mark does not reach the state', async () => {
  const s = server(), box = boxOf();
  await O.push(box, { ...practised(5), current: { index: 0 } }, s.fn);
  assertEquals(s.row.state.current, null);
  const back = await O.fetchStand(box, s.fn);
  assertEquals([back.rev, back.device, 'device' in back.state, back.state.practice['2026-12-22']], [1, 'handy', false, 5]);
});

Deno.test('a newer version from another device is a conflict and is not overwritten', async () => {
  const s = server({ row: { rev: 4, state: { ...practised(9), device: 'tablet' } } });
  const r = await O.push(boxOf({ rev: 3 }), practised(1), s.fn);
  assertEquals([r.ok, r.conflict.rev, s.row.state.practice['2026-12-22']], [false, 4, 9]);
});

Deno.test('a lost answer is no conflict, even twice and after being offline', async () => {
  const s = server({ loseAnswer: 2 }), box = boxOf();
  assertEquals((await O.push(box, practised(1), s.fn)).ok, false);
  assertEquals((await O.push(box, practised(2), s.fn)).ok, false);
  const off = server({ offline: true });
  assertEquals((await O.push(box, practised(3), off.fn)).error, O.errorText(0));
  assertEquals((await O.push(box, practised(4), s.fn)).ok, true);
  assertEquals(s.row.state.practice['2026-12-22'], 4);
});

Deno.test('an expired token is refreshed once, also for two calls at the same time', async () => {
  const s = server({ row: { rev: 1, state: practised(1) } }), box = boxOf({ expiresAt: 0 });
  await Promise.all([O.fetchRev(box, s.fn), O.fetchStand(box, s.fn)]);
  assertEquals([s.refreshes, box.get().refresh], [1, 'r2']);
  const wrongClock = server({ reject: 1 }), b2 = boxOf();
  assertEquals((await O.fetchRev(b2, wrongClock.fn)).ok, true);
});

Deno.test('a rejected session signs out, a missing connection does not', async () => {
  const gone = boxOf({ expiresAt: 0, rev: 7, dirty: true });
  await O.fetchRev(gone, server({ tokenStatus: 400 }).fn);
  assertEquals([O.signedIn(gone.get()), gone.get().owner, gone.get().rev, gone.get().dirty, gone.get().device], [false, 'u1', 7, true, 'handy']);
  for (const o of [{ offline: true }, { tokenStatus: 503 }]) {
    const b = boxOf({ expiresAt: 0 });
    await O.fetchRev(b, server(o).fn);
    assert(O.signedIn(b.get()));
  }
});

Deno.test('after signing in: which learning state wins', () => {
  const here = practised(60), there = { rev: 3, device: 'tablet', state: practised(90) }, none = { rev: 0, device: '', state: null };
  const k = { ...O.emptyKonto(), ...user };
  const now = (local, t, x) => O.afterSignIn(local, t, { ...k, ...x });
  assertEquals(now(here, none, { owner: '' }), 'hochladen');              // Kelvin's existing progress
  assertEquals(now(S.emptyState(), there, { owner: '' }), 'laden');       // new phone
  assertEquals(now(here, there, { owner: '' }), 'fragen');
  assertEquals(now(here, none, { owner: 'u2' }), 'leer');                 // a friend signs in on the same phone
  assertEquals(now(here, there, { owner: 'u2' }), 'laden');
  assertEquals(now(here, there, { rev: 3, dirty: true }), 'hochladen');
  assertEquals(now(here, there, { rev: 2, dirty: false }), 'laden');
  assertEquals(now(here, there, { rev: 2, dirty: true }), 'fragen');
});

Deno.test('code screen survives a restart, but not forever', () => {
  const k = { ...O.emptyKonto(), waiting: { email: 'a@b.de', at: 1000 } };
  assertEquals([O.waitingFor(k, 2000), O.waitingFor(k, 1000 + HOUR)], ['a@b.de', '']);
  assertEquals(O.waitingFor({ ...k, refresh: 'r' }, 2000), '');
});

Deno.test('input is cleaned and names cannot carry HTML', () => {
  assertEquals([O.cleanCode(' 123 456 '), O.cleanMail(' A@B.de '), O.cleanName('  Ka   rl ')], ['123456', 'a@b.de', 'Ka rl']);
  assertEquals(O.esc('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
});

Deno.test('without an invitation no account is created, and errors of the database are readable', async () => {
  const sent = [];
  const fn = (status, data) => async (_, o) => { sent.push(JSON.parse(o.body)); return res(status, data); };
  assertEquals((await O.sendCode('a@b.de', '', fn(422, { code: 422, error_code: 'otp_disabled' }))).neu, true);
  assertEquals(sent[0], { email: 'a@b.de', create_user: false });
  const bad = await O.sendCode('a@b.de', 'FFFFF00000', fn(500, { code: 'P0001', message: 'einladung_ungueltig' }));
  assertEquals([bad.neu, bad.error], [false, 'Der Einladungscode stimmt nicht oder ist abgelaufen.']);
  assertEquals(sent[1].data, { einladung: 'FFFFF00000' });
});

Deno.test('the AI check is only open with the mark in the token', () => {
  const k = claims => ({ ...user, access: `h.${btoa(JSON.stringify(claims)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.s` });
  assertEquals(O.kiFrei(k({ app_metadata: { ki: true } })), true);
  for (const c of [{}, { app_metadata: {} }, { app_metadata: { ki: 'true' } }, { user_metadata: { ki: true } }]) assertEquals(O.kiFrei(k(c)), false);
  assertEquals([O.kiFrei(user), O.kiFrei(O.emptyKonto()), O.kiFrei({ ...k({ app_metadata: { ki: true } }), refresh: '' })], [false, false, false]);
});

Deno.test('asked again too early: the code from the last mail is still valid, only the project limit is a dead end', async () => {
  const fn = msg => async () => res(429, { code: 429, error_code: 'over_email_send_rate_limit', msg });
  assertEquals((await O.sendCode('a@b.de', '', fn('For security purposes, you can only request this after 5 seconds.'))).zuFrueh, 5);
  assertEquals((await O.sendCode('a@b.de', '', fn('email rate limit exceeded'))).zuFrueh, 0);
  const k = { ...O.emptyKonto(), waiting: O.waitFor('a@b.de', undefined, 1000) };
  assertEquals([O.resendIn(k, 1000), O.resendIn(k, 60500), O.resendIn(k, 61000), O.waitingFor(k, 61000)], [60, 1, 0, 'a@b.de']);
  assertEquals(O.resendIn({ waiting: { email: 'a@b.de', at: 1 } }), 0);   // saved by an older version
});

Deno.test('the two codes are told apart', () => {
  assertEquals(['12345-ABCDE', '1234567890', '1234 5678'].map(O.looksLikeInvite), [true, true, false]);
  assertEquals(['12345678', '1234 5678', '12345-67890', '12345-ABCDE'].map(O.looksLikeMailCode), [true, true, false, false]);
});
