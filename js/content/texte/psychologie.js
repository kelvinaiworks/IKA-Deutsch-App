// Psychologie: 10 Lesetexte. Format siehe js/content/texte.js.
export default [
  {
    id: 'psy-1', thema: 'psychologie', titel: 'Der Dunning-Kruger-Effekt',
    text: `Wer wenig über ein Thema weiß, schätzt sein Können oft zu hoch ein. Diesen Befund beschrieben die Psychologen Justin Kruger und David Dunning 1999 an der Cornell University. Er ist heute als Dunning-Kruger-Effekt bekannt.

In ihren Studien lösten Studierende Aufgaben zu Logik, Grammatik und Humor. Danach sollten sie einschätzen, wie gut sie im Vergleich zu den anderen abgeschnitten hatten. Die schwächsten Teilnehmer lagen tatsächlich im unteren Viertel. Sie glaubten aber, besser als der Durchschnitt zu sein. Die Forscher erklärten das so: Um eine Leistung zu beurteilen, braucht man genau das Wissen, das einem fehlt.

Interessant ist auch die andere Seite. Sehr gute Teilnehmer unterschätzten sich leicht, weil sie annahmen, die Aufgaben seien für alle einfach.

Der Effekt ist allerdings umstritten. Ein Teil davon lässt sich statistisch erklären: Wer extrem schlecht abschneidet, kann sich kaum noch schlechter einschätzen, nur besser. Trotzdem bleibt eine nützliche Lehre. Wer etwas Neues lernt, sollte sich regelmäßig von außen Rückmeldung holen, statt sich nur auf sein Gefühl zu verlassen.`,
    fragen: [
      { f: 'Wer schätzte sich in den Studien am stärksten falsch ein?', o: ['Die schwächsten Teilnehmer', 'Die besten Teilnehmer', 'Die Professoren', 'Alle gleich stark'], a: 0 },
      { f: 'Wie erklärten die Forscher den Effekt?', o: ['Schwache Teilnehmer waren müde', 'Zum Beurteilen braucht man das fehlende Wissen', 'Die Aufgaben waren unfair', 'Die Teilnehmer wollten angeben'], a: 1 },
      { f: 'Welche Lehre zieht der Text?', o: ['Nie neue Dinge lernen', 'Nur auf das eigene Gefühl hören', 'Sich regelmäßig Rückmeldung von außen holen', 'Tests vermeiden'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Selbsteinschätzung', erkl: 'Wie gut man sich selbst und sein Können bewertet.' },
      { wort: 'umstritten', erkl: 'Fachleute sind sich darüber nicht einig.' },
      { wort: 'die Rückmeldung', erkl: 'Eine Antwort von anderen darauf, wie gut man etwas gemacht hat.' },
    ],
    quellen: [
      { name: 'Wikipedia: Dunning-Kruger-Effekt', url: 'https://de.wikipedia.org/wiki/Dunning-Kruger-Effekt' },
      { name: 'Kruger & Dunning (1999), Originalstudie', url: 'https://doi.org/10.1037/0022-3514.77.6.1121' },
    ],
  },
  {
    id: 'psy-2', thema: 'psychologie', titel: 'Der Bestätigungsfehler',
    text: `Menschen suchen bevorzugt nach Informationen, die ihre Meinung bestätigen. Was nicht ins Bild passt, übersehen sie oder bewerten es als unwichtig. Fachleute nennen das den Bestätigungsfehler, auf Englisch Confirmation Bias.

Ein bekanntes Experiment stammt von dem britischen Psychologen Peter Wason aus dem Jahr 1960. Die Teilnehmer bekamen die Zahlenfolge 2, 4, 6 und sollten die Regel dahinter finden. Dazu durften sie eigene Zahlenfolgen vorschlagen und erfuhren, ob diese zur Regel passten. Die meisten dachten an "gerade Zahlen, jeweils plus zwei" und testeten nur Folgen wie 8, 10, 12. Die Antwort war immer ja, und sie fühlten sich bestätigt. Die echte Regel war viel einfacher: irgendeine aufsteigende Zahlenfolge. Wer sie finden wollte, hätte gezielt Folgen testen müssen, die seiner Vermutung widersprechen.

Im Alltag zeigt sich der Fehler überall. Wir lesen eher Nachrichten, die zu unserer Meinung passen. Im Beruf halten wir an einer Idee fest, weil wir nur die guten Zahlen sehen.

Ein einfaches Gegenmittel ist die Frage: Was müsste passieren, damit ich falschliege? Wer aktiv nach Gegenbeweisen sucht, entscheidet meist besser.`,
    fragen: [
      { f: 'Was war die echte Regel in Wasons Experiment?', o: ['Gerade Zahlen, jeweils plus zwei', 'Irgendeine aufsteigende Zahlenfolge', 'Nur Zahlen unter zehn', 'Ungerade Zahlen'], a: 1 },
      { f: 'Warum fanden die meisten Teilnehmer die Regel nicht?', o: ['Sie testeten nur Folgen, die ihre Vermutung bestätigten', 'Sie hatten zu wenig Zeit', 'Sie konnten nicht rechnen', 'Die Regel wurde nie verraten'], a: 0 },
      { f: 'Welches Gegenmittel nennt der Text?', o: ['Mehr Nachrichten lesen', 'Schneller entscheiden', 'Fragen, was passieren müsste, damit man falschliegt', 'Nur auf Zahlen achten'], a: 2 },
    ],
    begriffe: [
      { wort: 'bestätigen', erkl: 'Zeigen, dass etwas richtig ist.' },
      { wort: 'die Vermutung', erkl: 'Eine Idee, die man für wahr hält, aber noch nicht bewiesen hat.' },
      { wort: 'der Gegenbeweis', erkl: 'Ein Hinweis, der zeigt, dass eine Annahme falsch ist.' },
    ],
    quellen: [
      { name: 'Wikipedia: Bestätigungsfehler', url: 'https://de.wikipedia.org/wiki/Best%C3%A4tigungsfehler' },
      { name: 'Wason (1960), 2-4-6-Aufgabe', url: 'https://doi.org/10.1080/17470216008416717' },
    ],
  },
  {
    id: 'psy-3', thema: 'psychologie', titel: 'Der Ankereffekt',
    text: `Eine zufällige Zahl kann unser Urteil verändern, obwohl sie mit der Frage nichts zu tun hat. Dieses Phänomen heißt Ankereffekt. Bekannt gemacht haben es die Psychologen Amos Tversky und Daniel Kahneman 1974.

In ihrem Versuch drehten die Teilnehmer ein Glücksrad, das heimlich so eingestellt war, dass es nur bei 10 oder 65 stehen blieb. Danach sollten sie schätzen, wie viel Prozent der afrikanischen Staaten Mitglied der Vereinten Nationen sind. Wer die 10 gesehen hatte, schätzte im Mittel 25 Prozent. Wer die 65 gesehen hatte, schätzte 45 Prozent. Die Zahl auf dem Rad war also zum Anker geworden, an dem sich die Schätzung festhielt.

Im Geschäftsleben ist der Effekt besonders wichtig. In Verhandlungen setzt das erste genannte Angebot oft den Rahmen für alles, was folgt. Ein hoher Listenpreis lässt einen Rabatt großzügig wirken. Auch Speisekarten nutzen den Trick: Ein sehr teures Gericht ganz oben lässt die anderen Preise günstiger erscheinen.

Wer den Effekt kennt, kann sich schützen. Bevor man eine Zahl hört, hilft es, sich eine eigene Schätzung zu überlegen. Und wer selbst verhandelt, sollte überlegen, ob er den ersten Anker setzen will.`,
    fragen: [
      { f: 'Welche Zahlen zeigte das Glücksrad?', o: ['1 oder 100', '10 oder 65', '25 oder 45', 'Jede beliebige Zahl'], a: 1 },
      { f: 'Was passierte mit den Schätzungen?', o: ['Sie waren alle gleich', 'Sie lagen immer richtig', 'Sie richteten sich nach der Zahl auf dem Rad', 'Die Teilnehmer verweigerten die Antwort'], a: 2 },
      { f: 'Wie kann man sich laut Text schützen?', o: ['Vorher eine eigene Schätzung überlegen', 'Nie verhandeln', 'Nur teure Gerichte bestellen', 'Glücksräder meiden'], a: 0 },
    ],
    begriffe: [
      { wort: 'der Anker', erkl: 'Hier: eine Zahl, an der sich eine Schätzung festhält.' },
      { wort: 'die Verhandlung', erkl: 'Ein Gespräch, in dem man sich über Preis oder Bedingungen einigt.' },
      { wort: 'der Rabatt', erkl: 'Ein Nachlass auf den Preis.' },
    ],
    quellen: [
      { name: 'Wikipedia: Ankereffekt', url: 'https://de.wikipedia.org/wiki/Ankereffekt' },
      { name: 'Tversky & Kahneman (1974), Science', url: 'https://doi.org/10.1126/science.185.4157.1124' },
    ],
  },
  {
    id: 'psy-4', thema: 'psychologie', titel: 'Verlustaversion: Warum Verluste mehr wehtun',
    text: `Stellen Sie sich vor, Sie finden 100 Euro. Am nächsten Tag verlieren Sie 100 Euro. Unterm Strich hat sich nichts verändert, trotzdem fühlt sich der Tag schlecht an. Der Grund: Verluste wiegen für uns schwerer als gleich große Gewinne. Diese Neigung heißt Verlustaversion.

Beschrieben haben sie Daniel Kahneman und Amos Tversky 1979 in ihrer Neuen Erwartungstheorie. Viele Studien zeigen seitdem, dass ein Verlust ungefähr doppelt so stark empfunden wird wie ein Gewinn derselben Größe. Kahneman erhielt für diese Forschung 2002 den Wirtschaftsnobelpreis.

Eng verwandt ist der Besitztumseffekt. In einem Experiment bekam die Hälfte der Studierenden eine Kaffeetasse geschenkt. Wer eine Tasse besaß, verlangte beim Verkauf etwa doppelt so viel, wie die anderen dafür zahlen wollten. Allein der Besitz machte die Tasse wertvoller.

Im Marketing wird das oft genutzt. Ein Angebot wirkt stärker, wenn es als drohender Verlust formuliert ist: "Sichern Sie sich den Rabatt, bevor er endet." Kostenlose Testphasen funktionieren ähnlich, denn was wir einmal haben, geben wir ungern wieder her. Wer das weiß, kann eigene Entscheidungen ruhiger prüfen: Würde ich das auch wollen, wenn es nicht um einen Verlust ginge?`,
    fragen: [
      { f: 'Wie stark wird ein Verlust ungefähr empfunden?', o: ['Halb so stark wie ein Gewinn', 'Genauso stark wie ein Gewinn', 'Etwa doppelt so stark wie ein Gewinn', 'Zehnmal so stark'], a: 2 },
      { f: 'Was zeigte das Experiment mit der Kaffeetasse?', o: ['Besitzer verlangten mehr Geld als andere zahlen wollten', 'Niemand wollte die Tasse', 'Kaffee macht glücklich', 'Studierende verkaufen gern'], a: 0 },
      { f: 'Wie nutzt Marketing die Verlustaversion?', o: ['Mit sehr niedrigen Preisen', 'Mit Angeboten, die als drohender Verlust formuliert sind', 'Mit langen Texten', 'Gar nicht'], a: 1 },
    ],
    begriffe: [
      { wort: 'die Verlustaversion', erkl: 'Die Neigung, Verluste stärker zu fühlen als Gewinne.' },
      { wort: 'der Besitztumseffekt', erkl: 'Dinge, die uns gehören, halten wir für wertvoller.' },
      { wort: 'die Testphase', erkl: 'Eine Zeit, in der man ein Produkt kostenlos ausprobieren kann.' },
    ],
    quellen: [
      { name: 'Wikipedia: Verlustaversion', url: 'https://de.wikipedia.org/wiki/Verlustaversion' },
      { name: 'Wikipedia: Besitztumseffekt', url: 'https://de.wikipedia.org/wiki/Besitztumseffekt' },
    ],
  },
  {
    id: 'psy-5', thema: 'psychologie', titel: 'Flow: Wenn die Zeit verfliegt',
    text: `Jeder kennt solche Momente: Man ist so vertieft in eine Aufgabe, dass man alles um sich herum vergisst. Plötzlich sind zwei Stunden vergangen. Der Psychologe Mihaly Csikszentmihalyi nannte diesen Zustand Flow.

Csikszentmihalyi befragte Künstler, Sportler, Chirurgen und Schachspieler. Viele beschrieben ihre besten Momente sehr ähnlich, nämlich wie ein Fließen. Daraus entstand das Wort Flow. In seinem Buch von 1990 beschreibt er, wann dieser Zustand entsteht.

Die wichtigste Bedingung ist die Balance zwischen Anforderung und Können. Ist eine Aufgabe zu leicht, wird uns langweilig. Ist sie zu schwer, bekommen wir Angst oder Stress. Flow entsteht genau dazwischen, wenn die Aufgabe uns fordert, aber nicht überfordert. Außerdem helfen ein klares Ziel und eine direkte Rückmeldung. Ein Kletterer sieht zum Beispiel sofort, ob sein Griff hält.

Für das Lernen ist das eine gute Nachricht. Wer im Flow lernt, bleibt länger dran und empfindet die Arbeit als Belohnung. Deshalb steigen gute Lernspiele langsam im Schwierigkeitsgrad. Und deshalb lohnt es sich, Ablenkungen wie das Handy wegzulegen. Flow braucht Zeit, um zu entstehen, und schon eine einzige Nachricht kann ihn beenden.`,
    fragen: [
      { f: 'Wann entsteht Flow laut Text?', o: ['Wenn die Aufgabe sehr leicht ist', 'Wenn Anforderung und Können im Gleichgewicht sind', 'Wenn man unter großem Druck steht', 'Nur beim Sport'], a: 1 },
      { f: 'Was passiert, wenn eine Aufgabe zu schwer ist?', o: ['Man bekommt Angst oder Stress', 'Man kommt sofort in den Flow', 'Man wird müde', 'Nichts'], a: 0 },
      { f: 'Warum soll man das Handy weglegen?', o: ['Weil es zu teuer ist', 'Weil Lernspiele verboten sind', 'Weil eine Nachricht den Flow beenden kann', 'Weil man es nicht braucht'], a: 2 },
    ],
    begriffe: [
      { wort: 'vertieft sein', erkl: 'Sich ganz auf eine Sache konzentrieren.' },
      { wort: 'die Anforderung', erkl: 'Was eine Aufgabe von einem verlangt.' },
      { wort: 'überfordern', erkl: 'Mehr verlangen, als jemand leisten kann.' },
    ],
    quellen: [
      { name: 'Wikipedia: Flow (Psychologie)', url: 'https://de.wikipedia.org/wiki/Flow_(Psychologie)' },
      { name: 'Wikipedia: Mihály Csíkszentmihályi', url: 'https://de.wikipedia.org/wiki/Mih%C3%A1ly_Cs%C3%ADkszentmih%C3%A1lyi' },
    ],
  },
  {
    id: 'psy-6', thema: 'psychologie', titel: 'Wie lange dauert es, eine Gewohnheit aufzubauen?',
    text: `Oft hört man, eine neue Gewohnheit brauche 21 Tage. Für diese Zahl gibt es aber keinen guten Beleg. Eine bekannte Studie aus London kommt zu einem anderen Ergebnis.

In einer 2010 veröffentlichten Studie baten die Psychologin Phillippa Lally und ihr Team rund 100 Freiwillige, sich eine neue Gewohnheit anzueignen. Manche wollten nach dem Frühstück ein Glas Wasser trinken, andere vor dem Abendessen joggen gehen. Jeden Tag gaben die Teilnehmer an, wie automatisch sich das Verhalten anfühlte. Im Mittel dauerte es 66 Tage, bis es fast von selbst lief. Die Spanne war jedoch riesig: von 18 bis 254 Tagen. Einfache Dinge wie Wasser trinken gingen schneller als anstrengender Sport.

Eine zweite Erkenntnis macht Mut. Wer einen einzelnen Tag ausließ, verlor dadurch kaum Fortschritt. Wichtig war, danach einfach weiterzumachen.

Hilfreich ist außerdem ein fester Auslöser. Eine Gewohnheit klebt besser, wenn sie immer zur gleichen Zeit oder nach der gleichen Handlung kommt, zum Beispiel direkt nach dem Zähneputzen. Für das tägliche Deutschlernen heißt das: Ein fester Zeitpunkt ist wichtiger als eine perfekte Serie. Und nach ungefähr zwei Monaten wird es leichter.`,
    fragen: [
      { f: 'Wie lange dauerte es in der Studie im Mittel?', o: ['21 Tage', '66 Tage', '254 Tage', 'Ein Jahr'], a: 1 },
      { f: 'Was passierte, wenn jemand einen Tag ausließ?', o: ['Er musste von vorne anfangen', 'Er verlor kaum Fortschritt', 'Er wurde aus der Studie genommen', 'Die Gewohnheit verschwand sofort'], a: 1 },
      { f: 'Was hilft laut Text, eine Gewohnheit aufzubauen?', o: ['Ein fester Auslöser', 'Möglichst viele neue Gewohnheiten gleichzeitig', 'Lange Pausen', 'Eine Belohnung in Geld'], a: 0 },
    ],
    begriffe: [
      { wort: 'sich etwas aneignen', erkl: 'Etwas lernen und zu einem Teil von sich machen.' },
      { wort: 'der Auslöser', erkl: 'Etwas, das eine Handlung startet.' },
      { wort: 'der Beleg', erkl: 'Ein Beweis oder eine Quelle, die etwas bestätigt.' },
    ],
    quellen: [
      { name: 'Lally u. a. (2010), European Journal of Social Psychology', url: 'https://doi.org/10.1002/ejsp.674' },
      { name: 'Wikipedia: Gewohnheit', url: 'https://de.wikipedia.org/wiki/Gewohnheit' },
    ],
  },
  {
    id: 'psy-7', thema: 'psychologie', titel: 'Die Vergessenskurve',
    text: `Warum vergessen wir so schnell, was wir gelernt haben? Diese Frage untersuchte der deutsche Psychologe Hermann Ebbinghaus schon im 19. Jahrhundert. 1885 veröffentlichte er sein Buch "Über das Gedächtnis".

Ebbinghaus machte die Versuche an sich selbst. Er lernte Listen mit sinnlosen Silben wie "BOK" oder "DAX" auswendig. So wollte er verhindern, dass Vorwissen das Ergebnis beeinflusst. Dann prüfte er nach unterschiedlichen Zeiten, wie viel er noch wusste. Das Ergebnis ist die berühmte Vergessenskurve: Am Anfang vergessen wir sehr schnell, schon in den ersten Stunden und Tagen geht viel verloren. Danach wird das Vergessen langsamer.

Ebbinghaus entdeckte auch, wie man dagegen arbeiten kann. Wiederholungen, die über mehrere Tage verteilt sind, wirken viel besser als viele Wiederholungen an einem einzigen Tag. Heute nennt man das den Verteilungseffekt.

Auf dieser Idee beruhen moderne Karteikarten-Systeme. Eine Karte, die man richtig beantwortet, kommt erst nach einigen Tagen wieder, dann nach einer Woche und später nach einem Monat. Genau so funktioniert die Wiederholung in dieser App. Ein kurzes Wiederholen jeden Tag ist deshalb wertvoller als stundenlanges Lernen kurz vor einer Prüfung.`,
    fragen: [
      { f: 'Warum lernte Ebbinghaus sinnlose Silben?', o: ['Weil sie leichter waren', 'Damit Vorwissen das Ergebnis nicht beeinflusst', 'Weil er keine Bücher hatte', 'Aus Spaß'], a: 1 },
      { f: 'Wann vergessen wir laut Vergessenskurve am schnellsten?', o: ['Nach einem Jahr', 'Gleichmäßig über die Zeit', 'In den ersten Stunden und Tagen', 'Nie'], a: 2 },
      { f: 'Was wirkt laut Text besser?', o: ['Wiederholungen über mehrere Tage verteilt', 'Viele Wiederholungen an einem Tag', 'Gar nicht wiederholen', 'Nur vor der Prüfung lernen'], a: 0 },
    ],
    begriffe: [
      { wort: 'die Silbe', erkl: 'Ein Teil eines Wortes, den man mit einem Mal spricht, zum Beispiel "Ge-dächt-nis".' },
      { wort: 'auswendig lernen', erkl: 'Etwas so lernen, dass man es ohne Vorlage weiß.' },
      { wort: 'der Verteilungseffekt', erkl: 'Verteiltes Lernen bleibt länger im Gedächtnis als Lernen am Stück.' },
    ],
    quellen: [
      { name: 'Wikipedia: Vergessenskurve', url: 'https://de.wikipedia.org/wiki/Vergessenskurve' },
      { name: 'Wikipedia: Hermann Ebbinghaus', url: 'https://de.wikipedia.org/wiki/Hermann_Ebbinghaus' },
    ],
  },
  {
    id: 'psy-8', thema: 'psychologie', titel: 'Kognitive Dissonanz',
    text: `Menschen mögen keine Widersprüche in ihrem Kopf. Wenn unser Handeln nicht zu unseren Überzeugungen passt, entsteht ein unangenehmes Gefühl. Der amerikanische Psychologe Leon Festinger nannte es 1957 kognitive Dissonanz.

Berühmt ist ein Experiment, das Festinger 1959 mit James Carlsmith durchführte. Die Teilnehmer erledigten eine Stunde lang eine extrem langweilige Aufgabe. Danach sollten sie dem nächsten Teilnehmer erzählen, die Aufgabe sei spannend gewesen. Eine Gruppe bekam dafür 20 Dollar, die andere nur 1 Dollar. Später fragte man alle, wie interessant sie die Aufgabe selbst fanden.

Überraschenderweise bewerteten die Teilnehmer mit 1 Dollar die Aufgabe deutlich besser. Die Erklärung: Wer 20 Dollar bekam, hatte einen guten Grund für die Lüge. Wer nur 1 Dollar bekam, hatte keinen. Um den Widerspruch aufzulösen, änderte er lieber seine Meinung und fand die Aufgabe im Nachhinein gar nicht so schlecht.

Im Alltag begegnet uns das oft. Nach einem teuren Kauf reden wir uns das Produkt schön. Raucher spielen die Gefahren herunter. Wer das Muster kennt, kann ehrlicher mit sich sein und sich fragen: Ändere ich gerade meine Meinung, nur damit ich mich besser fühle?`,
    fragen: [
      { f: 'Was ist kognitive Dissonanz?', o: ['Ein Gefühl der Freude', 'Ein unangenehmes Gefühl, wenn Handeln und Überzeugung nicht zusammenpassen', 'Eine Krankheit', 'Eine Lernmethode'], a: 1 },
      { f: 'Welche Gruppe fand die Aufgabe später interessanter?', o: ['Die Gruppe mit 20 Dollar', 'Beide gleich', 'Die Gruppe mit 1 Dollar', 'Keine von beiden'], a: 2 },
      { f: 'Welches Alltagsbeispiel nennt der Text?', o: ['Nach einem teuren Kauf redet man sich das Produkt schön', 'Man lernt lieber morgens', 'Man trinkt mehr Wasser', 'Man vergisst Namen'], a: 0 },
    ],
    begriffe: [
      { wort: 'die Überzeugung', erkl: 'Etwas, das man fest glaubt.' },
      { wort: 'der Widerspruch', erkl: 'Zwei Dinge, die nicht gleichzeitig wahr sein können.' },
      { wort: 'herunterspielen', erkl: 'Etwas als weniger wichtig oder gefährlich darstellen.' },
    ],
    quellen: [
      { name: 'Wikipedia: Kognitive Dissonanz', url: 'https://de.wikipedia.org/wiki/Kognitive_Dissonanz' },
      { name: 'Festinger & Carlsmith (1959), Originalstudie', url: 'https://doi.org/10.1037/h0041593' },
    ],
  },
  {
    id: 'psy-9', thema: 'psychologie', titel: 'Das Konformitätsexperiment von Asch',
    text: `Würden Sie etwas Falsches sagen, nur weil alle anderen es sagen? Die meisten glauben, dass sie das nie tun würden. Ein Experiment des Psychologen Solomon Asch aus den 1950er-Jahren zeigt etwas anderes.

Asch setzte einen Teilnehmer mit mehreren anderen Personen an einen Tisch. Die Gruppe sah Karten mit Linien und sollte sagen, welche von drei Linien genauso lang war wie eine Vergleichslinie. Die Aufgabe war sehr einfach. Allein machten Menschen dabei fast keine Fehler. Doch die anderen Personen am Tisch waren eingeweiht. In vielen Durchgängen nannten sie absichtlich alle dieselbe falsche Antwort.

Das Ergebnis: In etwa einem Drittel dieser Durchgänge schloss sich der echte Teilnehmer der falschen Mehrheit an. Rund drei Viertel der Teilnehmer taten das mindestens einmal. Viele sagten später, sie hätten an ihrer eigenen Wahrnehmung gezweifelt oder nicht auffallen wollen.

Es gab aber auch eine wichtige Beobachtung: Sobald nur eine einzige andere Person die richtige Antwort gab, sank die Anpassung stark. Ein einziger Verbündeter macht also mutig. Für Meetings bedeutet das: Wer eine abweichende Meinung früh ausspricht, gibt anderen die Erlaubnis, ehrlich zu sein.`,
    fragen: [
      { f: 'Was mussten die Teilnehmer vergleichen?', o: ['Farben', 'Die Länge von Linien', 'Gesichter', 'Zahlen'], a: 1 },
      { f: 'Wie viele Teilnehmer folgten mindestens einmal der falschen Mehrheit?', o: ['Fast niemand', 'Etwa die Hälfte', 'Rund drei Viertel', 'Alle'], a: 2 },
      { f: 'Was senkte die Anpassung stark?', o: ['Eine einzige Person mit der richtigen Antwort', 'Mehr Geld für die Teilnehmer', 'Größere Gruppen', 'Schwierigere Aufgaben'], a: 0 },
    ],
    begriffe: [
      { wort: 'die Konformität', erkl: 'Wenn man sich der Meinung oder dem Verhalten einer Gruppe anpasst.' },
      { wort: 'eingeweiht sein', erkl: 'Von einem Geheimnis oder Plan wissen.' },
      { wort: 'der Verbündete', erkl: 'Jemand, der auf der eigenen Seite steht.' },
    ],
    quellen: [
      { name: 'Wikipedia: Konformitätsexperiment von Asch', url: 'https://de.wikipedia.org/wiki/Konformit%C3%A4tsexperiment_von_Asch' },
    ],
  },
  {
    id: 'psy-10', thema: 'psychologie', titel: 'Growth Mindset: Können wächst',
    text: `Ist Intelligenz angeboren oder kann man sie entwickeln? Die Antwort auf diese Frage beeinflusst, wie wir lernen. Die amerikanische Psychologin Carol Dweck von der Stanford University hat dazu zwei Denkweisen beschrieben.

Menschen mit einem statischen Selbstbild, auf Englisch Fixed Mindset, glauben, dass Talent festgelegt ist. Für sie ist ein Fehler ein Beweis dafür, dass sie etwas nicht können. Deshalb meiden sie schwierige Aufgaben. Menschen mit einem dynamischen Selbstbild, dem Growth Mindset, sehen Fähigkeiten als etwas, das durch Übung wächst. Ein Fehler zeigt ihnen nur, was sie als Nächstes üben sollten. Dweck machte die Idee 2006 mit ihrem Buch "Mindset" weltweit bekannt.

Ein praktischer Tipp aus ihrer Forschung ist das kleine Wort "noch". Statt "Ich kann das nicht" sagt man "Ich kann das noch nicht". Auch Lob wirkt unterschiedlich: Wer für Anstrengung gelobt wird, probiert eher Neues als jemand, der nur für Intelligenz gelobt wird.

Spätere Studien sind vorsichtiger. Große Auswertungen fanden nur kleine Effekte auf Schulnoten. Das Mindset ist also kein Wundermittel. Trotzdem passt die Grundidee gut zum Sprachenlernen: Jeder Fehler bei den Artikeln ist kein Urteil, sondern ein Hinweis, was man noch üben kann.`,
    fragen: [
      { f: 'Was glauben Menschen mit einem Fixed Mindset?', o: ['Fähigkeiten wachsen durch Übung', 'Talent ist festgelegt', 'Fehler sind hilfreich', 'Lob ist unwichtig'], a: 1 },
      { f: 'Welches kleine Wort empfiehlt Dweck?', o: ['"noch"', '"immer"', '"nie"', '"vielleicht"'], a: 0 },
      { f: 'Was sagen spätere Studien?', o: ['Das Mindset verdoppelt die Noten', 'Es gibt gar keinen Effekt', 'Die Effekte auf Schulnoten sind eher klein', 'Nur Kinder profitieren'], a: 2 },
    ],
    begriffe: [
      { wort: 'angeboren', erkl: 'Von Geburt an vorhanden.' },
      { wort: 'das Selbstbild', erkl: 'Wie man sich selbst sieht.' },
      { wort: 'die Anstrengung', erkl: 'Die Mühe und Energie, die man in etwas steckt.' },
    ],
    quellen: [
      { name: 'Wikipedia (englisch): Mindset', url: 'https://en.wikipedia.org/wiki/Mindset' },
      { name: 'Sisk u. a. (2018), Meta-Analyse', url: 'https://doi.org/10.1177/0956797617739704' },
    ],
  },
];
