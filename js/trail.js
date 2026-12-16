// The way back: one step at a time. Pure, so it can be tested.
// trail = the screens you came through, the newest last. The current screen is not in it.

const START = ['home', 'alle', 'fortschritt', 'runde', 'ende'];   // here a new trail begins

export function walk(trail, from, to, byTab = false) {
  if (byTab || START.includes(to)) return [];
  if (to === from) return trail;
  const i = trail.indexOf(to);
  // Going to a screen you came through is going back to it, otherwise "back" would run in circles.
  return i >= 0 ? trail.slice(0, i) : [...trail, from];
}

// The newest screen that still has something to show. A finished exercise, for example, is gone.
export const previous = (trail, alive, root) => [...trail].reverse().find(alive) || root;
