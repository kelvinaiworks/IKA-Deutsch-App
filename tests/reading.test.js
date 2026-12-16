import { assertEquals } from 'jsr:@std/assert@1';
import * as R from '../js/reading.js';
import { TEXTE, THEMEN, LANG } from '../js/content/texte.js';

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
  const r = R.result(4, 2, 2, 3);
  assertEquals([r.words, r.wpm, r.eff, r.skim], [4, 120, 80, false]);
  assertEquals(R.result(4, 0.1, 3, 3).skim, true);
});

Deno.test('the text is cut to fit 7 minutes at your tempo', () => {
  const sec = n => ({ text: Array(n).fill('wort').join(' '), fragen: [{}] });
  const long = { abschnitte: [sec(200), sec(200), sec(200), sec(200), sec(200), sec(200), sec(200), sec(200)] };
  assertEquals(R.pickSections(long, 150), 6);   // 1050 words needed
  assertEquals(R.pickSections(long, 100), 4);   // 700
  assertEquals(R.pickSections(long, 400), 8);   // more than there is: all of it
  assertEquals(R.sections(T[0]).length, 1);
  const lettered = { abschnitte: ['a', 'b', 'c', 'd'].map(text => ({ text })) };
  assertEquals(R.chosen(lettered, 2).map(a => a.text), ['a', 'd']);
  assertEquals(R.chosen(lettered, 9).length, 4);
  assertEquals(R.tempo([]), R.DEFAULT_WPM);
  assertEquals(R.tempo([{ wpm: 100 }, { wpm: 900, skim: true }, { wpm: 200 }]), 150);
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

Deno.test('every long text is complete and sourced', () => {
  const ids = new Set(TEXTE.map(t => t.id));
  for (const t of LANG) {
    assertEquals(ids.has(t.id), false, `doppelte id ${t.id}`); ids.add(t.id);
    assertEquals(t.thema in THEMEN, true, t.id);
    assertEquals(t.abschnitte.length >= 6 && t.abschnitte.length <= 12, true, `${t.id}: Abschnitte`);
    let total = 0;
    for (const [i, a] of t.abschnitte.entries()) {
      const n = R.words(a.text).length; total += n;
      assertEquals(n >= 110 && n <= 300, true, `${t.id} Teil ${i + 1}: ${n} Wörter`);
      assertEquals(a.fragen.length, 1, `${t.id} Teil ${i + 1}`);
      for (const f of a.fragen) assertEquals(f.o.length === 4 && f.a >= 0 && f.a < 4, true, `${t.id}: ${f.f}`);
      assertEquals(/—/.test(a.text), false, `${t.id} Teil ${i + 1}: Gedankenstrich`);
    }
    // 7 minutes at 200 words per minute
    assertEquals(total >= 1400, true, `${t.id}: nur ${total} Wörter`);
    assertEquals(t.begriffe.length >= 3, true, t.id);
    assertEquals(t.quellen.length >= 2 && t.quellen.every(q => q.url.startsWith('https://')), true, t.id);
    assertEquals(/—/.test(t.titel), false, t.id);
  }
});

Deno.test('a run with a break in it is left out, reading aloud may be slow', () => {
  assertEquals(R.result(1133, 1714, 8, 8).slow, true);
  assertEquals(R.tempo([{ wpm: 40 }]), R.DEFAULT_WPM);
  assertEquals(R.avg7([{ date: '2026-12-15', wpm: 40, eff: 40 }], '2026-12-15'), null);
  assertEquals(R.avg7([{ date: '2026-12-15', wpm: 55, cwpm: 50 }], '2026-12-15', 'cwpm'), 50);
});

Deno.test('scale: limits belong to the higher step, goals stay close', () => {
  assertEquals([0, 129, 130, 175, 249, 250, 300, 480].map(v => R.einstufen('leise', v).stufe), [0, 0, 1, 2, 2, 3, 4, 4]);
  assertEquals(R.einstufen('laut', 164).name, 'Durchschnitt');
  assertEquals(R.einstufen('laut', 53).ziel, 60);
  assertEquals(R.einstufen('laut', 137).ziel, 140);
  assertEquals(R.einstufen('laut', 200).ziel, null);
  for (const s of Object.values(R.SKALA)) assertEquals(s.ab.length, R.STUFEN.length);
});
