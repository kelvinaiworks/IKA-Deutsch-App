// Eselsbrücken trainer: test, practice and what goes into the review cards. Pure, tested with Deno.
import { ESEL } from './content/esel.js';
import { shuffle, score } from './drill.js';
import { addDays, INTERVALS } from './cards.js';

export const PRACTICE = 15;

const passed = st => st?.packs || {};
export const packById = id => ESEL.find(p => p.id === id) || null;
export const packsFor = topic => ESEL.filter(p => p.themen.includes(topic));
export const isDone = (st, id) => !!passed(st)[id];
export const doneCount = st => ESEL.filter(p => isDone(st, p.id)).length;
export const nextPack = st => ESEL.find(p => !isDone(st, p.id)) || null;

// "esel-die-2-1" -> the explanation topic of pack "die".
export const topicOf = id => (id.startsWith('esel-') ? packById(id.split('-')[1])?.themen[0] || null : null);
export const bridgeOf = id => packById(id.split('-')[1]).bruecken.find(b => id.startsWith(`${b.id}-`));

// First every hook by heart, then every hook used once in a real case.
export const testItems = (pack, rng = Math.random) => [
  ...shuffle(pack.bruecken, rng).map(b => b.tasks[0]),
  ...shuffle(pack.bruecken, rng).map(b => shuffle(b.tasks.slice(1), rng)[0]),
];

// Mixed practice from all learned packs, one task per hook.
export const practiceItems = (st, rng = Math.random) =>
  shuffle(ESEL.filter(p => isDone(st, p.id)).flatMap(p => p.bruecken), rng).slice(0, PRACTICE).map(b => shuffle(b.tasks, rng)[0]);

/**
 * Writes a finished test. Passed: each hook becomes one review card (the by-heart question),
 * tomorrow if there was a mistake with it, otherwise in 3 days.
 */
export function recordTest(st, cards, pack, run, today) {
  const sc = score(run);
  if (!sc.passed) return { esel: st || { packs: {} }, cards, newlyPassed: false };
  const before = passed(st)[pack.id];
  const bad = new Set(run.items.filter((_, i) => !run.first[i]).map(it => bridgeOf(it.id).id));
  const have = new Set(cards.map(c => c.id));
  const add = pack.bruecken.filter(b => !have.has(b.tasks[0].id)).map(b => {
    const box = bad.has(b.id) ? 1 : 2;
    return { id: b.tasks[0].id, box, due: addDays(today, INTERVALS[box]) };
  });
  const packs = { ...passed(st), [pack.id]: { date: before?.date || today, best: Math.max(sc.share, before?.best || 0) } };
  return { esel: { ...st, packs }, cards: [...cards, ...add], newlyPassed: !before };
}
