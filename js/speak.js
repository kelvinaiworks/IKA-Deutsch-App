// Speaking challenge: measuring filler words, pauses and tempo. Pure functions, tested with Deno.
// Audio side: loudness frames every FRAME_MS from the recording. Text side: the live transcript
// (iOS drops "ähm", so those are tapped by hand while listening back).

export const FRAME_MS = 50;
export const LENGTHS = [60, 90, 120];       // seconds, the ladder. Four steps need at least a minute.
export const PAUSE_SHORT = 700;             // ms, a pause you can hear
export const PAUSE_LONG = 1500;             // ms, a pause that feels like a gap
export const PREP_SECONDS = 60;             // time to think before a recording
export const GOOD_FPM = 2;                  // fillers per minute that sound confident
// Two recordings with all four steps: less help in this format, and the next length opens.
export const NEEDED = 2;
export const STUFEN = 3;   // 1 = questions and own keywords, 2 = own keywords, 3 = only the question

export const WORD_FILLERS = ['also', 'halt', 'quasi', 'sozusagen', 'irgendwie', 'eigentlich', 'genau'];
// Short phrases that buy time. Counted like the single words.
export const PHRASE_FILLERS = ['sag ich mal', 'sagen wir mal', 'keine ahnung', 'weißt du', 'und so'];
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
  const joined = ` ${w.join(' ')} `;
  for (const p of PHRASE_FILLERS) {
    const n = joined.split(` ${p} `).length - 1;
    if (n) fillers[p] = n;
  }
  const fillerCount = Object.values(fillers).reduce((a, b) => a + b, 0);
  return { words: w.length - sounds, fillers, fillerCount, sounds };
}

// Splits loudness frames into speech and silence. Noise floor = quietest 20 % of frames.
export function analyseFrames(frames, frameMs = FRAME_MS) {
  if (!frames.length) return { speakShare: 0, pauses: 0, longPauses: 0, pauseMs: 0, longestMs: 0, firstMs: 0, lastMs: 0, runs: [] };
  const sorted = [...frames].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.2)] || 0;
  // Someone who speaks almost without pauses has no silence among the quietest 20 %. Without the cap the
  // threshold would then sit above the voice and everything would count as silence.
  const loud = sorted[Math.floor(sorted.length * 0.8)] || 0;
  const thr = Math.max(Math.min(floor * 3, loud * 0.3), 0.01);
  const speech = frames.map(v => v > thr);
  const runs = [];
  let cur = speech[0], len = 0;
  for (const s of speech) { if (s === cur) len++; else { runs.push([cur, len]); cur = s; len = 1; } }
  runs.push([cur, len]);
  let speakFrames = 0, pauses = 0, longPauses = 0, pauseMs = 0, longestMs = 0;
  runs.forEach(([s, n], i) => {
    if (s) speakFrames += n;
    // Silence before the first and after the last word is not a pause.
    else if (i > 0 && i < runs.length - 1) {
      if (n * frameMs > PAUSE_SHORT) { pauses++; pauseMs += n * frameMs; longestMs = Math.max(longestMs, n * frameMs); }
      if (n * frameMs > PAUSE_LONG) longPauses++;
    }
  });
  const first = speech.indexOf(true), last = speech.lastIndexOf(true);
  return {
    speakShare: speakFrames / frames.length,
    pauses, longPauses, pauseMs, longestMs,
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
    spoken: Math.round(a.speakShare * seconds),        // seconds with voice
    pauseSec: +(a.pauseMs / 1000).toFixed(1),          // all pauses over 0.7 s together
    longestPause: +(a.longestMs / 1000).toFixed(1),
    transcript: !!(text && text.trim()),
  };
}

/* ---------- progress ---------- */

export function emptySpeak() { return { unlocked: LENGTHS[0], runs: [], best: {} }; }

// Adds a run and keeps the best (fewest fillers per minute) per length.
export function recordRun(speak, run) {
  const s = { ...emptySpeak(), ...(speak || {}) };
  const runs = [...s.runs, run].slice(-200);
  const best = { ...s.best };
  const prev = best[run.length];
  const fullLength = run.seconds >= run.length * 0.9;
  let newBest = false;
  if (fullLength && (!prev || run.fpm < prev.fpm)) { best[run.length] = { fpm: run.fpm, fillerTotal: run.fillerTotal, date: run.date }; newBest = !!prev; }
  return { speak: { ...s, runs, best }, newBest };
}

// Longest open length. States from before 22.12.2026 may still say 30.
export const topLength = speak => Math.max(speak?.unlocked || 0, LENGTHS[0]);
export const availableLengths = speak => LENGTHS.filter(l => l <= topLength(speak));

/* ---------- the four steps of a format ---------- */

export const stufe = (speak, format) => speak?.faden?.[format]?.stufe || 1;

// Which steps were said (done: four booleans), saved once per recording, into the newest run.
// hilfe = the help that was on the screen. With more help than the own level it does not count for the level.
export function recordSteps(speak, { format, length, seconds, hilfe, done }) {
  const s = { ...emptySpeak(), ...(speak || {}) }, alle = done.length > 0 && done.every(Boolean);
  const runs = s.runs.map((r, i) => i === s.runs.length - 1 ? { ...r, format, hilfe, schritte: done } : r);
  let { stufe: st = 1, n = 0 } = s.faden?.[format] || {}, stufeNeu = null;
  if (alle && hilfe >= st && st < STUFEN && ++n >= NEEDED) { st++; n = 0; stufeNeu = st; }
  let unlocked = topLength(s), ln = s.voll || 0, unlockedNow = null;
  const next = LENGTHS[LENGTHS.indexOf(length) + 1];
  if (alle && next && length === unlocked && seconds >= length * 0.75 && ++ln >= NEEDED) { unlocked = unlockedNow = next; ln = 0; }
  return { speak: { ...s, runs, unlocked, voll: ln, faden: { ...s.faden, [format]: { stufe: st, n } } }, alle, stufeNeu, unlockedNow };
}

/* ---------- summary of a text: terms, two tries, curve ---------- */

const flat = s => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
const stem = w => { for (const e of ['en', 'er', 'es', 'em', 'e', 'n', 's', 't']) if (w.endsWith(e) && w.length - e.length >= 5) return w.slice(0, -e.length); return w; };
const EMPTY_WORDS = ['sich', 'etwas', 'sein', 'im', 'in'];

// Which terms of the text were said, in any form ("hinterfragt", "Konflikte"). Compounds count too.
// Nouns only match capitalized words, so "ich sage" is not "die Sage".
export function termsUsed(text, begriffe) {
  const said = (text || '').match(/[A-Za-zÄÖÜäöüß]+/g) || [];
  const hasCaps = said.some(w => /^[A-ZÄÖÜ]/.test(w));
  return begriffe.map(b => b.wort).filter(wort => {
    const noun = /^(der|die|das) /.test(wort);
    // Umlauts may change in a plural, but "kürzen" must not match "kurzen".
    const norm = noun ? flat : x => x.toLowerCase();
    const parts = (wort.replace(/^(der|die|das) /, '').replace(/\(.*\)/, '').match(/[A-Za-zÄÖÜäöüß]+/g) || []).filter(p => !EMPTY_WORDS.includes(p));
    return parts.length > 0 && parts.every(p => {
      const capital = hasCaps && /^[A-ZÄÖÜ]/.test(p), n = norm(p), st = stem(n);
      return said.some(w => {
        if (capital && !/^[A-ZÄÖÜ]/.test(w)) return false;
        const x = norm(w);
        return n.length < 6 ? x === n || (x.startsWith(n) && x.length - n.length <= 2) : x.includes(st);
      });
    });
  });
}

// Second try against the first. better: 1 improved, -1 worse, 0 the same.
export function compareRuns(a, b) {
  const row = (label, key, dir, unit = '') => ({ label, a: a[key], b: b[key], unit, better: Math.sign((b[key] - a[key]) * dir) });
  const rows = [
    row('Sekunden gesprochen', 'spoken', 1),
    row('Längste Pause', 'longestPause', -1, ' s'),
    row('Pausen über 1,5 s', 'longPauses', -1),
  ];
  if (a.transcript && b.transcript) rows.push(row('Füllwörter pro Minute', 'fpm', -1), row('Begriffe benutzt', 'terms', 1));
  return rows;
}

// One thing to change in the second try. The biggest problem first.
export function nextFocus(r, length = LENGTHS[0]) {
  if (r.seconds < length * 0.75) return 'Nutze die ganze Zeit. Fehlt dir etwas, sag, was du selbst darüber denkst.';
  if (r.longPauses > 2) return 'Weniger lange Pausen. Schreib dir vorher zu jedem Schritt ein Stichwort auf.';
  if (r.fpm > GOOD_FPM) return 'Weniger Füllwörter. Mach an der Stelle einfach den Mund zu und atme kurz.';
  if (r.transcript && r.terms < 2) return 'Bau zwei Begriffe aus dem Text ein. So bleiben sie hängen.';
  return 'Das war schon gut. Sprich jetzt etwas ruhiger und beende jeden Satz sauber.';
}

// Average per day for one measure, newest 60 days. Very short recordings say nothing and are left out.
export function speakCurve(runs, today, value, days = 60) {
  const by = {};
  for (const r of runs || []) {
    const v = r.seconds >= 20 ? value(r) : null;
    if (v === null || v === undefined || Number.isNaN(v) || r.date > today) continue;
    if ((Date.parse(today) - Date.parse(r.date)) / 86400000 >= days) continue;
    (by[r.date] ||= []).push(v);
  }
  return Object.keys(by).sort().map(date => ({ date, wert: +(by[date].reduce((a, b) => a + b, 0) / by[date].length).toFixed(1) }));
}
