// "Wo oder wohin?": the same place twice, once as a goal (accusative), once as a position (dative).
// One line: gender | noun | sentence with movement | sentence without movement. ___ is the article.
const RAW = `
n|Büro|Ich gehe um neun in ___ Büro.|Ich bin seit neun in ___ Büro.
m|Schreibtisch|Ich lege den Vertrag auf ___ Schreibtisch.|Der Vertrag liegt auf ___ Schreibtisch.
f|Wand|Wir hängen den Plan an ___ Wand.|Der Plan hängt an ___ Wand.
m|Stuhl|Er stellt die Tasche unter ___ Stuhl.|Die Tasche steht unter ___ Stuhl.
f|Küche|Sie bringt die Tassen in ___ Küche.|Die Tassen stehen in ___ Küche.
n|Regal|Stell das Buch bitte in ___ Regal.|Das Buch steht in ___ Regal.
m|Tisch|Setz dich bitte an ___ Tisch.|Alle sitzen schon an ___ Tisch.
f|Tasche|Ich stecke den Schlüssel in ___ Tasche.|Der Schlüssel ist in ___ Tasche.
m|Schrank|Häng die Jacke in ___ Schrank.|Die Jacke hängt in ___ Schrank.
n|Bett|Das Kind legt sich in ___ Bett.|Das Kind schläft in ___ Bett.
f|Stadt|Wir fahren heute in ___ Stadt.|Wir wohnen in ___ Stadt.
m|Bahnhof|Stell dein Fahrrad vor ___ Bahnhof.|Dein Fahrrad steht vor ___ Bahnhof.
n|Haus|Er fährt das Auto hinter ___ Haus.|Das Auto steht hinter ___ Haus.
f|Tür|Stell den Karton neben ___ Tür.|Der Karton steht neben ___ Tür.
m|Kalender|Schreib den Termin in ___ Kalender.|Der Termin steht in ___ Kalender.
f|Liste|Setz meinen Namen auf ___ Liste.|Mein Name steht auf ___ Liste.
n|Auto|Steig schnell in ___ Auto!|Sie wartet in ___ Auto.
m|Kühlschrank|Stell die Milch in ___ Kühlschrank.|Die Milch steht in ___ Kühlschrank.
f|Bühne|Die Rednerin geht auf ___ Bühne.|Die Rednerin steht auf ___ Bühne.
n|Fenster|Ich stelle die Pflanze an ___ Fenster.|Die Pflanze steht an ___ Fenster.
m|Koffer|Pack die Schuhe in ___ Koffer.|Die Schuhe sind in ___ Koffer.
f|Bibliothek|Nach der Pause gehe ich in ___ Bibliothek.|Ich lerne heute in ___ Bibliothek.
n|Sofa|Die Katze springt auf ___ Sofa.|Die Katze schläft auf ___ Sofa.
p|Unterlagen|Leg den Stift neben ___ Unterlagen.|Der Stift liegt neben ___ Unterlagen.
p|Bücher|Leg das Handy zwischen ___ Bücher.|Das Handy liegt zwischen ___ Büchern.
m|Garten|Die Kinder laufen in ___ Garten.|Die Kinder spielen in ___ Garten.`;

const NOM = { m: 'der', f: 'die', n: 'das', p: 'die' };
const AKK = { m: 'den', f: 'die', n: 'das', p: 'die' };
const DAT = { m: 'dem', f: 'der', n: 'dem', p: 'den' };
// Always four answers, so the gender has to be known too and guessing does not help.
const OPTS = { m: ['der', 'den', 'dem', 'das'], f: ['der', 'die', 'dem', 'den'], n: ['das', 'den', 'dem', 'der'], p: ['die', 'der', 'den', 'dem'] };

export const WO_KEY = 'w2-6'; // the level "Wo oder wohin?" these sentences belong to

export const PAIRS = RAW.trim().split('\n').map((line, i) => {
  const [g, noun, wohin, wo] = line.split('|');
  const base = g === 'p' ? `${NOM[g]} ${noun} (Mehrzahl)` : `${NOM[g]} ${noun}`;
  return [
    { t: 'c', id: `wo-${i + 1}a`, s: wohin, o: OPTS[g], a: AKK[g], e: `Wohin? Bewegung zum Ziel, also Akkusativ. ${base}: ${AKK[g]}.` },
    { t: 'c', id: `wo-${i + 1}b`, s: wo, o: OPTS[g], a: DAT[g], e: `Wo? Es ist schon dort, also Dativ. ${base}: ${DAT[g]}.` },
  ];
});
export const woItems = () => PAIRS.flat();
