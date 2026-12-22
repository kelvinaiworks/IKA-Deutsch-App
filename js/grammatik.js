// Grammar errors from spoken talks (checked by the server function "grammatik"), and which
// topics they belong to. Pure, so it can be tested. Kept in progress.grammatik.runs.

// Consent to send recordings to the AI: true, false, or not answered yet. Only a clear yes counts.
export const kiErlaubt = settings => settings?.ki === true;
export const kiOffen = settings => typeof settings?.ki !== 'boolean';

export const MAX_RUNS = 60;
export const emptyGrammatik = () => ({ runs: [] });

const words = text => (String(text || '').match(/\S+/g) || []).length;

// The words around an error. The second check needs them to tell a real error from a false alarm.
export function context(text, part, around = 80) {
  const t = String(text || ''), i = t.toLowerCase().indexOf(String(part).toLowerCase());
  if (i < 0) return '';
  const from = Math.max(0, i - around), to = Math.min(t.length, i + part.length + around);
  return t.slice(from, to).replace(from ? /^\S*\s/ : /^/, '').replace(to < t.length ? /\s\S*$/ : /$/, '');
}

// One checked talk. Only what the statistics and the review need: the wrong and right part,
// the topic and the rule, never the recording.
export function recordCheck(g, { date, topic, transkript, fehler }) {
  const run = {
    date, topic: topic || '', words: words(transkript),
    fehler: (fehler || []).slice(0, 20).map(f => ({ falsch: f.falsch, richtig: f.richtig, thema: f.thema, erklaerung: f.erklaerung, kontext: context(transkript, f.falsch) })),
  };
  return { ...emptyGrammatik(), ...g, runs: [...(g?.runs || []), run].slice(-MAX_RUNS) };
}

const minus = (date, n) => new Date(Date.parse(date) - n * 86400000).toISOString().slice(0, 10);

// Errors of the last `days` days per topic, most first. per100: errors per 100 spoken words,
// so a long talk with three errors counts better than a short one with three.
export function stats(g, today, days = 30) {
  const from = minus(today, days - 1);
  const runs = (g?.runs || []).filter(r => r.date >= from && r.date <= today);
  const count = {}, last = {};
  for (const r of runs) for (const f of r.fehler) {
    count[f.thema] = (count[f.thema] || 0) + 1;
    last[f.thema] = f;
  }
  const n = runs.reduce((s, r) => s + r.fehler.length, 0), w = runs.reduce((s, r) => s + r.words, 0);
  return {
    runs: runs.length, fehler: n, words: w, per100: w ? Math.round(n / w * 1000) / 10 : null,
    themen: Object.entries(count).map(([thema, k]) => ({ thema, n: k, beispiel: last[thema] }))
      .sort((a, b) => b.n - a.n || a.thema.localeCompare(b.thema)),
  };
}

// Mark the wrong parts in the transcript. Escapes first, then wraps each wrong part once.
export function markText(text, fehler, esc) {
  let out = esc(text);
  for (const f of fehler || []) {
    const part = esc(f.falsch), i = out.toLowerCase().indexOf(part.toLowerCase());
    if (i >= 0 && !out.slice(0, i).endsWith('<mark>')) out = `${out.slice(0, i)}<mark>${out.slice(i, i + part.length)}</mark>${out.slice(i + part.length)}`;
  }
  return out;
}

/* ---------- exercises from the errors ---------- */
// The server (?schritt=ueben) looks at each error again. False alarms leave the list, real ones
// bring a few new sentences. Those are kept in grammatik.ueb and look like the drill items.

export const MAX_UEB = 60;      // sentences kept, about 15 KB in the account
export const DRILL_SIZE = 12;
export const PER_REQUEST = 6;   // same as MAX_FEHLER on the server

const keyOf = f => `${f.falsch}|${f.richtig}`.toLowerCase();

// Errors the server has not looked at again yet, newest first, each one once.
export function openErrors(g) {
  const seen = new Set();
  return (g?.runs || []).flatMap(r => r.fehler).reverse()
    .filter(f => !f.gepr && !seen.has(keyOf(f)) && seen.add(keyOf(f)));
}

// The same sentence always gets the same id, so review cards find it again.
function idOf(s) {
  let h = 5381;
  for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0;
  return `gram-${h.toString(36)}`;
}

// list: the errors that were sent, liste: the answers in the same order.
export function applyExercises(g, list, liste) {
  const verdict = new Map(list.map((f, i) => [keyOf(f), liste[i]?.echt]));
  const runs = (g?.runs || []).map(r => ({
    ...r, fehler: r.fehler.filter(f => verdict.get(keyOf(f)) !== false || f.gepr)
      .map(f => verdict.get(keyOf(f)) === true ? { ...f, gepr: 1 } : f),
  }));
  const fresh = list.flatMap((f, i) => liste[i]?.echt === true
    ? (liste[i].uebungen || []).map(({ s, o, a, e }) => ({ id: idOf(s), s, o, a, e, thema: f.thema })) : []);
  const have = new Set(fresh.map(x => x.id));
  const ueb = [...(g?.ueb || []).filter(x => !have.has(x.id)), ...fresh].slice(-MAX_UEB);
  return { ...emptyGrammatik(), ...g, runs, ueb };
}

// As drill items. These texts go into the page unescaped, like the written content, so nothing
// with markup gets through.
export function ownItems(g) {
  return (g?.ueb || []).filter(x => Array.isArray(x.o) && x.o.includes(x.a) && ![x.s, x.e, ...x.o].some(t => /[<>&]/.test(t)))
    .map(x => ({ t: 'c', ...x }));
}

// Least practised first, mixed.
export function ownDrill(g, rng = Math.random) {
  const n = g?.geuebt || {};
  return ownItems(g).map(it => ({ it, k: (n[it.id] || 0) + rng() * 0.9 })).sort((a, b) => a.k - b.k).slice(0, DRILL_SIZE).map(x => x.it);
}

export function recordPractice(g, items) {
  const keep = new Set((g?.ueb || []).map(x => x.id)), n = { ...(g?.geuebt || {}) };
  for (const it of items) n[it.id] = (n[it.id] || 0) + 1;
  return { ...g, geuebt: Object.fromEntries(Object.entries(n).filter(([id]) => keep.has(id))) };
}
