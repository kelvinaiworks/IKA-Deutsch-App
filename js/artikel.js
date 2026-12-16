// Article trainer: test, practice and what goes into the review cards. Pure, tested with Deno.
import { ARTIKEL, frage, satz } from './content/artikel.js';
import { shuffle, score } from './drill.js';
import { addDays } from './cards.js';

export const PRACTICE = 20;
export const SAETZE = 10;   // gap sentences at the end of a test

const passed = st => st?.packs || {};
export const packById = id => ARTIKEL.find(p => p.id === id) || null;
export const isDone = (st, id) => !!passed(st)[id];
export const nextPack = st => ARTIKEL.find(p => !isDone(st, p.id)) || null;
export const learned = st => ARTIKEL.filter(p => isDone(st, p.id)).flatMap(p => p.worte);
const TOTAL = ARTIKEL.reduce((n, p) => n + p.worte.length, 0);
export const total = () => TOTAL;

const WORT = new Map(ARTIKEL.flatMap(p => p.worte.map(x => [x.id, x])));
// "art-b1-3" and "art-b1-3-s" (the sentence) are the same word.
export const wordOf = id => WORT.get(id.replace(/-s$/, '')) || null;

// First der, die or das for all 20, then sentences. Those with "den" and "dem" come first: that is the weak spot.
export function testItems(pack, rng = Math.random) {
  const mix = shuffle(pack.worte, rng);
  const schwer = mix.filter(x => x.form !== x.art), leicht = mix.filter(x => x.form === x.art);
  return [...shuffle(pack.worte, rng).map(frage), ...shuffle([...schwer, ...leicht].slice(0, SAETZE), rng).map(satz)];
}

// Free practice from all finished packs, only sentences: there the article also has to show the case.
export const practiceItems = (st, rng = Math.random) => shuffle(learned(st), rng).slice(0, PRACTICE).map(satz);

/**
 * Writes a finished test. Only what went wrong becomes a review card (due tomorrow): with 500 words
 * a card for every single one would bury the review.
 */
export function recordTest(st, cards, pack, run, today) {
  const sc = score(run);
  if (!sc.passed) return { artikel: st || { packs: {} }, cards, newlyPassed: false };
  const before = passed(st)[pack.id];
  const bad = [...new Set(run.items.filter((_, i) => !run.first[i]).map(it => it.id))];
  const due = addDays(today, 1), have = new Set(cards.map(c => c.id));
  const next = [
    ...cards.map(c => (bad.includes(c.id) ? { ...c, box: 1, due } : c)),
    ...bad.filter(id => !have.has(id)).map(id => ({ id, box: 1, due })),
  ];
  const packs = { ...passed(st), [pack.id]: { date: before?.date || today, best: Math.max(sc.share, before?.best || 0) } };
  return { artikel: { ...st, packs }, cards: next, newlyPassed: !before };
}
