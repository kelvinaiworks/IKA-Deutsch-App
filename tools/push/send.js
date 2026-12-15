// Run once an hour by the GitHub job "Erinnerung" in the private repo IKA-Deutsch-Daten, from its
// checkout. Reads stand.json (synced after every round), push.json (written by the app: the push
// address and the hours Kelvin picked) and push-log.json (what was already handled today).
// Sends at most one Web Push message and updates push-log.json; the workflow commits that file.
// Env: SLOT=test for a manual test run, VAPID_PUBLIC, VAPID_PRIVATE (secret), VAPID_SUBJECT.

import webpush from 'npm:web-push@3.6.7';
import { dueSlot, markDone, message, zeitenOf } from './lib.js';

const env = k => Deno.env.get(k) || '';
const readJson = async (file, fallback) => { try { return JSON.parse(await Deno.readTextFile(file)); } catch (_) { return fallback; } };
const now = new Date();

const push = await readJson('push.json', null);
if (!push?.subscription) { console.error('push.json fehlt: In der App unter Einstellungen "Mitteilungen erlauben" tippen.'); Deno.exit(1); }

const test = env('SLOT') === 'test';
const log = await readJson('push-log.json', {});
const slot = test ? 'test' : dueSlot(zeitenOf(push), log, now);
if (!slot) { console.log(`Nichts fällig (${JSON.stringify(zeitenOf(push))}).`); Deno.exit(0); }

const stand = await readJson('stand.json', { state: { history: [], progress: {} } });
const msg = message(stand.state, slot, now);
// Handled either way: sent, or not needed because today already counts.
const saveLog = () => test ? null : Deno.writeTextFile('push-log.json', JSON.stringify(markDone(log, slot, now), null, 1) + '\n');
if (!msg) { await saveLog(); console.log(`${slot}: heute schon geübt, keine Mitteilung.`); Deno.exit(0); }

webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC'), env('VAPID_PRIVATE'));
// web-push only builds the encrypted request; Deno's own fetch sends it.
const req = webpush.generateRequestDetails(push.subscription, JSON.stringify({ ...msg, url: './' }), { TTL: 3 * 3600, urgency: 'normal' });
let r;
try { r = await fetch(req.endpoint, { method: req.method, headers: req.headers, body: req.body }); }
catch (e) { console.error(`Push-Dienst nicht erreichbar: ${e.message}`); Deno.exit(1); }
if (r.ok) { await saveLog(); console.log(`${slot}: gesendet (${r.status}): ${msg.body}`); }
else {
  // 404/410: the iPhone dropped the subscription (app deleted, permission revoked). The job fails
  // on purpose, so GitHub sends Kelvin an e-mail. The slot is marked so this mail comes once a slot.
  await saveLog();
  const gone = r.status === 404 || r.status === 410;
  console.error(gone ? 'Das Abo ist abgelaufen. In der App unter Einstellungen Mitteilungen neu erlauben.' : `Senden fehlgeschlagen: ${r.status} ${await r.text()}`);
  Deno.exit(1);
}
