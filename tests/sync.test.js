// Run: deno test tests/
import { assertEquals, assertRejects } from 'jsr:@std/assert@1';
import * as Y from '../js/sync.js';
import * as S from '../js/store.js';

// Minimal fake of the GitHub contents API, enough to check what push/pull send.
function fakeGitHub({ status = {}, sha = null, content = null, push = true } = {}) {
  const calls = [];
  const res = (code, body) => ({ ok: code >= 200 && code < 300, status: code, json: async () => body });
  const fn = async (url, opts = {}) => {
    const method = opts.method || 'GET';
    calls.push({ url, method, body: opts.body ? JSON.parse(opts.body) : null, auth: opts.headers?.Authorization });
    const key = `${method} ${url.endsWith('stand.json') ? 'file' : 'repo'}`;
    if (status[key]) return res(status[key], {});
    if (key === 'GET repo') return res(200, { permissions: { push } });
    if (key === 'GET file') return sha ? res(200, { sha, content }) : res(404, {});
    return res(201, {});
  };
  return { fn, calls };
}

Deno.test('base64 round trip keeps umlauts', () => {
  const t = 'Übung: schön, groß, Ärger ✓';
  assertEquals(Y.fromBase64(Y.toBase64(t)), t);
});

Deno.test('token is never part of a backup', () => {
  const cfg = { ...Y.emptySync(), token: 'github_pat_SECRET' };
  const store = new Map();
  const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  Y.saveSync(cfg, storage);
  S.save(S.emptyState(), storage);
  assertEquals(S.toBackup(S.load(storage)).includes('SECRET'), false);
  assertEquals(Y.loadSync(storage).token, 'github_pat_SECRET');
});

Deno.test('push creates the file when none exists (no sha)', async () => {
  const gh = fakeGitHub();
  const r = await Y.push(S.emptyState(), 'tok', gh.fn, new Date('2026-12-14T15:00:00Z'));
  assertEquals(r.ok, true);
  const put = gh.calls.find(c => c.method === 'PUT');
  assertEquals(put.body.sha, undefined);
  assertEquals(put.auth, 'Bearer tok');
  assertEquals(S.parseBackup(Y.fromBase64(put.body.content)).history, []);
});

Deno.test('push sends the existing sha when updating', async () => {
  const gh = fakeGitHub({ sha: 'abc123' });
  await Y.push(S.emptyState(), 'tok', gh.fn);
  assertEquals(gh.calls.find(c => c.method === 'PUT').body.sha, 'abc123');
});

Deno.test('push retries once on conflict, then gives up with a message', async () => {
  const gh = fakeGitHub({ sha: 'x', status: { 'PUT file': 409 } });
  const r = await Y.push(S.emptyState(), 'tok', gh.fn);
  assertEquals(r.ok, false);
  assertEquals(gh.calls.filter(c => c.method === 'PUT').length, 2);
});

Deno.test('bad token gives a clear German error', async () => {
  const gh = fakeGitHub({ status: { 'GET file': 401 } });
  const r = await Y.push(S.emptyState(), 'tok', gh.fn);
  assertEquals(r.error, Y.errorText(401));
});

Deno.test('no network is reported, not thrown', async () => {
  const r = await Y.push(S.emptyState(), 'tok', async () => { throw new TypeError('offline'); });
  assertEquals(r, { ok: false, error: Y.errorText(0) });
});

Deno.test('testToken needs write access', async () => {
  assertEquals((await Y.testToken('t', fakeGitHub({ push: true }).fn)).ok, true);
  assertEquals((await Y.testToken('t', fakeGitHub({ push: false }).fn)).ok, false);
});

Deno.test('pull reads back what push wrote', async () => {
  let s = S.emptyState();
  s = { ...s, history: [{ date: '2026-12-14', minutes: 5, startedAt: 1, endedAt: 2, blocks: [] }] };
  const content = Y.toBase64(S.toBackup(s));
  const back = await Y.pull('t', fakeGitHub({ sha: 'a', content }).fn);
  assertEquals(back.history.length, 1);
  await assertRejects(() => Y.pull('t', fakeGitHub().fn), Error, 'noch kein Stand');
});
