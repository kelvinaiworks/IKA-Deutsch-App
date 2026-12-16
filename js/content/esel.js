// Eselsbrücken trainer: packs of memory hooks. Ids come from pack id + position,
// so append at the end and never reorder inside a pack.
// "? front of the card | memory hook | K" (K = well-known classic, otherwise written or worded for this app)
// "- task | right answer | wrong; wrong" First task asks for the hook itself, the next ones use it.
// Third column: ids of the explanation topics this pack belongs to.
const PACKS = [
['die', 'Artikel: die', 'genus', `
? Welcher Artikel bei -ung, -heit, -keit, -schaft? | Frau *Heit-Ung-Keit-Schaft*: eine Dame mit langem Nachnamen. Immer *die*.
- Welcher Artikel gehört zu *-keit*? | die | der; das
- Welcher Artikel gehört zu *-schaft*? | die | der; das
- ___ Rechnung ist noch offen. | die | der; das
? Welcher Artikel bei -ion, -tät, -ik? | *Ion-Tät-Ik*, die Tante aus dem Ausland: Fremdwörter mit diesen Endungen sind *die*. (Ausnahme: das Stadion)
- Welcher Artikel gehört zu *-tät*? | die | der; das
- Welcher Artikel gehört zu *-ion*? | die | der; das
- Wie hoch ist ___ Qualität? | die | der; das
? Welcher Artikel bei -ei und -ie? | Die Bäcker*ei* und die Batter*ie*: *ei* und *ie* am Ende klingen nach *die*.
- Welcher Artikel gehört zu *-ei*? | die | der; das
- ___ Strategie steht fest. | die | der; das
? Welcher Artikel bei -in für Frauen? | Die Chef*in* ist *drin*: Aus der Chef wird mit -in immer *die*.
- Aus "der Kunde" wird mit -in: | die Kundin | der Kundin; das Kundin
- Aus "der Professor" wird mit -in: | die Professorin | der Professorin; das Professorin
? Wann nimmt man -keit, wann -heit? | *Ig-lich-bar-sam* liebt *-keit*: Nach -ig, -lich, -bar, -sam kommt -keit. Sonst meist -heit.
- Nach *-ig, -lich, -bar, -sam* kommt: | -keit | -heit; -ung
- Aus "dankbar" wird: | die Dankbarkeit | die Dankbarheit; die Dankbarung
- Aus "gesund" wird: | die Gesundheit | die Gesundkeit; die Gesundschaft
? Welcher Artikel bei Wörtern auf -e? | Am Ende ein *-e*, meist *die*, wie die Dam*e*. Männer und Tiere tanzen aus der Reihe: der Kunde, der Hase.
- Wörter auf *-e* sind meistens: | die | der; das
- ___ Lampe ist kaputt. | die | der; das
- Welches Wort tanzt aus der Reihe und ist *der*? | Kollege | Adresse; Woche; Messe
`],
['das', 'Artikel: das', 'genus', `
? Welcher Artikel bei -chen und -lein? | *-chen* und *-lein* machen alles klein. Und alles Kleine ist *das*, wie das Baby. | K
- Was machen *-chen und -lein* mit einem Wort? | klein und das | groß und der; klein und die
- Welcher Artikel gehört zu *-chen*? | das | der; die
- die Katze, aber ___ Kätzchen | das | der; die
? Welcher Artikel bei -ment und -um? | Das Doku*ment* im Muse*um*: *-ment* und *-um* sind *das*. (Ausnahmen: der Moment, der Konsum)
- Welcher Artikel gehört zu *-ment*? | das | der; die
- ___ Zentrum ist heute voll. | das | der; die
? Welcher Artikel bei -tum? | *Das* Eigen*tum* gehört mir. Nur *der Reichtum* ist *der Irrtum*.
- Welcher Artikel gehört meist zu *-tum*? | das | der; die
- Welches Wort ist die Ausnahme und hat *der*? | Irrtum | Wachstum; Eigentum; Datum
- ___ Wachstum ist stark. | das | der; die
? Welcher Artikel, wenn aus einem Verb ein Nomen wird? | Aus Tun wird *das Tun*: arbeiten, *das* Arbeiten. Jedes Verb kann *das* werden.
- Ein Verb als Nomen bekommt immer: | das | der; die
- ___ Schreiben fällt mir leicht. | das | der; die
? Welcher Artikel bei Farben und Sprachen? | *Das* Blau, *das* Deutsch: Farben und Sprachen kann man nicht anfassen, sie sind *das*.
- Farben und Sprachen haben den Artikel: | das | der; die
- ___ Grün passt gut zum Logo. | das | der; die
? Welcher Artikel bei -nis? | *Das* Ergeb*nis* ist meist *das*. Die Erkennt*nis* und die Erlaub*nis* sagen *die*.
- Wörter auf *-nis* sind meistens: | das | der; die
- ___ Ergebnis ist gut. | das | der; die
- ___ Erlaubnis habe ich schon. | die | der; das
`],
['der', 'Artikel: der', 'genus', `
? Welcher Artikel bei -ling, -ismus, -or? | Herr *Ling-Ismus-Or* liebt den Früh*ling*, den Tour*ismus* und seinen Mot*or*. *Der*. (Nur das Labor und das Tor machen nicht mit.)
- Welcher Artikel gehört zu *-ling*? | der | die; das
- Welcher Artikel gehört zu *-ismus*? | der | die; das
- ___ Motor läuft wieder. | der | die; das
? Welcher Artikel bei Tagen, Monaten, Jahreszeiten? | Der Kalender ist ein *Mann*: *der* Montag, *der* Mai, *der* Sommer.
- Tage, Monate und Jahreszeiten haben den Artikel: | der | die; das
- Endlich ist ___ Sommer da. | der | die; das
? Welcher Artikel bei Himmelsrichtung und Wetter? | *Der* Wind weht, wo *der* Mann steht: der Norden, der Regen, der Sturm. (Aber: die Wolke, das Gewitter)
- Himmelsrichtungen haben den Artikel: | der | die; das
- ___ Regen hört nicht auf. | der | die; das
? Welcher Artikel bei -ant und -ist für Personen? | Der Praktik*ant* und der Spezial*ist* sind Kollegen: Personen auf *-ant* und *-ist* sind *der*. (Frauen: -antin, -istin)
- Personen auf *-ist* haben den Artikel: | der | die; das
- ___ Praktikant fängt morgen an. | der | die; das
? Welcher Artikel bei zusammengesetzten Wörtern? | *Der Letzte hat das Sagen*: Das letzte Wort bestimmt den Artikel. | K
- Bei zusammengesetzten Wörtern entscheidet: | das letzte Wort | das erste Wort; das längste Wort
- die Arbeit + der Vertrag = | der Arbeitsvertrag | die Arbeitsvertrag; das Arbeitsvertrag
- der Kunde + das Gespräch = | das Kundengespräch | der Kundengespräch; die Kundengespräch
? Welcher Artikel bei Autos und bei Motorrädern? | *Der* Fahrer sitzt im Auto (der BMW), *die* Maschine fährt auf zwei Rädern (die BMW).
- Automarken haben den Artikel: | der | die; das
- Mit vier Rädern: ___ Mercedes steht vor der Tür. | der | die; das
`],
['plural', 'Plural', 'plural', `
? Welcher Plural bei die-Wörtern auf -ung, -heit, -keit? | Die *Damen* kriegen ein *-en*: die Zeitung, die Zeitung*en*.
- Wörter auf *-ung, -heit, -keit* bekommen im Plural: | -en | -er; -s
- die Entscheidung, viele | Entscheidungen | Entscheidunge; Entscheidungs
? Welcher Plural bei -chen und -lein? | Klein bleibt klein: Bei *-chen* und *-lein* ändert sich *nichts*.
- Bei *-chen* passiert im Plural: | nichts | ein -s dazu; ein -en dazu
- ein Mädchen, zwei | Mädchen | Mädchens; Mädchenen
? Welcher Plural bei -a, -o, -i? | *A, o, i* am Schluss, dann ist *-s* ein Muss: die Auto*s*, die Kamera*s*, die Taxi*s*. Ausnahmen: die Themen, die Firmen.
- Endet das Wort auf *a, o oder i*, kommt meistens: | -s | -en; -er
- ein Büro, drei | Büros | Büroen; Büroer
- Welches Wort ist die Ausnahme? | Thema | Kamera; Auto; Taxi
? Welcher Plural bei -in? | Frauen halten zusammen, darum *zwei n*: die Kolleg*innen*.
- Aus *-in* wird im Plural: | -innen | -inen; -ins
- eine Kundin, viele | Kundinnen | Kundinen; Kundins
? Welcher Plural bei -nis? | Ein Ergebnis hat ein s, *mehrere* haben *mehr* s: die Ergebni*sse*.
- Aus *-nis* wird im Plural: | -nisse | -nise; -nisen
- ein Verständnis, ein Ergebnis, viele | Ergebnisse | Ergebnise; Ergebnissen
? Welcher Artikel im Plural? | Viele sind immer *die*: der Mann, *die* Männer. Das Kind, *die* Kinder.
- Der Artikel im Plural (Wer?) ist immer: | die | der; das
- ___ Kunden warten schon. | die | der; das
`],
['faelle', 'Die 4 Fälle', 'faelle artikel-faelle', `
? Mit welcher Frage findest du welchen Fall? | *Wer* handelt, *wen* trifft es, *wem* nützt es, *wessen* ist es. Nominativ, Akkusativ, Dativ, Genitiv.
- Nach dem Dativ fragst du mit: | wem? | wer?; wen?; wessen?
- Nach dem Akkusativ fragst du mit: | wen? | wer?; wem?; wessen?
- Das Auto *des Chefs* ist neu. Welcher Fall? | Genitiv | Nominativ; Dativ; Akkusativ
? den oder dem? Wie testest du das? | *ihN = deN, ihM = deM.* Setz ihn oder ihm ein, der letzte Buchstabe verrät es.
- Du kannst *ihm* einsetzen. Dann heißt es: | dem | den; der
- Ich rufe ___ Kunden an. (ihn) | den | dem; der
- Ich schicke ___ Kunden das Angebot. (ihm) | dem | den; der
? Welcher Artikel ändert sich im Akkusativ? | *Nur der Mann zieht sich um*: der wird *den*. Die, das und Plural bleiben.
- Im Akkusativ ändert sich nur: | der | die; das
- Ich sehe ___ Vertrag. | den | der; dem
- Ich sehe ___ Frau. | die | der; den
? Welcher Satz enthält der, dem, den, des? | *Der* Chef gibt *dem* Kunden *den* Vertrag *des* Unternehmens.
- Der Chef gibt ___ Kunden den Vertrag. | dem | den; des; der
- Der Chef gibt dem Kunden ___ Vertrag. | den | dem; des; der
- Er gibt ihm den Vertrag ___ Unternehmens. | des | dem; den; der
? Welcher Buchstabe verrät den Dativ bei der und das? | *M wie Mitgeben*: Wer etwas bekommt, bekommt das *m*. dem, einem, ihm, meinem.
- Der Buchstabe für den Dativ bei *der* und *das* ist: | m | n; r; s
- Ich helfe mein___ Vater. | em | en; er; es
? Was passiert im Dativ Plural? | Im Dativ Plural gibt es das *n* doppelt: mit de*n* Kinder*n*. Nur ein -s am Ende wehrt sich: mit den Teams.
- Im Dativ Plural steht am Artikel und am Nomen meist ein: | n | m; r; s
- Ich spreche mit den | Kindern | Kinder; Kinderm
- Wir arbeiten mit drei | Teams | Teamsen; Teamen
? Was passiert im Genitiv bei der und das? | *des* bringt sein *s* mit: de*s* Chef*s*, de*s* Projekt*s*.
- Nach *des* bekommt das Nomen meist am Ende ein: | s | m; n; r
- Das Ende des | Projekts | Projekt; Projekten
`],
['endungen', 'n-Wörter und Adjektive', 'n-deklination adjektive', `
? Wann bekommt "der Kunde" ein -n? | *Der Kunde ist König*, aber nur im Nominativ ohne *-n*. Sonst immer: den, dem, des Kunde*n*.
- Ohne -n steht "Kunde" nur im: | Nominativ | Akkusativ; Dativ; Genitiv
- Ich rufe den ___ an. | Kunden | Kunde; Kundes
? Welche Männer bekommen ein -n oder -en? | *E-ent-ant-ist*: Wer so heißt, nimmt überall ein *-n* mit. Kollege, Student, Praktikant, Spezialist.
- Welches Wort gehört *nicht* zu den n-Wörtern? | Lehrer | Student; Kollege; Praktikant
- Ich habe mit dem ___ gesprochen. | Präsidenten | Präsident; Präsidents
- Ich helfe dem | Studenten | Student; Students
? Welche Endung nach der, die, das? | *Fünfmal -e, sonst -en*: -e nur bei der, die, das (wer?) und die, das (wen?).
- Nach der/die/das steht *-e* in wie vielen Fällen? | in 5 Fällen | in 3 Fällen; in 8 Fällen
- Der neu___ Kunde kommt. | e | en; er
- Ich treffe den neu___ Kunden. | en | e; er
? Welche Endung nach ein und kein? | *Einer muss es zeigen*: Sagt "ein" nichts, zeigt es das Adjektiv. de*r* Plan, ein gute*r* Plan. da*s* Ziel, ein klare*s* Ziel.
- Bei "ein guter Plan" zeigt den Artikel *der*: | das Adjektiv | das Wort ein; das Nomen
- Das ist ein gut___ Angebot. (das) | es | e; er; en
- Er ist ein gut___ Chef. (der) | er | e; es; en
? Welche Endung im Dativ mit Artikel? | Im *Dativ* mit Artikel ist das Adjektiv faul: immer *-en*. mit dem neu*en* Chef, mit einer gut*en* Idee.
- Mit Artikel endet das Adjektiv im Dativ immer auf: | -en | -em; -er; -es
- Ich fahre mit dem alt___ Auto. | en | em; e; es
`],
['praep', 'Präpositionen', 'praepositionen', `
? Welche Wörter wollen immer Akkusativ? | *DOGFU*, der Hund: durch, ohne, gegen, für, um. Er bellt: Wen? Wen? Wen? | K
- Wofür steht das *F* in DOGFU? | für | fern; früh; fort
- DOGFU verlangt den Fall: | Akkusativ | Dativ; Genitiv
- Das ist ein Geschenk für ___ Chef. | den | dem; der
- Welches Wort gehört *nicht* zu DOGFU? | mit | durch; gegen; ohne
? Welche Wörter wollen immer Dativ? | Von *Ausbeimit* nach *Vonseitzu* fährst immer mit dem *Dativ* du. | K
- Aus, bei, mit, nach, ___, von, zu | seit | für; ohne; gegen
- *Mit* verlangt den Fall: | Dativ | Akkusativ; Genitiv
- Ich fahre mit ___ Zug. | dem | den; der
? Wo oder wohin: welcher Fall? | *Wo? Dativ, da bin ich froh. Wohin? Akkusativ, da will ich hin.*
- Frage *wohin?* bedeutet: | Akkusativ | Dativ; Genitiv
- Frage *wo?* bedeutet: | Dativ | Akkusativ; Genitiv
- Das Buch liegt auf ___ Tisch. | dem | den; der
- Ich lege das Buch auf ___ Tisch. | den | dem; der
? liegen oder legen, stehen oder stellen? | *legen* wie *bewegen*: wohin? *liegen* wie *Frieden*: wo? Genauso stellen und setzen (wohin), stehen und sitzen (wo).
- Bewegung zu einem Ziel zeigt das Verb: | legen | liegen; stehen; sitzen
- Kannst du die Vase auf den Tisch ___? | stellen | stehen; liegen
- Die Vase ___ auf dem Tisch. | steht | stellt; legt
? zum, beim, im, am: welcher Fall? | Steckt ein *m* drin, ist *dem* drin: zu*m* = zu de*m*. Also Dativ.
- In *zum, beim, vom, im, am* steckt: | dem | den; des
- Ich gehe zu + dem Arzt = | zum Arzt | zur Arzt; zun Arzt
- Das *s* in "ins Büro" kommt von: | das | des; dass
? Wegen, trotz, während, statt: welcher Fall? | *W-T-W-S*: *W*er *t*oll *w*irkt, *s*agt Genitiv. wegen, trotz, während, statt + des.
- Wegen, trotz, während, statt verlangen gehoben den: | Genitiv | Akkusativ; Nominativ
- Wegen ___ Wetters bleiben wir hier. | des | den; die
- Trotz ___ Regens kamen alle. | des | den; die
? zu Hause oder nach Hause? | *Nach* geht man, *zu* ist die Tür: nach Hause = wohin, zu Hause = da bin ich.
- Wohin? | nach Hause | zu Hause; bei Hause
- Ich bin heute den ganzen Tag | zu Hause | nach Hause; zum Hause
`],
['satz', 'Satzbau', 'verb2 aduso tekamolo', `
? Wo steht das Verb im normalen Satz? | *Das Verb ist der Chef* und sitzt immer auf *Platz 2*.
- Im Hauptsatz steht das Verb auf: | Platz 2 | Platz 1; Platz 3
- Morgen ___ Zeit. | habe ich | ich habe; ich hätte
- Im Meeting ___ die Zahlen. | zeige ich | ich zeige; die ich zeige
? Wo steht der zweite Teil vom Verb? | Das Verb ist ein *Sandwich*: Teil 1 auf Platz 2, Teil 2 ganz am Ende, der Rest ist der Belag.
- Teil 2 vom Verb steht: | ganz am Ende | direkt nach Teil 1; ganz am Anfang
- Welcher Satz ist richtig? | Ich habe gestern den Bericht geschrieben. | Ich habe geschrieben gestern den Bericht.; Ich gestern habe den Bericht geschrieben.
? Welche Wörter zählen nicht als Platz? | *ADUSO zählt nicht mit*: aber, denn, und, sondern, oder. Platz 0. | K
- Wofür steht das *S* in ADUSO? | sondern | seit; sobald; sonst
- ADUSO steht auf: | Platz 0 | Platz 1; Platz 2
- Ich bin müde, aber ___ weiter. | ich arbeite | arbeite ich; ich gearbeitet
? denn oder weil: was passiert mit dem Verb? | *weil* ist *weit*: Das Verb geht weit weg ans Ende. *denn* ist nah, alles bleibt.
- Nach *weil* steht das Verb: | am Ende | auf Platz 2; auf Platz 1
- Ich bleibe hier, weil ___. | ich Zeit habe | ich habe Zeit; habe ich Zeit
- Ich bleibe hier, denn ___. | ich habe Zeit | ich Zeit habe; habe Zeit ich
? Was kommt nach deshalb, trotzdem, dann? | Diese Wörter sitzen auf *Platz 1*, also drängelt das *Verb* sofort nach: deshalb *komme* ich.
- Nach *deshalb* kommt sofort: | das Verb | das Subjekt; ein Komma
- Es regnet, deshalb ___ zu Hause. | bleibe ich | ich bleibe; ich bleibend
? In welcher Reihenfolge stehen Wann, Warum, Wie, Wo? | *TeKaMoLo*: temporal, kausal, modal, lokal. Wann, warum, wie, wo. | K
- Wofür steht das *Te* in TeKaMoLo? | Wann? | Warum?; Wie?; Wo?
- Was kommt zuletzt? | der Ort | die Zeit; der Grund
- Ich fahre ___. | morgen mit dem Zug nach Mainz | nach Mainz mit dem Zug morgen; mit dem Zug nach Mainz morgen
`],
['neben', 'Nebensätze', 'nebensatz relativ', `
? Was machen weil, dass, ob, obwohl mit dem Verb? | *weil* und *dass* schicken das Verb nach Hause, *ans Ende*.
- *dass* schickt das Verb: | ans Ende | auf Platz 2; an den Anfang
- Ich glaube, dass ___. | er recht hat | er hat recht; hat er recht
? Was passiert, wenn der Nebensatz vorne steht? | *Verb, Komma, Verb*: Weil es *regnet, bleibe* ich.
- Steht der Nebensatz vorne, treffen sich am Komma: | zwei Verben | zwei Nomen; zwei Subjekte
- Wenn Sie Fragen haben, ___ mich an. | rufen Sie | Sie rufen; Sie mich rufen
? als oder wenn in der Vergangenheit? | *Das erste Mal, das einzige Mal, da sagt man als. Jedes Mal sagt man wenn.* | K
- Es war nur einmal. Du sagst: | als | wenn; wann
- Es war jedes Mal so. Du sagst: | wenn | als; wann
- ___ ich 10 Jahre alt war, zogen wir um. | als | wenn; wann
- Immer ___ Oma kam, gab es Kuchen. | wenn | als; wann
? ob oder wenn? | *ob* steckt im Zweifel: *Ob* ja, *ob* nein? Kannst du "oder nicht" anhängen, nimm ob.
- Du kannst "oder nicht" anhängen. Dann heißt es: | ob | wenn; dass
- Ich weiß nicht, ___ er kommt. | ob | wenn; dass
? Welches Pronomen im Relativsatz? | *Geschlecht von vorne, Fall von hinten.*
- Das Geschlecht kommt vom Wort: | davor | danach; am Satzende
- Der Kunde, ___ ich angerufen habe, ist nett. (ihn) | den | dem; der
- Der Kunde, ___ ich geholfen habe, ist nett. (ihm) | dem | den; der
? dessen oder deren? | *s zu s, r zu r*: sein = de*ss*en, ihr = de*r*en.
- Passt "ihr", nimmst du: | deren | dessen; denen
- Der Chef, ___ Büro oben liegt, ist im Urlaub. (sein Büro) | dessen | deren; denen
- Die Chefin, ___ Büro oben liegt, ist im Urlaub. (ihr Büro) | deren | dessen; denen
`],
['vergangen', 'Vergangenheit', 'perfekt praeteritum', `
? Perfekt: wann nimmt man sein? | Wer sich *bewegt* oder *verändert*, *ist*. Wer etwas *tut*, *hat*.
- Bewegung von A nach B: Perfekt mit | sein | haben; werden
- Ich ___ nach Berlin gefahren. | bin | habe; werde
- Ich ___ den Bericht geschrieben. | habe | bin; werde
? Ich bin gefahren oder ich habe gefahren? | *Hat es ein Was, nimm hat*: Ich habe *das Auto* gefahren. Ohne Was: Ich bin gefahren.
- Antwortet der Satz auf "Was?", nimmst du meist: | haben | sein; werden
- Ich ___ das Auto in die Garage gefahren. | habe | bin; war
? Welche ruhigen Verben nehmen trotzdem sein? | *Sein, bleiben, werden, passieren*: Die vier sind die Ausnahme von der Bewegung.
- Welches Verb nimmt *sein*, obwohl sich nichts bewegt? | bleiben | schlafen; warten; lesen
- Ich ___ zu Hause geblieben. | bin | habe; hatte
? Wann fällt das ge- weg? | *-ieren* will nicht *ge-*frieren: telefoniert, studiert. Auch be-, ver-, er-, ent-, zer- haben schon einen Hut auf.
- Verben auf *-ieren* bekommen im Perfekt: | kein ge- | ein ge-; zwei ge-
- Wir haben lange | diskutiert | gediskutiert; diskutieret
- Ich habe den Termin | verschoben | geverschoben; vergeschoben
? Wann Perfekt, wann Präteritum? | *Mund = Perfekt, Stift = Präteritum.* Nur war, hatte und konnte dürfen überall hin.
- Beim Sprechen nimmst du meistens: | Perfekt | Präteritum; Futur
- Welches Wort klingt auch beim Sprechen normal? | war | schrieb; gründete; nahm
? konnte oder könnte? | *Ohne Punkte Vergangenheit, mit Punkten Träumerei.*
- Mit Punkten (ö, ä, ü) ist es: | nur gedacht | vergangen; sicher
- Gestern ___ ich nicht kommen. | konnte | könnte; kannte
- ___ Sie mir bitte helfen? | könnten | konnten; kannten
`],
['konj', 'Wünsche, Zukunft, Zitate', 'konjunktiv2 zeiten-mehr indirekte-rede', `
? Wie wird ein Verb höflich? | *Zwei Punkte machen höflich*: hatte wird h*ä*tte, konnte wird k*ö*nnte, war wird w*ä*re.
- Höflich wird es mit: | zwei Punkten | einem Punkt; einem Ausrufezeichen
- Höflich: Ich ___ gern einen Kaffee. | hätte | hatte; habe
- Es ___ schön, wenn Sie kommen. | wäre | war; ist
? Was tun, wenn du die Form nicht kennst? | *würde ist der Joker*: würde + Grundform passt fast immer.
- Der Joker im Konjunktiv heißt: | würde | wurde; werde
- Ich ___ vorschlagen, dass wir morgen starten. | würde | wurde; wäre
? werde, würde oder wurde? | *e kommt, ü träumt, u ist um*: w*e*rde = Zukunft, w*ü*rde = Wunsch, w*u*rde = vorbei.
- Vorbei ist es mit: | wurde | würde; werde
- Ein Versprechen: Ich ___ mich morgen melden. | werde | würde; wurde
- Das Haus ___ 1990 gebaut. | wurde | würde; werde
? Welche Zeit nach nachdem? | *Nachdem geht einen Schritt zurück*: Nachdem ich gegessen *hatte*, ging ich.
- Nach *nachdem* geht die Zeit: | einen Schritt zurück | einen Schritt vor; gar nicht
- Nachdem ich die Mail gelesen ___, rief ich an. | hatte | habe; würde
? Wie gibst du neutral wieder, was jemand sagt? | *sei sagt: sei vorsichtig, das sagt er, nicht ich.* Er sagt, er sei krank.
- Mit *sei* zeigst du: | Das sagt ein anderer | Das ist sicher wahr; Das wünsche ich mir
- Neutral im Bericht: Der Kunde sagte, er ___ zufrieden. | sei | war; wird
`],
['paare', 'Feste Paare und Wortwahl', 'verb-praep funktionsverben wortwahl redewendungen wortfamilien', `
? sich freuen auf oder über? | *auf* ist noch *auf* dem Weg, *über* ist schon *über*reicht.
- Es kommt erst noch. Ich freue mich: | darauf | darüber; daran
- Ich freue mich ___ den Urlaub nächste Woche. | auf | über; an
- Danke! Ich freue mich ___ das Geschenk. | über | auf; für
? worauf oder auf wen? | *Wo bei Sachen, wen bei Menschen*: Worauf wartest du? Auf wen wartest du?
- Bei Sachen fragst du mit: | worauf? | auf wen?; auf wem?
- ___ wartest du? Auf meinen Bruder. | auf wen | worauf; auf was
? Wann kommt ein r dazwischen: worauf, wofür? | Zwei Vokale mögen sich nicht, das *r* trennt sie: wo-*r*-auf, da-*r*-an. Aber wofür, damit.
- Das *r* kommt vor: | einem Vokal | einem Konsonanten; jedem Wort
- Richtig geschrieben ist: | woran | woan; worfür
? Was macht man mit einer Entscheidung? | Eine Entscheidung ist ein *Ziel*: Man *trifft* sie.
- Eine Entscheidung kann man: | treffen | machen; halten
- Wir müssen heute eine Entscheidung | treffen | machen; tun
? Was macht man mit Frage, Rede und Termin? | Die Frage *stellt* man hin, die Rede *hält* man fest, den Termin *vereinbart* man zu zweit.
- Eine Rede | halten | machen; stellen
- Darf ich eine Frage ___? | stellen | machen; halten
? senken oder sinken? | Ich s*e*nke *e*twas, es s*i*nkt von all*ei*n. Das Schiff sinkt, der Chef senkt die Preise.
- Es passiert von allein: | sinken | senken; versenken
- Wir müssen die Kosten | senken | sinken; gesunken
- Die Preise sind | gesunken | gesenkt haben; gesinkt
? Umsatz oder Gewinn? | Umsatz ist der *ganze Kuchen*, Gewinn ist das Stück, das dir *bleibt*.
- Was nach den Kosten bleibt, ist der: | Gewinn | Umsatz; Verlust
- Wir haben 10.000 Euro eingenommen. Das ist der: | Umsatz | Gewinn; Rabatt
? Was bedeutet -bar am Ende? | *-bar* heißt *kann man machen*: machbar, lesbar, essbar.
- *Umsetzbar* heißt: | Man kann es umsetzen | Man muss es umsetzen; Es ist umgesetzt
- Man kann es lesen. Es ist: | lesbar | leslich; lesig
`],
['reden', 'Sicher auftreten', 'pause prep-drei redemittel buehne', `
? Was machst du statt ähm? | *Punkt = Pause.* Ein Füllwort ersetzt man durch Stille.
- Statt "ähm" machst du: | eine Pause | ein "also"; einen Witz
- Was hilft am besten gegen Füllwörter? | kurze Sätze | schneller reden; lauter reden
? Wie baust du eine spontane Antwort? | *PREP*: Punkt, Grund, Beispiel, Punkt. (englisch: Point, Reason, Example, Point) | K
- Womit fängst du bei PREP an? | mit deiner Meinung | mit einem Beispiel; mit einer Entschuldigung
- Was kommt nach dem Grund? | ein Beispiel | eine Frage; ein Witz
- "Ich bin für Variante B, weil sie günstiger ist." Was kommt jetzt? | Im Test waren wir in zwei Tagen fertig. | Aber ich weiß es nicht genau.; Wie ist das Wetter bei Ihnen?
? Wie viele Punkte bleiben hängen? | *Aller guten Dinge sind drei*: schnell, günstig, zuverlässig. | K
- Gut merken kann man sich: | drei Punkte | sieben Punkte; zehn Punkte
- Welcher Satz nutzt die Dreierregel? | Wir sind schnell, günstig und zuverlässig. | Wir sind gut.; Wir sind schnell und auch noch vieles andere.
? meiner Meinung nach oder aus meiner Sicht? | *Meinung und Ansicht* haben *nach* hinten dran, *Sicht* fängt mit *aus* an.
- ___ meiner Sicht ist das richtig. | aus | nach; von
- Meiner Meinung ___ ist das richtig. | nach | aus; von
? Wie widersprichst du höflich? | *Erst die Hand, dann das Aber*: erst würdigen, dann widersprechen.
- Was kommt beim Widersprechen zuerst? | würdigen | kritisieren; das Thema wechseln
- Höflich widersprochen ist: | Ich verstehe Ihren Punkt, sehe es aber anders. | Das ist falsch.; Sie haben keine Ahnung.
? Wie begrüßt du dein Publikum? | *Begrüßen oder willkommen heißen*, nie beides mischen. Ich *heiße* Sie willkommen.
- Ich ___ Sie herzlich willkommen. | heiße | begrüße; sage
- Ich ___ Sie herzlich. | begrüße | heiße; willkomme
`],
['rsp', 'Gleich gesprochen, anders geschrieben', 'rs-paare', `
? das oder dass? | Das s in *das* muss einsam bleiben, kannst du auch *dieses* oder *welches* schreiben. | K
- Passt *dieses* oder *welches*, schreibst du: | das | dass; daß
- Ich hoffe, ___ es klappt. | dass | das; dies
- Das Angebot, ___ wir geschickt haben, ist gut. | das | dass; daß
? seit oder seid? | *Seit bei Zeit.* Das d gehört zu ihr: Ihr sei*d* *d*abei. | K
- Es geht um Zeit. Du schreibst: | seit | seid; seyt
- Ich lerne ___ drei Jahren Deutsch. | seit | seid; sind
- Ihr ___ heute pünktlich. | seid | seit; sein
? wieder oder wider? | *wider* heißt gegen und ist *gegen das e*. wi*e*der heißt noch *e*inmal.
- *Wider* bedeutet: | gegen | noch einmal; weiter
- Da muss ich Ihnen | widersprechen | wiedersprechen; wiedasprechen
- Bis morgen, auf ___sehen! | Wieder | Wider; Wida
? viel oder fiel? | *f*iel kommt von *f*allen. *v*iel ist *v*oll.
- Von "fallen" kommt: | fiel | viel; vil
- Das hat mir ___ gebracht. | viel | fiel; fil
- Das Glas ___ vom Tisch. | fiel | viel; viehl
? man oder Mann? | *man* ist jeder, darum klein. Ein *Mann* ist ein Kerl mit zwei n.
- Du meinst "alle Leute". Du schreibst: | man | Mann; mann
- So kann ___ das nicht sagen. | man | Mann; mann
? Tod oder tot? | Der *Tod* ist das *Ende*, mit d. Passt kein "der" davor, schreibst du *tot*.
- Mit Artikel (der ...) schreibst du: | der Tod | der Tot; der Todt
- Der Baum ist schon lange | tot | tod; todt
- Der ___ kam plötzlich. | Tod | Tot; Todt
? end- oder ent-? | *end-* kommt vom *Ende*: en*d*lich, en*d*gültig. Alles andere mit t: en*t*scheiden.
- Geht es um das *Ende*, schreibst du: | end- | ent-; entd-
- Das ist unsere ___ Entscheidung. | endgültige | entgültige; endgüldige
- Wir müssen uns | entscheiden | endscheiden; entscheidden
? ihnen oder Ihnen? | *Großer Respekt, großer Buchstabe*: Sprichst du jemanden mit Sie an, schreibst du *Sie, Ihnen, Ihr* groß.
- Die höfliche Anrede schreibst du: | groß | klein; egal
- Sehr geehrte Frau Weber, ich sende ___ das Angebot. | Ihnen | ihnen; inen
`],
['rsw', 'Wörter, die fast jeder falsch schreibt', 'rs-woerter', `
? gar nicht: zusammen oder getrennt? | *Gar nicht* wird gar nicht zusammengeschrieben. | K
- Richtig ist: | gar nicht | garnicht; gar-nicht
- Das habe ich ___ gewusst. | gar nicht | garnicht; gahr nicht
? nämlich: mit h oder ohne? | Wer *nämlich* mit h schreibt, ist dämlich. (Es kommt von N*a*me, nicht von nehmen.) | K
- Richtig ist: | nämlich | nähmlich; nemlich
- *Nämlich* kommt von: | Name | nehmen; nah
? ein bisschen: groß oder klein? | *Ein bisschen* wird kein bisschen großgeschrieben. | K
- Richtig ist: | ein bisschen | ein Bisschen; ein bißchen
- Haben Sie ___ Zeit? | ein bisschen | ein Bisschen; einbisschen
? Wann ck, wann k? Wann tz, wann z? | Nach *l, m, n, r*, das merke ja, steht nie *tz* und nie *ck*. | K
- Nach l, m, n, r steht nie: | tz und ck | z und k; s und t
- Richtig ist: | die Bank | die Banck; die Bannk
- Richtig ist: | das Holz | das Holtz; das Hollz
? ss oder ß? | *Langer Laut, langer Buchstabe*: Straaaße mit ß. Kurz und knapp: Fluss mit ss.
- Nach einem langen Vokal kommt: | ß | ss; zz
- Mit freundlichen | Grüßen | Grüssen; Grüsen
- Das ___ ich nicht. | weiß | weiss; weis
- Richtig ist: | der Schluss | der Schluß; der Schlus
? Standard oder Standart? | Der Stan*d*ar*d* hat *d* und *d*. Eine Stand-*Art* ist nur die Art zu stehen.
- Am Ende von *Standar_* steht ein: | d | t; dt
- Das ist bei uns | Standard | Standart; Standardt
? Rhythmus: wo steht das h? | *Zwei h im Takt*: Eins tanzt nach dem R, eins nach dem t. R*h*yt*h*mus.
- Wie viele h hat das Wort *Rhythmus*? | zwei | eins; keins
- Richtig ist: | Rhythmus | Rythmus; Rhytmus
? Paket oder Packet? | Das *Paket* ist *k*napp gepackt: nur ein k. Das Päckchen hat Platz für *ck*.
- Das Wort *Paket* schreibt man mit: | k | ck; kk
- Das ___ kommt morgen an. | Paket | Packet; Pakett
? Maschine oder Maschiene? | Die Masch*i*ne fährt nicht auf der Sch*ie*ne: Fremdwörter wie Maschine, Termin, Vitamin brauchen kein e.
- Das lange i in Fremdwörtern wie *Termin* schreibt man: | nur mit i | mit ie; mit ih
- Richtig ist: | Maschine | Maschiene; Maschihne
? Interesse: Welcher Buchstabe ist doppelt? | *Interesse* hat ein *r* und doppeltes *s*: Inte*r*e*ss*e. Erst eins, dann zwei.
- Richtig ist: | Interesse | Interrese; Interese
- Wir haben großes ___ an Ihrem Angebot. | Interesse | Interresse; Intresse
`],
['rsg', 'Groß oder klein?', 'rs-gross', `
? Welche Endungen schreibt man immer groß? | *-ung, -heit, -keit, -schaft, -tum*: Wer so endet, trägt vorne einen Hut. Immer groß. | K
- Ein Wort auf *-ung* schreibst du vorne: | groß | klein; egal
- Vielen Dank für Ihre | Rechnung | rechnung; Rechung
? Was passiert nach etwas, nichts, viel, alles? | *Etwas, nichts, viel, wenig, alles* macht das nächste Wort groß: etwas *Gutes*, alles *Gute*.
- Nach *etwas* und *nichts* schreibst du das Adjektiv: | groß | klein; egal
- Ich wünsche Ihnen alles | Gute | gute; Gutte
- Es gibt nichts | Neues | neues; Neuss
? Was passiert mit dem Verb nach beim, zum, vom, am? | *beim, zum, vom* haben einen Artikel im Bauch (bei *dem*). Und nach dem Artikel kommt ein Nomen: beim *Lesen*.
- In *beim* steckt der Artikel: | dem | den; des
- Beim ___ höre ich Musik. | Arbeiten | arbeiten; gearbeitet
- Das ist zum | Lachen | lachen; gelacht
? morgens oder am Morgen: groß oder klein? | *s am Ende, klein am Anfang*: morgens, abends, montags. Mit Artikel groß: am Morgen.
- Mit *-s* am Ende (abends) schreibst du vorne: | klein | groß; egal
- Ich lerne immer | abends | Abends; am abend
- Wir treffen uns am | Abend | abend; Abends
? heute Morgen oder heute morgen? | *heute, gestern, morgen + Tageszeit*: Die Tageszeit ist die Dame, sie wird groß: heute *Abend*.
- Richtig ist: | heute Abend | heute abend; Heute abend
- Wir sehen uns morgen | Nachmittag | nachmittag; nachmittags um
? Kelvins Büro: mit oder ohne Apostroph? | *Deutsch braucht keinen Haken*: Kelvins Büro, Annas Idee. Nur wenn der Name schon auf s endet: Max' Idee, Jonas' Büro.
- Beim Genitiv-s nach Namen steht normalerweise: | kein Apostroph | ein Apostroph; ein Bindestrich
- Das ist ___ Vorschlag. | Annas | Anna´s; annas
- Das ist ___ Büro. | Jonas' | Jonas's; Jonass
? Deutsch oder deutsch? | Kannst du *was?* fragen, ist es groß: Ich lerne *Deutsch*. Fragst du *was für ein?*, ist es klein: ein *deutsches* Buch.
- Als Name der Sprache (Ich lerne ...) schreibst du: | Deutsch | deutsch; deutsches
- Das ist eine ___ Firma. | deutsche | Deutsche; Deutsch
`],
['rsk', 'Das Komma', 'rs-komma', `
? Wo steht das Komma bei weil, dass, wenn, ob? | *Vor dem Nebensatz steht ein Zaun*: Kein weil, dass, wenn, ob ohne Komma.
- Vor *dass* steht normalerweise: | ein Komma | kein Komma; ein Punkt
- Welcher Satz ist richtig? | Ich hoffe, dass es klappt. | Ich hoffe dass, es klappt.; Ich hoffe dass es klappt.
? Was verrät das Ende vom Nebensatz? | *Treffen sich zwei Verben, steht das Komma dazwischen*: Wenn es regnet, bleibe ich.
- Treffen sich zwei Sätze mit ihren Verben, steht dazwischen: | ein Komma | nichts; ein und
- Welcher Satz ist richtig? | Wenn Sie wollen, komme ich. | Wenn Sie wollen komme, ich.; Wenn, Sie wollen komme ich.
? Wann muss ein Komma vor einen Satz mit zu? | *Um, ohne, statt, anstatt, außer, als*: Steht eins davon mit zu, ist das Komma Pflicht.
- Bei *um ... zu* ist das Komma: | Pflicht | verboten; freiwillig
- Welcher Satz ist richtig? | Ich lerne, um besser zu sprechen. | Ich lerne um, besser zu sprechen.; Ich lerne um besser, zu sprechen.
? Komma in der Aufzählung? | *Komma oder und, nie beide*: Äpfel, Birnen und Bananen.
- Vor *und* in einer Liste steht: | kein Komma | ein Komma; ein Punkt
- Welcher Satz ist richtig? | Wir brauchen Zeit, Geld und Ideen. | Wir brauchen Zeit, Geld, und Ideen.; Wir brauchen Zeit Geld und Ideen.
? Komma vor aber und sondern? | *aber und sondern* sind Widerspruch, und vor dem Widerspruch holt man Luft: Komma.
- Vor *aber* zwischen zwei Teilen steht: | ein Komma | kein Komma; ein Punkt
- Welcher Satz ist richtig? | Das ist teuer, aber gut. | Das ist teuer aber, gut.; Das ist teuer aber gut.
? Komma zwischen zwei Adjektiven? | Passt ein *und* dazwischen, passt auch ein *Komma*: ein schneller, einfacher Weg. | K
- Zwischen zwei Adjektiven steht ein Komma, wenn dieses Wort passt: | und | aber; oder
- Welcher Satz ist richtig? | Das ist ein klarer, einfacher Plan. | Das ist ein klarer einfacher, Plan.; Das ist ein, klarer einfacher Plan.
? Komma vor als und wie? | *Ganzer Satz, Komma-Platz*: Kommt nach als oder wie ein Verb mit eigenem Satz, dann Komma. Sonst nicht.
- Er ist größer als ich. Vor *als* steht: | kein Komma | ein Komma; ein Punkt
- Welcher Satz ist richtig? | Es war besser, als ich dachte. | Es war besser als, ich dachte.; Es war besser als ich dachte.
`],
['rss', 'Fehler, die man hört', 'sauber', `
? als oder wie? | *Gleich wie, ungleich als*: so groß *wie*, größer *als*.
- Beide sind gleich. Du sagst: | so groß wie | so groß als; größer wie
- Unser Angebot ist günstiger ___ das andere. | als | wie; als wie
- Sie ist genauso schnell ___ er. | wie | als; als wie
? brauchen mit oder ohne zu? | Wer *brauchen* ohne *zu* gebraucht, braucht brauchen gar nicht zu gebrauchen. | K
- Zu *brauchen* gehört das kleine Wort: | zu | um; so
- Sie brauchen nicht | zu kommen | kommen; gekommen
? scheinbar oder anscheinend? | *scheinbar* ist nur *Schein*, also falsch. *anscheinend* hat allen *Anschein*, also wohl wahr.
- Es sieht nur so aus, stimmt aber nicht: | scheinbar | anscheinend; offenbar
- Das Licht brennt, ___ ist er zu Hause. | anscheinend | scheinbar; angeblich nicht
? dasselbe oder das Gleiche? | Ein Ei *gleicht* dem anderen, ist aber nicht *dasselbe*. | K
- Zwei Eier sind: | die gleichen | dieselben; das einzige
- Wir arbeiten zu zweit in einem Raum, also in | demselben Raum | dem gleichen Räume; dem gleichem Raum
- Zwei Freundinnen kaufen je ein Kleid, Modell A. Sie tragen: | das gleiche Kleid | dasselbe Kleid; einziges Kleid
? das Einzige oder das Einzigste? | *Einer als eins geht nicht*: einzig, optimal, perfekt kann man nicht steigern.
- *Einzig* kann man steigern: | nein, nie | ja, immer; nur schriftlich
- Das ist die ___ Lösung. | einzige | einzigste; einzigere
- Das ist die ___ Lösung für uns. | optimale | optimalste; optimalere
? anrufen: ich rufe dir an oder dich? | *Anrufen trifft, helfen schenkt*: Ich rufe *dich* an (wen?), ich helfe *dir* (wem?).
- *Anrufen* fragt nach: | wen? | wem?; wessen?
- Ich rufe ___ morgen an. | Sie | Ihnen; Ihr
- Kann ich ___ helfen? | Ihnen | Sie; Ihr
? mir oder mich nach mit, bei, von? | *mit, bei, von* und *mir* halten zusammen: mit mir, bei mir, von mir.
- Nach *mit* kommt: | mir | mich; ich
- Das Geschenk ist von | mir | mich; meiner
- Das Geschenk ist für | mich | mir; ich
`],
];

// Short answers are shown in written order, so sort them. Otherwise the right one would always come first.
const order = (a, b) => ({ der: 0, die: 1, das: 2 }[a] ?? 3) - ({ der: 0, die: 1, das: 2 }[b] ?? 3) || a.localeCompare(b, 'de');

export const ESEL = PACKS.map(([id, titel, themen, text]) => {
  const bruecken = [];
  for (const line of text.trim().split('\n')) {
    // The invisible word joiner keeps "-ung" on one line.
    const p = line.slice(1).split('|').map((x, i) => (line[0] === '-' && i ? x.trim() : x.trim().replace(/(^|[\s*(])-(?=\p{Ll})/gu, '$1-\u2060')));
    if (line[0] === '?') bruecken.push({ id: `esel-${id}-${bruecken.length + 1}`, frage: p[0], merk: p[1], klassiker: p[2] === 'K', tasks: [] });
    else {
      const b = bruecken.at(-1);
      b.tasks.push({ t: 'c', id: `${b.id}-${b.tasks.length + 1}`, s: p[0], a: p[1], o: [p[1], ...p[2].split(';').map(x => x.trim())].sort(order), e: b.merk.replace(/\*(.+?)\*/g, '<b>$1</b>') });
    }
  }
  return { id, titel, themen: themen.split(' '), bruecken };
});

export const eselItems = () => ESEL.flatMap(p => p.bruecken.flatMap(b => b.tasks));
