// Quality check of the step detection with the real model. Uses the free daily limit: 9 short requests.
// deno run --allow-net --allow-env tools/struktur/pruefen.js [model]   (key in the variable GEMINI_KEY)
import { steps, MODEL_STEPS } from '../../supabase/functions/grammatik/lib.js';
import { schritte as faden, FORMATE } from '../../js/content/formate.js';
import { THEMEN } from '../../js/content/themen.js';

const t = id => THEMEN.find(x => x.id === id);
// soll: d = said, k = short, f = missing. Two letters: both are fine.
const FAELLE = [
  ['PREP vollständig', t('b6'), 'Also für mich ist Gemeinschaft wichtig, weil sie mich trägt. Der Grund ist, alleine gibt man schneller auf, und mit andere Leute bleibt man dran. Zum Beispiel letztes Jahr, als ich die Prüfung nicht bestanden habe, da hat mein Hauskreis mich angerufen und mit mir gelernt. Deshalb sage ich, ohne Gemeinschaft wäre ich heute nicht hier.', ['d', 'd', 'd', 'd']],
  ['PREP ohne Beispiel und ohne Schluss', t('b6'), 'Gemeinschaft ist für mich sehr wichtig. Weil man da nicht alleine ist und weil man voneinander lernt, und die Leute motivieren mich auch, wenn ich mal müde bin.', ['d', 'd', 'f', 'f']],
  ['STAR vollständig, freie Rede', t('c5'), 'Das war letzten Sommer in mein Praktikum in Hamburg. Ich sollte da, also meine Aufgabe war, ein Workflow für die Videos zu bauen, damit die Nachfolger das schneller machen. Ich habe dann erst alle Schritte aufgeschrieben, dann habe ich ein Skript gebaut und mit die Kollegen getestet. Am Ende haben wir nur noch halb so lange gebraucht, und die benutzen das heute noch.', ['d', 'd', 'd', 'd']],
  ['STAR ohne Ergebnis', t('c5'), 'Ich war im zweiten Semester an der Hochschule und wir hatten eine Gruppenarbeit. Ich musste die Präsentation machen, das war meine Aufgabe. Ich habe dann mit allen gesprochen, die Folien gebaut und den Vortrag dreimal geübt.', ['d', 'd', 'd', 'f']],
  ['4MAT vollständig, andere Reihenfolge', t('k7'), 'Reichweite heißt, wie viele Leute deine Werbung sehen, und Umsatz ist das Geld, was du einnimmst. Viele Kunden verwechseln das, weil große Zahlen einfach gut aussehen. Zum Beispiel ein Friseur, der hatte zehntausend Aufrufe, aber nur zwei neue Termine, weil die Leute in eine andere Stadt gewohnt haben. Schau also ab heute auf die Termine und nicht auf die Aufrufe.', ['d', 'd', 'd', 'd']],
  ['4MAT nur Was', t('k7'), 'Also Reichweite ist, wie viele Leute etwas sehen. Und Umsatz ist, wie viel Geld ein Unternehmen verdient. Das sind zwei verschiedene Sachen. Reichweite sind Menschen und Umsatz ist Geld.', ['f', 'd', 'f', 'f']],
  ['Drei Punkte ohne den vierten', t('c1'), 'Ich bin Alex und ich studiere Marketing in Köln. Ich kann gut Videos schneiden, zum Beispiel habe ich für eine Schule eine ganze Serie gemacht. Und ich will diese Stelle, weil ich mehr über Werbung lernen möchte.', ['d', 'd', 'd', 'f']],
  ['Nur Ankündigungen', t('b3'), 'Hallo zusammen, ich erzähle euch heute etwas über unser nächstes Event. Ich sage euch gleich, warum es sich lohnt und wie ihr euch anmelden könnt. Also ja, das wird richtig gut.', ['fk', 'fk', 'f', 'fk']],
  ['Thema verfehlt', t('k7'), 'Gestern war ich mit Freunden essen, das Essen war sehr lecker und danach sind wir noch spazieren gegangen, weil das Wetter so schön war.', ['f', 'f', 'f', 'f']],
];

const key = Deno.env.get('GEMINI_KEY');
if (!key) { console.log('GEMINI_KEY fehlt'); Deno.exit(1); }
const models = Deno.args[0] ? [Deno.args[0]] : MODEL_STEPS;
const kurz = { da: 'd', kurz: 'k', fehlt: 'f', unklar: '?' };
let gut = 0, alle = 0, erfunden = 0, uebersehen = 0;
// Three at a time: fast enough, and below the limit per minute.
for (let i = 0; i < FAELLE.length; i += 3) {
  await Promise.all(FAELLE.slice(i, i + 3).map(async ([name, topic, text, soll]) => {
    const namen = faden(topic).map(([n, h]) => topic.format === 'drei' ? h : `${n} ${h}`);
    let r; try { r = await steps(text, topic.text, namen, key, fetch, Date.now() + 50000, models); } catch (e) { console.log(`${name}: ${e.message}`); return; }
    const ist = r ? r.schritte.map(s => kurz[s.status]) : ['?', '?', '?', '?'];
    ist.forEach((x, n) => { alle++; if (soll[n].includes(x)) gut++; else if (soll[n] === 'd') uebersehen++; else erfunden++; });
    console.log(`${ist.every((x, n) => soll[n].includes(x)) ? 'ok    ' : 'ANDERS'} ${FORMATE[topic.format].name} | ${name}\n   soll ${soll.join(' ')} | ist ${ist.join(' ')}\n   ${r?.schritte.map(s => s.beleg || '-').join(' | ')}\n   Tipp: ${r?.tipp}`);
  }));
}
console.log(`\n${models[0]}: ${gut} von ${alle} Schritten richtig, ${uebersehen} übersehen, ${erfunden} zu viel gelobt`);
