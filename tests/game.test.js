import { assertEquals } from 'jsr:@std/assert@1';
import * as G from '../js/game.js';
import { emptyState } from '../js/store.js';

// One history entry: `secs` practiced in a single block of `min` planned minutes.
const round = (date, secs, { min = 5, done = true } = {}) =>
  ({ date, minutes: min, startedAt: 0, endedAt: 0, blocks: [{ id: 'sprechen', minutes: min, seconds: secs, done }] });
const withHistory = (...h) => ({ ...emptyState(), history: h });

Deno.test('XP: 10 per minute, +20 for a full round, idle time capped at 150 %', () => {
  assertEquals(G.roundXp(round('2026-12-14', 300)), 50 + 20);
  assertEquals(G.roundXp(round('2026-12-14', 230)), 30);           // < 80 % of 5 min: no bonus
  assertEquals(G.roundXp(round('2026-12-14', 2, {})), 0);          // tapped through
  assertEquals(G.roundXp(round('2026-12-14', 3600)), 70 + 20);     // capped at 7.5 min
  assertEquals(G.roundXp(round('2026-12-14', 300, { done: false })), 50);
});

Deno.test('ranks and progress to next', () => {
  assertEquals(G.rankFor(0).name, 'Praktikant');
  assertEquals(G.rankFor(299).name, 'Praktikant');
  assertEquals(G.rankFor(300).name, 'Werkstudent');
  assertEquals(G.rankFor(600).toNext, 300);
  assertEquals(G.rankFor(600).share, 0.5);
  const top = G.rankFor(99999);
  assertEquals([top.name, top.next, top.share], ['CEO', null, 1]);
});

Deno.test('total XP adds rounds, levels and bosses', () => {
  const s = withHistory(round('2026-12-14', 300));
  s.progress = { levels: { 'w1-1': {}, 'w1-2': {} }, bosses: { w1: {} } };
  assertEquals(G.totalXp(s), 70 + 60 + 100);
});

Deno.test('streak counts days with at least 4 minutes, several rounds per day add up', () => {
  const s = withHistory(round('2026-12-12', 300), round('2026-12-13', 120), round('2026-12-13', 130), round('2026-12-14', 250));
  const i = G.streakInfo(s, '2026-12-14');
  assertEquals([i.streak, i.todayCounted], [3, true]);
});

Deno.test('today not done yet keeps the streak alive', () => {
  const i = G.streakInfo(withHistory(round('2026-12-12', 300), round('2026-12-13', 300)), '2026-12-14');
  assertEquals([i.streak, i.todayCounted, i.todayMissingSeconds], [2, false, 240]);
});

Deno.test('a missed day without joker resets the streak', () => {
  const i = G.streakInfo(withHistory(round('2026-12-10', 300), round('2026-12-11', 300), round('2026-12-13', 300)), '2026-12-13');
  assertEquals([i.streak, i.best], [1, 2]);
});

Deno.test('tapping through (seconds only) does not count', () => {
  const i = G.streakInfo(withHistory(round('2026-12-14', 2)), '2026-12-14');
  assertEquals([i.streak, i.todayCounted], [0, false]);
});

Deno.test('7 days earn a joker that covers one missed day', () => {
  const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'];
  const h = days.map(d => round(d, 300));
  // 12-08 missed, 12-09 practiced
  const i = G.streakInfo(withHistory(...h, round('2026-12-09', 300)), '2026-12-09');
  assertEquals([i.streak, i.jokers, i.jokersUsed], [8, 0, 1]);
  // two missed days with only one joker: reset
  const j = G.streakInfo(withHistory(...h, round('2026-12-10', 300)), '2026-12-10');
  assertEquals([j.streak, j.best], [1, 7]);
});

Deno.test('jokers are capped at 2', () => {
  const h = [];
  for (let d = 1; d <= 28; d++) h.push(round(`2026-11-${String(d).padStart(2, '0')}`, 300));
  assertEquals(G.streakInfo(withHistory(...h), '2026-11-28').jokers, 2);
});

Deno.test('streak crosses month and year borders', () => {
  const i = G.streakInfo(withHistory(round('2026-12-31', 300), round('2027-01-01', 300)), '2027-01-01');
  assertEquals(i.streak, 2);
});

Deno.test('map: first level open, rest locked, levels unlock in order', () => {
  const p = {};
  assertEquals(G.levelState(p, 0, 0), 'open');
  assertEquals(G.levelState(p, 0, 1), 'locked');
  assertEquals(G.levelState(p, 1, 0), 'locked');
  assertEquals(G.nextStep(p).key, 'w1-1');
  p.levels = { 'w1-1': {} };
  assertEquals(G.levelState(p, 0, 0), 'done');
  assertEquals(G.levelState(p, 0, 1), 'open');
  assertEquals(G.nextStep(p).key, 'w1-2');
});

Deno.test('boss opens after all levels, beating it opens the next world', () => {
  const p = { levels: {} };
  G.WORLDS[0].levels.forEach((_, i) => { p.levels[G.levelKey('w1', i)] = {}; });
  assertEquals(G.bossState(p, 0), 'open');
  assertEquals(G.nextStep(p).type, 'boss');
  assertEquals(G.levelState(p, 1, 0), 'locked');
  p.bosses = { w1: {} };
  assertEquals(G.levelState(p, 1, 0), 'open');
  assertEquals(G.nextStep(p).key, 'w2-1');
});

Deno.test('placement test can unlock a world directly', () => {
  assertEquals(G.levelState({ unlockedWorlds: ['w4'] }, 3, 0), 'open');
});

Deno.test('54 levels in 6 worlds, 8 to 12 per world', () => {
  assertEquals(G.mapStats({}).levelsTotal, 54);
  assertEquals(G.WORLDS.every(w => w.levels.length >= 8 && w.levels.length <= 12), true);
});
