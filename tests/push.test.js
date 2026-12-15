import { assert, assertEquals } from 'jsr:@std/assert@1';
import { berlin, dueSlot, markDone, message, zeitenOf } from '../tools/push/lib.js';

const round = (date, seconds) => ({ date, minutes: 15, blocks: [{ id: 'x', minutes: 15, seconds, done: true }] });

Deno.test('hours from the app, late runs still send, nothing twice, off means off', () => {
  const z = zeitenOf({ zeiten: { morgen: 7, abend: null } });
  assertEquals(z, { morgen: 7, abend: null });
  assertEquals(zeitenOf({}), { morgen: 8, abend: 20 });
  assertEquals(zeitenOf({ zeiten: { morgen: 25 } }).morgen, null);
  const at = iso => new Date(iso);
  // Winter: 06:05 UTC = 07:05 Berlin.
  assertEquals(dueSlot(z, {}, at('2026-12-15T05:50:00Z')), null);          // 06:50 Berlin, too early
  assertEquals(dueSlot(z, {}, at('2026-12-15T06:05:00Z')), 'morgen');
  assertEquals(dueSlot(z, {}, at('2026-12-15T08:40:00Z')), 'morgen');       // 2,5 h late still sends
  assertEquals(dueSlot(z, {}, at('2026-12-15T09:05:00Z')), null);           // 3 h late: dropped
  const log = markDone({}, 'morgen', at('2026-12-15T06:05:00Z'));
  assertEquals(dueSlot(z, log, at('2026-12-15T07:05:00Z')), null);          // already handled
  assertEquals(dueSlot(z, log, at('2026-12-16T06:05:00Z')), 'morgen');      // next day again
  // Summer: 05:05 UTC = 07:05 Berlin.
  assertEquals(dueSlot(z, {}, at('2027-07-01T05:05:00Z')), 'morgen');
  assertEquals(dueSlot({ morgen: 8, abend: 20 }, {}, at('2026-12-15T19:10:00Z')), 'abend');
  let long = {};
  for (let d = 1; d <= 10; d++) long = markDone(long, 'abend', at(`2026-12-${String(d).padStart(2, '0')}T19:00:00Z`));
  assertEquals(Object.keys(long).length, 7);
});

Deno.test('Berlin date flips at local midnight, not UTC', () => {
  assertEquals(berlin(new Date('2026-12-15T23:30:00Z')).date, '2026-12-16');
  assertEquals(berlin(new Date('2026-12-15T07:00:00Z')).hour, 8);
});

Deno.test('no message when today already counts, streak text otherwise', () => {
  const now = new Date('2026-12-15T18:55:00Z');
  const empty = { history: [], progress: {} };
  assertEquals(message(empty, 'morgen', now).title, 'Zeit für Deutsch');
  assert(message(empty, 'abend', now).body.startsWith('4 Minuten'));
  const streak = { history: [round('2026-12-13', 900), round('2026-12-14', 900)], progress: {} };
  assert(message(streak, 'abend', now).body.startsWith('2 Tage'));
  assert(message(streak, 'morgen', now).body.includes('Tag 3'));
  const done = { history: [...streak.history, round('2026-12-15', 300)], progress: {} };
  assertEquals(message(done, 'abend', now), null);
  assertEquals(message(done, 'morgen', now), null);
  const half = { history: [...streak.history, round('2026-12-15', 120)], progress: {} };
  assert(message(half, 'abend', now).body.includes('noch 2 Minuten'));
  assertEquals(message(done, 'test', now).title, 'Test');
  for (const m of [message(empty, 'morgen', now), message(streak, 'abend', now)]) assert(!JSON.stringify(m).includes('—'));
});
