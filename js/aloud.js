// Reading aloud: compares the live transcript with the text, and the teleprompter tempo.
// Pure functions, tested with Deno. Recording itself lives in app.js (shared with the speaking challenge).
import { words } from './reading.js';

export const LOUD_SECONDS = 60;
// Shorter runs say too little about your tempo: shown, but not stored.
export const MIN_SECONDS = 30;
// A silence this long inside the reading is a stumble; a breath after a sentence is shorter.
export const STUMBLE_MS = 1000;
// Enough text that nobody runs out of it within the minute.
export const LOUD_WORDS = 280;

const NUMBERS = { null: '0', eins: '1', zwei: '2', drei: '3', vier: '4', fünf: '5', sechs: '6', sieben: '7', acht: '8', neun: '9', zehn: '10', elf: '11', zwölf: '12', zwanzig: '20', dreißig: '30', vierzig: '40', fünfzig: '50', hundert: '100', tausend: '1000' };
const ONE = new Set(['ein', 'eine', 'einen', 'einem', 'einer', 'eines']);

// Spelling differences of the recognizer (10 / zehn, ß / ss, hyphens, %) are not reading mistakes.
export function norm(word) {
  const w = word.toLowerCase().replace(/%/g, 'prozent').replace(/€/g, 'euro').replace(/[^a-zäöüß0-9]/g, '');
  return (Object.hasOwn(NUMBERS, w) ? NUMBERS[w] : w).replace(/ß/g, 'ss');
}

function editsAtMost1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = a.length >= b.length ? [a, b] : [b, a];
  return x.slice(i + 1) === (x.length === y.length ? y.slice(i + 1) : y.slice(i));
}

// Short words must match exactly (der/den). In long ones a single letter is usually the recognizer's doing.
export const same = (want, got) => want === got || (got === '1' && ONE.has(want))
  || (Math.min(want.length, got.length) >= 7 && editsAtMost1(want, got));

/**
 * Lines the transcript up with the beginning of the text.
 * @returns {{read:number, correct:number, wrong:number[], repeats:number}}
 *   read: how many words of the text were reached; wrong: their indexes that were skipped or misread.
 */
export function align(textWords, heardText) {
  const want = textWords.map(norm);
  const got = (heardText || '').split(/\s+/).map(norm).filter(Boolean);
  const n = want.length, m = got.length;
  if (!m) return { read: 0, correct: 0, wrong: [], repeats: 0 };
  const cost = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const step = Array.from({ length: n + 1 }, () => new Array(m + 1));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    if (!i && !j) continue;
    let best = Infinity, how = null;
    const tryIt = (c, s) => { if (c < best) { best = c; how = s; } };
    if (i && j) {
      const hit = same(want[i - 1], got[j - 1]);
      tryIt(cost[i - 1][j - 1] + (hit ? 0 : 1), [1, 1, hit]);
      // Compounds: the recognizer splits or joins them ("Spitzen Universitäten").
      for (const k of [2, 3]) if (j >= k && same(want[i - 1], got.slice(j - k, j).join(''))) tryIt(cost[i - 1][j - k], [1, k, true]);
      if (i > 1 && same(want[i - 2] + want[i - 1], got[j - 1])) tryIt(cost[i - 2][j - 1], [2, 1, true]);
    }
    if (i) tryIt(cost[i - 1][j] + 1, [1, 0, false]);
    if (j) tryIt(cost[i][j - 1] + 1, [0, 1, false]);
    cost[i][j] = best; step[i][j] = how;
  }
  // The reader stops somewhere in the text: the best fitting end, the later one on a tie.
  let end = 0;
  for (let i = 1; i <= n; i++) if (cost[i][m] <= cost[end][m]) end = i;

  const ok = new Array(end).fill(false);
  const extra = [];
  for (let i = end, j = m; i || j;) {
    const [di, dj, hit] = step[i][j];
    if (hit) for (let k = 1; k <= di; k++) ok[i - k] = true;
    if (!di) extra.push([i, got[j - 1]]);
    i -= di; j -= dj;
  }
  // Digits are written in many ways ("2002", "zweitausendzwei"): never count them as wrong.
  const wrong = ok.map((v, i) => (v || /\d/.test(want[i]) ? -1 : i)).filter(i => i >= 0);
  // A word said again (or started over) sits right next to the same word in the text.
  const repeats = extra.filter(([i, w]) => want.slice(Math.max(0, i - 3), Math.min(end, i + 2)).some(x => same(x, w))).length;
  return { read: end, correct: end - wrong.length, wrong, repeats };
}

// speech: result of analyseFrames (runs of [isSpeech, frames], first and last sound).
export function loudResult({ textWords, heard, speech, seconds, frameMs }) {
  const a = align(textWords, heard);
  // The clock starts with the first sound, not with the button.
  const time = Math.max(1, seconds - (speech.firstMs || 0) / 1000);
  const runs = speech.runs;
  const gaps = runs.filter(([s, n], i) => !s && i > 0 && i < runs.length - 1 && n * frameMs > STUMBLE_MS).length;
  return {
    read: a.read, correct: a.correct, wrong: a.wrong, seconds: Math.round(time),
    wpm: Math.round(a.read / (time / 60)), cwpm: Math.round(a.correct / (time / 60)),
    gaps, repeats: a.repeats, stumbles: gaps + a.repeats,
    // Almost nothing understood means the recognizer failed, not the reader.
    ok: a.read >= 10 && a.correct / a.read >= 0.5,
    counts: time >= MIN_SECONDS,
  };
}

// The first sections, enough for a minute of reading aloud.
export function loudPart(secs) {
  let n = 0;
  const k = secs.findIndex(a => (n += words(a.text).length) >= LOUD_WORDS);
  return k < 0 ? secs : secs.slice(0, k + 1);
}

// What is left to read silently: from the beginning of the sentence where reading aloud stopped.
export function restFrom(secs, read) {
  if (!read) return secs;
  let n = 0; // words before the current paragraph
  const out = [];
  for (const a of secs) {
    const keep = [];
    for (const p of a.text.split(/\n\s*\n/)) {
      const here = words(p).length;
      if (n >= read) keep.push(p);
      else if (n + here > read) {
        let seen = n, from = 0;
        const parts = p.split(/(?<=[.!?:]["“]?)\s+(?=["„A-ZÄÖÜ])/);
        for (let i = 0; i < parts.length; i++) {
          const w = words(parts[i]).length;
          if (seen + w > read) { from = i; break; }
          seen += w;
        }
        keep.push(parts.slice(from).join(' '));
      }
      n += here;
    }
    if (keep.length) out.push({ ...a, text: keep.join('\n\n') });
  }
  return out;
}

export function recordLoud(reading, run) {
  return { ...reading, laut: [...(reading.laut || []), run].slice(-200) };
}

/* ---------- teleprompter ---------- */

// Smaller steps are hard to see: 10 words per minute change the speed by only 5 %.
export const SCROLL_STEP = 20;
export const SCROLL_MIN = 60, SCROLL_MAX = 400;
// Until reading aloud is measured, the silent tempo has to do. It can be far too fast to speak.
export const SCROLL_GUESS_MAX = 170;

export const clampScroll = wpm => Math.min(SCROLL_MAX, Math.max(SCROLL_MIN, wpm));

// 10 % faster than your tempo. Reading aloud is slower than reading silently, so the loud runs decide.
export function scrollTempo(laut = [], silentWpm) {
  const last = laut.slice(-5);
  const base = last.length ? last.reduce((s, r) => s + r.wpm, 0) / last.length : Math.min(silentWpm, SCROLL_GUESS_MAX);
  return clampScroll(Math.round(base * 1.1 / 5) * 5);
}
