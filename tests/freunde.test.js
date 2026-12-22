// Run: deno test tests/
import { assert, assertEquals } from 'jsr:@std/assert@1';
import * as F from '../js/freunde.js';
import { emptyState } from '../js/store.js';

const T = '2026-12-22';
const s = { ...emptyState(), practice: { '2026-12-20': 600, '2026-12-21': 300, [T]: 300, '2026-11-01': 60 },
  progress: { levels: { 'w1-1': 1 }, artikel: { packs: { a1: {}, a2: {} } }, reading: { done: ['x'], runs: [], laut: [] }, speak: { runs: [{ transcript: 'geheim', fpm: 3 }] } } };

Deno.test('the card has the numbers, the private part only when it is shared', () => {
  const k = F.karte(s, T, { schwach: ['Dativ'] });
  assertEquals([k.streak, k.gezaehlt, k.minuten, k.level, k.artikel, k.texte, Object.keys(k.tage).length], [3, true, 21, 1, 40, 1, 3]);
  assert(!JSON.stringify(k).includes('Dativ') && !('privat' in k));
  const p = F.karte(s, T, { geteilt: true, schwach: ['Dativ'] });
  assertEquals([p.privat.schwach, p.privat.fuell], [['Dativ'], 3]);
  assert(!JSON.stringify(p).includes('geheim'));   // transcripts never go to friends
});

Deno.test('an old card: the streak ends when the jokers are used up', () => {
  const k = { ...F.karte(s, T), streak: 9, joker: 1 };
  assertEquals(['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25'].map(d => F.lesen(k, d).streak), [9, 9, 9, 0]);
  assertEquals(F.lesen({ ...k, gezaehlt: false }, '2026-12-24').streak, 0);
  assertEquals(F.lesen(k, '2026-12-23').heute, 0);
  assertEquals(F.lesen(k, '2026-12-21').streak, 9);   // friend in a time zone ahead of mine
});

Deno.test('a manipulated card becomes harmless', () => {
  const x = '<img src=x onerror=alert(1)>';
  const k = F.lesen({ datum: x, streak: x, xp: x, level: x, tage: x, privat: { schwach: x, leise: x, fuell: x } }, T);
  assert(!JSON.stringify(k).includes('<'));
  assertEquals([F.lesen(null, T), F.lesen('x', T)], [null, null]);
});

Deno.test('invitation code survives typing mistakes and the link', () => {
  assertEquals(F.cleanInvite(' o1l2a-bcdef '), '0112ABCDEF');
  const base = 'https://x.de/app/';
  assertEquals(F.inviteFrom(new URL(F.inviteLink('0112ABCDEF', base)).hash), '0112ABCDEF');
  assertEquals([F.inviteFrom('#einladung=<b>'), F.inviteFrom('')], ['', '']);
});
