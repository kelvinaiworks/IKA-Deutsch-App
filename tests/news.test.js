import { assertEquals, assert } from 'jsr:@std/assert@1';
import { GESETZE, PSYCHOLOGIE, PHILOSOPHIE } from '../tools/news/themen.js';
import { NICHES, ROTATION, nichesForDay, nextTopic, parseFeed, candidates, interleave, decodeBytes, MARKETING_TOPIC, articleText, syllables, fleschDE, checkText, mergeArchive, decode } from '../tools/news/lib.js';

const RSS = `<rss><channel><item><title><![CDATA[KI &amp; Marken]]></title><link>https://a.de/1</link>
<description>&lt;p&gt;Ein Anriss&lt;/p&gt;</description><pubDate>Mon, 14 Dec 2026 06:00:00 +0100</pubDate></item></channel></rss>`;
const ATOM = `<feed><entry><title>Neues Modell</title><link rel="alternate" href="https://b.de/2"/><summary>Kurz</summary>
<published>2026-12-13T08:00:00Z</published></entry></feed>`;

Deno.test('parses RSS and Atom', () => {
  const r = parseFeed(RSS, 'X')[0];
  assertEquals([r.title, r.link, r.teaser, r.medium], ['KI & Marken', 'https://a.de/1', 'Ein Anriss', 'X']);
  assert(r.time > 0);
  const a = parseFeed(ATOM, 'Y')[0];
  assertEquals([a.title, a.link], ['Neues Modell', 'https://b.de/2']);
  assertEquals(decode('&#228;&#x00FC;'), 'äü');
});

Deno.test('candidates skip used and old, newest first', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  const items = [
    { link: 'a', time: now - 3600e3 }, { link: 'b', time: now - 60e3 },
    { link: 'c', time: now - 10 * 86400e3 }, { link: 'd', time: now - 120e3 },
  ];
  assertEquals(candidates(items, ['d'], now).map(i => i.link), ['b', 'a']);
});

Deno.test('article text keeps long paragraphs only', () => {
  const long = 'Dies ist ein langer Absatz mit genug Inhalt, damit er als echter Artikeltext zählt und bleibt.';
  const html = `<nav><p>${long}</p></nav><p>Kurz</p><p class="x">${long}</p><script>var p='<p>${long}</p>'</script>`;
  assertEquals(articleText(html), long);
});

Deno.test('German syllables and readability', () => {
  assertEquals(syllables('Reichweite'), 3);
  assertEquals(syllables('Sprachmodell'), 3);
  assertEquals(syllables('Haus'), 1);
  const easy = fleschDE('Der Hund läuft. Die Katze schläft. Das Kind lacht.');
  const hard = fleschDE('Die Implementierung generativer Sprachmodelle verändert Kommunikationsstrategien internationaler Unternehmensberatungen grundlegend.');
  assert(easy > 70, `easy ${easy}`);
  assert(hard < 30, `hard ${hard}`);
});

Deno.test('checkText catches broken output', () => {
  const ok = {
    text: Array(180).fill('Wort').join(' '),
    fragen: [0, 1, 2].map(i => ({ frage: 'F', optionen: ['a', 'b', 'c', 'd'], richtig: i })),
    begriffe: [{ wort: 'a', erklaerung: 'b' }, { wort: 'c', erklaerung: 'd' }],
  };
  assertEquals(checkText(ok), []);
  assertEquals(checkText({ ...ok, text: 'zu kurz' }).length, 1);
  assertEquals(checkText({ ...ok, fragen: [{ frage: 'F', optionen: ['a', 'b'], richtig: 5 }] }).length, 3);
});

Deno.test('archive keeps new first, replaces same id, caps size', () => {
  const old = [{ id: 'd1-ki' }, { id: 'd0-ki' }];
  assertEquals(mergeArchive(old, [{ id: 'd2-ki' }, { id: 'd1-ki', neu: 1 }], 3).map(t => t.id), ['d2-ki', 'd1-ki', 'd0-ki']);
  assertEquals(mergeArchive(old, [{ id: 'd2-ki' }], 2).length, 2);
});

Deno.test('interleave alternates media', () => {
  const l = [{ medium: 'H', n: 1 }, { medium: 'H', n: 2 }, { medium: 'T', n: 3 }, { medium: 'O', n: 4 }, { medium: 'T', n: 5 }];
  assertEquals(interleave(l).map(i => i.n), [1, 3, 4, 2, 5]);
});

Deno.test('skips ads, decodes latin1', () => {
  const xml = '<rss><item><title>Anzeige: Kurs</title><link>https://g.de/1</link></item><item><title>(g+) Test</title><link>https://g.de/2</link></item><item><title>Echt</title><link>https://g.de/3</link></item></rss>';
  assertEquals(parseFeed(xml, 'G').map(i => i.title), ['Echt']);
  const bytes = new Uint8Array([0x3c, 0x3f, 0x78, 0x6d, 0x6c, 0x20, ...new TextEncoder().encode('encoding="ISO-8859-1"?>'), 0x70, 0x72, 0xfc, 0x66, 0x65, 0x6e]);
  assert(decodeBytes(bytes).endsWith('prüfen'));
  assert(MARKETING_TOPIC.test('TikTok stellt Wachstumsmarken vor'));
  assert(!MARKETING_TOPIC.test('Warum mir dieses E-Motorrad fehlen wird'));
});

Deno.test('two niches a day, every niche within 3 days', () => {
  const days = ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19'].map(d => nichesForDay(d));
  for (const d of days) assertEquals(new Set(d).size, 2);
  const seen = new Set(days.slice(0, 3).flat());
  for (const n of ROTATION) assert(seen.has(n), n);
  for (const n of ROTATION) assert(n in NICHES, n);
});

Deno.test('next topic: unused first, then the oldest', () => {
  const t = [{ thema: 'A' }, { thema: 'B' }, { thema: 'C' }];
  assertEquals(nextTopic(t, []).thema, 'A');
  assertEquals(nextTopic(t, ['A', 'C']).thema, 'B');
  assertEquals(nextTopic(t, ['A', 'B', 'C', 'A']).thema, 'B');
  assertEquals(GESETZE.length, 14);
  assert(PSYCHOLOGIE.length >= 20 && PHILOSOPHIE.length >= 20);
});
