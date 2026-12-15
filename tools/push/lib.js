// Decides whether today's reminder goes out and what it says. Pure functions, tested with Deno.
// The GitHub job in IKA-Deutsch-Daten runs send.js at fixed UTC times; this file maps them to
// Berlin time, so summer and winter time both land on the same local minute.

import { streakInfo } from '../../js/game.js';

export const SLOTS = { '07:55': 'morgen', '19:55': 'abend' };

// Berlin date and HH:MM for a moment in time.
export function berlin(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

// "55 5 * * *" plus the real start time -> 'morgen', 'abend' or null.
// Uses the planned time, not the start time: GitHub often starts late, and a late run of the
// wrong cron line must not send a second message.
export function slotFor(schedule, now) {
  const m = /^(\d+) (\d+) /.exec(schedule || '');
  if (!m) return null;
  const planned = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), +m[2], +m[1]));
  return SLOTS[berlin(planned).time] || null;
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
