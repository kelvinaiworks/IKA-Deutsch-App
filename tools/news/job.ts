// Daily news job: headlines -> own learning texts (GitHub Action, see .github/workflows/news.yml).
// Run locally: deno run -A tools/news/job.ts   (needs ANTHROPIC_API_KEY)
import Anthropic from "npm:@anthropic-ai/sdk@1.20.0";
import { z } from "npm:zod@4.6.7";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk@1.20.0/helpers/zod";
import {
  NICHES, MIN_ARTICLE, parseFeed, candidates, interleave, decodeBytes, MARKETING_TOPIC, articleText, words, fleschDE, checkText, mergeArchive,
} from "./lib.js";

const OUT = new URL("../../news/texte.json", import.meta.url);
const UA = { "User-Agent": "Mozilla/5.0 (IKA-Deutsch-App news job)" };
const today = new Date().toISOString().slice(0, 10);

const TextSchema = z.object({
  titel: z.string(),
  text: z.string(),
  fragen: z.array(z.object({
    frage: z.string(),
    optionen: z.array(z.string()),
    richtig: z.number().int(),
  })),
  begriffe: z.array(z.object({ wort: z.string(), erklaerung: z.string() })),
});

const SYSTEM = `Du schreibst tägliche Lesetexte für einen Deutschlerner, der beruflich souverän Deutsch sprechen will (Uni, Kunden, Bühne, Bewerbung). Er spricht schon flüssig, Niveau etwa B2 bis C1.

So schreibst du:
- Eigene Worte, keine Sätze aus der Quelle übernehmen. Es ist eine Zusammenfassung, keine Kopie.
- 170 bis 230 Wörter, 3 oder 4 Absätze, getrennt durch eine Leerzeile.
- Sachlich und klar, wie ein guter Wirtschaftsjournalist. Ganze Sätze, keine Aufzählungen.
- Nur Fakten aus dem gelieferten Material. Fehlt ein Detail, lass es weg, statt es zu ergänzen.
- Nenne im ersten Absatz, worum es geht und warum es für die Branche zählt.

Dazu:
- 3 Verständnisfragen mit je 4 Antworten, genau eine richtig. Sie prüfen den Inhalt, nicht Wortwahl. Die falschen Antworten sind plausibel. "richtig" ist der Index (0 bis 3) der richtigen Antwort, verteile ihn über die Fragen.
- 3 bis 5 nützliche Fachbegriffe aus deinem Text, mit Artikel bei Nomen (z.B. "die Reichweite"), je eine Erklärung in einem einfachen Satz.`;

async function get(url: string) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return decodeBytes(new Uint8Array(await r.arrayBuffer()), r.headers.get("content-type") || "");
}

async function pickStory(niche: keyof typeof NICHES, used: string[]) {
  const items: any[] = [];
  for (const f of NICHES[niche].feeds) {
    try {
      const found = parseFeed(await get(f.url), f.medium);
      items.push(...(("topic" in f && f.topic) ? found.filter((i: any) => MARKETING_TOPIC.test(i.title + " " + i.teaser)) : found));
    }
    catch (e) { console.warn(`Feed übersprungen: ${f.medium}: ${(e as Error).message}`); }
  }
  const list = interleave(candidates(items, used, Date.now()));
  if (!list.length) throw new Error("keine neuen Schlagzeilen");
  // Prefer a story whose article page is readable (not behind a paywall).
  for (const item of list.slice(0, 8)) {
    try {
      const article = articleText(await get(item.link));
      if (article.length >= MIN_ARTICLE) return { ...item, article };
    } catch (_) { /* try the next one */ }
  }
  return { ...list[0], article: "" };
}

async function writeText(client: Anthropic, niche: keyof typeof NICHES, story: Awaited<ReturnType<typeof pickStory>>) {
  const material = `Nische: ${NICHES[niche].name}
Quelle: ${story.medium}
Schlagzeile: ${story.title}
Anrisstext: ${story.teaser}

${story.article ? `Artikeltext:\n${story.article}` : "Kein Artikeltext verfügbar. Schreib nur, was Schlagzeile und Anrisstext hergeben, und bleib dabei allgemein."}`;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const response = await client.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "medium", format: zodOutputFormat(TextSchema) },
      system: SYSTEM,
      messages: [{ role: "user", content: material }],
    });
    if (response.stop_reason === "refusal") throw new Error("Claude hat abgelehnt");
    const t = response.parsed_output;
    if (!t) { console.warn("Antwort nicht lesbar, neuer Versuch"); continue; }
    const errs = checkText(t);
    if (errs.length) { console.warn(`Versuch ${attempt}: ${errs.join(", ")}`); continue; }
    console.log(`${niche}: ${response.usage.input_tokens} in, ${response.usage.output_tokens} out`);
    return t;
  }
  throw new Error("kein gültiger Text nach 2 Versuchen");
}

const client = new Anthropic();
let archive: any[] = [];
try { archive = JSON.parse(await Deno.readTextFile(OUT)).texte || []; } catch (_) { /* first run */ }
const used = archive.map(t => t.quelle?.url).filter(Boolean);

const fresh = [];
for (const niche of Object.keys(NICHES) as (keyof typeof NICHES)[]) {
  try {
    const story = await pickStory(niche, used);
    const t = await writeText(client, niche, story);
    fresh.push({
      id: `${today}-${niche}`, datum: today, nische: niche,
      titel: t.titel, text: t.text.trim(),
      woerter: words(t.text).length, schwierigkeit: fleschDE(t.text),
      fragen: t.fragen, begriffe: t.begriffe,
      quelle: { medium: story.medium, titel: story.title, url: story.link, volltext: !!story.article },
    });
    used.push(story.link);
  } catch (e) {
    // One niche failing must not block the other; the app falls back to older unread texts.
    console.error(`${niche} fehlgeschlagen: ${(e as Error).message}`);
  }
}

if (!fresh.length) { console.error("Kein neuer Text heute."); Deno.exit(1); }
await Deno.mkdir(new URL(".", OUT), { recursive: true });
await Deno.writeTextFile(OUT, JSON.stringify({ aktualisiert: new Date().toISOString(), texte: mergeArchive(archive, fresh) }, null, 1) + "\n");
console.log(`Fertig: ${fresh.map(t => `${t.nische} (${t.woerter} Wörter, Lesbarkeit ${t.schwierigkeit})`).join(", ")}`);
