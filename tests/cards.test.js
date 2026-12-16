import { assert, assertEquals } from 'jsr:@std/assert@1';
import * as C from '../js/cards.js';
import * as D from '../js/drill.js';

const seeded = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const T = '2026-12-14';

Deno.test('mistakes become cards due today, unknown ids are ignored, no duplicates', () => {
  let cards = C.syncFromMistakes([], { 'w2-2-9': 1, 'w1-2-9': 2, 'w9-9-9': 1 }, T);
  assertEquals(cards.map(c => [c.id, c.box, c.due]), [['w2-2-9', 1, T], ['w1-2-9', 1, T]]);
  cards = C.syncFromMistakes(cards, { 'w2-2-9': 3 }, T);
  assertEquals(cards.length, 2);
});

Deno.test('Leitner: right moves up a box with a longer gap, wrong goes back to box 1', () => {
  let cards = [{ id: 'w1-1-1', box: 1, due: T }];
  cards = C.grade(cards, 'w1-1-1', true, T);
  assertEquals(cards[0], { id: 'w1-1-1', box: 2, due: '2026-12-17' });
  cards = C.grade(cards, 'w1-1-1', true, '2026-12-17');
  assertEquals(cards[0].due, '2026-12-24');
  cards = C.grade(cards, 'w1-1-1', false, '2026-12-24');
  assertEquals(cards[0], { id: 'w1-1-1', box: 1, due: '2026-12-25' });
  let top = [{ id: 'w1-1-1', box: 5, due: T }];
  top = C.grade(top, 'w1-1-1', true, T);
  assertEquals(top[0].box, 5);
  assertEquals(top[0].due, '2027-01-13');
});

Deno.test('due list, review size and keepers', () => {
  const cards = [
    { id: 'w1-1-1', box: 2, due: '2026-12-10' }, { id: 'w1-1-2', box: 1, due: T },
    { id: 'w1-1-3', box: 1, due: '2026-12-20' }, { id: 'gone-1-1', box: 1, due: T },
  ];
  assertEquals(C.dueList(cards, T).map(c => c.id), ['w1-1-1', 'w1-1-2']);
  assertEquals(C.reviewItems(cards, T, seeded()).length, 2);
  const many = D.worldItems('w2').map(it => ({ id: it.id, box: 1, due: T }));
  assertEquals(C.reviewItems(many, T, seeded()).length, C.REVIEW_MAX);
  const kept = C.addKeepers(cards, ['w1-1-1', 'w1-1-5', 'w1-1-6', 'w1-1-7'], T, seeded(3));
  assertEquals(kept.length, cards.length + C.KEEP_PER_LEVEL);
  assert(kept.slice(-2).every(c => c.box === 2 && ['2026-12-16', '2026-12-17', '2026-12-18'].includes(c.due) && c.id !== 'w1-1-1'));
  assertEquals(C.deckStats(kept, T).byBox, [3, 3, 0, 0, 0]);
});

Deno.test('explanations: every level points to an existing topic, no em dashes', async () => {
  const { TOPICS, LEVEL_TOPIC } = await import('../js/content/wissen.js');
  const ids = new Set(TOPICS.map(t => t.id));
  for (const [wid, list] of Object.entries(LEVEL_TOPIC)) {
    assertEquals(list.length, D.CONTENT[wid].length, `${wid}: one topic per level`);
    for (const id of list) assert(ids.has(id), `${wid}: topic ${id} exists`);
  }
  for (const t of TOPICS) {
    assert(t.bridges.length && t.examples.length && t.what, `${t.id}: complete`);
    assert(!JSON.stringify(t).includes('—'), `${t.id}: no em dash`);
  }
});
