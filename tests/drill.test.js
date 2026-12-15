import { assert, assertEquals } from 'jsr:@std/assert@1';
import * as D from '../js/drill.js';
import { WORLDS } from '../js/game.js';

// Deterministic rng for repeatable shuffles.
const seeded = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

Deno.test('content: every level of all 6 worlds exists, enough items, worlds 1-3 end with the mix', () => {
  for (const w of WORLDS) {
    const wid = w.id;
    const levels = D.CONTENT[wid];
    assertEquals(levels.length, w.levels.length, `${wid}: level count`);
    levels.forEach((lv, li) => {
      assert(lv.rule && lv.tip, `${wid}-${li + 1}: rule and tip`);
      if (w.focus && li === levels.length - 1) assert(lv.mix, `${wid}: last level is the mix`);
      else assert(lv.items.length >= 10, `${wid}-${li + 1}: at least 10 items`);
    });
  }
});

Deno.test('content: every item is well formed', () => {
  for (const wid of WORLDS.map(w => w.id)) {
    for (const it of D.worldItems(wid)) {
      const where = `${it.id}: ${it.s || it.start}`;
      assert(it.e, `${where}: explanation`);
      if (it.t === 'c') {
        assert(it.o.includes(it.a), `${where}: answer "${it.a}" is an option`);
        assertEquals(new Set(it.o).size, it.o.length, `${where}: options unique`);
        const blanks = it.s.split('___').length - 1;
        assert(blanks <= 1, `${where}: at most one blank`);
      } else {
        assertEquals(it.t, 'o', `${where}: type`);
        assert(it.w.length >= 2 && it.start, `${where}: start and chips`);
        assertEquals(new Set(it.w).size, it.w.length, `${where}: chips unique`);
      }
      const all = JSON.stringify(it);
      assert(!all.includes('—'), `${where}: no em dash`);
    }
  }
});

Deno.test('fill: endings attach, sentence start gets a capital', () => {
  assertEquals(D.fill('die Entscheid___', '-ung'), 'die Entscheidung');
  assertEquals(D.fill('___ Zeitung liegt da.', 'die'), 'Die Zeitung liegt da.');
  assertEquals(D.fill('Ich frage ___ Chef.', 'den'), 'Ich frage den Chef.');
  assertEquals(D.orderSentence({ start: 'Wissen Sie, wann', w: ['der Zug', 'abfährt'], end: '?' }), 'Wissen Sie, wann der Zug abfährt?');
});

Deno.test('chips never start solved; order check accepts alternatives', () => {
  const item = { t: 'o', start: 'Wir', w: ['müssen', 'das Budget', 'noch', 'prüfen'], alt: [['müssen', 'noch', 'das Budget', 'prüfen']] };
  const rng = seeded(7);
  for (let n = 0; n < 200; n++) assert(!D.chipOrder(item, rng).every((v, i) => v === i));
  assert(D.isCorrectOrder(item, ['müssen', 'das Budget', 'noch', 'prüfen']));
  assert(D.isCorrectOrder(item, ['müssen', 'noch', 'das Budget', 'prüfen']));
  assert(!D.isCorrectOrder(item, ['noch', 'müssen', 'das Budget', 'prüfen']));
});

Deno.test('short options keep their order, sentences are shuffled', () => {
  assertEquals(D.choiceOrder({ o: ['der', 'die', 'das'] }, seeded(3)), [0, 1, 2]);
  assertEquals(D.choiceOrder({ o: ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'], k: 1 }, seeded(3)), [0, 1, 2, 3]);
  const seen = new Set();
  const rng = seeded(5);
  for (let n = 0; n < 30; n++) seen.add(D.choiceOrder({ o: ['Morgen habe ich Zeit.', 'Morgen ich habe Zeit.'] }, rng)[0]);
  assertEquals(seen.size, 2);
});

Deno.test('run: a wrong item comes back once, only the first try counts', () => {
  let run = D.newRun(['a', 'b', 'c']);
  run = D.answer(run, true);   // a
  run = D.answer(run, false);  // b wrong, comes back
  run = D.answer(run, true);   // c
  assert(!D.isOver(run));
  assertEquals(D.currentItem(run), 'b');
  run = D.answer(run, true);   // b again, right this time
  assert(D.isOver(run));
  assertEquals(D.score(run).right, 2);
  assertEquals(D.score(run).passed, false); // 2 of 3 < 80 %
  // placement: no retry
  let t = D.newRun(['a', 'b'], { retry: false });
  t = D.answer(D.answer(t, false), true);
  assert(D.isOver(t));
});

Deno.test('levels: pass at 80 %, a pass is never lost, mistakes are counted', () => {
  const items = D.levelItems(0, 0, seeded(2));
  assertEquals(items.length, 12);
  let run = D.newRun(items);
  items.forEach((_, i) => { run = D.answer(run, i >= 2); }); // 2 wrong of 12 = 83 %
  while (!D.isOver(run)) run = D.answer(run, true);
  let r = D.recordLevel({}, 0, 0, run, '2026-12-14');
  assert(r.newlyPassed);
  assert(r.progress.levels['w1-1']);
  assertEquals(Object.values(r.progress.mistakes).reduce((a, b) => a + b, 0), 2);

  let bad = D.newRun(items);
  items.forEach(() => { bad = D.answer(bad, false); });
  const r2 = D.recordLevel(r.progress, 0, 0, bad, '2026-12-15');
  assert(!r2.newlyPassed);
  assert(r2.progress.levels['w1-1'], 'earlier pass kept');
});

Deno.test('mix level and boss draw from the whole world', () => {
  const mix = D.levelItems(0, 9, seeded(4));
  assertEquals(mix.length, D.MIX_SIZE);
  const boss = D.bossItems(1, seeded(9));
  assertEquals(boss.length, D.BOSS_SIZE);
  assertEquals(new Set(boss.map(i => i.li)).size, 9, 'every written level appears');
  assertEquals(new Set(boss.map(i => i.id)).size, D.BOSS_SIZE, 'no duplicates');
});

Deno.test('placement: 7 per world, a world with 6 of 7 unlocks the next one', () => {
  const items = D.placementItems(seeded(1));
  assertEquals(items.length, 21);
  let run = D.newRun(items, { retry: false });
  // all of world 1 right, world 2 and 3 with two mistakes each
  const wrongLeft = { 1: 2, 2: 2 };
  for (const it of items) {
    const ok = it.wi === 0 || !(wrongLeft[it.wi]-- > 0);
    run = D.answer(run, ok);
  }
  const res = D.placementResult(run);
  assertEquals(res.map(r => [r.wi, r.right, r.known]), [[0, 7, true], [1, 5, false], [2, 5, false]]);
  assertEquals(res[1].weak.length, 2);
  const p = D.applyPlacement({}, res, '2026-12-14');
  assertEquals(p.unlockedWorlds, ['w2']);
  assertEquals(p.placement.scores, { w1: '7/7', w2: '5/7', w3: '5/7' });
});

Deno.test('free training: weak items first in the mix, endless extension', async () => {
  const D = await import('../js/drill.js');
  const all = Object.keys(D.CONTENT).flatMap(D.worldItems);
  const weakIds = all.slice(0, 10).map(i => i.id);
  const batch = D.freeItems(Object.fromEntries(weakIds.map(id => [id, 1])));
  assertEquals(batch.length, D.FREE_BATCH);
  assertEquals(new Set(batch.map(i => i.id)).size, D.FREE_BATCH);
  assertEquals(batch.filter(i => weakIds.includes(i.id)).length >= D.FREE_WEAK, true);
  let run = D.newRun(batch);
  for (let i = 0; i < D.FREE_BATCH; i++) run = D.answer(run, true);
  assertEquals(D.isOver(run), true);
  run = D.extendRun(run, D.freeItems({}));
  assertEquals([D.isOver(run), run.items.length, D.score(run).right], [false, 40, 20]);
});

Deno.test('worlds 4-6: short options are not always in the same spot, placement stays on worlds 1-3', () => {
  for (const wid of ['w4', 'w5', 'w6']) {
    const short = D.worldItems(wid).filter(it => it.t === 'c' && it.o.every(o => o.length <= 6));
    const firstRight = short.filter(it => it.o[0] === it.a).length;
    assert(firstRight < short.length * 0.7, `${wid}: answer first in ${firstRight} of ${short.length}`);
  }
  const items = D.placementItems();
  assertEquals(items.length, 21);
  assert(items.every(it => it.wi <= 2));
});
