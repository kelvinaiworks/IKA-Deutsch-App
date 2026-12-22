// The four ways to build a talk. The app picks the one that fits the question, it can be changed before recording.
// schritte: [step, what belongs there]. A topic can bring its own hints (themen.js: hilfe), for its own format only.
export const FORMATE = {
  mat: { name: '4MAT', wann: 'Etwas erklären', schritte: [
    ['Warum?', 'Warum ist das wichtig?'], ['Was?', 'Was ist es, in einem Satz?'],
    ['Wie?', 'Wie funktioniert es? Ein Beispiel.'], ['Was jetzt?', 'Was machst du oder dein Zuhörer jetzt damit?']] },
  star: { name: 'STAR', wann: 'Eine Geschichte erzählen', schritte: [
    ['Situation', 'Wo und wann war das?'], ['Aufgabe', 'Was musstest du schaffen?'],
    ['Handlung', 'Was hast du getan?'], ['Ergebnis', 'Was kam heraus, was hast du gelernt?']] },
  prep: { name: 'PREP', wann: 'Eine Meinung vertreten', schritte: [
    ['Punkt', 'Deine Antwort in einem Satz.'], ['Grund', 'Warum siehst du das so?'],
    ['Beispiel', 'Ein Beispiel aus deinem Leben.'], ['Punkt', 'Deine Antwort noch einmal, mit anderen Worten.']] },
  drei: { name: 'Drei Punkte', wann: 'Ansage oder Überblick', schritte: [
    ['Erstens', 'Dein erster Punkt.'], ['Zweitens', 'Dein zweiter Punkt.'],
    ['Drittens', 'Dein dritter Punkt.'], ['Schluss', 'Ein Satz, der hängen bleibt.']] },
};

// Steps of a topic in the chosen format, as [step, hint].
export function schritte(topic, format = topic.format) {
  const own = format === topic.format && topic.hilfe;
  return FORMATE[format].schritte.map(([name, hint], i) => [name, own ? own[i] : hint]);
}
