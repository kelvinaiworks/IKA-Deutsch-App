import { assertEquals } from 'jsr:@std/assert@1';
import { cleanSteps, steps, cleanErrors, judge, analyse, fileOk, THEMEN, MODEL_JUDGE } from '../supabase/functions/grammatik/lib.js';
import { TOPICS } from '../js/content/wissen.js';
import * as G from '../js/grammatik.js';
import * as S from '../js/store.js';

globalThis.GRAMMATIK_WAIT = 0;
const T = 'Ich habe mit den Kunde gesprochen. Wir fahren in die Büro.';

Deno.test('every error topic is a topic of the app', () => {
  const ids = new Set(TOPICS.map(t => t.id));
  for (const k of Object.keys(THEMEN)) assertEquals(ids.has(k), true, k);
});

Deno.test('errors not quoted from the transcript, unchanged or doubled are dropped', () => {
  const out = cleanErrors([
    { falsch: 'mit den Kunde', richtig: 'mit dem Kunden', thema: 'artikel-faelle', erklaerung: 'Dativ.' },
    { falsch: 'MIT DEN KUNDE', richtig: 'mit dem Kunden', thema: 'artikel-faelle', erklaerung: 'doppelt' },
    { falsch: 'mit dem Chef', richtig: 'mit dem Chef', thema: 'genus', erklaerung: 'gleich' },
    { falsch: 'von meinen Chef', richtig: 'von meinem Chef', thema: 'praepositionen', erklaerung: 'nicht im Text' },
    { falsch: 'in die Büro', richtig: 'ins Büro', thema: 'erfunden', erklaerung: 'falsches Thema' },
    null,
  ], T);
  assertEquals(out, [{ falsch: 'mit den Kunde', richtig: 'mit dem Kunden', thema: 'artikel-faelle', erklaerung: 'Dativ.' }]);
  assertEquals(cleanErrors('kaputt', T), []);
});

const reply = (status, text) => Promise.resolve(new Response(
  JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status }));

Deno.test('busy Gemini is tried again, then a 503 goes to the app', async () => {
  let calls = 0;
  const busy = () => { calls++; return reply(503, ''); };
  let err;
  try { await judge(T, 'k', busy); } catch (e) { err = e; }
  assertEquals([calls, err.status], [2 * MODEL_JUDGE.length, 503]);
});

Deno.test('analyse: Gemini hears the uploaded file, then the text is judged', async () => {
  const seen = [];
  const fake = (url, init) => {
    const body = JSON.parse(init.body);
    seen.push([url.split('/models/')[1].split(':')[0], init.headers['x-goog-api-key'], body.contents[0].parts[1]?.file_data?.file_uri || null]);
    return seen.length === 1 ? reply(200, T)
      : reply(200, JSON.stringify({ fehler: [{ falsch: 'in die Büro', richtig: 'in das Büro', thema: 'genus', erklaerung: 'Büro ist sächlich.' }] }));
  };
  const r = await analyse('files/abc', 'audio/mp4', 'geheim', fake);
  assertEquals(seen, [['gemini-flash-lite-latest', 'geheim', 'https://generativelanguage.googleapis.com/v1beta/files/abc'], ['gemini-3-flash-preview', 'geheim', null]]);
  assertEquals(r, { transkript: T, fehler: [{ falsch: 'in die Büro', richtig: 'in das Büro', thema: 'genus', erklaerung: 'Büro ist sächlich.' }] });
});

Deno.test('only names of uploaded files are accepted', () => {
  assertEquals(['files/abc-12', 'files/../x', 'https://x', ''].map(fileOk), [true, false, false, false]);
});

import * as G2 from '../js/grammatik.js';

const F = [
  { falsch: 'mit den Kunde', richtig: 'mit dem Kunden', thema: 'artikel-faelle', erklaerung: 'Dativ.' },
  { falsch: 'in die Büro', richtig: 'ins Büro', thema: 'genus', erklaerung: 'sächlich' },
];

Deno.test('recordCheck keeps the errors and word count, not more than MAX_RUNS', () => {
  let g = G2.recordCheck(undefined, { date: '2026-12-22', topic: 'x', transkript: T, fehler: F });
  assertEquals(g.runs[0], { date: '2026-12-22', topic: 'x', words: 11, fehler: F.map(f => ({ ...f, kontext: T })) });
  for (let i = 0; i < G2.MAX_RUNS + 5; i++) g = G2.recordCheck(g, { date: '2026-12-22', transkript: 'a b', fehler: [] });
  assertEquals(g.runs.length, G2.MAX_RUNS);
});

Deno.test('stats count per topic in the window, most first', () => {
  let g = G2.recordCheck(G2.emptyGrammatik(), { date: '2026-11-01', transkript: T, fehler: F });   // too old
  g = G2.recordCheck(g, { date: '2026-12-20', transkript: T, fehler: F });
  g = G2.recordCheck(g, { date: '2026-12-22', transkript: T, fehler: [F[1]] });
  const s = G2.stats(g, '2026-12-22');
  assertEquals([s.runs, s.fehler, s.words, s.per100], [2, 3, 22, 13.6]);
  assertEquals(s.themen.map(t => [t.thema, t.n]), [['genus', 2], ['artikel-faelle', 1]]);
  assertEquals(G2.stats(G2.emptyGrammatik(), '2026-12-22').per100, null);
});

Deno.test('markText escapes and marks each wrong part', () => {
  const esc = s => s.replace(/</g, '&lt;');
  assertEquals(G2.markText('Ich <b> mit den Kunde', [F[0], { falsch: 'fehlt' }], esc), 'Ich &lt;b> <mark>mit den Kunde</mark>');
});

import * as O from '../js/konto.js';

Deno.test('checkGrammar: upload link, recording straight to Google, hear, judge; one retry without answer', async () => {
  let k = { ...O.emptyKonto(), access: 'tok', refresh: 'r', expiresAt: Date.now() + 3600e3 };
  const box = { get: () => k, set: x => { k = x; } };
  const blob = new Blob([new Uint8Array(2000)], { type: 'audio/mp4;codecs=mp4a' });
  const seen = [], steps = [];
  let dropped = false;
  const json = x => Promise.resolve(new Response(JSON.stringify(x)));
  const fake = (url, init) => {
    if (url.startsWith('https://up.example')) { seen.push(['google', init.headers.Authorization, init.headers['X-Goog-Upload-Command'], init.body === blob]); return json({ file: { name: 'files/abc' } }); }
    seen.push([url.split('?')[1], init.headers.Authorization, JSON.parse(init.body)]);
    if (url.endsWith('start')) return json({ upload: 'https://up.example/x?upload_id=1' });
    if (url.endsWith('hoeren')) return json({ transkript: T });
    if (!dropped) { dropped = true; return Promise.reject(new TypeError('Load failed')); }
    return json({ fehler: F });
  };
  const ok = await O.checkGrammar(box, blob, fake, s => steps.push(s));
  assertEquals(seen, [
    ['schritt=start', 'Bearer tok', { size: 2000, mime: 'audio/mp4' }],
    ['google', undefined, 'upload, finalize', true],
    ['schritt=hoeren', 'Bearer tok', { datei: 'files/abc', mime: 'audio/mp4' }],
    ['schritt=pruefen', 'Bearer tok', { text: T }],
    ['schritt=pruefen', 'Bearer tok', { text: T }],
  ]);
  assertEquals([ok, steps], [{ ok: true, transkript: T, fehler: F }, ['hoeren', 'pruefen']]);
  const busy = await O.checkGrammar(box, blob, () => Promise.resolve(new Response(JSON.stringify({ error: 'Gemini ist gerade überlastet.' }), { status: 503 })));
  assertEquals(busy, { ok: false, error: 'Gemini ist gerade überlastet.' });
});

Deno.test('a used-up daily limit moves on to the next model at once', async () => {
  const asked = [];
  const fake = url => { const m = url.split('/models/')[1].split(':')[0]; asked.push(m); return m === 'gemini-3.6-flash' ? reply(200, '{"fehler":[]}') : reply(429, ''); };
  assertEquals(await judge(T, 'k', fake), []);
  assertEquals(asked, ['gemini-3-flash-preview', 'gemini-3.6-flash']);
});

Deno.test('checkGrammar does not send a recording that would hang at Supabase', async () => {
  let k = { ...O.emptyKonto(), access: 'tok', refresh: 'r', expiresAt: Date.now() + 3600e3 };
  const box = { get: () => k, set: x => { k = x; } };
  let sent = 0;
  const r = await O.checkGrammar(box, new Blob([new Uint8Array(O.MAX_UPLOAD + 1)], { type: 'audio/mp4' }), () => { sent++; });
  assertEquals([r.ok, sent, r.error.includes('zu groß')], [false, 0, true]);
});

import { startUpload } from '../supabase/functions/grammatik/lib.js';
Deno.test('the upload link is opened for the origin of the app', async () => {
  let h;
  const url = await startUpload(5000, 'audio/mp4', 'k', (u, init) => { h = init.headers; return Promise.resolve(new Response('{}', { headers: { 'x-goog-upload-url': 'https://up/x' } })); }, 'https://kelvinaiworks.github.io');
  assertEquals([url, h.Origin, h['X-Goog-Upload-Header-Content-Length']], ['https://up/x', 'https://kelvinaiworks.github.io', '5000']);
});

Deno.test('recordings may only be sent after a clear yes, and the answer survives the account', () => {
  for (const s of [undefined, {}, { ki: null }, { ki: false }, { ki: 'true' }, { ki: 1 }]) assertEquals(G.kiErlaubt(s), false);
  assertEquals(G.kiErlaubt({ ki: true }), true);
  assertEquals([{}, { ki: null }, { ki: false }, { ki: true }].map(G.kiOffen), [true, true, false, false]);
  for (const ki of [true, false]) assertEquals(O.fromAccount(O.forAccount({ ...S.emptyState(), settings: { lastMinutes: 15, ki } }, 'd')).settings.ki, ki);
});

/* ---------- exercises from the errors ---------- */

import { cleanItem, exercises } from '../supabase/functions/grammatik/lib.js';
import * as GU from '../js/grammatik.js';
import { itemById, setOwnItems } from '../js/drill.js';

const S1 = { s: 'Ich spreche mit ___ Chef.', o: ['der', 'den', 'dem'], a: 'dem', e: 'mit will Dativ.' };
const S2 = { s: 'Er lernt an ___ Hochschule.', o: ['die', 'der', 'den'], a: 'der', e: 'Wo? Dativ.' };
const ERR = [{ falsch: 'mit den Kunde', richtig: 'mit dem Kunden', thema: 'artikel-faelle', erklaerung: 'x' }, { falsch: 'zwei mögliche', richtig: 'zwei möglichen', thema: 'adjektive', erklaerung: 'y' }];

Deno.test('an exercise needs one gap, its answer among different options, and no markup', () => {
  assertEquals(cleanItem(S1), S1);
  for (const bad of [{ s: 'Ohne Lücke.' }, { s: '___ und ___.' }, { a: 'des' }, { o: ['dem', 'Dem'] }, { o: ['dem'] }, { e: '' }, { s: '<b>___</b>' }, { o: 'dem' }])
    assertEquals(cleanItem({ ...S1, ...bad }), null);
});

Deno.test('only sentences the second model solves with exactly this answer are kept', async () => {
  const reply = o => Promise.resolve(new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] })));
  let n = 0;
  const f = () => reply(n++ ? { liste: [{ nr: 0, richtig: ['dem'], natuerlich: true }, { nr: 1, richtig: ['der', 'die'], natuerlich: true }, { nr: 2, richtig: ['dem'], natuerlich: false }] }
    : { liste: [{ nr: 0, echt: true, saetze: [S1, S2, S1] }, { nr: 1, echt: false, saetze: [S1] }] });
  assertEquals(await exercises([...ERR, ERR[0]], 'k', f), [{ echt: true, uebungen: [S1] }, { echt: false, uebungen: [] }, { echt: null, uebungen: [] }]);
});

Deno.test('false alarms leave the list, real errors bring sentences that the review finds again', () => {
  let g = GU.recordCheck(null, { date: '2026-12-22', topic: 'c1', transkript: 'Ich war mit den Kunde essen, es gibt zwei mögliche Stellen.', fehler: ERR });
  assertEquals(GU.openErrors(g).length, 2);
  g = GU.applyExercises(g, ERR, [{ echt: true, uebungen: [S1, S2] }, { echt: false, uebungen: [] }]);
  assertEquals([g.runs[0].fehler.map(f => f.falsch), GU.openErrors(g).length], [['mit den Kunde'], 0]);
  g = GU.applyExercises(g, ERR.slice(0, 1), [{ echt: true, uebungen: [S1] }]);
  assertEquals(g.ueb.length, 2);
  setOwnItems(() => GU.ownItems(g));
  const it = GU.ownDrill(g)[0];
  assertEquals([itemById(it.id).a, itemById('gram-x'), it.t, it.thema], [it.a, null, 'c', 'artikel-faelle']);
  g = GU.recordPractice(g, [it]);
  assertEquals(GU.ownDrill(g)[0].id !== it.id, true);
  setOwnItems(() => []);
});

Deno.test('no verdict from the server changes nothing', () => {
  const g = GU.recordCheck(null, { date: '2026-12-22', topic: 'c1', transkript: '', fehler: ERR });
  assertEquals(GU.openErrors(GU.applyExercises(g, ERR, [{ echt: null, uebungen: [] }])).length, 2);
});

Deno.test('the context keeps whole words around the error', () => {
  assertEquals(GU.context('Gestern war ich lange mit den Kunde essen im Lokal.', 'mit den Kunde', 10), 'lange mit den Kunde essen im');
});

const REDE = 'Also, Gemeinschaft ist mir wichtig. Zum Beispiel hat mein Hauskreis mich angerufen!';

Deno.test('steps: only a quote that was really said proves a step, invented ones are unsure', () => {
  const raw = { schritte: [{ nr: 0, status: 'da', beleg: 'gemeinschaft ist mir "wichtig"' }, { nr: 1, status: 'da', beleg: 'weil man voneinander lernt' }, { nr: 2, status: 'kurz', beleg: 'Zum Beispiel, hat mein Hauskreis' }, { nr: 3, status: 'fehlt', beleg: 'egal' }], tipp: 'Sag auch den Grund.' };
  const r = cleanSteps(raw, REDE, 4);
  assertEquals(r.schritte.map(s => s.status), ['da', 'unklar', 'kurz', 'fehlt']);
  assertEquals([r.schritte[0].beleg, r.schritte[3].beleg, r.tipp], ['gemeinschaft ist mir wichtig', '', 'Sag auch den Grund.']);
  assertEquals(cleanSteps({ ...raw, tipp: '<img src=x>' }, REDE, 4).tipp, '');
  assertEquals(cleanSteps({ ...raw, tipp: 'Sprich flüssiger.' }, REDE, 1).tipp, '');   // all said: no invented advice
  assertEquals(cleanSteps({ schritte: [{ nr: 0, status: 'da', beleg: 'ein' }] }, REDE, 1), null);   // part of a word is no quote
  for (const x of [null, {}, { schritte: 'x' }, { schritte: [null] }]) assertEquals(cleanSteps(x, REDE, 4), null);
});

Deno.test('steps: nothing to check asks nobody, a broken answer is no result', async () => {
  let n = 0;
  const fake = answer => () => { n++; return Promise.resolve(new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: answer }] } }] }))); };
  assertEquals([await steps('', 'f', ['a'], 'k', fake('{}')), await steps(REDE, 'f', [], 'k', fake('{}')), n], [null, null, 0]);
  assertEquals(await steps(REDE, 'f', ['a'], 'k', fake('kein json')), null);
  assertEquals((await steps(REDE, 'f', ['a'], 'k', fake('{"schritte":[{"nr":0,"status":"fehlt","beleg":""}],"tipp":"x"}'))).schritte, [{ status: 'fehlt', beleg: '' }]);
});

Deno.test('checkGrammar sends the question and steps and hands back what was found', async () => {
  let k = { ...O.emptyKonto(), access: 'tok', refresh: 'r', expiresAt: Date.now() + 3600e3 }, body;
  const box = { get: () => k, set: x => { k = x; } }, faden = { schritte: [{ status: 'da', beleg: 'x' }], tipp: '' };
  const fake = (url, init) => {
    if (url.endsWith('pruefen')) body = JSON.parse(init.body);
    return Promise.resolve(new Response(JSON.stringify({ upload: 'https://up.example/x', file: { name: 'files/a' }, transkript: REDE, fehler: [], faden })));
  };
  const r = await O.checkGrammar(box, new Blob([new Uint8Array(2000)]), fake, () => {}, { frage: 'Warum?', schritte: ['Punkt'] });
  assertEquals([body, r.faden], [{ text: REDE, frage: 'Warum?', schritte: ['Punkt'] }, faden]);
});
