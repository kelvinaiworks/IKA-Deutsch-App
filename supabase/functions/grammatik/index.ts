// Supabase Edge Function "grammatik". Short steps, so that none takes long enough for Safari to give up,
// and the recording itself goes from the app straight to Google (lib.js: startUpload):
// ?schritt=start   { size, mime }   -> { upload }      one-time upload link at Google
// ?schritt=hoeren  { datei, mime }  -> { transkript }  datei = 'files/...' from Google's upload answer
// ?schritt=pruefen { text, frage, schritte } -> { fehler, faden }  faden: which steps of the format were said, or null
// ?schritt=ueben   { fehler }       -> { liste }       per error { echt, uebungen }
// Only signed-in users get through: Supabase checks the token before this code runs (verify_jwt), and the check below lets only accounts with the AI mark in.
// The Gemini key is the secret GEMINI_KEY, set in the dashboard. Recordings are not stored.
import { startUpload, hear, judge, steps, budget, deleteFile, fileOk, exercises, MAX_BYTES, MAX_FEHLER } from './lib.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const answer = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

function claims(req: Request) {
  try {
    const part = (req.headers.get('authorization') || '').split('.')[1];
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
  } catch (_) { return {}; }
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return answer(405, { error: 'Nur POST.' });
  const user = claims(req);
  if (user.role !== 'authenticated') return answer(401, { error: 'Bitte anmelden.' });
  // The mark is set by hand (tools/konten/03-ki.sql). Google's free tier is not allowed for other users in the EU.
  if (user.app_metadata?.ki !== true) return answer(403, { error: 'Die KI-Prüfung ist für dein Konto nicht frei. Ist sie es doch, versuch es in einer Stunde noch mal.' });
  const key = Deno.env.get('GEMINI_KEY');
  if (!key) return answer(500, { error: 'GEMINI_KEY fehlt auf dem Server.' });

  const schritt = new URL(req.url).searchParams.get('schritt');
  try {
    if (schritt === 'pruefen') {
      const body = await req.json().catch(() => ({}));
      const text = String(body.text || '').slice(0, 6000), end = budget();
      const schritte = (Array.isArray(body.schritte) ? body.schritte : []).slice(0, 6).map((x: unknown) => String(x).slice(0, 200));
      // Both at the same time. Without the steps the app lets the person tick them, so their failure is no error.
      const [fehler, faden] = await Promise.all([
        judge(text, key, fetch, end),
        steps(text, String(body.frage || '').slice(0, 300), schritte, key, fetch, end).catch(() => null),
      ]);
      return answer(200, { fehler, faden });
    }
    const body = await req.json().catch(() => ({}));
    if (schritt === 'ueben') {
      const text = (x: unknown) => String(x || '').slice(0, 250);
      const list = (Array.isArray(body.fehler) ? body.fehler : []).slice(0, MAX_FEHLER)
        .map((f: Record<string, unknown>) => ({ falsch: text(f?.falsch), richtig: text(f?.richtig), erklaerung: text(f?.erklaerung), kontext: text(f?.kontext) }));
      return answer(200, { liste: list.length ? await exercises(list, key, fetch, budget()) : [] });
    }
    const mime = String(body.mime || 'audio/mp4').split(';')[0];
    if (!mime.startsWith('audio/')) return answer(415, { error: 'Nur Tonaufnahmen.' });
    if (schritt === 'start') {
      const size = Number(body.size);
      if (!(size >= 1000)) return answer(400, { error: 'Die Aufnahme ist leer.' });
      if (size > MAX_BYTES) return answer(413, { error: 'Die Aufnahme ist zu lang.' });
      return answer(200, { upload: await startUpload(size, mime, key, fetch, req.headers.get('origin') || '') });
    }
    if (schritt !== 'hoeren' || !fileOk(body.datei)) return answer(400, { error: 'Unbekannter Schritt.' });
    try { return answer(200, { transkript: await hear(body.datei, mime, key, fetch, budget()) }); }
    finally { await deleteFile(body.datei, key); }
  } catch (err) {
    const e = err as { status?: number; message?: string };
    return answer(e.status || 500, { error: e.status === 503 ? 'Gemini ist gerade überlastet. Versuch es gleich noch einmal.' : e.message || 'Fehler' });
  }
});
