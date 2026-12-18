// Practice time outside a round: levels, review, trainers, reading and speaking started from the home screen.
// Stored as state.practice = { 'YYYY-MM-DD': seconds }. Pure functions, tested with Deno.

// No tap and no scrolling for this long means the phone was put down: the time stops counting.
export const IDLE_MS = 60000;

// Seconds to add for the time since the last check. A jump (screen locked, app in the background) adds nothing.
export function activeSeconds(last, now, lastInput, handsFree = false) {
  const d = now - last;
  if (d <= 0 || d > 5000) return 0;
  return handsFree || now - lastInput <= IDLE_MS ? d / 1000 : 0;
}

export function addPractice(state, date, seconds) {
  const s = Math.round(seconds);
  if (s <= 0) return state;
  return { ...state, practice: { ...state.practice, [date]: (state.practice?.[date] || 0) + s } };
}

// Before 16.12.2026 this time was not measured. Passed levels prove there was practice, so each one is
// credited once with a careful estimate: 12 tasks at about 10 seconds.
export const LEVEL_SECONDS = 120;
export function estimateOldPractice(progress) {
  const out = {};
  for (const r of [...Object.values(progress.levels || {}), ...Object.values(progress.bosses || {})]) {
    if (r?.date) out[r.date] = (out[r.date] || 0) + LEVEL_SECONDS;
  }
  return out;
}

/* ---------- what was done today ---------- */

// progress.day = { date, review, schwach, level, artikel, lesen, sprechen }. Starts empty every day.
export const dayDone = (progress, date) => progress.day?.date === date ? progress.day : { date };

export function markDay(progress, date, step, n = 1) {
  const d = dayDone(progress, date);
  return { ...progress, day: { ...d, [step]: (d[step] || 0) + n } };
}

/* ---------- the one thing to do next ---------- */

export const REVIEW_GOAL = 20;  // cards per day that the day plan asks for
export const NEW_LIMIT = 20;    // more cards than this still waiting: no new level or article pack today

// Kelvin's goal is fewer grammar mistakes, so review, weak spot and level come before reading and speaking.
// Returns the steps of today in order, each with done = true or false.
export function dayPlan(progress, date, { due, weak, hasLevel, hasText, hasArtikel }) {
  const d = dayDone(progress, date);
  const reviewed = d.review || 0, steps = [];
  if (due || reviewed) steps.push({ id: 'review', done: !due || reviewed >= REVIEW_GOAL, n: Math.min(due, REVIEW_GOAL) });
  if (weak || d.schwach) steps.push({ id: 'schwach', done: !!d.schwach });
  if (d.level || (hasLevel && due <= NEW_LIMIT)) steps.push({ id: 'level', done: !!d.level });
  if (d.artikel || (hasArtikel && due <= NEW_LIMIT)) steps.push({ id: 'artikel', done: !!d.artikel });
  if (hasText || d.lesen) steps.push({ id: 'lesen', done: !!d.lesen });
  steps.push({ id: 'sprechen', done: !!d.sprechen });
  return steps;
}
