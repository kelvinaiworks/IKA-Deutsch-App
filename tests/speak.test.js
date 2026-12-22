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

Deno.test('ladder: a clean full run unlocks the next length, best = fewest fillers per minute', () => {
  const run = (length, fpm, extra = {}) => ({ length, seconds: length, fpm, fillerTotal: fpm, longPauses: 0, date: '2026-12-14', ...extra });
  let r = P.recordRun(null, run(30, 4));
  assertEquals(r.speak.unlocked, 30);           // too many fillers
  r = P.recordRun(r.speak, run(30, 2, { longPauses: 3 }));
  assertEquals(r.speak.unlocked, 30);           // too many long pauses
  assertEquals(r.newBest, true);                // 2 beats 4
  r = P.recordRun(r.speak, run(30, 1, { seconds: 12 }));
  assertEquals(r.speak.unlocked, 30);           // stopped early
  assertEquals(r.speak.best[30].fpm, 2);        // early stop is no best either
  r = P.recordRun(r.speak, run(30, 0));
  assertEquals(r.unlockedNow, 60);
  assertEquals(P.availableLengths(r.speak), [30, 60]);
  r = P.recordRun(r.speak, run(30, 0));
  assertEquals(r.speak.unlocked, 60);           // practicing an old length does not skip ahead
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
