import { assert, assertEquals } from 'jsr:@std/assert@1';
import { SYN } from '../js/content/synonyme.js';
import * as Y from '../js/syn.js';
import * as D from '../js/drill.js';
import * as G from '../js/game.js';
import * as C from '../js/cards.js';

Deno.test('every word is complete and the gap sentence has one clear answer', () => {
  const ids = new Set();
  for (const p of SYN) {
    assertEquals(p.worte.length, 10, p.id);
    assertEquals(new Set(p.worte.map(x => x.w)).size, 10, `${p.id}: Wörter doppelt`);
    assertEquals(new Set(p.worte.map(x => x.s)).size, 10, `${p.id}: Synonyme doppelt`);
    for (const x of p.worte) {
      const at = `${x.id} ${x.w}`;
      assert(!ids.has(x.id), at); ids.add(x.id);
      assert(x.w && x.s && x.satz && x.info && x.form, at);
      assertEquals(x.luecke.split('___').length, 2, `${at}: genau eine Lücke`);
      assertEquals(new Set([x.form, ...x.falsch]).size, 4, `${at}: 4 verschiedene Antworten`);
      assert([x.form, ...x.falsch].some(o => o.length > 6), `${at}: sonst wird nicht gemischt`);
      for (const a of x.auch) assert(p.worte.some(y => y.s === a && y !== x), `${at}: "${a}" gibt es im Paket nicht`);
      assert(!/—|undefined/.test(JSON.stringify(x)), at);
      assert(/[.!?]$/.test(x.satz) && /[.!?]$/.test(x.info) && /[.!?]$/.test(x.luecke), `${at}: Satzende`);
    }
  }
  // A synonym is taught only once.
  const all = SYN.flatMap(p => p.worte.map(x => x.s));
  assertEquals(all.filter((s, i) => all.indexOf(s) !== i), []);
});

Deno.test('test: 10 questions, then 10 sentences; answers unique and never another right one', () => {
  for (const p of SYN) for (let n = 0; n < 20; n++) {
    const items = Y.testItems(p);
    assertEquals(items.length, 20);
    items.slice(0, 10).forEach(it => {
      const x = p.worte.find(w => w.id === it.id);
      assertEquals(new Set(it.o).size, 4, it.s);
      assert(it.o.includes(it.a) && !it.o.some(o => x.auch.includes(o)), it.s);
    });
    assert(items.slice(10).every(it => it.s.includes('___')));
  }
});

const play = (items, wrong = []) => items.reduce((r, _, i) => D.answer(r, !wrong.includes(i)), D.newRun(items, { retry: false }));

Deno.test('passing opens the next pack tomorrow and fills the review', () => {
  const p = SYN[0], today = '2026-12-16';
  const items = Y.testItems(p);
  const r = Y.recordTest(undefined, [], p, play(items, [0]), today);
  assertEquals(r.newlyPassed, true);
  assertEquals(Y.nextPack(r.syn).id, SYN[1].id);
  assertEquals([Y.doneToday(r.syn, today), Y.doneToday(r.syn, '2026-12-17')], [true, false]);
  assertEquals(r.cards.length, 10);
  assertEquals(r.cards.find(c => c.id === items[0].id).due, '2026-12-17');
  assertEquals(C.dueCount(r.cards, '2026-12-19'), 10);
  assertEquals(D.itemById(p.worte[0].id).a, p.worte[0].form);
  assertEquals(G.totalXp({ history: [], progress: { syn: r.syn } }), G.XP_LEVEL);
  // Playing again later neither moves the date nor doubles cards.
  const again = Y.recordTest(r.syn, r.cards, p, play(items), '2026-12-18');
  assertEquals([again.newlyPassed, again.cards.length, again.syn.packs[p.id].date], [false, 10, today]);
  assertEquals(Y.practiceItems(r.syn).length, 10);
});

Deno.test('failing changes nothing, the same pack stays next', () => {
  const p = SYN[0];
  const r = Y.recordTest(undefined, [], p, play(Y.testItems(p), [0, 1, 2, 3, 4]), '2026-12-16');
  assertEquals([r.newlyPassed, r.cards.length, Y.nextPack(r.syn).id], [false, 0, p.id]);
  assertEquals(Y.practiceItems(r.syn), []);
});

Deno.test('all packs learned: nothing next', () => {
  const syn = { packs: Object.fromEntries(SYN.map(p => [p.id, { date: '2026-12-01', best: 1 }])) };
  assertEquals(Y.nextPack(syn), null);
  assertEquals(Y.learned(syn).length, SYN.length * 10);
});
