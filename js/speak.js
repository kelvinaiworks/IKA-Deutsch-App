// Speaking challenge: measuring filler words, pauses and tempo. Pure functions, tested with Deno.
// Audio side: loudness frames every FRAME_MS from the recording. Text side: the live transcript
// (iOS drops "ähm", so those are tapped by hand while listening back).

export const FRAME_MS = 50;
export const LENGTHS = [30, 60, 90, 120];   // seconds, the ladder
export const PAUSE_SHORT = 700;             // ms, a pause you can hear
export const PAUSE_LONG = 1500;             // ms, a pause that feels like a gap
// Unlock the next length: at most 2 fillers per minute and at most 2 long pauses in one run.
export const UNLOCK_FPM = 2;
export const UNLOCK_LONG_PAUSES = 2;

export const WORD_FILLERS = ['also', 'halt', 'quasi', 'sozusagen', 'irgendwie', 'eigentlich', 'genau'];
const SOUND_FILLERS = ['äh', 'ähm', 'öhm', 'hm', 'ähh', 'ehm'];

const words = text => (text.toLowerCase().match(/[a-zäöüß]+/g) || []);

// "Genau" and "also" are only fillers when used as a crutch; we count them anyway and show them,
// so the speaker can judge. Sound fillers rarely appear (iOS drops them) but count if they do.
export function analyseText(text) {
  const w = words(text || '');
  const fillers = {};
  let sounds = 0;
  for (const x of w) {
    if (WORD_FILLERS.includes(x)) fillers[x] = (fillers[x] || 0) + 1;
    if (SOUND_FILLERS.includes(x)) sounds++;
  }
  const fillerCount = Object.values(fillers).reduce((a, b) => a + b, 0);
  return { words: w.length - sounds, fillers, fillerCount, sounds };
}

// Splits loudness frames into speech and silence. Noise floor = quietest 20 % of frames.
export function analyseFrames(frames, frameMs = FRAME_MS) {
  if (!frames.length) return { speakShare: 0, pauses: 0, longPauses: 0, firstMs: 0, lastMs: 0, runs: [] };
  const sorted = [...frames].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.2)] || 0;
  const thr = Math.max(floor * 3, 0.01);
  const speech = frames.map(v => v > thr);
  const runs = [];
  let cur = speech[0], len = 0;
  for (const s of speech) { if (s === cur) len++; else { runs.push([cur, len]); cur = s; len = 1; } }
  runs.push([cur, len]);
  let speakFrames = 0, pauses = 0, longPauses = 0;
  runs.forEach(([s, n], i) => {
    if (s) speakFrames += n;
    // Silence before the first and after the last word is not a pause.
    else if (i > 0 && i < runs.length - 1) {
      if (n * frameMs > PAUSE_SHORT) pauses++;
      if (n * frameMs > PAUSE_LONG) longPauses++;
    }
  });
  const first = speech.indexOf(true), last = speech.lastIndexOf(true);
  return {
    speakShare: speakFrames / frames.length,
    pauses, longPauses,
    firstMs: first < 0 ? 0 : first * frameMs,
    lastMs: last < 0 ? 0 : (last + 1) * frameMs,
    runs,
  };
}

// Words per minute from the first to the last spoken word, not from tapping start.
export function wpm(wordCount, firstMs, lastMs) {
  const min = (lastMs - firstMs) / 60000;
  return min > 0.05 && wordCount ? Math.round(wordCount / min) : 0;
}

// One finished run. ahm = tapped while listening back, text = live transcript ('' when none).
export function summarize({ seconds, frames, text, ahm, frameMs = FRAME_MS }) {
  const a = analyseFrames(frames, frameMs);
  const t = analyseText(text);
  const total = ahm + t.fillerCount + t.sounds;
  const minutes = Math.max(seconds / 60, 0.25);
  return {
    seconds: Math.round(seconds),
    words: t.words,
    wpm: wpm(t.words, a.firstMs, a.lastMs),
    ahm: ahm + t.sounds,
    fillers: t.fillers,
    fillerTotal: total,
    fpm: +(total / minutes).toFixed(1),
    pauses: a.pauses,
    longPauses: a.longPauses,
    speakShare: Math.round(a.speakShare * 100),
    transcript: !!(text && text.trim()),
  };
}

/* ---------- progress ---------- */

export function emptySpeak() { return { unlocked: LENGTHS[0], runs: [], best: {} }; }

// Adds a run, keeps the best (fewest fillers per minute) per length, unlocks the next length.
export function recordRun(speak, run) {
  const s = { ...emptySpeak(), ...(speak || {}) };
  const runs = [...s.runs, run].slice(-200);
  const best = { ...s.best };
  const prev = best[run.length];
  const fullLength = run.seconds >= run.length * 0.9;
  let newBest = false;
  if (fullLength && (!prev || run.fpm < prev.fpm)) { best[run.length] = { fpm: run.fpm, fillerTotal: run.fillerTotal, date: run.date }; newBest = !!prev; }
  let unlocked = s.unlocked, unlockedNow = null;
  const next = LENGTHS[LENGTHS.indexOf(run.length) + 1];
  if (next && run.length === s.unlocked && fullLength && run.fpm <= UNLOCK_FPM && run.longPauses <= UNLOCK_LONG_PAUSES) {
    unlocked = next; unlockedNow = next;
  }
  return { speak: { unlocked, runs, best }, newBest, unlockedNow };
}

export const availableLengths = speak => LENGTHS.filter(l => l <= (speak?.unlocked || LENGTHS[0]));
