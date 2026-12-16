// Synonym trainer: packs of 10. Order of packs = order of learning; ids come from pack id + position,
// so append new packs at the end and never reorder words inside a pack.
// One word per line: simple word | synonym | example | nuance | sentence with ___ | right form | 3 wrong forms | (optional) synonyms of this pack that would also fit the simple word
const PACKS = [
['s1', 'Alltag: Verben', 'Alltag', `
machen | umsetzen | Wir setzen die Idee nächste Woche um. | Bei Plänen und Ideen: Aus dem Plan wird Wirklichkeit. | Der Plan ist gut, jetzt müssen wir ihn ___. | umsetzen | überreden, begrüßen, vermieten
sagen | erwähnen | Sie hat den Termin kurz erwähnt. | Nur kurz und nebenbei sagen. | Er hat im Gespräch kurz ___, dass er bald umzieht. | erwähnt | bezahlt, geöffnet, besucht
bekommen | erhalten | Ich habe Ihre Nachricht erhalten. | Formeller, vor allem in Mails und Briefen. | Vielen Dank, wir haben Ihre Unterlagen gestern ___. | erhalten | verhalten, gehalten, enthalten
anfangen | beginnen | Wir beginnen pünktlich um neun. | Klingt ruhiger und seriöser als anfangen. | Bitte setzen Sie sich, wir ___ in zwei Minuten. | beginnen | gehören, besitzen, vergessen
zeigen | präsentieren | Morgen präsentiere ich die Ergebnisse. | Vorbereitet und vor Publikum zeigen. | Am Montag darf ich unser Projekt vor dem Vorstand ___. | präsentieren | reparieren, reservieren, probieren
denken | vermuten | Ich vermute, dass er später kommt. | Du glaubst es, weißt es aber nicht sicher. | Ich weiß es nicht sicher, aber ich ___, dass der Zug Verspätung hat. | vermute | verspreche, befehle, verbiete
brauchen | benötigen | Wir benötigen noch etwas Zeit. | Formell, gut für Mails und Anträge. | Für den Antrag ___ Sie einen gültigen Ausweis. | benötigen | beenden, bereuen, begleiten
ändern | anpassen | Wir passen den Preis an. | So ändern, dass es besser zur Lage passt. | Das Budget ist kleiner geworden, also müssen wir den Plan ___. | anpassen | anziehen, anrufen, anlügen
kaufen | erwerben | Er hat ein Haus erworben. | Formell, für große Käufe. Auch für Wissen und Können. | Im Studium kann man viel Wissen ___. | erwerben | bewerben, verderben, umwerben
gucken | betrachten | Betrachten wir das Bild genauer. | Lange und aufmerksam ansehen. | Im Museum haben wir das Gemälde lange ___. | betrachtet | beantragt, beantwortet, beauftragt
`],
['s2', 'Business: Verben', 'Business', `
helfen | unterstützen | Wir unterstützen Sie beim Start. | Klingt nach Partner, nicht nach Bittsteller. | Unser Team ___ Sie gern bei der Einrichtung. | unterstützt | unterbricht, unterschätzt, unterschreibt
reden | sich austauschen | Wir sollten uns kurz austauschen. | Beide Seiten teilen Wissen und Meinungen. | Wir sollten uns morgen kurz über den Stand ___. | austauschen | ausruhen, ausziehen, ausweisen
fragen | sich erkundigen | Ich wollte mich nach dem Stand erkundigen. | Höflich nach Informationen fragen. Immer mit "nach". | Guten Tag, ich möchte mich nach dem Liefertermin ___. | erkundigen | entschuldigen, beschäftigen, verabschieden
verkaufen | vertreiben | Wir vertreiben unsere Produkte online. | Als Firma dauerhaft verkaufen. | Die Firma ___ ihre Kosmetik nur über den eigenen Onlineshop. | vertreibt | vermisst, verreist, verzeiht
planen | konzipieren | Wir konzipieren Ihre Kampagne. | Etwas von Grund auf entwerfen. | Unsere Agentur ___ die Kampagne von der ersten Idee an. | konzipiert | kassiert, konsumiert, kapituliert
prüfen | analysieren | Zuerst analysieren wir Ihre Zahlen. | Genau untersuchen, Stück für Stück. | Zuerst ___ wir Ihre Zahlen, dann geben wir eine Empfehlung. | analysieren | ignorieren, verlieren, erfinden
verbessern | optimieren | Wir optimieren die Anzeige laufend. | Etwas, das schon läuft, noch besser machen. | Die Seite lädt noch langsam, wir ___ sie gerade. | optimieren | verschlechtern, vernachlässigen, verlangsamen
entscheiden | beschließen | Das Team hat beschlossen, den Preis zu senken. | Eine feste Entscheidung, oft von einer Gruppe. | Der Vorstand hat gestern ___, eine neue Filiale zu eröffnen. | beschlossen | verschlossen, geschlossen, erschlossen
bezahlen | begleichen | Bitte begleichen Sie die Rechnung bis Freitag. | Formell, nur für Rechnungen und Schulden. | Bitte ___ Sie die Rechnung innerhalb von 14 Tagen. | begleichen | begleiten, beleidigen, bedauern
versprechen | zusichern | Wir sichern Ihnen die Lieferung bis Montag zu. | Verbindlich versprechen. Nur sagen, wenn es sicher ist. | Wir können Ihnen die Lieferung bis Montag fest ___. | zusichern | zumuten, zuhören, zustoßen
`],
['s3', 'Alltag: Eigenschaften', 'Alltag', `
gut | hervorragend | Das Essen war hervorragend. | Viel besser als gut. Sparsam benutzen, dann wirkt es. | Volle Punktzahl, das ist eine ___ Leistung! | hervorragende | mangelhafte, durchschnittliche, fragwürdige | beachtlich, reizvoll
schlecht | mangelhaft | Die Qualität ist mangelhaft. | Sachliche Kritik: Es hat Fehler. | Nach zwei Tagen war das Gerät kaputt. Die Qualität ist wirklich ___. | mangelhaft | tadellos, vorbildlich, beeindruckend
wichtig | entscheidend | Der erste Eindruck ist entscheidend. | Stärker als wichtig: Davon hängt alles ab. | Das letzte Tor war ___ für den Sieg. | entscheidend | nebensächlich, überflüssig, belanglos
schnell | zügig | Wir sind zügig fertig geworden. | Schnell, aber ohne Hektik. | Die Arbeit ging ___ voran, wir waren schon mittags fertig. | zügig | schleppend, zögerlich, mühsam
groß | beachtlich | Das ist ein beachtlicher Erfolg. | So groß, dass man Respekt hat. | Er hat in einem Jahr 20 Kilo abgenommen, ein ___ Erfolg. | beachtlicher | winziger, bescheidener, misslungener | hervorragend
schön | reizvoll | Das ist eine reizvolle Landschaft. | Schön und interessant, es zieht dich an. | Die Berge und Seen machen die Gegend besonders ___. | reizvoll | eintönig, trostlos, gewöhnlich | hervorragend
schwer | anspruchsvoll | Die Aufgabe ist anspruchsvoll. | Verlangt viel Können. Klingt positiver als schwer. | Die Prüfung war ___, viele mussten lange nachdenken. | anspruchsvoll | anspruchslos, mühelos, kinderleicht
einfach | unkompliziert | Die Anmeldung ist unkompliziert. | Geht ohne Mühe und ohne Umwege. | Die Anmeldung war ___, nach einer Minute war alles erledigt. | unkompliziert | umständlich, verwirrend, aufwendig
komisch | merkwürdig | Das Geräusch klingt merkwürdig. | Seltsam, etwas stimmt nicht. Nicht für "lustig". | Sonst antwortet sie sofort, heute gar nicht. Das ist ___. | merkwürdig | selbstverständlich, alltäglich, üblich
müde | erschöpft | Nach dem Umzug war ich erschöpft. | Stärker als müde: Die Kraft ist weg. | Nach 40 Kilometern zu Fuß waren alle völlig ___. | erschöpft | ausgeruht, erholt, gelangweilt
`],
['s4', 'Uni: Verben', 'Uni', `
zeigen | verdeutlichen | Das Beispiel verdeutlicht das Problem. | So zeigen, dass man es wirklich versteht. | Ein Beispiel soll den Zusammenhang ___. | verdeutlichen | verheimlichen, verhindern, verschieben | erläutern, belegen
sagen | argumentieren | Der Autor argumentiert mit Zahlen. | Etwas sagen und mit Gründen stützen. | Die Autorin ___ mit aktuellen Studien für ihre These. | argumentiert | gratuliert, telefoniert, kapituliert | behaupten, erläutern, schildern
erklären | erläutern | Ich erläutere kurz die Methode. | Genau erklären, oft mit Beispielen. | Im zweiten Kapitel ___ ich die Methode Schritt für Schritt. | erläutere | erlaube, erbe, erschrecke | verdeutlichen, schildern
beweisen | belegen | Die Zahlen belegen den Trend. | Mit Quellen oder Zahlen zeigen, dass es stimmt. | Diese These wird durch mehrere Studien ___. | belegt | verlegt, zerlegt, überlegt | verdeutlichen
untersuchen | erforschen | Sie erforscht das Verhalten von Käufern. | Wissenschaftlich und über längere Zeit. | Wissenschaftler ___ seit Jahren die Ursachen der Krankheit. | erforschen | erlauben, erben, erschrecken | gegenüberstellen
benutzen | verwenden | Ich verwende zwei Quellen. | Neutral und sachlich, passt in jeden Text. | Für die Umfrage ___ wir einen kurzen Fragebogen. | verwenden | verwandeln, verwechseln, verzeihen
beschreiben | schildern | Er schildert seine Erfahrungen. | Lebendig erzählen, wie etwas war. | Der Zeuge ___ genau, was er gesehen hatte. | schilderte | verlieh, verreiste, kletterte | erläutern, verdeutlichen
meinen | behaupten | Er behauptet, es sei ganz einfach. | Vorsicht: Klingt so, als fehle der Beweis. | Er ___, der Beste zu sein, hat aber keine Beweise dafür. | behauptet | beantragt, vermeidet, bedauert | argumentieren
verstehen | nachvollziehen | Ich kann Ihre Entscheidung nachvollziehen. | Die Gründe oder Schritte verstehen. | Alles ist gut erklärt, so kann ich jeden Schritt ___. | nachvollziehen | nachgeben, nachlassen, nachtrauern
vergleichen | gegenüberstellen | Ich stelle beide Modelle gegenüber. | Direkt nebeneinander zeigen und vergleichen. | In der Tabelle werden beide Modelle direkt ___. | gegenübergestellt | angestellt, eingestellt, abgestellt
`],
['s5', 'Bühne: Verben', 'Bühne', `
Mut machen | ermutigen | Ihre Worte haben mich ermutigt. | Jemandem Kraft für den nächsten Schritt geben. | Ihre Worte haben mich ___, es noch einmal zu versuchen. | ermutigt | ermüdet, ermittelt, erkältet
gefallen | begeistern | Die Band begeistert das Publikum. | Viel stärker als gefallen: Die Leute sind Feuer und Flamme. | Der Redner ___ das Publikum, alle standen auf und klatschten. | begeisterte | langweilte, verärgerte, enttäuschte | bewegen
sich verlassen auf | vertrauen | Du kannst mir vertrauen. | Fest an jemanden glauben. Mit Dativ: Ich vertraue dir. | Du kannst mir ___, ich halte mein Wort. | vertrauen | misstrauen, widersprechen, ausweichen
hoffen | zuversichtlich sein | Ich bin zuversichtlich, dass es klappt. | Du hoffst nicht nur, du rechnest mit einem guten Ende. | Wir haben viel geübt. Ich bin ___, dass wir es schaffen. | zuversichtlich | verzweifelt, beleidigt, misstrauisch | vertrauen
berühren | bewegen | Ihre Geschichte hat mich bewegt. | Hier geht es um Gefühle, nicht um Sport. | Das Lied hat mich so ___, dass mir die Tränen kamen. | bewegt | gelangweilt, bestellt, beschädigt | begeistern
loben | würdigen | Wir würdigen heute das Ehrenamt. | Öffentlich und mit Respekt loben. | Heute wollen wir die Arbeit der Helfer besonders ___. | würdigen | kritisieren, verschweigen, vernachlässigen
verbinden | zusammenschweißen | Die Reise hat uns zusammengeschweißt. | Bildhaft: Aus Einzelnen wird ein festes Team. | Die schwere Zeit hat das Team richtig ___. | zusammengeschweißt | zusammengerechnet, zusammengefaltet, ausgeschaltet
begrüßen | willkommen heißen | Ich heiße Sie herzlich willkommen. | Der klassische Satz am Anfang einer Veranstaltung. | Ich darf Sie heute Abend herzlich willkommen ___. | heißen | nennen, rufen, sprechen
erzählen | berichten | Sie berichtet von ihrer Reise. | Sachlich erzählen, was passiert ist. | Eine junge Frau ___ heute von ihrer Reise nach Ghana. | berichtet | verzichtet, verpflichtet, vernichtet
weitermachen | durchhalten | Halte durch, es lohnt sich. | Weitermachen, obwohl es schwer ist. | Es wird schwer, aber wir müssen bis zum Ende ___. | durchhalten | durchfallen, durchlesen, durchstreichen
`],
['s6', 'Business: Nomen', 'Business', `
Problem | Herausforderung | Die größte Herausforderung ist die Zeit. | Klingt lösbar. Bei echten Fehlern aber ehrlich "Problem" sagen. | Neue Kunden zu finden ist für viele Betriebe die größte ___. | Herausforderung | Belohnung, Erholung, Erleichterung | Irrtum
Chef | Vorgesetzter | Das bespreche ich mit meinem Vorgesetzten. | Formell. Wird gebeugt: der Vorgesetzte, mein Vorgesetzter. | Wegen Urlaub fragen Sie bitte Ihren direkten ___. | Vorgesetzten | Nachbarn, Kunden, Verwandten
Firma | Unternehmen | Unser Unternehmen wächst. | Formeller, passt für jede Größe. | Das ___ beschäftigt über 300 Mitarbeiter. | Unternehmen | Gerät, Gebäude, Ergebnis
Geld | Budget | Unser Budget liegt bei 2.000 Euro. | Das Geld, das für ein Ziel eingeplant ist. | Für Werbung steht uns ein ___ von 2.000 Euro zur Verfügung. | Budget | Rabatt, Verlust, Umtausch | Mehrwert
Treffen | Besprechung | Die Besprechung dauert eine Stunde. | Ein Treffen mit festem Thema. | Die ___ mit dem Team beginnt um zehn Uhr im Konferenzraum. | Besprechung | Bestellung, Beschwerde, Bewerbung
Idee | Ansatz | Ihr Ansatz gefällt mir. | Die Idee, wie man etwas lösen will. | Unser ___: Wir starten klein und testen zuerst. | Ansatz | Absatz, Umsatz, Ersatzteil | Vorhaben
Fehler | Irrtum | Das war ein Irrtum meinerseits. | Du hast etwas Falsches geglaubt. | Ich dachte, heute ist Dienstag. Das war ein ___. | Irrtum | Erfolg, Kompromiss, Vorteil | Herausforderung
Vorteil | Mehrwert | Unser Service bietet echten Mehrwert. | Das, was der Kunde zusätzlich davon hat. | Der kostenlose Service ist für Kunden ein echter ___. | Mehrwert | Nachteil, Verlust, Aufwand
Plan | Vorhaben | Ihr Vorhaben klingt spannend. | Etwas Größeres, das man fest machen will. | Für so ein großes ___ brauchen wir mindestens ein Jahr. | Vorhaben | Vorurteil, Vorzimmer, Vorwort | Ansatz
Ergebnis | Resultat | Das Resultat überzeugt. | Das, was am Ende herauskommt. | Nach drei Monaten Arbeit können wir das ___ endlich vorstellen. | Resultat | Missverständnis, Bedürfnis, Gerücht
`],
['s7', 'Alltag: Gefühle', 'Alltag', `
froh | erleichtert | Ich bin erleichtert, dass alles gut ging. | Froh, weil eine Sorge weg ist. | Die Ärztin sagt, alles ist in Ordnung. Ich bin so ___! | erleichtert | enttäuscht, beleidigt, neidisch
traurig | betrübt | Er wirkte betrübt. | Still und leise traurig, gehoben. | Nach dem Abschied schaute sie ___ aus dem Fenster. | betrübt | stolz, amüsiert, begeistert
wütend | verärgert | Der Kunde ist verärgert. | Sachlicher und höflicher als wütend. | Der Kunde wartet seit drei Wochen auf sein Paket und ist ___. | verärgert | zufrieden, entspannt, erfreut
Angst | Bedenken | Ich habe Bedenken wegen der Kosten. | Höflich für Zweifel und Sorgen. Immer Plural: die Bedenken. | Ich habe noch ___, weil mir die Kosten zu hoch sind. | Bedenken | Vorfreude, Begeisterung, Langeweile
nervös | angespannt | Vor dem Auftritt war er angespannt. | Innerlich unter Druck. | Vor der Prüfung konnte sie kaum stillsitzen, so ___ war sie. | angespannt | ausgeruht, gleichgültig, gelangweilt
ruhig | gelassen | Sie bleibt in jeder Lage gelassen. | Ruhig, auch wenn es stressig wird. | Alle wurden hektisch, nur er blieb ___. | gelassen | panisch, aufgeregt, gestresst
nett | zuvorkommend | Das Personal war zuvorkommend. | Hilft, bevor man fragen muss. | Der Kellner war sehr ___ und brachte sofort einen Kinderstuhl. | zuvorkommend | unhöflich, abweisend, nachlässig | gelassen
neugierig | wissbegierig | Die Studierenden sind wissbegierig. | Will wirklich lernen, nicht nur Klatsch hören. | Die Kinder sind ___ und stellen ständig Fragen. | wissbegierig | desinteressiert, schweigsam, teilnahmslos
überrascht | verblüfft | Das Ergebnis hat mich verblüfft. | Sehr überrascht, fast sprachlos. | Damit hatte niemand gerechnet, alle waren ___. | verblüfft | vorbereitet, gelangweilt, unbeeindruckt
mögen | schätzen | Ich schätze deine Ehrlichkeit. | Mit Respekt mögen. Gut für Kollegen und Kunden. | Ich ___ an ihm besonders, dass er immer ehrlich ist. | schätze | bemängele, verurteile, verheimliche
`],
['s8', 'Uni: Verbindungswörter', 'Uni', `
aber | jedoch | Die Idee ist gut, jedoch teuer. | Schriftlicher als aber. | Die Methode ist schnell, ___ nicht immer genau. | jedoch | deshalb, nämlich, folglich | dennoch
deshalb | daher | Es regnete, daher blieben wir zu Hause. | Zeigt die Folge. Danach kommt direkt das Verb. | Es regnete stark, ___ fiel das Spiel aus. | daher | trotzdem, obwohl, sondern | schließlich
auch | ebenfalls | Ich bin ebenfalls dafür. | Formeller als auch. | Anna kommt mit, und ihr Bruder kommt ___ mit. | ebenfalls | keinesfalls, andernfalls, nirgends | darüber hinaus
außerdem | darüber hinaus | Darüber hinaus sparen Sie Zeit. | Für das nächste, oft stärkere Argument. | Der Kurs ist günstig, und ___ bekommt man ein Zertifikat. | darüber hinaus | andernfalls, keineswegs, stattdessen | ebenfalls, insbesondere
zum Beispiel | beispielsweise | Wir nutzen beispielsweise Instagram. | Ein Wort statt zwei, gut im Satz. | Viele Sprachen, ___ Spanisch und Italienisch, stammen vom Lateinischen ab. | beispielsweise | glücklicherweise, normalerweise, versehentlich | insbesondere
am Ende | schließlich | Schließlich fanden wir eine Lösung. | Nach längerer Zeit, als letzter Schritt. | Wir suchten stundenlang und fanden den Schlüssel ___ im Auto. | schließlich | niemals, ständig, gleichzeitig
ungefähr | schätzungsweise | Es waren schätzungsweise 200 Gäste. | Du hast es geschätzt, nicht gezählt. | Genau weiß ich es nicht, aber es waren ___ 200 Gäste da. | schätzungsweise | ausgerechnet, haargenau, keinesfalls
besonders | insbesondere | Das gilt insbesondere für Anfänger. | Hebt einen Teil aus der Gruppe heraus. | Obst ist gesund, ___ Beeren enthalten viele Vitamine. | insbesondere | ausgenommen, keinesfalls, ungern
oft | häufig | Dieser Fehler kommt häufig vor. | Sachlicher als oft, gut für Texte. | Dieser Fehler kommt ___ vor, fast jeder macht ihn. | häufig | selten, niemals, kaum
trotzdem | dennoch | Es war spät, dennoch blieben alle. | Gehobener als trotzdem. Danach direkt das Verb. | Er war krank, ___ kam er zur Prüfung. | dennoch | deswegen, sobald, sondern | jedoch
`],
['s9', 'Business: Eigenschaften', 'Business', `
neu | innovativ | Das ist eine innovative Lösung. | Neu und besser als das Alte. | So eine Lösung gab es noch nie, sie ist wirklich ___. | innovativ | veraltet, gewöhnlich, altmodisch
billig | preiswert | Das Angebot ist preiswert. | Gut für wenig Geld. Billig klingt nach schlechter Qualität. | Gute Qualität für wenig Geld: Das Angebot ist sehr ___. | preiswert | überteuert, kostspielig, wertlos
teuer | kostspielig | Der Umbau war kostspielig. | Verschlingt viel Geld. | Der Umbau hat viel mehr gekostet als geplant, er war ___. | kostspielig | sparsam, kostenlos, preisgünstig
sicher | zuverlässig | Er ist ein zuverlässiger Partner. | Man kann sich immer darauf verlassen. | Sie liefert immer pünktlich und ist absolut ___. | zuverlässig | chaotisch, nachlässig, vergesslich | eindeutig
genau | präzise | Bitte geben Sie eine präzise Antwort. | Ganz genau, ohne unnötige Worte. | Die Maschine arbeitet ___, auf den Millimeter genau. | präzise | schlampig, ungenau, willkürlich | eindeutig
passend | geeignet | Sie ist für die Stelle geeignet. | Hat alles, was man dafür braucht. Immer mit "für". | Mit zehn Jahren Erfahrung ist sie für die Stelle bestens ___. | geeignet | verhindert, gekündigt, überfordert
klar | eindeutig | Das Ergebnis ist eindeutig. | Es gibt nur eine mögliche Deutung. | 90 Prozent stimmten dafür, das Ergebnis ist ___. | eindeutig | umstritten, knapp, unentschieden | präzise
möglich | machbar | Bis Freitag ist das machbar. | Praktisch möglich, mit den Mitteln, die da sind. | Die Zeit ist knapp, aber mit drei Leuten ist das ___. | machbar | undenkbar, unmöglich, aussichtslos
nützlich | hilfreich | Ihr Hinweis war hilfreich. | Hilft dir direkt weiter. | Danke für den Tipp, damit hat es geklappt. Das war sehr ___. | hilfreich | hinderlich, nutzlos, überflüssig | geeignet
zusammen | gemeinsam | Wir finden gemeinsam eine Lösung. | Betont das Team. Wirkt warm und professionell. | Das schaffen wir nur ___, nicht jeder für sich. | gemeinsam | einsam, heimlich, getrennt
`],
['s10', 'Uni: Nomen', 'Uni', `
Grund | Ursache | Die Ursache ist noch unklar. | Das, was etwas ausgelöst hat. | Die ___ des Feuers ist noch unbekannt. | Ursache | Einladung, Absicht, Belohnung | Beleg
Folge | Auswirkung | Das hat Auswirkungen auf den Preis. | Was durch etwas anderes passiert. Immer mit "auf". | Der Klimawandel hat starke ___ auf die Landwirtschaft. | Auswirkungen | Einladungen, Erinnerungen, Entschuldigungen
Unterschied | Abweichung | Es gibt eine kleine Abweichung. | Der Unterschied zu dem, was geplant oder normal ist. | Zwischen Plan und Ergebnis gibt es eine ___ von fünf Prozent. | Abweichung | Ablehnung, Absprache, Abteilung
Meinung | Standpunkt | Ich vertrete einen anderen Standpunkt. | Eine klare Meinung, die man begründen kann. | Ich verstehe Ihren ___, sehe es aber anders. | Standpunkt | Standort, Treffpunkt, Zeitpunkt | Annahme
Frage | Fragestellung | Die Fragestellung ist spannend. | Die große Frage einer Arbeit oder Studie. | Die zentrale ___ meiner Arbeit lautet: Wie wirkt Werbung? | Fragestellung | Bestellung, Zustellung, Ausstellung
Teil | Abschnitt | Im ersten Abschnitt geht es um Zahlen. | Ein Teil von einem Text, Weg oder Zeitraum. | Im letzten ___ meiner Arbeit fasse ich die Ergebnisse zusammen. | Abschnitt | Durchschnitt, Haarschnitt, Fortschritt
Zusammenfassung | Überblick | Ich gebe Ihnen einen kurzen Überblick. | Das Wichtigste auf einen Blick. | Zu Beginn gebe ich Ihnen einen kurzen ___ über das Thema. | Überblick | Augenblick, Rückschritt, Überfall
Beweis | Beleg | Dafür fehlt ein Beleg. | Quelle oder Zahl, die etwas stützt. | Für diese Behauptung fehlt ein ___, zum Beispiel eine Studie. | Beleg | Belag, Befehl, Betreuer
Vermutung | Annahme | Unsere Annahme war richtig. | Davon geht man aus, bis man es geprüft hat. | Wir gehen von der ___ aus, dass die Preise steigen. | Annahme | Ausnahme, Aufnahme, Einnahme | Standpunkt
Weg | Vorgehensweise | Unsere Vorgehensweise war einfach. | Wie man etwas Schritt für Schritt macht. | Erst Umfrage, dann Auswertung: Diese ___ hat sich bewährt. | Vorgehensweise | Schreibweise, Lebensweise, Sprechweise | Abschnitt
`],
['s11', 'Bühne: Eigenschaften', 'Bühne', `
stark | kraftvoll | Sie hat eine kraftvolle Stimme. | Voller Energie. Gut für Stimme, Musik und Worte. | Mit ihrer ___ Stimme füllte sie den ganzen Saal. | kraftvollen | heiseren, schüchternen, brüchigen | beeindruckend
mutig | unerschrocken | Sie sagte unerschrocken ihre Meinung. | Mutig, ohne sich einschüchtern zu lassen. | Alle schwiegen aus Angst, nur sie sprach ___ weiter. | unerschrocken | ängstlich, zögernd, verlegen
ehrlich | aufrichtig | Ich danke Ihnen aufrichtig. | Ehrlich und von Herzen. | Es tut mir wirklich leid, ich möchte mich ___ entschuldigen. | aufrichtig | gleichgültig, spöttisch, widerwillig
toll | beeindruckend | Das war ein beeindruckender Auftritt. | So gut, dass es im Kopf bleibt. | Sie spricht sieben Sprachen, das ist ___. | beeindruckend | belanglos, enttäuschend, peinlich | fesselnd, außergewöhnlich, kraftvoll
spannend | fesselnd | Er erzählt fesselnd. | So spannend, dass man nicht weghören kann. | Der Vortrag war so ___, dass niemand aufs Handy schaute. | fesselnd | eintönig, langatmig, ermüdend | beeindruckend
viele | zahlreiche | Zahlreiche Gäste sind gekommen. | Gehoben für viele. | ___ Gäste sind gekommen, alle Plätze sind besetzt. | zahlreiche | vereinzelte, keinerlei, kaum
wertvoll | kostbar | Unsere Zeit ist kostbar. | So wertvoll, dass man gut darauf aufpasst. | Unsere Zeit ist ___, also nutzen wir jede Minute. | kostbar | wertlos, endlos, nebensächlich | bedeutsam
selten | außergewöhnlich | Sie hat ein außergewöhnliches Talent. | Selten und deshalb besonders. | So ein Talent sieht man alle zehn Jahre, sie ist ___. | außergewöhnlich | durchschnittlich, alltäglich, mittelmäßig | kostbar
wichtig | bedeutsam | Das ist ein bedeutsamer Tag. | Wichtig und mit tieferem Sinn. | Dieser Tag ist für uns ___, wir werden ihn nie vergessen. | bedeutsam | bedeutungslos, nebensächlich, belanglos | kostbar
für immer | dauerhaft | Wir wollen dauerhaft helfen. | Es bleibt, nicht nur für kurze Zeit. | Wir suchen keinen schnellen Trick, sondern eine ___ Lösung. | dauerhafte | vorübergehende, kurzfristige, übereilte
`],
['s12', 'Business: Im Gespräch', 'Business', `
nein sagen | ablehnen | Das Angebot mussten wir ablehnen. | Klar, aber höflich nein sagen. | Das Angebot war zu teuer, wir mussten es leider ___. | ablehnen | annehmen, bejubeln, genießen
ja sagen | zustimmen | Da stimme ich Ihnen zu. | Der andere hat recht, oder du gibst dein Okay. | Sie haben recht, da kann ich Ihnen nur ___. | zustimmen | widersprechen, misstrauen, ausweichen
warten | sich gedulden | Bitte gedulden Sie sich einen Moment. | Höflich um Zeit bitten. | Bitte ___ Sie sich noch einen Moment, ich bin gleich bei Ihnen. | gedulden | beeilen, entfernen, schämen
anrufen | kontaktieren | Sie können mich jederzeit kontaktieren. | Egal ob Telefon, Mail oder Nachricht. | Bei Fragen können Sie uns per Mail oder Telefon ___. | kontaktieren | kontrollieren, konfrontieren, konsumieren
schicken | zusenden | Ich sende Ihnen das Angebot zu. | Formell, mit Person: Ich sende Ihnen etwas zu. | Ich werde Ihnen die Unterlagen heute noch per Mail ___. | zusenden | zuhören, zutrauen, zumuten
vorschlagen | empfehlen | Ich empfehle Ihnen das kleine Paket. | Ein Vorschlag, hinter dem deine Erfahrung steht. | Als Experte ___ ich Ihnen, klein anzufangen. | empfehle | verbiete, verspreche, verschweige
verschieben | vertagen | Wir vertagen die Sitzung auf Montag. | Nur für Sitzungen und Entscheidungen. | Heute fehlen zu viele Leute, wir müssen die Sitzung auf Montag ___. | vertagen | vertragen, verfolgen, vertiefen
aufhören mit | beenden | Damit beende ich meinen Vortrag. | Bewusst einen Schluss setzen. | Es ist spät, lassen Sie uns die Sitzung ___. | beenden | bereuen, belügen, beladen
sich kümmern um | betreuen | Sie betreut unsere größten Kunden. | Dauerhaft für jemanden da sein. | Frau Kaya ___ unsere Kunden seit fünf Jahren. | betreut | betrügt, bereut, bestiehlt
schaffen | bewältigen | Das haben wir gut bewältigt. | Etwas Schweres erfolgreich schaffen. | So viel Arbeit kann ein Einzelner nicht ___. | bewältigen | beruhigen, beleidigen, befreunden
`],
['s13', 'Alltag: Verben 2', 'Alltag', `
merken | bemerken | Ich habe den Fehler sofort bemerkt. | Etwas fällt dir auf. | Erst zu Hause habe ich ___, dass mein Schlüssel fehlt. | bemerkt | vermisst, verziehen, verlangt
suchen | nach etwas Ausschau halten | Wir halten nach einer Wohnung Ausschau. | Mit offenen Augen suchen, oft über längere Zeit. | Sie hält seit Wochen nach einer neuen Wohnung ___. | Ausschau | Vorschau, Abstand, Rücksicht
bleiben | verweilen | Hier möchte man gerne verweilen. | Gehoben: eine Weile an einem Ort bleiben. | Der Garten lädt dazu ein, noch ein wenig zu ___. | verweilen | verteilen, verreisen, vereinen
essen | speisen | Wir haben gestern hervorragend gespeist. | Sehr gehoben, für Restaurant und feine Anlässe. | Am Hochzeitstag haben sie in einem feinen Restaurant ___. | gespeist | gefastet, gespült, gespendet
wohnen | leben | Sie lebt seit drei Jahren in Worms. | Geht auch für Länder und Lebensweisen. | Meine Cousine ___ seit 2019 in Ghana. | lebt | besucht, gehört, erreicht
kaputt machen | beschädigen | Der Sturm hat das Dach beschädigt. | Nicht ganz zerstört, aber es hat einen Schaden. | Beim Einparken hat er das andere Auto ___. | beschädigt | beschäftigt, beschönigt, bestätigt
wegwerfen | entsorgen | Bitte entsorgen Sie die Batterien richtig. | Sachlich und ordentlich, gut für Müll und Geräte. | Alte Batterien muss man im Fachhandel ___. | entsorgen | versorgen, besorgen, vorsorgen
passieren | sich ereignen | Der Unfall ereignete sich am Morgen. | Formell, oft in Nachrichten. | Der Unfall hat sich gegen acht Uhr ___. | ereignet | geeignet, verspätet, geeinigt
rufen | herbeirufen | Sie hat schnell einen Arzt herbeigerufen. | Jemanden rufen, damit er kommt und hilft. | Als er stürzte, hat sie sofort einen Arzt ___. | herbeigerufen | widerrufen, ausgelacht, weggeschickt
sich treffen | zusammenkommen | Einmal im Jahr kommt die ganze Familie zusammen. | Wenn mehrere Menschen sich an einem Ort treffen. | An Weihnachten will die ganze Familie ___. | zusammenkommen | zusammenbrechen, zusammenfassen, auseinandergehen
`],
['s14', 'Business: Verben 2', 'Business', `
leiten | führen | Sie führt ein Team von zwölf Leuten. | Betont die Menschen, nicht nur die Aufgabe. | Wer ein Team ___ will, muss zuhören können. | führen | begleichen, beziffern, vertagen
einstellen | engagieren | Wir haben eine Fotografin engagiert. | Jemanden für eine bestimmte Aufgabe holen. | Für die Hochzeit haben sie einen Fotografen ___. | engagiert | entlassen, ignoriert, enttäuscht
sparen | einsparen | Damit sparen wir 2000 Euro im Monat ein. | Kosten gezielt kleiner machen. | Mit dem neuen System können wir viel Papier ___. | einsparen | einsperren, vergeuden, einspringen
wachsen | expandieren | Die Firma expandiert nach Österreich. | Nur für Firmen und Märkte: größer werden. | Die Bäckerei läuft gut und will nächstes Jahr nach Mannheim ___. | expandieren | kapitulieren, explodieren, experimentieren
festlegen | vereinbaren | Wir haben den Preis schriftlich vereinbart. | Beide Seiten sind sich einig. | Wir haben für Montag einen Termin ___. | vereinbart | verweigert, vereinzelt, verärgert
kündigen | auflösen | Wir lösen den Vertrag zum Jahresende auf. | Einen Vertrag beenden, oft gemeinsam. | Beide Seiten wollen nicht weitermachen und den Vertrag ___. | auflösen | auffressen, aufheitern, verlängern
informieren | in Kenntnis setzen | Bitte setzen Sie uns rechtzeitig in Kenntnis. | Sehr formell, für Briefe und Behörden. | Wir möchten Sie über die Änderung in ___ setzen. | Kenntnis | Erkenntnis, Bekanntschaft, Wissen
liefern | zustellen | Das Paket wird morgen zugestellt. | Für Post, Pakete und amtliche Briefe. | Der Bote konnte das Paket nicht ___, weil niemand da war. | zustellen | abbestellen, vorstellen, ausstellen
anbieten | bereitstellen | Wir stellen Ihnen einen Laptop bereit. | Etwas ist fertig da und kann benutzt werden. | Für den Workshop werden wir Getränke und Papier ___. | bereitstellen | bereuen, klarstellen, bloßstellen
überzeugen | für sich gewinnen | Mit dem Entwurf haben wir den Kunden für uns gewonnen. | Jemand ist danach wirklich auf deiner Seite. | Mit seiner ehrlichen Art hat er den Kunden für sich ___. | gewonnen | begonnen, verloren, geronnen
`],
['s15', 'Alltag: Eigenschaften 2', 'Alltag', `
klein | winzig | Die Schrift ist winzig. | Sehr, sehr klein. | Die Schrift war so ___, dass ich eine Lupe brauchte. | winzig | riesengroß, würzig, witzig | unscheinbar
kalt | eisig | Draußen weht ein eisiger Wind. | Sehr kalt. Geht auch für Stimmung. | Bei minus zehn Grad wehte ein ___ Wind. | eisiger | eifriger, lauwarmer, einziger
dumm | unüberlegt | Das war eine unüberlegte Entscheidung. | Höflicher: Man hat vorher nicht nachgedacht. | Er hat ohne nachzudenken gekündigt, das war ___. | unüberlegt | umsichtig, wohlüberlegt, überlegen
langweilig | eintönig | Die Arbeit am Band ist eintönig. | Immer das Gleiche, ohne Abwechslung. | Jeden Tag dieselben Handgriffe, die Arbeit ist ziemlich ___. | eintönig | abwechslungsreich, einzigartig, eindrucksvoll
alt | betagt | Unsere betagte Nachbarin geht jeden Tag spazieren. | Höflich für alte Menschen. | Mit 92 Jahren ist der Herr schon recht ___, aber topfit. | betagt | begabt, befugt, beliebt
laut | lautstark | Die Fans feierten lautstark. | Mit viel Lärm, oft mit Absicht. | Nach dem Tor haben die Fans ___ gejubelt. | lautstark | lautlos, kleinlaut, stillschweigend
dunkel | finster | Im Wald war es finster. | Ganz ohne Licht, oft etwas unheimlich. | Ohne Lampe war es im Keller so ___, dass ich nichts sah. | finster | hell, munter, heiter
leer | verlassen | Nachts ist der Bahnhof verlassen. | Kein Mensch ist da. | Um drei Uhr nachts war der Platz ___, kein Mensch war da. | verlassen | überlaufen, belebt, bevölkert
normal | gewöhnlich | Es war ein ganz gewöhnlicher Montag. | Nichts Besonderes. | Es begann wie ein ganz ___ Montag, doch dann klingelte das Telefon. | gewöhnlicher | feierlicher, einmaliger, festlicher | unscheinbar
unauffällig | unscheinbar | Das Lokal wirkt von außen unscheinbar. | Man sieht ihm nicht an, wie gut es ist. | Von außen wirkt das Lokal ___, aber das Essen ist großartig. | unscheinbar | prächtig, auffällig, protzig | gewöhnlich
`],
['s16', 'Uni: Verben 2', 'Uni', `
zusammenfassen | resümieren | Am Ende resümiert die Autorin ihre Ergebnisse. | Für Texte und Vorträge: am Schluss kurz Bilanz ziehen. | Am Ende der Arbeit ___ die Autorin ihre wichtigsten Punkte. | resümiert | reserviert, resigniert, reklamiert
einteilen | gliedern | Ich gliedere den Text in drei Teile. | Einen Text oder Vortrag sinnvoll ordnen. | Die Hausarbeit ist in vier Kapitel ___. | gegliedert | geglättet, gegründet, gegossen
betonen | hervorheben | Besonders hervorheben möchte ich die Methode. | Zeigen, dass ein Punkt wichtiger ist als andere. | Diesen Punkt möchte ich ___, weil er für alles Weitere wichtig ist. | hervorheben | herunterspielen, hervorrufen, aufheben
kritisieren | bemängeln | Die Forscher bemängeln die kleine Stichprobe. | Sachlich sagen, was fehlt oder schlecht ist. | Viele Studierende haben die kurzen Öffnungszeiten ___. | bemängelt | bemalt, bejubelt, bemüht
festlegen, was ein Wort heißt | definieren | Zuerst definiere ich den Begriff. | Die Bedeutung genau bestimmen. | Bevor wir diskutieren, sollten wir den Begriff ___. | definieren | dekorieren, delegieren, dezimieren
herausfinden | ermitteln | Die Studie ermittelt den Durchschnitt. | Durch Messen, Rechnen oder Fragen herausfinden. | Mit einer Umfrage haben wir das Durchschnittsalter ___. | ermittelt | vermittelt, ermüdet, ermahnt
widersprechen | widerlegen | Neue Daten widerlegen die These. | Stärker: beweisen, dass etwas falsch ist. | Mit neuen Daten konnte sie die alte These eindeutig ___. | widerlegen | hinterlegen, widerrufen, überlegen
sich beziehen auf | verweisen auf | Der Autor verweist auf eine Studie von 2019. | Dem Leser sagen, wo mehr dazu steht. | An dieser Stelle ___ der Autor auf eine ältere Studie. | verweist | verreist, verwaist, beweist
beeinflussen | prägen | Seine Kindheit hat ihn stark geprägt. | Ein Einfluss, der tief geht und lange bleibt. | Die Jahre im Ausland haben sie für immer ___. | geprägt | geprüft, gepredigt, gepachtet
einschätzen | beurteilen | Das kann ich noch nicht beurteilen. | Sich mit guten Gründen eine Meinung bilden. | Ohne die Zahlen kann ich die Lage nicht ___. | beurteilen | verurteilen, beunruhigen, beurlauben
`],
['s17', 'Uni: Verbindungswörter 2', 'Uni', `
weil (es so ist) | aufgrund | Aufgrund des Wetters fällt der Kurs aus. | Mit Genitiv, ersetzt einen ganzen weil-Satz. | ___ des Schnees fiel der Unterricht aus. | Aufgrund | Anstelle, Ungeachtet, Innerhalb
obwohl es das gibt | ungeachtet | Ungeachtet der Kritik machte er weiter. | Mit Genitiv. Formell für trotz. | ___ aller Warnungen ging er allein in den Wald. | Ungeachtet | Aufgrund, Mithilfe, Anlässlich
mit (einem Werkzeug) | mithilfe | Mithilfe einer Umfrage haben wir Daten gesammelt. | Mit Genitiv oder mit von. | ___ einer Leiter kam sie auf das Dach. | Mithilfe | Ungeachtet, Anlässlich, Während
und (beides) | sowohl ... als auch | Sie spricht sowohl Englisch als auch Twi. | Betont, dass beides stimmt. | Er spielt ___ Klavier als auch Gitarre. | sowohl | weder, entweder, zwar
aber auf der anderen Seite | hingegen | Er ist laut, sie hingegen ist ruhig. | Stellt zwei Dinge gegenüber. | Im Norden regnet es, im Süden ___ scheint die Sonne. | hingegen | folglich, demnach, deswegen
also (Ergebnis) | folglich | Der Zug fiel aus, folglich kam ich zu spät. | Zeigt eine logische Folge. | Alle Tests waren positiv, ___ funktioniert die Methode. | folglich | hingegen, dennoch, allerdings | demnach
so gesehen, nach dieser Quelle | demnach | Die Zahlen sinken, demnach war der Plan falsch. | Aus dem Gesagten kann man das schließen. | Laut Bericht ist die Kasse leer, ___ gibt es dieses Jahr keine Feier. | demnach | trotzdem, hingegen, jedoch | folglich
zuerst | zunächst | Zunächst stelle ich das Thema vor. | Der erste Schritt, danach kommt noch etwas. | ___ klären wir den Begriff, danach sehen wir uns Beispiele an. | Zunächst | Zuletzt, Schließlich, Danach
wenn nicht | andernfalls | Bitte zahlen Sie bis Montag, andernfalls sperren wir das Konto. | Sagt, was sonst passiert. | Melden Sie sich bis Freitag, ___ verfällt Ihr Platz. | andernfalls | ebenfalls, allenfalls, jedenfalls
was ... angeht | hinsichtlich | Hinsichtlich der Kosten sind wir uns einig. | Mit Genitiv. Gut in Mails und Arbeiten. | ___ des Preises gibt es noch Fragen, sonst passt alles. | Hinsichtlich | Anstelle, Innerhalb, Mithilfe
`],
['s18', 'Bühne: Reden und wirken', 'Bühne', `
anfangen (Rede) | einleiten | Sie leitete den Abend mit einer Frage ein. | Den Einstieg gestalten. | Mit einer kurzen Geschichte möchte ich meinen Vortrag ___. | einleiten | einstellen, einreichen, einladen
überraschen | verblüffen | Seine Antwort hat alle verblüfft. | So überraschen, dass man sprachlos ist. | Mit diesem Trick konnte der Zauberer sogar Profis ___. | verblüffen | verpassen, verbünden, langweilen
klarmachen | veranschaulichen | Ein Beispiel veranschaulicht die Idee. | Mit einem Bild oder Beispiel zeigen. | Mit einer Zeichnung konnte sie das Prinzip gut ___. | veranschaulichen | verschleiern, verkomplizieren, vernachlässigen
antworten | erwidern | Darauf erwiderte sie: Genau deshalb. | Direkt auf etwas reagieren, das gesagt wurde. | Auf die Kritik hat er ruhig ___, dass er den Fehler schon kennt. | erwidert | erweitert, erwartet, erwischt
bitten | appellieren | Ich appelliere an Ihre Geduld. | Öffentlich und eindringlich bitten. Immer mit an. | Der Redner ___ an alle, mehr aufeinander zu achten. | appellierte | applaudierte, kapitulierte, kopierte
erinnern | ins Gedächtnis rufen | Rufen wir uns den ersten Tag ins Gedächtnis. | Etwas Vergangenes bewusst wieder wachmachen. | Ich möchte uns allen den Anfang dieser Reise ins ___ rufen. | Gedächtnis | Gewissen, Geheimnis, Gedränge
träumen | sich ausmalen | Malen Sie sich aus, wie das wäre. | Sich etwas in Bildern vorstellen. | Als Kind habe ich mir ___, wie es auf dem Mond ist. | ausgemalt | ausgelacht, ausgeredet, ausgeliehen
aufhören zu reden | verstummen | Plötzlich verstummte der ganze Saal. | Auf einmal still werden. | Als das Licht ausging, ___ alle Gespräche. | verstummten | verstaubten, begannen, verstärkten
feiern (jemanden) | ehren | Heute ehren wir unsere Helfer. | Öffentlich zeigen, dass jemand etwas geleistet hat. | Mit diesem Preis wollen wir die vielen Helfer ___. | ehren | leeren, belehren, abwehren
sich bedanken | Dank aussprechen | Ich möchte Ihnen meinen Dank aussprechen. | Sehr feierlich, für Reden. | Zum Schluss möchte ich allen Helfern meinen Dank ___. | aussprechen | absprechen, versprechen, ansprechen
`],
['s19', 'Business: Nomen 2', 'Business', `
Kunde | Auftraggeber | Der Auftraggeber hat den Entwurf freigegeben. | Wer dir einen Auftrag gibt und bezahlt. | Bevor wir drehen, muss der ___ das Konzept freigeben. | Auftraggeber | Praktikant, Konkurrent, Zuschauer
Hilfe | Unterstützung | Vielen Dank für Ihre Unterstützung. | Klingt auf Augenhöhe, nicht nach Not. | Ohne die finanzielle ___ der Stadt gäbe es das Fest nicht. | Unterstützung | Überschätzung, Unterbrechung, Unterstellung
Arbeit | Tätigkeit | Beschreiben Sie Ihre bisherige Tätigkeit. | Formell, vor allem in Bewerbungen. | Im Lebenslauf steht meine ___ als Werkstudent ganz oben. | Tätigkeit | Untätigkeit, Trägheit, Tagung
Ziel | Zielsetzung | Unsere Zielsetzung für 2027 ist klar. | Ein bewusst festgelegtes Ziel. | Für das neue Jahr haben wir eine klare ___ formuliert. | Zielsetzung | Übersetzung, Zusammensetzung, Auseinandersetzung
Regel | Vorgabe | Wir halten uns an die Vorgaben des Kunden. | Jemand anderes hat es so bestimmt. | Laut ___ des Kunden darf das Video höchstens 60 Sekunden lang sein. | Vorgabe | Aufgabe, Rückgabe, Zugabe
Änderung | Anpassung | Nach zwei Anpassungen war der Entwurf fertig. | Eine kleine Änderung, damit es besser passt. | Es fehlt nur noch eine kleine ___ an der Farbe, dann ist das Logo fertig. | Anpassung | Verpackung, Anfechtung, Anmeldung
Lösung | Ausweg | Wir haben einen Ausweg gefunden. | Wenn man in einer schwierigen Lage steckt. | Die Lage schien hoffnungslos, doch dann fanden sie einen ___. | Ausweg | Ausflug, Ausweis, Ausrutscher
Streit | Auseinandersetzung | Nach der Auseinandersetzung haben sie sich versöhnt. | Sachlicher als Streit. | Nach einer lauten ___ reden die beiden nicht mehr miteinander. | Auseinandersetzung | Zusammenarbeit, Versöhnung, Zusammensetzung
Anfang | Auftakt | Das Konzert war der Auftakt der Tour. | Der erste Teil einer Reihe. | Das Konzert in Köln war der ___ einer langen Tour. | Auftakt | Abschluss, Auftrag, Aufwand
Ruf | Ansehen | Die Firma genießt hohes Ansehen. | Positiv: Andere halten viel von dir. | Die Ärztin genießt in der ganzen Stadt hohes ___. | Ansehen | Misstrauen, Aussehen, Absehen
`],
['s20', 'Alltag: Gefühle 2', 'Alltag', `
glücklich | überglücklich | Wir sind überglücklich über die Zusage. | Noch mehr als glücklich. | Nach der Geburt ihres Kindes waren die beiden ___. | überglücklich | untröstlich, übermüdet, überfordert
gestresst | überlastet | Das Team ist völlig überlastet. | Es ist zu viel auf einmal. | Drei Leute sind krank, der Rest des Teams ist ___. | überlastet | überflüssig, unterfordert, ausgeruht
einsam | allein gelassen | Sie fühlte sich mit den Problemen allein gelassen. | Andere hätten helfen sollen, aber niemand kam. | Niemand half ihr, sie fühlte sich allein ___. | gelassen | gesprochen, gefahren, gegessen
eifersüchtig | neidisch | Er ist neidisch auf ihren Erfolg. | Man will haben, was der andere hat. | Er gönnt ihr den Erfolg nicht, er ist einfach ___. | neidisch | friedlich, großzügig, dankbar
beleidigt | gekränkt | Er war tief gekränkt. | Die Worte haben das Gefühl oder den Stolz verletzt. | Ihr Kommentar hat ihn tief ___, er sprach tagelang nicht mit ihr. | gekränkt | gekrönt, erheitert, geschmeichelt
zufrieden | erfüllt | Sie ist von ihrer Arbeit erfüllt. | Tiefe Zufriedenheit, das Leben hat Sinn. | Sie hilft gern anderen und führt ein ___ Leben. | erfülltes | erfrorenes, sinnloses, erfundenes
verliebt sein in | schwärmen für | Er schwärmt für seine Kollegin. | Leichter als Liebe, oft aus der Ferne. | Als Teenager ___ sie für einen Sänger. | schwärmte | schwänzte, schwankte, schwitzte
sich freuen auf | entgegenfiebern | Wir fiebern dem Finale entgegen. | Mit großer Spannung warten. Mit Dativ. | Die Fans fiebern dem Finale schon seit Wochen ___. | entgegen | entlang, hinterher, gegenüber
Mitgefühl haben | mitfühlen | Ich kann gut mitfühlen. | Spüren, was der andere spürt. | Wer das selbst erlebt hat, kann mit anderen besser ___. | mitfühlen | mitnehmen, mitschreiben, mithalten
sich schämen | verlegen sein | Beim Lob wurde er ganz verlegen. | Leichter als schämen, etwas unsicher und rot im Gesicht. | Als alle klatschten, wurde er rot und ganz ___. | verlegen | überlegen, verwegen, gelegen
`],
['s21', 'Business: Eigenschaften 2', 'Business', `
fleißig | engagiert | Sie ist eine engagierte Mitarbeiterin. | Mit Herz und Einsatz dabei. | Unsere Praktikantin war sehr ___ und brachte viele Ideen ein. | engagiert | gleichgültig, lustlos, nachlässig | zielstrebig
pünktlich | fristgerecht | Wir haben fristgerecht geliefert. | Vor dem Ende der Frist. | Der Antrag kam zwei Tage vor Ablauf an, also ___. | fristgerecht | verspätet, fristlos, befristet
erfahren | versiert | Er ist ein versierter Programmierer. | Kennt sich durch viel Übung sehr gut aus. | Nach zwanzig Jahren im Beruf ist sie eine ___ Anwältin. | versierte | unerfahrene, verirrte, verwirrte
flexibel | anpassungsfähig | Kleine Firmen sind oft anpassungsfähig. | Kommt gut mit neuen Lagen klar. | Wer oft umzieht, muss ___ sein. | anpassungsfähig | stur, festgefahren, unbeweglich
ehrlich (bei Zahlen) | transparent | Wir rechnen transparent ab. | Jeder kann sehen, wie es zustande kommt. | Wir zeigen alle Kosten offen, unsere Preise sind ___. | transparent | undurchsichtig, versteckt, verwirrend
günstig für beide | vorteilhaft | Der Vertrag ist für beide Seiten vorteilhaft. | Bringt einen Nutzen. | Beide verdienen daran, der Deal ist für alle ___. | vorteilhaft | nachteilig, schädlich, vorläufig
streng | konsequent | Sie achtet konsequent auf Qualität. | Bleibt bei dem, was gesagt wurde. | Er sagt, was er tut, und zieht es ___ durch. | konsequent | halbherzig, sprunghaft, zögerlich
ehrgeizig | zielstrebig | Zielstrebig arbeitet er auf den Abschluss hin. | Hat ein Ziel und geht gerade darauf zu. | Schon mit 16 wusste sie, was sie wollte, und ging ___ ihren Weg. | zielstrebig | ziellos, planlos, unentschlossen | engagiert, konsequent
dringend | unverzüglich | Melden Sie Schäden bitte unverzüglich. | Sofort, ohne zu warten. Oft in Verträgen. | Einen Unfall müssen Sie der Versicherung ___ melden. | unverzüglich | irgendwann, gelegentlich, beiläufig
wirksam | effektiv | Kurze Meetings sind oft effektiver. | Erreicht das Ziel wirklich. | Zehn Minuten Üben am Tag sind sehr ___, der Fortschritt kommt schnell. | effektiv | wirkungslos, vergeblich, nutzlos
`],
['s22', 'Uni: Eigenschaften', 'Uni', `
ausreichend | hinreichend | Das ist hinreichend belegt. | Genug, um etwas zu beweisen. | Nach fünf großen Studien gilt die Wirkung als ___ belegt. | hinreichend | unzureichend, mangelhaft, keinesfalls
richtig | zutreffend | Diese Aussage ist zutreffend. | Stimmt mit den Tatsachen überein. | Bitte kreuzen Sie alle ___ Antworten an. | zutreffenden | erfundenen, irreführenden, unpassenden | plausibel
logisch | schlüssig | Ihre Argumentation ist schlüssig. | Ein Gedanke passt sauber zum nächsten. | Ein Punkt folgt sauber aus dem anderen, die Argumentation ist ___. | schlüssig | widersprüchlich, löchrig, sprunghaft | plausibel
glaubhaft | plausibel | Das klingt plausibel. | Klingt vernünftig, ist aber noch nicht bewiesen. | Seine Erklärung klingt ___, aber wir prüfen sie trotzdem. | plausibel | unsinnig, abwegig, widersinnig | schlüssig, zutreffend
wichtig für das Thema | relevant | Nur relevante Quellen kommen in die Arbeit. | Hat wirklich mit der Frage zu tun. | Lass alles weg, was für die Frage nicht ___ ist. | relevant | reizend, riskant, rentabel | wesentlich
hauptsächlich wichtig | wesentlich | Der wesentliche Unterschied ist der Preis. | Gehört zum Kern der Sache. | Ich fasse mich kurz und nenne nur die ___ Punkte. | wesentlichen | nebensächlichen, überflüssigen, beliebigen | relevant
ausführlich | umfassend | Das Buch gibt einen umfassenden Überblick. | Deckt das ganze Thema ab. | Auf 900 Seiten gibt das Buch einen ___ Überblick. | umfassenden | lückenhaften, flüchtigen, knappen
umstritten | strittig | Dieser Punkt ist bis heute strittig. | Die Fachleute sind sich nicht einig. | Forscher streiten seit Jahren darüber, die Frage ist also ___. | strittig | unbestritten, geklärt, eindeutig
neutral | sachlich | Bleiben Sie in der Diskussion sachlich. | Ohne Gefühle, nur Fakten. | Auch als es laut wurde, blieb sie ruhig und ___. | sachlich | gereizt, beleidigend, hitzig
genau beschrieben | detailliert | Sie gab eine detaillierte Beschreibung. | Mit vielen Einzelheiten. | Er beschrieb jeden Schritt sehr ___, man konnte alles nachbauen. | detailliert | oberflächlich, vage, ungenau | umfassend
`],
['s23', 'Alltag: Kleine Wörter', 'Alltag', `
sehr | äußerst | Das war äußerst hilfreich. | Stärker und gehobener als sehr. | Sie ist immer freundlich und ___ hilfsbereit, alle schätzen sie. | äußerst | kaum, keineswegs, halbwegs
immer | stets | Er ist stets pünktlich. | Kurz und gehoben, gut in Mails und Zeugnissen. | Sie kam nie zu spät und war ___ gut vorbereitet. | stets | selten, niemals, zuweilen
manchmal | gelegentlich | Wir treffen uns gelegentlich. | Ab und zu, ohne festen Plan. | Wir sehen uns nicht oft, aber ___ trinken wir einen Kaffee. | gelegentlich | ununterbrochen, niemals, pausenlos
fast | nahezu | Das Glas ist nahezu leer. | Es fehlt nur ganz wenig. | 98 von 100 Plätzen sind weg, der Saal ist ___ voll. | nahezu | keineswegs, überhaupt, längst
nur | lediglich | Es fehlt lediglich eine Unterschrift. | Formeller als nur. | Alles andere ist fertig, es fehlt ___ noch eine Unterschrift. | lediglich | keinesfalls, übermäßig, reichlich
vielleicht | möglicherweise | Möglicherweise kommt er später. | Es kann sein, klingt sachlich. | Ich bin nicht sicher, ___ hat er den Zug verpasst. | möglicherweise | zweifellos, garantiert, natürlich
sofort | umgehend | Ich antworte Ihnen umgehend. | Höflich und schnell, gut in Mails. | Vielen Dank für Ihre Nachricht, wir kümmern uns ___ darum. | umgehend | irgendwann, widerwillig, notfalls
jetzt gerade | derzeit | Derzeit sind alle Plätze belegt. | Im Moment, das kann sich ändern. | ___ sind alle Plätze belegt, aber ab März wird wieder etwas frei. | Derzeit | Damals, Einst, Neulich
früher | einst | Hier stand einst eine Kirche. | Erzählend und feierlich. | Wo heute ein Parkplatz ist, stand ___ eine Kirche. | einst | demnächst, künftig, bald
bald | demnächst | Demnächst eröffnet hier ein Café. | In kurzer Zeit, ohne genaues Datum. | Das Schild sagt es schon: ___ eröffnet hier ein neues Café. | Demnächst | Damals, Neulich, Gestern
`],
['s24', 'Business: In der Besprechung', 'Business', `
etwas sagen wollen | anmerken | Dazu möchte ich kurz etwas anmerken. | Ein kurzer Beitrag, höflich eingeleitet. | Darf ich dazu kurz etwas ___? | anmerken | anbrennen, anlehnen, anprobieren
noch dazu sagen | ergänzen | Das möchte ich gerne ergänzen. | Etwas fügt sich zum Gesagten dazu. | Meine Kollegin hat fast alles gesagt, ich möchte nur einen Punkt ___. | ergänzen | erledigen, ersetzen, entfernen
ansprechen | thematisieren | Wir sollten das offen thematisieren. | Etwas zum Thema im Gespräch machen. | Niemand redet gern darüber, aber wir müssen die Überstunden ___. | thematisieren | verschweigen, verheimlichen, ignorieren
auf später legen | zurückstellen | Diesen Punkt stellen wir zurück. | Nicht vergessen, nur gerade nicht dran. | Wir haben heute wenig Zeit, den letzten Punkt müssen wir ___. | zurückstellen | zurückzahlen, zurückweichen, zurückblicken
nachfragen | nachhaken | Ich hake beim Kunden noch einmal nach. | Noch einmal fragen, weil die Antwort fehlt. | Er hat nicht geantwortet, ich muss nächste Woche noch einmal ___. | nachhaken | nachgeben, nachahmen, nachholen
sich einigen | einen Konsens finden | Wir haben einen Konsens gefunden. | Alle können mit dem Ergebnis leben. | Nach zwei Stunden haben alle zugestimmt, wir haben einen ___ gefunden. | Konsens | Konkurs, Kontrast, Konflikt
aufteilen | verteilen | Wir verteilen die Aufgaben neu. | Jeder bekommt einen Teil. | Damit nicht einer alles macht, sollten wir die Aufgaben ___. | verteilen | verurteilen, verweilen, vereiteln
abgeben (Aufgabe) | delegieren | Gute Chefs können delegieren. | Eine Aufgabe an jemanden im Team geben. | Sie macht nicht alles selbst, sondern kann Aufgaben ___. | delegieren | demolieren, dekorieren, deklarieren
durchlesen | sichten | Ich sichte heute die Bewerbungen. | Viel Material schnell prüfen und ordnen. | Bis morgen muss ich 200 Fotos ___ und die besten auswählen. | sichten | dichten, richten, schlichten
okay geben | freigeben | Der Kunde hat das Video freigegeben. | Offiziell erlauben, dass es weitergeht. | Erst wenn der Kunde das Video ___ hat, posten wir es. | freigegeben | preisgegeben, aufgegeben, vorgegeben
`],
['s25', 'Uni: Nomen 2', 'Uni', `
Thema | Gegenstand | Gegenstand der Arbeit ist die Werbung. | Worum es in einer Arbeit genau geht. | ___ dieser Arbeit ist die Wirkung von Musik in der Werbung. | Gegenstand | Widerstand, Abstand, Aufstand
Buch oder Text | Werk | Das Werk erschien 1949. | Für Bücher, Musik und Kunst. | Das bekannteste ___ der Autorin erschien 1949. | Werk | Handwerk, Stockwerk, Netzwerk
Aufbau | Struktur | Die Struktur der Arbeit ist klar. | Wie die Teile zusammenhängen. | Dem Text fehlt eine klare ___, die Absätze springen hin und her. | Struktur | Statur, Strophe, Strecke
Beziehung | Verhältnis | Das Verhältnis von Preis und Leistung stimmt. | Wie zwei Dinge zueinander stehen. | Das ___ zwischen Preis und Leistung ist hier sehr gut. | Verhältnis | Verständnis, Verhängnis, Versäumnis
Ansicht (Blickwinkel) | Sichtweise | Das ist eine interessante Sichtweise. | Wie jemand eine Sache betrachtet. | Durch das Gespräch verstehe ich jetzt auch deine ___. | Sichtweise | Sehstärke, Sichtbarkeit, Aussichtsplattform
Entwicklung | Verlauf | Im Verlauf der Studie änderte sich das Bild. | Wie etwas von Anfang bis Ende geht. | Im ___ des Abends wurde die Stimmung immer besser. | Verlauf | Verkauf, Verlust, Verleih
Ziel der Arbeit | Absicht | Die Absicht der Autorin ist deutlich. | Was jemand erreichen will. | Er wollte niemanden verletzen, das war nie seine ___. | Absicht | Aufsicht, Aussicht, Einsicht
Merkmal | Kennzeichen | Ein Kennzeichen guter Texte ist Klarheit. | Daran erkennt man etwas. | Ein langer Hals ist das ___ der Giraffe. | Kennzeichen | Lesezeichen, Satzzeichen, Fragezeichen
Einteilung | Gliederung | Die Gliederung steht schon. | Die geplante Ordnung eines Textes. | Bevor ich schreibe, mache ich eine ___ mit allen Kapiteln. | Gliederung | Lieferung, Forderung, Wanderung | Struktur
Fachwort | Terminus | Dieser Terminus stammt aus der Medizin. | Ein fester Begriff aus einem Fach. | Der ___ stammt aus der Medizin und ist genau definiert. | Terminus | Termin, Zyklus, Rhythmus
`],
['s26', 'Bühne: Werte und Mut', 'Bühne', `
Mut | Courage | Dazu gehört viel Courage. | Mut, für etwas einzustehen. | Gegen alle anderen die Wahrheit zu sagen, dazu gehört ___. | Courage | Feigheit, Garage, Blamage
Kraft | Stärke | In der Ruhe liegt die Stärke. | Auch für die innere Kraft. | In der Krise zeigte sie innere ___ und gab nicht auf. | Stärke | Schwäche, Leere, Kälte
Traum | Vision | Seine Vision war eine Stadt ohne Armut. | Ein großes Bild von der Zukunft. | Sie hat eine klare ___, wie die Gemeinde in zehn Jahren aussieht. | Vision | Version, Revision, Illusion
Ausdauer | Beharrlichkeit | Beharrlichkeit zahlt sich aus. | Immer weitermachen, auch wenn es dauert. | Nach zwanzig Absagen kam die Zusage, seine ___ hat sich gelohnt. | Beharrlichkeit | Bequemlichkeit, Nachlässigkeit, Behaglichkeit
Zusammenhalt | Gemeinschaft | Hier erlebe ich echte Gemeinschaft. | Menschen gehören zusammen und tragen sich. | Niemand ist hier allein, wir sind eine starke ___. | Gemeinschaft | Feindschaft, Landschaft, Botschaft
Dank | Dankbarkeit | Ich blicke mit Dankbarkeit zurück. | Das Gefühl, nicht nur das Wort danke. | Voller ___ blicke ich auf das Jahr zurück, ihr habt mir so geholfen. | Dankbarkeit | Haltbarkeit, Kostbarkeit, Bitterkeit
Freude | Begeisterung | Man spürt ihre Begeisterung. | Freude, die andere ansteckt. | Er spricht mit so viel ___ über Bienen, dass alle mitmachen wollen. | Begeisterung | Verbitterung, Bewässerung, Ernüchterung
Hilfe für andere | Nächstenliebe | Nächstenliebe beginnt vor der Haustür. | Christlich geprägt: für andere da sein. | Dem Fremden zu helfen, ohne etwas zu erwarten, das ist ___. | Nächstenliebe | Eigenliebe, Vorliebe, Tierliebe
Versprechen halten | Verlässlichkeit | Verlässlichkeit ist die Basis. | Man kann auf dich zählen. | Er hält jedes Versprechen, für diese ___ schätzen ihn alle. | Verlässlichkeit | Vergesslichkeit, Verletzlichkeit, Vergänglichkeit
Chance | Gelegenheit | Nutzen Sie die Gelegenheit. | Ein guter Moment, der nicht ewig bleibt. | So ein Angebot kommt nicht wieder, nutze die ___! | Gelegenheit | Angelegenheit, Verlegenheit, Gegebenheit
`],
['s27', 'Alltag: Verben 3', 'Alltag', `
sich ausruhen | sich erholen | Am Wochenende erhole ich mich. | Neue Kraft sammeln. | Nach der Operation musste er sich zwei Wochen ___. | erholen | wiederholen, überholen, nachholen
mitnehmen | mitführen | Bitte führen Sie Ihren Ausweis mit. | Formell: etwas bei sich haben. | Auf der Reise müssen Sie immer einen gültigen Ausweis ___. | mitführen | verführen, aufführen, vorführen
aufpassen | achtgeben | Geben Sie auf die Stufe acht. | Vorsichtig sein. Mit auf. | Hier ist es glatt, du musst auf jeden Schritt ___. | achtgeben | aufgeben, nachgeben, angeben
weggehen | aufbrechen | Wir brechen um sechs Uhr auf. | Losgehen oder losfahren, oft zu einer Reise. | Der Weg ist lang, deshalb wollen wir schon um fünf Uhr ___. | aufbrechen | abbrechen, ausbrechen, einbrechen
zurückgeben | zurückerstatten | Wir erstatten Ihnen das Geld zurück. | Nur für Geld. | Die Jacke war kaputt, der Laden hat mir das Geld ___. | zurückerstattet | zurückgelassen, zurückgezogen, zurückgeblieben
wollen | beabsichtigen | Wir beabsichtigen, im Mai umzuziehen. | Formell: etwas fest vorhaben. | Die Stadt ___, hier eine neue Schule zu bauen. | beabsichtigt | beaufsichtigt, beantwortet, beanstandet
vergessen | versäumen | Ich habe versäumt, Sie anzurufen. | Etwas nicht getan haben, das man tun sollte. | Leider habe ich es ___, rechtzeitig Bescheid zu sagen. | versäumt | versammelt, vermutet, versüßt
stören | beeinträchtigen | Der Lärm beeinträchtigt den Schlaf. | Etwas wird dadurch schlechter. | Zu wenig Schlaf kann die Konzentration stark ___. | beeinträchtigen | beabsichtigen, beschleunigen, begünstigen
zugeben | einräumen | Er räumte ein, dass er falschlag. | Etwas Unangenehmes sachlich zugeben. | Nach langem Zögern hat der Chef den Fehler ___. | eingeräumt | eingeladen, eingekauft, eingepackt
weinen | in Tränen ausbrechen | Vor Freude brach sie in Tränen aus. | Ganz plötzlich anfangen zu weinen. | Als sie die Nachricht hörte, brach sie in ___ aus. | Tränen | Träume, Trauben, Trümmer
`],
['s28', 'Business: Marketing und Verkauf', 'Business', `
Werbung machen für | bewerben | Wir bewerben das Produkt auf Instagram. | Ohne für: ein Produkt bewerben. | Den neuen Kurs wollen wir vor allem auf Instagram ___. | bewerben | erwerben, verwerfen, bewerfen
auffallen | hervorstechen | Das Logo sticht hervor. | Sich deutlich von den anderen abheben. | Zwischen all den grauen Plakaten soll unseres ___. | hervorstechen | untergehen, verschwinden, hervorkramen
Leute erreichen | ansprechen | Der Text spricht junge Eltern an. | Die Zielgruppe fühlt sich gemeint. | Mit diesem Bild wollen wir junge Eltern ___. | ansprechen | absprechen, aussprechen, versprechen
auf den Markt bringen | einführen | Im Mai führen wir das neue Modell ein. | Etwas Neues zum ersten Mal anbieten. | Im Herbst wollen wir ein neues Modell ___. | einführen | abführen, vorführen, entführen
wecken (Interesse) | erregen | Der Spot erregte viel Aufmerksamkeit. | Fest verbunden mit Aufmerksamkeit und Aufsehen. | Das riesige Plakat hat viel Aufmerksamkeit ___. | erregt | erlegt, erzogen, erledigt
Kunden behalten | binden | So binden wir Kunden langfristig. | Dafür sorgen, dass sie wiederkommen. | Mit gutem Service kann man Kunden langfristig an die Firma ___. | binden | blenden, bitten, finden
besser sein als | übertreffen | Das Ergebnis übertrifft alle Erwartungen. | Mehr als erwartet oder als andere. | Wir hatten 100 Gäste erwartet, mit 180 wurde das noch ___. | übertroffen | übertragen, übertrieben, übertreten
zeigen, dass man anders ist | sich abheben von | Wir heben uns durch Tempo ab. | Der Unterschied zur Konkurrenz. | Durch ehrliche Beratung wollen wir uns von der Konkurrenz ___. | abheben | aufheben, anheben, ausheben
bewerten | rezensieren | Viele Kunden rezensieren den Laden online. | Öffentlich und schriftlich beurteilen. | Nach dem Kauf können Kunden das Buch im Internet ___. | rezensieren | rezitieren, reparieren, reservieren
verhandeln | aushandeln | Wir haben einen guten Preis ausgehandelt. | Mit Ergebnis: Am Ende steht etwas fest. | Nach langen Gesprächen konnten sie einen Rabatt von 20 Prozent ___. | aushandeln | misshandeln, ausschlafen, auswandern
`],
['s29', 'Menschen beschreiben', 'Alltag', `
klug | scharfsinnig | Das war eine scharfsinnige Frage. | Erkennt schnell, worauf es ankommt. | Mit einer ___ Frage fand sie sofort den Fehler. | scharfsinnigen | stumpfsinnigen, belanglosen, einfältigen | besonnen
freundlich | herzlich | Sie hat uns herzlich empfangen. | Warm und von Herzen. | Mit einer langen Umarmung hat sie uns ___ empfangen. | herzlich | kühl, abweisend, schroff
stur | eigensinnig | Er ist klug, aber eigensinnig. | Macht es nur auf seine Art. | Sie hört auf niemanden und macht alles auf ihre Art, sie ist sehr ___. | eigensinnig | nachgiebig, folgsam, einsichtig
vorsichtig | besonnen | Sie reagierte besonnen. | Ruhig nachdenken, dann handeln. | Alle gerieten in Panik, nur der Pilot blieb ruhig und ___. | besonnen | kopflos, hektisch, besessen
schüchtern | zurückhaltend | Er ist anfangs zurückhaltend. | Positiver als schüchtern. | Anfangs spricht er wenig und ist ___, später taut er auf. | zurückhaltend | aufdringlich, vorlaut, draufgängerisch
faul | träge | Nach dem Essen werde ich träge. | Ohne Schwung, auch nur für kurze Zeit. | Nach dem großen Essen waren alle satt und ___. | träge | munter, flink, rastlos
hübsch | ansehnlich | Das ist ein ansehnlicher Garten. | Etwas altmodisch, auch für Dinge und Summen. | Früher war das Haus verfallen, heute ist es wieder ganz ___. | ansehnlich | hässlich, unansehnlich, ansässig
geizig | knauserig | Beim Trinkgeld ist er knauserig. | Umgangssprachlich, gibt ungern Geld aus. | Er ist reich, aber beim Trinkgeld total ___. | knauserig | spendabel, freigebig, großzügig
ehrlich und direkt | unverblümt | Sie sagte unverblümt, was sie dachte. | Ohne es schönzureden. | Ohne Umwege sagte sie ihm ___ die Meinung. | unverblümt | verschlüsselt, andeutungsweise, verlogen
sympathisch | liebenswert | Er ist ein liebenswerter Chaot. | Man muss ihn einfach mögen, auch mit Fehlern. | Er vergisst alles, aber man muss ihn mögen, er ist ein ___ Chaot. | liebenswerter | unausstehlicher, boshafter, gefährlicher | herzlich
`],
['s30', 'Uni und Business: Zahlen beschreiben', 'Uni', `
steigen | zunehmen | Die Zahl der Nutzer nimmt zu. | Mehr werden. | Seit der Kampagne hat die Zahl der Besucher deutlich ___. | zugenommen | abgenommen, zugegeben, zugehört
sinken | zurückgehen | Die Kosten sind zurückgegangen. | Weniger werden, ruhig und sachlich. | Letztes Jahr waren es 500, heute 300: Die Zahl ist ___. | zurückgegangen | angestiegen, zurückgekehrt, gewachsen
gleich bleiben | stagnieren | Der Umsatz stagniert seit zwei Jahren. | Leicht negativ: Es geht nicht voran. | Seit drei Jahren wächst nichts mehr, der Umsatz ___. | stagniert | explodiert, klettert, studiert
mehr als | über | Über 60 Prozent stimmten zu. | Kürzer, direkt vor der Zahl. | Mit 61 Prozent war ___ die Hälfte dafür. | über | knapp, weniger als, exakt
fast die Hälfte | knapp | Knapp die Hälfte war dagegen. | Etwas weniger als die genannte Zahl. | 49 von 100 Leuten, also ___ die Hälfte, waren dagegen. | knapp | genau, mehr als, weit über
die meisten | der Großteil | Der Großteil der Befragten ist unter 30. | Viel mehr als die Hälfte. | 85 Prozent sind unter 30, also der ___ der Befragten. | Großteil | Bruchteil, Nachteil, Vorteil
sehr wenige | eine Minderheit | Nur eine Minderheit liest Zeitung. | Weniger als die Hälfte. | Nur 8 Prozent stimmten dagegen, sie waren in der ___. | Minderheit | Mehrheit, Überzahl, Gesamtheit
verdoppeln | auf das Doppelte steigern | Wir haben den Umsatz auf das Doppelte gesteigert. | Aus 100 werden 200. | Von 50 auf 100 Kunden: Wir haben die Zahl auf das ___ gesteigert. | Doppelte | Dreifache, Halbe, Zehnfache
ungefähr gleich | vergleichbar | Die Ergebnisse sind vergleichbar. | Ähnlich genug, um sie nebeneinanderzustellen. | Beide Gruppen hatten 70 Punkte, die Leistungen sind ___. | vergleichbar | gegensätzlich, unvereinbar, grundverschieden
insgesamt | alles in allem | Alles in allem war es ein gutes Jahr. | Alles zusammen betrachtet. | Es gab kleine Probleme, aber alles in ___ war es ein gutes Jahr. | allem | einigem, nichts, wenigem
`],
];

const list = s => (s ? s.split(',').map(x => x.trim()).filter(Boolean) : []);

export const SYN = PACKS.map(([id, titel, gruppe, text]) => ({
  id, titel, gruppe,
  worte: text.trim().split('\n').map((line, i) => {
    const [w, s, satz, info, luecke, form, falsch, auch] = line.split('|').map(x => x.trim());
    return { id: `${id}-${i + 1}`, w, s, satz, info, luecke, form, falsch: list(falsch), auch: list(auch) };
  }),
}));

// The gap sentence as an exercise item (same shape as in drill.js). It is also the review card.
export const luecke = x => ({ t: 'c', id: x.id, s: x.luecke, o: [x.form, ...x.falsch], a: x.form, e: `<b>${x.s}</b> statt "${x.w}". ${x.info}` });

export const synItems = () => SYN.flatMap(p => p.worte.map(luecke));
