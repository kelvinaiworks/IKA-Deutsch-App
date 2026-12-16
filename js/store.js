// All learning data lives in one JSON object in localStorage (only on this iPhone).
// State changes are pure functions so they can be tested with Deno; load/save touch storage.

import { estimateOldPractice } from './practice.js';

export const STORAGE_KEY = 'ika-deutsch-v1';
export const SCHEMA = 1;

export function emptyState(now = new Date()) {
  return {
    schema: SCHEMA,
    createdAt: now.toISOString(),
    settings: { lastMinutes: 15 },
    history: [],   // finished or aborted rounds: {date, minutes, startedAt, endedAt, blocks:[{id, minutes, seconds, done}]}
    practice: {},  // seconds per day practised outside a round, see practice.js
    cards: [],     // review cards
    progress: {},  // worlds/levels
    current: null, // round in progress, so closing the app does not lose it
  };
}

// Fill in fields that older backups may miss, so new versions can read old data.
export function migrate(raw) {
  const base = emptyState();
  const s = { ...base, ...raw, settings: { ...base.settings, ...(raw.settings || {}) } };
  if (!Array.isArray(s.history)) s.history = [];
  if (!Array.isArray(s.cards)) s.cards = [];
  if (typeof s.progress !== 'object' || s.progress === null) s.progress = {};
  if (!raw.practice || typeof raw.practice !== 'object') s.practice = estimateOldPractice(s.progress);
  s.schema = SCHEMA;
  return s;
}

export function load(storage = globalThis.localStorage) {
  try {
    const txt = storage.getItem(STORAGE_KEY);
    return txt ? migrate(JSON.parse(txt)) : emptyState();
  } catch (_) {
    return emptyState();
  }
}

export function save(state, storage = globalThis.localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* ---------- Round lifecycle ---------- */

export function startRound(state, round, now = Date.now()) {
  return {
    ...state,
    settings: { ...state.settings, lastMinutes: round.minutes },
    current: {
      date: round.date,
      minutes: round.minutes,
      startedAt: now,
      index: 0,
      blockStartedAt: now,
      blocks: round.blocks.map(b => ({ ...b, seconds: 0, done: false })),
    },
  };
}

// Close the running block: done=true for "Fertig", false for "Überspringen".
export function finishBlock(state, done, now = Date.now()) {
  const c = state.current;
  if (!c) return state;
  const blocks = c.blocks.map((b, i) => i === c.index
    ? { ...b, seconds: b.seconds + Math.max(0, Math.round((now - c.blockStartedAt) / 1000)), done }
    : b);
  return { ...state, current: { ...c, blocks, index: c.index + 1, blockStartedAt: now } };
}

// The app goes to the background: keep the time so far, the pause itself does not count.
export function pauseBlock(state, now = Date.now()) {
  const c = state.current;
  if (!c || !c.blocks[c.index]) return state;
  const add = Math.max(0, Math.round((now - c.blockStartedAt) / 1000));
  return { ...state, current: { ...c, blockStartedAt: now, blocks: c.blocks.map((b, i) => i === c.index ? { ...b, seconds: b.seconds + add } : b) } };
}

export function isRoundOver(state) {
  return !!state.current && state.current.index >= state.current.blocks.length;
}

// Move the current round into history (also used when aborting halfway).
export function endRound(state, now = Date.now()) {
  const c = state.current;
  if (!c) return state;
  const entry = {
    date: c.date,
    minutes: c.minutes,
    startedAt: c.startedAt,
    endedAt: now,
    blocks: c.blocks.map(({ id, minutes, seconds, done }) => ({ id, minutes, seconds, done })),
  };
  return { ...state, current: null, history: [...state.history, entry] };
}

/* ---------- Stats for the home screen ---------- */

export function practicedSeconds(entry) {
  return entry.blocks.reduce((s, b) => s + (b.seconds || 0), 0);
}

export function todayStats(state, date) {
  const today = state.history.filter(h => h.date === date);
  return { rounds: today.length, seconds: today.reduce((s, h) => s + practicedSeconds(h), 0) + (state.practice?.[date] || 0) };
}

export function totals(state) {
  return {
    rounds: state.history.length,
    seconds: state.history.reduce((s, h) => s + practicedSeconds(h), 0) + Object.values(state.practice || {}).reduce((s, n) => s + n, 0),
    days: new Set([...state.history.map(h => h.date), ...Object.keys(state.practice || {})]).size,
  };
}

/* ---------- Backup ---------- */

export function backupFileName(date) {
  return `deutsch-backup-${date}.json`;
}

export function toBackup(state, now = new Date()) {
  return JSON.stringify({ app: 'IKA Deutsch App', exportedAt: now.toISOString(), state }, null, 1);
}

// Throws a German message when the file is not a backup of this app.
export function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch (_) { throw new Error('Die Datei ist kein gültiges Backup (kein JSON).'); }
  if (!data || data.app !== 'IKA Deutsch App' || typeof data.state !== 'object') {
    throw new Error('Die Datei ist kein Backup dieser App.');
  }
  return migrate(data.state);
}
