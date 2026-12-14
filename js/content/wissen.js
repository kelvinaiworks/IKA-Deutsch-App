// Erklärungen: how German works, in simple German, with Eselsbrücken.
// Each topic: id, world (w1-w3), title, short (one line for the list), what (explanation html),
// bridges (Eselsbrücken), examples (business/uni sentences), traps (optional), src (optional links).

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
];

// Which topic explains which level (index = level in game.js WORLDS).
export const LEVEL_TOPIC = {
  w1: ['genus', 'genus', 'genus', 'genus', 'genus', 'genus', 'genus', 'plural', 'plural', 'genus'],
  w2: ['faelle', 'artikel-faelle', 'artikel-faelle', 'praepositionen', 'praepositionen', 'praepositionen', 'praepositionen', 'adjektive', 'adjektive', 'faelle'],
  w3: ['verb2', 'verb2', 'nebensatz', 'nebensatz', 'nebensatz', 'aduso', 'tekamolo', 'relativ', 'nebensatz', 'verb2'],
};
