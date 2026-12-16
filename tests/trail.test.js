import { walk, previous } from '../js/trail.js';
const eq = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${JSON.stringify(a)} statt ${JSON.stringify(b)}`); };
const all = () => true;

Deno.test('Üben, Schwachstellen, exercise: back goes one step each time', () => {
  let t = walk([], 'alle', 'schwach'); t = walk(t, 'schwach', 'ueben');
  eq(previous(t, all, 'alle'), 'schwach');
  t = walk(t, 'ueben', 'schwach'); eq(previous(t, all, 'alle'), 'alle');
});
Deno.test('an explanation opened from an exercise leads back into it', () => {
  let t = walk(['alle', 'karte'], 'ueben', 'thema'); eq(previous(t, all, 'alle'), 'ueben');
  t = walk(t, 'thema', 'ueben'); eq(t, ['alle', 'karte']);
});
Deno.test('screens without content are skipped', () => eq(previous(['home', 'lesen'], s => s !== 'lesen', 'home'), 'home'));
Deno.test('the bar and the start screens begin anew', () => { eq(walk(['alle', 'karte'], 'ueben', 'home'), []); eq(walk(['home'], 'karte', 'sprechen', true), []); });
Deno.test('an empty trail leads to the tab', () => eq(previous([], all, 'fortschritt'), 'fortschritt'));
