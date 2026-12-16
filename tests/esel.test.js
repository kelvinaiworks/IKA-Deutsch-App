import { assert, assertEquals } from 'jsr:@std/assert@1';
import { ESEL, eselItems } from '../js/content/esel.js';
import { TOPICS } from '../js/content/wissen.js';
import * as E from '../js/esel.js';
import * as D from '../js/drill.js';
import * as G from '../js/game.js';

Deno.test('every hook is complete, tasks have one answer and unique options', () => {
  const topics = new Set(TOPICS.map(t => t.id));
  for (const p of ESEL) {
    assert(p.bruecken.length >= 5, p.id);
    for (const t of p.themen) assert(topics.has(t), `${p.id}: ${t}`);
    for (const b of p.bruecken) {
      assert(b.frage && b.merk && b.tasks.length >= 2, b.id);
      assert(b.merk.length <= 160, `${b.id}: passt nicht auf die Karte`);
      assertEquals((b.merk.match(/\*/g) || []).length % 2, 0, b.id);
      for (const it of b.tasks) {
        assertEquals(new Set(it.o).size, it.o.length, it.id);
        assert(it.o.length >= 3 && it.o.includes(it.a) && it.o.every(Boolean), it.id);
        assert(it.s.split('___').length <= 2, it.id);
        assertEquals((it.s.match(/\*/g) || []).length % 2, 0, it.id);
      }
    }
  }
  assert(!/—|undefined/.test(JSON.stringify(ESEL)));
  const ids = eselItems().map(x => x.id);
  assertEquals(new Set(ids).size, ids.length);
  // Every explanation has tasks.
  for (const t of TOPICS) assert(E.packsFor(t.id).length, `${t.id}: keine Aufgaben`);
});

const play = (items, wrong = []) => items.reduce((r, _, i) => D.answer(r, !wrong.includes(i)), D.newRun(items, { retry: false }));

Deno.test('test asks every hook by heart, then in use; passing makes one card per hook', () => {
  const p = ESEL[0], today = '2026-12-16', n = p.bruecken.length;
  const items = E.testItems(p);
  assertEquals(items.length, 2 * n);
  assert(items.slice(0, n).every(it => it.id.endsWith('-1')) && items.slice(n).every(it => !it.id.endsWith('-1')));
  const r = E.recordTest(undefined, [], p, play(items, [n]), today);
  assertEquals([r.newlyPassed, r.cards.length, r.cards.filter(c => c.due === '2026-12-17').length], [true, n, 1]);
  for (const c of r.cards) assert(D.itemById(c.id), c.id);
  assertEquals(E.nextPack(r.esel).id, ESEL[1].id);
  assertEquals(G.totalXp({ history: [], progress: { esel: r.esel } }), G.XP_LEVEL);
  assertEquals(E.topicOf(r.cards[0].id), 'genus');
  assertEquals(E.practiceItems(r.esel).length, n);
  const again = E.recordTest(r.esel, r.cards, p, play(items), '2026-12-20');
  assertEquals([again.newlyPassed, again.cards.length], [false, n]);
  assertEquals(E.recordTest(undefined, [], p, play(items, [0, 1, 2, 3, 4]), today).newlyPassed, false);
});
