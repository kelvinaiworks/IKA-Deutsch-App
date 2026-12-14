// Reading check: which text comes next, reading speed and the 7-day average. Pure, tested with Deno.

export const KEEP_RUNS = 200;
// Faster than this is skimming, not reading: shown, but left out of the average.
export const SKIM_WPM = 500;

export const words = text => text.split(/\s+/).filter(w => /[a-zäöüß0-9]/i.test(w));

export function emptyReading() { return { done: [], runs: [] }; }

// Next unread text. Topics take turns: the one read least so far comes first, ties by list order.
export function nextText(texts, done = [], skip = 0) {
  const read = new Set(done);
  const unread = texts.filter(t => !read.has(t.id));
  if (!unread.length) return null;
  const count = {};
  for (const t of texts) count[t.thema] ??= 0;
  for (const t of texts) if (read.has(t.id)) count[t.thema]++;
  const order = Object.keys(count).sort((a, b) => count[a] - count[b]);
  const queue = order.flatMap(th => unread.filter(t => t.thema === th));
  return queue[skip % queue.length];
}

// Effective speed = words per minute x share of questions right. Skimming then does not pay off.
export function result(text, seconds, right, total) {
  const n = words(text.text).length;
  const wpm = seconds > 0 ? Math.round(n / (seconds / 60)) : 0;
  return { words: n, seconds: Math.round(seconds), wpm, right, total, eff: total ? Math.round(wpm * right / total) : wpm, skim: wpm > SKIM_WPM };
}

export function recordRead(reading, run) {
  const r = reading || emptyReading();
  const done = r.done.includes(run.id) ? r.done : [...r.done, run.id];
  return { done, runs: [...r.runs, run].slice(-KEEP_RUNS) };
}

// Average effective speed over the last 7 calendar days (single days swing too much).
export function avg7(runs, today) {
  const t = Date.parse(today);
  const recent = runs.filter(r => (t - Date.parse(r.date)) / 86400000 < 7 && r.eff > 0 && !r.skim);
  return recent.length ? Math.round(recent.reduce((s, r) => s + r.eff, 0) / recent.length) : null;
}

// Text read today, if any (the speaking challenge summarizes it).
export function readToday(reading, texts, today) {
  const run = [...(reading?.runs || [])].reverse().find(r => r.date === today);
  return run ? texts.find(t => t.id === run.id) || null : null;
}
