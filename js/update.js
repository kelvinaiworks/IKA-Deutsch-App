// When a new version may replace the running one. Pure, so it can be tested.
// Screens that only show saved things. They look the same after a reload.
const RUHIG = ['home', 'alle', 'fortschritt', 'schwach', 'grammatik', 'karte', 'synonyme', 'esel', 'artikel', 'wissen', 'skala', 'freunde', 'einstellungen'];
export const IDLE_MS = 1500;                  // nobody is tapping or scrolling right now
export const CHECK_EVERY = 10 * 60 * 1000;    // while the app stays open
const FRESH = 30 * 1000;

// trail: screens the back button leads to. A running exercise in there would be lost.
// busy: something is being sent or checked. typing: a field has text in it.
export const mayReload = ({ screen, trail = [], busy = false, typing = false, idle = Infinity }) =>
  RUHIG.includes(screen) && trail.every(s => RUHIG.includes(s)) && !busy && !typing && idle >= IDLE_MS;

// The place to go on after the reload. Old or broken notes are ignored.
export function placeFrom(text, now = Date.now()) {
  try {
    const p = JSON.parse(text);
    return p && RUHIG.includes(p.screen) && Array.isArray(p.trail) && now - p.at < FRESH ? p : null;
  } catch (_) { return null; }
}
