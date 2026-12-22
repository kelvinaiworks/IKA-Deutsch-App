// Grammar check of a spoken recording, in two steps.
// Step 1 only writes down what was said. Tested 22.12.2026: in one step the model tends to "hear"
// the correct form, Whisper smoothed half of the article errors. Step 2 then judges the text.
// No secrets here: the Gemini key comes from the caller (Supabase secret or a local file).

export const MODEL_HEAR = 'gemini-flash-lite-latest';
// Only the bigger model judges: the small one was fast but taught wrong rules in the test
// ("von meines Chefs"). Thinking 'low' keeps it at about 5 s instead of 1 to 2 minutes.
export const MODEL_JUDGE = ['gemini-flash-latest'];
export const MAX_BYTES = 4 * 1024 * 1024;   // about 4 minutes of iPhone audio

// The topics of the app (js/content/wissen.js) that a spoken grammar error can belong to.
// The app links each error to the explanation of its topic and counts errors per topic.
export const THEMEN = {
  'genus': 'falscher Artikel, weil das Geschlecht des Nomens falsch ist (die Büro statt das Büro)',
  'artikel-faelle': 'Geschlecht stimmt, aber der Artikel steht im falschen Fall (den Kunden statt dem Kunden)',
  'n-deklination': 'fehlendes -n/-en bei n-Nomen (dem Kollege statt dem Kollegen)',
  'praepositionen': 'falscher Fall nach einer Präposition, auch Wechselpräpositionen wo/wohin (bei die Aufgabe)',
  'adjektive': 'falsche Adjektivendung (ein gutes Idee)',
  'plural': 'falsche Pluralform',
  'verb2': 'Verb nicht auf Platz 2 im Hauptsatz oder Satzklammer falsch',
  'nebensatz': 'Verb im Nebensatz nicht am Ende',
  'relativ': 'falsches Relativpronomen',
  'perfekt': 'haben/sein oder Partizip im Perfekt falsch',
  'praeteritum': 'falsche Präteritumform',
  'konjunktiv2': 'Konjunktiv II falsch gebildet',
  'verb-praep': 'falsche Präposition bei einem festen Verb (denken für statt denken an)',
  'sauber': 'sonstiger hörbarer Grammatikfehler (als/wie, falsche Verbendung)',
};

const HEAR = 'Transkribiere diese deutsche Sprachaufnahme exakt Wort für Wort, genau so wie gesprochen. '
  + 'Der Sprecher ist Deutschlerner und macht Grammatikfehler (Artikel, Fälle, Endungen). '
  + 'Korrigiere NICHTS. Schreibe falsche Artikel und Endungen genau so, wie sie zu hören sind. '
  + 'Lass Füllwörter wie ähm weg. Gib nur das Transkript aus.';

const judgePrompt = text => `Du prüfst gesprochenes Deutsch eines fortgeschrittenen Lerners auf GRAMMATIKFEHLER.
Transkript:
"""${text}"""

Vorgehen: Geh Satz für Satz vor. Prüfe in jedem Satz JEDE Nominalgruppe (Artikel/Possessiv + Nomen) einzeln:
stimmt das Geschlecht, und verlangt das Verb oder die Präposition davor diesen Fall? Ein Satz kann mehrere Fehler haben.
Bei festen Verben mit Präposition (warten auf, denken an, sich freuen über) gilt der Fall des Verbs, nicht wo/wohin.

Regeln:
- Nur echte Grammatikfehler: Artikel, Fälle, Endungen, Präpositionen, Verbformen, Wortstellung.
- KEINE Fehler sind: Stil, Wortwahl, Füllwörter, Zeichensetzung, Groß/Klein, Umgangssprache wie "wegen dem", abgebrochene oder neu angefangene Sätze ("es stellt und es steht" ist eine Selbstkorrektur).
- "falsch" ist das kürzeste Stück, das den Fehler zeigt (2 bis 5 Wörter), WÖRTLICH aus dem Transkript kopiert.
- "richtig" ist dasselbe Stück korrigiert.
- "erklaerung": ein Satz in einfachem Deutsch, höchstens 20 Wörter, nennt die Regel (z. B. "mit verlangt immer den Dativ: dem Kunden.").
- "thema": genau einer dieser Schlüssel:
${Object.entries(THEMEN).map(([k, v]) => `  ${k}: ${v}`).join('\n')}
- Wenn du unsicher bist, ob es ein Fehler ist: weglassen. Kein Fehler ist besser als ein erfundener.`;

const SCHEMA = {
  type: 'object',
  properties: {
    fehler: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          falsch: { type: 'string' }, richtig: { type: 'string' },
          thema: { type: 'string', enum: Object.keys(THEMEN) }, erklaerung: { type: 'string' },
        },
        required: ['falsch', 'richtig', 'thema', 'erklaerung'],
      },
    },
  },
  required: ['fehler'],
};

// Gemini is often busy (503), the bigger model more than the small one. Then: try again once,
// after that the next model in the list.
async function gemini(models, parts, key, fetchFn, config = {}, wait = ms => new Promise(r => setTimeout(r, ms))) {
  let last;
  for (const model of [models].flat()) {
    for (let i = 0; i < 2; i++) {
      try { return await geminiOnce(model, parts, key, fetchFn, config); }
      catch (err) { last = err; if (err.status !== 503) throw err; await wait(globalThis.GRAMMATIK_WAIT ?? 1500); }
    }
  }
  throw last;
}

async function geminiOnce(model, parts, key, fetchFn, config) {
  const res = await fetchFn(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0, ...config } }),
  });
  if (!res.ok) {
    const err = new Error(res.status === 429 ? 'Tageslimit erreicht, morgen geht es wieder.' : `Gemini ${res.status}`);
    err.status = res.status === 429 ? 429 : res.status >= 500 ? 503 : 502;
    throw err;
  }
  const d = await res.json();
  return (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
}

// The model sometimes quotes a little differently. An error whose wrong part is not in the
// transcript cannot be shown in place and may be invented, so it is dropped.
export function cleanErrors(list, text) {
  const low = text.toLowerCase(), seen = new Set();
  return (Array.isArray(list) ? list : []).filter(f =>
    f && typeof f.falsch === 'string' && typeof f.richtig === 'string'
    && f.falsch.trim() && f.falsch.trim().toLowerCase() !== f.richtig.trim().toLowerCase()
    && low.includes(f.falsch.trim().toLowerCase()) && THEMEN[f.thema]
    && !seen.has(f.falsch.trim().toLowerCase()) && seen.add(f.falsch.trim().toLowerCase())
  ).map(f => ({ falsch: f.falsch.trim(), richtig: f.richtig.trim(), thema: f.thema, erklaerung: String(f.erklaerung || '').trim().slice(0, 200) }));
}

export async function hear(bytes, mime, key, fetchFn = fetch) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return gemini([MODEL_HEAR, 'gemini-flash-latest'], [{ text: HEAR }, { inline_data: { mime_type: mime, data: btoa(bin) } }], key, fetchFn);
}

export async function judge(text, key, fetchFn = fetch) {
  if (!text) return [];
  const raw = await gemini(MODEL_JUDGE, [{ text: judgePrompt(text) }], key, fetchFn,
    { responseMimeType: 'application/json', responseSchema: SCHEMA, thinkingConfig: { thinkingLevel: 'low' } });
  let parsed; try { parsed = JSON.parse(raw); } catch (_) { parsed = { fehler: [] }; }
  return cleanErrors(parsed.fehler, text);
}

export async function analyse(bytes, mime, key, fetchFn = fetch) {
  const transkript = await hear(bytes, mime, key, fetchFn);
  const fehler = await judge(transkript, key, fetchFn);
  return { transkript, fehler };
}
