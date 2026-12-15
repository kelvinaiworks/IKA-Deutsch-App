// Reading check: which text comes next, reading speed and the 7-day average. Pure, tested with Deno.

export const KEEP_RUNS = 200;
// Faster than this is skimming, not reading: shown, but left out of the average.
export const SKIM_WPM = 500;
// Slower than this is slower than speaking: almost surely a break with the clock running. Left out too.
export const SLOW_WPM = 60;
// A reading check is about this long; the text is cut to fit your measured tempo.
export const READ_MINUTES = 7;
// Start value until there are measured runs (slow, careful reading in a second language).
export const DEFAULT_WPM = 150;

export const words = text => text.split(/\s+/).filter(w => /[a-zäöüß0-9]/i.test(w));

export function emptyReading() { return { done: [], runs: [], laut: [] }; }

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

// Long texts come in sections (each with its own question); a short text is one section.
export const sections = t => t.abschnitte || [{ text: t.text, fragen: t.fragen }];

// A run that counts. Reading aloud ('cwpm') may be slow, there the clock is always right.
export const isReal = (r, key) => r[key] > 0 && !r.skim && (key === 'cwpm' || !(r.wpm < SLOW_WPM));

// Your tempo: average words per minute of the last 5 real (not skimmed) runs.
export function tempo(runs = []) {
  const real = runs.filter(r => isReal(r, 'wpm')).slice(-5);
  return real.length ? Math.round(real.reduce((s, r) => s + r.wpm, 0) / real.length) : DEFAULT_WPM;
}

// The k sections to read: the first k-1 plus the last one, so the text always ends with its conclusion.
export function chosen(text, k) {
  const secs = sections(text);
  return k >= secs.length ? secs : [...secs.slice(0, k - 1), secs[secs.length - 1]];
}

// How many sections fill the reading time at this tempo: the first k whose words reach wpm x minutes.
export function pickSections(text, wpm, minutes = READ_MINUTES) {
  const secs = sections(text), goal = wpm * minutes;
  let n = 0;
  for (let k = 0; k < secs.length; k++) {
    n += words(secs[k].text).length;
    if (n >= goal) return k + 1;
  }
  return secs.length;
}

// Effective speed = words per minute x share of questions right. Skimming then does not pay off.
export function result(n, seconds, right, total) {
  const wpm = seconds > 0 ? Math.round(n / (seconds / 60)) : 0;
  return { words: n, seconds: Math.round(seconds), wpm, right, total, eff: total ? Math.round(wpm * right / total) : wpm, skim: wpm > SKIM_WPM, slow: wpm > 0 && wpm < SLOW_WPM };
}

export function recordRead(reading, run) {
  const r = reading || emptyReading();
  const done = r.done.includes(run.id) ? r.done : [...r.done, run.id];
  return { ...r, done, runs: [...r.runs, run].slice(-KEEP_RUNS) };
}

// Average effective speed over the last 7 calendar days (single days swing too much).
// key: 'eff' for silent reading, 'cwpm' for reading aloud.
export function avg7(runs, today, key = 'eff') {
  const t = Date.parse(today);
  const recent = runs.filter(r => {
    const days = (t - Date.parse(r.date)) / 86400000;
    return days >= 0 && days < 7 && isReal(r, key);
  });
  return recent.length ? Math.round(recent.reduce((s, r) => s + r[key], 0) / recent.length) : null;
}

// The curve: the 7-day average on every day that had a reading, within the last 60 days.
export function curve(runs, today, key = 'eff', days = 60) {
  const t = Date.parse(today);
  const dates = [...new Set(runs.filter(r => isReal(r, key)).map(r => r.date))].sort();
  return dates.filter(d => d <= today && (t - Date.parse(d)) / 86400000 < days)
    .map(date => ({ date, wert: avg7(runs, date, key) }));
}

// Text read today, if any (the speaking challenge summarizes it).
export function readToday(reading, texts, today) {
  const run = [...(reading?.runs || [])].reverse().find(r => r.date === today);
  return run ? texts.find(t => t.id === run.id) || null : null;
}

/* ---------- scale ---------- */

// Where the limits come from (native speakers, adults):
// silent: Brysbaert 2019, non-fiction: average 238, most adults 175 to 300.
// aloud: Trauzettel-Klosinski & Dietz 2012, German, age 18 to 35: average 179, SD 17, lower normal limit 142.
// Their words have 5.1 letters, ours 5.6, so the aloud values are lowered by about 9 % (164, limit 130).
// The studies have no "good" or "very good"; those steps are our own cut within their spread.
export const STUFEN = ['Aufbau', 'Unter Durchschnitt', 'Durchschnitt', 'Gut', 'Sehr gut'];
export const SKALA = {
  leise: { ab: [0, 130, 175, 250, 300], max: 360, mittel: 238 },
  laut: { ab: [0, 100, 140, 170, 190], max: 230, mittel: 164 },
};

// Step on the scale, and a goal that is close enough to reach: 10 % more, at most the next step.
export function einstufen(art, wpm) {
  const { ab } = SKALA[art];
  const stufe = ab.findLastIndex(v => wpm >= v);
  const next = ab[stufe + 1] ?? null;
  return { stufe, name: STUFEN[stufe], next, ziel: next === null ? null : Math.min(next, Math.ceil(wpm * 1.1 / 5) * 5) };
}
