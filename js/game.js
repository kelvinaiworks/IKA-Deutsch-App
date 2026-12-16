// Game layer: streak, XP, ranks and the level map. Pure functions over the stored state,
// nothing is cached, so the numbers can never drift from the history. Tested with Deno.

import { practicedSeconds } from './store.js';

/* ---------- Rules ---------- */

// A day counts for the streak from 4 minutes of real practice, in a round or outside of it. A 5-minute round finished
// a little early (80 %) still counts; tapping through in seconds does not.
export const STREAK_MIN_SECONDS = 240;
export const XP_PER_MINUTE = 10;
export const XP_FULL_ROUND = 20;     // all blocks done and at least 80 % of the planned time
export const XP_LEVEL = 30;          // per finished level
export const XP_BOSS = 100;          // per beaten boss
export const JOKER_EVERY = 7;        // one streak joker per 7 counted days in a row
export const JOKER_MAX = 2;

export const RANKS = [
  { name: 'Praktikant', xp: 0 },
  { name: 'Werkstudent', xp: 300 },
  { name: 'Junior', xp: 900 },
  { name: 'Senior', xp: 2000 },
  { name: 'Teamleiter', xp: 4000 },
  { name: 'Abteilungsleiter', xp: 7000 },
  { name: 'Geschäftsführer', xp: 11000 },
  { name: 'CEO', xp: 16000 },
];

/* ---------- Worlds ---------- */

export const WORLDS = [
  { id: 'w1', name: 'Artikel-Dschungel', focus: true, levels: [
    'Die: -ung, -heit, -keit', 'Die: -schaft, -ion, -tät, -ik', 'Das: -chen, -lein, -ment, -um',
    'Der: -ling, -ismus, -or, -ant', 'Der: Tage, Monate, Jahreszeiten', '-heit oder -keit?',
    'Zusammengesetzte Wörter', 'Plural-Muster 1', 'Plural-Muster 2', 'Gemischtes Training'] },
  { id: 'w2', name: 'Fall-Fabrik', focus: true, levels: [
    'Wer? Wen? Wem? Wessen?', 'Akkusativ: der wird den', 'Dativ: dem, der, den', 'DOGFU: durch, ohne, gegen, für, um',
    'aus, bei, mit, nach, seit, von, zu', 'Wo oder wohin?', 'Genitiv: wegen, trotz, während, statt',
    'Adjektive nach der/die/das', 'Adjektive nach ein/kein', 'Gemischtes Training'] },
  { id: 'w3', name: 'Satz-Baustelle', focus: true, levels: [
    'Verb auf Platz 2', 'Was vorne stehen darf', 'weil und dass: Verb ans Ende', 'obwohl, wenn, ob',
    'Nebensatz vorne', 'ADUSO: Platz 0', 'TeKaMoLo', 'Relativsätze', 'Indirekte Fragen', 'Gemischtes Training'] },
  { id: 'w4', name: 'Zeitmaschine', levels: [
    'Perfekt mit haben', 'Perfekt mit sein', 'Präteritum: war, hatte, ging', 'Konjunktiv II: würde, könnte, hätte',
    'Höflich vorschlagen', 'Plusquamperfekt', 'Futur I und II', 'Indirekte Rede: sei, habe'] },
  { id: 'w5', name: 'Wortschatz-Tresor', levels: [
    'Verben mit Präposition 1', 'Verben mit Präposition 2', 'Statt "machen"', 'Statt "sagen" und "gut"',
    'Formell oder locker', 'Business-Wörter', 'Redewendungen', 'Wortfamilien'] },
  { id: 'w6', name: 'Die Bühne', levels: [
    'Pause statt ähm', 'PREP-Formel', 'Dreierregel', 'Meinung sagen', 'Widersprechen',
    'Zusammenfassen', 'Geschichte erzählen', 'Präsentation eröffnen und schließen'] },
];

export const levelKey = (worldId, i) => `${worldId}-${i + 1}`;

/* ---------- Per-round XP ---------- */

// Time beyond 150 % of the plan does not earn more: leaving the timer running is not practice.
function cappedSeconds(entry) {
  return entry.blocks.reduce((s, b) => s + Math.min(b.seconds || 0, b.minutes * 60 * 1.5), 0);
}

export function isFullRound(entry) {
  return entry.blocks.length > 0
    && entry.blocks.every(b => b.done)
    && practicedSeconds(entry) >= entry.minutes * 60 * 0.8;
}

export function roundXp(entry) {
  return Math.floor(cappedSeconds(entry) / 60) * XP_PER_MINUTE + (isFullRound(entry) ? XP_FULL_ROUND : 0);
}

/* ---------- Totals ---------- */

export function totalXp(state) {
  const rounds = state.history.reduce((s, h) => s + roundXp(h), 0);
  const levels = Object.keys(state.progress.levels || {}).length * XP_LEVEL;
  const bosses = Object.keys(state.progress.bosses || {}).length * XP_BOSS;
  const packs = p => Object.keys(p?.packs || {}).length * XP_LEVEL;
  const syn = packs(state.progress.syn) + packs(state.progress.esel) + packs(state.progress.artikel);
  const free = Object.values(state.practice || {}).reduce((s, n) => s + Math.floor(n / 60) * XP_PER_MINUTE, 0);
  return rounds + levels + bosses + syn + free;
}

export function rankFor(xp) {
  let i = 0;
  for (let k = 0; k < RANKS.length; k++) if (xp >= RANKS[k].xp) i = k;
  const cur = RANKS[i], next = RANKS[i + 1] || null;
  const share = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { index: i, name: cur.name, next: next && next.name, toNext: next ? next.xp - xp : 0, share };
}

/* ---------- Streak ---------- */

const addDays = (dateStr, n) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
};

export function secondsByDay(state) {
  const map = {};
  for (const h of state.history) map[h.date] = (map[h.date] || 0) + cappedSeconds(h);
  for (const [d, n] of Object.entries(state.practice || {})) map[d] = (map[d] || 0) + n;
  return map;
}

/**
 * Walks every day from the first practice up to today.
 * Counted day: streak +1 (every 7th earns a joker, max 2).
 * Missed day before today: a joker covers it (streak stays), otherwise the streak resets.
 * Today not yet counted: the streak is still alive, it just has not grown today.
 */
export function streakInfo(state, today) {
  const byDay = secondsByDay(state);
  const days = Object.keys(byDay).sort();
  let streak = 0, jokers = 0, best = 0, jokersUsed = 0;
  if (days.length) {
    for (let d = days[0]; d <= today; d = addDays(d, 1)) {
      const counted = (byDay[d] || 0) >= STREAK_MIN_SECONDS;
      if (counted) {
        streak++;
        if (streak % JOKER_EVERY === 0) jokers = Math.min(JOKER_MAX, jokers + 1);
      } else if (d < today) {
        if (streak > 0 && jokers > 0) { jokers--; jokersUsed++; } else streak = 0;
      }
      best = Math.max(best, streak);
    }
  }
  const todaySeconds = byDay[today] || 0;
  return {
    streak, best, jokers, jokersUsed,
    todayCounted: todaySeconds >= STREAK_MIN_SECONDS,
    todayMissingSeconds: Math.max(0, STREAK_MIN_SECONDS - todaySeconds),
  };
}

/* ---------- Map ---------- */

export function worldUnlocked(progress, wi) {
  if (wi === 0) return true;
  const prev = WORLDS[wi - 1].id;
  return !!(progress.bosses || {})[prev] || (progress.unlockedWorlds || []).includes(WORLDS[wi].id);
}

export function levelState(progress, wi, li) {
  const levels = progress.levels || {};
  const w = WORLDS[wi];
  if (levels[levelKey(w.id, li)]) return 'done';
  if (!worldUnlocked(progress, wi)) return 'locked';
  if (li === 0 || levels[levelKey(w.id, li - 1)]) return 'open';
  return 'locked';
}

export function bossState(progress, wi) {
  const w = WORLDS[wi];
  if ((progress.bosses || {})[w.id]) return 'done';
  const allDone = w.levels.every((_, li) => (progress.levels || {})[levelKey(w.id, li)]);
  return allDone && worldUnlocked(progress, wi) ? 'open' : 'locked';
}

// The next thing to play: first open level, or an open boss. null when everything is done.
export function nextStep(progress) {
  for (let wi = 0; wi < WORLDS.length; wi++) {
    const w = WORLDS[wi];
    for (let li = 0; li < w.levels.length; li++) {
      if (levelState(progress, wi, li) === 'open') return { type: 'level', wi, li, key: levelKey(w.id, li), title: w.levels[li], world: w.name };
    }
    if (bossState(progress, wi) === 'open') return { type: 'boss', wi, key: `${w.id}-boss`, title: `Boss: ${w.name}`, world: w.name };
  }
  return null;
}

export function mapStats(progress) {
  const total = WORLDS.reduce((s, w) => s + w.levels.length, 0);
  return {
    levelsDone: Object.keys(progress.levels || {}).length,
    levelsTotal: total,
    bossesDone: Object.keys(progress.bosses || {}).length,
  };
}
