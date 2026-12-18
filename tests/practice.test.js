import { assert, assertEquals } from 'jsr:@std/assert@1';
import * as T from '../js/practice.js';
import * as S from '../js/store.js';
import * as G from '../js/game.js';
import * as D from '../js/drill.js';
import * as C from '../js/cards.js';
import * as P from '../js/speak.js';
import { buildRound } from '../js/session.js';
import { PAIRS } from '../js/content/wowohin.js';
import { LANG, TEXTE } from '../js/content/texte.js';

const DAY = '2026-12-16';
const seeded = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const memory = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => { delete m[k]; } }; };

Deno.test('practice time: active seconds count, idle and gaps do not', () => {
  assertEquals(T.activeSeconds(1000, 2000, 1500), 1);
  assertEquals(T.activeSeconds(100000, 101000, 1000), 0);
  assertEquals(T.activeSeconds(100000, 101000, 1000, true), 1);
  assertEquals(T.activeSeconds(1000, 600000, 599000), 0);
});

Deno.test('practice outside a round counts for streak, XP and the day total', () => {
  let s = T.addPractice(S.emptyState(), DAY, 200);
  assertEquals(G.streakInfo(s, DAY).todayCounted, false);
  s = T.addPractice(s, DAY, 50);
  assertEquals([G.streakInfo(s, DAY).streak, G.streakInfo(s, DAY).todayCounted], [1, true]);
  assertEquals(G.totalXp(s), 40);
  assertEquals([S.todayStats(s, DAY).seconds, S.totals(s).days], [250, 1]);
});

Deno.test('old states get their passed levels credited once', () => {
  const old = { history: [], progress: { levels: { 'w1-1': { date: '2026-12-15' }, 'w1-2': { date: '2026-12-15' } }, bosses: { w1: { date: '2026-12-15' } } } };
  const s = S.migrate(old);
  assertEquals(s.practice, { '2026-12-15': 360 });
  assertEquals(S.migrate({ ...s, progress: { levels: {} } }).practice, { '2026-12-15': 360 });
  assertEquals(S.migrate({}).practice, {});
});

Deno.test('leaving the app in a round keeps the time, the pause does not count', () => {
  let s = S.startRound(S.emptyState(), buildRound(10, { date: DAY }), 0);
  s = S.pauseBlock(s, 60000);
  s = { ...s, current: { ...s.current, blockStartedAt: 600000 } };
  s = S.finishBlock(s, true, 630000);
  assertEquals(s.current.blocks[0].seconds, 90);
});

Deno.test('round: many due cards take time from new material, the sum stays the same', () => {
  for (const m of [5, 10, 15, 20, 30]) for (const due of [0, 1, 10, 20, 43, 140]) {
    const b = buildRound(m, { dueCards: due, date: DAY }).blocks;
    assertEquals(b.reduce((n, x) => n + x.minutes, 0), m);
    const g = b.find(x => x.id === 'grammatik');
    assert(!g || g.minutes >= 3, `${m}/${due}`);
  }
  assertEquals(buildRound(20, { dueCards: 43, date: DAY }).blocks.map(b => [b.id, b.minutes]), [['wiederholung', 10], ['lesen', 7], ['sprechen', 3]]);
  assertEquals(buildRound(20, { dueCards: 10, date: DAY }).blocks[0].minutes, 2);
});

Deno.test('day plan: review first, no new level while many cards wait, ends when all is done', () => {
  const opts = { due: 43, weak: true, hasLevel: true, hasText: true };
  const ids = (p, o) => T.dayPlan(p, DAY, o).filter(s => !s.done).map(s => s.id);
  assertEquals(ids({}, opts), ['review', 'schwach', 'lesen', 'sprechen']);
  let p = T.markDay({}, DAY, 'review', 20);
  assertEquals(ids(p, { ...opts, due: 23 }), ['schwach', 'lesen', 'sprechen']);
  assertEquals(ids(p, { ...opts, due: 3 }), ['schwach', 'level', 'lesen', 'sprechen']);
  for (const s of ['schwach', 'level', 'lesen', 'sprechen']) p = T.markDay(p, DAY, s);
  assertEquals(ids(p, { ...opts, due: 3 }), []);
  assertEquals(T.dayDone(p, '2026-12-17'), { date: '2026-12-17' });
});

Deno.test('reviews spread over quiet days, tomorrow stays tomorrow', () => {
  let cards = D.worldItems('w1').slice(0, 30).map(it => ({ id: it.id, box: 2, due: DAY }));
  for (const c of cards) cards = C.grade(cards, c.id, true, DAY);
  const load = {}; for (const c of cards) load[c.due] = (load[c.due] || 0) + 1;
  assertEquals(Object.values(load), [6, 6, 6, 6, 6]);
  assertEquals(C.quietDay(cards, DAY, 1), '2026-12-17');
  assertEquals(C.relapse([{ id: 'a', box: 4, due: '2027-01-01' }, { id: 'b', box: 4, due: '2027-01-01' }], ['a'], DAY).map(c => [c.box, c.due]), [[1, '2026-12-17'], [4, '2027-01-01']]);
});

Deno.test('weak spots: most open mistakes first, a card in box 5 is no weak spot', () => {
  const m = { 'w2-6-3': 4, 'w2-6-4': 1, 'w1-1-1': 2, 'wo-1a': 1, 'syn-x': 3, 'w1-2-1': 1 };
  const w = D.weakSpots(m, [{ id: 'w1-2-1', box: 5 }]);
  assertEquals(w.map(x => [x.key, x.n]), [['w2-6', 3], ['w1-1', 1]]);
  assertEquals(w[0].title, 'Wo oder wohin?');
  assertEquals(D.weakItems('w2-6', m, seeded()).length, D.WEAK_SIZE);
  const items = D.weakItems('w1-1', m, seeded());
  assert(items.some(it => it.id === 'w1-1-1') && items.every(it => it.id.startsWith('w1-1-')));
});

Deno.test('wo/wohin pairs: complete, right answer offered, both cases differ', () => {
  assert(PAIRS.length >= 24);
  for (const [a, b] of PAIRS) {
    for (const it of [a, b]) {
      assert(it.o.includes(it.a) && new Set(it.o).size === 4, it.s);
      assertEquals(it.s.split('___').length, 2, it.s);
      assert(D.itemById(it.id) && !JSON.stringify(it).includes('—'));
    }
    assert(a.a !== b.a, a.s);
  }
});

Deno.test('drill in progress: continues for 3 days, only after the first answer', () => {
  const st = memory(), now = 1e12;
  const d = { kind: 'level', wi: 0, li: 1, info: { title: 'x' }, run: D.newRun(D.levelItems(0, 1)), prep: { a: 1 } };
  D.saveDrill(d, st, now);
  assertEquals(D.loadDrill(st, now), null);
  d.run = D.answer(d.run, true);
  D.saveDrill(d, st, now);
  const back = D.loadDrill(st, now + 86400000);
  assertEquals(back.run.pos, 1);
  assert(D.sameDrill(back, 'level', 0, 1) && !D.sameDrill(back, 'level', 0, 2));
  assertEquals(D.loadDrill(st, now + 4 * 86400000), null);
  D.clearDrill(st);
  assertEquals(D.loadDrill(st, now), null);
});

Deno.test('terms: any form counts, nouns only when capitalized', () => {
  const t = w => [{ wort: w }];
  const used = (text, w) => P.termsUsed(text, t(w)).length === 1;
  assert(used('Man hinterfragt das selten.', 'hinterfragen'));
  assert(used('Es gibt viele Konflikte.', 'der Konflikt'));
  assert(used('Die neuronalen Netze lernen.', 'das neuronale Netz'));
  assert(used('Das Abo kostet Geld.', 'das Abo (Abonnement)'));
  assert(!used('Ich sage das oft.', 'die Sage'));
  assert(!used('Wir haben einen kurzen Text.', 'kürzen'));
  assert(!used('', 'plausibel'));
  // Every term can be recognised when it is said exactly as written.
  for (const x of [...LANG, ...TEXTE]) for (const b of x.begriffe) assert(used(`Heute ${b.wort} gut`, b.wort), b.wort);
});

Deno.test('summary: pauses in seconds, comparison and focus', () => {
  const frames = [...Array(200).fill(0.2), ...Array(40).fill(0.001), ...Array(200).fill(0.2), ...Array(80).fill(0.001), ...Array(200).fill(0.2)];
  const r = P.summarize({ seconds: 36, frames, text: 'Das ist sag ich mal gut', ahm: 0 });
  assertEquals([r.pauses, r.longPauses, r.pauseSec, r.longestPause, r.spoken], [2, 2, 6, 4, 30]);
  assertEquals(r.fillers, { 'sag ich mal': 1 });
  const a = { ...r, terms: 1 }, b = { ...r, spoken: 40, longestPause: 2, terms: 3 };
  assertEquals(P.compareRuns(a, b).map(x => x.better), [1, 1, 0, 0, 1]);
  assert(P.nextFocus({ ...r, terms: 1 }).startsWith('Sprich die ganze Minute'));
  assert(P.nextFocus({ seconds: 60, longPauses: 0, fpm: 0, transcript: true, terms: 1 }).includes('Begriffe'));
});

Deno.test('speaking curve: one average per day, short runs left out', () => {
  const runs = [{ date: '2026-12-15', seconds: 30, fpm: 2 }, { date: '2026-12-15', seconds: 60, fpm: 4 }, { date: DAY, seconds: 5, fpm: 9 }, { date: DAY, seconds: 60, fpm: 1 }];
  assertEquals(P.speakCurve(runs, DAY, r => r.fpm), [{ date: '2026-12-15', wert: 3 }, { date: DAY, wert: 1 }]);
});

Deno.test('articles: every second day in a round, daily in 30 minutes, minutes still add up', () => {
  const plan = (m, date, o = {}) => buildRound(m, { date, artikel: true, ...o }).blocks;
  const on = '2026-12-18', off = '2026-12-19';
  const has = b => b.some(x => x.id === 'artikel');
  assertEquals([5, 10, 15, 20, 30].map(m => has(plan(m, on))), [false, true, true, true, true]);
  assertEquals([5, 10, 15, 20, 30].map(m => has(plan(m, off))), [false, false, false, false, true]);
  for (const date of [on, off]) for (const m of [5, 10, 15, 20, 30]) for (const dueCards of [null, 0, 3, 25, 104]) {
    assertEquals(plan(m, date, { dueCards }).reduce((n, b) => n + b.minutes, 0), m, `${m} Min, ${dueCards} Karten`);
  }
  assert(!has(buildRound(10, { date: on, artikel: false }).blocks));
  for (const m of [10, 15, 20, 30]) assert(has(plan(m, on, { dueCards: 104 })), `${m} Min mit vielen Karten`);
});

Deno.test('articles: one pack a day in the day plan, also while many cards wait', () => {
  const o = { due: 0, weak: false, hasLevel: true, hasText: true, hasArtikel: true };
  const ids = (p, x = {}) => T.dayPlan(p, DAY, { ...o, ...x }).map(s => [s.id, s.done]);
  assertEquals(ids({}), [['level', false], ['artikel', false], ['lesen', false], ['sprechen', false]]);
  assertEquals(ids({}, { due: 21 }).map(x => x[0]), ['review', 'artikel', 'lesen', 'sprechen']);
  assertEquals(ids(T.markDay({}, DAY, 'artikel'), { hasArtikel: false })[1], ['artikel', true]);
});
