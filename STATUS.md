# Stand

Stand: 10.12.2026, 16:16 (Systemuhr).

## Ziel

Ein Werkzeug, mit dem sich der Business Case von PowerLoop für die Präsentation nach der Methode der Vorlesung *Draft the Business Case* durchrechnen lässt. Der Business Case wird auf Englisch vorgestellt.

## Erledigt am 07.12.2026

| Zeit | Schritt |
| --- | --- |
| Auftrag | „Entwerfe bitte basierend auf den Vorlesungsmethoden ein Tool, mit dem ich passende Business Cases simulieren kann. Prüfe im Internet ähnliche Tools und lasse diesen Einfluss einfließen.“ |
| Entscheidungen des Auftraggebers | Format: interaktive Webseite. Kostenwerte: aus einer Recherche von Benchmarks. Funktionen: Szenarien Worst/Base/Best, Tornado, Monte-Carlo, Break-even je Standort. Sprache der Oberfläche: Englisch. Ziel-Repo: dieses Repo („Alles am Schluss in dieses Repo pushen“). |
| Recherche | Ähnliche Werkzeuge und Kosten-Benchmarks, siehe [docs/recherche.md](docs/recherche.md). |
| Umsetzung | `model.js` (Rechenmodell auf Monatsbasis, Jahre 2027–2031), `index.html` (Oberfläche), 20 Tests (mit dieser Doku 21), GitHub Actions. Anforderungen und Tests: [docs/anforderungen.md](docs/anforderungen.md). |
| Befund | Der Trichter des Decks ergibt mehr Ausleihen je Automat, als Betreiber berichten (siehe Entscheidung 1). Darum gibt es eine Kapazitätsgrenze; die Nachfrage darüber wird als „unserved“ ausgewiesen. |
| Reviews | Drei unabhängige Reviews mit Korrekturen, siehe [docs/reviews.md](docs/reviews.md). |
| Push | Commit `cfae5f9` auf `main`, Tests in GitHub Actions grün. |

## Ergebnisse mit den Startwerten

Diskontsatz 8 %, mit Endwert (Terminal Value), Steady-Plan. Stand 10.12.2026, 07:44, nach dem Netzwerkeffekt (e = 0,05, BC-66); ändern sich Startwerte, ist die Tabelle neu zu rechnen.

| Kennzahl | Worst | Base | Best |
| --- | --- | --- | --- |
| NBW gesamt | −3,33 Mio. € | 6,66 Mio. € | 22,68 Mio. € |
| davon 5 Jahre | −1,11 Mio. € | 1,10 Mio. € | 4,83 Mio. € |
| IKV | – (kein Vorzeichenwechsel) | 153 % | – (Jahres-CF nie negativ) |
| Abgezinste Amortisation | nicht in 5 Jahren | 2,2 Jahre | sofort |
| Finanzierungsbedarf (max. negativer kum. CF) | 1,40 Mio. € (Monat 60, fällt weiter) | 162 T€ (Monat 10) | 140 T€ (Monat 7) |
| Cash-Break-even | nicht in 5 Jahren | Monat 27 | Monat 11 |
| KPI-Gate Monat 11 (Ausleihen/Tag) | 0 | 258 (Ziel ≈ 192) | 545 |

- Monte-Carlo (1.000 Läufe, Seed 42, ρ = 0,5): P(NBW > 0) = 96 %. NBW P10 1,36 / P50 6,15 / P90 11,63 Mio. €. Finanzierungsbedarf P50 184 T€, P90 351 T€, mit 20 % Sicherheitszuschlag zu beschaffen 421 T€.
- NBW Base bei 15 %: 3,00 Mio. €; bei 25 %: 1,43 Mio. €; bei 50 %: 0,42 Mio. € (Monte-Carlo dort 83 %). Bei 8 % stammen 83 % des NBW aus dem Endwert.
- Werbung 2031: 159 T€, 12 % des Cash-in.
- Größte Hebel im Tornado (Worst / Best gegen Base): Anteil mit kritischem Akku (−3,51 / +2,42 Mio. €), Werbepreis (−1,47 / +3,33 Mio. €), Umläufe je Tag (−2,89 / +0,94 Mio. €), Conversion Dauerzustand (−2,59 / +1,01 Mio. €), Anteil Passanten (−2,09 / +1,09 Mio. €).
- Deckungsbeitrag je B2C-Ausleihe: 3,17 €. Frankfurt Hbf: Nachfrage 329/Tag, bedient 144/Tag (Kapazitätsgrenze). Netz-Break-even: 280 Ausleihen/Tag, bedient im Base-Fall 685/Tag.
- Vergleichsdatensätze (Entscheidung 1) mit Werbepreis 10 €: C 2,71 Mio. € NBW, Bedarf 300 T€, Break-even Monat 45, Monte-Carlo 81 %; D −1,27 Mio. €, 755 T€, kein Break-even, 34 %; E −1,68 Mio. €, 912 T€, kein Break-even, 25 %. Liegt die Auslastung auf Benchmark-Niveau, trägt sich das Geschäft mit 10 € Werbepreis nicht.
- Growth-Plan (BC-67; 4 Stationen im Jahr ab Januar 2028, 30 statt 14 Automaten Ende 2031): NBW Worst −5,38 / Base 11,93 / Best 43,74 Mio. €; IKV Base 186 %; Finanzierungsbedarf Base 165 T€ (Monat 12), Worst 1,88 Mio. €; Cash-Break-even Monat 26. Monte-Carlo: P(NBW > 0) 96 %, NBW P10 2,63 / P50 11,13 / P90 21,77 Mio. €, Finanzierungsbedarf P90 398 T€. B2C-Ausleihen im Monat 60: 1.290 statt 703 am Tag. Growth verdoppelt etwa den Wert, braucht im Base-Fall kaum mehr Kapital, verliert im Worst-Fall aber 2 Mio. € mehr.

## Erledigt am 08.12.2026

| Schritt | Inhalt |
| --- | --- |
| Entscheidung | Mehrwertsteuer: Nettorechnung bleibt (Entscheidung 4). |
| Auftrag | „Eine Seite mit den Einstellwerten und Vorgaben, damit ich alle Simulationsdaten sauber verwalten kann. Dazu eine Seite mit dem Ergebnis der Simulation, wie sie jetzt schon ist.“ |
| Umsetzung | `index.html` hat zwei Seiten, `#results` und `#settings`. Settings: benannte Datensätze mit Notiz, Export und Import als JSON-Datei, Startwert neben jedem Wert, Markierung und Zurücksetzen geänderter Werte, Filter. Anforderungen BC-40 bis BC-44. |
| Auftrag 2 | Worst rot, Best grün; Business-Case-Tabelle einklappbar; Info-Knöpfe mit Literatur und mit den verwendeten Einstellwerten. Umgesetzt als BC-45 bis BC-47. |
| Auftrag 3 | Info-Knöpfe an allen Einstellwerten; neue Diagramme und Kennzahlen: Wasserfall je Ausleihe, Umsatzmix mit Marge, Finanzierungsbedarf mit Burn-Rate und Reichweite, NBW-Profil, Heatmap zweier Treiber, Auslastung und Amortisation je Automat, weitere Zeilen im Szenarienvergleich. Neue Einstellung: Sicherheitszuschlag auf den Finanzierungsbedarf (20 %). Umgesetzt als BC-48 bis BC-54. |
| Tests ohne Node.js | `test/browser.html` führt die Tests im Browser aus; die Node-Laufzeit von VS Code führt `--test` aus (siehe README). 27 Tests grün. Die Oberfläche wurde mit einem nachgebauten DOM durchgespielt (50 Prüfungen); auf diesem Rechner startet Edge nicht ohne Fenster, Aussehen und Bedienung sind darum noch per Sicht zu prüfen. (Nachtrag 16:36: auf dem Hauptrechner läuft Edge ohne Fenster, die Sichtprüfung ist nachgeholt, siehe unten.) |
| 16:36 Sichtprüfung | Beide Seiten mit Edge ohne Fenster in Hell, Dunkel und 400 px Breite angesehen (auf diesem Rechner geht das). Sechs Darstellungsfehler gefunden und behoben: Umbruch vor „%“, „1 months“/„1 days“, abgeschnittene Achse „€400k“, „Black line“ im Dunkelmodus, Bindestrich statt Minus, Doppelpunkt am Ende des Settings-Kopfs. Ursache: Zahl und Einheit wurden an zehn Stellen von Hand mit normalem Leerzeichen verbunden, und zwei Funktionen schrieben Einstellwerte doppelt. Jetzt gibt es eine Stelle je Regel (`pct`, `num`, `unit`, `valText`). Schutz: Test `the page joins numbers and units only through its helpers …` in `test/page.test.js` (gegen die alte Seite rot mit 10 Treffern). Anforderung BC-56. |
| 16:36 Entscheidung 1 | „A bleibt Base“: Trichter des Decks mit Kapazitätsgrenze (2 Umläufe je Powerbank und Tag). Die Benchmark-Varianten C, D und E liegen als Datensätze in `datasets/kapazitaet-varianten.json` (Settings → Import file). Ihre Worst/Best-Bandbreiten sind im selben Verhältnis verschoben wie der Basiswert, sonst läge der Basiswert außerhalb seiner Bandbreite. Monte-Carlo P(NBW > 0) damit: C 98 %, D 57 %, E 46 %. Anforderung BC-55. |
| 17:58 Entscheidung 2 | „8 %, VC-Satz als Gegenprobe“: Base rechnet mit 8 % (WACC), das Risiko steckt in Szenarien und Monte-Carlo. In der Präsentation zeigt das NBW-Profil die Gegenprobe: auch bei 50 % bleibt der NBW Base positiv (0,7 Mio. €). Keine Code-Änderung nötig. |
| 18:08 Entscheidung 3 | „10 €, Bandbreite 1,15–30 €“: Startwert und Bandbreite in `model.js` geändert, Texte in Settings, Hilfe und Plausibilitätsprüfung auf die Herleitung über Tausend-Kontakt-Preise umgestellt, Quellen ergänzt. Die Vergleichsdatensätze C–E enthalten jetzt nur noch ihre eigenen Werte; alles andere kommt beim Import aus den aktuellen Startwerten, damit sie bei geänderten Startwerten nicht veralten (Test prüft das, gegen die alte Datei rot). Ergebnistabelle neu gerechnet. |
| 20:48 Entscheidung 5 | „500 € bleibt, Backup-Folie angleichen“: Startwert unverändert; Hilfe, Plausibilitätsprüfung und Quellen nennen jetzt die Marktpreise. Aufgabe fürs Deck: Backup-Folie auf 500 € je Tag ändern. |
| 21:02 Entscheidung 6 | „Eine Einstellung ρ, Start 0,5“: `model.js` zieht die Treiber über einen gemeinsamen Faktor; neue Einstellung „Correlation of drivers (Monte Carlo)“ unter Valuation, Hilfe und Info-Texte angepasst. Test `Monte Carlo: a higher correlation of drivers widens the spread` (vorher rot). Monte-Carlo-Zahlen in „Ergebnisse“ neu gerechnet. |
| 22:56 Settings und Monte Carlo | Auftrag vom Abend: KPI-Zeile auf Settings entfernt; Settings in Clustern Costs, B2C, B2B, Best case / worst case, Monte Carlo, Valuation (BC-58). Monte Carlo mit eigenen Grenzen und Verteilungsform je Treiber (Dreieck, Gleichverteilung, Normal mit Grenzen als 5-/95-%-Quantil, BC-59). Startwerte = Worst/Best und Dreieck, deshalb bleiben alle Ergebnisse unten gleich (Test prüft 95,4 % und P10/P50/P90 exakt). Szenarienvergleich mit Spalte Monte Carlo: Median und P10–P90 je Zeile (BC-60). Ein Datensatz ohne eigene MC-Grenzen startet mit seinen Worst/Best-Werten. Zwei unabhängige Reviews mit Ausführen: alle Befunde behoben, u. a. Tests, die falsche Grenzen, eine übergangene Form, fehlendes Kappen und fehlende Erweiterung bis zum Basiswert nicht erkannten (jetzt je in einer Kopie rot gesehen), ein „[object Object]“ im Info-Fenster der MC-Karte (Regel nach Werttyp, alle 99 Info-Fenster in Edge geprüft) und `notDeepEqual` in der Browser-Testseite (neuer Test gleicht die assert-Methoden ab). Sprachwahl Deutsch/Englisch folgt als BC-61 in einem eigenen PR. |

## Erledigt am 09.12.2026

| Schritt | Inhalt |
| --- | --- |
| Auftrag | „#4 ist gemerged, puche bitte auch die PPTX ins Repo und bau noch die Sprachumschaltung ein. Den Rest machen wir morgen“ |
| 00:47 Sprachwahl | Umschalter EN \| DE im Kopf, Wahl im Browser und in der Adresse (`?lang=de`), BC-61. Englisch bleibt die Quelle im Code; 838 deutsche Texte in `de.js`, `i18n.js` tauscht sie beim Anzeigen, Zahlen im deutschen Format. Prüfung `test/i18n.html` (auch in GitHub Actions): 0 englische Texte von 2.015 im deutschen Modus. Die Sichtprüfung fand abgeschnittene Achsen und Beschriftungen: Die Ränder der Diagramme waren feste Pixelwerte für die kürzeren englischen Texte. Jetzt werden die Beschriftungen gemessen; die Prüfung kontrolliert in beiden Sprachen und bei Handybreite, dass keine Beschriftung aus dem Diagramm ragt oder eine andere überdeckt (vorher rot, 68 Funde, darunter drei schon im Englischen: „Go-live“ über „KPI gate“ im Worst-Fall, überlappende Marken im Finanzierungsdiagramm am Handy). Englischer Text bei 1.400 px in allen 153 Zuständen bis auf den Umschalter unverändert; bei Handybreite entfällt im Histogramm die Beschriftung „€0“, wenn sie die Randbeschriftung überdeckt. Unabhängiges Review mit Ausführen: 0 Muss, 4 Soll, 8 Kann, alle behoben; Nachprüfung: 1 Muss (Steuerzeichen im README-Befehl, jetzt mit Test), 2 Soll, 1 Kann, behoben, siehe [docs/reviews.md](docs/reviews.md). 41 Node-Tests, 34 Browser-Tests grün. |
| PPTX | Nicht ins Repo gelegt: Das Deck enthält drei Matrikelnummern, Namen von Dozent und Hochschule und den ganzen Team-Foliensatz; das Repo ist öffentlich. |
| Entscheidung PPTX | „Lade nur deine Folien in das Repo. Entferne die nicht von dir erstellten um keine Persönlichen Daten in das Repo zu laden“ |
| 17:28 Folien | `slides/PowerLoop-BusinessCase.pptx` mit den 13 Folien, die Claude gebaut hat (Business-Case-Teil und Backup-Folie „Assumptions and sources“), BC-62. Entfernt: die 47 Folien des Teams sowie Metadaten mit persönlichen Daten, die in keiner Folie stehen: Name eines Teammitglieds als Kommentar-Autor, Ersteller in den Dateieigenschaften, Vorschaubild der Titelfolie, Kennung des Microsoft-Mandanten, Klassifizierung „Internal“ (Fußzeile und Dateieigenschaft), Kennung der Bearbeitungssitzung, Kommentare, Add-ins. Unabhängiges Review mit Ausführen und vier Nachprüfungen: 2 Muss (vom Dokumentinspektor geleerte Notizen blieben grün, auch über eine Foliennummer), 2 Soll, 11 Kann; behoben bis auf vier Kann-Punkte, siehe [docs/reviews.md](docs/reviews.md). Die Folien zählen jetzt 1–13. Gerendert in PowerPoint und angesehen; Prüfung der Datei ohne Fehler. Neuer Test `test/slides.test.js` (gegen das ganze Deck rot). 43 Node-Tests grün. |
| Frage | „Hattest du die Folien entlang der Vorlesungsunterlagen erstellt?“ Abgleich mit dem Skript „Draft the Business Case“: Tabelle, Kosten einmalig/laufend, NBW mit Endwert, IKV, Amortisation, Gesamtrisiko, Bottom-up und Finanzierungsrunden folgen ihm; Szenarien, Tornado und Monte Carlo kommen aus der Recherche ähnlicher Werkzeuge. Nicht auf den Folien: Top-down-Abgleich, Typ des Erlösmodells, Preisstrategie, Netzwerkeffekte. |
| Auftrag | „Kannst du in der Simulation noch diese Bindestriche entfernen“, „Kannst du noch die Burnrate einbauen?“; auf Rückfrage: Diagramm je Monat und Zeile in der Tabelle. |
| 22:46 Burn-Rate | BC-63: Gruppenzeilen der Tabelle ohne Minuszeichen. BC-64: Zeile „Burn rate per month (net)“ (2027: 13 T€ im Monat). BC-65: Diagramm „Burn rate: cash flow month by month“ unter dem kumulierten Cashflow; zeigt den Automatenkauf vor dem Start (−57 T€) und den Kauf der nächsten Standorte im Dezember 2028 (−32 T€). Mitbehoben: Zugeklappte Gruppenzeilen blieben im deutschen Modus englisch (seit BC-61; die Sprachprüfung klappte die Tabelle nie zu, jetzt schon, vorher rot mit 4 Resten). Beim Ansehen gefunden: Die Balken hießen `bar` wie die Balken der Break-even-Tabelle, deren CSS-Höhe von 16 px die Balkenhöhe überschrieb; eigener Klassenname, und `test/i18n.html` prüft jetzt die Höhe jedes Balkens gegen seinen Betrag (mit dem alten Namen rot). 45 Node-Tests, 35 Browser-Tests, Sprachprüfung 0 Reste von 2.202 Texten, 0 Layoutprobleme. |
| Frage | „Haben wir Skalierung über Metcalfe's Law bezüglich Network Economy in der Simulation berücksichtigt?“ Nein. Vorschlag: ein Netzwerk-Treiber nach n·log n. Nicht gebaut. |
| Frage | „Macht es Sinn, zu Worst, Base, Best noch die Optionen Steady und Growth hinzuzufügen …?“ Empfehlung: Steady/Growth nicht als weitere Optionen neben Worst/Base/Best, sondern als eigene Planwahl; Worst/Base/Best gibt es dann je Plan. Nicht gebaut; siehe Nächste Schritte. |
| 23:17 Merge | PR #7 Burn-Rate (BC-63 bis BC-65) auf Bitte des Auftraggebers („Kannst du alles auf Main mergen wenn du fertig bist“) von Claude mit dem Konto des Auftraggebers gemergt, nach drei Nachprüfungen (die letzte ohne Muss und Soll) und grüner CI. |
| 23:22 Merge | PR #8 (STATUS-Nachtrag zu diesem Tag) ebenso gemergt, nach grüner CI. |

## Erledigt am 10.12.2026

| Zeit | Schritt |
| --- | --- |
| Entscheidungen | Growth-Plan: Start ab 2028 (nach dem KPI-Gate); neue Station mit 1 Automaten und 60.000 Passanten am Tag; Standorte in den bestehenden Städten; Netzwerkeffekt e = 0 / 0,05 / 0,1 für Worst / Base / Best. Auftrag: „mach bitte alles fertig und merge wieder in Main“. |
| 07:44 Growth-Plan | BC-66: Netzwerkeffekt als Treiber (Conversion × (1 + e · ln(Automaten der Stadt ÷ Automaten beim Start der Stadt)), n · log n statt Metcalfes n²); Standorte haben eine Stadt. BC-67: Planwahl Steady/Growth auf der Ergebnisseite und in der neuen Karte „Growth plan“ der Settings. BC-68: Tabelle „Steady against growth“. Ohne Rückfrage festgelegt: 400 € Miete und eine neue Station je Quartal, reihum in den Städten, die schon laufen. Der Netzwerkeffekt gilt auch im Steady-Plan; dort wirkt er nur, wenn der Flughafen dazukommt (Frankfurt 5 → 6 Automaten), deshalb steigt der NBW Base von 6,64 auf 6,66 Mio. € und Monte-Carlo P(NBW > 0) von 95 auf 96 % (ein Treiber mehr). Ergebnisse oben neu gerechnet. 49 Node-Tests, 39 Browser-Tests, Sprachprüfung 0 Reste von 2.687 Texten, 0 Layoutprobleme. |
| 08:07 Review Growth-Plan | Ein Review und drei Nachprüfungen mit Ausführen, alle Befunde in [docs/reviews.md](docs/reviews.md). Wichtigste Korrekturen: `de.js` war mit CRLF eingecheckt (Ursache: einzelnes CR aus einem Skript; neuer Test); Standorte ohne Stadt bilden je ein eigenes Netz und bekommen keine neuen Stationen; neue Stationen kommen reihum in der Reihenfolge, in der die Städte starten (zwei Befunde derselben Art, deshalb Ansatz geändert); neue Stationen frühestens im Monat 12, nach dem KPI-Gate; Tests für beide Spalten der Vergleichstabelle und für Schalter und Häkchen als eine Einstellung. Growth-Zahlen oben danach neu gerechnet. Offen als Kann: BC-67 sagt bei gleichem Startmonat „Reihenfolge der Tabelle“; gemeint ist die Zeile des Standorts, mit dem die Stadt startet. |
| 08:10 Merge | PR #9 Growth-Plan (BC-66 bis BC-68) auf Bitte des Auftraggebers („mach bitte alles fertig und merge wieder in Main“) von Claude mit dem Konto des Auftraggebers gemergt, nach grüner CI. |
| 09:51 Nachtrag | Auf die Frage „Hast du alle Entscheidungen und Änderungen im Repo dokumentiert?“ geprüft: Es fehlten die Merges von #8 und #9 und der Hinweis, dass das Deck noch die Zahlen vor BC-66 nennt. Nachgetragen (Nächste Schritte, Punkt 3). |
| Auftrag | „Kannst du in den Business Case Simulator noch eine Exportfunktion einbauen, damit ich die Ergebnisse von dir in Powerpoint in die Folien einarbeiten lassen kann?“ Auf Rückfrage gewählt: Markdown, alles für die Folien, Englisch wie das Deck. |
| 15:53 Ergebnis-Export | BC-69: Knopf „Export results“ auf der Ergebnisseite; lädt eine Markdown-Datei mit allen Ergebnissen beider Pläne herunter, immer englisch. Neues Modul `report.js`: die Zeilen der Tabellen „Scenarios side by side“, „Steady against growth“ und der Business-Case-Tabelle sind jetzt nur dort definiert; Seite und Export nehmen sie von dort. Tests: `test/report.test.js` (vorher rot), `test/i18n.html` lädt die Datei im englischen und deutschen Modus herunter (gegen einen Export der Einstellungen statt der Ergebnisse rot). 55 Node-Tests, 39 Browser-Tests, Sprachprüfung 0 Reste von 2.690 Texten, 0 Layoutprobleme. |
| 16:03 Review Ergebnis-Export | Kein Muss, 2 Soll, 10 Kann, siehe [docs/reviews.md](docs/reviews.md). Ein Test prüft jetzt jeden Abschnitt der Datei in beiden Plänen gegen das Modell (alle 17 Mutationen des Reviews rot); neu in der Datei: Ziel des KPI-Gates, Cash-in und Mieterlöse je Monat, Basiswert im Tornado. 56 Node-Tests, 39 Browser-Tests, Sprachprüfung grün. |
| 16:09 Nachprüfung Ergebnis-Export | 1 Muss: Das Ziel des KPI-Gates stand je Szenario in der Datei; die Seite und das Deck haben ein Ziel aus dem Plan des Base-Falls (192 am Tag). Jetzt ein Satz unter den Kennzahlen mit diesem Ziel und den Szenarien, die es erreichen. Dazu alle 60 Monate von Cash-in und Mieterlösen und die Werte des Tornados im Test. 57 Node-Tests, 39 Browser-Tests, Sprachprüfung grün. |
| 16:14 Zweite Nachprüfung | Kein Muss. Test für das KPI-Gate ohne Plan und für den Basiswert im Tornado mit geändertem Treiber; Satz „met in base and best; missed in worst“. 58 Node-Tests, 39 Browser-Tests, Sprachprüfung grün. |
| 16:16 Dritte Nachprüfung | Kein Muss, kein Soll; zwei Kann belassen, siehe [docs/reviews.md](docs/reviews.md). PR geöffnet. |

## Entscheidungen zum Modell

Diese Punkte entscheidet der Auftraggeber. Alle sechs sind am 08.12.2026 entschieden; die Zahlen nennen den Stand zum Zeitpunkt der Entscheidung.

1. ~~**Kapazität gegen Trichter.**~~ Entschieden am 08.12.2026: Variante A bleibt Base. Vergleich zum Zeitpunkt der Entscheidung (Base-Fall, 8 %, Werbepreis noch 30 €): A Trichter mit Grenze 10,0 Mio. € NBW, 157 T€ Bedarf, Break-even Monat 21; B ohne Grenze 12,4 Mio. €; C Conversion 4,4 % 6,0 Mio. €, 212 T€, Monat 31; D 5 Ausleihen je Automat 2,1 Mio. €, 363 T€, Monat 50; E Conversion 0,45 % 1,6 Mio. €, 403 T€, Monat 57. Auch D und E bleiben positiv, weil B2B und Werbung tragen; das hängt an Entscheidung 3. Mit dem Werbepreis aus Entscheidung 3 siehe „Ergebnisse“.
2. ~~**Diskontsatz.**~~ Entschieden am 08.12.2026: 8 % (WACC) im Base-Fall, ein VC-Satz nur als Gegenprobe über das NBW-Profil. Vergleich zum Zeitpunkt der Entscheidung (Werbepreis noch 30 €): 8 % → 10,0 Mio. € (82 % aus dem Endwert), 15 % → 4,6 Mio. €, 25 % → 2,3 Mio. €, 50 % → 0,7 Mio. €; Monte-Carlo P(NBW > 0) bei 50 % noch 99 %. Mit 10 € Werbepreis bleibt der NBW auch bei 50 % positiv (0,42 Mio. €).
3. ~~**Werbepreis.**~~ Entschieden am 08.12.2026: 10 € je Slot-Tag, Bandbreite 1,15–30 €. Herleitung: Bildschirme an Bahnhöfen kosten etwa 9–10 € je 1.000 Kontakte (Ströer Media Guide City 2026); im Netz sehen im Mittel etwa 46.600 Passanten je Automat und Tag den Automaten, auf 12 Slots rund 3.900 je Slot-Tag; zählt ein Drittel als echter Kontakt, ergibt das etwa 12 €. Korrektur 20:48: In der Entscheidungsvorlage stand „10–12 €“; nachgerechnet sind es 12,30 €. Auf Rückfrage bleibt es bei 10 € („10 € bleibt“), bewusst vorsichtig unter der Herleitung, weil ein kleiner Bildschirm am Automaten schwächer wahrgenommen wird als ein Bahnhofs-Bildschirm. Vergleich: ein Bildschirm am Ulmer Hbf kostete 187 € je Woche und Werbekunde, also etwa 27 € je Slot-Tag (Goldbach 2022); kleine Standorte 30 £ je Station und Monat (voozaa). Zum Zeitpunkt der Entscheidung: 30 € → NBW 10,0 Mio. €, 10 € → 6,6 Mio. €, 1,15 € → 5,2 Mio. €.
4. ~~**Mehrwertsteuer.**~~ Entschieden am 08.12.2026: Es bleibt bei der Nettorechnung. Der Preis von 5 € ist der Bruttopreis, der Simulator rechnet mit 4,20 € netto. Die 501 T€ im Deck sind brutto.
5. ~~**Event-Paket.**~~ Entschieden am 08.12.2026: 500 € je Tag (Folie 5) bleibt; die Backup-Folie des Decks (2.500 € je Tag für 32 Powerbanks) wird angeglichen. Markt: Event-Stationen kosten 149–499 € je Tag (Rechargy 399 €, Fully Reloaded 149/299/499 €, netto mit Lieferung und Aufbau); SHARE arbeitet mit Umsatzbeteiligung. Vergleich: 500 € → NBW 6,64 Mio. €, 1.000 € → 6,85 Mio. €, 2.500 € → 7,47 Mio. €; Events sind rund 1,5 % des Cash-in 2031.
6. ~~**Monte-Carlo 100 %.**~~ Entschieden am 08.12.2026: eine Einstellung ρ für die Abhängigkeit der Treiber, Startwert 0,5 (BC-57). Ursache der 100 %: Die Treiber wurden unabhängig gezogen, gute und schlechte Werte hoben sich auf. Mit gemeinsamem Faktor (Gauß-Copula; @RISK bietet dafür Rangkorrelationen): ρ 0 → 100 %, NBW P10 3,39 Mio. €, Bedarf P90 237 T€; ρ 0,3 → 98 %, 1,80 Mio. €, 321 T€; ρ 0,5 → 95 %, 1,10 Mio. €, 368 T€; ρ 1 → 88 %, −0,38 Mio. €, 556 T€.

## Nächste Schritte

1. Growth-Plan ansehen; die Werte ohne Rückfrage (400 € Miete, eine Station je Quartal, Reihenfolge der Städte) bei Bedarf in den Settings ändern.
2. Entscheidung: Folien um die Punkte der Vorlesung ergänzen, die fehlen (Top-down-Abgleich, Typ des Erlösmodells, Preisstrategie, Netzwerkeffekte); das Burn-Diagramm als Folie?
3. Fürs Deck: Backup-Folie zum Event-Paket auf 500 € je Tag angleichen; alle Zahlen des Decks und seiner Notizen mit den Startwerten neu aus dem Simulator übernehmen (Datei von „Export results“, BC-69), denn seit dem Netzwerkeffekt (BC-66) weichen sie leicht ab (zum Beispiel NBW Base 6,64 → 6,66 Mio. €, Monte-Carlo 95 → 96 % positiv).
4. Angebote einholen (Automaten, Powerbanks, Plattform, Miete), um Recherche-Werte zu ersetzen.
5. Entscheidung, ob GitHub Pages die Seite öffentlich ausliefern soll.

## Weitermachen

- Tests: `node --test` im Repo (49 Tests; `test/page.test.js` läuft nur in Node); ohne Node.js `test/browser.html` öffnen oder die Laufzeit von VS Code nutzen (README).
- Oberfläche: `index.html` im Browser öffnen; Settings unter `index.html#settings`.
- Neue Funktion: zuerst Anforderung in [docs/anforderungen.md](docs/anforderungen.md), dann Test, dann Code.
- Das Repo ist öffentlich: keine Vorlesungsfolien, keine Folien und Namen aus dem Team, keine Matrikelnummern. Eine neue Fassung der Folien vorher in PowerPoint mit „Datei > Info > Auf Probleme prüfen > Dokument prüfen“ von Kommentaren, Dokumenteigenschaften und persönlichen Informationen befreien, die Präsentationsnotizen dabei nicht entfernen; `test/slides.test.js` prüft das, die Titel der Folien und ihre Sprechernotizen.
