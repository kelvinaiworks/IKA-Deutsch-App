// Philosophie: 10 Lesetexte. Format siehe js/content/texte.js.
export default [
  {
    id: 'phi-1', thema: 'philosophie', titel: 'Sokrates: Ich weiß, dass ich nichts weiß',
    text: `Sokrates lebte im 5. Jahrhundert vor Christus in Athen. Er schrieb selbst kein einziges Buch. Was wir über ihn wissen, stammt vor allem von seinem Schüler Platon. Trotzdem gilt er als einer der Gründerväter der westlichen Philosophie.

Berühmt ist der Satz "Ich weiß, dass ich nichts weiß". In dieser Form steht er zwar nicht bei Platon, er fasst aber eine Szene gut zusammen. Das Orakel von Delphi hatte gesagt, niemand sei weiser als Sokrates. Er wunderte sich darüber und befragte Politiker, Dichter und Handwerker. Dabei merkte er: Viele glaubten, etwas zu wissen, was sie gar nicht wussten. Er dagegen war sich seiner Unwissenheit bewusst. Darin, so schloss er, lag sein kleiner Vorsprung.

Seine Methode bestand aus Fragen. Er ließ sich eine Meinung erklären und fragte dann so lange nach, bis Widersprüche sichtbar wurden. Diese Art des Gesprächs nennt man bis heute sokratische Methode.

Nicht alle mochten das. 399 vor Christus wurde Sokrates angeklagt, die Jugend zu verderben, und zum Tod verurteilt. Er hätte fliehen können, blieb aber und trank den Schierlingsbecher. Seine Haltung ist bis heute aktuell: Gute Fragen sind oft wertvoller als schnelle Antworten.`,
    fragen: [
      { f: 'Von wem wissen wir das meiste über Sokrates?', o: ['Aus seinen eigenen Büchern', 'Von seinem Schüler Platon', 'Von Aristoteles', 'Aus Briefen seiner Familie'], a: 1 },
      { f: 'Worin lag laut Text der Vorsprung von Sokrates?', o: ['Er war sich seiner Unwissenheit bewusst', 'Er war reicher als andere', 'Er kannte das Orakel persönlich', 'Er hatte viele Bücher gelesen'], a: 0 },
      { f: 'Wie funktioniert die sokratische Methode?', o: ['Man hält lange Vorträge', 'Man schreibt Bücher', 'Man fragt nach, bis Widersprüche sichtbar werden', 'Man stimmt immer zu'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Unwissenheit', erkl: 'Wenn man etwas nicht weiß.' },
      { wort: 'der Vorsprung', erkl: 'Ein Vorteil gegenüber anderen.' },
      { wort: 'anklagen', erkl: 'Jemanden vor Gericht beschuldigen.' },
    ],
    quellen: [
      { name: 'Wikipedia: Ich weiß, dass ich nichts weiß', url: 'https://de.wikipedia.org/wiki/Ich_wei%C3%9F,_dass_ich_nichts_wei%C3%9F' },
      { name: 'Wikipedia: Sokrates', url: 'https://de.wikipedia.org/wiki/Sokrates' },
    ],
  },
  {
    id: 'phi-2', thema: 'philosophie', titel: 'Platons Höhlengleichnis',
    text: `Eines der bekanntesten Bilder der Philosophie stammt von Platon. Er beschreibt es in seinem Werk "Der Staat" und es heißt Höhlengleichnis.

Stellen Sie sich Menschen vor, die seit ihrer Geburt in einer Höhle gefesselt sind. Sie können nur nach vorn auf eine Wand schauen. Hinter ihnen brennt ein Feuer, und davor tragen andere Menschen Gegenstände vorbei. Die Gefangenen sehen nur die Schatten dieser Dinge an der Wand. Weil sie nichts anderes kennen, halten sie die Schatten für die Wirklichkeit.

Nun wird einer von ihnen befreit. Zuerst blendet ihn das Licht, und er versteht nichts. Langsam gewöhnt er sich daran, verlässt die Höhle und sieht die echte Welt und schließlich die Sonne. Er erkennt, dass die Schatten nur Abbilder waren. Als er zurückkehrt, um die anderen zu befreien, glauben sie ihm nicht. Sie lachen ihn aus und würden ihn sogar angreifen.

Platon wollte damit zeigen, wie mühsam der Weg zur Erkenntnis ist. Bildung bedeutet für ihn, sich von bequemen Täuschungen zu lösen. Das Gleichnis passt erstaunlich gut in unsere Zeit. Auch heute sehen viele Menschen die Welt vor allem durch Bildschirme und Feeds, also durch eine Art moderne Schattenwand.`,
    fragen: [
      { f: 'Was sehen die Gefangenen in der Höhle?', o: ['Die Sonne', 'Nur Schatten an der Wand', 'Andere Gefangene', 'Gar nichts'], a: 1 },
      { f: 'Wie reagieren die anderen, als der Befreite zurückkehrt?', o: ['Sie folgen ihm sofort', 'Sie danken ihm', 'Sie glauben ihm nicht und lachen ihn aus', 'Sie schlafen'], a: 2 },
      { f: 'Was bedeutet Bildung für Platon laut Text?', o: ['Sich von bequemen Täuschungen zu lösen', 'Viele Fakten auswendig zu lernen', 'In der Höhle zu bleiben', 'Reich zu werden'], a: 0 },
    ],
    begriffe: [
      { wort: 'das Gleichnis', erkl: 'Eine bildhafte Geschichte, die etwas Abstraktes erklärt.' },
      { wort: 'gefesselt', erkl: 'Mit Seilen oder Ketten festgebunden.' },
      { wort: 'die Erkenntnis', erkl: 'Ein tiefes Verständnis davon, wie etwas wirklich ist.' },
    ],
    quellen: [
      { name: 'Wikipedia: Höhlengleichnis', url: 'https://de.wikipedia.org/wiki/H%C3%B6hlengleichnis' },
    ],
  },
  {
    id: 'phi-3', thema: 'philosophie', titel: 'Aristoteles und die goldene Mitte',
    text: `Was ist ein guter Mensch? Der griechische Philosoph Aristoteles, ein Schüler Platons, gab darauf im 4. Jahrhundert vor Christus eine praktische Antwort. In seiner "Nikomachischen Ethik" beschreibt er Tugend als die richtige Mitte zwischen zwei Extremen.

Ein Beispiel ist der Mut. Wer zu wenig davon hat, ist feige und läuft vor jeder Gefahr weg. Wer zu viel hat, wird tollkühn und bringt sich unnötig in Gefahr. Der mutige Mensch liegt dazwischen: Er stellt sich Gefahren, wenn es sinnvoll ist. Ähnlich ist Großzügigkeit die Mitte zwischen Geiz und Verschwendung.

Wichtig ist: Die Mitte ist kein mathematischer Durchschnitt. Sie hängt von der Person und der Situation ab. Ein Feuerwehrmann braucht in einem brennenden Haus eine andere Art von Mut als ein Student vor einer Prüfung.

Außerdem betonte Aristoteles, dass man Tugend durch Übung lernt, nicht durch Lesen. Man wird gerecht, indem man gerecht handelt, und mutig, indem man mutige Dinge tut. Charakter entsteht also durch Gewohnheit. Diese Idee wirkt bis heute, zum Beispiel in der Führung: Ein guter Chef ist weder zu streng noch zu nachgiebig, sondern findet je nach Lage das richtige Maß.`,
    fragen: [
      { f: 'Was ist Tugend laut Aristoteles?', o: ['Das größte mögliche Extrem', 'Die richtige Mitte zwischen zwei Extremen', 'Ein mathematischer Durchschnitt', 'Reichtum'], a: 1 },
      { f: 'Zwischen welchen Extremen liegt der Mut?', o: ['Feigheit und Tollkühnheit', 'Geiz und Verschwendung', 'Angst und Freude', 'Arbeit und Ruhe'], a: 0 },
      { f: 'Wie lernt man Tugend laut Aristoteles?', o: ['Durch Lesen', 'Durch Geburt', 'Durch Übung und Gewohnheit', 'Gar nicht'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Tugend', erkl: 'Eine gute Charaktereigenschaft, zum Beispiel Mut oder Ehrlichkeit.' },
      { wort: 'tollkühn', erkl: 'So mutig, dass es leichtsinnig und gefährlich ist.' },
      { wort: 'nachgiebig', erkl: 'Zu schnell bereit, anderen ihren Willen zu lassen.' },
    ],
    quellen: [
      { name: 'Wikipedia: Mesotes', url: 'https://de.wikipedia.org/wiki/Mesotes' },
      { name: 'Wikipedia: Nikomachische Ethik', url: 'https://de.wikipedia.org/wiki/Nikomachische_Ethik' },
    ],
  },
  {
    id: 'phi-4', thema: 'philosophie', titel: 'Die Stoiker: Was liegt in meiner Macht?',
    text: `Die Stoa ist eine Philosophenschule, die um 300 vor Christus in Athen entstand. Ihr Name kommt von einer bemalten Säulenhalle, in der ihr Gründer Zenon lehrte. Heute erlebt der Stoizismus ein Comeback, besonders bei Unternehmern und Sportlern.

Der Kern lässt sich mit einem Gedanken des Philosophen Epiktet erklären. Epiktet war ein ehemaliger Sklave. Er unterschied zwischen Dingen, die in unserer Macht liegen, und Dingen, die es nicht tun. In unserer Macht liegen unsere Urteile, unsere Entscheidungen und unser Handeln. Nicht in unserer Macht liegen zum Beispiel das Wetter, die Meinung anderer oder ob wir krank werden. Wer sich über das zweite aufregt, verschwendet seine Kraft.

Ein berühmter Stoiker war der römische Kaiser Mark Aurel. In seinen privaten Notizen, die heute "Selbstbetrachtungen" heißen, ermahnte er sich immer wieder, ruhig und gerecht zu bleiben. Auch Seneca, ein reicher Politiker, schrieb viel über den richtigen Umgang mit Zeit und Ärger.

Oft wird Stoizismus mit Gefühllosigkeit verwechselt. Das trifft es nicht. Es geht nicht darum, nichts zu fühlen, sondern sich nicht von Gefühlen beherrschen zu lassen. Im Alltag hilft eine einfache Frage: Liegt das in meiner Macht? Wenn ja, handle. Wenn nein, lass es los.`,
    fragen: [
      { f: 'Woher hat die Stoa ihren Namen?', o: ['Von ihrem Gründer', 'Von einer bemalten Säulenhalle', 'Von einem Berg', 'Von einem römischen Kaiser'], a: 1 },
      { f: 'Was liegt laut Epiktet in unserer Macht?', o: ['Das Wetter', 'Die Meinung anderer', 'Unsere Urteile und unser Handeln', 'Unsere Gesundheit'], a: 2 },
      { f: 'Womit wird Stoizismus oft verwechselt?', o: ['Mit Gefühllosigkeit', 'Mit Religion', 'Mit Sport', 'Mit Politik'], a: 0 },
    ],
    begriffe: [
      { wort: 'die Säulenhalle', erkl: 'Ein Gebäude mit einem Dach, das von Säulen getragen wird.' },
      { wort: 'ermahnen', erkl: 'Jemanden ernst an etwas erinnern.' },
      { wort: 'beherrschen', erkl: 'Kontrolle über etwas oder jemanden haben.' },
    ],
    quellen: [
      { name: 'Wikipedia: Stoa', url: 'https://de.wikipedia.org/wiki/Stoa' },
      { name: 'Wikipedia: Epiktet', url: 'https://de.wikipedia.org/wiki/Epiktet' },
    ],
  },
  {
    id: 'phi-5', thema: 'philosophie', titel: 'Descartes: Ich denke, also bin ich',
    text: `Kann man sich überhaupt bei irgendetwas sicher sein? Diese Frage stellte sich der französische Philosoph René Descartes im 17. Jahrhundert. Seine Antwort wurde zu einem der berühmtesten Sätze der Philosophie.

Descartes beschloss, an allem zu zweifeln, an dem man nur irgendwie zweifeln kann. Unsere Sinne täuschen uns manchmal, also kann man ihnen nicht völlig trauen. Im Traum halten wir Dinge für echt, die es nicht gibt. Descartes ging noch weiter: Vielleicht gibt es einen bösen Geist, der uns alles nur vorgaukelt, sogar dass zwei plus drei fünf ist.

Doch dann stieß er auf etwas, das nicht zu bezweifeln war. Selbst wenn er sich in allem täuscht, muss es ihn geben, der sich täuscht. Wer zweifelt, denkt. Und wer denkt, existiert. Daraus entstand der Satz "Ich denke, also bin ich", auf Latein "Cogito, ergo sum". Er steht in ähnlicher Form in Descartes' Schrift "Abhandlung über die Methode" von 1637.

Von diesem sicheren Punkt aus wollte Descartes das ganze Wissen neu aufbauen, wie ein Haus auf einem festen Fundament. Seine Methode des radikalen Zweifels prägte die moderne Wissenschaft. Sie erinnert daran, Annahmen zu prüfen, statt sie einfach zu übernehmen.`,
    fragen: [
      { f: 'Was beschloss Descartes zu tun?', o: ['An allem zu zweifeln, woran man zweifeln kann', 'Allem zu glauben', 'Nur Mathematik zu machen', 'Nicht mehr zu denken'], a: 0 },
      { f: 'Was konnte Descartes nicht bezweifeln?', o: ['Dass zwei plus drei fünf ist', 'Dass seine Sinne richtig sind', 'Dass er existiert, weil er denkt', 'Dass er träumt'], a: 2 },
      { f: 'Womit vergleicht der Text Descartes\' Plan?', o: ['Mit einer Reise', 'Mit einem Haus auf einem festen Fundament', 'Mit einem Spiel', 'Mit einem Garten'], a: 1 },
    ],
    begriffe: [
      { wort: 'zweifeln', erkl: 'Unsicher sein, ob etwas wahr ist.' },
      { wort: 'vorgaukeln', erkl: 'Jemandem etwas Falsches als echt zeigen.' },
      { wort: 'das Fundament', erkl: 'Der feste Unterbau, auf dem etwas steht.' },
    ],
    quellen: [
      { name: 'Wikipedia: Cogito ergo sum', url: 'https://de.wikipedia.org/wiki/Cogito_ergo_sum' },
      { name: 'Wikipedia: René Descartes', url: 'https://de.wikipedia.org/wiki/Ren%C3%A9_Descartes' },
    ],
  },
  {
    id: 'phi-6', thema: 'philosophie', titel: 'Kants kategorischer Imperativ',
    text: `Immanuel Kant lebte im 18. Jahrhundert in Königsberg und verließ seine Heimatstadt fast nie. Trotzdem veränderte er das Denken in ganz Europa. Besonders bekannt ist seine Antwort auf die Frage, wie man moralisch richtig handelt.

Kant suchte eine Regel, die für alle Menschen gilt, egal welche Wünsche oder Ziele sie haben. Er nannte sie den kategorischen Imperativ. In seiner Schrift "Grundlegung zur Metaphysik der Sitten" von 1785 lautet eine Form ungefähr so: Handle nur nach der Regel, von der du zugleich wollen kannst, dass sie ein allgemeines Gesetz wird.

Ein Beispiel macht das klar. Darf ich ein Versprechen machen, das ich nicht halten will, um an Geld zu kommen? Kant fragt: Was wäre, wenn das alle täten? Dann würde niemand mehr einem Versprechen glauben, und Versprechen gäbe es gar nicht mehr. Die Regel zerstört sich selbst. Also ist die Lüge falsch.

Eine zweite Form ist ebenso berühmt: Behandle Menschen nie nur als Mittel zum Zweck, sondern immer auch als Zweck an sich. Man darf andere also nicht einfach benutzen. Diese Idee der Menschenwürde findet sich bis heute im ersten Artikel des deutschen Grundgesetzes: "Die Würde des Menschen ist unantastbar."`,
    fragen: [
      { f: 'Was fragt Kant beim Beispiel mit dem Versprechen?', o: ['Wie viel Geld man bekommt', 'Was wäre, wenn das alle täten', 'Ob es jemand merkt', 'Was die Eltern sagen'], a: 1 },
      { f: 'Was besagt die zweite Form des Imperativs?', o: ['Menschen nie nur als Mittel zum Zweck behandeln', 'Immer die Wahrheit über andere sagen', 'Gesetze immer befolgen', 'Zuerst an sich denken'], a: 0 },
      { f: 'Wo findet sich die Idee der Menschenwürde heute?', o: ['In der Bibel', 'Im Strafgesetzbuch', 'Im ersten Artikel des Grundgesetzes', 'Nirgends'], a: 2 },
    ],
    begriffe: [
      { wort: 'der Imperativ', erkl: 'Ein Befehl oder eine Aufforderung.' },
      { wort: 'allgemein', erkl: 'Für alle gültig.' },
      { wort: 'unantastbar', erkl: 'So geschützt, dass niemand es verletzen darf.' },
    ],
    quellen: [
      { name: 'Wikipedia: Kategorischer Imperativ', url: 'https://de.wikipedia.org/wiki/Kategorischer_Imperativ' },
      { name: 'Grundgesetz Art. 1 (gesetze-im-internet.de)', url: 'https://www.gesetze-im-internet.de/gg/art_1.html' },
    ],
  },
  {
    id: 'phi-7', thema: 'philosophie', titel: 'Das Trolley-Problem',
    text: `Eine Straßenbahn rast auf fünf Menschen zu, die auf den Gleisen festgebunden sind. Sie stehen an einer Weiche. Wenn Sie den Hebel umlegen, fährt die Bahn auf ein anderes Gleis. Dort liegt aber ein Mensch. Würden Sie den Hebel umlegen?

Dieses Gedankenexperiment stammt von der britischen Philosophin Philippa Foot aus dem Jahr 1967. Es heißt Trolley-Problem, weil Straßenbahn auf Englisch "trolley" heißt. In Umfragen sagen die meisten Menschen: Ja, man sollte den Hebel umlegen. Ein Toter ist schlimm, fünf Tote sind schlimmer.

Diese Antwort passt zum Utilitarismus. Diese Denkrichtung, vertreten etwa von Jeremy Bentham und John Stuart Mill, sagt: Richtig ist, was insgesamt das meiste Wohl bringt. Doch die Philosophin Judith Jarvis Thomson veränderte das Beispiel. Diesmal stehen Sie auf einer Brücke neben einem sehr schweren Mann. Nur wenn Sie ihn hinunterstoßen, wird die Bahn gestoppt. Auch hier stirbt einer statt fünf. Trotzdem lehnen die meisten das ab.

Warum fühlt sich das anders an? Viele spüren, dass es einen Unterschied macht, ob man einen Schaden zulässt oder ihn mit eigenen Händen verursacht. Heute ist die Frage sehr praktisch geworden. Wie soll ein selbstfahrendes Auto entscheiden, wenn ein Unfall nicht mehr zu vermeiden ist?`,
    fragen: [
      { f: 'Was antworten die meisten Menschen beim ersten Beispiel?', o: ['Den Hebel umlegen', 'Nichts tun', 'Weglaufen', 'Die Polizei rufen'], a: 0 },
      { f: 'Was sagt der Utilitarismus?', o: ['Lügen ist immer falsch', 'Richtig ist, was insgesamt das meiste Wohl bringt', 'Man soll nie eingreifen', 'Nur Gesetze zählen'], a: 1 },
      { f: 'Warum lehnen viele das Stoßen von der Brücke ab?', o: ['Weil dann mehr Menschen sterben', 'Weil die Brücke zu hoch ist', 'Weil es sich anders anfühlt, einen Schaden selbst zu verursachen', 'Weil der Mann zu schwer ist'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Weiche', erkl: 'Eine Stelle, an der ein Gleis sich in zwei Richtungen teilt.' },
      { wort: 'das Gedankenexperiment', erkl: 'Ein ausgedachtes Beispiel, mit dem man eine Frage durchdenkt.' },
      { wort: 'verursachen', erkl: 'Der Grund dafür sein, dass etwas passiert.' },
    ],
    quellen: [
      { name: 'Wikipedia: Trolley-Problem', url: 'https://de.wikipedia.org/wiki/Trolley-Problem' },
      { name: 'Wikipedia: Utilitarismus', url: 'https://de.wikipedia.org/wiki/Utilitarismus' },
    ],
  },
  {
    id: 'phi-8', thema: 'philosophie', titel: 'Nietzsche: Gott ist tot',
    text: `"Gott ist tot" gehört zu den bekanntesten und am häufigsten missverstandenen Sätzen der Philosophie. Er stammt von Friedrich Nietzsche, einem deutschen Philosophen des 19. Jahrhunderts. Am bekanntesten steht er in seinem Buch "Die fröhliche Wissenschaft" von 1882.

Dort erzählt Nietzsche von einem tollen Menschen, also einem Verrückten. Dieser läuft am hellen Morgen mit einer Laterne auf den Markt und ruft: "Ich suche Gott!" Die Leute, die selbst nicht an Gott glauben, lachen ihn aus. Da ruft er: "Gott ist tot! Und wir haben ihn getötet!"

Nietzsche meinte das nicht als Triumph. Er beschrieb eine Entwicklung in der europäischen Kultur. Durch Wissenschaft und Aufklärung verlor der christliche Glaube für viele Menschen an Kraft. Damit, so Nietzsche, fehlte aber auch das Fundament, auf dem Werte wie Wahrheit und Moral lange gestanden hatten. Die Menschen hätten noch gar nicht verstanden, wie groß dieser Verlust ist.

Nietzsche fürchtete, dass ein Zeitalter des Nihilismus kommen könnte, also ein Gefühl, dass nichts mehr Sinn hat. Seine Frage bleibt eine Herausforderung für Gläubige und Nichtgläubige zugleich: Worauf gründen wir unsere Werte, und woher nehmen wir Sinn?`,
    fragen: [
      { f: 'Wo steht der Satz am bekanntesten?', o: ['In "Die fröhliche Wissenschaft"', 'In der Bibel', 'In Kants Schriften', 'In einem Zeitungsartikel'], a: 0 },
      { f: 'Wie meinte Nietzsche den Satz laut Text?', o: ['Als Triumph', 'Als Witz', 'Als Beschreibung einer kulturellen Entwicklung', 'Als Gebet'], a: 2 },
      { f: 'Was fürchtete Nietzsche?', o: ['Einen Krieg', 'Ein Zeitalter des Nihilismus', 'Zu viel Wissenschaft', 'Mehr Religion'], a: 1 },
    ],
    begriffe: [
      { wort: 'missverstehen', erkl: 'Etwas falsch verstehen.' },
      { wort: 'die Aufklärung', erkl: 'Eine Epoche im 18. Jahrhundert, die Vernunft und Wissenschaft betonte.' },
      { wort: 'der Nihilismus', erkl: 'Die Haltung, dass nichts einen festen Wert oder Sinn hat.' },
    ],
    quellen: [
      { name: 'Wikipedia: Gott ist tot', url: 'https://de.wikipedia.org/wiki/Gott_ist_tot' },
      { name: 'Wikipedia: Die fröhliche Wissenschaft', url: 'https://de.wikipedia.org/wiki/Die_fr%C3%B6hliche_Wissenschaft' },
    ],
  },
  {
    id: 'phi-9', thema: 'philosophie', titel: 'Camus und der glückliche Sisyphos',
    text: `In der griechischen Sage wird Sisyphos von den Göttern bestraft. Er muss einen schweren Felsen einen Berg hinaufrollen. Kurz vor dem Gipfel rollt der Stein jedes Mal wieder hinunter, und alles beginnt von vorn. Für immer.

Der französische Schriftsteller Albert Camus machte diese Figur 1942 zum Bild für das menschliche Leben. In seinem Essay "Der Mythos des Sisyphos" beschreibt er das Absurde. Damit meint er den Widerspruch zwischen dem Wunsch des Menschen nach Sinn und einer Welt, die darauf keine Antwort gibt. Viele Tage gleichen sich: aufstehen, arbeiten, essen, schlafen. Irgendwann fragt man sich, wofür das alles gut ist.

Camus' Antwort ist überraschend. Er rät weder zur Verzweiflung noch zur Flucht in einfache Erklärungen. Stattdessen soll der Mensch das Absurde annehmen und trotzdem leben, und zwar bewusst und mit voller Kraft. Gerade im Moment, in dem Sisyphos zum Stein zurückgeht, ist er frei. Er kennt sein Schicksal und gibt nicht auf.

Der Essay endet mit einem berühmten Satz: Wir müssen uns Sisyphos als einen glücklichen Menschen vorstellen. Der Sinn liegt also nicht im Ziel, sondern im Kampf selbst. Das passt auch zum Lernen: Nicht der letzte Level macht stolz, sondern der tägliche Weg dahin.`,
    fragen: [
      { f: 'Was muss Sisyphos tun?', o: ['Einen Felsen immer wieder einen Berg hinaufrollen', 'Ein Haus bauen', 'Ein Rätsel lösen', 'Gegen Götter kämpfen'], a: 0 },
      { f: 'Was meint Camus mit dem Absurden?', o: ['Lustige Situationen', 'Den Widerspruch zwischen dem Wunsch nach Sinn und einer stummen Welt', 'Schlechte Bücher', 'Eine Krankheit'], a: 1 },
      { f: 'Wie endet der Essay?', o: ['Sisyphos gibt auf', 'Die Götter befreien ihn', 'Wir sollen uns Sisyphos als glücklichen Menschen vorstellen', 'Der Stein bleibt oben liegen'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Sage', erkl: 'Eine alte Erzählung mit Helden und Göttern.' },
      { wort: 'die Verzweiflung', erkl: 'Das Gefühl, keine Hoffnung mehr zu haben.' },
      { wort: 'das Schicksal', erkl: 'Was einem Menschen im Leben bestimmt ist oder passiert.' },
    ],
    quellen: [
      { name: 'Wikipedia: Der Mythos des Sisyphos', url: 'https://de.wikipedia.org/wiki/Der_Mythos_des_Sisyphos' },
      { name: 'Wikipedia: Albert Camus', url: 'https://de.wikipedia.org/wiki/Albert_Camus' },
    ],
  },
  {
    id: 'phi-10', thema: 'philosophie', titel: 'Hannah Arendt und die Banalität des Bösen',
    text: `1961 begann in Jerusalem ein Prozess, der die Welt bewegte. Angeklagt war Adolf Eichmann. Er hatte im Nationalsozialismus die Deportation von Millionen Juden in die Vernichtungslager organisiert. Die Philosophin Hannah Arendt, die selbst vor den Nazis aus Deutschland geflohen war, berichtete für die Zeitschrift The New Yorker über den Prozess.

Arendt hatte ein Monster erwartet. Stattdessen sah sie einen unauffälligen Beamten, der in Floskeln sprach und immer wieder betonte, er habe nur Befehle befolgt und seine Pflicht getan. In ihrem Buch "Eichmann in Jerusalem" von 1963 prägte sie dafür den Ausdruck "Banalität des Bösen".

Damit meinte sie nicht, dass die Verbrechen harmlos waren. Im Gegenteil: Sie wollte zeigen, dass großes Unrecht nicht unbedingt von besonders bösen Menschen ausgeht. Es kann auch von Menschen ausgehen, die nicht selbst nachdenken, die nur funktionieren und Verantwortung an das System abgeben.

Das Buch löste heftigen Streit aus, und manche ihrer Einschätzungen zu Eichmann sind bis heute umstritten. Ihre Grundfrage bleibt aber wichtig, auch im Berufsleben: Prüfe ich selbst, ob das, was von mir verlangt wird, richtig ist? Oder verstecke ich mich hinter dem Satz "Das ist nicht meine Entscheidung"?`,
    fragen: [
      { f: 'Wie wirkte Eichmann auf Arendt?', o: ['Wie ein Monster', 'Wie ein unauffälliger Beamter', 'Wie ein Held', 'Wie ein Philosoph'], a: 1 },
      { f: 'Was meinte Arendt mit der "Banalität des Bösen"?', o: ['Dass die Verbrechen harmlos waren', 'Dass Böses langweilig ist', 'Dass Eichmann unschuldig war', 'Dass großes Unrecht auch von Menschen ausgehen kann, die nicht selbst nachdenken'], a: 3 },
      { f: 'Welche Frage stellt der Text am Ende?', o: ['Ob man genug verdient', 'Ob man pünktlich ist', 'Ob man selbst prüft, ob das Verlangte richtig ist', 'Ob man Geschichte mag'], a: 2 },
    ],
    begriffe: [
      { wort: 'die Floskel', erkl: 'Eine leere, oft wiederholte Redewendung ohne echten Inhalt.' },
      { wort: 'prägen', erkl: 'Hier: einen neuen Ausdruck erfinden und bekannt machen.' },
      { wort: 'die Verantwortung', erkl: 'Die Pflicht, für die Folgen des eigenen Handelns einzustehen.' },
    ],
    quellen: [
      { name: 'Wikipedia: Eichmann in Jerusalem', url: 'https://de.wikipedia.org/wiki/Eichmann_in_Jerusalem' },
      { name: 'Wikipedia: Hannah Arendt', url: 'https://de.wikipedia.org/wiki/Hannah_Arendt' },
    ],
  },
];
