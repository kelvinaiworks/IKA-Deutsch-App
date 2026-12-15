// Speaking topics from Kelvin's four situations. Each has a short structure tip.

export const SITUATIONS = {
  uni: 'Uni',
  kunde: 'Kunden und IK Agency',
  buehne: 'Vor Publikum und Gemeinde',
  karriere: 'Bewerbung und Netzwerk',
};

export const THEMEN = [
  // Uni
  { id: 'u1', sit: 'uni', text: 'Erkläre dein Studienfach einer Person, die nichts darüber weiß.', tip: 'Was ist es? Was lernt man? Wofür braucht man es?' },
  { id: 'u2', sit: 'uni', text: 'Fasse die letzte Vorlesung, die du besucht hast, in drei Punkten zusammen.', tip: 'Erstens, zweitens, drittens. Dann ein Satz: Was nehme ich mit?' },
  { id: 'u3', sit: 'uni', text: 'Überzeuge deine Gruppe, wie ihr eine Gruppenarbeit aufteilen solltet.', tip: 'Vorschlag, Grund, Beispiel, Vorschlag wiederholen.' },
  { id: 'u4', sit: 'uni', text: 'Erzähl, warum du dich für ein Auslandssemester in den USA entschieden hast.', tip: 'Anfang, Entscheidung, was du dir erhoffst.' },
  { id: 'u5', sit: 'uni', text: 'Erkläre einem Erstsemester, wie man sich gut auf eine Prüfung vorbereitet.', tip: 'Drei Tipps, jeder mit einem kurzen Beispiel.' },
  { id: 'u6', sit: 'uni', text: 'Gib einem Kommilitonen ehrliches, aber freundliches Feedback zu seiner Präsentation.', tip: 'Was war gut? Was kann besser werden? Ein konkreter Tipp.' },
  { id: 'u7', sit: 'uni', text: 'Stell eine eigene Meinung zu KI im Studium vor.', tip: 'Meinung, Grund, Beispiel, Meinung (PREP).' },
  { id: 'u8', sit: 'uni', text: 'Erkläre ein Marketing-Modell (zum Beispiel AIDA) so, dass ein Kind es versteht.', tip: 'Ein Bild aus dem Alltag hilft.' },
  // Kunden
  { id: 'k1', sit: 'kunde', text: 'Stell IK Agency in 60 Sekunden einem möglichen Kunden vor.', tip: 'Wer seid ihr? Für wen? Was ist das Ergebnis für den Kunden?' },
  { id: 'k2', sit: 'kunde', text: 'Ein Kunde fragt: Warum soll ich für Werbung auf Instagram bezahlen? Antworte ihm.', tip: 'Verständnis zeigen, ein Grund, ein Beispiel, nächster Schritt.' },
  { id: 'k3', sit: 'kunde', text: 'Erkläre einem Kunden, warum eine Kampagne langsamer startet als geplant.', tip: 'Ehrlich sagen, was passiert ist, was ihr tut, wann es weitergeht.' },
  { id: 'k4', sit: 'kunde', text: 'Präsentiere die Ergebnisse einer Kampagne, die gut gelaufen ist.', tip: 'Die wichtigste Zahl zuerst, dann was sie bedeutet, dann der nächste Schritt.' },
  { id: 'k5', sit: 'kunde', text: 'Ein Kunde findet dein Angebot zu teuer. Reagiere souverän.', tip: 'Nicht sofort Rabatt. Erst den Wert erklären, dann Optionen.' },
  { id: 'k6', sit: 'kunde', text: 'Eröffne ein erstes Gespräch mit einem Friseursalon, der mehr Kunden will.', tip: 'Frage stellen, zuhören, eine Idee anbieten.' },
  { id: 'k7', sit: 'kunde', text: 'Erkläre einem Kunden den Unterschied zwischen Reichweite und Umsatz.', tip: 'Zwei Begriffe, je ein Satz, dann ein Beispiel.' },
  { id: 'k8', sit: 'kunde', text: 'Fasse am Ende eines Meetings zusammen, was beschlossen wurde und wer was macht.', tip: 'Beschlüsse, Aufgaben mit Namen, nächster Termin.' },
  // Bühne
  { id: 'b1', sit: 'buehne', text: 'Begrüße die Gemeinde am Sonntag und kündige den Ablauf an.', tip: 'Begrüßung, was heute passiert, ein warmer Satz zum Schluss.' },
  { id: 'b2', sit: 'buehne', text: 'Erzähle eine kurze Geschichte, die dich geprägt hat, und was du daraus gelernt hast.', tip: 'Situation, Wendepunkt, Lektion.' },
  { id: 'b3', sit: 'buehne', text: 'Mache eine Ankündigung für ein Event, damit sich viele anmelden.', tip: 'Was, wann, wo, warum man kommen sollte, wie man sich anmeldet.' },
  { id: 'b4', sit: 'buehne', text: 'Bedanke dich öffentlich bei einem Team, das viel geleistet hat.', tip: 'Wen, wofür genau, was es bewirkt hat.' },
  { id: 'b5', sit: 'buehne', text: 'Eröffne eine Präsentation mit einem starken ersten Satz und sag, worum es geht.', tip: 'Frage oder überraschende Zahl, dann das Thema in einem Satz.' },
  { id: 'b6', sit: 'buehne', text: 'Erkläre, warum Gemeinschaft für dich wichtig ist.', tip: 'Meinung, Grund, Beispiel, Meinung (PREP).' },
  { id: 'b7', sit: 'buehne', text: 'Ermutige Menschen, die eine schwere Woche hatten.', tip: 'Verständnis, ein Gedanke, eine Einladung.' },
  { id: 'b8', sit: 'buehne', text: 'Schließe eine Veranstaltung ab und gib den Leuten etwas mit.', tip: 'Zusammenfassung in einem Satz, Dank, ein Satz zum Mitnehmen.' },
  // Karriere
  { id: 'c1', sit: 'karriere', text: 'Stell dich in einem Vorstellungsgespräch vor.', tip: 'Wer du bist, was du kannst, warum diese Stelle.' },
  { id: 'c2', sit: 'karriere', text: 'Antworte auf: Was ist Ihre größte Stärke?', tip: 'Stärke nennen, ein Beispiel mit Ergebnis.' },
  { id: 'c3', sit: 'karriere', text: 'Antworte auf: Wo sehen Sie sich in fünf Jahren?', tip: 'Ziel, Weg dahin, was die Firma davon hat.' },
  { id: 'c4', sit: 'karriere', text: 'Du triffst auf einem Event eine Gründerin. Stell dich vor und finde einen gemeinsamen Punkt.', tip: 'Kurz vorstellen, Frage stellen, Anknüpfung finden.' },
  { id: 'c5', sit: 'karriere', text: 'Erzähle von einem Projekt, auf das du stolz bist.', tip: 'Aufgabe, was du getan hast, Ergebnis.' },
  { id: 'c6', sit: 'karriere', text: 'Antworte auf: Erzählen Sie von einem Fehler und was Sie daraus gelernt haben.', tip: 'Ehrlich, kurz, Fokus auf die Lektion.' },
  { id: 'c7', sit: 'karriere', text: 'Erkläre, warum du dich für ein Stipendium bewirbst.', tip: 'Ziel, warum du, was du zurückgibst.' },
  { id: 'c8', sit: 'karriere', text: 'Bitte eine Person aus deinem Netzwerk freundlich um ein kurzes Gespräch.', tip: 'Bezug herstellen, Bitte klar sagen, Zeitrahmen nennen.' },
];

// Boss speaking parts use the grammar of the world.
export const BOSS_THEMEN = {
  w1: { text: 'Beschreibe dein Büro oder deinen Arbeitsplatz. Nenne mindestens fünf Dinge mit Artikel.', tip: 'Der Schreibtisch, die Lampe, das Fenster... Achte auf der, die, das.' },
  w2: { text: 'Erzähle, wem du diese Woche geholfen hast, mit wem du gesprochen hast und wofür du dankbar bist.', tip: 'helfen, sprechen mit, danken: alles Dativ. Achte auf dem und der.' },
  w3: { text: 'Erkläre, warum du Deutsch übst, und was du erreichen willst, wenn du fertig bist.', tip: 'weil, dass, wenn: Verb ans Ende. Danach: Verb, Komma, Verb.' },
  w4: { text: 'Erzähle, was du im letzten Jahr erreicht hast und was du heute anders machen würdest.', tip: 'Perfekt für das Erreichte (ich habe, ich bin), würde und hätte für das Andere.' },
  w5: { text: 'Erkläre einem neuen Kunden, wie du arbeitest. Nutze dabei mindestens drei feste Paare wie eine Analyse durchführen oder einen Termin vereinbaren.', tip: 'Statt machen und gut: durchführen, erstellen, überzeugend, solide.' },
  w6: { text: 'Beantworte die Frage: Warum sollte ein Kunde mit dir zusammenarbeiten? Nutze PREP und drei Gründe.', tip: 'Punkt, drei Gründe, ein Beispiel, Punkt. Pause statt ähm.' },
};

// One topic per day, rotating through all situations; "anderes Thema" moves on.
export function topicFor(dayIndex, skip = 0) {
  const i = ((dayIndex + skip) % THEMEN.length + THEMEN.length) % THEMEN.length;
  // Interleave situations: day 0 uni, day 1 kunde, day 2 buehne, day 3 karriere...
  const per = THEMEN.length / 4;
  const sit = i % 4, n = Math.floor(i / 4) % per;
  return THEMEN[sit * per + n];
}
