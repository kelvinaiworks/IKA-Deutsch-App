import { assert, assertEquals } from 'jsr:@std/assert@1';
import { ARTIKEL, FORMEN, satz } from '../js/content/artikel.js';
import * as K from '../js/artikel.js';
import * as D from '../js/drill.js';
import * as G from '../js/game.js';
import * as C from '../js/cards.js';

const play = (items, wrong = []) => items.reduce((r, _, i) => D.answer(r, !wrong.includes(i)), D.newRun(items, { retry: false }));

Deno.test('500 nouns, every sentence fits the gender', () => {
  assertEquals(K.total(), 500);
  const seen = new Set();
  for (const p of ARTIKEL) {
    assertEquals(p.worte.length, 20, p.id);
    for (const x of p.worte) {
      const at = `${x.id} ${x.w}`, key = `${x.w}|${x.sinn}`;
      assert(!seen.has(key), `${at}: doppelt`); seen.add(key);
      assert(x.art && /^[A-ZÄÖÜ]/.test(x.w), at);
      assert(FORMEN[x.g].includes(x.form), `${at}: "${x.form}" passt nicht zu ${x.art}`);
      assertEquals(x.luecke.split('___').length, 2, at);
      assert(/[.!?]$/.test(x.satz) && !/—|undefined|\[|\]/.test(`${x.satz} ${x.merk}`), at);
      // The noun stands right behind the gap (weak nouns add -n or -en).
      assert(new RegExp(`___ ${x.w}(n|en)?(?![a-zäöüß])`).test(x.luecke), `${at}: ${x.luecke}`);
      // A hook from the ending names the same article.
      if (x.merk.startsWith('Die Endung')) assert(x.merk.includes(`"${x.art}"`), at);
    }
  }
});

Deno.test('test: 20 words, then 10 sentences, den and dem first', () => {
  for (const p of ARTIKEL) {
    const items = K.testItems(p);
    assertEquals(items.length, 30);
    for (const it of items) { assert(it.o.includes(it.a), it.s); assertEquals(D.itemById(it.id).a, it.a); assertEquals(K.wordOf(it.id).w.length > 1, true); }
    const schwer = p.worte.filter(x => x.form !== x.art).length;
    assertEquals(items.slice(20).filter(it => { const x = K.wordOf(it.id); return x.form !== x.art; }).length, Math.min(10, schwer));
  }
});

Deno.test('passing: only mistakes go to the review, the next pack opens', () => {
  const p = ARTIKEL[0], today = '2026-12-17', items = K.testItems(p);
  const r = K.recordTest(undefined, [], p, play(items, [0, 25]), today);
  assertEquals([r.newlyPassed, r.cards.length, K.nextPack(r.artikel).id], [true, 2, ARTIKEL[1].id]);
  assertEquals(C.dueCount(r.cards, '2026-12-18'), 2);
  assertEquals(G.totalXp({ history: [], progress: { artikel: r.artikel } }), G.XP_LEVEL);
  // Wrong again later: the same card starts over, nothing is doubled.
  const old = r.cards.map(c => ({ ...c, box: 4, due: '2027-01-20' }));
  const again = K.recordTest(r.artikel, old, p, play(items, [0]), '2026-12-28');
  assertEquals([again.newlyPassed, again.cards.length, again.cards.find(c => c.id === items[0].id).box], [false, 2, 1]);
  assertEquals(K.practiceItems(r.artikel).length, 20);
  assertEquals(K.practiceItems(undefined), []);
});

Deno.test('failing changes nothing', () => {
  const p = ARTIKEL[0];
  const r = K.recordTest(undefined, [], p, play(K.testItems(p), [0, 1, 2, 3, 4, 5, 6]), '2026-12-17');
  assertEquals([r.newlyPassed, r.cards.length, K.nextPack(r.artikel).id], [false, 0, p.id]);
});

Deno.test('the explanation names the case', () => {
  const x = ARTIKEL.flatMap(p => p.worte).find(w => w.w === 'Branche');
  assert(satz(x).e.includes('Dativ'));
});
