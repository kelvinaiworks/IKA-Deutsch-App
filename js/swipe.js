// Swiping: the pure decisions, without the page. app.js moves the screens.

// Which way does the finger go? null = not clear yet. Scrolling wins when in doubt.
export function axis(dx, dy) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return null;
  return Math.abs(dx) > Math.abs(dy) * 1.3 ? 'x' : 'y';
}

// Does the page turn when the finger lifts? A third of the width is enough, or a short quick flick.
// speed in px per ms. A finger that moves back again at the end means "no, stay here".
export function turns(dx, speed, width) {
  const fwd = Math.sign(dx) * speed;
  if (fwd < -0.2) return false;
  return Math.abs(dx) > width / 3 || (Math.abs(dx) > 30 && fwd > 0.4);
}

// Where the drop in the bar stands, 0 to count - 1, when the finger is at x inside the bar.
export const dropAt = (x, width, count) => Math.min(count - 1, Math.max(0, x / (width / count) - 0.5));

// Going back starts in the left 15 % of the screen (chosen by Kelvin, about 9 mm on an iPhone).
export const fromEdge = (x, width) => x <= width * 0.15;
