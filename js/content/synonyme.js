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
