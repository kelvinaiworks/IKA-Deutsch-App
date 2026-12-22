// Exercise engine: level runs, scoring, boss, placement test. Pure functions, tested with Deno.
//
// Item shapes (written in js/content/*.js):
//   choice: { t: 'c', s: 'Sentence with ___', o: ['der', 'die'], a: 'die', e: 'why', k?: 1 }
//   order:  { t: 'o', start: 'Morgen', w: ['habe', 'ich', 'Zeit'], end?: '?', alt?: [[...]], e: 'why' }
// For choice items `a` is the answer text, not an index, so a typo shows up in the tests.

import { WORLDS, levelKey } from './game.js';
import W1 from './content/w1.js';
import W2 from './content/w2.js';
import W3 from './content/w3.js';
import W4 from './content/w4.js';
import W5 from './content/w5.js';
import W6 from './content/w6.js';
import { synItems } from './content/synonyme.js';
import { eselItems } from './content/esel.js';
import { artikelItems } from './content/artikel.js';
import { PAIRS, WO_KEY, woItems } from './content/wowohin.js';

export const CONTENT = { w1: W1, w2: W2, w3: W3, w4: W4, w5: W5, w6: W6 };
export const PASS = 0.8;          // levels, boss and placement: 80 % right on the first try
export const MIX_SIZE = 12;       // "Gemischtes Training"
export const BOSS_SIZE = 15;
export const TEST_PER_WORLD = 7;  // placement test: 7 items per focus world (worlds 1-3, the weak spots)
export const TEST_KNOWN = 6;      // 6 of 7 right = this world sits

export const hasContent = wi => !!CONTENT[WORLDS[wi]?.id];

/* ---------- random helpers (rng injectable for tests) ---------- */

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const sample = (arr, n, rng) => shuffle(arr, rng).slice(0, n);

/* ---------- items ---------- */

// Every written item of a world, with a stable id for the mistake list and the review cards.
export function worldItems(wid) {
  const levels = CONTENT[wid] || [];
  return levels.flatMap((lv, li) => (lv.items || []).map((it, i) => ({ ...it, id: `${wid}-${li + 1}-${i + 1}`, li })));
}

export function levelInfo(wi, li) {
  const w = WORLDS[wi];
  const lv = (CONTENT[w.id] || [])[li] || {};
  return { title: w.levels[li], world: w.name, rule: lv.rule || '', tip: lv.tip || '', mix: !!lv.mix };
}

export function levelItems(wi, li, rng = Math.random) {
  const wid = WORLDS[wi].id;
  const lv = (CONTENT[wid] || [])[li];
  if (!lv) return [];
  if (lv.mix) return sample(worldItems(wid), MIX_SIZE, rng);
  return shuffle(worldItems(wid).filter(it => it.li === li), rng);
}

// The boss draws evenly from every level, so no topic is left out.
export function bossItems(wi, rng = Math.random) {
  const all = worldItems(WORLDS[wi].id);
  const byLevel = {};
  for (const it of all) (byLevel[it.li] ||= []).push(it);
  const pools = Object.values(byLevel).map(p => shuffle(p, rng));
  const out = [];
  for (let round = 0; out.length < BOSS_SIZE && pools.some(p => p.length > round); round++) {
    for (const p of shuffle(pools, rng)) if (p[round] && out.length < BOSS_SIZE) out.push(p[round]);
  }
  return shuffle(out, rng);
}

// One item from each of the first 7 levels of every focus world (1-3). Worlds 4-6 open one by one. Fixed picks, mixed order.
export function placementItems(rng = Math.random) {
  const out = [];
  WORLDS.forEach((w, wi) => {
    if (!w.focus || !hasContent(wi)) return;
    const all = worldItems(w.id);
    for (let li = 0; li < TEST_PER_WORLD; li++) {
      const lv = all.filter(it => it.li === li);
      if (lv.length) out.push({ ...lv[(li * 5 + 3) % lv.length], wi });
    }
  });
  return shuffle(out, rng);
}

/* ---------- showing and checking one item ---------- */

// Short options (articles, endings) keep their natural order, long ones are shuffled.
export function choiceOrder(item, rng = Math.random) {
  const idx = item.o.map((_, i) => i);
  const keep = item.k || item.o.every(o => o.length <= 6);
  return keep ? idx : shuffle(idx, rng);
}

// Chips never start in the right order, otherwise the task solves itself.
export function chipOrder(item, rng = Math.random) {
  const idx = item.w.map((_, i) => i);
  if (idx.length < 2) return idx;
  let out = shuffle(idx, rng);
  for (let n = 0; n < 10 && out.every((v, i) => v === i); n++) out = shuffle(idx, rng);
  if (out.every((v, i) => v === i)) out = [...idx.slice(1), idx[0]];
  return out;
}

export function isCorrectOrder(item, words) {
  const said = words.join(' ');
  return [item.w, ...(item.alt || [])].some(v => v.join(' ') === said);
}

// "-ung" fills a word ending (Entscheid___ -> Entscheidung); a sentence start gets a capital letter.
export function fill(s, opt) {
  const word = opt.startsWith('-') ? opt.slice(1) : opt;
  const out = s.replace('___', word);
  return s.startsWith('___') ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}

export function orderSentence(item, words = item.w) {
  return `${item.start ? item.start + ' ' : ''}${words.join(' ')}${item.end ?? '.'}`;
}

/* ---------- a run through a list of items ---------- */

// retry: a wrong item comes back once at the end. Only the first try counts for the score.
export function newRun(items, { retry = true } = {}) {
  return { items, queue: items.map((_, i) => i), pos: 0, first: {}, retry };
}

export const currentItem = run => run.items[run.queue[run.pos]];
export const isOver = run => run.pos >= run.queue.length;

export function answer(run, correct) {
  const i = run.queue[run.pos];
  const firstTry = !(i in run.first);
  const first = firstTry ? { ...run.first, [i]: correct } : run.first;
  const queue = !correct && firstTry && run.retry ? [...run.queue, i] : run.queue;
  return { ...run, first, queue, pos: run.pos + 1 };
}

export function score(run) {
  const total = run.items.length;
  const right = Object.values(run.first).filter(Boolean).length;
  return { right, total, share: total ? right / total : 0, passed: total > 0 && right / total >= PASS };
}

export const mistakes = run => Object.entries(run.first).filter(([, ok]) => !ok).map(([i]) => run.items[+i]);

/* ---------- writing results into progress ---------- */

export const recordMistakes = (progress, run) => ({ ...progress, mistakes: countMistakes(progress, run) });

function countMistakes(progress, run) {
  const m = { ...(progress.mistakes || {}) };
  for (const it of mistakes(run)) if (it.id) m[it.id] = (m[it.id] || 0) + 1;
  return m;
}

// Returns { progress, newlyPassed }. A pass is kept forever; a later weaker run never removes it.
export function recordLevel(progress, wi, li, run, date) {
  const key = levelKey(WORLDS[wi].id, li);
  const sc = score(run);
  const levels = { ...(progress.levels || {}) };
  const before = levels[key];
  if (sc.passed) levels[key] = { best: Math.max(sc.share, before?.best || 0), date };
  return { progress: { ...progress, levels, mistakes: countMistakes(progress, run) }, newlyPassed: sc.passed && !before };
}

export function recordBoss(progress, wi, run, date) {
  const wid = WORLDS[wi].id;
  const sc = score(run);
  const bosses = { ...(progress.bosses || {}) };
  const before = bosses[wid];
  if (sc.passed) bosses[wid] = { best: Math.max(sc.share, before?.best || 0), date };
  return { progress: { ...progress, bosses, mistakes: countMistakes(progress, run) }, newlyPassed: sc.passed && !before };
}

// Per world: right / total. A world that sits (6 of 7) unlocks the next world directly.
export function placementResult(run) {
  const per = {};
  run.items.forEach((it, i) => {
    const r = (per[it.wi] ||= { wi: it.wi, name: WORLDS[it.wi].name, right: 0, total: 0, weak: [] });
    r.total++;
    if (run.first[i]) r.right++;
    else if (!r.weak.includes(WORLDS[it.wi].levels[it.li])) r.weak.push(WORLDS[it.wi].levels[it.li]);
  });
  return Object.values(per).map(r => ({ ...r, known: r.right >= TEST_KNOWN }));
}

export function applyPlacement(progress, result, date) {
  const unlocked = new Set(progress.unlockedWorlds || []);
  for (const r of result) if (r.known && WORLDS[r.wi + 1]) unlocked.add(WORLDS[r.wi + 1].id);
  return {
    ...progress,
    unlockedWorlds: [...unlocked],
    placement: { date, scores: Object.fromEntries(result.map(r => [WORLDS[r.wi].id, `${r.right}/${r.total}`])) },
  };
}

/* ---------- lookup for review cards ---------- */

// Sentences made from the user's own spoken errors live in the progress, not in content. The app
// says where to find them, so that review cards work for them too.
let own = () => [];
export const setOwnItems = fn => { own = fn; };

let byId = null;
export function itemById(id) {
  if (String(id).startsWith('gram-')) return own().find(it => it.id === id) || null;
  if (!byId) {
    byId = new Map();
    WORLDS.forEach((w, wi) => { for (const it of worldItems(w.id)) byId.set(it.id, { ...it, wi }); });
    for (const it of [...synItems(), ...eselItems(), ...artikelItems(), ...woItems()]) byId.set(it.id, it);
  }
  return byId.get(id) || null;
}

/* ---------- free grammar training (endless, no round) ---------- */

export const FREE_BATCH = 20;
export const FREE_WEAK = 6; // up to 6 per batch from sentences you got wrong before

// One batch from all worlds with content; the app asks for the next batch when this one is done.
export function freeItems(mistakes = {}, rng = Math.random) {
  const all = Object.keys(CONTENT).flatMap(worldItems);
  const weak = sample(all.filter(it => mistakes[it.id]), FREE_WEAK, rng);
  const ids = new Set(weak.map(it => it.id));
  return shuffle([...weak, ...sample(all.filter(it => !ids.has(it.id)), FREE_BATCH - weak.length, rng)], rng);
}

// Appends a batch to a running drill without touching what was answered.
export function extendRun(run, items) {
  const start = run.items.length;
  return { ...run, items: [...run.items, ...items], queue: [...run.queue, ...items.map((_, i) => start + i)] };
}

/* ---------- weak spots ---------- */

export const WEAK_SIZE = 12;
// How much an old mistake still counts, by review box. A sentence that sits in box 5 is no weak spot any more.
const WEAK_BY_BOX = { 1: 1, 2: 0.8, 3: 0.4, 4: 0.2, 5: 0 };

// Level key of a grammar sentence ("w2-6-3" -> "w2-6"). Synonyms and Eselsbrücken have none.
export function levelOf(id) {
  if (id.startsWith('wo-')) return WO_KEY;
  const m = /^(w\d+-\d+)-\d+$/.exec(id);
  return m ? m[1] : null;
}

// Levels with the most open mistakes first: [{ key, wi, li, title, world, n, weight }], n = sentences not sitting yet.
export function weakSpots(mistakes = {}, cards = []) {
  const box = new Map(cards.map(c => [c.id, c.box]));
  const by = {};
  for (const [id, count] of Object.entries(mistakes)) {
    const key = levelOf(id);
    if (!key || !itemById(id)) continue;
    const w = count * (WEAK_BY_BOX[box.get(id)] ?? 1);
    if (!w) continue;
    (by[key] ||= { key, n: 0, weight: 0 }).weight += w;
    by[key].n++;
  }
  return Object.values(by).map(s => {
    const [wid, lv] = s.key.split('-');
    const wi = WORLDS.findIndex(w => w.id === wid), li = +lv - 1;
    return { ...s, wi, li, title: WORLDS[wi].levels[li], world: WORLDS[wi].name };
  }).sort((a, b) => b.weight - a.weight || a.key.localeCompare(b.key));
}

// 12 sentences from one weak level, earlier mistakes first. "Wo oder wohin?" has its own sentence pairs:
// the same place once as a goal and once as a position, because the difference is what has to click.
export function weakItems(key, mistakes = {}, rng = Math.random) {
  if (key === WO_KEY) return shuffle(sample(PAIRS, WEAK_SIZE / 2, rng).flat(), rng);
  const [wid, lv] = key.split('-');
  const pool = worldItems(wid).filter(it => it.li === +lv - 1);
  const wrong = shuffle(pool.filter(it => mistakes[it.id]), rng), rest = shuffle(pool.filter(it => !mistakes[it.id]), rng);
  return shuffle([...wrong, ...rest].slice(0, WEAK_SIZE), rng);
}

/* ---------- a drill in progress, kept when the app closes ---------- */

export const DRILL_KEY = 'ika-deutsch-drill';
export const DRILL_DAYS = 3;

export function saveDrill(d, storage = globalThis.localStorage, now = Date.now()) {
  const { kind, wi, li, info, run } = d;
  try { storage.setItem(DRILL_KEY, JSON.stringify({ kind, wi, li, info, run, savedAt: now })); } catch (_) {}
}
export function clearDrill(storage = globalThis.localStorage) { try { storage.removeItem(DRILL_KEY); } catch (_) {} }

// null when there is nothing to continue: too old, broken, or not one answer given.
export function loadDrill(storage = globalThis.localStorage, now = Date.now()) {
  try {
    const d = JSON.parse(storage.getItem(DRILL_KEY));
    const ok = d && d.run.items.length && d.run.pos > 0 && now - d.savedAt < DRILL_DAYS * 86400000;
    return ok ? d : null;
  } catch (_) { return null; }
}
export const sameDrill = (d, kind, wi, li) => !!d && d.kind === kind && (d.wi ?? null) === (wi ?? null) && (d.li ?? null) === (li ?? null);
