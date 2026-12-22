// Grammar errors from spoken talks (checked by the server function "grammatik"), and which
// topics they belong to. Pure, so it can be tested. Kept in progress.grammatik.runs.

// Consent to send recordings to the AI: true, false, or not answered yet. Only a clear yes counts.
export const kiErlaubt = settings => settings?.ki === true;
export const kiOffen = settings => typeof settings?.ki !== 'boolean';

export const MAX_RUNS = 60;
export const emptyGrammatik = () => ({ runs: [] });

const words = text => (String(text || '').match(/\S+/g) || []).length;

// One checked talk. Only what the statistics and the review need: the wrong and right part,
// the topic and the rule, never the recording.
export function recordCheck(g, { date, topic, transkript, fehler }) {
  const run = {
    date, topic: topic || '', words: words(transkript),
    fehler: (fehler || []).slice(0, 20).map(f => ({ falsch: f.falsch, richtig: f.richtig, thema: f.thema, erklaerung: f.erklaerung })),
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
