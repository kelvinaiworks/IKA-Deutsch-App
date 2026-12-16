// Synonym trainer: which pack is next, the test, and what goes into the review cards. Pure, tested with Deno.
import { SYN, luecke } from './content/synonyme.js';
import { shuffle, score } from './drill.js';
import { addDays, INTERVALS } from './cards.js';

export const PRACTICE = 15;

export const emptySyn = () => ({ packs: {} });
const passed = syn => syn?.packs || {};

export const nextPack = syn => SYN.find(p => !passed(syn)[p.id]) || null;
export const packById = id => SYN.find(p => p.id === id) || null;
// One pack of 10 a day: the next one opens tomorrow.
export const doneToday = (syn, today) => Object.values(passed(syn)).some(p => p.date === today);
export const learned = syn => SYN.filter(p => passed(syn)[p.id]).flatMap(p => p.worte);

// Nouns, verbs and the rest, so the wrong answers look like the right one.
const art = s => (/^[A-ZÄÖÜ]/.test(s) ? 'n' : /(en|ern|ein)$/.test(s) ? 'v' : 'a');

// "Which is a synonym for ...?" Wrong answers are other new words of the same pack.
export function frage(x, pack, rng = Math.random) {
  const rest = shuffle(pack.worte.filter(y => y.id !== x.id && !x.auch.includes(y.s)), rng);
  const falsch = [...rest.filter(y => art(y.s) === art(x.s)), ...rest.filter(y => art(y.s) !== art(x.s))].slice(0, 3).map(y => y.s);
  return { t: 'c', id: x.id, s: `Was ist ein Synonym für <b>${x.w}</b>?`, o: [x.s, ...falsch], a: x.s, e: `${x.info} Beispiel: ${x.satz}` };
}

// First all words, then all gap sentences.
export const testItems = (pack, rng = Math.random) =>
  [...shuffle(pack.worte, rng).map(x => frage(x, pack, rng)), ...shuffle(pack.worte, rng).map(luecke)];

// Free practice with everything learned so far, half and half.
export function practiceItems(syn, rng = Math.random) {
  return shuffle(learned(syn), rng).slice(0, PRACTICE)
    .map((x, i) => (i % 2 ? luecke(x) : frage(x, packById(x.id.split('-')[0]), rng)));
}

/**
 * Writes a finished test. Passed: the pack is learned and every word becomes a review card,
 * a word with a mistake tomorrow, the others in 3 days.
 */
export function recordTest(syn, cards, pack, run, today) {
  const sc = score(run);
  if (!sc.passed) return { syn: syn || emptySyn(), cards, newlyPassed: false };
  const before = passed(syn)[pack.id];
  const bad = new Set(run.items.filter((_, i) => !run.first[i]).map(it => it.id));
  const have = new Set(cards.map(c => c.id));
  const add = pack.worte.filter(x => !have.has(x.id)).map(x => {
    const box = bad.has(x.id) ? 1 : 2;
    return { id: x.id, box, due: addDays(today, INTERVALS[box]) };
  });
  const packs = { ...passed(syn), [pack.id]: { date: before?.date || today, best: Math.max(sc.share, before?.best || 0) } };
  return { syn: { ...syn, packs }, cards: [...cards, ...add], newlyPassed: !before };
}
