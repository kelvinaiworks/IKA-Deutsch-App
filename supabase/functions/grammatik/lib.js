// Grammar check of a spoken recording, in two steps.
// Step 1 only writes down what was said. Tested 22.12.2026: in one step the model tends to "hear"
// the correct form, Whisper smoothed half of the article errors. Step 2 then judges the text.
// No secrets here: the Gemini key comes from the caller (Supabase secret or a local file).

export const MODEL_HEAR = 'gemini-flash-lite-latest';
// Only bigger models judge: the small one was fast but taught wrong rules in the test
// ("von meines Chefs"). Several, because each has its own small free daily limit and they are
// often busy. Test 22.12.: 3-flash-preview 12 s and 11 of 11, 3.6-flash 42 s and 11 of 11.
export const MODEL_JUDGE = ['gemini-3-flash-preview', 'gemini-3.6-flash', 'gemini-flash-latest'];
export const MAX_BYTES = 8 * 1024 * 1024;   // about 5 minutes of iPhone audio (about 190 kbit/s)
const API = 'https://generativelanguage.googleapis.com';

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
- Nach Zahlwörtern ohne Artikel ist -e im Nominativ und Akkusativ RICHTIG (zwei mögliche Stellen), nur im Dativ steht -en (mit zwei möglichen Stellen).
- Setz jede Korrektur in den ganzen Satz ein und lies ihn noch einmal. Nur melden, wenn der Satz vorher falsch und danach richtig ist.
- Nicht melden: Varianten, die auch üblich sind (begeistert über / von, auf der / an der Hochschule), und Stellen, an denen unklar ist, was gemeint war.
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

// Gemini is often busy (503) or just slow, the bigger model more than the small one. Then: try
// again once, after that the next model in the list. Each call has its own time limit, and all of
// it has to end well before Safari on the iPhone gives up waiting (about 60 s, seen 22.12.).
// That is also why hearing and judging are two requests from the app, each with its own budget.
export const CALL_MS = 20000, TOTAL_MS = 50000;
// Without 'low' the bigger model thinks for one to two minutes. The small one gets no setting.
const forModel = (model, config) => model.includes('lite') ? config : { thinkingConfig: { thinkingLevel: 'low' }, ...config };

async function gemini(models, parts, key, fetchFn, config = {}, end = Infinity, wait = ms => new Promise(r => setTimeout(r, ms))) {
  let last;
  for (const model of [models].flat()) {
    for (let i = 0; i < 2; i++) {
      const t0 = Date.now(), left = end - t0;
      if (left < 5000) { const err = new Error('zu langsam'); err.status = 503; throw last || err; }
      try {
        const out = await geminiOnce(model, parts, key, fetchFn, forModel(model, config), Math.min(globalThis.GRAMMATIK_CALL_MS ?? CALL_MS, left));
        console.log(`gemini ${model} ok ${Date.now() - t0} ms`);
        return out;
      } catch (err) {
        console.log(`gemini ${model} ${err.status || ''} ${err.message} after ${Date.now() - t0} ms`);
        last = err;
        if (err.status === 429) break;          // daily limit of this model: the next one has its own
        if (err.status !== 503) throw err;
        if (err.slow) break;                    // a slow model stays slow, asking twice costs 40 s
        await wait(globalThis.GRAMMATIK_WAIT ?? 1500);
      }
    }
  }
  throw last;
}

async function geminiOnce(model, parts, key, fetchFn, config, ms) {
  let res;
  try {
    res = await fetchFn(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0, ...config } }),
      signal: AbortSignal.timeout(ms),
    });
  } catch (e) {
    const err = new Error(e.name === 'TimeoutError' ? 'zu langsam' : 'nicht erreichbar'); err.status = 503; err.slow = e.name === 'TimeoutError'; throw err;
  }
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

// The recording does not pass through Supabase: uploads there hang above about 450 KB (22.12.),
// an iPhone minute is 1.4 MB. So the server opens a one-time upload link at Google, the app sends
// the file straight there (the link carries no key), and the server then names the file to Gemini.
// origin: the web page the app runs on. Google answers the upload from the browser only to the
// origin the link was opened for, without it Safari blocks the answer ("Load failed", 22.12.).
export async function startUpload(size, mime, key, fetchFn = fetch, origin = '') {
  const res = await fetchFn(`${API}/upload/v1beta/files`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': key, 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}),
      'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(size), 'X-Goog-Upload-Header-Content-Type': mime,
    },
    body: JSON.stringify({ file: { display_name: 'aufnahme' } }),
    signal: AbortSignal.timeout(CALL_MS),
  });
  const url = res.headers.get('x-goog-upload-url');
  if (!res.ok || !url) { const err = new Error(`Upload-Start ${res.status}`); err.status = res.status === 429 ? 429 : 503; throw err; }
  return url;
}

export const fileOk = name => /^files\/[a-z0-9-]{1,64}$/.test(String(name));

export async function deleteFile(name, key, fetchFn = fetch) {
  try { await fetchFn(`${API}/v1beta/${name}`, { method: 'DELETE', headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(5000) }); } catch (_) { /* Google deletes it after 48 h anyway */ }
}

export async function hear(name, mime, key, fetchFn = fetch, end = Infinity) {
  const text = await gemini([MODEL_HEAR, 'gemini-flash-latest'], [{ text: HEAR }, { file_data: { mime_type: mime, file_uri: `${API}/v1beta/${name}` } }], key, fetchFn, {}, end);
  // Invisible joiners from the model would hide a wrong part from cleanErrors.
  return text.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').replace(/[ \t]+/g, ' ');
}

export async function judge(text, key, fetchFn = fetch, end = Infinity) {
  if (!text) return [];
  const raw = await gemini(MODEL_JUDGE, [{ text: judgePrompt(text) }], key, fetchFn,
    { responseMimeType: 'application/json', responseSchema: SCHEMA }, end);
  let parsed; try { parsed = JSON.parse(raw); } catch (_) { parsed = { fehler: [] }; }
  return cleanErrors(parsed.fehler, text);
}

/* ---------- the four steps of a talk ---------- */

// Its own call next to the grammar one, so the grammar check stays as it was tested, and on the small
// model, which has the biggest free daily limit. Finding a said thing is easier than judging grammar.
export const MODEL_STEPS = ['gemini-flash-lite-latest', 'gemini-flash-latest'];

const stepsPrompt = (text, frage, schritte) => `Ein Deutschlerner übt, strukturiert zu sprechen. Er hat diese Frage frei beantwortet:
"${frage}"

Seine Antwort sollte diese Schritte enthalten:
${schritte.map((s, nr) => `${nr}: ${s}`).join('\n')}

Transkript seiner Antwort (gesprochen, mit Grammatikfehlern und Neuanfängen, die sind hier egal):
"""${text}"""

Prüfe jeden Schritt einzeln. Es zählt der Inhalt. Die Reihenfolge ist egal, und er muss den Namen des Schritts nicht sagen.
- "beleg": die Stelle aus dem Transkript, die diesen Schritt am besten zeigt, WÖRTLICH kopiert, 3 bis 20 Wörter. Leer, wenn es keine gibt.
- "status": "da" = der Schritt ist inhaltlich beantwortet, ein klarer Satz reicht. "kurz" = nur angedeutet, wenige Wörter ohne Inhalt. "fehlt" = im Transkript steht nichts dazu.
- Eine Stelle darf nur dann zwei Schritte belegen, wenn sie wirklich beide beantwortet.
- Verlangt ein Schritt ein Beispiel, dann ist ein konkreter Fall nötig. Wiederholt ein Schritt die Antwort vom Anfang, dann muss sie am Ende noch einmal kommen.
- Ankündigungen ("ich erkläre jetzt, warum") sind noch kein Inhalt.
"tipp": EIN Satz in einfachem Deutsch, höchstens 20 Wörter, per Du: was er beim nächsten Versuch als Wichtigstes besser macht. Fehlt ein Schritt, geht es um den ersten fehlenden. Nur über den Aufbau, nicht über Grammatik.`;

const STEPS_SCHEMA = {
  type: 'object', required: ['schritte', 'tipp'],
  properties: {
    schritte: { type: 'array', items: { type: 'object', required: ['nr', 'beleg', 'status'], properties: {
      nr: { type: 'integer' }, beleg: { type: 'string' }, status: { type: 'string', enum: ['da', 'kurz', 'fehlt'] } } } },
    tipp: { type: 'string' },
  },
};

const plain = x => ` ${(String(x || '').toLowerCase().match(/[a-zäöüß0-9]+/g) || []).join(' ')} `;

// A step only counts as said with a quote that really is in the transcript. Without one the app says
// that it is not sure, instead of praising or blaming for something invented. null = no usable answer.
export function cleanSteps(raw, text, n) {
  const said = plain(text);
  const list = Array.from({ length: n }, (_, nr) => {
    const x = (Array.isArray(raw?.schritte) ? raw.schritte : []).find(s => s?.nr === nr);
    if (x?.status === 'fehlt') return { status: 'fehlt', beleg: '' };
    const beleg = String(x?.beleg || '').replace(/[<>&"„“]/g, '').trim();
    const ok = ['da', 'kurz'].includes(x?.status) && plain(beleg).trim() && said.includes(plain(beleg));
    return ok ? { status: x.status, beleg: beleg.slice(0, 200) } : { status: 'unklar', beleg: '' };
  });
  if (list.every(s => s.status === 'unklar')) return null;
  // Nothing missing: the model then invents advice ("sprich flüssiger") that it cannot know from a text.
  const tipp = list.every(s => s.status === 'da') ? '' : clean(raw.tipp).slice(0, 200);
  return { schritte: list, tipp };
}

export async function steps(text, frage, schritte, key, fetchFn = fetch, end = Infinity, models = MODEL_STEPS) {
  if (!text || !schritte.length) return null;
  const raw = await gemini(models, [{ text: stepsPrompt(text, frage, schritte) }], key, fetchFn,
    { responseMimeType: 'application/json', responseSchema: STEPS_SCHEMA }, end);
  let parsed; try { parsed = JSON.parse(raw); } catch (_) { return null; }
  return cleanSteps(parsed, text, schritte.length);
}

/* ---------- exercises from the errors ---------- */

export const MAX_FEHLER = 6;          // errors per request, 3 sentences each
const JE_FEHLER = 3;
// Not the model that found the errors first: it looks at them with fresh eyes and may object.
export const MODEL_WRITE = ['gemini-3.6-flash', 'gemini-3-flash-preview', 'gemini-flash-latest'];
// The small model took "bewerben für" as right and threw good sentences out, so it only helps out.
export const MODEL_SOLVE = ['gemini-3-flash-preview', 'gemini-flash-lite-latest'];

const writePrompt = list => `Du schreibst Lücken-Übungen für einen fortgeschrittenen Deutschlerner (Studium, Marketing, Bewerbung).
Hier sind Fehler, die ein anderes Programm in seinem gesprochenen Deutsch gefunden hat:
${JSON.stringify(list.map((f, nr) => ({ nr, gesagt: f.falsch, korrektur: f.richtig, regel: f.erklaerung, ...(f.kontext ? { zusammenhang: f.kontext } : {}) })))}

Für jeden Fehler:
1. "echt": Prüfe kritisch, das andere Programm irrt sich oft. false, wenn eines davon zutrifft:
   - das Gesagte ist auch richtiges oder übliches Deutsch (Beispiel: "begeistert über" neben "begeistert von", "auf der Uni" neben "an der Uni"),
   - es ist nur eine Frage von Stil, Wortwahl oder Einzahl/Mehrzahl, die beide gehen,
   - die Korrektur ist selbst falsch oder die genannte Regel stimmt nicht,
   - man kann ohne mehr Zusammenhang nicht sicher sagen, dass es falsch war.
   Sonst true.
2. "saetze": nur bei echt = true genau ${JE_FEHLER} neue Sätze, die DIESELBE Regel üben. Sonst leer.

Regeln für die Sätze:
- "s": ein natürlicher, vollständiger Satz mit 5 bis 14 Wörtern und genau einer Lücke, geschrieben als ___ (drei Unterstriche). Alltag, Uni oder Beruf. Nicht den Satz des Lerners wiederholen.
- Höchstens ein Satz benutzt dasselbe Nomen oder Verb wie der Fehler, die anderen übertragen die Regel auf neue Wörter.
- "o": 3 kurze Auswahlwörter derselben Art für die Lücke (nur Artikel, nur Präpositionen oder nur Formen EINES Wortes), eins davon ist die Lösung, eins der typische Fehler. Keine erfundenen Wörter.
- GENAU EIN Auswahlwort darf richtig sein. Der Satz muss eindeutig machen, welches. Achte auf Einzahl und Mehrzahl und auf wo/wohin.
- "a": die Lösung, exakt so geschrieben wie in "o".
- "e": ein Satz in einfachem Deutsch, höchstens 18 Wörter, erklärt, warum die Lösung hier stimmt.
- Kein HTML, keine Sternchen.`;

const solvePrompt = items => `Prüfe Lückensätze auf Deutsch. Setze jedes Auswahlwort in die Lücke ___ ein und prüfe, ob der ganze Satz dann grammatisch richtig ist.
Gib für jede Nummer ALLE Auswahlwörter zurück, mit denen der Satz richtig ist (es können null, eins oder mehrere sein).
"natuerlich": false, wenn der Satz einen Schreibfehler hat, unvollständig ist, keinen Sinn ergibt oder kein Deutscher ihn so sagen würde. Sonst true.
${JSON.stringify(items.map((x, nr) => ({ nr, satz: x.s, auswahl: x.o })))}`;

const arr = (props, name) => ({ type: 'object', required: [name], properties: { [name]: { type: 'array', items: { type: 'object', properties: props, required: Object.keys(props) } } } });
const STR = { type: 'string' }, STRS = { type: 'array', items: STR }, INT = { type: 'integer' };
const WRITE_SCHEMA = arr({ nr: INT, echt: { type: 'boolean' }, saetze: arr({ s: STR, o: STRS, a: STR, e: STR }, 'x').properties.x }, 'liste');
const SOLVE_SCHEMA = arr({ nr: INT, richtig: STRS, natuerlich: { type: 'boolean' } }, 'liste');

// The app puts these texts into the page, so anything that looks like markup is out.
const clean = x => typeof x === 'string' && x.trim() && !/[<>&*]/.test(x) ? x.trim() : '';

export function cleanItem(x) {
  const s = clean(x?.s).replace(/\s+([.,?!])/g, '$1'), a = clean(x?.a), e = clean(x?.e), o = (Array.isArray(x?.o) ? x.o : []).map(clean);
  const ok = s && a && e && s.length <= 160 && e.length <= 220 && s.split('___').length === 2 && !s.replace('___', '').includes('_')
    && o.length >= 2 && o.length <= 4 && o.every(w => w && w.length <= 30) && new Set(o.map(w => w.toLowerCase())).size === o.length && o.includes(a);
  return ok ? { s, o, a, e } : null;
}

const json = raw => { try { return JSON.parse(raw).liste || []; } catch (_) { return []; } };

// Answer: per error { echt, uebungen }. Two safety nets against teaching something wrong: the writer
// may reject an error, and a second model solves every sentence without knowing the solution. Only
// natural sentences where it finds exactly this one answer are kept.
export async function exercises(list, key, fetchFn = fetch, end = Infinity) {
  const conf = responseSchema => ({ responseMimeType: 'application/json', responseSchema });
  const written = json(await gemini(MODEL_WRITE, [{ text: writePrompt(list) }], key, fetchFn, conf(WRITE_SCHEMA), end));
  const items = written.filter(x => x.echt === true && list[x.nr]).flatMap(x => (x.saetze || []).map(cleanItem).filter(Boolean).slice(0, JE_FEHLER).map(it => ({ ...it, nr: x.nr })));
  const solved = items.length ? json(await gemini(MODEL_SOLVE, [{ text: solvePrompt(items) }], key, fetchFn, conf(SOLVE_SCHEMA), end)) : [];
  const good = items.filter((it, i) => { const r = solved.find(x => x.nr === i); return r?.natuerlich === true && r.richtig?.length === 1 && r.richtig[0].trim() === it.a; });
  return list.map((_, nr) => {
    const w = written.find(x => x.nr === nr);
    // No verdict at all: null, the app asks again another time.
    return { echt: typeof w?.echt === 'boolean' ? w.echt : null, uebungen: good.filter(x => x.nr === nr).map(({ nr: _n, ...it }) => it) };
  });
}

export const budget = () => Date.now() + TOTAL_MS;

export async function analyse(name, mime, key, fetchFn = fetch) {
  const transkript = await hear(name, mime, key, fetchFn, budget());
  const fehler = await judge(transkript, key, fetchFn, budget());
  return { transkript, fehler };
}
