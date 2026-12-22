// Speaking topics from Kelvin's four situations. Each is a concrete question with the format
// that fits it (formate.js) and one hint per step (hilfe).

export const SITUATIONS = {
  uni: 'Uni',
  kunde: 'Kunden und IK Agency',
  buehne: 'Vor Publikum und Gemeinde',
  karriere: 'Bewerbung und Netzwerk',
};

export const THEMEN = [
  // Uni
  { id: 'u1', sit: 'uni', format: 'mat', text: 'Was studierst du, und wofür braucht man das?',
    hilfe: ['Warum ist dein Fach wichtig?', 'Was ist es, in einem einfachen Satz?', 'Wie läuft das Studium ab? Ein Beispiel.', 'Was kann man später damit machen?'] },
  { id: 'u2', sit: 'uni', format: 'drei', text: 'Was waren die drei wichtigsten Punkte in deiner letzten Vorlesung?',
    hilfe: ['Das Wichtigste zuerst.', 'Der zweite Punkt, mit einem Beispiel.', 'Der dritte Punkt.', 'Was nimmst du mit?'] },
  { id: 'u3', sit: 'uni', format: 'prep', text: 'Wie sollte deine Gruppe die nächste Gruppenarbeit aufteilen?',
    hilfe: ['Dein Vorschlag in einem Satz.', 'Warum ist er fair und schnell?', 'Wer macht zum Beispiel was?', 'Dein Vorschlag noch einmal, mit der Bitte um ein Ja.'] },
  { id: 'u4', sit: 'uni', format: 'star', text: 'Wie kam es, dass du dich für ein Auslandssemester in den USA entschieden hast?',
    hilfe: ['Wo standest du damals?', 'Was wolltest du erreichen?', 'Was hast du dafür getan?', 'Was hat es dir bisher gebracht?'] },
  { id: 'u5', sit: 'uni', format: 'drei', text: 'Welche drei Tipps gibst du einem Erstsemester für die erste Prüfung?',
    hilfe: ['Dein bester Tipp, mit Beispiel.', 'Dein zweiter Tipp, mit Beispiel.', 'Dein dritter Tipp, mit Beispiel.', 'Ein Satz, der Mut macht.'] },
  { id: 'u6', sit: 'uni', format: 'drei', text: 'Wie gibst du einem Kommilitonen ehrliches und freundliches Feedback zu seiner Präsentation?',
    hilfe: ['Was war gut?', 'Was kann besser werden?', 'Ein konkreter Tipp dafür.', 'Ein freundlicher Schlusssatz.'] },
  { id: 'u7', sit: 'uni', format: 'prep', text: 'Sollten Studierende KI im Studium benutzen dürfen?',
    hilfe: ['Deine Meinung in einem Satz.', 'Dein wichtigster Grund.', 'Ein Beispiel aus deinem Studium.', 'Deine Meinung noch einmal, mit anderen Worten.'] },
  { id: 'u8', sit: 'uni', format: 'mat', text: 'Wie erklärst du einem Kind das AIDA-Modell?',
    hilfe: ['Warum schaut man manche Werbung an und andere nicht?', 'Was ist AIDA, in einfachen Worten?', 'Wie geht es? Nimm eine Eisdiele als Beispiel.', 'Worauf kann das Kind bei der nächsten Werbung achten?'] },
  // Kunden
  { id: 'k1', sit: 'kunde', format: 'mat', text: 'Was macht IK Agency, und was hat ein Kunde davon?',
    hilfe: ['Welches Problem hat der Kunde?', 'Was ist IK Agency, in einem Satz?', 'Wie arbeitest du? Ein Beispiel.', 'Was soll der Kunde jetzt tun?'] },
  { id: 'k2', sit: 'kunde', format: 'prep', text: 'Ein Kunde fragt: Warum soll ich für Werbung auf Instagram bezahlen?',
    hilfe: ['Deine Antwort in einem Satz.', 'Der wichtigste Grund für ihn.', 'Ein Beispiel aus seiner Branche.', 'Deine Antwort noch einmal, mit dem nächsten Schritt.'] },
  { id: 'k3', sit: 'kunde', format: 'star', text: 'Ein Kunde fragt: Warum startet meine Kampagne später als geplant?',
    hilfe: ['Was war geplant?', 'Was musste vor dem Start noch passieren?', 'Was tust du gerade dafür?', 'Wann geht es los, und was hat der Kunde davon?'] },
  { id: 'k4', sit: 'kunde', format: 'star', text: 'Wie lief die Kampagne, und was hat sie dem Kunden gebracht?',
    hilfe: ['Wo stand der Kunde vorher?', 'Was war das Ziel?', 'Was habt ihr gemacht?', 'Welche Zahl zählt, und was bedeutet sie?'] },
  { id: 'k5', sit: 'kunde', format: 'prep', text: 'Ein Kunde sagt: Das ist mir zu teuer. Was antwortest du?',
    hilfe: ['Zeig Verständnis und nenn den Wert.', 'Warum ist es diesen Preis wert?', 'Ein Beispiel, was es bringen kann.', 'Der Wert noch einmal, dann eine Option.'] },
  { id: 'k6', sit: 'kunde', format: 'mat', text: 'Wie eröffnest du ein Gespräch mit einem Friseursalon, der mehr Kunden will?',
    hilfe: ['Warum lohnt sich das Gespräch für den Salon?', 'Was bietest du an, in einem Satz?', 'Wie könnte eine erste Idee aussehen?', 'Welche Frage stellst du jetzt?'] },
  { id: 'k7', sit: 'kunde', format: 'mat', text: 'Was ist der Unterschied zwischen Reichweite und Umsatz?',
    hilfe: ['Warum verwechseln das viele Kunden?', 'Was bedeuten die zwei Wörter?', 'Wie hängen sie zusammen? Ein Beispiel.', 'Worauf soll der Kunde jetzt achten?'] },
  { id: 'k8', sit: 'kunde', format: 'drei', text: 'Was wurde im Meeting beschlossen, und wer macht was?',
    hilfe: ['Der wichtigste Beschluss.', 'Wer übernimmt welche Aufgabe?', 'Bis wann ist es fertig?', 'Der nächste Termin und ein Dank.'] },
  // Bühne
  { id: 'b1', sit: 'buehne', format: 'drei', text: 'Wie begrüßt du die Gemeinde am Sonntag, und was passiert heute?',
    hilfe: ['Eine herzliche Begrüßung.', 'Was passiert zuerst?', 'Was kommt danach?', 'Ein warmer Satz zum Schluss.'] },
  { id: 'b2', sit: 'buehne', format: 'star', text: 'Welche kurze Geschichte hat dich geprägt?',
    hilfe: ['Wo und wann war das?', 'Was war schwer oder wichtig?', 'Was hast du getan?', 'Was hast du daraus gelernt?'] },
  { id: 'b3', sit: 'buehne', format: 'mat', text: 'Warum sollten sich alle für euer nächstes Event anmelden?',
    hilfe: ['Warum lohnt es sich?', 'Was, wann und wo ist es?', 'Wie läuft der Abend ab?', 'Wie meldet man sich jetzt an?'] },
  { id: 'b4', sit: 'buehne', format: 'star', text: 'Wofür dankst du deinem Team vor allen Leuten?',
    hilfe: ['Wie war die Lage am Anfang?', 'Was musste das Team schaffen?', 'Was hat es genau getan?', 'Was hat es bewirkt? Dann der Dank.'] },
  { id: 'b5', sit: 'buehne', format: 'mat', text: 'Wie eröffnest du eine Präsentation, damit alle zuhören?',
    hilfe: ['Eine Frage oder Zahl, die alle betrifft.', 'Worum geht es, in einem Satz?', 'Wie ist der Vortrag aufgebaut?', 'Worauf sollen die Zuhörer jetzt achten?'] },
  { id: 'b6', sit: 'buehne', format: 'prep', text: 'Warum ist Gemeinschaft für dich wichtig?',
    hilfe: ['Deine Antwort in einem Satz.', 'Dein wichtigster Grund.', 'Ein Moment, in dem du es gespürt hast.', 'Deine Antwort noch einmal, mit anderen Worten.'] },
  { id: 'b7', sit: 'buehne', format: 'prep', text: 'Was sagst du Menschen, die eine schwere Woche hatten?',
    hilfe: ['Dein ermutigender Gedanke in einem Satz.', 'Warum glaubst du daran?', 'Ein Beispiel, das Mut macht.', 'Der Gedanke noch einmal, als Einladung.'] },
  { id: 'b8', sit: 'buehne', format: 'drei', text: 'Was sollen die Leute von deiner Veranstaltung mitnehmen?',
    hilfe: ['Der wichtigste Gedanke des Abends.', 'Ein schöner Moment von heute.', 'Wem dankst du?', 'Ein Satz zum Mitnehmen.'] },
  // Karriere
  { id: 'c1', sit: 'karriere', format: 'drei', text: 'Wer bist du, und warum passt du zu dieser Stelle?',
    hilfe: ['Wer bist du?', 'Was kannst du? Ein Beispiel.', 'Warum willst du diese Stelle?', 'Was bringst du der Firma?'] },
  { id: 'c2', sit: 'karriere', format: 'prep', text: 'Was ist Ihre größte Stärke?',
    hilfe: ['Deine Stärke in einem Satz.', 'Warum hilft sie bei der Arbeit?', 'Ein Beispiel mit Ergebnis.', 'Deine Stärke noch einmal, passend zur Stelle.'] },
  { id: 'c3', sit: 'karriere', format: 'mat', text: 'Wo sehen Sie sich in fünf Jahren?',
    hilfe: ['Warum ist dir dieses Ziel wichtig?', 'Was ist das Ziel, in einem Satz?', 'Wie kommst du dahin?', 'Was hat die Firma jetzt davon?'] },
  { id: 'c4', sit: 'karriere', format: 'drei', text: 'Du triffst auf einem Event eine Gründerin. Wie stellst du dich vor?',
    hilfe: ['Wer bist du?', 'Was machst du gerade?', 'Was habt ihr gemeinsam?', 'Eine Frage an sie.'] },
  { id: 'c5', sit: 'karriere', format: 'star', text: 'Auf welches Projekt bist du stolz?',
    hilfe: ['Wo und wann war das?', 'Was war deine Aufgabe?', 'Was hast du selbst getan?', 'Was kam heraus?'] },
  { id: 'c6', sit: 'karriere', format: 'star', text: 'Welchen Fehler haben Sie gemacht, und was haben Sie daraus gelernt?',
    hilfe: ['Was war die Situation?', 'Was solltest du tun?', 'Was ging schief, und wie hast du reagiert?', 'Was machst du seitdem anders?'] },
  { id: 'c7', sit: 'karriere', format: 'prep', text: 'Warum sollten Sie dieses Stipendium bekommen?',
    hilfe: ['Deine Antwort in einem Satz.', 'Was willst du damit erreichen?', 'Ein Beispiel, das zu dir passt.', 'Deine Antwort noch einmal, und was du zurückgibst.'] },
  { id: 'c8', sit: 'karriere', format: 'drei', text: 'Wie bittest du jemanden aus deinem Netzwerk um ein kurzes Gespräch?',
    hilfe: ['Woher kennt ihr euch?', 'Worum geht es dir?', 'Wie lange dauert es, und wann passt es?', 'Ein freundlicher Dank.'] },
];

// Boss speaking parts use the grammar of the world, tip says which.
export const BOSS_THEMEN = {
  w1: { format: 'drei', text: 'Wie sieht dein Arbeitsplatz aus? Nenne mindestens fünf Dinge mit Artikel.', tip: 'Der Schreibtisch, die Lampe, das Fenster... Achte auf der, die, das.' },
  w2: { format: 'drei', text: 'Wem hast du diese Woche geholfen, mit wem hast du gesprochen, und wofür bist du dankbar?', tip: 'helfen, sprechen mit, danken: alles Dativ. Achte auf dem und der.' },
  w3: { format: 'mat', text: 'Warum übst du Deutsch, und was willst du erreichen, wenn du fertig bist?', tip: 'weil, dass, wenn: Verb ans Ende. Danach: Verb, Komma, Verb.' },
  w4: { format: 'star', text: 'Was hast du im letzten Jahr erreicht, und was würdest du heute anders machen?', tip: 'Perfekt für das Erreichte (ich habe, ich bin), würde und hätte für das Andere.' },
  w5: { format: 'mat', text: 'Ein neuer Kunde fragt: Wie arbeiten Sie? Nutze mindestens drei feste Paare wie eine Analyse durchführen.', tip: 'Statt machen und gut: durchführen, erstellen, überzeugend, solide.' },
  w6: { format: 'prep', text: 'Warum sollte ein Kunde mit dir zusammenarbeiten? Nenne drei Gründe.', tip: 'Mach nach jedem Schritt eine kurze Pause statt ähm.' },
};

// One topic per day, rotating through all situations; "anderes Thema" moves on.
export function topicFor(dayIndex, skip = 0) {
  const i = ((dayIndex + skip) % THEMEN.length + THEMEN.length) % THEMEN.length;
  // Interleave situations: day 0 uni, day 1 kunde, day 2 buehne, day 3 karriere...
  const per = THEMEN.length / 4;
  const sit = i % 4, n = Math.floor(i / 4) % per;
  return THEMEN[sit * per + n];
}
