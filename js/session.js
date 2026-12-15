// Builds the daily round from the minutes the user picked.
// Pure functions only (no DOM), so the logic can be tested with Deno.

export const TIME_OPTIONS = [5, 10, 15, 20, 30];

// Fixed order inside a round: review first (forgetting is the biggest loss), then the rest.
export const BLOCKS = {
  wiederholung: { title: 'Wiederholung', short: 'Karten', task: 5, text: 'Karten von gestern und vorgestern. Erst antworten, dann aufdecken.' },
  grammatik:    { title: 'Grammatik-Level', short: 'Grammatik', task: 4, text: 'Ein Level auf deiner Karte. Am Ende jeder Welt wartet ein Boss.' },
  sprechen:     { title: 'Sprech-Challenge', short: 'Sprechen', task: 6, text: 'Ein Thema, ein Timer. Danach anhören und jedes "ähm" antippen.' },
  lesen:        { title: 'Lese-Check', short: 'Lesen', task: 7, text: '' },
  autoscroll:   { title: 'Auto-Scroll-Training', short: 'Tempo', task: 7, text: 'Text läuft wie ein Teleprompter, etwas schneller als dein Tempo. Laut mitlesen.' },
  buch:         { title: 'Buch-Satzsammler', short: 'Buch', task: 8, text: 'Gute Sätze aus deinem Buch abtippen, sie werden zu Karten.' },
};
// Reading comes before speaking: the speaking challenge then summarizes the text just read.
const ORDER = ['wiederholung', 'grammatik', 'lesen', 'sprechen', 'autoscroll', 'buch'];

// Minutes per block for each time option. Reading is a full 7 minutes, so only rounds from 15 minutes have it.
export const TABLE = {
  5:  { wiederholung: 2, sprechen: 3 },
  10: { wiederholung: 2, grammatik: 4, sprechen: 4 },
  15: { wiederholung: 2, grammatik: 3, lesen: 7, sprechen: 3 },
  20: { wiederholung: 2, grammatik: 4, lesen: 7, sprechen: 4, autoscroll: 3 },
  30: { wiederholung: 3, grammatik: 7, lesen: 7, sprechen: 5, autoscroll: 4, buch: 4 },
};

// Any value is snapped down to the nearest offered option, never below 5.
export function snapMinutes(min) {
  const m = Number(min) || 0;
  let pick = TIME_OPTIONS[0];
  for (const o of TIME_OPTIONS) if (m >= o) pick = o;
  return pick;
}

// "YYYY-MM-DD" in local time (a round at 00:30 belongs to the new day).
export function localDate(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Whole days since 2026-01-01. Used to alternate the reading check A/B day by day.
export function dayIndex(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 86400000);
}

// The reading check alternates: even day = all silent, odd day = one minute aloud first.
export const isLoudDay = date => dayIndex(date) % 2 !== 0;

/**
 * @param {number} minutes  chosen time (snapped to 5/10/15/20/30)
 * @param {{dueCards?: number|null, date?: string, lautDone?: boolean}} opts
 *        dueCards: number of review cards due; 0 means review is skipped and its time moves on.
 *                  null/undefined = unknown, keep the review block.
 * @returns {{minutes:number, date:string, blocks:Array<{id:string, minutes:number, title:string, short:string, text:string, task:number, variant?:string}>}}
 */
export function buildRound(minutes, opts = {}) {
  const total = snapMinutes(minutes);
  const date = opts.date || localDate();
  const plan = { ...TABLE[total] };

  // Nothing to review yet (new user, or all cards done): give that time to grammar, else speaking.
  if (opts.dueCards === 0 && plan.wiederholung) {
    const target = plan.grammatik ? 'grammatik' : 'sprechen';
    plan[target] += plan.wiederholung;
    plan.wiederholung = 0;
  }

  // Reading aloud is measured once a day; after that the reading check is silent again.
  const leise = !isLoudDay(date) || !!opts.lautDone;

  const blocks = ORDER.filter(id => plan[id] > 0).map(id => {
    const b = { id, minutes: plan[id], ...BLOCKS[id] };
    if (id === 'lesen') {
      b.variant = leise ? 'leise' : 'laut';
      b.title = leise ? 'Lese-Check: leise lesen' : 'Lese-Check: laut und leise';
      b.text = leise
        ? 'Etwa 7 Minuten lesen, so lang wie dein Tempo es braucht. Danach Fragen, dann fasst du den Text mündlich zusammen.'
        : 'Eine Minute laut vorlesen, die App hört mit. Dann liest du denselben Text leise zu Ende. Danach Fragen und deine Zusammenfassung. Du kannst auch nur leise lesen.';
    }
    return b;
  });

  return { minutes: total, date, blocks };
}
