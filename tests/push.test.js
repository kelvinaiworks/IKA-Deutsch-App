import { assert, assertEquals } from 'jsr:@std/assert@1';
import { berlin, slotFor, message } from '../tools/push/lib.js';

const round = (date, seconds) => ({ date, minutes: 15, blocks: [{ id: 'x', minutes: 15, seconds, done: true }] });

Deno.test('cron lines map to 7:55 and 19:55 Berlin in winter and summer, nothing else', () => {
  const winter = new Date('2026-12-15T07:20:00Z'); // started 25 minutes late
  assertEquals(slotFor('55 6 * * *', winter), 'morgen');
  assertEquals(slotFor('55 5 * * *', winter), null);   // that line is for summer
  assertEquals(slotFor('55 18 * * *', winter), 'abend');
  assertEquals(slotFor('55 17 * * *', winter), null);
  const summer = new Date('2027-07-01T06:10:00Z');
  assertEquals(slotFor('55 5 * * *', summer), 'morgen');
  assertEquals(slotFor('55 6 * * *', summer), null);
  assertEquals(slotFor('55 17 * * *', summer), 'abend');
  assertEquals(slotFor('', summer), null);
});

Deno.test('Berlin date flips at local midnight, not UTC', () => {
  assertEquals(berlin(new Date('2026-12-15T23:30:00Z')).date, '2026-12-16');
  assertEquals(berlin(new Date('2026-12-15T07:00:00Z')).time, '08:00');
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
