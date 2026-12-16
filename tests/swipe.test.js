import { axis, turns, dropAt, fromEdge } from '../js/swipe.js';
const eq = (a, b) => { if (a !== b) throw new Error(`${a} statt ${b}`); };

Deno.test('a small movement is not a swipe yet, scrolling wins when in doubt', () => {
  eq(axis(6, 2), null); eq(axis(20, 4), 'x'); eq(axis(-20, 4), 'x'); eq(axis(4, 20), 'y'); eq(axis(15, 14), 'y');
});
Deno.test('a third of the width or a quick flick turns the page', () => {
  eq(turns(130, 0, 375), true); eq(turns(80, 0.1, 375), false); eq(turns(50, 0.8, 375), true); eq(turns(-50, -0.8, 375), true); eq(turns(20, 2, 375), false);
});
Deno.test('moving back at the end cancels', () => { eq(turns(200, -0.5, 375), false); eq(turns(-200, 0.5, 375), false); });
Deno.test('the drop stays inside the bar', () => { eq(dropAt(0, 340, 4), 0); eq(dropAt(340, 340, 4), 3); eq(dropAt(127.5, 340, 4), 1); });
Deno.test('only the left 15 % start going back', () => { eq(fromEdge(5, 375), true); eq(fromEdge(56, 375), true); eq(fromEdge(60, 375), false); });
