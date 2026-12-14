import { assertEquals } from 'jsr:@std/assert@1';
import * as R from '../js/reading.js';
import { TEXTE, THEMEN } from '../js/content/texte.js';

const T = [
  { id: 'a1', thema: 'a', text: 'eins zwei drei vier' }, { id: 'a2', thema: 'a', text: 'x' },
  { id: 'b1', thema: 'b', text: 'y' }, { id: 'b2', thema: 'b', text: 'z' },
];

Deno.test('next text rotates topics and skips read ones', () => {
  assertEquals(R.nextText(T, []).id, 'a1');
  assertEquals(R.nextText(T, ['a1']).id, 'b1');
  assertEquals(R.nextText(T, ['a1', 'b1']).id, 'a2');
  assertEquals(R.nextText(T, ['a1'], 1).id, 'b2');
  assertEquals(R.nextText(T, ['a1', 'a2', 'b1', 'b2']), null);
});

Deno.test('effective speed punishes skimming', () => {
  const r = R.result(T[0], 2, 2, 3);
  assertEquals([r.words, r.wpm, r.eff, r.skim], [4, 120, 80, false]);
  assertEquals(R.result(T[0], 0.1, 3, 3).skim, true);
});

Deno.test('record and 7-day average', () => {
  let rd = R.emptyReading();
  rd = R.recordRead(rd, { id: 'a1', date: '2026-12-01', eff: 100 });
  rd = R.recordRead(rd, { id: 'b1', date: '2026-12-10', eff: 200 });
  rd = R.recordRead(rd, { id: 'a2', date: '2026-12-14', eff: 100 });
  assertEquals(rd.done, ['a1', 'b1', 'a2']);
  assertEquals(R.avg7(rd.runs, '2026-12-14'), 150);
  assertEquals(R.avg7([...rd.runs, { date: '2026-12-14', eff: 3000, skim: true }], '2026-12-14'), 150);
  assertEquals(R.readToday(rd, T, '2026-12-14').id, 'a2');
  assertEquals(R.readToday(rd, T, '2026-12-15'), null);
});

Deno.test('every text is complete and sourced', () => {
  const ids = new Set();
  for (const t of TEXTE) {
    assertEquals(ids.has(t.id), false, `doppelte id ${t.id}`); ids.add(t.id);
    assertEquals(t.thema in THEMEN, true, t.id);
    const n = R.words(t.text).length;
    assertEquals(n >= 140 && n <= 280, true, `${t.id}: ${n} Wörter`);
    assertEquals(t.fragen.length, 3, t.id);
    for (const f of t.fragen) {
      assertEquals(f.o.length, 4, `${t.id}: ${f.f}`);
      assertEquals(f.a >= 0 && f.a < 4, true, t.id);
    }
    assertEquals(t.begriffe.length >= 2, true, t.id);
    assertEquals(t.quellen.length >= 1 && t.quellen.every(q => q.url.startsWith('https://')), true, t.id);
    assertEquals(/—/.test(t.text + t.titel), false, `${t.id}: Gedankenstrich`);
  }
});
