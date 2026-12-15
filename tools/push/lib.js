// Decides whether a reminder goes out now and what it says. Pure functions, tested with Deno.
// The GitHub job in IKA-Deutsch-Daten runs send.js once an hour. Kelvin picks the hours in the
// app (push.json: zeiten.morgen / zeiten.abend, null = off). A small log file remembers what was
// already handled today, so a late or doubled GitHub run never sends twice.

import { streakInfo } from '../../js/game.js';

export const DEFAULT_ZEITEN = { morgen: 8, abend: 20 };
export const LATE_HOURS = 3;  // a run up to 3 hours late still sends; later it would be pointless
export const KEEP_DAYS = 7;

// Berlin date and hour for a moment in time.
export function berlin(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour };
}

const validHour = h => Number.isInteger(h) && h >= 0 && h <= 23;

export function zeitenOf(push) {
  const z = { ...DEFAULT_ZEITEN, ...(push?.zeiten || {}) };
  return { morgen: validHour(z.morgen) ? z.morgen : null, abend: validHour(z.abend) ? z.abend : null };
}

// The slot that is due now and not yet handled today, or null.
export function dueSlot(zeiten, log, now) {
  const { date, hour } = berlin(now);
  const done = log[date] || [];
  for (const slot of ['abend', 'morgen']) {
    const h = zeiten[slot];
    if (h === null || done.includes(slot)) continue;
    if (hour >= h && hour < h + LATE_HOURS) return slot;
  }
  return null;
}

// Marks a slot as handled (sent or not needed) and drops days older than a week.
export function markDone(log, slot, now) {
  const { date } = berlin(now);
  const out = { ...log, [date]: [...(log[date] || []), slot] };
  const keep = Object.keys(out).sort().slice(-KEEP_DAYS);
  return Object.fromEntries(keep.map(d => [d, out[d]]));
}

// Returns null when no message is needed (already practiced today).
export function message(state, slot, now) {
  const { date } = berlin(now);
  const st = streakInfo(state, date);
  if (slot === 'test') return { title: 'Test', body: 'So sehen deine Erinnerungen aus. Alles verbunden.' };
  if (st.todayCounted) return null;
  const min = Math.max(1, Math.ceil(st.todayMissingSeconds / 60));
  if (slot === 'morgen') {
    return st.streak > 0
      ? { title: 'Zeit für Deutsch', body: `Tag ${st.streak + 1} deiner Streak wartet. Eine 15-Minuten-Runde, und er gehört dir.` }
      : { title: 'Zeit für Deutsch', body: 'Eine 15-Minuten-Runde, und deine Streak startet heute.' };
  }
  if (slot === 'abend') {
    return st.streak > 0
      ? { title: 'Deine Streak braucht dich', body: `${st.streak} Tage am Stück. Heute fehlen noch ${min} Minuten, dann bleibt sie.` }
      : { title: 'Heute noch kein Deutsch', body: `${min} Minuten reichen, damit der Tag zählt.` };
  }
  return null;
}
