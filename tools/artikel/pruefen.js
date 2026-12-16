// Checks every noun of the article trainer against the DWDS dictionary: gender and frequency (0 to 6, log scale).
// Run by hand after adding words: deno run --allow-net=www.dwds.de tools/artikel/pruefen.js
import { ARTIKEL } from '../../js/content/artikel.js';

const NAME = { m: 'Maskulinum', f: 'Femininum', n: 'Neutrum' };
const words = ARTIKEL.flatMap(p => p.worte);
const get = async (url, tries = 3) => {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url); if (r.ok) return await r.text(); await r.body?.cancel(); } catch { /* try again */ }
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  return '';
};

const out = [], cache = {};
for (const x of words) {
  cache[x.w] ??= await (async () => {
    const q = encodeURIComponent(x.w);
    const html = await get(`https://www.dwds.de/wb/${q}`);
    const freq = JSON.parse(await get(`https://www.dwds.de/api/frequency/?q=${q}`) || '{}');
    await new Promise(r => setTimeout(r, 120)); // be polite to the server
    // The first grammar block is the entry itself, further ones are homographs.
    const genera = [...html.matchAll(/Substantiv[^<]{0,4}\(([^)<]+)\)/g)].map(m => m[1]);
    return { genera: [...new Set(genera)], f: freq.frequency, hits: freq.hits };
  })();
  const c = cache[x.w];
  out.push({ w: x.w, g: NAME[x.g], ...c, ok: c.genera.some(g => g.includes(NAME[x.g])), eindeutig: c.genera.length === 1 && c.genera[0] === NAME[x.g] });
}
const bad = out.filter(o => !o.ok), doubt = out.filter(o => o.ok && !o.eindeutig);
console.log(`${out.length} geprüft, ${out.length - bad.length} bestätigt, ${out.filter(o => o.eindeutig).length} ohne zweiten Artikel`);
console.log('NICHT BESTÄTIGT:', bad.map(o => `${o.w} (${o.g}) -> ${o.genera.join(' / ') || 'nichts gefunden'}`).join('\n  '));
console.log('MEHRERE ARTIKEL:', doubt.map(o => `${o.w} (${o.g}) -> ${o.genera.join(' / ')}`).join('\n  '));
const h = {}; for (const o of out) h[o.f] = (h[o.f] || 0) + 1;
console.log('Häufigkeit:', h, 'selten (0 bis 2):', out.filter(o => !(o.f > 2)).map(o => `${o.w}:${o.f}`).join(', '));
