// Review cards (Leitner boxes). A card is just { id, box, due }: the sentence itself lives in content,
// so fixing a typo in content also fixes every card. Pure functions, tested with Deno.

import { itemById, shuffle } from './drill.js';

// Days until the next review per box. Right: one box up. Wrong: back to box 1 (tomorrow).
export const INTERVALS = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };
export const MAX_BOX = 5;
export const REVIEW_MAX = 20;      // at most this many cards in one review
export const KEEP_PER_LEVEL = 2;   // a passed level also sends 2 right answers to the deck, so rules stay fresh

// How many days a review may move so that no single day gets flooded. One day stays one day.
const SLACK = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 5 };

// The quietest day around the planned one. Equal days: the one closest to the plan, then the earlier one.
export function quietDay(cards, today, box) {
  const load = {};
  for (const c of cards) load[c.due] = (load[c.due] || 0) + 1;
  let best = null;
  for (let off = 0; off <= SLACK[box]; off++) for (const d of off ? [-off, off] : [0]) {
    const due = addDays(today, INTERVALS[box] + d), n = load[due] || 0;
    if (!best || n < best.n) best = { due, n };
  }
  return best.due;
}

export function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// Every mistake becomes a card, due on the given day.
export function syncFromMistakes(cards, mistakes, today) {
  const have = new Set(cards.map(c => c.id));
  const add = Object.keys(mistakes || {}).filter(id => !have.has(id) && itemById(id))
    .map(id => ({ id, box: 1, due: today }));
  return add.length ? [...cards, ...add] : cards;
}

// After a passed level: a few items answered right go to box 2 (due in 3 days).
export function addKeepers(cards, ids, today, rng = Math.random) {
  const have = new Set(cards.map(c => c.id));
  const pick = shuffle(ids.filter(id => !have.has(id)), rng).slice(0, KEEP_PER_LEVEL);
  return pick.reduce((all, id) => [...all, { id, box: 2, due: quietDay(all, today, 2) }], cards);
}

// Wrong again in a level or training although the card had moved up: back to box 1, tomorrow.
export function relapse(cards, ids, today) {
  const bad = new Set(ids);
  return cards.map(c => bad.has(c.id) && c.box > 1 ? { ...c, box: 1, due: addDays(today, 1) } : c);
}

export const dueList = (cards, today) =>
  cards.filter(c => c.due <= today && itemById(c.id)).sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box);

export const dueCount = (cards, today) => dueList(cards, today).length;

// The oldest due cards first, then mixed: topics shuffled on purpose (interleaving).
export function reviewItems(cards, today, rng = Math.random) {
  return shuffle(dueList(cards, today).slice(0, REVIEW_MAX).map(c => itemById(c.id)), rng);
}

export function grade(cards, id, correct, today) {
  return cards.map(c => {
    if (c.id !== id) return c;
    const box = correct ? Math.min(MAX_BOX, c.box + 1) : 1;
    return { ...c, box, due: quietDay(cards.filter(x => x.id !== id), today, box) };
  });
}

export function deckStats(cards, today) {
  const byBox = [1, 2, 3, 4, 5].map(b => cards.filter(c => c.box === b).length);
  return { total: cards.length, due: dueCount(cards, today), byBox, mastered: byBox[4] };
}
