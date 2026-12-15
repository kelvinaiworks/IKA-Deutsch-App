// Run by the GitHub job "Erinnerung" in the private repo IKA-Deutsch-Daten, from its checkout:
// reads stand.json (synced after every round) and push.json (written by the app when Kelvin
// allows notifications) and sends one Web Push message if he has not practiced today.
// Env: SCHEDULE (cron line that fired, empty for a manual run), SLOT (optional override, e.g. test),
//      VAPID_PUBLIC, VAPID_PRIVATE (secret), VAPID_SUBJECT.

import webpush from 'npm:web-push@3.6.7';
import { message, slotFor } from './lib.js';

const env = k => Deno.env.get(k) || '';
const now = new Date();
const slot = env('SLOT') || slotFor(env('SCHEDULE'), now);
if (!slot) { console.log(`Kein Termin für ${env('SCHEDULE')} um ${now.toISOString()}, nichts zu tun.`); Deno.exit(0); }

const stand = JSON.parse(await Deno.readTextFile('stand.json'));
const msg = message(stand.state, slot, now);
if (!msg) { console.log(`${slot}: heute schon geübt, keine Mitteilung.`); Deno.exit(0); }

let sub;
try { sub = JSON.parse(await Deno.readTextFile('push.json')).subscription; }
catch (_) { console.error('push.json fehlt: In der App unter Einstellungen "Mitteilungen erlauben" tippen.'); Deno.exit(1); }

webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC'), env('VAPID_PRIVATE'));
// web-push only builds the encrypted request; Deno's own fetch sends it.
const req = webpush.generateRequestDetails(sub, JSON.stringify({ ...msg, url: './' }), { TTL: 4 * 3600, urgency: 'normal' });
let r;
try { r = await fetch(req.endpoint, { method: req.method, headers: req.headers, body: req.body }); }
catch (e) { console.error(`Push-Dienst nicht erreichbar: ${e.message}`); Deno.exit(1); }
if (r.ok) console.log(`${slot}: gesendet (${r.status}): ${msg.body}`);
else {
  // 404/410: the iPhone dropped the subscription (app deleted, permission revoked). The job fails
  // on purpose, so GitHub sends Kelvin an e-mail.
  const gone = r.status === 404 || r.status === 410;
  console.error(gone ? 'Das Abo ist abgelaufen. In der App unter Einstellungen Mitteilungen neu erlauben.' : `Senden fehlgeschlagen: ${r.status} ${await r.text()}`);
  Deno.exit(1);
}
