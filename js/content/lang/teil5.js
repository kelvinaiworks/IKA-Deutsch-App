// Lange Lesetexte, Teil 5. Format siehe js/content/texte.js. Bei den Fragen steht die richtige Antwort immer vorne, die App mischt.
const F = (f, ...o) => [{ f, o, a: 0 }];

export default [
  {
    id: 'lang-phi-4', thema: 'philosophie', titel: 'Seneca: Das Leben ist lang genug',
    abschnitte: [
      { text: `"Ich habe keine Zeit." Diesen Satz sagen wir so oft, dass wir ihn kaum noch hören. Der Tag ist voll, die Woche fliegt vorbei, und plötzlich ist wieder Dezember. Viele haben das Gefühl, das Leben sei einfach zu kurz.

Vor fast zweitausend Jahren hörte der römische Philosoph Seneca dieselbe Klage. Damals gab es keine Handys und keine Mails, aber die Menschen stöhnten genauso. Um das Jahr 49 schrieb er darüber einen kleinen Text mit dem Titel "Von der Kürze des Lebens". Seine Antwort überrascht, denn er widerspricht dem Titel. Das Leben ist nicht kurz, sagt er, wir machen es kurz. Wir haben nicht zu wenig Zeit bekommen, wir verschwenden zu viel davon. Wer gut damit umgeht, für den reicht sie aus, auch für große Dinge.`,
        fragen: F('Was antwortet Seneca auf die Klage, das Leben sei zu kurz?', 'Wir haben genug Zeit, verschwenden aber zu viel davon', 'Das Leben ist tatsächlich viel zu kurz', 'Nur Philosophen haben genug Zeit', 'Man sollte weniger schlafen') },
      { text: `Wer war dieser Mann? Lucius Annaeus Seneca wurde im heutigen Spanien geboren, kam früh nach Rom und wurde ein gefeierter Redner. Das war gefährlich. Kaiser Caligula soll so neidisch auf eine seiner Reden gewesen sein, dass er ihn töten lassen wollte. Angeblich rettete ihn nur das Gerücht, er sei ohnehin sterbenskrank.

Im Jahr 41 traf es ihn dann doch. Unter Kaiser Claudius wurde er wegen einer angeblichen Affäre verurteilt und auf die Insel Korsika verbannt. Acht Jahre verbrachte er dort, weit weg von allem, was ihm wichtig war. Danach holte man ihn zurück, als Lehrer für einen Jungen namens Nero. Als er über die Zeit schrieb, wusste er also, wovon er sprach. Er hatte erlebt, wie schnell einem Jahre genommen werden können.`,
        fragen: F('Wo verbrachte Seneca acht Jahre in der Verbannung?', 'Auf Korsika', 'In Spanien', 'In Ägypten', 'Auf Kreta') },
      { text: `Der Text ist an einen gewissen Paulinus gerichtet, vermutlich Senecas Schwiegervater. Er hatte eines der wichtigsten Ämter in Rom und war für das Getreide der Riesenstadt verantwortlich. Man kann ihn sich wie einen heutigen Topmanager vorstellen. Alles hing an ihm, und wenn etwas schiefging, hungerten Hunderttausende.

Seneca schreibt ihm wie einem Freund, der zu viel arbeitet. Er bewundert seine Leistung, stellt aber eine unangenehme Frage: Wie viel von deinem Leben hat eigentlich dir gehört? Rechne einmal ab, schlägt er vor. Zieh alles ab, was dir Gläubiger, Vorgesetzte, Streit, unnötige Wege und selbst gemachte Krankheiten genommen haben. Zieh auch die Tage ab, an denen nichts geschah, was du wolltest. Du wirst sehen, dass du weniger Jahre hast, als du zählst.`,
        fragen: F('Wozu fordert Seneca Paulinus auf?', 'Auszurechnen, wie viel seines Lebens ihm wirklich gehört hat', 'Noch mehr Getreide zu kaufen', 'Sofort nach Korsika zu reisen', 'Ein höheres Amt anzustreben') },
      { text: `Besonders scharf beobachtet Seneca einen Widerspruch. Mit Geld sind wir vorsichtig. Niemand verteilt sein Vermögen einfach an Fremde. Wenn jemand einen Streifen unseres Grundstücks beansprucht, holen wir sofort einen Anwalt. Aber unsere Zeit verschenken wir an jeden, der fragt.

Dabei ist es genau umgekehrt vernünftig. Verlorenes Geld kann man wieder verdienen, eine verlorene Stunde kommt nie zurück. Warum behandeln wir sie trotzdem, als wäre sie nichts wert? Seneca vermutet, es liegt daran, dass man Zeit nicht sehen kann. Sie liegt nicht auf dem Tisch und macht kein Geräusch, wenn sie verschwindet. Würde uns jemand die Zahl der Tage zeigen, die noch übrig sind, gingen wir sehr viel sorgfältiger mit ihnen um. Wer achtzig Jahre alt wird, lebt übrigens nur etwas mehr als viertausend Wochen.`,
        fragen: F('Warum gehen wir laut Seneca so sorglos mit Zeit um?', 'Weil man sie nicht sehen kann', 'Weil man sie kaufen kann', 'Weil sie immer mehr wird', 'Weil Anwälte sie schützen') },
      { text: `Seneca macht sich über einige Zeitgenossen richtig lustig. Da sitzen Männer stundenlang beim Friseur und beraten über jedes einzelne Haar, als ginge es um den Staat. Andere organisieren Gastmähler und zittern vor Aufregung, ob der Braten schön genug angerichtet ist. Wieder andere sammeln unnützes Wissen und streiten, wie viele Ruderer Odysseus hatte.

Diese Leute nennt er nicht faul, sondern beschäftigt. Das ist der Kern seiner Kritik. Beschäftigt zu sein ist für ihn kein Lob. Wer den ganzen Tag rennt, ohne zu wissen, wofür, hat am Abend nichts getan, auch wenn er müde ist. Es geht ihm übrigens nicht um Friseure oder gutes Essen an sich. Es geht um die Frage, ob man etwas bewusst gewählt hat oder nur hineingerutscht ist.`,
        fragen: F('Was kritisiert Seneca an den beschäftigten Menschen?', 'Sie rennen den ganzen Tag, ohne zu wissen, wofür', 'Sie gehen nie zum Friseur', 'Sie arbeiten zu langsam', 'Sie lesen keine Bücher über Schiffe') },
      { text: `Am härtesten ist er mit dem Satz "Später". Viele sagen, mit fünfzig werde ich kürzertreten, mit sechzig gehe ich in den Ruhestand, dann beginnt das eigentliche Leben. Wer garantiert dir das, fragt Seneca. Schämst du dich nicht, nur den Rest des Lebens für dich aufzuheben, die Zeit, die sonst keiner mehr gebrauchen kann?

Sogar Kaiser Augustus, der mächtigste Mann der Welt, träumte in seinen Briefen davon, eines Tages alles abzugeben und in Ruhe zu leben. Es blieb ein Traum. Das Warten ist für Seneca der größte Dieb. Es nimmt uns den heutigen Tag, indem es uns den morgigen verspricht. Wir planen das Leben auf Kosten des Lebens. Was vor uns liegt, ist unsicher. Nur dieser Augenblick gehört uns wirklich.`,
        fragen: F('Was ist für Seneca der größte Dieb der Zeit?', 'Das Warten auf später', 'Die Arbeit des Kaisers', 'Das Schreiben von Briefen', 'Der Ruhestand selbst') },
      { text: `Es gibt ein Bild in diesem Text, das man nicht mehr vergisst. Wenn jemand weiße Haare und Falten hat, schreibt Seneca, dann glaube nicht, dass er lange gelebt hat. Vielleicht war er nur lange da. Stell dir einen Mann vor, der mit dem Schiff ausläuft, sofort in einen Sturm gerät und tagelang im Kreis getrieben wird. Würdest du sagen, er sei weit gereist? Nein. Er wurde nur viel herumgeworfen.

So kann es auch mit einem Leben sein. Nicht die Zahl der Jahre entscheidet, sondern ob es eine Richtung gab. Das klingt streng, kann aber sehr befreiend sein. Es bedeutet nämlich auch, dass ein kurzes Leben vollständig sein kann und dass es nie zu spät ist, das Steuer in die Hand zu nehmen.`,
        fragen: F('Was bedeutet das Bild vom Schiff im Sturm?', 'Lange da zu sein ist nicht dasselbe wie mit Richtung zu leben', 'Seereisen sind zu gefährlich', 'Alte Menschen reisen gern', 'Ein Sturm macht das Leben länger') },
      { text: `Was empfiehlt Seneca stattdessen? Man könnte erwarten, dass er rät, jede Minute zu nutzen und noch mehr zu schaffen. Doch darum geht es nicht. Er rät, Zeit für das Denken, für Freundschaft und für gute Bücher zu schützen. Wer die großen Denker der Vergangenheit liest, fügt seinen eigenen Jahren ihre Jahre hinzu. Mit Sokrates kann man diskutieren, mit anderen zweifeln, und keiner von ihnen ist je zu beschäftigt, um uns zu empfangen.

Außerdem lohnt es sich, regelmäßig zurückzuschauen. Die Vergangenheit ist der einzige Teil unserer Zeit, den uns niemand mehr nehmen kann. Wer immer nur hetzt, traut sich nicht, zurückzublicken, weil er dort vor allem Lücken findet. Wer bewusst lebt, hat dort einen Schatz.`,
        fragen: F('Warum lobt Seneca das Lesen großer Denker?', 'Man fügt den eigenen Jahren ihre Jahre hinzu', 'Man wird dadurch reich', 'Man muss dann nicht mehr arbeiten', 'Man schläft danach besser ein') },
      { text: `Darf jemand so reden, der selbst mitten im Trubel lebte? Diese Frage begleitet Seneca bis heute. Er wurde Berater von Kaiser Nero und einer der reichsten Männer Roms. Schon zu Lebzeiten warf ihm ein Gegner vor, er predige Bescheidenheit und besitze dreihundert Millionen Sesterzen. Als Nero immer grausamer wurde, blieb Seneca lange an seiner Seite.

Er selbst hat nie behauptet, weise zu sein. Er sah sich eher als Patient, der im selben Krankenzimmer liegt und mit den anderen über die Medizin spricht. Vielleicht macht ihn gerade das lesbar. Hier schreibt kein Heiliger vom Berg herab. Hier schreibt einer, der den Sog von Macht, Geld und Terminen kannte und merkte, was er mit ihm machte. Ob er genug daraus gelernt hat, darf jeder selbst beurteilen.`,
        fragen: F('Was warf man Seneca vor?', 'Er predige Bescheidenheit und sei selbst sehr reich', 'Er habe nie ein Buch gelesen', 'Er sei zu selten in Rom gewesen', 'Er habe Nero nie geholfen') },
      { text: `Sein Ende war dramatisch. Zweimal bat Seneca darum, sich zurückziehen zu dürfen, und zweimal lehnte Nero ab. Im Jahr 65 wurde eine Verschwörung gegen den Kaiser entdeckt. Seneca hatte wahrscheinlich nichts damit zu tun, trotzdem befahl Nero ihm zu sterben. Antike Berichte erzählen, er sei ruhig geblieben und habe seine weinenden Freunde getröstet.

In seinen letzten Jahren hatte er sich weitgehend auf seine Landgüter zurückgezogen und so viel geschrieben wie nie zuvor. Damals entstanden die berühmten Briefe an seinen Freund Lucilius. Schon der erste handelt wieder von der Zeit. Alles andere, heißt es dort sinngemäß, gehört uns nicht wirklich, nur die Zeit ist unser Eigentum. Vielleicht war dieser späte Rückzug genau das, was er Paulinus Jahre zuvor geraten hatte.`,
        fragen: F('Wie verbrachte Seneca seine letzten Jahre?', 'Zurückgezogen und mit sehr viel Schreiben', 'Als Soldat im Krieg', 'Als Kaiser von Rom', 'In einem Gefängnis auf Korsika') },
      { text: `Wie lässt sich das heute anwenden, ohne gleich den Job zu kündigen? Ein Anfang wäre eine ehrliche Woche. Schreiben Sie sieben Tage lang auf, wohin Ihre Stunden gehen, so wie andere ein Haushaltsbuch führen. Die meisten erschrecken dabei, nicht über die Arbeit, sondern über die Krümel dazwischen: zehn Minuten hier, zwanzig dort, ein Video nach dem anderen.

Der zweite Schritt ist ein freundliches Nein. Jede Zusage ist auch eine Absage an etwas anderes, nur dass wir das andere nicht sehen. Und der dritte Schritt ist ein fester Termin mit sich selbst. Eine halbe Stunde am Tag, die so wenig verhandelbar ist wie ein Termin beim Zahnarzt. In zehn Jahren werden daraus über 1800 Stunden. Damit kann man eine Sprache lernen, ein Instrument oder sich selbst besser kennen.`,
        fragen: F('Was ist laut Text jede Zusage zugleich?', 'Eine Absage an etwas anderes', 'Ein Versprechen an den Chef', 'Ein Gewinn an Zeit', 'Ein Termin beim Zahnarzt') },
      { text: `Es wäre allerdings ein Missverständnis, aus Seneca einen strengen Trainer zu machen, der uns zu noch mehr Leistung antreibt. Er wollte keine volleren Kalender, er wollte vollere Tage. Ein Nachmittag, an dem man mit einem Freund am Fluss sitzt und nichts schafft, kann nach seinem Maßstab bestens genutzt sein. Verschwendet ist nicht die ruhige Stunde, sondern die abwesende.

Vielleicht probieren Sie heute Abend eine kleine Übung aus, die Seneca selbst gemacht hat. Wenn das Licht aus war, ging er den Tag noch einmal durch und fragte sich, was gut war und was nicht, ganz ohne sich zu verurteilen. Drei Fragen genügen: Wofür war heute meine Zeit? Wer hat sie bekommen? Und habe ich sie gegeben, oder wurde sie mir genommen?`,
        fragen: F('Was ist nach diesem Text wirklich verschwendet?', 'Die abwesende Stunde', 'Die ruhige Stunde mit einem Freund', 'Der Abend vor dem Schlafen', 'Jede Stunde ohne Arbeit') },
    ],
    begriffe: [
      { wort: 'jemanden verbannen', erkl: 'Jemanden zur Strafe weit wegschicken.' },
      { wort: 'der Gläubiger', erkl: 'Jemand, dem man Geld schuldet.' },
      { wort: 'kürzertreten', erkl: 'Weniger arbeiten, es ruhiger angehen lassen.' },
      { wort: 'der Trubel', erkl: 'Viel Betrieb, Lärm und Durcheinander.' },
      { wort: 'die Verschwörung', erkl: 'Ein geheimer Plan mehrerer Menschen gegen jemanden.' },
    ],
    quellen: [
      { name: 'Wikipedia: De Brevitate Vitae (Seneca)', url: 'https://en.wikipedia.org/wiki/De_Brevitate_Vitae_(Seneca)' },
      { name: 'Wikipedia: Seneca', url: 'https://de.wikipedia.org/wiki/Seneca' },
      { name: 'Stanford Encyclopedia of Philosophy: Seneca', url: 'https://plato.stanford.edu/entries/seneca/' },
    ],
  },
  {
    id: 'lang-ges-3', thema: 'gesetze', titel: 'Conways Gesetz: Zeig mir dein Team, und ich kenne dein Produkt',
    abschnitte: [
      { text: `Sie besuchen die Internetseite einer großen Organisation und suchen nur eine einfache Information, zum Beispiel einen Termin. Im Menü stehen aber lauter Namen von Abteilungen: Referat 3, Zentrale Dienste, Stabsstelle Süd. Sie klicken sich durch und landen nach fünf Minuten wieder am Anfang.

Was ist da passiert? Die Seite wurde nicht für Besucher gebaut. Sie zeigt, wie die Organisation von innen aussieht. Jede Abteilung hat ihren eigenen Bereich bekommen und ihn mit dem gefüllt, was ihr wichtig war. Für dieses Phänomen gibt es einen Namen: Conways Gesetz. Es besagt, dass Organisationen Dinge entwerfen, die ihre eigene Kommunikation nachbilden. Wer miteinander redet, baut Teile, die zusammenpassen. Wer nicht miteinander redet, baut Lücken. Man sieht dem Produkt am Ende an, wer mit wem gesprochen hat.`,
        fragen: F('Was besagt Conways Gesetz?', 'Organisationen entwerfen Dinge, die ihre eigene Kommunikation nachbilden', 'Große Organisationen bauen immer bessere Produkte', 'Jede Internetseite braucht ein Menü', 'Abteilungen sollten nie miteinander reden') },
      { text: `Melvin Conway ist ein amerikanischer Informatiker, der schon in den 1950er-Jahren mit Computern arbeitete. 1967 schrieb er einen Aufsatz mit dem Titel "How Do Committees Invent?", auf Deutsch: Wie erfinden Ausschüsse etwas? Er schickte ihn an die angesehene Zeitschrift Harvard Business Review. Dort lehnte man ab, weil er seine These nicht bewiesen habe.

Im April 1968 erschien der Text dann in einem Computermagazin. Die Idee verbreitete sich langsam, aber gründlich. Auf einer Fachtagung wurde sie zum ersten Mal "Conways Gesetz" genannt, und später machte der Informatiker Fred Brooks sie in seinem berühmten Buch über Softwareprojekte einem breiten Publikum bekannt. Heute gehört sie in der Technikbranche fast zur Allgemeinbildung. Die Ablehnung durch die erste Zeitschrift erwähnte Conway später selbst gern mit einem Schmunzeln.`,
        fragen: F('Warum lehnte die erste Zeitschrift den Aufsatz ab?', 'Weil Conway seine These nicht bewiesen habe', 'Weil er zu kurz war', 'Weil er auf Deutsch geschrieben war', 'Weil die Idee schon bekannt war') },
      { text: `In seinem Aufsatz erzählt Conway ein schönes Beispiel. Eine Forschungsfirma hatte acht Leute, die zwei Programme entwickeln sollten, nämlich Übersetzer für zwei Programmiersprachen. Nach einer ersten Schätzung bekamen fünf Leute die eine Aufgabe und drei die andere. Am Ende arbeitete das erste Programm in fünf Schritten. Das zweite arbeitete in drei.

Das kann Zufall sein, aber wahrscheinlich ist es keiner. Wenn fünf Leute eine Arbeit aufteilen, entstehen eben fünf Teile. Niemand hat vorher geprüft, ob fünf Schritte technisch sinnvoll sind. Die Aufteilung der Menschen wurde unbemerkt zum Bauplan der Maschine. Genau darin liegt der Witz des Gesetzes. Die wichtigste Entscheidung über das Produkt fällt oft schon an dem Tag, an dem jemand Namen auf eine Liste schreibt.`,
        fragen: F('Warum hatte das erste Programm fünf Schritte?', 'Weil fünf Leute daran gearbeitet hatten', 'Weil der Kunde es so bestellt hatte', 'Weil die Programmiersprache es verlangte', 'Weil drei Schritte verboten waren') },
      { text: `Warum ist das so? Zwei Teile eines Systems müssen irgendwo zusammenpassen, so wie ein Stecker und eine Steckdose. Fachleute sprechen von einer Schnittstelle. Damit sie funktioniert, müssen sich die Menschen abstimmen, die beide Seiten bauen. Sie müssen reden.

Wo das Reden leicht ist, etwa am selben Tisch, entstehen enge, fein abgestimmte Verbindungen. Wo es schwer ist, zum Beispiel zwischen zwei Standorten oder zwei zerstrittenen Abteilungen, hält man den Kontakt so klein wie möglich. Dort entsteht dann eine klare Grenze im Produkt. Manchmal ist das gut, manchmal schlecht. Das Gesetz sagt nicht, dass eine bestimmte Aufteilung falsch ist. Es sagt nur: Die Grenzen zwischen Menschen werden zu Grenzen in dem, was sie bauen. Ob man das will oder nicht, sollte man vorher überlegen.`,
        fragen: F('Was entsteht dort, wo Menschen schwer miteinander reden können?', 'Eine Grenze im Produkt', 'Eine besonders enge Verbindung', 'Ein höherer Preis', 'Ein größeres Team') },
      { text: `Je größer ein Team wird, desto stärker wirkt das Gesetz. Das lässt sich ausrechnen. Bei fünf Personen gibt es zehn mögliche Gesprächspaare. Bei zehn Personen sind es schon 45 und bei fünfzig ganze 1225. Niemand kann so viele Verbindungen pflegen. Also baut man Abteilungen, Hierarchien und Besprechungen ein, damit nicht jeder mit jedem sprechen muss.

Das ist vernünftig und unvermeidbar. Aber jede dieser Regeln schneidet auch Wege ab. Die Idee aus dem Kundendienst erreicht die Entwicklung erst nach drei Sitzungen, und unterwegs verliert sie die Hälfte ihres Inhalts. Im fertigen Produkt findet man dann eine Funktion, die technisch glänzt, nach der aber kein einziger Kunde gefragt hat. Nicht weil jemand dumm war, sondern weil zwei Menschen, die sich hätten unterhalten müssen, einander nie begegnet sind.`,
        fragen: F('Wie viele Gesprächspaare gibt es bei zehn Personen?', '45', '10', '20', '100') },
      { text: `Ist das nun mehr als eine witzige Beobachtung? Forscher der Harvard Business School haben es untersucht. Sie verglichen Programme mit ähnlicher Aufgabe, die auf verschiedene Arten entstanden waren. Die einen stammten von Firmen, in denen ein festes Team eng an einem Ort zusammenarbeitete. Die anderen wurden von Freiwilligen gebaut, die über die ganze Welt verteilt waren und sich nur lose abstimmten.

Das Ergebnis passte zu Conways Gesetz. Die Programme der verstreuten Gruppen bestanden aus deutlich unabhängigeren Bausteinen. Man konnte einen Teil ändern, ohne dass überall etwas kaputtging. Die Programme der engen Teams waren stärker ineinander verwoben. Vierzig Jahre nachdem eine Zeitschrift aus demselben Haus den Beweis vermisst hatte, kam er also ausgerechnet aus Harvard.`,
        fragen: F('Wie sahen die Programme der verstreuten Freiwilligen aus?', 'Sie bestanden aus unabhängigeren Bausteinen', 'Sie waren stärker ineinander verwoben', 'Sie funktionierten nie', 'Sie waren alle gleich lang') },
      { text: `Wenn das Team das Produkt formt, kann man den Spieß auch umdrehen. Man überlegt zuerst, wie das Produkt aussehen soll, und stellt dann die Teams entsprechend auf. In der Fachsprache heißt das "umgekehrtes Conway-Manöver".

Bekannt ist das Beispiel Amazon. Dort setzte man früh auf kleine Teams, die jeweils für einen Bereich komplett verantwortlich sind, von der Idee bis zum Betrieb. Ein Team sollte nur so groß sein, dass zwei Pizzen für alle reichen. Untereinander sollten die Teams über klar festgelegte technische Schnittstellen arbeiten statt über Absprachen im Flur. So entstand eine Firma aus vielen kleinen, austauschbaren Bausteinen, und die Technik sah bald genauso aus. Man muss diese Arbeitsweise nicht mögen. Aber sie zeigt, dass der Plan für ein Team zugleich ein Plan für das Ergebnis ist.`,
        fragen: F('Was ist das umgekehrte Conway-Manöver?', 'Man plant erst das Produkt und stellt dann die Teams danach auf', 'Man löst alle Teams auf', 'Man lässt die Kunden das Produkt bauen', 'Man wechselt jede Woche den Chef') },
      { text: `Das Gesetz gilt weit über die Technik hinaus. Conway selbst meinte es für alle Systeme, die Menschen entwerfen. Denken Sie an ein Krankenhaus. Für die Ärzte ist es in Fachgebiete geordnet, für den Patienten ist es ein einziger Aufenthalt. Wenn die Abteilungen kaum miteinander sprechen, erzählt der Kranke seine Geschichte fünfmal und bekommt drei verschiedene Auskünfte.

Oder denken Sie an eine Veranstaltung. Die Technik, die Musik und die Moderation planen jeweils für sich. Jede Gruppe macht ihre Sache gut. Trotzdem entstehen zwischen den Teilen peinliche Pausen, weil niemand die Übergänge besprochen hat. Das Publikum sieht nicht die drei guten Teile. Es sieht die Lücken dazwischen. Wer eine Veranstaltung rund machen will, muss deshalb vor allem die Gespräche an den Nahtstellen organisieren.`,
        fragen: F('Was fällt dem Publikum bei schlechter Abstimmung auf?', 'Die Lücken zwischen den Teilen', 'Die gute Arbeit jeder Gruppe', 'Die Zahl der Helfer', 'Der Preis der Technik') },
      { text: `Auch in der Werbung lässt sich das beobachten. Eine Firma gibt die Webseite bei einer Agentur in Auftrag, die Videos bei einer zweiten und die Beiträge in den sozialen Netzwerken bei einem Praktikanten. Alle drei sind fleißig, aber sie haben nie gemeinsam an einem Tisch gesessen. Das Ergebnis sieht aus wie drei verschiedene Firmen. Die Webseite klingt förmlich, die Videos sind frech, und in den Beiträgen gibt es plötzlich andere Farben.

Der Kunde denkt nicht: Da fehlt eine Abstimmung. Er denkt: Irgendwie wirkt das unseriös. Wer Firmen berät, sollte deshalb nicht nur fragen, was sie veröffentlichen. Er sollte auch fragen, wer dort mit wem spricht. Oft ist nicht ein neues Logo die Lösung, sondern ein fester Termin, eine halbe Stunde pro Woche.`,
        fragen: F('Was ist laut Text oft die bessere Lösung als ein neues Logo?', 'Ein fester Termin, bei dem alle miteinander sprechen', 'Eine vierte Agentur', 'Ein teureres Video', 'Eine längere Webseite') },
      { text: `Natürlich hat jedes Gesetz dieser Art seine Grenzen. Es ist eine Beobachtung und kein Naturgesetz. Streng genommen beschreibt es nur, dass Team und Produkt einander ähneln. Es beweist nicht, was die Ursache ist. Manchmal prägt auch das Produkt die Organisation. Wer seit dreißig Jahren dieselbe Maschine baut, hat irgendwann genau die Abteilungen, die zu dieser Maschine passen, und kann sich ein anderes Gerät kaum noch vorstellen.

Das erklärt übrigens, warum es erfolgreichen Firmen oft so schwerfällt, etwas völlig Neues zu entwickeln. Es fehlt ihnen nicht an klugen Leuten. Ihre Struktur produziert einfach immer wieder die alte Antwort. Wer Neues will, gründet deshalb oft eine kleine, getrennte Gruppe, die nicht über die gewohnten Wege gehen muss.`,
        fragen: F('Warum fällt erfolgreichen Firmen Neues oft schwer?', 'Ihre Struktur bringt immer wieder die alte Antwort hervor', 'Ihnen fehlen kluge Leute', 'Sie haben zu wenig Geld', 'Ihre Kunden verbieten es') },
      { text: `Wie können Sie das Gesetz für sich nutzen? Vor dem nächsten Projekt hilft eine einfache Zeichnung. Malen Sie links die Teile, aus denen das Ergebnis bestehen soll, und rechts die Menschen, die daran arbeiten. Verbinden Sie, wer für was zuständig ist. Dann schauen Sie auf die Stellen, an denen zwei Teile eng zusammenpassen müssen. Haben die zuständigen Leute auch wirklich Kontakt?

Wo eine Linie fehlt, entsteht später ein Problem, das können Sie fast vorhersagen. Dann haben Sie zwei Möglichkeiten. Entweder Sie bringen die beiden ins Gespräch, oder Sie trennen die Teile so sauber, dass kein Gespräch mehr nötig ist. Beides ist in Ordnung. Gefährlich ist nur die dritte Variante, die leider am häufigsten vorkommt: zu hoffen, dass es schon irgendwie passen wird.`,
        fragen: F('Was sollte man prüfen, wo zwei Teile eng zusammenpassen müssen?', 'Ob die zuständigen Leute wirklich Kontakt haben', 'Ob die Zeichnung schön aussieht', 'Ob jemand Urlaub hat', 'Ob es billigere Teile gibt') },
      { text: `Vielleicht ist das Schönste an Conways Gesetz, dass es den Blick verschiebt. Wenn etwas schlecht gemacht ist, suchen wir gern nach einem Schuldigen. Wer hat diesen Unsinn gebaut? Conway würde eine andere Frage stellen: Wer hat hier nicht mit wem geredet?

Das ist nicht nur freundlicher, sondern auch nützlicher. Einen Schuldigen kann man austauschen, und danach passiert meistens das Gleiche. Ein fehlendes Gespräch kann man nachholen. Achten Sie in den nächsten Tagen einmal darauf, bei einer verwirrenden App, einem chaotischen Amt oder einem Fest, bei dem es zwei Nudelsalate und keine Teller gibt. Fast immer können Sie in dem Ergebnis die Menschen dahinter erkennen, und die Stelle, an der zwischen ihnen Stille war.`,
        fragen: F('Welche Frage würde Conway stellen, wenn etwas schlecht gemacht ist?', 'Wer hat hier nicht mit wem geredet?', 'Wer ist schuld?', 'Was hat das gekostet?', 'Wann war der Abgabetermin?') },
    ],
    begriffe: [
      { wort: 'nachbilden', erkl: 'Etwas so formen, dass es einem Vorbild gleicht.' },
      { wort: 'die Schnittstelle', erkl: 'Die Stelle, an der zwei Teile oder Systeme verbunden sind.' },
      { wort: 'den Spieß umdrehen', erkl: 'Eine Lage so ändern, dass nun das Gegenteil gilt.' },
      { wort: 'die Nahtstelle', erkl: 'Der Punkt, an dem zwei Teile zusammenkommen.' },
      { wort: 'verwoben', erkl: 'Eng miteinander verbunden, wie Fäden in einem Stoff.' },
    ],
    quellen: [
      { name: 'Wikipedia: Conway\'s law', url: 'https://en.wikipedia.org/wiki/Conway%27s_law' },
      { name: 'Melvin Conway (1968), How Do Committees Invent?', url: 'https://www.melconway.com/Home/Committees_Paper.html' },
      { name: 'MacCormack, Rusnak & Baldwin, Exploring the Duality (Harvard Business School)', url: 'https://www.hbs.edu/faculty/Pages/item.aspx?num=32255' },
    ],
  },
  {
    id: 'lang-ges-4', thema: 'gesetze', titel: 'Chestertons Zaun: Erst verstehen, dann abreißen',
    abschnitte: [
      { text: `Stellen Sie sich einen Zaun vor, der quer über eine einsame Landstraße läuft. Kein Haus, kein Tier, kein Schild weit und breit. Ein Spaziergänger bleibt stehen und schüttelt den Kopf. "Ich sehe keinen Sinn in diesem Ding, weg damit!" Ein zweiter antwortet: "Wenn du den Sinn nicht siehst, lasse ich dich den Zaun ganz sicher nicht abreißen. Geh weg und denk nach. Wenn du wiederkommst und mir sagen kannst, wozu er da ist, dann erlaube ich es dir vielleicht."

So ähnlich beschrieb es der englische Schriftsteller Gilbert Keith Chesterton 1929 in seinem Buch "The Thing". Aus der kleinen Szene wurde eine bekannte Denkregel: Chestertons Zaun. Sie besagt, dass man etwas erst ändern oder abschaffen sollte, wenn man verstanden hat, warum es überhaupt da ist.`,
        fragen: F('Was besagt Chestertons Zaun?', 'Man sollte etwas erst abschaffen, wenn man seinen Grund verstanden hat', 'Man sollte niemals etwas verändern', 'Jede Straße braucht einen Zaun', 'Alte Dinge sind immer nutzlos') },
      { text: `Chesterton wurde 1874 in London geboren und war zu seiner Zeit ein Star. Er schrieb Zeitungsartikel, Gedichte, Bücher über den christlichen Glauben und die Krimis um Father Brown, einen unscheinbaren Priester, der Verbrechen löst. Man nannte ihn den Fürsten des Paradoxen, weil er bekannte Sprüche gern umdrehte, bis sie plötzlich etwas Neues sagten.

Mit dem Bild vom Zaun wandte er sich gegen Reformer seiner Zeit, die alte Einrichtungen schnell für überholt erklärten. Er selbst verteidigte die Tradition. Man muss seine Ansichten aber nicht teilen, um die Regel nützlich zu finden. Sie richtet sich nämlich nicht gegen Veränderung. Der kluge Reformer darf den Zaun am Ende ja abreißen. Er muss nur vorher seine Hausaufgaben machen. Die Regel bremst also nicht den Fortschritt, sondern die Überheblichkeit.`,
        fragen: F('Wogegen richtet sich die Regel laut Text?', 'Gegen Überheblichkeit, nicht gegen Veränderung', 'Gegen jede Art von Fortschritt', 'Gegen Krimis und Gedichte', 'Gegen den Bau von Straßen') },
      { text: `Dahinter steckt eine einfache Überlegung. Zäune wachsen nicht von selbst. Jemand hat Holz gekauft, Löcher gegraben und einen ganzen Tag gearbeitet. Menschen tun so etwas selten ohne Grund. Vielleicht war der Grund dumm, vielleicht gilt er längst nicht mehr. Vielleicht steht hinter der nächsten Kurve aber auch ein Stier.

Wenn ich den Zweck nicht sehe, kann das also zwei Dinge bedeuten. Entweder gibt es keinen, oder mir fehlt eine Information. Unser Gehirn mag die erste Erklärung lieber, denn dann sind wir die Klugen und die anderen die Dummen. Chesterton dreht die Beweislast um. Nicht der Zaun muss sich rechtfertigen. Wer ihn abreißen will, muss zeigen, dass er ihn verstanden hat. Das kostet oft nur eine Frage, und es kann eine Katastrophe verhindern.`,
        fragen: F('Was kann es bedeuten, wenn ich keinen Zweck sehe?', 'Es gibt keinen, oder mir fehlt eine Information', 'Der Zaun ist auf jeden Fall nutzlos', 'Der Besitzer ist dumm', 'Der Zaun ist neu') },
      { text: `Wie eine solche Katastrophe aussehen kann, zeigt ein Beispiel aus China. 1958 begann dort unter Mao Zedong eine riesige Kampagne gegen vier Plagen: Ratten, Fliegen, Mücken und Spatzen. Die Spatzen standen auf der Liste, weil sie Getreide fraßen. Für die Planer war die Rechnung klar. Weniger Spatzen bedeuten mehr Korn für die Menschen.

Im ganzen Land machten die Leute mit Töpfen und Trommeln Lärm, damit die Vögel nirgends landen konnten, bis sie erschöpft vom Himmel fielen. Nester wurden zerstört. Nach Angaben der Regierung wurden Hunderte Millionen Vögel getötet, vielleicht noch weit mehr, auch wenn man diesen Zahlen nicht ganz trauen kann. Der Zaun war abgerissen. Niemand an der Spitze hatte ernsthaft gefragt, was Spatzen eigentlich sonst noch tun.`,
        fragen: F('Warum wollte man die Spatzen loswerden?', 'Weil sie Getreide fraßen', 'Weil sie zu laut sangen', 'Weil sie Menschen angriffen', 'Weil sie Krankheiten heilten') },
      { text: `Spatzen fressen nämlich nicht nur Korn. Sie fressen auch große Mengen Insekten, vor allem wenn sie ihre Jungen füttern. Als die Vögel fehlten, konnten sich Schädlinge ungestört vermehren und fielen über die Felder her. Der Vogelforscher Zheng Zuoxin gehörte zu denen, die auf diesen Zusammenhang hinwiesen. 1960 wurden die Spatzen von der Liste gestrichen und durch Bettwanzen ersetzt.

Da war es längst zu spät. Zwischen 1959 und 1961 starben in China viele Millionen Menschen an Hunger. Die toten Spatzen waren dafür nur eine von mehreren Ursachen. Schlimmer wirkten die verfehlte Politik und falsche Erntezahlen. Aber sie wurden zum Sinnbild dafür, was passiert, wenn man in ein System eingreift, das man nicht verstanden hat, und wenn sich keiner traut, laut zu widersprechen.`,
        fragen: F('Welche Aufgabe der Spatzen hatte man übersehen?', 'Sie fressen große Mengen Insekten', 'Sie verteilen Wasser auf den Feldern', 'Sie vertreiben die Ratten', 'Sie warnen vor Stürmen') },
      { text: `Ein zweites Beispiel spielt in den USA, im Yellowstone-Nationalpark. Dort galten Wölfe lange als Feinde. Sie rissen Vieh und machten Angst, also wurden sie gejagt. 1926 waren die letzten getötet. Ohne ihren wichtigsten Gegner vermehrten sich die Hirsche. Sie fraßen junge Bäume und Sträucher an, und schon wenige Jahre später beschrieben Forscher das Weideland als erbärmlich.

Jahrzehntelang musste der Park nun selbst tun, was die Wölfe umsonst erledigt hatten. Er ließ Hirsche fangen und abschießen. 1995 und 1996 brachte man schließlich 31 Wölfe aus Kanada zurück. Danach ging die Zahl der Hirsche deutlich zurück, an manchen Stellen erholten sich Weiden und Pappeln, und auch Biber siedelten sich wieder häufiger an.`,
        fragen: F('Was geschah, nachdem die Wölfe verschwunden waren?', 'Die Hirsche vermehrten sich und fraßen junge Bäume an', 'Die Hirsche starben aus', 'Es wuchsen viel mehr Bäume', 'Der Park wurde geschlossen') },
      { text: `So wird die Geschichte oft erzählt, und im Kern stimmt sie. Zur Ehrlichkeit gehört aber, dass Forscher bis heute darüber streiten, wie groß der Anteil der Wölfe wirklich war. Auch Bären, Jäger, strenge Winter und Trockenheit spielten eine Rolle. Und nicht alles ist zurückgekehrt. Manche Bäche haben sich in den Jahrzehnten ohne Wölfe so tief eingegraben, dass die alten Feuchtgebiete nicht einfach wieder entstehen.

Darin steckt eine zweite Lehre, die über Chesterton hinausgeht. Ein Zaun, den man abgerissen hat, lässt sich später nicht immer an derselben Stelle wieder aufstellen. Das Gelände hat sich verändert. Deshalb lohnt sich die Vorsicht vor allem bei Entscheidungen, die man schlecht rückgängig machen kann. Bei allem anderen darf man ruhig etwas mutiger sein.`,
        fragen: F('Bei welchen Entscheidungen lohnt sich Vorsicht besonders?', 'Bei solchen, die man schlecht rückgängig machen kann', 'Bei allen gleich stark', 'Nur bei Entscheidungen über Tiere', 'Bei solchen, die schnell gehen') },
      { text: `Im Arbeitsleben stehen überall solche Zäune. Eine neue Chefin kommt in eine Firma und entdeckt ein Formular, das alle hassen. Sie schafft es am ersten Tag ab und wird dafür gefeiert. Drei Monate später fehlen genau diese Angaben bei einer Steuerprüfung. Oder ein junger Programmierer löscht eine seltsame Zeile, die scheinbar nichts tut. In der Nacht zum Monatsende bricht das System zusammen.

Solche Fehler machen meistens nicht die Faulen, sondern die Motivierten. Wer neu ist, sieht vieles klarer, weil er nicht daran gewöhnt ist. Das ist ein Geschenk, und man sollte es nutzen. Aber Neulinge wissen eben auch nicht, welche Probleme es früher gab. Am besten schreibt man in den ersten Wochen alles auf, was einem merkwürdig vorkommt, und fragt danach.`,
        fragen: F('Was rät der Text neuen Mitarbeitern?', 'Merkwürdiges aufzuschreiben und danach zu fragen', 'Alles am ersten Tag abzuschaffen', 'Nie etwas zu kritisieren', 'Nur nachts zu arbeiten') },
      { text: `Die entscheidende Frage lautet dabei nicht "Warum macht ihr das so umständlich?". Das klingt nach einem Vorwurf, und der andere verteidigt sich. Besser ist: "Welches Problem hat das damals gelöst?" Diese Frage setzt voraus, dass es einen vernünftigen Grund gab. Sie ist höflich, und man lernt etwas.

Danach gibt es drei mögliche Antworten. Erstens: Das Problem gibt es noch, dann bleibt der Zaun, oder man baut etwas Besseres. Zweitens: Das Problem ist verschwunden, dann kann er weg, und zwar mit gutem Gewissen. Drittens: Keiner weiß es mehr. Dann empfiehlt sich ein Test. Man nimmt die Regel für zwei Wochen heraus und beobachtet, wer sich beschwert. Manchmal ist es niemand. Manchmal erfährt man erst dann, wozu sie gut war.`,
        fragen: F('Welche Frage empfiehlt der Text?', '"Welches Problem hat das damals gelöst?"', '"Warum macht ihr das so umständlich?"', '"Wer hat diesen Unsinn erfunden?"', '"Wann schaffen wir das endlich ab?"') },
      { text: `Natürlich kann man die Regel auch missbrauchen. "Das haben wir schon immer so gemacht" ist das genaue Gegenteil von Chestertons Gedanken, klingt aber ähnlich. Wer so spricht, kennt den Grund meistens selbst nicht und will nur seine Ruhe. Und manche Zäune wurden nie aus guten Gründen gebaut. Viele Gesetze und Bräuche haben Menschen ausgeschlossen, weil andere davon profitierten.

Gerade dann hilft es aber, den wahren Zweck zu kennen. Wer versteht, wem eine ungerechte Regel nützt, kann sie wirksamer bekämpfen als jemand, der sie nur für ein Missverständnis hält. Verstehen heißt also nicht zustimmen. Es heißt, genau zu wissen, was man einreißt, wer dahintersteht und was an die frei gewordene Stelle kommen soll.`,
        fragen: F('Warum sollte man auch ungerechte Regeln verstehen?', 'Weil man sie dann wirksamer bekämpfen kann', 'Weil man ihnen dann zustimmen muss', 'Weil sie dadurch gerecht werden', 'Weil man sie dann behalten darf') },
      { text: `Auch im Privaten begegnen uns Zäune. Vielleicht besteht Ihre Großmutter darauf, dass sonntags alle am selben Tisch essen. Vielleicht ruft Ihr Freund immer an, bevor er vorbeikommt, obwohl Sie ihm gesagt haben, dass das nicht nötig ist. Solche Gewohnheiten wirken manchmal altmodisch oder lästig. Fragt man nach, kommen oft Geschichten zum Vorschein, die man noch nie gehört hat.

Sogar die eigenen Zäune lohnen einen Blick. Warum sagen Sie bei Streit nichts? Warum arbeiten Sie immer bis zur letzten Minute? Wahrscheinlich hat Ihnen dieses Verhalten irgendwann einmal geholfen. Wer sich nur befiehlt, damit aufzuhören, scheitert häufig. Wer erkennt, wovor der Zaun ihn schützen sollte, kann sich überlegen, ob dort überhaupt noch ein Stier steht.`,
        fragen: F('Was sagt der Text über eigene Gewohnheiten?', 'Sie haben wahrscheinlich irgendwann einmal geholfen', 'Man kann sie einfach verbieten', 'Sie sind immer schlecht', 'Sie haben nie einen Grund') },
      { text: `Mit Chestertons Zaun im Kopf verändert sich die Art, wie man durch die Welt geht. Man wird ein wenig langsamer im Urteilen und dafür neugieriger. Hinter vielen scheinbar sinnlosen Dingen steckt eine kluge Lösung für ein vergessenes Problem. Und wenn doch nichts dahintersteckt, weiß man es wenigstens genau.

Vielleicht ist das die beste Haltung für jeden, der etwas bewegen will: mutig genug, um alte Zäune abzureißen, und bescheiden genug, um vorher zu klopfen. Beim nächsten Mal, wenn Ihnen der Satz "Das ist doch völlig sinnlos" auf der Zunge liegt, halten Sie kurz inne. Ergänzen Sie ihn um ein einziges Wort: "Das ist doch völlig sinnlos, oder?" Dann warten Sie ab. Die Antwort könnte der interessanteste Teil des Tages werden.`,
        fragen: F('Welche Haltung empfiehlt der Text am Ende?', 'Mutig zum Abreißen und bescheiden genug, vorher zu fragen', 'Alles Alte sofort zu beseitigen', 'Niemals einen Zaun anzufassen', 'Schnell zu urteilen und weiterzugehen') },
    ],
    begriffe: [
      { wort: 'überholt', erkl: 'Nicht mehr zeitgemäß, veraltet.' },
      { wort: 'die Beweislast', erkl: 'Die Pflicht, etwas zu beweisen.' },
      { wort: 'das Sinnbild', erkl: 'Ein Bild oder Beispiel, das für etwas Größeres steht.' },
      { wort: 'etwas rückgängig machen', erkl: 'Etwas wieder so herstellen, wie es vorher war.' },
      { wort: 'innehalten', erkl: 'Kurz aufhören und nachdenken.' },
    ],
    quellen: [
      { name: 'G. K. Chesterton: Taking a Fence Down (American Chesterton Society)', url: 'https://www.chesterton.org/taking-a-fence-down/' },
      { name: 'Wikipedia: G. K. Chesterton', url: 'https://en.wikipedia.org/wiki/G._K._Chesterton' },
      { name: 'Wikipedia: Four Pests campaign', url: 'https://en.wikipedia.org/wiki/Four_Pests_campaign' },
      { name: 'Wikipedia: History of wolves in Yellowstone', url: 'https://en.wikipedia.org/wiki/History_of_wolves_in_Yellowstone' },
    ],
  },
];
