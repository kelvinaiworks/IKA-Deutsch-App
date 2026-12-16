// Run: deno test tests/
import { assertEquals, assertThrows } from 'jsr:@std/assert@1';
import { buildRound, snapMinutes, dayIndex, localDate, TABLE, TIME_OPTIONS } from '../js/session.js';
import * as S from '../js/store.js';

const sum = r => r.blocks.reduce((s, b) => s + b.minutes, 0);

Deno.test('every time option fills exactly its minutes', () => {
  for (const m of TIME_OPTIONS) {
    assertEquals(sum(buildRound(m, { date: '2026-12-14' })), m, `${m} Min`);
    assertEquals(sum(buildRound(m, { date: '2026-12-14', dueCards: 0 })), m, `${m} Min ohne Karten`);
  }
});

Deno.test('table rows add up to their key', () => {
  for (const [k, row] of Object.entries(TABLE)) {
    assertEquals(Object.values(row).reduce((a, b) => a + b, 0), Number(k));
  }
});

Deno.test('5 min has no grammar block, review time goes to speaking when no cards', () => {
  const r = buildRound(5, { date: '2026-12-14', dueCards: 0 });
  assertEquals(r.blocks.map(b => b.id), ['sprechen']);
  assertEquals(r.blocks[0].minutes, 5);
  assertEquals(buildRound(10, { date: '2026-12-14' }).blocks.some(b => b.id === 'lesen'), false);
  for (const m of [15, 20, 30]) assertEquals(buildRound(m, { date: '2026-12-14' }).blocks.find(b => b.id === 'lesen').minutes, 7);
});

Deno.test('15 min without cards gives review time to grammar', () => {
  const r = buildRound(15, { date: '2026-12-14', dueCards: 0 });
  assertEquals(r.blocks.find(b => b.id === 'grammatik').minutes, 5);
  assertEquals(r.blocks.some(b => b.id === 'wiederholung'), false);
});

Deno.test('unknown card count keeps review first', () => {
  assertEquals(buildRound(15, { date: '2026-12-14' }).blocks[0].id, 'wiederholung');
});

Deno.test('snapMinutes rounds down and never below 5', () => {
  assertEquals([0, 4, 5, 12, 19, 25, 45].map(snapMinutes), [5, 5, 5, 10, 15, 20, 30]);
});

Deno.test('reading check alternates aloud and silent, and comes before speaking', () => {
  const a = buildRound(15, { date: '2026-12-14' }).blocks.find(b => b.id === 'lesen').variant;
  const b = buildRound(15, { date: '2026-12-15' }).blocks.find(b => b.id === 'lesen').variant;
  assertEquals([a, b].sort(), ['laut', 'leise']);
  const again = d => buildRound(15, { date: d, lautDone: true }).blocks.find(b => b.id === 'lesen').variant;
  assertEquals([again('2026-12-14'), again('2026-12-15')], ['leise', 'leise']);
  const ids = buildRound(15, { date: '2026-12-14' }).blocks.map(x => x.id);
  assertEquals(ids.indexOf('lesen') < ids.indexOf('sprechen'), true);
  assertEquals(dayIndex('2026-01-01'), 0);
  assertEquals(dayIndex('2027-01-01'), 365);
});

Deno.test('localDate uses local calendar day', () => {
  assertEquals(localDate(new Date(2026, 11, 14, 0, 30)), '2026-12-14');
});

Deno.test('round lifecycle records seconds and done flags', () => {
  let st = S.emptyState(new Date('2026-12-14T08:00:00'));
  const round = buildRound(10, { date: '2026-12-14' });
  const t0 = 1_000_000;
  st = S.startRound(st, round, t0);
  assertEquals(st.settings.lastMinutes, 10);
  st = S.finishBlock(st, true, t0 + 120_000);   // 2 min done
  st = S.finishBlock(st, false, t0 + 130_000);  // skipped after 10 s
  assertEquals(S.isRoundOver(st), false);
  st = S.finishBlock(st, true, t0 + 430_000);
  assertEquals(S.isRoundOver(st), true);
  st = S.endRound(st, t0 + 430_000);
  assertEquals(st.current, null);
  assertEquals(st.history.length, 1);
  assertEquals(st.history[0].blocks.map(b => [b.seconds, b.done]), [[120, true], [10, false], [300, true]]);
  assertEquals(S.todayStats(st, '2026-12-14'), { rounds: 1, seconds: 430 });
  assertEquals(S.totals(st).days, 1);
});

Deno.test('aborting halfway keeps what was practiced', () => {
  let st = S.startRound(S.emptyState(), buildRound(15, { date: '2026-12-14' }), 0);
  st = S.finishBlock(st, true, 60_000);
  st = S.endRound(st, 60_000);
  assertEquals(S.practicedSeconds(st.history[0]), 60);
  assertEquals(st.history[0].blocks.filter(b => b.done).length, 1);
});

Deno.test('backup round-trip and rejection of foreign files', () => {
  let st = S.startRound(S.emptyState(), buildRound(20, { date: '2026-12-14' }), 0);
  st = S.endRound(S.finishBlock(st, true, 5_000), 5_000);
  const back = S.parseBackup(S.toBackup(st));
  assertEquals(back.history, st.history);
  assertThrows(() => S.parseBackup('nope'), Error, 'kein JSON');
  assertThrows(() => S.parseBackup('{"a":1}'), Error, 'kein Backup');
});

Deno.test('load/save with a fake storage, broken data falls back to empty', () => {
  const mem = new Map();
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  assertEquals(S.load(storage).history, []);
  const st = { ...S.emptyState(), settings: { lastMinutes: 30 } };
  S.save(st, storage);
  assertEquals(S.load(storage).settings.lastMinutes, 30);
  mem.set(S.STORAGE_KEY, '{kaputt');
  assertEquals(S.load(storage).history, []);
});

Deno.test('migrate fills missing fields from old backups', () => {
  const m = S.migrate({ history: [{ date: '2026-12-01', minutes: 5, blocks: [] }] });
  assertEquals(m.cards, []);
  assertEquals(m.settings.lastMinutes, 15);
  assertEquals(m.history.length, 1);
});

Deno.test('synonyms are in the 20 and 30 minute rounds, the book block is gone', () => {
  const ids = m => buildRound(m, { date: '2026-12-16' }).blocks.map(b => b.id);
  assertEquals([5, 10, 15, 20, 30].map(m => ids(m).includes('synonyme')), [false, false, false, true, true]);
  assertEquals(ids(30).includes('buch'), false);
});
