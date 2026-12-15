import { assertEquals } from 'jsr:@std/assert@1';
import * as A from '../js/aloud.js';
import * as R from '../js/reading.js';
import { TEXTE, LANG } from '../js/content/texte.js';

const w = t => R.words(t);
const TEXT = w('Der alte Mann kaufte an Spitzenuniversitäten zehn Bücher, weil ihm der Preis gefiel. Danach ging er nach Hause.');

Deno.test('a perfect partial reading ends where the reader stopped', () => {
  const a = A.align(TEXT, 'der alte Mann kaufte an spitzen Universitäten 10 Bücher weil ihm der Preis');
  assertEquals([a.read, a.correct, a.wrong, a.repeats], [12, 12, [], 0]);
});

Deno.test('misread and skipped words are wrong, repeated words are stumbles', () => {
  const a = A.align(TEXT, 'den alte Mann kaufte kaufte an Spitzenuniversitäten Bücher weil ihm der Preis gefiel');
  assertEquals(a.read, 13);
  assertEquals(a.wrong, [0]);      // "zehn" is a number and never counts as wrong
  assertEquals(a.repeats, 1);
  assertEquals(A.align(TEXT, 'der Mann kaufte an').wrong, [1]);
});

Deno.test('short words are strict, long ones forgive one letter', () => {
  assertEquals(A.same('den', 'dem'), false);
  assertEquals(A.same('gefundenen', 'gefundenem'), true);
  assertEquals(A.same('einen', '1'), true);
  assertEquals(A.norm('Straße,'), 'strasse');
  assertEquals(A.norm('constructor'), 'constructor');
});

Deno.test('nothing heard gives no result', () => {
  assertEquals(A.align(TEXT, '').read, 0);
  const r = A.loudResult({ textWords: TEXT, heard: 'hallo wetter', speech: { firstMs: 0, runs: [] }, seconds: 60, frameMs: 50 });
  assertEquals(r.ok, false);
});

Deno.test('tempo counts from the first sound, long silences are stumbles', () => {
  const speech = { firstMs: 5000, runs: [[false, 100], [true, 400], [false, 30], [true, 300], [false, 10], [true, 260], [false, 100]] };
  const r = A.loudResult({ textWords: TEXT, heard: 'der alte Mann kaufte an Spitzenuniversitäten zehn Bücher weil ihm der Preis', speech, seconds: 65, frameMs: 50 });
  assertEquals([r.cwpm, r.wpm, r.gaps, r.stumbles, r.ok, r.counts], [12, 12, 1, 1, true, true]);
});

Deno.test('silent reading continues at the sentence where the reader stopped', () => {
  const secs = [{ text: 'Eins zwei drei. Vier fünf sechs.\n\nSieben acht.', fragen: [1] }, { text: 'Neun zehn.', fragen: [2] }];
  assertEquals(A.restFrom(secs, 4)[0].text, 'Vier fünf sechs.\n\nSieben acht.');
  assertEquals(A.restFrom(secs, 3)[0].text, 'Vier fünf sechs.\n\nSieben acht.');
  assertEquals(A.restFrom(secs, 8).map(a => a.text), ['Neun zehn.']);
  assertEquals(A.restFrom(secs, 10), []);
  assertEquals(A.restFrom(secs, 0), secs);
});

Deno.test('every text: reading n words aloud aligns exactly and loses no word', () => {
  for (const t of [...LANG, ...TEXTE]) {
    const secs = R.sections(t), part = A.loudPart(secs), all = w(part.map(a => a.text).join(' '));
    const n = Math.min(130, all.length);
    const a = A.align(all, all.slice(0, n).join(' '));
    assertEquals([a.read, a.correct], [n, n], t.id);
    const rest = A.restFrom(secs, n).flatMap(x => w(x.text)), full = secs.flatMap(x => w(x.text));
    assertEquals(full.slice(full.length - rest.length), rest, t.id);
    assertEquals(rest.length >= full.length - n, true, t.id);
  }
});

Deno.test('loud runs survive a silent run, curve shows the 7-day average per day', () => {
  let rd = A.recordLoud({ done: [], runs: [] }, { date: '2026-12-13', cwpm: 100, wpm: 110 });
  rd = R.recordRead(rd, { id: 'x', date: '2026-12-13', eff: 120 });
  assertEquals(rd.laut.length, 1);
  rd = A.recordLoud(rd, { date: '2026-12-15', cwpm: 120, wpm: 130 });
  assertEquals(R.curve(rd.laut, '2026-12-15', 'cwpm'), [{ date: '2026-12-13', wert: 100 }, { date: '2026-12-15', wert: 110 }]);
  assertEquals(R.curve([], '2026-12-15'), []);
});

Deno.test('teleprompter starts 10 % over the loud tempo', () => {
  assertEquals(A.scrollTempo([], 150), 165);
  assertEquals(A.scrollTempo([], 300), 185);          // silent tempo is capped
  assertEquals(A.scrollTempo([{ wpm: 120 }], 300), 130);
  assertEquals(A.clampScroll(500), A.SCROLL_MAX);
});
