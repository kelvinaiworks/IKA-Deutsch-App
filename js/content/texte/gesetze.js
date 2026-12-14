// Eponyme Gesetze: 10 Lesetexte. Format siehe js/content/texte.js.
export default [
  {
    id: 'ges-1', thema: 'gesetze', titel: 'Murphys Gesetz',
    text: `"Alles, was schiefgehen kann, wird auch schiefgehen." Diesen Satz kennt fast jeder. Er heißt Murphys Gesetz und klingt wie ein pessimistischer Witz. Seine Geschichte ist aber eher technisch.

Der Name geht auf Edward A. Murphy zurück, einen Ingenieur der US-Luftwaffe. 1949 arbeitete er auf der Edwards Air Force Base an Versuchen mit einem Raketenschlitten. Dabei wurde getestet, wie viel Beschleunigung ein Mensch aushält. Bei einem Test lieferten die Messgeräte keine Daten, weil ein Techniker alle Sensoren falsch herum eingebaut hatte. Murphy soll daraufhin gesagt haben: Wenn es zwei Wege gibt, etwas zu tun, und einer davon zu einer Katastrophe führt, dann wird jemand genau diesen Weg wählen. Wie der Satz genau lautete, ist allerdings nicht sicher überliefert.

Gemeint war ursprünglich kein Pessimismus, sondern eine Arbeitsregel für Ingenieure. Wer ein System baut, sollte jeden möglichen Fehler mitdenken und so konstruieren, dass man ihn gar nicht erst machen kann. Ein Stecker, der nur in eine Richtung passt, ist ein gutes Beispiel.

So verstanden ist Murphys Gesetz sehr nützlich, auch für Präsentationen. Wer davon ausgeht, dass der Beamer ausfällt, hat eine Kopie auf dem Handy dabei. Gute Vorbereitung heißt, das Schiefgehen schon vorher einzuplanen.`,
    fragen: [
      { f: 'Wer war Edward A. Murphy?', o: ['Ein Schriftsteller', 'Ein Ingenieur der US-Luftwaffe', 'Ein Komiker', 'Ein Politiker'], a: 1 },
      { f: 'Was war beim Test schiefgegangen?', o: ['Der Schlitten war zu schnell', 'Es regnete', 'Die Sensoren waren falsch herum eingebaut', 'Der Pilot war krank'], a: 2 },
      { f: 'Wie war das Gesetz ursprünglich gemeint?', o: ['Als Arbeitsregel, jeden möglichen Fehler mitzudenken', 'Als Witz über Pech', 'Als Gesetz im Parlament', 'Als Wettervorhersage'], a: 0 },
    ],
    begriffe: [
      { wort: 'schiefgehen', erkl: 'Nicht so klappen wie geplant.' },
      { wort: 'die Beschleunigung', erkl: 'Wie schnell etwas seine Geschwindigkeit erhöht.' },
      { wort: 'überliefert', erkl: 'Von früher bis heute weitergegeben.' },
    ],
    quellen: [
      { name: 'Wikipedia: Murphys Gesetz', url: 'https://de.wikipedia.org/wiki/Murphys_Gesetz' },
    ],
  },
  {
    id: 'ges-2', thema: 'gesetze', titel: 'Das Parkinsonsche Gesetz',
    text: `Haben Sie schon einmal bemerkt, dass eine Aufgabe genau so lange dauert, wie man Zeit dafür hat? Wer eine Woche für eine Präsentation hat, braucht eine Woche. Wer nur einen Tag hat, schafft es oft auch an einem Tag. Dieses Phänomen heißt Parkinsonsches Gesetz.

Formuliert hat es der britische Historiker Cyril Northcote Parkinson 1955 in einem humorvollen Artikel für die Zeitschrift The Economist. Sein erster Satz lautet sinngemäß: Arbeit dehnt sich in genau dem Maß aus, wie Zeit für ihre Erledigung zur Verfügung steht. Als Beispiel nannte er eine ältere Dame, die einen ganzen Tag braucht, um eine Postkarte zu schreiben und abzuschicken. Ein beschäftigter Mensch erledigt dasselbe in drei Minuten.

Eigentlich wollte Parkinson damit die britische Verwaltung kritisieren. Er hatte beobachtet, dass die Zahl der Beamten in der Marine wuchs, obwohl die Zahl der Schiffe stark sank. Beamte, so seine bissige Erklärung, schaffen sich gegenseitig Arbeit.

Für die eigene Arbeit ist das Gesetz ein praktischer Hinweis. Kurze, klare Fristen helfen gegen das Aufschieben. Statt "bis Ende des Monats" lieber "bis Donnerstag, 12 Uhr". Auch Meetings werden oft kürzer und besser, wenn man sie auf 25 statt 60 Minuten ansetzt.`,
    fragen: [
      { f: 'Was besagt das Parkinsonsche Gesetz?', o: ['Arbeit dehnt sich auf die verfügbare Zeit aus', 'Mehr Zeit macht Arbeit besser', 'Beamte arbeiten schnell', 'Postkarten sind altmodisch'], a: 0 },
      { f: 'Was beobachtete Parkinson in der Marine?', o: ['Es gab mehr Schiffe und weniger Beamte', 'Es gab weniger Schiffe, aber mehr Beamte', 'Alles blieb gleich', 'Die Marine wurde abgeschafft'], a: 1 },
      { f: 'Welchen praktischen Tipp gibt der Text?', o: ['Möglichst lange Fristen setzen', 'Meetings auf 60 Minuten verlängern', 'Kurze, klare Fristen setzen', 'Nie Fristen setzen'], a: 2 },
    ],
    begriffe: [
      { wort: 'sich ausdehnen', erkl: 'Größer werden und mehr Platz einnehmen.' },
      { wort: 'die Frist', erkl: 'Ein Zeitpunkt, bis zu dem etwas erledigt sein muss.' },
      { wort: 'aufschieben', erkl: 'Etwas auf später verschieben, statt es jetzt zu tun.' },
    ],
    quellen: [
      { name: 'Wikipedia: Parkinsonsche Gesetze', url: 'https://de.wikipedia.org/wiki/Parkinsonsche_Gesetze' },
    ],
  },
  {
    id: 'ges-3', thema: 'gesetze', titel: 'Das Pareto-Prinzip',
    text: `Oft bringen wenige Dinge den größten Teil des Ergebnisses. Diese Beobachtung ist als Pareto-Prinzip oder 80-zu-20-Regel bekannt. Sie besagt grob: 80 Prozent der Wirkung entstehen durch 20 Prozent des Aufwands.

Benannt ist das Prinzip nach dem italienischen Ökonomen Vilfredo Pareto. Ende des 19. Jahrhunderts stellte er fest, dass in Italien etwa 80 Prozent des Bodens rund 20 Prozent der Bevölkerung gehörten. Ähnliche Verteilungen fand er auch in anderen Ländern. Den Namen "Pareto-Prinzip" gab der Idee aber erst Jahrzehnte später der Qualitätsexperte Joseph Juran. Er bemerkte, dass die meisten Fehler in der Produktion auf wenige Ursachen zurückgehen.

Heute findet man das Muster an vielen Stellen. Ein großer Teil des Umsatzes kommt oft von wenigen Kunden. Die meisten Beschwerden betreffen oft nur wenige Probleme. Und beim Sprachenlernen decken die häufigsten Wörter einen großen Teil normaler Texte ab.

Wichtig ist: Die Zahlen 80 und 20 sind keine Naturkonstante. Manchmal ist es 90 zu 10, manchmal 70 zu 30. Der Kern ist die ungleiche Verteilung. Für die Praxis heißt das: Erst herausfinden, welche wenigen Dinge am meisten bewirken, und dort die Energie hineinstecken, statt alles gleich wichtig zu behandeln.`,
    fragen: [
      { f: 'Was stellte Pareto in Italien fest?', o: ['Alle besaßen gleich viel Boden', 'Etwa 80 Prozent des Bodens gehörten rund 20 Prozent der Bevölkerung', 'Die Hälfte des Bodens war leer', 'Der Staat besaß alles'], a: 1 },
      { f: 'Wer gab dem Prinzip seinen Namen?', o: ['Joseph Juran', 'Vilfredo Pareto selbst', 'Adam Smith', 'Ein italienischer König'], a: 0 },
      { f: 'Was ist laut Text der Kern des Prinzips?', o: ['Die genauen Zahlen 80 und 20', 'Dass alles gleich wichtig ist', 'Dass nur Kunden zählen', 'Die ungleiche Verteilung'], a: 3 },
    ],
    begriffe: [
      { wort: 'der Aufwand', erkl: 'Die Mühe, Zeit oder das Geld, das man für etwas einsetzt.' },
      { wort: 'die Verteilung', erkl: 'Wie etwas auf verschiedene Personen oder Teile aufgeteilt ist.' },
      { wort: 'die Ursache', erkl: 'Der Grund, warum etwas passiert.' },
    ],
    quellen: [
      { name: 'Wikipedia: Paretoprinzip', url: 'https://de.wikipedia.org/wiki/Paretoprinzip' },
    ],
  },
  {
    id: 'ges-4', thema: 'gesetze', titel: 'Das Mooresche Gesetz',
    text: `Ein Smartphone von heute ist leistungsfähiger als die Großrechner, mit denen die NASA in den 1960er-Jahren zum Mond flog. Ein Grund dafür hat einen Namen: das Mooresche Gesetz.

1965 schrieb Gordon Moore, damals Forschungschef bei einer Halbleiterfirma, einen kurzen Artikel. Darin beobachtete er, dass sich die Zahl der Bauteile auf einem Computerchip ungefähr jedes Jahr verdoppelte. Er sagte voraus, dass das noch mindestens zehn Jahre so weitergehen würde. 1975 korrigierte er seine Prognose auf eine Verdopplung etwa alle zwei Jahre. Drei Jahre nach dem ersten Artikel gründete Moore gemeinsam mit Robert Noyce die Firma Intel.

Streng genommen ist das Mooresche Gesetz kein Naturgesetz, sondern eine Beobachtung und ein Ziel. Die Chipindustrie richtete ihre Planung jahrzehntelang danach aus und sorgte so selbst dafür, dass die Vorhersage eintraf. Das Ergebnis war ein gewaltiger Fortschritt: Computer wurden immer kleiner, schneller und billiger.

Inzwischen stößt die Entwicklung an physikalische Grenzen, weil die Bauteile nur noch wenige Atome groß sind. Viele Fachleute sagen, das Gesetz verlangsame sich. Für die Rechenleistung insgesamt gilt das aber nicht unbedingt. Spezialchips, wie sie für künstliche Intelligenz genutzt werden, sorgen weiter für große Sprünge.`,
    fragen: [
      { f: 'Was beobachtete Moore 1965?', o: ['Computer wurden teurer', 'Die Zahl der Bauteile auf einem Chip verdoppelte sich etwa jedes Jahr', 'Die NASA brauchte neue Rechner', 'Chips wurden größer'], a: 1 },
      { f: 'Welche Firma gründete Moore mit?', o: ['Apple', 'IBM', 'Intel', 'Microsoft'], a: 2 },
      { f: 'Warum ist das Gesetz kein Naturgesetz?', o: ['Es ist eine Beobachtung und ein Ziel, nach dem die Industrie plante', 'Es wurde nie überprüft', 'Es gilt nur in Amerika', 'Moore hat es zurückgenommen'], a: 0 },
    ],
    begriffe: [
      { wort: 'der Halbleiter', erkl: 'Ein Material, aus dem Computerchips gebaut werden.' },
      { wort: 'die Prognose', erkl: 'Eine Vorhersage für die Zukunft.' },
      { wort: 'sich verdoppeln', erkl: 'Doppelt so groß oder doppelt so viel werden.' },
    ],
    quellen: [
      { name: 'Wikipedia: Mooresches Gesetz', url: 'https://de.wikipedia.org/wiki/Mooresches_Gesetz' },
    ],
  },
  {
    id: 'ges-5', thema: 'gesetze', titel: 'Goodharts Gesetz',
    text: `"Wenn eine Kennzahl zum Ziel wird, hört sie auf, eine gute Kennzahl zu sein." So lautet eine bekannte Fassung von Goodharts Gesetz. Es geht auf den britischen Ökonomen Charles Goodhart zurück, der es 1975 im Zusammenhang mit der Geldpolitik formulierte. Die heute verbreitete, kurze Form stammt von der Anthropologin Marilyn Strathern.

Die Idee ist einfach. Eine Zahl misst etwas, das uns wichtig ist. Sobald Menschen aber nach dieser Zahl belohnt werden, versuchen sie, die Zahl zu verbessern, und nicht unbedingt die Sache dahinter.

Ein berühmtes Beispiel ist der sogenannte Kobra-Effekt. Die Geschichte erzählt, dass die britische Kolonialregierung in Indien eine Prämie für jede tote Kobra zahlte, um die Schlangenplage zu bekämpfen. Daraufhin begannen manche Menschen, Kobras zu züchten, um sie abzugeben. Als die Prämie gestrichen wurde, ließen die Züchter ihre Schlangen frei. Am Ende gab es mehr Kobras als vorher. Ob es genau so passiert ist, lässt sich nicht sicher belegen, aber das Muster ist vielfach dokumentiert.

Auch im Marketing begegnet uns das Gesetz. Wer nur nach Klicks bezahlt wird, produziert reißerische Überschriften. Die Klicks steigen, das Vertrauen sinkt. Gute Ziele kombinieren deshalb mehrere Kennzahlen und fragen immer: Was wollen wir eigentlich erreichen?`,
    fragen: [
      { f: 'Was passiert laut Goodhart, wenn eine Kennzahl zum Ziel wird?', o: ['Sie wird genauer', 'Sie hört auf, eine gute Kennzahl zu sein', 'Sie verschwindet', 'Alle arbeiten besser'], a: 1 },
      { f: 'Was geschah beim Kobra-Effekt?', o: ['Alle Kobras verschwanden', 'Die Regierung züchtete Kobras', 'Am Ende gab es mehr Kobras als vorher', 'Niemand wollte die Prämie'], a: 2 },
      { f: 'Was empfiehlt der Text für gute Ziele?', o: ['Mehrere Kennzahlen kombinieren und nach dem eigentlichen Ziel fragen', 'Nur Klicks zählen', 'Gar keine Zahlen verwenden', 'Prämien verdoppeln'], a: 0 },
    ],
    begriffe: [
      { wort: 'die Kennzahl', erkl: 'Eine Zahl, mit der man etwas misst, zum Beispiel Umsatz oder Klicks.' },
      { wort: 'die Prämie', erkl: 'Eine Belohnung in Geld für eine bestimmte Leistung.' },
      { wort: 'reißerisch', erkl: 'Übertrieben aufregend, um Aufmerksamkeit zu bekommen.' },
    ],
    quellen: [
      { name: 'Wikipedia: Goodharts Gesetz', url: 'https://de.wikipedia.org/wiki/Goodharts_Gesetz' },
      { name: 'Wikipedia: Kobra-Effekt', url: 'https://de.wikipedia.org/wiki/Kobra-Effekt' },
    ],
  },
  {
    id: 'ges-6', thema: 'gesetze', titel: 'Hanlons Rasiermesser',
    text: `Ein Kollege antwortet nicht auf Ihre Mail. Ein Kunde schickt die Unterlagen zu spät. Schnell denkt man: Der will mich ärgern. Eine alte Faustregel rät hier zur Vorsicht. Sie heißt Hanlons Rasiermesser und lautet: Schreibe nichts der Böswilligkeit zu, was sich ebenso gut durch Dummheit erklären lässt.

Der Name geht auf Robert J. Hanlon zurück. Er schickte den Satz 1980 für ein Buch mit Variationen von Murphys Gesetz ein. Ähnliche Gedanken gab es aber schon viel früher, zum Beispiel bei Goethe. In "Die Leiden des jungen Werthers" heißt es sinngemäß, dass Missverständnisse und Trägheit mehr Unheil in der Welt anrichten als List und Bosheit.

Als Rasiermesser bezeichnet man in der Philosophie eine Denkregel, mit der man unwahrscheinliche Erklärungen "abschneidet". Hanlons Version ist besonders alltagstauglich. Man könnte das Wort "Dummheit" auch freundlicher ersetzen: durch Stress, Vergesslichkeit oder ein Missverständnis.

Der Nutzen ist groß. Wer hinter jedem Fehler eine böse Absicht vermutet, reagiert schnell gereizt und beschädigt Beziehungen. Wer zuerst die harmlose Erklärung prüft, bleibt ruhig und lösungsorientiert. Das heißt nicht, naiv zu sein. Wiederholt sich ein Verhalten immer wieder, darf man genauer hinschauen.`,
    fragen: [
      { f: 'Was rät Hanlons Rasiermesser?', o: ['Immer Böswilligkeit annehmen', 'Nichts der Böswilligkeit zuschreiben, was sich durch Dummheit erklären lässt', 'Niemandem vertrauen', 'Fehler ignorieren'], a: 1 },
      { f: 'Welcher Dichter hatte schon einen ähnlichen Gedanken?', o: ['Schiller', 'Goethe', 'Shakespeare', 'Kafka'], a: 1 },
      { f: 'Wann darf man laut Text genauer hinschauen?', o: ['Nie', 'Beim ersten Fehler', 'Wenn sich ein Verhalten immer wieder wiederholt', 'Nur am Montag'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Böswilligkeit', erkl: 'Die Absicht, jemandem zu schaden.' },
      { wort: 'die Faustregel', erkl: 'Eine einfache Regel, die meistens stimmt.' },
      { wort: 'gereizt', erkl: 'Schnell verärgert und nervös.' },
    ],
    quellen: [
      { name: 'Wikipedia: Hanlons Rasiermesser', url: 'https://de.wikipedia.org/wiki/Hanlons_Rasiermesser' },
    ],
  },
  {
    id: 'ges-7', thema: 'gesetze', titel: 'Ockhams Rasiermesser',
    text: `Wenn es für eine Sache mehrere Erklärungen gibt, welche sollte man bevorzugen? Eine alte Regel gibt eine klare Antwort: die einfachste. Sie heißt Ockhams Rasiermesser.

Benannt ist sie nach Wilhelm von Ockham, einem englischen Mönch und Philosophen aus dem 14. Jahrhundert. Er vertrat den Grundsatz, dass man nicht mehr Annahmen machen sollte als nötig. Die bekannte lateinische Formulierung, man solle Dinge nicht ohne Not vermehren, stammt allerdings nicht wörtlich von ihm, sondern wurde ihm später zugeschrieben. Das Bild des Rasiermessers bedeutet: Überflüssige Annahmen werden weggeschnitten.

Ein Beispiel aus dem Alltag: Der Rasen ist am Morgen nass. Entweder hat es nachts geregnet, oder ein Nachbar hat heimlich den Garten bewässert und danach alle Spuren beseitigt. Beides ist möglich. Die erste Erklärung braucht aber viel weniger zusätzliche Annahmen und ist deshalb vorzuziehen.

In der Wissenschaft ist das Prinzip ein wichtiges Werkzeug. Es hilft, zwischen Theorien zu wählen, die dieselben Beobachtungen erklären. Wichtig ist aber auch die Grenze: Die einfachste Erklärung ist nicht automatisch richtig. Sie ist nur der beste Ausgangspunkt. Wenn neue Daten dagegen sprechen, muss man bereit sein, eine kompliziertere Erklärung anzunehmen.`,
    fragen: [
      { f: 'Welche Erklärung sollte man laut Ockhams Rasiermesser bevorzugen?', o: ['Die spannendste', 'Die einfachste mit den wenigsten Annahmen', 'Die älteste', 'Die komplizierteste'], a: 1 },
      { f: 'Wer war Wilhelm von Ockham?', o: ['Ein englischer Mönch und Philosoph', 'Ein römischer Kaiser', 'Ein moderner Physiker', 'Ein Friseur'], a: 0 },
      { f: 'Welche Grenze nennt der Text?', o: ['Das Prinzip gilt nur im Garten', 'Es gibt keine Grenze', 'Die einfachste Erklärung ist nicht automatisch richtig', 'Man darf nie neue Daten beachten'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Annahme', erkl: 'Etwas, das man für wahr hält, ohne es sicher zu wissen.' },
      { wort: 'überflüssig', erkl: 'Nicht nötig, zu viel.' },
      { wort: 'der Ausgangspunkt', erkl: 'Die Stelle, von der aus man startet.' },
    ],
    quellen: [
      { name: 'Wikipedia: Ockhams Rasiermesser', url: 'https://de.wikipedia.org/wiki/Ockhams_Rasiermesser' },
    ],
  },
  {
    id: 'ges-8', thema: 'gesetze', titel: 'Das Peter-Prinzip',
    text: `In vielen Firmen wird befördert, wer in seiner aktuellen Position gute Arbeit leistet. Das klingt fair. Der kanadische Pädagoge Laurence J. Peter sah darin aber ein Problem. Er beschrieb es 1969 in seinem Buch "Das Peter-Prinzip".

Seine These lautet: In einer Hierarchie neigt jeder Beschäftigte dazu, bis zu seiner Stufe der Unfähigkeit aufzusteigen. Ein Beispiel: Eine hervorragende Verkäuferin wird zur Teamleiterin befördert. Dort braucht sie ganz andere Fähigkeiten, etwa Menschen zu führen und Konflikte zu lösen. Ist sie auch darin gut, steigt sie weiter auf. Irgendwann erreicht sie eine Position, die sie nicht mehr gut ausfüllt. Dort bleibt sie stecken, weil sie nicht mehr befördert wird. Nach Peters Logik wird so mit der Zeit jede Position von jemandem besetzt, der für sie nicht geeignet ist.

Peter schrieb sein Buch mit viel Humor, doch die Grundidee wurde später ernsthaft untersucht. Eine Studie aus dem Jahr 2018 mit Daten aus über 200 Firmen fand tatsächlich Hinweise: Die besten Verkäufer wurden häufiger befördert, waren danach aber oft schwächere Führungskräfte.

Was hilft dagegen? Firmen können Beförderungen an den Fähigkeiten für die neue Rolle ausrichten. Und sie können Fachleuten Karrierewege anbieten, auf denen sie mehr verdienen, ohne Chef werden zu müssen.`,
    fragen: [
      { f: 'Was besagt das Peter-Prinzip?', o: ['Jeder steigt bis zu seiner Stufe der Unfähigkeit auf', 'Nur die Besten werden Chef', 'Beförderungen sind immer fair', 'Niemand will befördert werden'], a: 0 },
      { f: 'Warum bleibt man laut Peter auf einer Stufe stecken?', o: ['Weil man kündigt', 'Weil man dort nicht mehr gut ist und nicht weiter befördert wird', 'Weil die Firma schließt', 'Weil man zu viel verdient'], a: 1 },
      { f: 'Was fand die Studie von 2018?', o: ['Das Prinzip stimmt gar nicht', 'Verkäufer werden nie befördert', 'Die besten Verkäufer wurden oft schwächere Führungskräfte', 'Alle Chefs sind hervorragend'], a: 2 },
    ],
    begriffe: [
      { wort: 'befördern', erkl: 'Jemandem eine höhere Position im Beruf geben.' },
      { wort: 'die Hierarchie', erkl: 'Eine Ordnung mit verschiedenen Stufen von oben nach unten.' },
      { wort: 'die Führungskraft', erkl: 'Eine Person, die ein Team leitet.' },
    ],
    quellen: [
      { name: 'Wikipedia: Peter-Prinzip', url: 'https://de.wikipedia.org/wiki/Peter-Prinzip' },
      { name: 'Benson, Li & Shue (2019), Promotions and the Peter Principle', url: 'https://doi.org/10.1093/qje/qjz022' },
    ],
  },
  {
    id: 'ges-9', thema: 'gesetze', titel: 'Hofstadters Gesetz',
    text: `Ein Projekt soll zwei Wochen dauern. Am Ende sind es fünf. Wer schon einmal eine Wohnung renoviert, eine Abschlussarbeit geschrieben oder eine Webseite gebaut hat, kennt das. Der amerikanische Wissenschaftler Douglas Hofstadter hat dieses Phänomen in einen witzigen Satz gefasst.

In seinem Buch "Gödel, Escher, Bach" von 1979 formulierte er Hofstadters Gesetz: Es dauert immer länger, als man erwartet, selbst wenn man Hofstadters Gesetz berücksichtigt. Der Witz liegt im zweiten Teil. Selbst wer weiß, dass er zu optimistisch plant, und deshalb mehr Zeit einrechnet, unterschätzt die Dauer trotzdem.

Die Psychologie kennt dafür einen Fachbegriff: den Planungsfehlschluss. Daniel Kahneman und Amos Tversky beschrieben ihn 1979. Menschen stellen sich bei der Planung vor, wie alles glatt läuft. Krankheiten, Rückfragen oder technische Probleme kommen in diesem Bild nicht vor. In einer bekannten Studie sollten Studierende schätzen, wann sie ihre Abschlussarbeit fertig haben. Weniger als die Hälfte schaffte es bis zu ihrer eigenen Schätzung.

Ein guter Gegentrick ist der Blick von außen. Statt zu fragen "Wie lange brauche ich dafür?", fragt man: "Wie lange haben ähnliche Projekte früher tatsächlich gedauert?" Für Agenturen ist das Gold wert. Wer Angebote auf echten Erfahrungswerten aufbaut, statt auf Hoffnung, hält seine Termine.`,
    fragen: [
      { f: 'Worin liegt der Witz von Hofstadters Gesetz?', o: ['Es gilt nur für Bücher', 'Man unterschätzt die Dauer selbst dann, wenn man das Gesetz berücksichtigt', 'Projekte dauern immer kürzer', 'Es ist ein Rechenfehler'], a: 1 },
      { f: 'Wie heißt das psychologische Fachwort dafür?', o: ['Planungsfehlschluss', 'Ankereffekt', 'Bestätigungsfehler', 'Flow'], a: 0 },
      { f: 'Welchen Gegentrick empfiehlt der Text?', o: ['Gar nicht mehr planen', 'Doppelt so schnell arbeiten', 'Fragen, wie lange ähnliche Projekte früher tatsächlich dauerten', 'Nur kleine Projekte annehmen'], a: 2 },
    ],
    begriffe: [
      { wort: 'unterschätzen', erkl: 'Etwas für kleiner oder leichter halten, als es ist.' },
      { wort: 'berücksichtigen', erkl: 'Etwas beachten und mit einplanen.' },
      { wort: 'der Erfahrungswert', erkl: 'Eine Zahl oder ein Wissen aus früheren Erlebnissen.' },
    ],
    quellen: [
      { name: 'Wikipedia (englisch): Hofstadter\'s law', url: 'https://en.wikipedia.org/wiki/Hofstadter%27s_law' },
      { name: 'Wikipedia: Planungsfehlschluss', url: 'https://de.wikipedia.org/wiki/Planungsfehlschluss' },
    ],
  },
  {
    id: 'ges-10', thema: 'gesetze', titel: 'Der Streisand-Effekt',
    text: `Wer versucht, eine Information zu verstecken, macht sie manchmal erst richtig bekannt. Dieses Phänomen heißt Streisand-Effekt. Benannt ist es nach der amerikanischen Sängerin und Schauspielerin Barbra Streisand.

2003 fotografierte ein Projekt die gesamte Küste Kaliforniens aus der Luft, um die Erosion zu dokumentieren. Auf einem der rund 12.000 Fotos war auch Streisands Villa in Malibu zu sehen. Die Sängerin verklagte den Fotografen auf 50 Millionen Dollar, weil sie ihre Privatsphäre verletzt sah. Bis dahin war das Bild nur sechsmal heruntergeladen worden, zwei davon durch ihre eigenen Anwälte.

Dann berichteten die Medien über die Klage. Innerhalb eines Monats besuchten über 400.000 Menschen die Seite, um das Foto zu sehen. Die Klage selbst wurde abgewiesen. Zwei Jahre später erfand der Blogger Mike Masnick den Begriff Streisand-Effekt.

Für Unternehmen ist das eine wichtige Lektion. Wer auf eine schlechte Bewertung mit einer Abmahnung reagiert oder kritische Kommentare massenhaft löscht, riskiert, dass erst recht alle darüber sprechen. Gerade im Internet, wo sich Kopien schnell verbreiten, ist Verstecken selten erfolgreich. Meist ist eine offene, ruhige Antwort die bessere Strategie. Sie zeigt Souveränität und nimmt der Geschichte ihren Reiz.`,
    fragen: [
      { f: 'Warum wurde die Küste Kaliforniens fotografiert?', o: ['Für einen Film', 'Um die Erosion zu dokumentieren', 'Um Villen zu verkaufen', 'Für Touristen'], a: 1 },
      { f: 'Wie oft war das Foto vor der Klage heruntergeladen worden?', o: ['400.000 Mal', 'Nie', 'Sechsmal', 'Eine Million Mal'], a: 2 },
      { f: 'Was empfiehlt der Text Unternehmen bei Kritik?', o: ['Eine offene, ruhige Antwort', 'Alle Kommentare löschen', 'Sofort klagen', 'Das Internet meiden'], a: 0 },
    ],
    begriffe: [
      { wort: 'verklagen', erkl: 'Jemanden vor Gericht bringen.' },
      { wort: 'die Privatsphäre', erkl: 'Der persönliche Bereich, der andere nichts angeht.' },
      { wort: 'die Souveränität', erkl: 'Ruhige Sicherheit und Überlegenheit im Auftreten.' },
    ],
    quellen: [
      { name: 'Wikipedia: Streisand-Effekt', url: 'https://de.wikipedia.org/wiki/Streisand-Effekt' },
    ],
  },
];
