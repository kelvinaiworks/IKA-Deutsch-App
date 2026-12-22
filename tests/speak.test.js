import { assert, assertEquals } from 'jsr:@std/assert@1';
import * as P from '../js/speak.js';

// frames: n quiet (0.002) or loud (0.2) frames of 50 ms
const q = n => Array(n).fill(0.002), l = n => Array(n).fill(0.2);

Deno.test('text: counts words and word fillers, sound fillers apart', () => {
  const a = P.analyseText('Also wir haben halt quasi ähm einen Plan, also eigentlich zwei.');
  assertEquals(a.fillers, { also: 2, halt: 1, quasi: 1, eigentlich: 1 });
  assertEquals(a.fillerCount, 5);
  assertEquals(a.sounds, 1);
  assertEquals(a.words, 10);
  assertEquals(P.analyseText('').words, 0);
});

Deno.test('frames: pauses only between words, short and long counted', () => {
  // 1 s silence, speech, 0.8 s pause, speech, 2 s pause, speech, 1 s silence
  const f = [...q(20), ...l(40), ...q(16), ...l(40), ...q(40), ...l(40), ...q(20)];
  const a = P.analyseFrames(f);
  assertEquals(a.pauses, 2);       // 0.8 s and 2 s
  assertEquals(a.longPauses, 1);   // only 2 s
  assertEquals(a.firstMs, 1000);
  assertEquals(a.lastMs, (20 + 40 + 16 + 40 + 40 + 40) * 50);
  assert(a.speakShare > 0.5 && a.speakShare < 0.6);
});

Deno.test('tempo counts from the first to the last word', () => {
  assertEquals(P.wpm(120, 5000, 65000), 120);
  assertEquals(P.wpm(10, 0, 1000), 0); // too short to say anything
});

Deno.test('summary adds tapped ähm to fillers, per minute', () => {
  const s = P.summarize({ seconds: 60, frames: [...q(10), ...l(1180), ...q(10)], text: 'Also das ist halt gut', ahm: 2 });
  assertEquals(s.fillerTotal, 4);
  assertEquals(s.fpm, 4);
  assertEquals(s.ahm, 2);
  assert(s.transcript);
  assertEquals(P.summarize({ seconds: 30, frames: l(600), text: '', ahm: 0 }).transcript, false);
});

const run = (length, fpm, extra = {}) => ({ length, seconds: length, fpm, fillerTotal: fpm, longPauses: 0, date: '2026-12-14', ...extra });

Deno.test('best = fewest fillers per minute, an early stop is no best', () => {
  let r = P.recordRun(null, run(60, 4));
  r = P.recordRun(r.speak, run(60, 2));
  assertEquals(r.newBest, true);
  r = P.recordRun(r.speak, run(60, 1, { seconds: 12 }));
  assertEquals(r.speak.best[60].fpm, 2);
});

Deno.test('steps: two complete recordings mean less help in this format and the next length', () => {
  const ja = [true, true, true, true], say = (speak, extra = {}) => P.recordSteps(P.recordRun(speak, run(60, 5)).speak, { format: 'mat', length: 60, seconds: 60, hilfe: 1, done: ja, ...extra });
  let r = say(null);
  assertEquals([r.alle, r.stufeNeu, r.unlockedNow, P.stufe(r.speak, 'mat')], [true, null, null, 1]);
  assertEquals(r.speak.runs[0].schritte, ja);
  r = say(r.speak, { done: [true, false, true, true] });      // a missing step counts for nothing, but takes nothing away
  assertEquals([r.alle, P.stufe(r.speak, 'mat'), P.topLength(r.speak)], [false, 1, 60]);
  r = say(r.speak);
  assertEquals([r.stufeNeu, r.unlockedNow], [2, 90]);
  assertEquals([P.stufe(r.speak, 'mat'), P.stufe(r.speak, 'star')], [2, 1]);
  assertEquals(P.availableLengths(r.speak), [60, 90]);
  r = say(say(r.speak, { hilfe: 1 }).speak, { hilfe: 1 });    // extra help on the screen: no higher level
  assertEquals([P.stufe(r.speak, 'mat'), P.topLength(r.speak)], [2, 90]);
  r = say(say(r.speak, { hilfe: 2 }).speak, { hilfe: 2 });
  r = say(say(r.speak, { hilfe: 3 }).speak, { hilfe: 3 });
  assertEquals(P.stufe(r.speak, 'mat'), 3);                   // the top stays the top
});

Deno.test('lengths: an early stop opens nothing, old states with 30 seconds start at 60', () => {
  const ja = [true, true, true, true], o = { format: 'prep', length: 60, hilfe: 1, done: ja };
  let s = { unlocked: 30, runs: [run(30, 1)], best: { 30: { fpm: 1 } } };
  assertEquals([P.topLength(s), P.availableLengths(s)], [60, [60]]);
  s = P.recordSteps(P.recordSteps(s, { ...o, seconds: 30 }).speak, { ...o, seconds: 30 }).speak;
  assertEquals([P.topLength(s), s.best[30].fpm], [60, 1]);
  s = P.recordRun({ unlocked: 90, runs: [], best: {}, faden: { mat: { stufe: 2, n: 1 } }, voll: 1 }, run(90, 0)).speak;
  assertEquals([s.unlocked, s.voll, P.stufe(s, 'mat')], [90, 1, 2]);   // a new run keeps all of it
});

Deno.test('topics: 32 days show 32 different topics, situations alternate', async () => {
  const { THEMEN, topicFor } = await import('../js/content/themen.js');
  const ids = Array.from({ length: THEMEN.length }, (_, d) => topicFor(d).id);
  assertEquals(new Set(ids).size, THEMEN.length);
  assertEquals([0, 1, 2, 3].map(d => topicFor(d).sit), ['uni', 'kunde', 'buehne', 'karriere']);
  assert(!JSON.stringify(THEMEN).includes('—'));
});

Deno.test('every question has a format with four steps, every reading text its own question', async () => {
  const { THEMEN, BOSS_THEMEN } = await import('../js/content/themen.js');
  const { FORMATE, schritte } = await import('../js/content/formate.js');
  const { LESEFRAGEN } = await import('../js/content/lesefragen.js');
  const { TEXTE, LANG } = await import('../js/content/texte.js');
  for (const t of [...THEMEN, ...Object.values(BOSS_THEMEN)]) {
    assert(FORMATE[t.format], t.text);
    assert(t.text.includes('?'), `keine Frage: ${t.text}`);
    if (t.hilfe) assertEquals(t.hilfe.length, 4, t.id);
  }
  for (const f of Object.values(FORMATE)) assertEquals(f.schritte.length, 4);
  assertEquals(new Set(THEMEN.map(t => t.format)).size, 4);
  assertEquals(Object.keys(LESEFRAGEN).sort(), [...TEXTE, ...LANG].map(t => t.id).sort());
  assertEquals(new Set(Object.values(LESEFRAGEN)).size, TEXTE.length + LANG.length);
  for (const q of Object.values(LESEFRAGEN)) assert(q.endsWith('?') && !/[—–]/.test(q), q);
  // Own hints only fit the own format.
  const u1 = THEMEN[0];
  assertEquals(schritte(u1)[0][1], u1.hilfe[0]);
  assertEquals(schritte(u1, 'prep')[0], FORMATE.prep.schritte[0]);
});
