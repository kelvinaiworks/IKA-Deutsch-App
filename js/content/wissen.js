// Erklärungen: how German works, in simple German, with Eselsbrücken.
// Each topic: id, world (w1-w6), title, short (one line for the list), what (explanation html),
// bridges (Eselsbrücken), examples (business/uni sentences), traps (optional), src (optional links).

import { ESEL } from './esel.js';

const hooks = id => ESEL.find(p => p.id === id).bruecken.map(b => b.merk.replace(/\*(.+?)\*/g, '<b>$1</b>'));

export const TOPICS = [
  {
    id: 'faelle', world: 'w2', title: 'Die 4 Fälle', short: 'Wer, wen, wem, wessen: wer spielt welche Rolle im Satz?',
    what: `<p>Jedes Nomen hat im Satz eine <b>Rolle</b>. Der Fall zeigt diese Rolle. Du erkennst ihn, wenn du nach dem Nomen fragst.</p>
      <table class="gtable">
        <tr><th>Fall</th><th>Frage</th><th>Rolle</th></tr>
        <tr><td><b>Nominativ</b></td><td>Wer?</td><td>der Handelnde (Subjekt)</td></tr>
        <tr><td><b>Akkusativ</b></td><td>Wen? Was?</td><td>das Ziel der Handlung</td></tr>
        <tr><td><b>Dativ</b></td><td>Wem?</td><td>der Empfänger</td></tr>
        <tr><td><b>Genitiv</b></td><td>Wessen?</td><td>der Besitzer</td></tr>
      </table>
      <p>Trick: Nimm dir das Verb und frag. <i>Ich gebe dem Kunden den Vertrag.</i> Wer gibt? ich. Was gebe ich? den Vertrag. Wem? dem Kunden.</p>`,
    bridges: [
      'Wer handelt, wen trifft es, wem nützt es, wessen ist es.',
      'Ein Satz, alle vier Rollen: <b>Der</b> Chef gibt <b>dem</b> Kunden <b>den</b> Vertrag <b>des</b> Unternehmens. Wer den Satz kann, hat der, dem, den, des.',
      'Genitiv-Test: Kannst du "von" oder "sein/ihr" einsetzen, ist es Genitiv. Das Büro des Chefs = das Büro vom Chef = sein Büro.',
    ],
    examples: ['<b>Der Kunde</b> unterschreibt <b>den Vertrag</b>.', 'Ich danke <b>dem Team</b> für die Arbeit <b>des Jahres</b>.'],
    traps: 'Manche Verben wollen immer Dativ, obwohl nichts übergeben wird: helfen, danken, gehören, gefallen, antworten, folgen, vertrauen, gratulieren. "Was?" passt auf Nominativ und Akkusativ, bei Sachen hilft die er/ihn/ihm-Probe (Thema der, den, dem, des).',
    src: [{ name: 'Studyflix: Die 4 Fälle', url: 'https://studyflix.de/deutsch/4-faelle-3683' }, { name: 'Lingoda: Die 4 Fälle', url: 'https://www.lingoda.com/blog/de/nominativ-genitiv-dativ-akkusativ/' }],
  },
  {
    id: 'artikel-faelle', world: 'w2', title: 'der, den, dem, des', short: 'Wie sich die Artikel je nach Fall ändern.',
    what: `<p>Der Artikel trägt den Fall. Die meisten Fehler passieren beim <b>männlichen Artikel</b>, weil er sich in jedem Fall ändert.</p>
      <table class="gtable">
        <tr><th></th><th>der</th><th>die</th><th>das</th><th>Plural</th></tr>
        <tr><td>Nom.</td><td>der</td><td>die</td><td>das</td><td>die</td></tr>
        <tr><td>Akk.</td><td><b>den</b></td><td>die</td><td>das</td><td>die</td></tr>
        <tr><td>Dat.</td><td><b>dem</b></td><td><b>der</b></td><td><b>dem</b></td><td><b>den</b> +n</td></tr>
        <tr><td>Gen.</td><td><b>des</b> +s</td><td><b>der</b></td><td><b>des</b> +s</td><td><b>der</b></td></tr>
      </table>
      <p>Bei <b>ein/kein/mein</b> genauso: einen, einem, eines, einer.</p>`,
    bridges: [
      '<b>Die er-ihn-ihm-Probe</b> (dein wichtigster Trick): Ersetze das männliche Wort durch er, ihn oder ihm. <b>ihN = deN, ihM = deM.</b> Ich rufe ___ Kunden an: Ich rufe ihn an, also den. Ich schicke ___ Kunden das Angebot: Ich schicke ihm das Angebot, also dem.',
      'Nur der Mann zieht sich im Akkusativ um: der wird den. Die Frau, das Kind und der Plural bleiben, wie sie sind.',
      'Ich gebe <b>dem</b> Hund <b>den</b> Knochen: Wer etwas bekommt, kriegt dem. Was übergeben wird, ist den.',
    ],
    examples: ['Ich frage <b>den</b> Chef. (Wen?)', 'Das Handy gehört <b>dem</b> Chef. (Wem?)', 'Das Büro <b>des</b> Chefs. (Wessen?)'],
    traps: 'Einige männliche Wörter bekommen außer im Nominativ ein -n: der Kunde, den Kunden, dem Kunden. Genauso: der Kollege, der Praktikant, der Student, der Mensch, der Herr. Mehr im Thema n-Deklination.',
    src: [{ name: 'Studyflix: dem oder den', url: 'https://studyflix.de/deutsch/dem-oder-den-6223' }, { name: 'Studyflix: Akkusativ', url: 'https://studyflix.de/deutsch/akkusativ-3694' }],
  },
  {
    id: 'n-deklination', world: 'w2', title: 'n-Deklination: den Kunden', short: 'Warum es dem Kollegen und nicht dem Kollege heißt.',
    what: `<p>Einige männliche Wörter bekommen in allen Fällen außer dem Nominativ ein <b>-(e)n</b>. Fast immer sind es Personen oder Tiere.</p>
      <table class="gtable">
        <tr><td>Nom.</td><td>der Kunde</td></tr>
        <tr><td>Akk.</td><td>den Kunde<b>n</b></td></tr>
        <tr><td>Dat.</td><td>dem Kunde<b>n</b></td></tr>
        <tr><td>Gen.</td><td>des Kunde<b>n</b></td></tr>
      </table>
      <p>Typisch sind männliche Personen auf <b>-e, -ent, -ant, -ist, -oge, -at</b>: der Kollege, der Experte, der Student, der Präsident, der Praktikant, der Spezialist, der Psychologe, der Kandidat.</p>`,
    bridges: ['Der Kunde ist König, aber nur im Nominativ ohne -n.', 'Formel: Nominativ = Grundform, alles andere = -(e)n.'],
    examples: ['Ich habe <b>den</b> Kunde<b>n</b> angerufen und <b>dem</b> Kollege<b>n</b> die Notizen geschickt.', 'Ich habe mit <b>dem</b> Präsident<b>en</b> gesprochen. (Nicht: mit dem Präsident.)'],
    traps: 'Auch ohne typische Endung: der Mensch, der Nachbar, der Herr (den Herrn), der Name (des Namens). Keine n-Deklination: der Angestellte, der Vorgesetzte, der Deutsche (ein Angestellter, ein Vorgesetzter).',
    src: [{ name: 'Lingoda: n-Deklination', url: 'https://www.lingoda.com/blog/de/n-deklination-deutsch/' }],
  },
  {
    id: 'praepositionen', world: 'w2', title: 'Präpositionen und ihr Fall', short: 'DOGFU, aus-bei-mit und Wo oder Wohin.',
    what: `<p>Viele kleine Wörter vor einem Nomen bestimmen den Fall gleich mit. Wer die Listen kennt, muss nicht mehr nachdenken.</p>
      <table class="gtable">
        <tr><th>Fall</th><th>Präpositionen</th></tr>
        <tr><td><b>Akkusativ</b></td><td>durch, ohne, gegen, für, um</td></tr>
        <tr><td><b>Dativ</b></td><td>aus, bei, mit, nach, seit, von, zu (+ gegenüber)</td></tr>
        <tr><td><b>Wo / Wohin</b></td><td>an, auf, hinter, in, neben, über, unter, vor, zwischen</td></tr>
        <tr><td><b>Genitiv</b></td><td>wegen, trotz, während, statt</td></tr>
      </table>
      <p>Bei den Wechselpräpositionen entscheidet die Frage: <b>Wo?</b> (Ruhe) = Dativ. <b>Wohin?</b> (Bewegung zu einem Ziel) = Akkusativ.</p>`,
    bridges: [
      '<b>DOGFU</b>: durch, ohne, gegen, für, um. Ein Hund, der Akkusativ bellt.',
      'Aus, bei, mit, nach, seit, von, zu: mit dem Dativ fährst du gut.',
      'Steckt ein <b>m</b> drin, ist es Dativ: zum, beim, vom, im, am. Aber ins und ans (in das, an das) sind Akkusativ.',
      'Genitiv: Je förmlicher die Präposition klingt, desto sicherer Genitiv. wegen, trotz, während, statt, innerhalb, aufgrund, angesichts.',
      'Wo liegt es? Dativ. Wohin lege ich es? Akkusativ. legen, stellen, setzen, hängen (tun) = wohin. liegen, stehen, sitzen, hängen (sein) = wo.',
    ],
    examples: ['Das Angebot ist <b>für den</b> Kunden.', 'Ich komme gerade <b>vom</b> Meeting.', 'Ich lege den Vertrag <b>auf den</b> Tisch. Er liegt <b>auf dem</b> Tisch.', '<b>Wegen des</b> Termins komme ich später.'],
    traps: 'Kurzformen: zum (zu dem), zur (zu der), beim (bei dem), vom (von dem), im (in dem), ins (in das), am (an dem). "Wegen dem" hört man oft, "wegen des" klingt im Job souveräner (Duden: Dativ ist umgangssprachlich).',
    src: [{ name: 'Studysmarter: Akkusativ', url: 'https://www.studysmarter.de/schule/deutsch/grammatik/akkusativ/' }, { name: 'elon.io: Dativ-Präpositionen', url: 'https://elon.io/grammar/german/cases/dative/prepositions' }, { name: 'Lingoda: Wechselpräpositionen', url: 'https://www.lingoda.com/blog/de/wechselpraepositionen/' }, { name: 'Duden: wegen', url: 'https://www.duden.de/rechtschreibung/wegen' }],
  },
  {
    id: 'adjektive', world: 'w2', title: 'Adjektivendungen', short: 'Wann -e, -en, -er oder -es?',
    what: `<p><b>Nach der/die/das</b>: Das Adjektiv endet auf -e oder -en. <b>-e nur in 5 Fällen</b>: Nominativ der, die, das und Akkusativ die, das. Sonst immer -en.</p>
      <p><b>Nach ein/kein/mein</b>: Das Adjektiv zeigt, was ein nicht verrät: ein neu<b>er</b> Kunde (der), ein neu<b>es</b> Projekt (das), eine neu<b>e</b> Idee. Dativ und Genitiv: -en.</p>
      <p><b>Ohne Artikel</b>: Das Adjektiv übernimmt die Endung des Artikels: guter Kaffee (der), mit gutem Kaffee (dem).</p>`,
    bridges: [
      'Die 5 -e-Fälle: der neue, die neue, das neue, und im Akkusativ die neue, das neue. Alles andere ist -en.',
      'Einer muss den Fall zeigen: Zeigt ihn der Artikel (der, dem), reicht -e oder -en. Zeigt ihn der Artikel nicht (ein), springt das Adjektiv ein: -er, -es.',
    ],
    src: [{ name: 'Studyflix: Adjektivdeklination', url: 'https://studyflix.de/deutsch/adjektivdeklination-5177' }],
    examples: ['Der <b>neue</b> Kunde kommt. Ich treffe den <b>neuen</b> Kunden.', 'Wir haben ein <b>gutes</b> Angebot und einen <b>klaren</b> Plan.'],
  },
  {
    id: 'genus', world: 'w1', title: 'der, die, das erkennen', short: 'Die Endung verrät oft den Artikel.',
    what: `<p>Den Artikel muss man nicht immer auswendig lernen. Bei vielen Wörtern verrät ihn die <b>Endung</b>.</p>
      <table class="gtable">
        <tr><th>Artikel</th><th>Endungen und Gruppen</th></tr>
        <tr><td><b>die</b></td><td>-ung, -heit, -keit, -schaft, -ion, -tät, -ik, -in, -ie, meist -e</td></tr>
        <tr><td><b>das</b></td><td>-chen, -lein (immer), -ment, -um, -nis (meist)</td></tr>
        <tr><td><b>der</b></td><td>-ling, -ismus, -or, -ant, -ist, -er (Personen), Tage, Monate, Jahreszeiten, Himmelsrichtungen</td></tr>
      </table>
      <p>Bei zusammengesetzten Wörtern entscheidet immer das <b>letzte Wort</b>.</p>`,
    bridges: [
      '-ung, -heit, -keit: die drei Damen. Die sind immer die.',
      '-chen macht klein und neutral: die Katze, aber das Kätzchen. Auch das Mädchen.',
      'Der Letzte hat das Sagen: die Tür + der Griff = der Türgriff.',
      '-keit nach -ig, -lich, -bar, -sam: Ehrlichkeit, Dankbarkeit, Einsamkeit, Fähigkeit. Sonst -heit.',
    ],
    examples: ['<b>die</b> Entscheidung, <b>die</b> Präsentation, <b>die</b> Qualität', '<b>das</b> Dokument, <b>das</b> Zentrum', '<b>der</b> Praktikant, <b>der</b> Motor, <b>der</b> Montag'],
    traps: 'Ausnahmen: der Sprung, das Stadion, das Labor, das Restaurant, der Konsum, der Moment, der Irrtum, die Nacht, das Jahr.',
    src: [{ name: 'Studyflix: der, die, das erkennen', url: 'https://studyflix.de/deutsch/artikel-der-die-das-8143/woran-erkennt-man-ob-ein-wort-der-die-oder-das-hat' }, { name: 'Studyflix: Genus', url: 'https://studyflix.de/deutsch/genus-deutsch-7988' }],
  },
  {
    id: 'plural', world: 'w1', title: 'Plural bilden', short: 'Wann -en, -e, -er, -s oder gar nichts?',
    what: `<p>Es gibt keine einzige Regel, aber starke Muster:</p>
      <table class="gtable">
        <tr><th>Wort</th><th>Plural</th><th>Beispiel</th></tr>
        <tr><td>die-Wörter auf -ung, -heit, -keit, -ion, -e</td><td>-(e)n</td><td>die Zeitungen, die Ideen</td></tr>
        <tr><td>-in</td><td>-innen</td><td>die Kolleginnen</td></tr>
        <tr><td>-chen, -lein, -er, -el</td><td>bleibt gleich</td><td>die Mädchen, die Computer</td></tr>
        <tr><td>kurze der-Wörter</td><td>-e, oft mit Umlaut</td><td>die Pläne, die Termine</td></tr>
        <tr><td>kurze das-Wörter</td><td>-er mit Umlaut</td><td>die Bücher, die Häuser</td></tr>
        <tr><td>englisch, auf -a, -o, -i, -y</td><td>-s</td><td>die Teams, die Handys</td></tr>
        <tr><td>-nis</td><td>-nisse</td><td>die Ergebnisse</td></tr>
      </table>`,
    src: [{ name: 'Studyflix: Plural', url: 'https://studyflix.de/deutsch/plural-deutsch-7463' }, { name: 'Lingoda: Plural', url: 'https://www.lingoda.com/blog/de/plural-deutsch/' }],
    bridges: ['Die Damen kriegen ein -n (die Zeitungen). -chen und -er ändern nichts (die Mädchen, die Computer).'],
    examples: ['Wir haben drei <b>Lösungen</b> und zwei <b>Termine</b>.', 'Alle <b>Teams</b> zeigen ihre <b>Ergebnisse</b>.'],
  },
  {
    id: 'verb2', world: 'w3', title: 'Verb auf Platz 2', short: 'Die wichtigste Regel im deutschen Satz, plus Satzklammer.',
    what: `<p>Im normalen Satz steht das konjugierte Verb <b>immer auf Platz 2</b>. Platz 1 kann ein Wort oder eine ganze Gruppe sein: ich, morgen, im Meeting, den Bericht.</p>
      <p>Steht etwas anderes als das Subjekt vorne, rutscht das Subjekt <b>hinter</b> das Verb: <i>Morgen <b>habe</b> ich Zeit.</i></p>
      <p>Hat der Satz zwei Verbteile (habe ... geschrieben, kann ... kommen, rufe ... an), steht Teil 1 auf Platz 2 und Teil 2 <b>ganz am Ende</b>. Das nennt man <b>Satzklammer</b>.</p>`,
    bridges: [
      'Das Verb ist der Chef im Satz: Es sitzt immer auf Platz 2.',
      'Die Satzklammer umarmt den Satz: Ich <b>habe</b> gestern den Bericht <b>geschrieben</b>.',
    ],
    src: [{ name: 'Studyflix: Feldermodell', url: 'https://studyflix.de/deutsch/feldermodell-7335' }],
    examples: ['Im Meeting <b>präsentiere</b> ich die Zahlen.', 'Den Vertrag <b>hat</b> der Chef schon <b>unterschrieben</b>.'],
    traps: 'Englisch denkt: "Tomorrow I have time". Deutsch braucht: Morgen habe ich Zeit, nicht "Morgen ich habe Zeit".',
  },
  {
    id: 'nebensatz', world: 'w3', title: 'Nebensatz: Verb ans Ende', short: 'weil, dass, ob, wenn, obwohl und indirekte Fragen.',
    what: `<p>Nach <b>weil, dass, ob, wenn, obwohl, als, sobald, nachdem</b> und Fragewörtern im Satz (wann, wo, warum...) steht das konjugierte Verb <b>ganz am Ende</b>.</p>
      <p>Steht der Nebensatz <b>vorne</b>, zählt er als Platz 1. Danach kommt sofort das Verb des Hauptsatzes.</p>
      <p>Indirekte Fragen klingen höflicher: <i>Wissen Sie, wann das Meeting <b>beginnt</b>?</i> statt <i>Wann beginnt das Meeting?</i></p>`,
    bridges: [
      'weil und dass schicken das Verb nach Hause, ans Ende.',
      'Verb, Komma, Verb: Weil es regnet, bleibe ich.',
      'ob = Ist es so oder nicht? Ich weiß nicht, ob er kommt.',
    ],
    examples: ['Ich komme später, weil ich noch einen Termin <b>habe</b>.', 'Wenn Sie Fragen haben, <b>melden</b> Sie sich.', 'Können Sie mir sagen, wo der Raum <b>ist</b>?'],
    src: [{ name: 'Studyflix: Nebensatz', url: 'https://studyflix.de/deutsch/nebensatz-7742' }],
    traps: 'Zwei Verbteile im Nebensatz: Das konjugierte Verb steht ganz hinten: weil er lange gearbeitet <b>hat</b>.',
  },
  {
    id: 'aduso', world: 'w3', title: 'ADUSO: Platz 0', short: 'aber, denn, und, sondern, oder ändern nichts.',
    what: `<p><b>aber, denn, und, sondern, oder</b> verbinden zwei Hauptsätze. Sie stehen auf <b>Platz 0</b>: Danach geht der Satz ganz normal weiter, Verb auf Platz 2.</p>
      <p>Wichtig ist der Unterschied zwischen <b>denn</b> und <b>weil</b>: Beide geben einen Grund, aber nach weil geht das Verb ans Ende.</p>`,
    bridges: ['ADUSO: aber, denn, und, sondern, oder. Sie sitzen auf der Bank (Platz 0) und mischen sich nicht ein.'],
    examples: ['Ich bin müde, <b>aber</b> ich arbeite weiter.', 'Ich bleibe, <b>denn</b> ich habe Zeit. Ich bleibe, <b>weil</b> ich Zeit habe.'],
    src: [{ name: 'elon.io: Konjunktionen', url: 'https://elon.io/grammar/german/conjunctions/coordinating' }],
    traps: 'also, deshalb, deswegen, trotzdem gehören nicht dazu. Sie sind Platz 1: Ich habe Hunger, also esse ich jetzt.',
  },
  {
    id: 'tekamolo', world: 'w3', title: 'TeKaMoLo', short: 'Die natürliche Reihenfolge in der Satzmitte.',
    what: `<p>Mehrere Angaben in der Satzmitte klingen in dieser Reihenfolge am natürlichsten: <b>temporal</b> (wann?), <b>kausal</b> (warum?), <b>modal</b> (wie?), <b>lokal</b> (wo/wohin?).</p>
      <p>Das ist eine Tendenz, keine harte Regel. Was du betonen willst, darfst du nach vorne stellen.</p>`,
    bridges: ['TeKaMoLo: Wann, warum, wie, wo. Einmal laut sagen, dann bleibt es: Te-Ka-Mo-Lo.'],
    src: [{ name: 'Studyflix: TeKaMoLo', url: 'https://studyflix.de/deutsch/tekamolo-8148' }, { name: 'Lingoda: TeKaMoLo', url: 'https://www.lingoda.com/blog/de/tekamolo/' }],
    examples: ['Ich fahre <b>morgen</b> <b>wegen des Termins</b> <b>mit dem Zug</b> <b>nach Mainz</b>.'],
  },
  {
    id: 'relativ', world: 'w3', title: 'Relativsätze', short: 'der, den, dem, dessen: welches Pronomen passt?',
    what: `<p>Ein Relativsatz erklärt ein Nomen genauer: <i>der Kunde, <b>den</b> ich getroffen habe</i>. Das Verb steht am Ende.</p>
      <p>Das Relativpronomen nimmt das <b>Geschlecht vom Nomen</b> davor und den <b>Fall aus dem Relativsatz</b>.</p>
      <table class="gtable">
        <tr><th></th><th>der</th><th>die</th><th>das</th><th>Plural</th></tr>
        <tr><td>Nom.</td><td>der</td><td>die</td><td>das</td><td>die</td></tr>
        <tr><td>Akk.</td><td>den</td><td>die</td><td>das</td><td>die</td></tr>
        <tr><td>Dat.</td><td>dem</td><td>der</td><td>dem</td><td><b>denen</b></td></tr>
        <tr><td>Gen.</td><td><b>dessen</b></td><td><b>deren</b></td><td><b>dessen</b></td><td><b>deren</b></td></tr>
      </table>`,
    bridges: ['Geschlecht von vorne, Fall von hinten.'],
    src: [{ name: 'Studyflix: Relativpronomen', url: 'https://studyflix.de/deutsch/relativpronomen-3497' }],
    examples: ['Der Kunde, <b>dem</b> ich das Angebot geschickt habe, antwortet nicht. (Wem?)', 'Der Chef, <b>dessen</b> Büro oben liegt, ist im Urlaub. (Wessen?)'],
  },
  {
    id: 'perfekt', world: 'w4', title: 'Perfekt: haben oder sein?', short: 'Bewegung und Veränderung mit sein, fast alles andere mit haben.',
    what: `<p>Das Perfekt ist die Vergangenheit beim Sprechen: <b>haben/sein</b> auf Platz 2, das <b>Partizip</b> ans Ende.</p>
      <table class="gtable">
        <tr><th>sein</th><th>haben</th></tr>
        <tr><td>Bewegung von A nach B: fahren, fliegen, gehen</td><td>Verben mit Objekt: Ich habe den Bericht geschrieben.</td></tr>
        <tr><td>Veränderung: aufwachen, wachsen, steigen, sinken</td><td>Verben mit sich: Ich habe mich gefreut.</td></tr>
        <tr><td>sein, bleiben, werden, passieren</td><td>Modalverben und fast alle anderen</td></tr>
      </table>
      <p>Partizip: meist <b>ge-...-t</b> (gemacht) oder <b>ge-...-en</b> (geschrieben). Kein ge- bei <b>-ieren</b> (diskutiert) und bei <b>be-, ver-, er-, ent-, zer-, unter-</b> (besprochen, verschoben).</p>`,
    bridges: [
      'Wer sich bewegt oder verändert, <b>ist</b> es gewesen. Wer etwas tut, <b>hat</b> es getan.',
      'Objekt-Test: Kann ich fragen "Wen oder was?", dann haben. Ich bin nach Mainz gefahren, aber: Ich habe <b>das Auto</b> gefahren.',
    ],
    examples: ['Ich <b>bin</b> gestern nach Berlin <b>geflogen</b>.', 'Wir <b>haben</b> das Angebot schon <b>verschickt</b>.', 'Der Umsatz <b>ist</b> deutlich <b>gestiegen</b>.'],
    traps: 'In Süddeutschland sagt man auch "ich bin gesessen, gestanden, gelegen". Im Hochdeutsch des Nordens heißt es "ich habe gesessen". Beides ist korrekt.',
    src: [{ name: 'Wikipedia: Perfekt', url: 'https://de.wikipedia.org/wiki/Perfekt' }],
  },
  {
    id: 'praeteritum', world: 'w4', title: 'Präteritum', short: 'Die Vergangenheit für Texte, Berichte und Vorträge.',
    what: `<p>Das Präteritum ist die Vergangenheit fürs <b>Schreiben</b>: Berichte, E-Mails, Geschichten. Es klingt gehoben und ist kürzer als das Perfekt.</p>
      <p>Beim <b>Sprechen</b> nimmt man es fast nur für <b>sein, haben</b> und die Modalverben: war, hatte, konnte, musste, wollte, sollte, durfte.</p>
      <table class="gtable">
        <tr><th>regelmäßig</th><th>unregelmäßig</th></tr>
        <tr><td>Stamm + te: machte, gründete</td><td>neuer Vokal: ging, kam, nahm, fand, schrieb, stieg</td></tr>
      </table>`,
    bridges: [
      'Mündlich Perfekt, schriftlich Präteritum. Nur war und hatte dürfen überall hin.',
      'Ohne Punkte Vergangenheit, mit Punkten nur gedacht: konnte und könnte, musste und müsste.',
    ],
    examples: ['Im März <b>stieg</b> der Umsatz um zehn Prozent.', 'Gestern <b>hatte</b> ich keine Zeit, ich <b>musste</b> den Bericht fertig machen.'],
    src: [{ name: 'Wikipedia: Präteritum', url: 'https://de.wikipedia.org/wiki/Pr%C3%A4teritum' }],
  },
  {
    id: 'konjunktiv2', world: 'w4', title: 'Konjunktiv II: würde, hätte, wäre', short: 'Wünsche, Annahmen und dein wichtigstes Höflichkeits-Werkzeug.',
    what: `<p>Der Konjunktiv II sagt: <b>nur gedacht, nicht echt</b>. Und er macht Bitten und Vorschläge <b>höflich</b>.</p>
      <table class="gtable">
        <tr><th>Verb</th><th>Konjunktiv II</th></tr>
        <tr><td>sein, haben</td><td>wäre, hätte</td></tr>
        <tr><td>können, müssen, dürfen, sollen</td><td>könnte, müsste, dürfte, sollte</td></tr>
        <tr><td>fast alle anderen</td><td>würde + Infinitiv: würde kommen</td></tr>
        <tr><td>Vergangenheit</td><td>hätte/wäre + Partizip: hätte gemacht, wäre gekommen</td></tr>
      </table>
      <p>Die CEO-Sätze: <i>Ich würde vorschlagen, ... / Könnten wir ...? / Es wäre gut, wenn ... / Das hätte den Vorteil, dass ...</i></p>`,
    bridges: [
      'Aus a, o, u wird ä, ö, ü: hatte wird hätte, konnte wird könnte, war wird wäre. Die Punkte zeigen: nur gedacht.',
      'würde ist der Joker: Wenn du die Form nicht weißt, nimm würde + Infinitiv.',
    ],
    examples: ['Wenn ich mehr Zeit <b>hätte</b>, <b>würde</b> ich ein Buch schreiben.', '<b>Könnten</b> Sie mir das bis Freitag schicken?', 'Es <b>wäre</b> besser gewesen, uns früher zu informieren.'],
    traps: 'würde und wurde: wurde (ohne Punkte) ist Vergangenheit. Ein fehlender Punkt macht aus dem höflichen Vorschlag einen Bericht.',
    src: [{ name: 'Wikipedia: Konjunktiv', url: 'https://de.wikipedia.org/wiki/Konjunktiv' }],
  },
  {
    id: 'zeiten-mehr', world: 'w4', title: 'Plusquamperfekt und Futur', short: 'Was noch früher war, und was kommen wird.',
    what: `<p><b>Plusquamperfekt</b> = hatte/war + Partizip. Es zeigt, was <b>vor</b> einer anderen Vergangenheit passiert ist. Typisch nach <b>nachdem</b>.</p>
      <p><b>Futur I</b> = werden + Infinitiv: für Versprechen (Ich werde mich melden) und Vermutungen (Er wird im Stau stehen).</p>
      <p><b>Futur II</b> = werden + Partizip + haben/sein: Bis Freitag werde ich es erledigt haben. Auch als Vermutung über Vergangenes: Er wird den Zug verpasst haben.</p>`,
    bridges: [
      'Nachdem braucht einen Schritt zurück: Hauptsatz im Präteritum, nachdem im Plusquamperfekt.',
      'werde = versprochen, würde = nur unter einer Bedingung.',
    ],
    examples: ['Nachdem ich die Mail gelesen <b>hatte</b>, rief ich an.', 'Ich <b>werde</b> das klären.', 'Bis Montag <b>werden</b> wir alles erledigt <b>haben</b>.'],
    traps: 'Für Pläne reicht im Deutschen oft das Präsens mit Zeitangabe: Morgen fahre ich nach Mainz. Futur I klingt verbindlicher.',
    src: [{ name: 'Wikipedia: Plusquamperfekt', url: 'https://de.wikipedia.org/wiki/Plusquamperfekt' }, { name: 'Wikipedia: Futur I', url: 'https://de.wikipedia.org/wiki/Futur_I' }, { name: 'Wikipedia: Futur II', url: 'https://de.wikipedia.org/wiki/Futur_II' }],
  },
  {
    id: 'indirekte-rede', world: 'w4', title: 'Indirekte Rede: er sei, er habe', short: 'Neutral wiedergeben, was jemand gesagt hat.',
    what: `<p>Wer berichtet, was ein anderer gesagt hat, nimmt den <b>Konjunktiv I</b>. Damit zeigst du: Das sagt er, nicht ich.</p>
      <table class="gtable">
        <tr><th>direkt</th><th>indirekt</th></tr>
        <tr><td>"Ich bin zufrieden."</td><td>Er sagte, er <b>sei</b> zufrieden.</td></tr>
        <tr><td>"Ich habe keine Zeit."</td><td>Sie sagte, sie <b>habe</b> keine Zeit.</td></tr>
        <tr><td>"Wir brauchen mehr Zeit."</td><td>Sie sagten, sie <b>bräuchten</b> mehr Zeit.</td></tr>
      </table>
      <p>Bildung: Stamm + e (er komme, er liege). Sieht die Form aus wie das normale Präsens (sie brauchen, sie haben), nimmt man den Konjunktiv II: bräuchten, hätten.</p>`,
    bridges: ['sei zeigt Abstand: Ich gebe nur wieder.'],
    examples: ['Der Kunde sagte, er <b>sei</b> mit dem Ergebnis zufrieden.', 'Laut Bericht <b>sei</b> der Umsatz gestiegen.'],
    traps: 'Im Alltag hört man oft "Er sagt, er ist zufrieden". Das ist nicht falsch. In Berichten, E-Mails und Präsentationen wirkt "sei" aber professioneller.',
    src: [{ name: 'Wikipedia: Indirekte Rede', url: 'https://de.wikipedia.org/wiki/Indirekte_Rede' }],
  },
  {
    id: 'verb-praep', world: 'w5', title: 'Verben mit Präposition', short: 'warten auf, denken an, worauf und darauf.',
    what: `<p>Viele Verben haben eine feste Präposition, und die bestimmt den Fall: warten <b>auf</b> + Akkusativ, teilnehmen <b>an</b> + Dativ.</p>
      <table class="gtable">
        <tr><th>Häufige Paare</th></tr>
        <tr><td>warten auf, sich freuen auf/über, achten auf, sich verlassen auf</td></tr>
        <tr><td>denken an, teilnehmen an, sich erinnern an</td></tr>
        <tr><td>sich kümmern um, sich bewerben um, bitten um</td></tr>
        <tr><td>sich interessieren für, sorgen für, sich entschuldigen für</td></tr>
        <tr><td>sprechen über, bestehen aus, abhängen von, gratulieren zu</td></tr>
      </table>
      <p>Bei <b>Sachen</b> wird die Präposition kurz: Worauf wartest du? Ich warte darauf. Bei <b>Personen</b> nicht: Auf wen wartest du? Auf ihn.</p>`,
    bridges: [
      'Lern nie das Verb allein. Lern das Paket: warten auf.',
      'freuen auf = es kommt noch (auf die Zukunft). freuen über = es ist schon da.',
      'Vor einem Vokal kommt ein r dazwischen: worauf, darüber. Sonst nicht: wofür, damit.',
    ],
    examples: ['Wir warten noch <b>auf</b> die Freigabe.', '<b>Worüber</b> haben Sie gesprochen? <b>Über</b> das Budget.', 'Es hängt <b>davon</b> ab, wie viel Zeit wir haben.'],
    src: [{ name: 'Wikipedia: Präpositionalobjekt', url: 'https://de.wikipedia.org/wiki/Pr%C3%A4positionalobjekt' }, { name: 'Wikipedia: Pronominaladverb', url: 'https://de.wikipedia.org/wiki/Pronominaladverb' }],
  },
  {
    id: 'funktionsverben', world: 'w5', title: 'Feste Paare statt "machen"', short: 'Eine Entscheidung trifft man, eine Präsentation hält man.',
    what: `<p>Im Deutschen gehören viele Nomen zu einem <b>festen Verb</b>. Das richtige Paar klingt sofort kompetent, "machen" klingt blass oder sogar falsch.</p>
      <table class="gtable">
        <tr><th>Nomen</th><th>Verb</th></tr>
        <tr><td>eine Entscheidung</td><td>treffen</td></tr>
        <tr><td>eine Frage, einen Antrag</td><td>stellen</td></tr>
        <tr><td>eine Präsentation, eine Rede</td><td>halten</td></tr>
        <tr><td>einen Termin</td><td>vereinbaren</td></tr>
        <tr><td>Fortschritte, Erfolge</td><td>erzielen</td></tr>
        <tr><td>eine Analyse, einen Test</td><td>durchführen</td></tr>
        <tr><td>Kontakt</td><td>aufnehmen</td></tr>
      </table>`,
    bridges: ['Lern Nomen und Verb zusammen wie ein Ehepaar: die Entscheidung treffen.'],
    examples: ['Wir müssen heute eine Entscheidung <b>treffen</b>.', 'Das Team hat große Fortschritte <b>erzielt</b>.'],
    traps: '"Eine Entscheidung machen" und "eine Frage machen" sind Übersetzungen aus dem Englischen und klingen falsch.',
    src: [{ name: 'Wikipedia: Funktionsverbgefüge', url: 'https://de.wikipedia.org/wiki/Funktionsverbgef%C3%BCge' }],
  },
  {
    id: 'wortwahl', world: 'w5', title: 'Das genaue Wort und der passende Ton', short: 'Statt sagen und gut, formell oder locker, Business-Wörter.',
    what: `<p><b>Präzise statt allgemein:</b> betonen, erwähnen, behaupten, einwenden statt "sagen". Überzeugend, gelungen, solide, hervorragend statt "gut".</p>
      <p><b>Der Ton (Register):</b> Die gleiche Aussage klingt beim Kunden anders als bei Freunden.</p>
      <table class="gtable">
        <tr><th>locker</th><th>neutral</th><th>formell</th></tr>
        <tr><td>kriegen</td><td>bekommen</td><td>erhalten</td></tr>
        <tr><td>loslegen</td><td>anfangen</td><td>beginnen</td></tr>
        <tr><td>checken</td><td>prüfen</td><td>überprüfen</td></tr>
        <tr><td>LG</td><td>Viele Grüße</td><td>Mit freundlichen Grüßen</td></tr>
      </table>
      <p><b>Business-Paare, die man verwechselt:</b> Umsatz (alles, was reinkommt) und Gewinn (was nach den Kosten bleibt). Senken (etwas niedriger machen) und sinken (selbst niedriger werden).</p>`,
    bridges: ['Wer "betonen" sagt, zeigt gleich mit, dass es wichtig ist.', 'Umsatz minus Kosten gleich Gewinn.'],
    examples: ['Die Kundin <b>wandte ein</b>, der Preis sei zu hoch.', 'Ich <b>melde mich zeitnah</b> bei Ihnen.', 'Wir müssen die Kosten <b>senken</b>. Die Kosten sind <b>gesunken</b>.'],
    src: [{ name: 'Wikipedia: Register (Linguistik)', url: 'https://de.wikipedia.org/wiki/Register_(Linguistik)' }],
  },
  {
    id: 'redewendungen', world: 'w5', title: 'Redewendungen', short: 'Bildhafte Sätze, die nur genau so stimmen.',
    what: `<p>Redewendungen sind feste Bilder. Man darf kein Wort tauschen: Es heißt <b>um den heißen Brei</b> herumreden, nicht um den heißen Topf.</p>
      <table class="gtable">
        <tr><th>Redewendung</th><th>Bedeutung</th></tr>
        <tr><td>unter vier Augen</td><td>nur zu zweit, vertraulich</td></tr>
        <tr><td>in einem Boot sitzen</td><td>das gleiche Problem haben</td></tr>
        <tr><td>den Nagel auf den Kopf treffen</td><td>genau das Richtige sagen</td></tr>
        <tr><td>da liegt der Hase im Pfeffer</td><td>das ist der Kern des Problems</td></tr>
        <tr><td>den Ball flach halten</td><td>ruhig bleiben, nicht übertreiben</td></tr>
      </table>`,
    bridges: ['Lieber eine Redewendung sicher als fünf halb. Eine pro Rede wirkt, fünf wirken bemüht.'],
    examples: ['Lassen Sie uns das <b>unter vier Augen</b> besprechen.', 'Damit haben Sie <b>den Nagel auf den Kopf getroffen</b>.'],
    src: [{ name: 'Wikipedia: Redewendung', url: 'https://de.wikipedia.org/wiki/Redewendung' }],
  },
  {
    id: 'wortfamilien', world: 'w5', title: 'Wortfamilien', short: 'Ein Stamm, drei Wörter: entscheiden, Entscheidung, entscheidend.',
    what: `<p>Aus einem Stamm entstehen Verb, Nomen und Adjektiv. Die Endung zeigt, was es ist:</p>
      <table class="gtable">
        <tr><th>Endung</th><th>Wortart</th><th>Beispiel</th></tr>
        <tr><td>-ung, -heit, -keit</td><td>Nomen, immer die</td><td>die Entscheidung, die Zuverlässigkeit</td></tr>
        <tr><td>-ieren</td><td>Verb</td><td>analysieren, reagieren</td></tr>
        <tr><td>-bar</td><td>Adjektiv: es geht</td><td>umsetzbar, machbar</td></tr>
        <tr><td>-lich, -ig, -reich</td><td>Adjektiv</td><td>verantwortlich, zuverlässig, erfolgreich</td></tr>
        <tr><td>-end</td><td>Adjektiv aus dem Verb</td><td>entscheidend, bedeutend</td></tr>
      </table>`,
    bridges: ['Drei Wörter zum Preis von einem: Kennst du entscheiden, hast du auch die Entscheidung und entscheidend.'],
    examples: ['Das war die <b>entscheidende</b> Frage.', 'Die Idee ist <b>umsetzbar</b>.'],
    src: [{ name: 'Wikipedia: Wortfamilie', url: 'https://de.wikipedia.org/wiki/Wortfamilie' }],
  },
  {
    id: 'pause', world: 'w6', title: 'Pause statt ähm', short: 'Stille wirkt souverän, Füllwörter wirken unsicher.',
    what: `<p>Füllwörter wie <b>ähm, also, halt, quasi, sozusagen, irgendwie</b> tragen keine Bedeutung. Sie füllen nur die Zeit, in der du nachdenkst.</p>
      <p>Eine kurze <b>Pause</b> erfüllt den gleichen Zweck und wirkt souverän. Vor der wichtigsten Aussage macht sie sogar neugierig.</p>
      <p>Der einfachste Weg zu weniger "ähm": <b>kurze Sätze</b>. Am Satzende darfst du atmen.</p>`,
    bridges: [
      'Ein Punkt beim Sprechen ist eine Pause.',
      'Ein Füllwort ersetzt man durch Stille, nicht durch ein anderes Füllwort.',
    ],
    examples: ['Unser Ziel ist klar. (Pause) Mehr Kunden in Mainz.', 'Gute Frage. (Pause) Ich sehe das so: ...'],
    traps: 'Eine Pause fühlt sich für dich viel länger an, als sie für das Publikum ist. Ein bis zwei Sekunden wirken nachdenklich, nicht verloren.',
    src: [{ name: 'Wikipedia: Füllwort', url: 'https://de.wikipedia.org/wiki/F%C3%BCllwort' }],
  },
  {
    id: 'prep-drei', world: 'w6', title: 'PREP und die Dreierregel', short: 'Zwei Baupläne für klare Antworten.',
    what: `<p><b>PREP</b> für jede spontane Antwort:</p>
      <table class="gtable">
        <tr><td><b>P</b>unkt</td><td>deine Meinung in einem Satz</td></tr>
        <tr><td><b>G</b>rund</td><td>warum?</td></tr>
        <tr><td><b>B</b>eispiel</td><td>ein konkreter Fall, gern mit Zahl</td></tr>
        <tr><td><b>P</b>unkt</td><td>die Meinung noch einmal, gern mit nächstem Schritt</td></tr>
      </table>
      <p><b>Dreierregel:</b> Drei Punkte bleiben hängen. Kündige sie an ("Dafür gibt es drei Gründe") und zähle mit: erstens, zweitens, drittens, oder zunächst, dann, schließlich.</p>`,
    bridges: [
      'Erst die Antwort, dann die Begründung. Nicht andersherum.',
      'Drei kurze Wörter haben Rhythmus: schnell, günstig, zuverlässig.',
    ],
    examples: ['Ich empfehle Variante B. Sie ist günstiger. Im Test war sie in zwei Tagen fertig. Darum: Variante B.', 'Dafür gibt es drei Gründe: erstens die Kosten, zweitens die Zeit, drittens die Qualität.'],
    traps: 'PREP und die Dreierregel sind bewährte Regeln aus der Rhetorik-Praxis, keine Studienergebnisse. Sie helfen vor allem dir selbst, den Faden zu halten.',
    src: [{ name: 'Wikipedia: Rule of three (writing)', url: 'https://en.wikipedia.org/wiki/Rule_of_three_(writing)' }, { name: 'Wikipedia: Rhetorik', url: 'https://de.wikipedia.org/wiki/Rhetorik' }],
  },
  {
    id: 'redemittel', world: 'w6', title: 'Meinung, Widerspruch, Zusammenfassung', short: 'Die Satzanfänge, mit denen du ein Gespräch führst.',
    what: `<table class="gtable">
        <tr><th>Meinung</th><td>Meiner Meinung nach ... / Aus meiner Sicht ... / Ich bin überzeugt, dass ... / Für mich steht fest: ...</td></tr>
        <tr><th>Widerspruch</th><td>Ich verstehe Ihren Punkt, sehe es aber anders. / Da muss ich widersprechen. / Ein guter Gedanke. Allerdings ...</td></tr>
        <tr><th>Zusammenfassung</th><td>Halten wir fest: ... / Kurz zusammengefasst: ... / Unterm Strich: ... / Als Nächstes ...</td></tr>
      </table>
      <p>Achte auf das Verb: <i>Meiner Meinung nach <b>ist</b> das ...</i> (Platz 2), aber <i>Ich bin überzeugt, dass das ... <b>ist</b></i> (Ende).</p>`,
    bridges: [
      'Widersprechen: erst würdigen, dann widersprechen. Kritisiere die Idee, nicht die Person.',
      'widersprechen mit i: wider heißt gegen. wieder mit ie heißt noch einmal.',
    ],
    examples: ['<b>Aus meiner Sicht</b> spricht vieles dafür.', '<b>Halten wir fest:</b> Lisa schickt das Angebot bis Freitag.'],
    traps: 'Es heißt "meiner Meinung nach" und "meiner Ansicht nach", aber "aus meiner Sicht". Ein Weichmacher (vielleicht) ist höflich, drei wirken unsicher.',
  },
  {
    id: 'buehne', world: 'w6', title: 'Geschichten und Präsentationen', short: 'Wie du anfängst, erzählst und aufhörst.',
    what: `<p><b>Geschichte:</b> Ausgangslage, Problem, Wendepunkt, Ergebnis. Am Ende: Was folgt daraus für dein Publikum? Mündlich im Perfekt, nur war, hatte und die Modalverben im Präteritum.</p>
      <p><b>Eröffnen:</b> mit einer Frage, einer Szene oder einem klaren Versprechen. Nicht mit einer Entschuldigung und nicht mit "Ich rede heute über ...".</p>
      <p><b>Schließen:</b> Kernaussage und nächster Schritt. Nicht mit "Das war es auch schon".</p>`,
    bridges: ['Starte mitten in der Szene: "Letzten Dienstag rief mich ein Kunde an ..."', 'Die ersten und letzten 30 Sekunden lernst du auswendig, dazwischen reichen Stichworte.'],
    examples: ['Wann haben Sie zuletzt eine Werbe-Mail zu Ende gelesen?', 'Mein Vorschlag: Wir starten am Montag mit dem Test.'],
    traps: '"Ich begrüße Sie herzlich willkommen" mischt zwei Sätze. Richtig: Ich heiße Sie herzlich willkommen, oder: Ich begrüße Sie herzlich.',
    src: [{ name: 'Wikipedia: Storytelling', url: 'https://de.wikipedia.org/wiki/Storytelling' }],
  },
  /* ---------- spelling and common slips: the hooks come from the Eselsbrücken trainer ---------- */
  {
    id: 'rs-paare', world: 'rs', title: 'das/dass, seit/seid, wieder/wider', short: 'Wörter, die gleich klingen, aber anders geschrieben werden.',
    what: `<p>Diese Paare klingen <b>gleich</b>. Das Ohr hilft also nicht, nur die Bedeutung. Für jedes Paar gibt es eine kurze Probe.</p>
      <table class="gtable">
        <tr><th>Paar</th><th>Probe</th></tr>
        <tr><td>das / dass</td><td>Passt dieses oder welches? Dann das.</td></tr>
        <tr><td>seit / seid</td><td>Geht es um Zeit? Dann seit.</td></tr>
        <tr><td>wider / wieder</td><td>Heißt es gegen? Dann wider.</td></tr>
        <tr><td>end- / ent-</td><td>Geht es um das Ende? Dann end-.</td></tr>
      </table>`,
    bridges: hooks('rsp'),
    examples: ['Ich denke, <b>dass</b> <b>das</b> Angebot passt.', '<b>Seit</b> Montag <b>seid</b> ihr im Team.', 'Da muss ich Ihnen <b>widersprechen</b>.'],
    traps: 'Die Probe "Seit bei Zeit" passt fast immer, aber nicht ganz: Auch der Duden sagt, sie hat ihre Tücken. Sicher ist: seid gehört nur zu "ihr" (und zum Befehl: Seid leise!).',
    src: [{ name: 'Duden: seid oder seit', url: 'https://www.duden.de/sprachwissen/sprachratgeber/seid-oder-seit' }, { name: 'Karrierebibel: Eselsbrücken', url: 'https://karrierebibel.de/eselsbruecken/' }, { name: 'Merksprüche-Sammlung', url: 'https://de-academic.com/dic.nsf/dewiki/945381' }],
  },
  {
    id: 'rs-woerter', world: 'rs', title: 'Wörter, die fast jeder falsch schreibt', short: 'gar nicht, nämlich, Standard, Rhythmus, Grüße.',
    what: `<p>Ein paar Wörter fallen in jeder E-Mail auf, wenn sie falsch sind. Hier lohnt es sich, sie einmal richtig auswendig zu lernen.</p>
      <p><b>ss oder ß?</b> Nach einem kurzen Vokal ss (Fluss, muss), nach einem langen Vokal oder Doppellaut ß (Straße, weiß).</p>`,
    bridges: hooks('rsw'),
    examples: ['Mit freundlichen <b>Grüßen</b>', 'Das ist bei uns <b>Standard</b>.', 'Das war mir <b>gar nicht</b> bewusst.'],
    traps: 'ß steht nur für den scharfen s-Laut. Summt das s (lesen, Reise), bleibt es ein einfaches s.',
    src: [{ name: 'Karrierebibel: Eselsbrücken', url: 'https://karrierebibel.de/eselsbruecken/' }, { name: 'Merksprüche-Sammlung', url: 'https://de-academic.com/dic.nsf/dewiki/945381' }],
  },
  {
    id: 'rs-gross', world: 'rs', title: 'Groß oder klein?', short: 'etwas Gutes, beim Lesen, abends, heute Abend.',
    what: `<p>Nomen schreibt man groß. Tückisch ist: Auch Verben und Adjektive können zum Nomen werden. Dann schreibt man sie ebenfalls groß.</p>
      <table class="gtable">
        <tr><th>klein</th><th>groß</th></tr>
        <tr><td>Ich lese gern.</td><td>beim <b>Lesen</b></td></tr>
        <tr><td>Das ist gut.</td><td>etwas <b>Gutes</b></td></tr>
        <tr><td>abends</td><td>am <b>Abend</b></td></tr>
      </table>`,
    bridges: hooks('rsg'),
    examples: ['Ich wünsche Ihnen alles <b>Gute</b>.', 'Beim <b>Schreiben</b> höre ich Musik.', 'Wir sehen uns heute <b>Abend</b>.'],
    traps: 'Ein einfaches Wort wie "anderes" bleibt nach etwas klein: etwas anderes. Groß ist auch erlaubt.',
    src: [{ name: 'Karrierebibel: Eselsbrücken', url: 'https://karrierebibel.de/eselsbruecken/' }],
  },
  {
    id: 'rs-komma', world: 'rs', title: 'Das Komma', short: 'Vor dass, bei um zu, vor aber.',
    what: `<p>Das Komma trennt Teile, die für sich stehen. Am wichtigsten ist die Grenze zwischen <b>Hauptsatz und Nebensatz</b>: Dort steht immer ein Komma.</p>
      <p>Such die Verben. Hat jeder Teil sein eigenes Verb und sein eigenes Subjekt, gehört meist ein Komma dazwischen.</p>`,
    bridges: hooks('rsk'),
    examples: ['Ich glaube, dass wir das schaffen.', 'Ich rufe an, um den Termin zu klären.', 'Das ist schnell, aber teuer.'],
    traps: 'Steht der Nebensatz in der Mitte, braucht er zwei Kommas: Der Kunde, der gestern anrief, hat unterschrieben.',
    src: [{ name: 'Karrierebibel: Eselsbrücken', url: 'https://karrierebibel.de/eselsbruecken/' }],
  },
  {
    id: 'sauber', world: 'rs', title: 'Fehler, die man hört', short: 'als/wie, scheinbar/anscheinend, dasselbe/das Gleiche.',
    what: `<p>Diese Fehler fallen beim Sprechen auf, gerade vor Kunden oder auf der Bühne. Viele Menschen machen sie, darum wirkt es stark, wenn du sie <b>nicht</b> machst.</p>
      <table class="gtable">
        <tr><th>Wort</th><th>Bedeutung</th></tr>
        <tr><td>anscheinend</td><td>wahrscheinlich ist es so</td></tr>
        <tr><td>scheinbar</td><td>es sieht so aus, stimmt aber nicht</td></tr>
        <tr><td>dasselbe</td><td>ein einziges Ding</td></tr>
        <tr><td>das Gleiche</td><td>zwei Dinge, die gleich aussehen</td></tr>
      </table>`,
    bridges: hooks('rss'),
    examples: ['Unser Angebot ist günstiger <b>als</b> das andere.', 'Sie brauchen nichts <b>zu</b> zahlen.', 'Das ist die <b>einzige</b> Lösung.'],
    traps: 'Im Alltag sagen viele "scheinbar" und meinen "anscheinend", oder "du brauchst nicht kommen". Verstanden wirst du trotzdem. In Texten und Vorträgen nimm die genaue Form.',
    src: [{ name: 'Duden: anscheinend oder scheinbar', url: 'https://www.duden.de/sprachwissen/sprachratgeber/anscheinend-oder-scheinbar' }, { name: 'Karrierebibel: Eselsbrücken', url: 'https://karrierebibel.de/eselsbruecken/' }],
  },
];

// Which topic explains which level (index = level in game.js WORLDS).
export const LEVEL_TOPIC = {
  w1: ['genus', 'genus', 'genus', 'genus', 'genus', 'genus', 'genus', 'plural', 'plural', 'genus'],
  w2: ['faelle', 'artikel-faelle', 'artikel-faelle', 'praepositionen', 'praepositionen', 'praepositionen', 'praepositionen', 'adjektive', 'adjektive', 'faelle'],
  w3: ['verb2', 'verb2', 'nebensatz', 'nebensatz', 'nebensatz', 'aduso', 'tekamolo', 'relativ', 'nebensatz', 'verb2'],
  w4: ['perfekt', 'perfekt', 'praeteritum', 'konjunktiv2', 'konjunktiv2', 'zeiten-mehr', 'zeiten-mehr', 'indirekte-rede'],
  w5: ['verb-praep', 'verb-praep', 'funktionsverben', 'wortwahl', 'wortwahl', 'wortwahl', 'redewendungen', 'wortfamilien'],
  w6: ['pause', 'prep-drei', 'prep-drei', 'redemittel', 'redemittel', 'redemittel', 'buehne', 'buehne'],
};
