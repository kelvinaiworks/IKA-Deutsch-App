// Article trainer: 500 nouns in packs of 20. Order of packs = order of learning; ids come from pack id + position,
// so append new packs at the end and never reorder words inside a pack.
// One noun per line: noun (meaning, if it has two) | m, f or n | sentence with the article in [ ] | (optional) hook
// Every gender is checked against the DWDS dictionary by tools/artikel/pruefen.js.
const PACKS = [
['b1', 'Business: Grundlagen', 'Business', `
Auftrag | m | Wir haben [den] Auftrag gestern bekommen.
Umsatz | m | Im Sommer ist [der] Umsatz gestiegen.
Gewinn | m | Wir stecken [den] Gewinn in neue Technik.
Betrieb | m | Sie leitet [den] Betrieb seit zehn Jahren.
Konzern | m | Er arbeitet seit Mai für [den] Konzern.
Markt | m | Das Produkt kommt im Herbst auf [den] Markt.
Wettbewerb | m | Wir beobachten [den] Wettbewerb genau.
Standort | m | Wir haben [den] Standort gewechselt.
Vertrieb | m | Sie spricht heute mit [dem] Vertrieb.
Bedarf | m | Zuerst klären wir [den] Bedarf des Kunden.
Branche | f | Er kennt sich in [der] Branche gut aus.
Nachfrage | f | Im Winter sinkt [die] Nachfrage.
Filiale | f | Sie arbeitet in [der] Filiale am Markt.
Marke | f | Viele Menschen vertrauen [der] Marke.
Ware | f | Wir liefern [die] Ware am Freitag.
Geschäft | n | Er hat [das] Geschäft von seinem Vater übernommen.
Angebot | n | Ich schicke Ihnen [das] Angebot bis morgen.
Lager | n | Die Kisten stehen noch in [dem] Lager am Hafen.
Gewerbe | n | Sie hat [das] Gewerbe letzte Woche angemeldet.
Wachstum | n | Alle freuen sich über [das] Wachstum. | -tum ist meistens "das". Nur Reichtum und Irrtum sind "der".
`],
['b2', 'Business: Geld', 'Business', `
Betrag | m | Bitte überweisen Sie [den] Betrag bis Montag.
Preis | m | Wir können [den] Preis nicht weiter senken.
Rabatt | m | Der Kunde hat nach [dem] Rabatt gefragt.
Zuschuss | m | Wir haben [den] Zuschuss beim Amt beantragt.
Kredit | m | Er hat [den] Kredit endlich abbezahlt.
Zins | m | Die Bank hat [den] Zins erhöht.
Verlust | m | Wir müssen [den] Verlust bald ausgleichen.
Aufwand | m | Bei diesem Preis lohnt sich [der] Aufwand nicht.
Beleg | m | Heben Sie [den] Beleg bitte auf.
Haushalt | m | Der Bundestag hat über [den] Haushalt abgestimmt.
Rechnung | f | Ich habe [die] Rechnung schon bezahlt.
Gebühr | f | Er ärgert sich über [die] Gebühr.
Bilanz | f | Der Chef ist mit [der] Bilanz zufrieden.
Rendite | f | Anleger achten auf [die] Rendite.
Währung | f | Das Land hat [die] Währung gewechselt.
Konto | n | Das Geld ist schon auf [dem] Konto.
Honorar | n | Wir haben [das] Honorar vorher vereinbart.
Vermögen | n | Sie hat [das] Vermögen klug angelegt.
Kapital | n | Für den Start fehlt uns noch [das] Kapital.
Guthaben | n | Er hat [das] Guthaben auf der Karte aufgebraucht.
`],
['b3', 'Business: Kunden und Verkauf', 'Business', `
Kunde | m | Wie heißt [der] Kunde aus Mainz?
Einkauf | m | Sie hat [den] Einkauf schon erledigt.
Verkauf | m | Wir starten [den] Verkauf im März.
Nutzen | m | Erklären Sie zuerst [den] Nutzen, dann den Preis.
Eindruck | m | Er hat [den] Eindruck, dass du zögerst.
Kontakt | m | Nach der Messe ist [der] Kontakt abgebrochen.
Anruf | m | Ich warte noch auf [den] Anruf aus Berlin.
Einwand | m | Ich verstehe [den] Einwand, aber wir haben eine Lösung.
Vorschlag | m | Wir nehmen [den] Vorschlag gerne an.
Kundendienst | m | Rufen Sie bitte [den] Kundendienst an.
Beratung | f | Vielen Dank für [die] Beratung.
Beschwerde | f | Wir kümmern uns heute um [die] Beschwerde.
Zielgruppe | f | Wir müssen [die] Zielgruppe besser verstehen.
Nische | f | In [der] Nische gibt es wenig Konkurrenz.
Referenz | f | Wir dürfen [die] Referenz auf der Website zeigen.
Bedürfnis | n | Ein guter Verkäufer erkennt [das] Bedürfnis dahinter. | -nis ist meistens "das", aber einige wichtige Wörter sind "die": die Erlaubnis, die Kenntnis, die Erkenntnis.
Vertrauen | n | Wir haben [das] Vertrauen der Kunden gewonnen. | Verben als Nomen sind immer "das": vertrauen, das Vertrauen.
Gespräch | n | Nach [dem] Gespräch war alles klar.
Muster | n | Wir schicken Ihnen [das] Muster kostenlos zu.
Schaufenster | n | Er blieb vor [dem] Schaufenster stehen.
`],
['b4', 'Business: Team und Führung', 'Business', `
Vorstand | m | Morgen stellen wir [dem] Vorstand die Zahlen vor.
Mitarbeiter | m | Sie hat [den] Mitarbeiter gelobt.
Kollege | m | Ich habe [den] Kollegen schon gefragt.
Konflikt | m | Wir sollten [den] Konflikt offen ansprechen.
Respekt | m | Er hat sich [den] Respekt im Team verdient.
Ehrgeiz | m | Man merkt ihr [den] Ehrgeiz an.
Erfolg | m | Heute feiern wir [den] Erfolg.
Maßstab | m | Ihre Arbeit ist [der] Maßstab für alle anderen.
Fortschritt | m | Jede Woche prüfen wir [den] Fortschritt.
Ablauf | m | Kennst du [den] Ablauf schon?
Führungskraft | f | Das Team vertraut [der] Führungskraft. | Das letzte Wort entscheidet: die Kraft, also die Führungskraft.
Abteilung | f | Er wechselt in [die] Abteilung von Frau Kaya.
Verantwortung | f | Sie übernimmt [die] Verantwortung für das Projekt.
Rückmeldung | f | Danke für [die] Rückmeldung.
Geduld | f | Er hat leider [die] Geduld verloren.
Team | n | Ich bin stolz auf [das] Team.
Lob | n | Sie hat sich über [das] Lob gefreut.
Vorbild | n | Für viele war er [das] Vorbild schlechthin.
Klima | n | In der Firma ist [das] Klima angenehm.
Personal | n | Im Dezember fehlt uns [das] Personal.
`],
['b5', 'Business: Recht und Vertrag', 'Business', `
Vertrag | m | Wir haben [den] Vertrag unterschrieben.
Anspruch | m | Sie hat [den] Anspruch auf Urlaub nicht verloren.
Anwalt | m | Sprechen Sie zuerst mit [dem] Anwalt.
Paragraf | m | Wo steht [der] Paragraf zur Kündigung?
Antrag | m | Ich habe [den] Antrag gestern abgegeben.
Nachweis | m | Uns fehlt noch [der] Nachweis über das Einkommen.
Datenschutz | m | Wir nehmen [den] Datenschutz ernst.
Verstoß | m | Er hat [den] Verstoß sofort gemeldet.
Schaden | m | Die Versicherung bezahlt [den] Schaden.
Kompromiss | m | Beide Seiten sind mit [dem] Kompromiss zufrieden.
Frist | f | Wir haben [die] Frist leider verpasst.
Klausel | f | Bitte streichen Sie [die] Klausel aus dem Vertrag.
Haftung | f | Wer übernimmt [die] Haftung?
Pflicht | f | Er hat nur [die] Pflicht erfüllt, mehr nicht.
Erlaubnis | f | Ohne [die] Erlaubnis dürfen wir nicht filmen. | Eine der Ausnahmen bei -nis: die Erlaubnis.
Unterschrift | f | Es fehlt nur noch [die] Unterschrift.
Gesetz | n | Seit Januar gilt [das] Gesetz.
Urteil | n | Alle warten auf [das] Urteil.
Verbot | n | Viele halten sich nicht an [das] Verbot.
Einverständnis | n | Wir brauchen noch [das] Einverständnis der Eltern.
`],
['b6', 'Business: Projekte', 'Business', `
Termin | m | Wir müssen [den] Termin verschieben.
Zeitplan | m | Er hält sich genau an [den] Zeitplan.
Umfang | m | Der Kunde hat [den] Umfang unterschätzt.
Entwurf | m | Ich schicke dir [den] Entwurf heute Abend.
Meilenstein | m | Im Mai erreichen wir [den] Meilenstein.
Schritt | m | Sie wagt endlich [den] Schritt.
Engpass | m | Wir haben [den] Engpass rechtzeitig erkannt.
Abschluss | m | Nach [dem] Abschluss feiern wir.
Überblick | m | Er hat [den] Überblick verloren.
Aufschub | m | Der Kunde hat [den] Aufschub akzeptiert.
Aufgabe | f | Wer übernimmt [die] Aufgabe?
Priorität | f | Jeder kennt jetzt [die] Priorität.
Verzögerung | f | Wir entschuldigen uns für [die] Verzögerung.
Umsetzung | f | Jetzt beginnt [die] Umsetzung.
Reihenfolge | f | Wir haben [die] Reihenfolge geändert.
Ziel | n | Wir haben [das] Ziel erreicht.
Projekt | n | Wir starten [das] Projekt im April.
Protokoll | n | Wer schreibt heute [das] Protokoll?
Verfahren | n | Wir haben [das] Verfahren vereinfacht.
Vorhaben | n | Die Stadt unterstützt [das] Vorhaben.
`],
['u1', 'Uni: Studium', 'Uni', `
Studiengang | m | Sie hat [den] Studiengang gewechselt.
Hörsaal | m | Wir treffen uns vor [dem] Hörsaal.
Lehrstuhl | m | Er arbeitet als Hilfskraft für [den] Lehrstuhl.
Dozent | m | Ich habe [den] Dozenten nach der Note gefragt.
Aufsatz | m | Bis Freitag muss ich [den] Aufsatz lesen.
Bachelor | m | Nach [dem] Bachelor geht sie ins Ausland.
Campus | m | Wir treffen uns auf [dem] Campus.
Prüfer | m | Sie hat [dem] Prüfer ruhig geantwortet.
Vorlesung | f | Er hat [die] Vorlesung verschlafen.
Klausur | f | Nach [der] Klausur gehen wir essen.
Hausarbeit | f | Ich gebe [die] Hausarbeit morgen ab.
Note | f | Sie ist mit [der] Note zufrieden.
Bibliothek | f | Er lernt jeden Tag in [der] Bibliothek.
Hochschule | f | Wir besuchen [die] Hochschule am Dienstag.
Semester | n | Danach beginnt [das] Semester in Kalifornien.
Seminar | n | Für [das] Seminar muss ich viel lesen.
Referat | n | Wir halten [das] Referat zu zweit.
Stipendium | n | Sie hat [das] Stipendium bekommen. | Wörter auf -um aus dem Latein sind "das": Stipendium, Studium, Datum.
Zeugnis | n | Er hat [das] Zeugnis eingerahmt.
Praktikum | n | Nach [dem] Praktikum bekam er eine Stelle.
`],
['u2', 'Uni: Forschung', 'Uni', `
Versuch | m | Sie haben [den] Versuch dreimal wiederholt.
Forscher | m | Die Presse hat [den] Forscher interviewt.
Zusammenhang | m | Ich verstehe [den] Zusammenhang noch nicht.
Faktor | m | Wir haben [den] Faktor Zeit vergessen.
Durchschnitt | m | Das Ergebnis liegt über [dem] Durchschnitt.
Anteil | m | Wie hoch ist [der] Anteil der Frauen? | Das Teil und der Teil gibt es beide, aber: der Anteil, der Vorteil, der Nachteil.
Fragebogen | m | Bitte füllen Sie [den] Fragebogen aus.
Befund | m | Niemand konnte [den] Befund erklären.
Studie | f | Laut [der] Studie schlafen viele zu wenig.
Stichprobe | f | Mit 20 Personen war [die] Stichprobe zu klein.
Hypothese | f | Die Daten stützen [die] Hypothese nicht.
Theorie | f | Er hat [die] Theorie einfach erklärt.
Methode | f | Wir haben uns für [die] Methode entschieden.
Erkenntnis | f | Am Ende stand [die] Erkenntnis, dass alle falsch lagen. | Noch eine Ausnahme bei -nis: die Erkenntnis.
Tabelle | f | Die Zahlen stehen in [der] Tabelle.
Quelle | f | Hast du [die] Quelle angegeben?
Ergebnis | n | Wir haben [das] Ergebnis geprüft.
Experiment | n | Sie haben [das] Experiment abgebrochen.
Verhalten | n | Forscher haben [das] Verhalten der Tiere beobachtet.
Phänomen | n | Bis heute kann niemand [das] Phänomen erklären.
`],
['u3', 'Uni: Argumentieren', 'Uni', `
Standpunkt | m | Sie hat [den] Standpunkt gut begründet.
Beweis | m | Er ist uns [den] Beweis schuldig geblieben.
Widerspruch | m | Ich sehe [den] Widerspruch in deinem Text.
Begriff | m | Können Sie [den] Begriff kurz erklären?
Gedanke | m | Mir gefällt [der] Gedanke.
Vergleich | m | Mir hilft [der] Vergleich mit dem Fußball.
Einfluss | m | Viele unterschätzen [den] Einfluss der Medien.
Aspekt | m | Auf [den] Aspekt gehe ich später ein.
Kern | m | Damit triffst du [den] Kern der Sache.
Zweifel | m | Er konnte [den] Zweifel nicht loswerden.
These | f | Im zweiten Teil belege ich [die] These.
Schlussfolgerung | f | Ich teile [die] Schlussfolgerung nicht.
Ansicht | f | Er ist [der] Ansicht, dass es reicht.
Debatte | f | In [der] Debatte ging es um Geld.
Perspektive | f | Im Film wechselt oft [die] Perspektive.
Kritik | f | Sie hat [die] Kritik gut angenommen.
Argument | n | Ich finde [das] Argument überzeugend.
Beispiel | n | Mit [dem] Beispiel wird es klarer.
Gegenteil | n | Er behauptet [das] Gegenteil. | Achtung: der Vorteil, der Nachteil, aber das Gegenteil und das Urteil.
Zitat | n | Von wem stammt [das] Zitat?
`],
['s1', 'Bühne: Vortrag', 'Bühne', `
Vortrag | m | Sie hat [den] Vortrag ohne Zettel gehalten.
Auftritt | m | Vor [dem] Auftritt trinkt er Wasser.
Einstieg | m | Üben Sie [den] Einstieg besonders gut.
Höhepunkt | m | Jetzt kommt [der] Höhepunkt des Abends.
Schluss | m | Merken Sie sich [den] Schluss wörtlich.
Beifall | m | Nach [dem] Beifall wurde es still.
Saal | m | Er kam als Letzter in [den] Saal.
Zuhörer | m | Sie schaut [dem] Zuhörer in die Augen.
Stichpunkt | m | Auf der Karte steht nur [der] Stichpunkt.
Zwischenruf | m | Sie reagiert gelassen auf [den] Zwischenruf.
Rede | f | Die Gäste haben [die] Rede gefeiert.
Botschaft | f | Am Ende zählt nur [die] Botschaft.
Pointe | f | Er hat [die] Pointe zu früh verraten.
Bühne | f | Sie geht mit einem Lächeln auf [die] Bühne.
Folie | f | Auf [der] Folie steht zu viel Text.
Publikum | n | Zum Schluss dankt er [dem] Publikum.
Mikrofon | n | Sprich näher in [das] Mikrofon.
Lampenfieber | n | Mit Übung wird [das] Lampenfieber kleiner.
Thema | n | Lass uns [das] Thema wechseln. | Griechische Wörter auf -ma sind "das": Thema, Klima, Drama, Dogma.
Stichwort | n | Bei [dem] Stichwort "Urlaub" lachten alle.
`],
['s2', 'Bühne: Stimme und Wirkung', 'Bühne', `
Ton | m | Beim Streit macht [der] Ton die Musik.
Atem | m | Vor dem ersten Satz hielt er [den] Atem an.
Blickkontakt | m | Halten Sie [den] Blickkontakt drei Sekunden.
Satzbau | m | Im Deutschen ist [der] Satzbau streng.
Akzent | m | Ich mag [den] Akzent der Moderatorin.
Wortschatz | m | Lesen erweitert [den] Wortschatz.
Ausdruck | m | Kennst du [den] Ausdruck "auf den Punkt"?
Rhythmus | m | Die Band verliert nie [den] Rhythmus. | Fremdwörter auf -mus sind "der": Rhythmus, Optimismus, Tourismus.
Humor | m | Auch in schweren Zeiten hat sie [den] Humor behalten.
Klang | m | Ich liebe [den] Klang der Orgel.
Stimme | f | Er senkt [die] Stimme am Satzende.
Haltung | f | Wer sicher wirken will, achtet auf [die] Haltung.
Geste | f | Alle haben [die] Geste verstanden.
Mimik | f | Man sieht ihre Laune an [der] Mimik.
Aussprache | f | Er übt jeden Tag [die] Aussprache.
Betonung | f | Bei diesem Wort liegt [die] Betonung vorne.
Ausstrahlung | f | Alle reden über [die] Ausstrahlung der Sängerin.
Selbstvertrauen | n | Mit jedem Auftritt wächst [das] Selbstvertrauen.
Lächeln | n | Mit [dem] Lächeln gewinnt sie jeden Raum.
Schweigen | n | Nach einer Minute brach er [das] Schweigen.
`],
['s3', 'Bühne: Gemeinde und Werte', 'Bühne', `
Glaube | m | Für sie ist [der] Glaube das Fundament.
Segen | m | Zum Schluss spricht er [den] Segen.
Gottesdienst | m | Nach [dem] Gottesdienst gibt es Kaffee.
Chor | m | Sie singt seit Jahren mit [dem] Chor.
Dank | m | Ihnen gilt [der] Dank der ganzen Gemeinde.
Trost | m | Nach der Trennung hat ihr [der] Trost der Freunde geholfen.
Friede | m | Nach langem Streit kehrte [der] Friede zurück.
Pastor | m | Wir haben [den] Pastor eingeladen.
Gemeinde | f | Er hilft jeden Sonntag in [der] Gemeinde.
Predigt | f | Viele haben sich [die] Predigt noch einmal angehört.
Taufe | f | Zu Ostern feiern wir [die] Taufe von zwei Kindern.
Gnade | f | Das Lied erzählt von [der] Gnade Gottes.
Hoffnung | f | Sie hat nie [die] Hoffnung aufgegeben.
Spende | f | Vielen Dank für [die] Spende.
Versöhnung | f | Nach zehn Jahren kam [die] Versöhnung.
Gebet | n | Am Ende sprechen alle [das] Gebet gemeinsam.
Ehrenamt | n | Neben dem Beruf ist ihr [das] Ehrenamt wichtig.
Evangelium | n | Heute lesen wir aus [dem] Evangelium nach Lukas.
Gewissen | n | Er hört auf [das] Gewissen.
Zeichen | n | Die Kerze ist [das] Zeichen für Hoffnung.
`],
['k1', 'Bewerbung und Karriere', 'Karriere', `
Lebenslauf | m | Bitte schicken Sie uns [den] Lebenslauf.
Arbeitgeber | m | Ich habe [den] Arbeitgeber gewechselt.
Beruf | m | Sie hat [den] Beruf ihrer Träume gefunden.
Bewerber | m | Wir laden [den] Bewerber zum Gespräch ein.
Werdegang | m | Im Gespräch fragt sie nach [dem] Werdegang.
Quereinstieg | m | Mit 30 wagte er [den] Quereinstieg.
Aufstieg | m | Sie hat [den] Aufstieg in drei Jahren geschafft.
Antritt | m | Vor [dem] Antritt der Stelle zieht er um.
Bewerbung | f | Ich habe [die] Bewerbung abgeschickt.
Stelle | f | Er hat [die] Stelle bekommen.
Stärke | f | Sie kennt [die] Stärke ihres Teams.
Schwäche | f | Im Gespräch hat er [die] Schwäche offen zugegeben.
Fähigkeit | f | Sie hat [die] Fähigkeit, gut zuzuhören.
Probezeit | f | Nach [der] Probezeit bekam er mehr Geld.
Zusage | f | Gestern kam endlich [die] Zusage.
Absage | f | Er hat [die] Absage gut verkraftet.
Anschreiben | n | Ich habe [das] Anschreiben gekürzt.
Vorstellungsgespräch | n | Nach [dem] Vorstellungsgespräch hatte sie ein gutes Gefühl.
Netzwerk | n | Über [das] Netzwerk fand er einen Job.
Talent | n | Man sieht sofort [das] Talent.
`],
['k2', 'Marketing und Medien', 'Karriere', `
Beitrag | m | Wir posten [den] Beitrag um acht Uhr.
Inhalt | m | Auf [den] Inhalt kommt es an.
Trend | m | Wir haben [den] Trend zu spät erkannt.
Kanal | m | Sie hat [den] Kanal in einem Jahr aufgebaut.
Schnitt | m | Für [den] Schnitt brauchst du drei Stunden.
Untertitel | m | Ohne Ton braucht man [den] Untertitel.
Werbespot | m | Millionen haben [den] Werbespot gesehen.
Slogan | m | Jeder kennt [den] Slogan.
Anzeige | f | Wir schalten [die] Anzeige am Montag.
Reichweite | f | Mit Videos steigt [die] Reichweite.
Kampagne | f | Das Team plant [die] Kampagne für den Sommer.
Werbung | f | Viele überspringen [die] Werbung.
Überschrift | f | Er hat [die] Überschrift dreimal geändert.
Aufmerksamkeit | f | In drei Sekunden gewinnst du [die] Aufmerksamkeit.
Umfrage | f | Über 300 Leute haben bei [der] Umfrage mitgemacht.
Interview | n | Wir drehen [das] Interview im Büro.
Plakat | n | Er hängt [das] Plakat neben die Tür.
Motiv | n | Für den Druck passt [das] Motiv nicht.
Netz | n | Ohne [das] Netz geht heute fast nichts mehr. | "Im Netz" heißt "in dem Netz", also das Netz.
Abonnement | n | Ich habe [das] Abonnement gekündigt. | Wörter auf -ment sind fast immer "das": Abonnement, Engagement, Argument.
`],
['t1', 'Technik und Digitales', 'Technik', `
Bildschirm | m | Du sitzt zu nah vor [dem] Bildschirm.
Rechner | m | Bitte starten Sie [den] Rechner neu.
Speicher | m | Auf dem Handy ist [der] Speicher voll.
Anhang | m | Ich habe [den] Anhang vergessen.
Ordner | m | Die Fotos liegen in [dem] Ordner "Urlaub".
Zugang | m | Sie hat [den] Zugang gesperrt.
Akku | m | Nach zwei Stunden ist [der] Akku leer.
Stecker | m | Zieh bitte [den] Stecker raus.
Schalter | m | Er findet [den] Schalter nicht.
Algorithmus | m | Niemand versteht [den] Algorithmus ganz.
Datei | f | Ich kann [die] Datei nicht öffnen.
Tastatur | f | Kaffee ist über [die] Tastatur gelaufen.
Schnittstelle | f | Die Daten kommen über [die] Schnittstelle.
Maschine | f | Er repariert [die] Maschine selbst.
Anwendung | f | Nach dem Update startet [die] Anwendung schneller.
Gerät | n | Schalten Sie [das] Gerät nach der Arbeit aus.
Passwort | n | Ich habe [das] Passwort geändert.
Kabel | n | Er ist über [das] Kabel gestolpert.
Werkzeug | n | Für diese Arbeit fehlt mir [das] Werkzeug.
Laufwerk | n | Die Sicherung liegt auf [dem] Laufwerk.
`],
['a1', 'Alltag: Zu Hause', 'Alltag', `
Flur | m | Wir streichen [den] Flur gelb.
Teppich | m | Der Hund liegt auf [dem] Teppich.
Vorhang | m | Mach bitte [den] Vorhang zu.
Herd | m | Hast du [den] Herd ausgemacht?
Schlüssel | m | Ich finde [den] Schlüssel nicht.
Müll | m | Wer bringt heute [den] Müll raus?
Keller | m | Am Samstag räumen wir [den] Keller auf.
Balkon | m | Im Sommer frühstücken wir auf [dem] Balkon.
Vermieter | m | Ich rufe morgen [den] Vermieter an.
Eimer | m | Sie füllt [den] Eimer mit Wasser.
Miete | f | Im Januar steigt [die] Miete.
Decke | f | Die Lampe hängt an [der] Decke.
Heizung | f | Mir ist kalt, mach bitte [die] Heizung an.
Steckdose | f | Neben [der] Steckdose steht eine Lampe.
Schublade | f | Die Löffel liegen in [der] Schublade.
Treppe | f | Sie ist [die] Treppe hinuntergefallen.
Regal | n | Er stellt das Buch in [das] Regal.
Kissen | n | Ich schlafe immer auf [dem] Kissen dort.
Waschbecken | n | Die Zahnbürste liegt neben [dem] Waschbecken.
Geschirr | n | Heute spülst du [das] Geschirr.
`],
['a2', 'Alltag: Essen und Trinken', 'Alltag', `
Löffel | m | Er rührt die Suppe mit [dem] Löffel um.
Teller | m | Stell [den] Teller in die Spüle.
Kühlschrank | m | Mach bitte [den] Kühlschrank zu.
Reis | m | Ich koche [den] Reis zwölf Minuten.
Käse | m | Sie schneidet [den] Käse in Würfel.
Senf | m | Gib mir mal bitte [den] Senf.
Geschmack | m | Kinder mögen [den] Geschmack oft nicht.
Nachtisch | m | Auf [den] Nachtisch freue ich mich am meisten.
Imbiss | m | Wir treffen uns vor [dem] Imbiss.
Pfeffer | m | Es fehlt nur noch [der] Pfeffer.
Gabel | f | Das Kind isst schon mit [der] Gabel.
Butter | f | Nimm [die] Butter früh aus dem Kühlschrank. | Die Butter, die Milch, die Sahne, aber: der Käse, der Quark.
Soße | f | Ich habe [die] Soße selbst gemacht.
Pfanne | f | Das Ei brät schon in [der] Pfanne.
Zwiebel | f | Zuerst schneidest du [die] Zwiebel klein.
Messer | n | Vorsicht mit [dem] Messer. | Das Besteck hat alle drei: der Löffel, die Gabel, das Messer.
Gewürz | n | Wie heißt [das] Gewürz in dieser Suppe?
Rezept | n | Ich koche genau nach [dem] Rezept.
Gemüse | n | Er isst immer zuerst [das] Gemüse.
Getränk | n | Bei diesem Menü ist [das] Getränk schon dabei.
`],
['a3', 'Alltag: Körper und Gesundheit', 'Alltag', `
Rücken | m | Nach dem Umzug tut mir [der] Rücken weh.
Magen | m | Stress schlägt mir auf [den] Magen.
Hals | m | Er hat einen Schal um [den] Hals.
Daumen | m | Er hat sich [den] Daumen verletzt.
Muskel | m | Beim Training hat er sich [den] Muskel gezerrt.
Schmerz | m | Nach einer Stunde ließ [der] Schmerz nach.
Husten | m | Gegen [den] Husten hilft Tee.
Verband | m | Die Ärztin wechselt [den] Verband.
Schlaf | m | Um halb vier riss mich ein Knall aus [dem] Schlaf.
Nacken | m | Vom Sitzen ist [der] Nacken ganz steif.
Schulter | f | Er klopft mir auf [die] Schulter.
Lunge | f | Rauchen schadet [der] Lunge.
Haut | f | Im Winter wird [die] Haut trocken.
Stirn | f | Sie wischt sich den Schweiß von [der] Stirn.
Wunde | f | Bitte halten Sie [die] Wunde sauber.
Knie | n | Beim Fußball hat er sich [das] Knie verletzt.
Gehirn | n | Nachts arbeitet [das] Gehirn weiter.
Fieber | n | Gegen Abend stieg [das] Fieber.
Gelenk | n | Bei jeder Bewegung schmerzt [das] Gelenk.
Medikament | n | Nehmen Sie [das] Medikament nach dem Essen.
`],
['a4', 'Alltag: Stadt und Reise', 'Alltag', `
Bahnhof | m | Wir warten vor [dem] Bahnhof.
Flughafen | m | Wir erreichten [den] Flughafen in letzter Minute.
Koffer | m | Ich habe [den] Koffer schon gepackt.
Fahrplan | m | Schau mal auf [den] Fahrplan.
Umweg | m | Wir haben [den] Umweg gern in Kauf genommen.
Stau | m | Wegen der Baustelle wurde [der] Stau immer länger.
Ausweis | m | Haben Sie [den] Ausweis dabei?
Anschluss | m | Wegen der Verspätung haben wir [den] Anschluss verpasst.
Aufenthalt | m | Nach [dem] Aufenthalt in Kalifornien spricht er besser Englisch.
Bürgersteig | m | Das Auto parkt auf [dem] Bürgersteig.
Ampel | f | An [der] Ampel biegen Sie links ab.
Kreuzung | f | Nach [der] Kreuzung kommt die Schule.
Haltestelle | f | Wir treffen uns an [der] Haltestelle.
Brücke | f | Nachts leuchtet [die] Brücke blau.
Unterkunft | f | Wir haben [die] Unterkunft im Mai gebucht.
Gepäck | n | Er trägt [das] Gepäck ins Zimmer.
Ufer | n | Die Stadt hat [das] Ufer neu gestaltet.
Visum | n | Ich habe [das] Visum letzte Woche bekommen.
Ausland | n | Für viele ist [das] Ausland ein Abenteuer.
Gleis | n | Bitte überqueren Sie [das] Gleis nicht.
`],
['a5', 'Alltag: Zeit, Natur und Wetter', 'Alltag', `
Feiertag | m | An [dem] Feiertag hatten alle Läden zu.
Zeitraum | m | Für [den] Zeitraum habe ich Urlaub.
Augenblick | m | Er genießt [den] Augenblick.
Nebel | m | Wir konnten durch [den] Nebel kaum etwas sehen. | Wetter ist oft "der": Nebel, Regen, Schnee, Wind, Sturm, Hagel.
Sturm | m | Nach [dem] Sturm war das Dach kaputt.
Schatten | m | Im Sommer suchen wir [den] Schatten.
Himmel | m | Sie schaut lange in [den] Himmel.
Boden | m | Das Glas ist auf [den] Boden gefallen.
Strand | m | Morgens laufen wir über [den] Strand.
Hügel | m | Die Kirche steht auf [dem] Hügel.
Jahreszeit | f | Der Herbst ist für mich [die] Jahreszeit mit den schönsten Farben.
Dämmerung | f | Nach [der] Dämmerung wird es kalt.
Hitze | f | Bei [der] Hitze trinke ich viel Wasser.
Wurzel | f | Er ist über [die] Wurzel gestolpert.
Wüste | f | In [der] Wüste wird es nachts eiskalt.
Jahrzehnt | n | Es war [das] Jahrzehnt der großen Erfindungen.
Gewitter | n | Nach [dem] Gewitter war die Luft klar.
Gebirge | n | Im Winter ist [das] Gebirge voller Schnee.
Wochenende | n | Ich freue mich auf [das] Wochenende.
Holz | n | Wir lagern [das] Holz hinter dem Haus.
`],
['g1', 'Gefühle und Charakter', 'Alltag', `
Mut | m | Sie hatte [den] Mut, nein zu sagen. | Achtung bei -mut: der Mut, der Hochmut, aber die Armut, die Anmut, die Demut.
Stolz | m | Aus ihrer Stimme hörte man [den] Stolz.
Neid | m | Er konnte [den] Neid kaum verbergen.
Zorn | m | Nach einer Stunde war [der] Zorn weg.
Wille | m | Am Ende zählt [der] Wille.
Charakter | m | In der Krise zeigt sich [der] Charakter.
Kummer | m | Sie hat ihm [den] Kummer angesehen.
Optimismus | m | Ich bewundere [den] Optimismus meiner Oma.
Demut | f | Echte Größe erkennt man an [der] Demut.
Armut | f | Der Verein kämpft gegen [die] Armut.
Wut | f | Er hat [die] Wut an der Tür ausgelassen.
Trauer | f | In [der] Trauer half ihr die Familie.
Sehnsucht | f | Das Lied handelt von [der] Sehnsucht nach Hause.
Ehrlichkeit | f | Ich schätze an dir [die] Ehrlichkeit.
Scham | f | Mit der Zeit hat sie [die] Scham überwunden.
Gefühl | n | Ich kenne [das] Gefühl.
Glück | n | Man kann [das] Glück nicht kaufen.
Mitleid | n | Auf [das] Mitleid der anderen will er verzichten.
Misstrauen | n | Nach dem Betrug blieb [das] Misstrauen.
Temperament | n | Sie hat [das] Temperament ihrer Mutter.
`],
['g2', 'Gesellschaft und Staat', 'Gesellschaft', `
Staat | m | Für Schulen ist [der] Staat zuständig.
Bürger | m | Das Amt hat [dem] Bürger schnell geholfen.
Minister | m | Die Presse kritisiert [den] Minister.
Reichtum | m | Niemand kennt [den] Reichtum dieser Familie genau. | Nur zwei Wörter auf -tum sind "der": der Reichtum und der Irrtum.
Krieg | m | Nach [dem] Krieg begann der Aufbau.
Wohlstand | m | Nach 1950 wuchs [der] Wohlstand.
Verein | m | Er hat [den] Verein vor fünf Jahren gegründet.
Wandel | m | Viele haben Angst vor [dem] Wandel.
Bevölkerung | f | Die Regierung informiert [die] Bevölkerung.
Regierung | f | Das Parlament kontrolliert [die] Regierung.
Wahl | f | Vor [der] Wahl hängen überall Plakate.
Mehrheit | f | Am Ende war [die] Mehrheit dafür.
Behörde | f | Ich habe [der] Behörde zweimal geschrieben.
Freiheit | f | Viele Menschen kämpften für [die] Freiheit.
Wirtschaft | f | Seit Herbst wächst [die] Wirtschaft wieder.
Parlament | n | Gestern hat [das] Parlament abgestimmt.
Recht | n | Jeder hat [das] Recht auf Bildung.
Amt | n | Mittwochs hat [das] Amt geschlossen.
Bündnis | n | Die beiden Länder haben [das] Bündnis erneuert.
Eigentum | n | Man muss [das] Eigentum anderer achten.
`],
['x1', 'Knifflig: Da rät man falsch', 'Knifflig', `
Irrtum | m | Sie hat [den] Irrtum sofort bemerkt. | Nur zwei Wörter auf -tum sind "der": der Irrtum und der Reichtum.
Beitritt | m | Nach [dem] Beitritt zahlt man 20 Euro im Monat.
Vorwand | m | Er suchte nur [den] Vorwand, um früher zu gehen. | Nicht die Wand: der Vorwand kommt von vorwenden.
Verzicht | m | Für viele ist [der] Verzicht auf Zucker schwer.
Bereich | m | In [dem] Bereich kenne ich mich nicht aus. | Der Bereich, aber das Reich.
Nachteil | m | Ich sehe [den] Nachteil, aber auch eine Chance.
Ursprung | m | Niemand kennt [den] Ursprung dieses Brauchs.
Abstand | m | Halten Sie bitte [den] Abstand ein.
Kenntnis | f | Ihr fehlt [die] Kenntnis der Regeln. | Ausnahme bei -nis: die Kenntnis.
Antwort | f | Ich warte auf [die] Antwort. | Das Wort, aber die Antwort.
Gefahr | f | Er hat [die] Gefahr unterschätzt. | Ge- ist oft "das", aber: die Gefahr, die Geschichte, die Geduld, die Gebühr.
Gewalt | f | Er verlor [die] Gewalt über das Auto.
Einsamkeit | f | Im Alter ist [die] Einsamkeit oft groß.
Vernunft | f | Hör auf [die] Vernunft.
Wirkung | f | Nach einer Stunde spürt man [die] Wirkung.
Ereignis | n | Die ganze Stadt sprach über [das] Ereignis.
Geheimnis | n | Er hat [das] Geheimnis verraten.
Gebäude | n | Vor [dem] Gebäude steht ein Baum. | -e klingt nach "die", aber Ge-...-e ist meistens "das": Gebäude, Gebirge, Gemüse.
Schicksal | n | Sie nahm [das] Schicksal in die Hand.
Mittel | n | Gegen Flecken hilft [das] Mittel sehr gut.
`],
['x2', 'Knifflig: Fremdwörter', 'Knifflig', `
Profit | m | Ihm geht es nur um [den] Profit.
Kontext | m | Ohne [den] Kontext versteht man den Satz falsch.
Prozess | m | Wir haben [den] Prozess vereinfacht.
Status | m | Schick mir bitte [den] Status bis heute Abend.
Impuls | m | Danke für [den] Impuls.
Boykott | m | Viele haben sich [dem] Boykott angeschlossen.
Etat | m | Für Werbung reicht [der] Etat nicht.
Standard | m | In der Küche setzt er [den] Standard für alle.
Initiative | f | Sie hat [die] Initiative ergriffen.
Strategie | f | Wir passen [die] Strategie im Juni an.
Analyse | f | Nach [der] Analyse war die Ursache klar.
Expertise | f | Für dieses Thema fehlt uns [die] Expertise.
Konkurrenz | f | Schau nicht ständig auf [die] Konkurrenz.
Garantie | f | Nach zwei Jahren endet [die] Garantie.
Niveau | n | Er spricht auf [dem] Niveau eines Muttersprachlers.
Engagement | n | Wir danken dir für [das] Engagement.
Risiko | n | Ihr ist [das] Risiko bewusst.
Detail | n | Genau [das] Detail hat niemand bemerkt.
Prinzip | n | Er hat [das] Prinzip sofort verstanden.
Image | n | Der Skandal hat [dem] Image geschadet.
`],
['x3', 'Knifflig: Ein Wort, zwei Artikel', 'Knifflig', `
See (Gewässer im Land) | m | Wir schwimmen einmal quer durch [den] See. | Der See liegt im Land, die See ist das Meer.
See (Meer) | f | Heute ist [die] See ruhig, das Schiff fährt pünktlich. | Der See liegt im Land, die See ist das Meer.
Gehalt (Lohn) | n | Am Monatsende kommt [das] Gehalt. | Das Gehalt ist Geld, der Gehalt ist das, was drin ist.
Gehalt (Anteil, Inhalt) | m | Bei dieser Schokolade ist [der] Gehalt an Kakao hoch. | Das Gehalt ist Geld, der Gehalt ist das, was drin ist.
Verdienst (Einkommen) | m | In diesem Beruf ist [der] Verdienst gut. | Der Verdienst ist Geld, das Verdienst ist eine gute Tat.
Verdienst (Leistung) | n | Dass wir gewonnen haben, ist [das] Verdienst des Trainers. | Der Verdienst ist Geld, das Verdienst ist eine gute Tat.
Leiter (Chef) | m | Sprechen Sie bitte mit [dem] Leiter der Abteilung. | Der Leiter leitet, auf die Leiter steigt man.
Leiter (zum Steigen) | f | Er steigt auf [die] Leiter und wechselt die Lampe. | Der Leiter leitet, auf die Leiter steigt man.
Steuer (Abgabe) | f | Der Staat hat [die] Steuer auf Tabak erhöht. | Die Steuer kostet Geld, das Steuer lenkt.
Steuer (Lenkrad) | n | Nach vier Stunden übernahm sie [das] Steuer. | Die Steuer kostet Geld, das Steuer lenkt.
Band (Buch) | m | Ich lese gerade [den] Band mit den Gedichten. | Der Band ist ein Buch, das Band ist aus Stoff, die Band macht Musik.
Band (Stoffstreifen) | n | Sie trägt [das] Band im Haar. | Der Band ist ein Buch, das Band ist aus Stoff, die Band macht Musik.
Band (Musikgruppe) | f | Nach dem Konzert hat er [die] Band getroffen. | Der Band ist ein Buch, das Band ist aus Stoff, die Band macht Musik.
Erbe (Person) | m | Nach seinem Tod bekam [der] Erbe das Haus. | Der Erbe ist der Mensch, das Erbe ist das, was er bekommt.
Erbe (Nachlass) | n | Die Geschwister streiten um [das] Erbe. | Der Erbe ist der Mensch, das Erbe ist das, was er bekommt.
Kiefer (Knochen) | m | Der Zahnarzt röntgt [den] Kiefer. | Der Kiefer hat Zähne, die Kiefer hat Nadeln.
Kiefer (Baum) | f | Hinter dem Haus steht [die] Kiefer, die Opa gepflanzt hat. | Der Kiefer hat Zähne, die Kiefer hat Nadeln.
Tor (Tür, Fußball) | n | In der letzten Minute schoss er [das] Tor. | Das Tor ist die große Tür, der Tor ist ein dummer Mensch (veraltet).
Schild (Tafel) | n | Auf [dem] Schild steht "Rauchen verboten". | Das Schild liest man, der Schild schützt den Ritter.
Schild (Schutz) | m | Der Ritter hob [den] Schild vor das Gesicht. | Das Schild liest man, der Schild schützt den Ritter.
`],
];

const ART = { m: 'der', f: 'die', n: 'das' };
// Which articles can stand in front of a singular noun of this gender (nominative, accusative, dative).
export const FORMEN = { m: ['der', 'den', 'dem'], f: ['die', 'der'], n: ['das', 'dem'] };

// Endings that settle the article. Only shown when the word has no hook of its own.
const ENDUNG = [
  [/(ung|heit|keit|schaft|ion|tät|ik|ur|enz|anz|ie|age)$/, 'f'], [/(chen|lein|ment|um)$/, 'n'], [/(ling|ismus|or|ant)$/, 'm'],
];
// Words that only look like they have the ending.
const KEIN_SUFFIX = new Set(['Ehrgeiz', 'Sprung', 'Ursprung', 'Umfang', 'Zeitraum', 'Chor', 'Tor', 'Zeichen', 'Bachelor', 'Absage', 'Zusage', 'Umfrage', 'Nachfrage']);

function merke(w, g) {
  if (KEIN_SUFFIX.has(w)) return '';
  for (const [re, gg] of ENDUNG) { const m = w.match(re); if (m && gg === g) return `Die Endung -${m[1]} ist ein Zeichen für "${ART[g]}".`; }
  return '';
}

export const ARTIKEL = PACKS.map(([id, titel, gruppe, text]) => ({
  id, titel, gruppe,
  worte: text.trim().split('\n').map((line, i) => {
    const [voll, g, satz, hook] = line.split('|').map(x => x.trim());
    const [, w, sinn] = voll.match(/^(\S+)(?: \((.+)\))?$/);
    const form = satz.match(/\[(\w+)\]/)?.[1];
    return { id: `art-${id}-${i + 1}`, w, sinn: sinn || '', g, art: ART[g], satz: satz.replace(/[[\]]/g, ''), luecke: satz.replace(/\[\w+\]/, '___'), form, merk: hook || merke(w, g) };
  }),
}));

const FALL = { der: { m: 'Nominativ (wer?)', f: 'Dativ (wem?)' }, den: { m: 'Akkusativ (wen?)' }, dem: { m: 'Dativ (wem?)', n: 'Dativ (wem?)' } };
const zusatz = x => (x.merk ? ` ${x.merk}` : '');

// "der, die or das?"
export const frage = x => ({ t: 'c', id: x.id, s: `<b>${x.w}</b>${x.sinn ? ` (${x.sinn})` : ''}: der, die oder das?`, o: ['der', 'die', 'das'], a: x.art,
  e: `<b>${x.art} ${x.w}</b>. ${x.satz}${zusatz(x)}` });

// The same noun in a sentence, where the article also has to show the case.
export const satz = x => ({ t: 'c', id: `${x.id}-s`, s: x.luecke, o: ['der', 'die', 'das', 'den', 'dem'], a: x.form,
  e: `Grundform: <b>${x.art} ${x.w}</b>.${FALL[x.form]?.[x.g] ? ` Hier steht der ${FALL[x.form][x.g]}.` : ''}${zusatz(x)}` });

export const artikelItems = () => ARTIKEL.flatMap(p => p.worte.flatMap(x => [frage(x), satz(x)]));
