import { assertEquals } from 'jsr:@std/assert@1';
import * as U from '../js/update.js';

Deno.test('a new version never interrupts something that is running', () => {
  const ok = o => U.mayReload({ screen: 'home', idle: 5000, ...o });
  assertEquals([ok(), ok({ screen: 'karte', trail: ['alle'] })], [true, true]);
  for (const screen of ['runde', 'ueben', 'sprechen', 'lesen', 'tempo', 'karten', 'konto', 'willkommen']) assertEquals(ok({ screen }), false, screen);
  assertEquals([ok({ screen: 'wissen', trail: ['ueben'] }), ok({ busy: true }), ok({ typing: true }), ok({ idle: 200 })], [false, false, false, false]);
});

Deno.test('after the reload the app goes on at the same place, old notes are ignored', () => {
  const p = JSON.stringify({ screen: 'karte', root: 'alle', trail: ['alle'], y: 300, at: 1000 });
  assertEquals(U.placeFrom(p, 2000)?.screen, 'karte');
  assertEquals([U.placeFrom(p, 60000), U.placeFrom(null), U.placeFrom('{'), U.placeFrom('{"screen":"runde","trail":[],"at":1000}', 2000)], [null, null, null, null]);
});
