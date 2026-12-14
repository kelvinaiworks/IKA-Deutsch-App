// KI: 10 Lesetexte. Format siehe js/content/texte.js.
export default [
  {
    id: 'ki-1', thema: 'ki', titel: 'Der Turing-Test',
    text: `Können Maschinen denken? Diese Frage stellte der britische Mathematiker Alan Turing 1950 in einem berühmten Aufsatz. Weil "Denken" schwer zu definieren ist, schlug er stattdessen ein Spiel vor. Er nannte es das Imitationsspiel. Heute kennt man es als Turing-Test.

Die Idee: Ein Mensch unterhält sich schriftlich mit zwei Partnern, die er nicht sehen kann. Einer ist ein Mensch, der andere eine Maschine. Kann der Fragesteller nach einem Gespräch nicht sicher sagen, wer wer ist, hat die Maschine den Test bestanden. Turing sagte voraus, dass Computer um das Jahr 2000 einen durchschnittlichen Fragesteller nach fünf Minuten in etwa drei von zehn Fällen täuschen würden.

Lange galt der Test als großes Ziel der künstlichen Intelligenz. Heute führen moderne Sprachmodelle so natürliche Gespräche, dass viele Menschen sie nicht mehr von einem Menschen unterscheiden können.

Trotzdem ist der Test umstritten. Kritiker sagen, er misst nur, ob eine Maschine menschlich wirkt, nicht, ob sie wirklich versteht. Eine Maschine könnte also gut täuschen, ohne zu wissen, wovon sie spricht. Turings Frage bleibt deshalb offen. Sein Test zeigt vor allem, wie schwer es ist, Intelligenz überhaupt zu messen.`,
    fragen: [
      { f: 'Wie nannte Turing seinen Test ursprünglich?', o: ['Denkspiel', 'Imitationsspiel', 'Maschinentest', 'Rechenspiel'], a: 1 },
      { f: 'Wann hat eine Maschine den Test bestanden?', o: ['Wenn sie schneller rechnet als ein Mensch', 'Wenn der Fragesteller nicht sicher sagen kann, wer die Maschine ist', 'Wenn sie Schach gewinnt', 'Wenn sie sprechen kann'], a: 1 },
      { f: 'Was kritisieren Kritiker am Test?', o: ['Er misst nur, ob eine Maschine menschlich wirkt, nicht ob sie versteht', 'Er ist zu lang', 'Er ist zu teuer', 'Er wurde nie durchgeführt'], a: 0 },
    ],
    begriffe: [
      { wort: 'der Aufsatz', erkl: 'Ein geschriebener Text, der ein Thema behandelt.' },
      { wort: 'täuschen', erkl: 'Jemanden etwas Falsches glauben lassen.' },
      { wort: 'voraussagen', erkl: 'Sagen, was in der Zukunft passieren wird.' },
    ],
    quellen: [
      { name: 'Wikipedia: Turing-Test', url: 'https://de.wikipedia.org/wiki/Turing-Test' },
      { name: 'Turing (1950), Computing Machinery and Intelligence', url: 'https://doi.org/10.1093/mind/LIX.236.433' },
    ],
  },
  {
    id: 'ki-2', thema: 'ki', titel: 'Wie alles begann: Die Dartmouth-Konferenz',
    text: `Der Begriff "künstliche Intelligenz" ist älter, als viele denken. Er stammt aus dem Jahr 1955. Damals schrieben vier Forscher einen Antrag für ein Sommertreffen am Dartmouth College in den USA: John McCarthy, Marvin Minsky, Nathaniel Rochester und Claude Shannon. McCarthy wählte dafür den Ausdruck "Artificial Intelligence".

Das Treffen fand im Sommer 1956 statt und gilt heute als Geburtsstunde der KI-Forschung. Die Teilnehmer waren sehr optimistisch. In ihrem Antrag schrieben sie, man könne in einem Sommer große Fortschritte machen, wenn eine kleine Gruppe ausgewählter Wissenschaftler zusammenarbeite. Sie wollten Maschinen beibringen, Sprache zu benutzen, Begriffe zu bilden und Probleme zu lösen, die bisher nur Menschen lösen konnten.

Aus heutiger Sicht war dieser Optimismus übertrieben. Viele der Ziele wurden erst Jahrzehnte später erreicht, manche bis heute nicht. Trotzdem prägte die Konferenz das Fach. Viele Teilnehmer gründeten später wichtige Forschungslabore, etwa am MIT und in Stanford.

Interessant ist, dass McCarthy den Begriff auch aus taktischen Gründen wählte. Er wollte sich von bestehenden Forschungsrichtungen abgrenzen und einen neuen, eigenen Bereich schaffen. Das ist ihm gelungen: Fast 70 Jahre später spricht die ganze Welt über KI.`,
    fragen: [
      { f: 'Wer wählte den Begriff "Artificial Intelligence"?', o: ['Alan Turing', 'John McCarthy', 'Claude Shannon', 'Bill Gates'], a: 1 },
      { f: 'Wann fand die Konferenz statt?', o: ['Im Sommer 1956', 'Im Winter 1950', 'Im Jahr 1970', 'Im Jahr 2000'], a: 0 },
      { f: 'Wie bewertet der Text den Optimismus der Teilnehmer?', o: ['Als genau richtig', 'Als zu vorsichtig', 'Als übertrieben', 'Gar nicht'], a: 2 },
    ],
    begriffe: [
      { wort: 'der Antrag', erkl: 'Ein schriftlicher Wunsch, etwas zu bekommen, zum Beispiel Geld für ein Projekt.' },
      { wort: 'die Geburtsstunde', erkl: 'Der Moment, in dem etwas Neues beginnt.' },
      { wort: 'sich abgrenzen', erkl: 'Deutlich machen, dass man anders ist als andere.' },
    ],
    quellen: [
      { name: 'Wikipedia: Dartmouth Conference', url: 'https://de.wikipedia.org/wiki/Dartmouth_Conference' },
      { name: 'Wikipedia (englisch): Dartmouth workshop', url: 'https://en.wikipedia.org/wiki/Dartmouth_workshop' },
    ],
  },
  {
    id: 'ki-3', thema: 'ki', titel: 'Die KI-Winter',
    text: `Die Geschichte der künstlichen Intelligenz verläuft nicht gerade nach oben. Sie gleicht eher einer Achterbahn. Auf Phasen großer Begeisterung folgten Zeiten der Enttäuschung, in denen kaum noch Geld in die Forschung floss. Diese Zeiten nennt man KI-Winter.

Der erste Winter begann in den 1970er-Jahren. Die frühen Versprechen, Computer würden bald Sprache verstehen und übersetzen, hatten sich nicht erfüllt. In Großbritannien kam 1973 der sogenannte Lighthill-Bericht zu einem sehr kritischen Urteil über die KI-Forschung. Danach wurden die Mittel stark gekürzt, auch in den USA flossen weniger Gelder.

In den 1980er-Jahren gab es einen neuen Boom mit sogenannten Expertensystemen. Sie sollten das Wissen von Fachleuten in Regeln fassen, etwa für medizinische Diagnosen. Viele Firmen investierten. Doch die Systeme waren teuer, schwer zu pflegen und scheiterten an Fällen, für die es keine Regel gab. Ende der 1980er-Jahre brach der Markt ein, und der zweite Winter begann.

Heute erlebt die KI den größten Boom ihrer Geschichte. Manche Beobachter fragen deshalb, ob wieder ein Winter droht. Die Lehre aus der Vergangenheit ist jedenfalls klar: Wer zu viel verspricht, riskiert einen tiefen Fall, wenn die Erwartungen nicht erfüllt werden.`,
    fragen: [
      { f: 'Was ist ein KI-Winter?', o: ['Eine Zeit mit wenig Geld und Begeisterung für KI-Forschung', 'Ein Computer, der bei Kälte arbeitet', 'Eine KI-Konferenz im Winter', 'Ein besonders schnelles Programm'], a: 0 },
      { f: 'Was sollten Expertensysteme tun?', o: ['Bilder malen', 'Das Wissen von Fachleuten in Regeln fassen', 'Schach spielen', 'Musik komponieren'], a: 1 },
      { f: 'Welche Lehre zieht der Text?', o: ['KI wird nie funktionieren', 'Man sollte nicht in KI investieren', 'Wer zu viel verspricht, riskiert einen tiefen Fall', 'Winter sind gut für die Forschung'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Begeisterung', erkl: 'Ein starkes positives Gefühl für eine Sache.' },
      { wort: 'kürzen', erkl: 'Etwas kleiner machen, zum Beispiel ein Budget.' },
      { wort: 'die Erwartung', erkl: 'Was man glaubt oder hofft, dass passieren wird.' },
    ],
    quellen: [
      { name: 'Wikipedia: KI-Winter', url: 'https://de.wikipedia.org/wiki/KI-Winter' },
      { name: 'Wikipedia: Expertensystem', url: 'https://de.wikipedia.org/wiki/Expertensystem' },
    ],
  },
  {
    id: 'ki-4', thema: 'ki', titel: 'Deep Blue gegen Kasparow',
    text: `Im Mai 1997 schaute die Welt nach New York. Dort spielte der Schachweltmeister Garri Kasparow gegen einen Computer von IBM namens Deep Blue. Es war ein Rückkampf. Ein Jahr zuvor hatte Kasparow noch mit 4 zu 2 gewonnen.

Diesmal ging es anders aus. Nach sechs Partien stand es 3,5 zu 2,5 für die Maschine. Zum ersten Mal hatte ein Computer einen amtierenden Weltmeister in einem Wettkampf unter Turnierbedingungen besiegt. Die Nachricht ging um die Welt und wurde als Wendepunkt gefeiert.

Dabei spielte Deep Blue nicht wie ein Mensch. Er war ein Spezialcomputer, der rund 200 Millionen Stellungen pro Sekunde berechnen konnte. Seine Stärke lag in der rohen Rechenkraft und in einer Bewertung von Stellungen, die Schachexperten mitentwickelt hatten. Er lernte nicht selbst, sondern folgte festgelegten Regeln.

Kasparow war über die Niederlage verärgert und vermutete zunächst, Menschen hätten heimlich geholfen. Beweise dafür gab es nie. Später änderte er seine Sicht und schrieb, die Zukunft liege in der Zusammenarbeit von Mensch und Maschine. Diese Idee ist heute aktueller denn je. Viele Fachleute arbeiten inzwischen täglich mit KI zusammen, statt gegen sie anzutreten.`,
    fragen: [
      { f: 'Wie ging das Match 1996 aus?', o: ['Deep Blue gewann', 'Unentschieden', 'Kasparow gewann mit 4 zu 2', 'Es fand nicht statt'], a: 2 },
      { f: 'Worin lag die Stärke von Deep Blue?', o: ['In roher Rechenkraft', 'Im eigenen Lernen', 'In Gefühlen', 'In Bluffs'], a: 0 },
      { f: 'Was schrieb Kasparow später?', o: ['Computer sollte man verbieten', 'Die Zukunft liegt in der Zusammenarbeit von Mensch und Maschine', 'Schach ist langweilig geworden', 'Er wolle nie wieder spielen'], a: 1 },
    ],
    begriffe: [
      { wort: 'der Rückkampf', erkl: 'Ein zweiter Wettkampf zwischen denselben Gegnern.' },
      { wort: 'amtierend', erkl: 'Gerade im Amt, aktuell der Titelträger.' },
      { wort: 'der Wendepunkt', erkl: 'Ein Moment, ab dem sich etwas grundlegend ändert.' },
    ],
    quellen: [
      { name: 'Wikipedia: Deep Blue', url: 'https://de.wikipedia.org/wiki/Deep_Blue' },
      { name: 'Wikipedia: Garri Kasparow', url: 'https://de.wikipedia.org/wiki/Garri_Kasparow' },
    ],
  },
  {
    id: 'ki-5', thema: 'ki', titel: 'AlphaGo und Zug 37',
    text: `Nach dem Sieg im Schach galt das asiatische Brettspiel Go lange als zu schwer für Computer. Es hat so viele mögliche Stellungen, dass reines Durchrechnen nicht funktioniert. Gute Spieler verlassen sich auf Intuition. Viele Experten glaubten deshalb, ein Computer werde frühestens in zehn Jahren einen Profi schlagen.

Im März 2016 trat das Programm AlphaGo der Firma DeepMind in Seoul gegen Lee Sedol an, einen der besten Spieler der Welt. AlphaGo gewann mit 4 zu 1. Anders als Deep Blue hatte AlphaGo vieles selbst gelernt. Es analysierte Millionen Züge aus menschlichen Partien und spielte danach unzählige Partien gegen sich selbst.

Besonders berühmt wurde Zug 37 in der zweiten Partie. AlphaGo setzte einen Stein an eine Stelle, die kein Profi gewählt hätte. Die Kommentatoren hielten ihn zuerst für einen Fehler. Später zeigte sich, dass der Zug brillant war. Nach Berechnungen des Programms hätte nur etwa einer von 10.000 Menschen so gespielt.

Lee Sedol gewann die vierte Partie mit einem genialen Zug, den man heute "Gotteszug" nennt. Es blieb sein einziger Sieg. 2019 beendete er seine Profikarriere. Als einen Grund nannte er, dass KI nicht mehr zu besiegen sei.`,
    fragen: [
      { f: 'Warum galt Go als besonders schwer für Computer?', o: ['Die Regeln sind geheim', 'Es gibt zu viele mögliche Stellungen zum Durchrechnen', 'Es wird nur in Korea gespielt', 'Die Steine sind zu klein'], a: 1 },
      { f: 'Wie lernte AlphaGo?', o: ['Nur aus Regeln, die Menschen geschrieben hatten', 'Gar nicht', 'Aus menschlichen Partien und vielen Partien gegen sich selbst', 'Nur von Lee Sedol'], a: 2 },
      { f: 'Was hielten die Kommentatoren zuerst von Zug 37?', o: ['Einen Fehler', 'Den besten Zug aller Zeiten', 'Einen Trick', 'Nichts Besonderes'], a: 0 },
    ],
    begriffe: [
      { wort: 'die Intuition', erkl: 'Ein Gefühl, was richtig ist, ohne es genau begründen zu können.' },
      { wort: 'der Kommentator', erkl: 'Jemand, der ein Ereignis für Zuschauer erklärt und bewertet.' },
      { wort: 'brillant', erkl: 'Hervorragend, außergewöhnlich gut.' },
    ],
    quellen: [
      { name: 'Wikipedia: AlphaGo', url: 'https://de.wikipedia.org/wiki/AlphaGo' },
      { name: 'Wikipedia (englisch): AlphaGo versus Lee Sedol', url: 'https://en.wikipedia.org/wiki/AlphaGo_versus_Lee_Sedol' },
    ],
  },
  {
    id: 'ki-6', thema: 'ki', titel: 'Wie Sprachmodelle funktionieren',
    text: `Programme wie ChatGPT oder Claude wirken, als würden sie wirklich verstehen. Im Kern machen sie aber etwas erstaunlich Einfaches: Sie sagen voraus, welches Wort als Nächstes kommt. Genauer gesagt arbeiten sie mit kleinen Textstücken, sogenannten Tokens.

Ein Sprachmodell wird zuerst mit riesigen Mengen Text trainiert, etwa aus Büchern und dem Internet. Dabei lernt es, welche Wörter in welchem Zusammenhang wahrscheinlich aufeinander folgen. Wer "Ich trinke morgens gern einen" liest, erwartet "Kaffee". Aus Milliarden solcher Muster entsteht ein Modell, das Grammatik, Fakten und sogar einen Schreibstil nachahmen kann.

Möglich wurde das durch eine Erfindung aus dem Jahr 2017. Forscher von Google stellten damals eine neue Bauweise vor, den Transformer. Er kann bei jedem Wort auf alle anderen Wörter im Text achten und erkennen, welche wichtig sind. Das Buchstabenkürzel GPT steht übrigens für "Generative Pre-trained Transformer".

Nach dem Grundtraining folgt meist ein zweiter Schritt: Menschen bewerten Antworten, und das Modell lernt, hilfreicher und höflicher zu antworten. Als ChatGPT im November 2022 erschien, nutzten es nach Schätzungen schon zwei Monate später über 100 Millionen Menschen. Kein Programm war vorher so schnell gewachsen.`,
    fragen: [
      { f: 'Was macht ein Sprachmodell im Kern?', o: ['Es sucht im Internet', 'Es sagt voraus, welches Textstück als Nächstes kommt', 'Es übersetzt nur', 'Es rechnet Zahlen aus'], a: 1 },
      { f: 'Wofür steht das T in GPT?', o: ['Text', 'Token', 'Transformer', 'Training'], a: 2 },
      { f: 'Was passiert im zweiten Trainingsschritt?', o: ['Menschen bewerten Antworten, damit das Modell hilfreicher wird', 'Das Modell wird gelöscht', 'Das Modell liest nur noch Bücher', 'Nichts'], a: 0 },
    ],
    begriffe: [
      { wort: 'das Sprachmodell', erkl: 'Ein Programm, das Sprache verarbeitet und Texte erzeugt.' },
      { wort: 'trainieren', erkl: 'Hier: ein Programm mit vielen Beispielen lernen lassen.' },
      { wort: 'nachahmen', erkl: 'Etwas so machen, wie es ein anderer macht.' },
    ],
    quellen: [
      { name: 'Wikipedia: Großes Sprachmodell', url: 'https://de.wikipedia.org/wiki/Gro%C3%9Fes_Sprachmodell' },
      { name: 'Vaswani u. a. (2017), Attention Is All You Need', url: 'https://arxiv.org/abs/1706.03762' },
    ],
  },
  {
    id: 'ki-7', thema: 'ki', titel: 'Wenn KI halluziniert',
    text: `Sprachmodelle schreiben flüssig und klingen sehr sicher. Manchmal erfinden sie aber Dinge, die nicht stimmen: falsche Zahlen, ausgedachte Zitate oder Bücher, die es nie gab. Fachleute nennen das Halluzinationen.

Der Grund liegt in der Funktionsweise. Ein Sprachmodell erzeugt Text, der wahrscheinlich klingt. Es hat aber kein eingebautes Wissen darüber, ob eine Aussage wahr ist. Wenn ihm Informationen fehlen, füllt es die Lücke oft mit etwas Plausiblem, statt zu sagen "Das weiß ich nicht".

Wie ernst das sein kann, zeigte 2023 ein Fall in New York. Ein Anwalt reichte bei Gericht einen Schriftsatz ein, in dem er mehrere frühere Urteile zitierte. Er hatte sie mit ChatGPT recherchiert. Das Problem: Die Urteile existierten nicht. Der Richter verhängte eine Geldstrafe von 5.000 Dollar gegen den Anwalt und seinen Kollegen.

Die Entwickler arbeiten daran, das Problem zu verringern, zum Beispiel indem Modelle Quellen nachschlagen und angeben. Ganz verschwunden ist es nicht. Für den Alltag heißt das: KI ist ein starkes Werkzeug für Entwürfe, Ideen und Erklärungen. Wichtige Fakten, Zahlen und Zitate sollte man aber immer selbst prüfen, bevor man sie weitergibt.`,
    fragen: [
      { f: 'Was ist eine Halluzination bei KI?', o: ['Ein Absturz des Programms', 'Eine erfundene, falsche Aussage, die überzeugend klingt', 'Ein besonders kreatives Bild', 'Ein Virus'], a: 1 },
      { f: 'Was passierte dem Anwalt in New York?', o: ['Er gewann den Fall', 'Er wurde befördert', 'Er zitierte nicht existierende Urteile und musste Strafe zahlen', 'Er verklagte die KI-Firma'], a: 2 },
      { f: 'Was rät der Text?', o: ['Wichtige Fakten selbst prüfen', 'KI nie benutzen', 'Allen Antworten blind vertrauen', 'Nur kurze Fragen stellen'], a: 0 },
    ],
    begriffe: [
      { wort: 'plausibel', erkl: 'So, dass es glaubwürdig und logisch klingt.' },
      { wort: 'der Schriftsatz', erkl: 'Ein schriftliches Dokument, das ein Anwalt bei Gericht einreicht.' },
      { wort: 'das Werkzeug', erkl: 'Ein Hilfsmittel, mit dem man eine Arbeit erledigt.' },
    ],
    quellen: [
      { name: 'Wikipedia: Halluzination (Künstliche Intelligenz)', url: 'https://de.wikipedia.org/wiki/Halluzination_(K%C3%BCnstliche_Intelligenz)' },
      { name: 'Wikipedia (englisch): Mata v. Avianca, Inc.', url: 'https://en.wikipedia.org/wiki/Mata_v._Avianca,_Inc.' },
    ],
  },
  {
    id: 'ki-8', thema: 'ki', titel: 'Der Durchbruch von 2012',
    text: `Dass KI heute Bilder erkennt, Sprache versteht und Texte schreibt, hat viel mit einem Wettbewerb im Jahr 2012 zu tun. Er hieß ImageNet Challenge. Programme mussten über eine Million Fotos richtig einordnen, zum Beispiel als Hund, Auto oder Pilz.

In diesem Jahr trat ein Team aus Toronto an: Alex Krizhevsky, Ilya Sutskever und ihr Professor Geoffrey Hinton. Ihr Programm hieß AlexNet. Es war ein sogenanntes tiefes neuronales Netz, also ein Netz aus vielen Schichten künstlicher Nervenzellen. Die Idee war alt, doch bisher fehlte die Rechenkraft. Das Team trainierte sein Netz deshalb auf Grafikkarten, die eigentlich für Computerspiele gebaut wurden.

Das Ergebnis war ein Paukenschlag. AlexNet lag bei rund 15 Prozent der Bilder daneben, das zweitbeste Programm bei rund 26 Prozent. Der Abstand war so groß, dass sich die Forschung danach schnell umstellte. Dieses Vorgehen nennt man Deep Learning, auf Deutsch tiefes Lernen.

Die drei Forscher prägten die folgenden Jahre. Sutskever wurde später Mitgründer von OpenAI. Hinton erhielt 2024 gemeinsam mit John Hopfield den Nobelpreis für Physik. Gleichzeitig warnt er inzwischen öffentlich vor den Risiken der Technik, die er selbst mitentwickelt hat.`,
    fragen: [
      { f: 'Was mussten die Programme bei ImageNet tun?', o: ['Fotos richtig einordnen', 'Texte übersetzen', 'Schach spielen', 'Musik erkennen'], a: 0 },
      { f: 'Warum nutzte das Team Grafikkarten?', o: ['Weil sie billig aussahen', 'Weil sie die nötige Rechenkraft lieferten', 'Weil sie Bilder malen', 'Weil der Wettbewerb es verlangte'], a: 1 },
      { f: 'Welchen Preis erhielt Hinton 2024?', o: ['Den Oscar', 'Den Friedensnobelpreis', 'Den Nobelpreis für Physik', 'Den Turing-Preis zum ersten Mal'], a: 2 },
    ],
    begriffe: [
      { wort: 'das neuronale Netz', erkl: 'Ein Computerprogramm, das grob wie Nervenzellen im Gehirn aufgebaut ist.' },
      { wort: 'der Paukenschlag', erkl: 'Ein überraschendes Ereignis mit großer Wirkung.' },
      { wort: 'der Abstand', erkl: 'Der Unterschied zwischen zwei Dingen, hier zwei Ergebnissen.' },
    ],
    quellen: [
      { name: 'Wikipedia: AlexNet', url: 'https://de.wikipedia.org/wiki/AlexNet' },
      { name: 'Nobelpreis Physik 2024 (nobelprize.org)', url: 'https://www.nobelprize.org/prizes/physics/2024/summary/' },
    ],
  },
  {
    id: 'ki-9', thema: 'ki', titel: 'Der AI Act: Europas KI-Gesetz',
    text: `Die Europäische Union hat als erste große Wirtschaftsregion ein umfassendes Gesetz für künstliche Intelligenz beschlossen. Es heißt AI Act, auf Deutsch KI-Verordnung, und trat am 1. August 2024 in Kraft. Seine Regeln gelten schrittweise.

Der Grundgedanke ist ein Stufenmodell nach Risiko. Ganz oben stehen Anwendungen mit unannehmbarem Risiko. Sie sind verboten, zum Beispiel ein staatliches Punktesystem, das Bürger nach ihrem Verhalten bewertet. Darunter kommen Hochrisiko-Anwendungen, etwa KI, die Bewerbungen sortiert oder über Kredite mitentscheidet. Für sie gelten strenge Pflichten bei Qualität, Dokumentation und menschlicher Aufsicht.

Die dritte Stufe betrifft vor allem Transparenz. Wer mit einem Chatbot spricht, soll wissen, dass er mit einer Maschine redet. Künstlich erzeugte Bilder und Videos, sogenannte Deepfakes, müssen erkennbar sein. Für die meisten Anwendungen, etwa Spamfilter, gibt es kaum neue Pflichten.

Bei Verstößen drohen hohe Strafen, im schlimmsten Fall bis zu 35 Millionen Euro oder sieben Prozent des weltweiten Jahresumsatzes. Kritiker fürchten, dass die Regeln Innovation in Europa bremsen. Befürworter sagen, klare Regeln schaffen Vertrauen. Für Agenturen ist besonders die Transparenz wichtig: Wer KI-Bilder in der Werbung nutzt, sollte genau prüfen, wann eine Kennzeichnung nötig ist.`,
    fragen: [
      { f: 'Wann trat der AI Act in Kraft?', o: ['Am 1. Januar 2020', 'Am 1. August 2024', 'Er ist noch nicht beschlossen', 'Am 1. Mai 2018'], a: 1 },
      { f: 'Welches Beispiel nennt der Text für eine Hochrisiko-Anwendung?', o: ['Ein Spamfilter', 'Ein Videospiel', 'KI, die Bewerbungen sortiert', 'Eine Wetter-App'], a: 2 },
      { f: 'Was soll man laut Transparenz-Regel wissen?', o: ['Dass man mit einer Maschine spricht', 'Wie viel die KI gekostet hat', 'Wer die KI programmiert hat', 'Wo der Server steht'], a: 0 },
    ],
    begriffe: [
      { wort: 'in Kraft treten', erkl: 'Ab einem bestimmten Tag gültig werden.' },
      { wort: 'die Aufsicht', erkl: 'Die Kontrolle durch einen Menschen oder eine Behörde.' },
      { wort: 'der Jahresumsatz', erkl: 'Das gesamte Geld, das eine Firma in einem Jahr mit Verkäufen einnimmt.' },
    ],
    quellen: [
      { name: 'Verordnung (EU) 2024/1689 (EUR-Lex)', url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj' },
      { name: 'Wikipedia: Verordnung über künstliche Intelligenz', url: 'https://de.wikipedia.org/wiki/Verordnung_%C3%BCber_k%C3%BCnstliche_Intelligenz' },
    ],
  },
  {
    id: 'ki-10', thema: 'ki', titel: 'ELIZA: Der erste Chatbot',
    text: `Lange vor ChatGPT gab es schon einen Computer, mit dem man sich unterhalten konnte. 1966 stellte der deutsch-amerikanische Informatiker Joseph Weizenbaum am MIT ein Programm namens ELIZA vor.

ELIZA war sehr einfach gebaut. Das bekannteste Skript ahmte einen Psychotherapeuten nach, der vor allem Fragen stellt. Schrieb jemand "Ich bin traurig", antwortete ELIZA etwa: "Warum sind Sie traurig?" Das Programm suchte nur nach Schlüsselwörtern im Satz und baute daraus nach festen Regeln eine Antwort. Es verstand kein einziges Wort.

Trotzdem passierte etwas Erstaunliches. Viele Menschen öffneten sich dem Programm und erzählten ihm persönliche Dinge. Weizenbaum berichtete, dass seine eigene Sekretärin ihn bat, den Raum zu verlassen, damit sie in Ruhe mit ELIZA sprechen konnte. Dabei wusste sie genau, wie das Programm funktionierte.

Diese Reaktion erschreckte Weizenbaum. Er wurde zu einem der ersten großen Kritiker der KI. In seinem Buch "Die Macht der Computer und die Ohnmacht der Vernunft" warnte er davor, Maschinen Aufgaben zu überlassen, die menschliches Urteil und Mitgefühl brauchen. Die Neigung, Programmen echtes Verständnis zuzuschreiben, nennt man bis heute ELIZA-Effekt. Bei modernen Sprachmodellen ist sie aktueller denn je.`,
    fragen: [
      { f: 'Wen ahmte ELIZAs bekanntestes Skript nach?', o: ['Einen Lehrer', 'Einen Psychotherapeuten', 'Einen Verkäufer', 'Einen Arzt in der Notaufnahme'], a: 1 },
      { f: 'Wie funktionierte ELIZA?', o: ['Es verstand jeden Satz genau', 'Ein Mensch antwortete heimlich', 'Es war mit dem Internet verbunden', 'Es suchte Schlüsselwörter und antwortete nach festen Regeln'], a: 3 },
      { f: 'Was ist der ELIZA-Effekt?', o: ['Programme werden immer schneller', 'Computer verlieren Daten', 'Menschen schreiben Programmen echtes Verständnis zu', 'Chatbots werden müde'], a: 2 },
    ],
    begriffe: [
      { wort: 'das Schlüsselwort', erkl: 'Ein wichtiges Wort, nach dem gesucht wird.' },
      { wort: 'sich öffnen', erkl: 'Hier: offen über persönliche Gefühle sprechen.' },
      { wort: 'das Mitgefühl', erkl: 'Wenn man die Gefühle eines anderen versteht und mitfühlt.' },
    ],
    quellen: [
      { name: 'Wikipedia: ELIZA', url: 'https://de.wikipedia.org/wiki/ELIZA' },
      { name: 'Wikipedia: Joseph Weizenbaum', url: 'https://de.wikipedia.org/wiki/Joseph_Weizenbaum' },
    ],
  },
];
