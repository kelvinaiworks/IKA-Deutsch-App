// Supabase Edge Function "grammatik", two steps so that neither takes long enough for Safari to give up:
// ?schritt=hoeren  body = the recording   -> { transkript }
// ?schritt=pruefen body = { text }        -> { fehler }
// Only signed-in users get through: Supabase checks the token before this code runs (verify_jwt), and the role check below shuts out the public key.
// The Gemini key is the secret GEMINI_KEY, set in the dashboard. Recordings are not stored.
import { hear, judge, budget, MAX_BYTES } from './lib.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const answer = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

function role(req: Request) {
  try {
    const part = (req.headers.get('authorization') || '').split('.')[1];
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))).role;
  } catch (_) { return ''; }
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return answer(405, { error: 'Nur POST.' });
  if (role(req) !== 'authenticated') return answer(401, { error: 'Bitte anmelden.' });
  const key = Deno.env.get('GEMINI_KEY');
  if (!key) return answer(500, { error: 'GEMINI_KEY fehlt auf dem Server.' });

  const schritt = new URL(req.url).searchParams.get('schritt');
  try {
    if (schritt === 'pruefen') {
      const text = String((await req.json().catch(() => ({}))).text || '').slice(0, 6000);
      return answer(200, { fehler: await judge(text, key, fetch, budget()) });
    }
    const mime = (req.headers.get('content-type') || 'audio/mp4').split(';')[0];
    if (!mime.startsWith('audio/')) return answer(415, { error: 'Nur Tonaufnahmen.' });
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.length < 1000) return answer(400, { error: 'Die Aufnahme ist leer.' });
    if (bytes.length > MAX_BYTES) return answer(413, { error: 'Die Aufnahme ist zu lang.' });
    return answer(200, { transkript: await hear(bytes, mime, key, fetch, budget()) });
  } catch (err) {
    const e = err as { status?: number; message?: string };
    return answer(e.status || 500, { error: e.status === 503 ? 'Gemini ist gerade überlastet. Versuch es gleich noch einmal.' : e.message || 'Fehler' });
  }
});
