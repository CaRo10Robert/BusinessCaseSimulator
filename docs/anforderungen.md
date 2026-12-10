# Anforderungen

Stand 07.12.2026. Jede Anforderung nennt ihre Herkunft und den Test in [test/model.test.js](../test/model.test.js). „Sicht“ heißt: geprüft durch Ansehen der Seite (Screenshots in Hell, Dunkel, Desktop und 400 px Breite), ohne automatischen Test. „Code“ heißt: im Code nachgesehen, ohne Test.

## Methode der Vorlesung

| ID | Anforderung | Herkunft | Test |
| --- | --- | --- | --- |
| BC-01 | Business-Case-Tabelle über 5 Jahre: Cash-in nach Erlösquelle, Invest einmalig, laufende Kosten nach Kategorie, Cashflow und kumulierter Cashflow. | Vorlesung, Tabelle des Rechenbeispiels | teilweise: `yearly and monthly cash flows add up to the same total` (Summen); Aufbau der Tabelle: Sicht |
| BC-02 | Umsatz bottom-up aus Passagieren je Standort und Trichter. Mit den Werten des Decks ergibt sich der Wert des Decks. | Vorlesung (bottom-up), Deck | `deck slide 3/7: launch cluster gives about 274 rentals a day …` |
| BC-03 | Top-down-Abgleich: Umsatz Jahr 3 als Anteil am adressierbaren Markt der Standorte. | Vorlesung (top-down) | teilweise: `deck slide 3/7: …` (Markt ≈ 10,0 Mio. €); Anteil: Code; Anzeige: Sicht |
| BC-04 | NBW = Σ CF<sub>t</sub>/(1+i)<sup>t</sup> + CF<sub>5</sub>/(i(1+i)<sup>5</sup>), I<sub>0</sub> = 0. | Vorlesung, Formel des DCF | `slide 14: terminal value …`, `lecture slide 13: …` |
| BC-05 | IKV nur, wenn der Cashflow negativ beginnt und genau einmal positiv wird; sonst „–“ mit Begründung. | Vorlesung, Fußnote zum IKV | `IRR does not exist without a sign change …`, `IRR above 1,000 % is found …` |
| BC-06 | Abgezinste Amortisation: letztes Jahr, in dem der kumulierte abgezinste Cashflow positiv wird, interpoliert. | Vorlesung | `lecture slide 13: …`, `payback counts the last time …` |
| BC-07 | Finanzierungsbedarf = maximaler negativer kumulierter Cashflow auf Monatsbasis, eingeordnet nach Rundengrößen. | Vorlesung, Gesamtrisiko | `funding need is the deepest point of the monthly cumulated cash flow`; Einordnung nach Rundengrößen: Sicht |

## Funktionen nach Wahl des Auftraggebers (07.12.2026)

Wortlaut der Wahl: „Szenarien Worst/Base/Best, Sensitivität (Tornado), Monte-Carlo, Break-even je Standort“.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-10 | Eine Tabelle mit Worst- und Best-Wert je Treiber speist Szenarien, Tornado und Monte-Carlo. | `every driver has a worst/best range in the defaults` |
| BC-11 | Szenarien Worst, Base, Best; der NBW steigt von Worst zu Best, der Finanzierungsbedarf fällt. | `worst < base < best for NPV and funding need` |
| BC-12 | Tornado: jeder Treiber einmal, sortiert nach Ausschlag. | `tornado holds every driver once and is sorted by swing` |
| BC-13 | Monte-Carlo mit 1.000 Läufen, Dreiecksverteilung, fester Seed; Ergebnis reproduzierbar, Perzentile geordnet. | teilweise: `Monte Carlo is reproducible for a seed …` (Reproduzierbarkeit, Perzentile); 1.000 Läufe und Verteilung: Code |
| BC-14 | Break-even je Standort und für das Netz einschließlich Gemeinkosten. | teilweise: `network break-even adds company overhead to the site cost` (Netz); je Standort: Sicht |

## Annahmen des Modells

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-20 | Rechnung auf Monatsbasis (60 Monate ab Januar 2027), Summen je Jahr. | `yearly and monthly cash flows add up …` |
| BC-21 | Conversion: 12 Monate Wert des ersten Jahres, dann linear bis zum Zielmonat, danach konstant. | `conversion: 12 months at year-1 rate, then linear …` |
| BC-22 | Ein Start später verschiebt die ersten Erlöse um dieselbe Zahl Monate. | `a go-live delay moves the first rental revenue …` |
| BC-23 | Kapazitätsgrenze je Automat (Powerbanks je Automat × Umläufe je Tag); Nachfrage darüber wird ausgewiesen. Grund: der Trichter des Decks ergibt rund 164 Ausleihen je Automat und Tag, Betreiber berichten 1–5. | `capacity caps rentals per automat …` |
| BC-24 | Firmenkunden-Ausleihen tragen Verschleiß der Smartphone-Powerbank und den Anteil des Standortgebers, netto gerechnet. | teilweise: `corporate rentals carry smartphone wear …` (Verschleiß); Nettopreis und Anteil: Code |

## Eingaben und Robustheit

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-30 | Eine Regel (`PL.bound`) für getippte und eingefügte Werte: Obergrenzen, Anteile höchstens 100 %, ganze Zahlen für Stückzahlen. | `one bound for typed and pasted values …` |
| BC-31 | Eingefügte Einstellungen werden bereinigt: nur bekannte Schlüssel, falsche Typen fallen auf den Startwert zurück. Standortnamen werden bei der Anzeige escaped. | teilweise: `pasted settings are sanitised …`, `pasted values of the wrong type fall back …` (Typen, Markup in Werten); unbekannte Schlüssel und Escaping: Code |
| BC-32 | Randfälle (keine Standorte, 0 Automaten, 0 Kapazität) liefern endliche Zahlen. | `edge inputs stay finite …` |
| BC-33 | Tabelle per Knopf als TSV nach Excel kopierbar, ganze Zahlen, ohne führendes „=“. | Sicht |
| BC-34 | Hell und Dunkel, Farben mit dem Validator geprüft; Seite bis 400 px Breite nutzbar. | Sicht |

## Seiten und Datenverwaltung (Auftrag vom 08.12.2026)

Wortlaut: „Eine Seite mit den Einstellwerten und Vorgaben, damit ich alle Simulationsdaten sauber verwalten kann. Dazu eine Seite mit dem Ergebnis der Simulation, wie sie jetzt schon ist.“ Entscheidung vom selben Tag: Nettorechnung bleibt.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-40 | Zwei Seiten in einer Datei: Results (`#results`, Inhalt wie bisher ohne Eingaben) und Settings (`#settings`, alle Eingaben). Keine Server, kein Build. | Sicht; Rendern beider Seiten: Probelauf mit nachgebautem DOM |
| BC-41 | Settings zeigt zu jedem Wert den Startwert, markiert Abweichungen, setzt einzeln oder alles zurück und filtert nach Text oder „nur geänderte“. | `changes lists the settings that differ from the defaults`; Anzeige: Sicht |
| BC-42 | Benannte Datensätze mit Notiz: neu (Startwerte), duplizieren, umbenennen (Name eindeutig), löschen (mit Bestätigung, der letzte bleibt). | teilweise: `stored data sets are sanitised …` (eindeutige IDs, nie leer); Bedienung: Probelauf mit nachgebautem DOM |
| BC-43 | Export eines oder aller Datensätze als JSON-Datei; Import aus Datei oder eingefügtem Text, auch im Format der früheren Version. Importierte Werte laufen durch `PL.sanitize`, Namen werden eindeutig. | teilweise: `stored data sets are sanitised …`; Format der früheren Version: Probelauf mit nachgebautem DOM |
| BC-44 | Ein im Browser gespeicherter Stand der früheren Version erscheint beim ersten Öffnen als eigener Datensatz. | Probelauf mit nachgebautem DOM |
| BC-45 | Szenario-Knöpfe: Worst ausgewählt rot, Best ausgewählt grün; Best ist auch in den Diagrammen grün. | Sicht |
| BC-46 | Business-Case-Tabelle einklappbar: Cash-in, Invest, laufende Kosten sowie Abzinsung und Memo je Gruppe; eingeklappt zeigt der Kopf die Summe. „Show totals only“ klappt alles ein. Der Zustand bleibt im Browser. Der Export nach Excel enthält immer alle Zeilen. | Probelauf mit nachgebautem DOM; Aussehen: Sicht |
| BC-47 | Zu jedem Teil der Ergebnisseite und jeder Kennzahl zwei Info-Knöpfe: „i“ mit der Erklärung aus Vorlesung und Literatur (mit Quellen), Regler-Symbol mit den verwendeten Einstellwerten des aktiven Datensatzes bei Mouse-over (geänderte Werte markiert). Ein Link öffnet Settings gefiltert auf genau diese Werte. | Probelauf mit nachgebautem DOM (alle zwölf Einblendungen ohne „undefined“ oder „NaN“); Aussehen: Sicht |
| BC-48 | Jeder Einstellwert, jede Jahreszeile, jede Bandbreite sowie die Karten Sites und Uncertainty haben ein „i“: was der Wert ist, wie man ihn einstellt, was er verändert, aktueller Wert und Startwert, und in welchen Teilen der Ergebnisseite er wirkt. | Probelauf mit nachgebautem DOM (jeder Knopf vorhanden, jede Einblendung mit Text, ohne „undefined“ oder „NaN“) |
| BC-49 | Wasserfall je B2C-Ausleihe vom bezahlten Preis zum Deckungsbeitrag; die Schritte ergeben den Deckungsbeitrag. | `waterfall: the steps from price paid add up …` |
| BC-50 | Umsatzmix je Jahr nach Erlösquelle mit operativer Marge (Cash-in minus laufende Kosten, geteilt durch Cash-in). | Probelauf mit nachgebautem DOM; Aussehen: Sicht |
| BC-51 | Finanzierungsbedarf als Verteilung der Monte-Carlo-Läufe: P50, P90, Betrag mit Sicherheitszuschlag (Einstellung, Start 20 %), durchschnittliche und höchste Burn-Rate bis zum Tiefpunkt, Reichweite. | `burn: average burn times months to the trough …`; Anzeige: Probelauf |
| BC-52 | NBW-Profil: NBW des gewählten Szenarios über Zinssätzen bis 60 %, mit Markierung von Zinssatz und IKV; mit Endwert ab 3 %. | Probelauf mit nachgebautem DOM; Aussehen: Sicht |
| BC-53 | Heatmap: NBW für zwei wählbare Treiber auf einem Raster über ihre Bandbreite, Basis markiert; ganze Zahlen ohne Dopplungen. | `two-way grid: NPV never falls when steady conversion rises` |
| BC-54 | Break-even-Tabelle mit Auslastung und Amortisation je Automat; Szenarienvergleich mit operativer Marge 2031, Cashflow 2031 ÷ Finanzierungsbedarf, Deckungsbeitrag je Ausleihe, Burn-Rate. | `payback per automat is its investment over its monthly cash margin` |

## Entscheidungen und Sichtprüfung (08.12.2026)

Entscheidung 1, Wortlaut: „A bleibt Base“ mit dem Zusatz der Empfehlung „Benchmarks C–E zusätzlich als eigene Datensätze“.

Entscheidung 2, Wortlaut: „8 %, VC-Satz als Gegenprobe“. Der Startwert des Diskontsatzes bleibt 8 %; die Gegenprobe zeigt das NBW-Profil (BC-52). Daraus folgt keine neue Anforderung.

Entscheidung 3, Wortlaut: „10 €, Bandbreite 1,15–30 €“. Startwert Werbepreis je Slot-Tag 10 €, Bandbreite Worst 1,15 € bis Best 30 €; hergeleitet über Tausend-Kontakt-Preise an Bahnhöfen (siehe [recherche.md](recherche.md)). Die Plausibilitätsprüfung warnt erst über 27 € je Slot-Tag (Ulm Hbf, Goldbach 2022). Daraus folgt keine neue Anforderung. Rückfrage nach der Korrektur der Herleitung (etwa 12 € statt „10–12 €“), Wortlaut: „10 € bleibt“.

Entscheidung 5, Wortlaut: „500 € bleibt, Backup-Folie angleichen“. Startwert Event-Preis je Tag bleibt 500 €; Marktpreise siehe [recherche.md](recherche.md). Daraus folgt keine neue Anforderung.

Entscheidung 6, Wortlaut: „Eine Einstellung ρ, Start 0,5“; umgesetzt als BC-57.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-55 | Die Varianten C (Conversion 4,4 %), D (5 Ausleihen je Automat und Tag) und E (Conversion 0,45 %) liegen als importierbare Datensätze in `datasets/kapazitaet-varianten.json`. Die Datei enthält nur die Werte, in denen eine Variante von den Startwerten abweicht; alles andere kommt beim Import aus den aktuellen Startwerten. Base bleibt der Trichter des Decks mit Kapazitätsgrenze. Die Worst/Best-Bandbreite jedes geänderten Treibers ist im selben Verhältnis verschoben wie sein Basiswert, sodass der Basiswert in ihr liegt. | `shipped capacity variants differ from the defaults only in their own drivers and rank below the base case (decision 1)` |
| BC-56 | Berechnete Zahlen mit Einheit brechen nicht um (geschütztes Leerzeichen), bei genau 1 steht die Einzahl („1 day“), negative Werte tragen „−“; Zahl und Einheit verbinden nur die Helfer `pct`, `num`, `unit` und `valText`. Die letzte Achsenbeschriftung des Finanzierungs-Diagramms bleibt im Bild; Texte nennen keine Farbe, die sich im Dunkelmodus ändert; der Kopf der Settings-Seite endet nicht mit Doppelpunkt. Fester Fließtext (zum Beispiel in `help.js`) ist ausgenommen. | teilweise: `the page joins numbers and units only through its helpers …`; Achse, Farbe, Minus, Kopf: Sicht und DOM-Prüfung am 08.12.2026 |
| BC-57 | Monte-Carlo zieht die Treiber über einen gemeinsamen Faktor (Gauß-Copula): Einstellung „Correlation of drivers“ ρ von 0 (unabhängig) bis 1 (alle Treiber am selben Quantil), Startwert 0,5. Kleine Ziehungen liegen bei allen Treibern auf der Worst-Seite. Je größer ρ, desto breiter die Verteilung (P10 des NBW sinkt, P90 des Finanzierungsbedarfs steigt). | `Monte Carlo: a higher correlation of drivers widens the spread`, derselbe Test prüft, dass ρ außerhalb von 0–1 abgewiesen wird |

## Settings in Clustern, Monte Carlo je Treiber (Auftrag vom 08.12.2026, abends)

Auftrag, Wortlaut: „Entferne die KPI Zeile. Nach den Data Sets hätte ich gerne folgende Cluster und Reihenfolgen: 1. Costs, 2. B2C: Demand funnel, Prices and Sites, 3. B2B, 4. Best case/Worst case, 5. Montecarlo. Für Montecarlo für jeden Wert die Limits und die Verteilungsform: Normal, Dreieck, Gleichverteilung. Einstellmöglichkeit Deutsch/Englisch. Können wir unter Szenarios side by side auch die Montecarlo simulation als Spalte einfügen?“

Rückfragen vom 08.12.2026, Wortlaut der Antworten:

- Grenzen: „Eigene MC-Grenzen“. Monte Carlo hat je Treiber eigene Grenzen, getrennt von Worst/Best der Szenarien; Startwert sind die Worst/Best-Werte.
- Normalverteilung: „Grenze = 5 %/95 %-Quantil“. Je Seite eine eigene Streuung; 10 % der Ziehungen liegen außerhalb der Grenzen, nur die festen Regeln von `PL.bound` kappen.
- Bewertung: „6. Valuation am Ende“.
- Spalte im Szenarienvergleich: „Median, darunter P10–P90“.

Ohne Rückfrage festgelegt und Robert genannt: einstellbar sind die 14 Treiber mit Bandbreite; Startform ist das Dreieck wie bisher, damit bleiben alle bisherigen Ergebnisse gleich. Die Sprachwahl (BC-61) folgt in einem eigenen PR nach diesem.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-58 | Die Settings-Seite zeigt keine KPI-Zeile. Nach den Data sets folgen die Cluster in dieser Reihenfolge, jeder mit Überschrift: 1. Costs (One-off investment, Running cost), 2. B2C (Demand funnel, Prices and returns, Sites), 3. B2B (B2B revenue), 4. Best case / worst case (Worst/Best je Treiber für Szenarien und Tornado), 5. Monte Carlo (Grenzen und Verteilung je Treiber, Korrelation, Sicherheitszuschlag), 6. Valuation (Diskontsatz, Endwert, Knöpfe 8 %/25 %/50 %). | `settings: no KPI row, clusters in the agreed order` |
| BC-59 | Monte Carlo zieht jeden der 14 Treiber zwischen eigenen Grenzen (Seite Worst, Seite Best) mit wählbarer Form: Dreieck (Minimum, Gipfel beim Basiswert, Maximum), Gleichverteilung (zwischen den Grenzen) oder Normal (Median beim Basiswert, die Grenzen sind das 5- und 95-%-Quantil, je Seite eigene Streuung). Der gemeinsame Faktor nach BC-57 wirkt bei allen Formen. Startwerte: Grenzen = Worst/Best, Form Dreieck; damit gleicht das Ergebnis dem bisherigen. Ein Datensatz ohne eigene MC-Grenzen startet mit seinen eigenen Worst/Best-Werten. Grenzen, die den Basiswert nicht einschließen, werden bis zum Basiswert erweitert (wie bei der Heatmap). Unbekannte Formen und ungültige Grenzen in importierten Daten fallen auf die Startwerte zurück (Dreieck, Worst/Best des Datensatzes). | `Monte Carlo draws: quantiles of triangle, uniform and normal`, `Monte Carlo with default limits and shapes gives the earlier result`, `pasted Monte Carlo limits and shapes are sanitised`, `a normal Monte Carlo draw outside the allowed values is set to the nearest allowed value`, `Monte Carlo limits that do not include base are widened to base`; Datensätze C–E: `shipped capacity variants …` prüft auch die MC-Grenzen; Review 08.12.2026: falsche Grenzen, übergangene Form und fehlendes Kappen machen je einen Test rot |
| BC-60 | Die Tabelle „Scenarios side by side“ hat nach Worst, Base und Best eine Spalte „Monte Carlo“: je Zeile der Median der 1.000 Läufe, darunter klein P10–P90. Läufe ohne IKV zählen als niedrigster Wert, Läufe ohne Amortisation als höchster; ohne Einnahmen 2031 ist die Marge der niedrigste Wert, ohne Finanzierungsbedarf das Verhältnis Cashflow 2031 ÷ Finanzierungsbedarf der höchste. | `Monte Carlo reports median and P10–P90 for extra metrics` (Median und P10–P90 in der Engine, geprüft an NPV und IKV); jede Zeile der Tabelle, Fehlwert-Regeln und Anzeige: DOM der Seite aus Edge ohne Fenster am 08.12.2026 |

## Sprachwahl Deutsch/Englisch (Auftrag vom 08.12.2026, abends, gebaut am 09.12.2026)

Wortlaut: „Einstellmöglichkeit Deutsch/Englisch“; am 09.12.2026: „bau noch die Sprachumschaltung ein“.

Ohne Rückfrage festgelegt und Robert genannt: Umschalter EN | DE im Kopf neben Results/Settings; die Wahl bleibt im Browser gespeichert, Start ist Englisch wie bisher. Umschalten lädt die Seite neu. Übersetzt werden alle Texte beider Seiten, Info-Fenster, Hilfe, Diagramme, Tooltips und Meldungen; Zahlen im deutschen Format (1.234,5; 6,0 Mio. €; 162 T€; 5,5 %). Nicht übersetzt: Namen und Notizen der Datensätze, Standortnamen, Titel der Quellen (der Rest der Quellenangabe wird übersetzt). Begriffe wie in der Doku: Nettobarwert (NBW), interne Kapitalverzinsung (IKV), Amortisation, Finanzierungsbedarf, Diskontsatz, Endwert, Deckungsbeitrag, Ausleihe, Automat, Powerbank; Worst, Base und Best bleiben als Namen der Szenarien. Deutsche Beschriftungen sind länger: Die Ränder der Diagramme richten sich nach der gemessenen Breite der Beschriftungen, Beschriftungen an senkrechten Linien rücken bei Platzmangel eine Zeile tiefer, eine zu lange Zeile im Wasserfall wird mit „…“ gekürzt (Hover zeigt den vollen Text); die Nullbeschriftung im Histogramm entfällt, wenn sie sonst eine Randbeschriftung überdeckt. Das gilt auch im Englischen und behebt dort drei Überdeckungen.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-61 | Die Seite lässt sich zwischen Englisch und Deutsch umschalten. Im deutschen Modus ist kein sichtbarer Text, kein Info-Fenster, kein Tooltip und keine Beschriftung (aria-label, title, placeholder) mehr englisch, außer Namen und Quellen. Im englischen Modus bleiben alle Texte unverändert; die Diagramme richten Ränder und Beschriftungszeilen in beiden Sprachen nach der gemessenen Breite der Beschriftungen. Die deutschen Texte stehen an einer Stelle (`de.js`); der Code bleibt englisch. | `every text the page translates in code has a German version (BC-61)`, `German texts keep the placeholders and tags of the English ones (BC-61)`; Browser, auch in GitHub Actions: `test/i18n.html` (deutscher Modus: keine englischen Reste auf beiden Seiten, in allen Info-Fenstern und Tooltips; in beiden Sprachen, 1.400 und 390 px breit: keine Diagrammbeschriftung ragt aus ihrem Diagramm oder überdeckt eine andere, vorher rot mit 68 Funden; jedes Info-Fenster, am unteren Rand eines 700 px hohen Fensters geöffnet, bleibt im Fenster und verdeckt seinen Knopf nicht, wo es über dem Knopf Platz hat, rot ohne Übersetzen vor dem Messen). Englischer Modus: einmaliger Vergleich am 09.12.2026 bei 1.400 px Breite, der Text aller 153 Zustände (beide Seiten, drei Szenarien, jedes Info-Fenster, Tooltips, Beschriftungen) ist bis auf den Umschalter gleich dem Stand vor BC-61 |

## Business-Case-Folien im Repo (Auftrag vom 09.12.2026)

Wortlaut: „puche bitte auch die PPTX ins Repo“; nach dem Hinweis auf die persönlichen Daten im Team-Deck: „Lade nur deine Folien in das Repo. Entferne die nicht von dir erstellten um keine Persönlichen Daten in das Repo zu laden“.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-62 | `slides/PowerLoop-BusinessCase.pptx` enthält nur die 13 Folien, die Claude aus dem Simulator für das Deck gebaut hat (Business-Case-Teil und Backup-Folie „Assumptions and sources“), mit Sprechernotizen. Keine Folie des Teams, kein Autor in den Dateieigenschaften (auch nicht in den Tabellen hinter den Diagrammen), keine Kommentare und Kommentar-Autoren, kein Vorschaubild, keine Kennzeichnung oder Erweiterung aus einem Microsoft-Konto. | `the slide file holds only the 13 business-case slides, each with speaker notes (BC-62)`: prüft die Titel und den Text im Notizfeld jeder Notizseite; rot gegen das ganze Deck (60 Folien), gegen eine Fassung mit einer Team-Folie statt einer Business-Case-Folie, gegen eine mit fehlender und gegen eine mit geleerter Notizseite und gegen eine, deren Notizen der Dokumentinspektor in PowerPoint entfernt hat, auch wenn die Notizseiten eine Foliennummer tragen. `the slide file names no author and carries no comments, preview or account data (BC-62)`: rot gegen das ganze Deck (16 Teile mit Autor, Kommentaren, Vorschaubild und Kontodaten) und gegen eine Fassung mit eingetragenem Autor. |

## Tabelle ohne Striche, Burn-Rate (Auftrag vom 09.12.2026, abends)

Wortlaut: „Kannst du in der Simulation noch diese Bindestriche entfernen“ (Bildschirmfoto: „▸ − Non-re…“ und „▸ − Recurr…“ in der Business-Case-Tabelle) und „Kannst du noch die Burnrate einbauen?“. Auf Rückfrage gewählt: „Diagramm je Monat“ und „Zeile in der Tabelle“.

Ohne Rückfrage festgelegt und Robert genannt: Die Zeile zeigt die Netto-Burn-Rate (negativer Cashflow des Jahres ÷ 12), die übliche Definition und dieselbe wie bei „Average burn“ in der Karte zum Finanzierungsbedarf. Das Diagramm zeigt die Monats-Cashflows und steht direkt unter dem Diagramm des kumulierten Cashflows; zusammen entsprechen beide der Gesamtrisiko-Analyse der Vorlesung (Cashflow je Periode, darunter kumuliert). Die kumulierte Linie wird deshalb nicht ein zweites Mal gezeichnet.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-63 | Die Gruppenzeilen „Non-recurrent cost (invest)“ und „Recurrent cost“ der Business-Case-Tabelle stehen ohne vorangestelltes Minuszeichen, in beiden Sprachen. | `the business case table has no minus sign before its group rows (BC-63)` |
| BC-64 | Unter „Cumulated cash flow“ steht die Zeile „Burn rate per month (net)“: je Jahr der negative Cashflow des Jahres ÷ 12 in T€, „–“ in einem Jahr mit positivem Cashflow; keine Summe über fünf Jahre. „Copy table for Excel“ übernimmt die Zeile, mit 0 statt „–“ in einem Jahr ohne Burn, damit Excel rechnen kann. | `burn rate per month: negative yearly cash flow over 12, zero in years without burn (BC-64)`; Browser, auch in GitHub Actions: `test/i18n.html` vergleicht die Zeile in allen drei Szenarien mit dem Modell bei Startwerten und prüft, dass nur kumulierte, nachrichtliche und Burn-Zeilen keine Fünfjahressumme haben |
| BC-65 | Das Diagramm „Burn rate: cash flow month by month“ zeigt unter dem kumulierten Cashflow die 60 Monats-Cashflows des gewählten Szenarios als Balken: Monate mit Mittelabfluss rot, Monate mit Überschuss blau, auf derselben Monatsachse wie das Diagramm darüber (gleiche Ränder, Jahre, Linien für Go-live und KPI-Gate). Jeder Monat nennt beim Darüberfahren über die ganze Höhe Monat und Betrag; die Notiz nennt durchschnittlichen und höchsten Burn bis zum Tiefpunkt. | Browser, auch in GitHub Actions: `test/i18n.html` (60 Balken, rote Balken = Monate mit negativem Cashflow, Höhe im Verhältnis zum Betrag, Jahres-, Start- und KPI-Linien und Balkenmitten auf denselben x-Werten wie im Diagramm darüber, in allen drei Szenarien; Beschriftungen passen und sind übersetzt wie bei BC-61); Darstellung: Sicht |

## Growth-Plan und Netzwerkeffekt (Entscheidungen vom 10.12.2026)

Fragen: „Haben wir Skalierung über den Metcalfe's Law bezüglich Network Economy in der Simulation berücksichtigt?“ und „Macht es Sinn, zu Worst, Base, Best noch die Optionen Steady und Growth hinzuzufügen, um dann 2×3 Szenarien zu haben, oder sollte nur ein zusätzliches Growth-Szenario mit 4 Stationen pro Jahr unter Berücksichtigung des Netzwerkeffekts reichen?“ Empfehlung: Steady/Growth als eigene Planwahl, nicht als weitere Szenarien; Worst/Base/Best gibt es je Plan. Auf Rückfrage am 10.12.2026 gewählt: Start ab 2028 (nach dem KPI-Gate); neue Station mit 1 Automaten und 60.000 Passanten am Tag; Standorte in den bestehenden Städten; Netzwerkeffekt e = 0 / 0,05 / 0,1 für Worst / Base / Best. Auftrag: „mach bitte alles fertig und merge wieder in Main“.

Ohne Rückfrage festgelegt: Die neuen Stationen zahlen 400 € Miete je Automat und Monat (der häufigste Wert der bestehenden Standorte) und gehen gleichmäßig über das Jahr verteilt live, also alle drei Monate eine. Sie wechseln reihum zwischen den Städten, in denen zu diesem Zeitpunkt schon ein Standort läuft. Der Netzwerkeffekt gilt in beiden Plänen. Im Steady-Plan wirkt er nur in Frankfurt, wenn der Flughafen dazukommt (5 → 6 Automaten). Deshalb steigt der NBW des Base-Falls bei Startwerten leicht. Der Break-even je Standort und das Ziel des KPI-Gates (70 % des Plans) rechnen ohne Netzwerkeffekt und ohne die neuen Stationen; sie bewerten die geplanten Standorte. Die gemessenen Ausleihen im Monat 11 enthalten den Netzwerkeffekt, wenn vor dem Gate ein weiterer Standort in derselben Stadt startet. Neue Stationen starten frühestens im Monat 12, nach dem Gate, und gehen deshalb nie in das Gate ein.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-66 | Netzwerkeffekt: Die Conversion eines Standorts steigt mit der Zahl der Automaten, die in seiner Stadt laufen: × (1 + e · ln(Automaten der Stadt ÷ Automaten der Stadt beim ersten Start dort)), also n · log n statt Metcalfes n² (Odlyzko/Tilly 2005). e ist ein Treiber mit Startwert 0,05, Worst 0 und Best 0,1; er wirkt dadurch auch auf Szenarien, Tornado, Heatmap und Monte Carlo. Jeder Standort hat in den Settings eine Stadt. Ein leeres Feld bedeutet eine eigene Stadt nur für diesen Standort; Leerzeichen am Rand zählen nicht. Gespeicherte Datensätze ohne Stadt übernehmen die Stadt des gleichnamigen Standorts aus den Startwerten. | `network effect: conversion grows with n·log n of the automats live in the site's city (BC-66)`, `sites keep their city; sets saved without one take it from the default site of the same name (BC-66)` |
| BC-67 | Planwahl Steady/Growth: Ein Schalter „Plan“ neben Worst/Base/Best auf der Ergebnisseite und ein Häkchen in der Karte „Growth plan“ der Settings stellen dieselbe Einstellung um. Growth fügt ab Monat 13 (Januar 2028) jedes Jahr 4 Stationen hinzu (1 Automat, 60.000 Passanten am Tag, 400 € Miete), gleichmäßig über das Jahr verteilt und reihum in den Städten, die zu diesem Zeitpunkt schon laufen, in der Reihenfolge ihres Starts, bei gleichem Startmonat in der Reihenfolge der Tabelle (eine neu hinzugekommene Stadt reiht sich hinter die laufenden ein). Läuft zu diesem Zeitpunkt noch keine Stadt, entfällt die Station; ein Standort ohne Stadt bekommt keine neuen Stationen. Startmonat (frühestens 12), Zahl je Jahr (höchstens 12), Automaten, Passanten und Miete lassen sich ändern. Eine Verschiebung des Go-live verschiebt auch die neuen Stationen. Alle Ergebnisse folgen dem gewählten Plan. | `growth plan: four stations a year from January 2028 in the cities already live (BC-67)`, `growth plan follows the go-live delay and its settings are bounded (BC-67)`; Browser, auch in GitHub Actions: `test/i18n.html` schaltet den Plan auf der Ergebnisseite um und zurück |
| BC-68 | Die Tabelle „Steady against growth“ stellt für das gewählte Szenario beide Pläne nebeneinander: NBW, IKV, Finanzierungsbedarf, Finanzierungsbedarf P90 aus dem Monte Carlo, höchster Burn im Monat, Cash-Break-even, Automaten Ende 2031 und B2C-Ausleihen am Tag im Monat 60. Die Spalte des gewählten Plans zeigt dieselben Werte wie die Kennzahlen oben. | Browser, auch in GitHub Actions: `test/i18n.html` (NBW der Steady-Spalte gleich der Kennzahl bei Steady, NBW der Growth-Spalte gleich der Kennzahl nach dem Umschalten, in beiden Sprachen; Texte übersetzt wie bei BC-61) |

## Ergebnis-Export für die Folien (Auftrag und Entscheidungen vom 10.12.2026)

Auftrag: „Kannst du in den Business Case Simulator noch eine Exportfunktion einbauen, damit ich die Ergebnisse von dir in Powerpoint in die Folien einarbeiten lassen kann?“ Auf Rückfrage gewählt: Format Markdown, Umfang „alles für die Folien“, Sprache Englisch wie das Deck.

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-69 | Der Knopf „Export results“ auf der Ergebnisseite lädt eine Markdown-Datei mit den Ergebnissen des aktiven Datensatzes herunter. Sie ist immer englisch, auch die Zahlen (€6.66m, €162k), unabhängig von der Sprache der Seite. Inhalt: Datensatz, Datum, Grundeinstellungen, die von den Startwerten abweichenden Einstellungen und die Standorte; Einheit je Ausleihe und Break-even je Standort im Base-Fall; Steady gegen Growth im Base-Fall. Für jeden Plan: Kennzahlen für Worst, Base und Best mit Median und P10–P90 aus dem Monte Carlo; Monte Carlo (Anteil mit NBW > 0, NBW und Finanzierungsbedarf P10/P50/P90, Verteilung des NBW in Schritten von 1 Mio. €); die Business-Case-Tabelle je Szenario; die 60 Monate (Cashflow, kumulierter Cashflow je Szenario, Monte-Carlo-Fächer, Automaten, Ausleihen am Tag, Cash-in, Mieterlöse); NBW je Diskontsatz; Tornado mit Worst-, Basis- und Best-Wert je Treiber. Unter den Kennzahlen steht das Ziel des KPI-Gates wie auf der Seite (70 % des Plans im Base-Fall, für alle Szenarien gleich) und in welchen Szenarien es erreicht wird. Seite und Datei nehmen die Zeilen der Tabellen aus derselben Definition (`report.js`). | `test/report.test.js` (Zahlenformat, Tabellen wohlgeformt, Kopf mit Datensatz und geänderten Einstellungen; je Abschnitt Stichproben gleich dem Modell in beiden Plänen: Kennzahlen, Monte Carlo, Business-Case-Tabelle je Szenario, Monate, NBW je Diskontsatz, Tornado, Steady gegen Growth, Einheit je Ausleihe, Break-even; `test/page.test.js`: die Seite definiert keine eigenen Tabellenzeilen); Browser, auch in GitHub Actions: `test/i18n.html` lädt die Datei im deutschen Modus herunter und prüft, dass sie englisch ist und denselben NBW nennt wie das Modell |

## Rollout: Frankfurt, Flughafen und Events nach dem KPI-Gate, Mannheim in Monat 25 (Entscheidungen vom 10.12.2026)

Anlass: Frage nach dem negativen Monat Ende 2028 im Burn-Diagramm. Ursache: Der Cluster „Next city“ war ein Standort mit 6 Automaten, alle in Monat 24 gekauft. Auftrag, Wortlaut: „Bauen wir das Szenario wie folgt um. Haben wir ab Start einen Eventautomat geplant? Wir können keine Events mit den Stationären Automaten bediehnen. Der Event Automat braucht dann auch noch eine break even Berechnung. alternativ starten wir mit Events erst nach dem wir den KPI Punkt passiert haben. Zum KPI Gate starten wir mit 2 Sites (Flughafen Frankfurt) und 2 Event-Automaten (Messe Frankfurt) Q1 Y3 starten wir dann mit 6 Site bspw. Mannheim“. Auf Rückfrage gewählt: „Start nur Frankfurt“; Flughafen „Eine Station pro Terminal (1 und 3), annahme auf basis aktueller Passagierzahlen. Quellen Dokumentieren.“; „Ein Event nutzt beide“; „Alle 6 in Monat 25“.

Ohne Rückfrage festgelegt und Robert genannt: Flughafen und Events starten in Monat 12, einen Monat nach dem KPI-Gate in Monat 11, damit ihre Ausleihen die Messung des Gates nicht verändern. Die Event-Automaten werden einen Monat vorher gekauft, wie Standorte. Sie haben die laufenden Kosten eines Automaten ohne Miete und Außendienst (Plattform, SIM, Wartung); Transport und Personal stecken in den Kosten je Event-Tag. Die Stationen in Mannheim zahlen 400 € Miete wie neue Stationen im Growth-Plan; Mannheim Hbf und Q 6 Q 7 behalten ihre Miete. Da alle sechs Stationen in Mannheim zusammen starten, bleibt der Netzwerkeffekt (BC-66) unverändert. Im Steady-Plan wirkt er jetzt in Frankfurt, wenn die beiden Terminals dazukommen (5 → 7 Automaten). Der Startwert der Passanten je Wachstumsstation (60.000, BC-67) bleibt; Robert entscheidet, ob er dem neuen Median der geplanten Standorte (34.900) folgt. Quellen der Passantenzahlen in [recherche.md](recherche.md).

| ID | Anforderung | Test |
| --- | --- | --- |
| BC-70 | Startwerte der Standorte: Zum Go-live in Monat 8 laufen nur Frankfurter Standorte (Frankfurt Hbf mit 2 Automaten, Hauptwache, Konstablerwache, MyZeil, je 1). In Monat 12 starten Frankfurt Airport Terminal 1 (34.900 Passagiere am Tag) und Terminal 3 (9.500), je 1 Automat, 1.000 € Miete: ankommende Passagiere ohne Umsteiger 2027 nach Fraport. In Monat 25 starten 6 Stationen in Mannheim mit je 1 Automat: Mannheim Hbf, Q 6 Q 7, Paradeplatz, Abendakademie, Marktplatz, Alte Feuerwache (Fahrgäste je Werktag aus dem Nahverkehrsplan Mannheim 2018). Das Ziel des KPI-Gates rechnet damit nur mit den Frankfurter Startstandorten. | `default sites: Frankfurt at go-live, airport terminals 1 and 3 after the gate, six Mannheim stations in month 25 (BC-70)` |
| BC-71 | Events laufen nur auf eigenen Event-Automaten, nie auf stationären. Einstellwerte: Zahl der Event-Automaten (Startwert 2, Messe Frankfurt) und Monat, ab dem Events laufen (Startwert 12, frühestens 12, also nach dem KPI-Gate). Gekauft werden sie einen Monat vor diesem Monat, alle zusammen. Jedes Event nutzt alle Event-Automaten; Preis und Kosten je Event-Tag gelten je Automat. Jeder Event-Automat hat ab dem Start die laufenden Kosten Plattform, SIM und Wartung (Anteil vom Preis des Event-Automaten). Die Events eines Jahres verteilen sich auf seine Monate ab dem Start. Eine Verzögerung des Go-live verschiebt Start und Kauf wie bei den Standorten. | `events run on their own automats from month 12: bought in month 11, revenue and cost per automat, running cost (BC-71)` |
| BC-72 | Break-even des Event-Automaten: Unter „Break-even per site“ steht eine Zeile „Event automats“ mit den Event-Tagen im Jahr, die ein Event-Automat braucht, um seine laufenden Kosten und seine Abschreibung über die Nutzungsdauer zu decken (Deckungsbeitrag je Event-Tag = Preis − Kosten je Tag), den geplanten Event-Tagen je Automat im Jahr 3 und der Amortisation eines Event-Automaten in Monaten bei den Event-Tagen des Jahres 3. Ohne Event-Automaten fehlt die Zeile; starten Events erst nach Jahr 3, plant sie 0 Tage. Der Export (BC-69) enthält dieselbe Zeile. | `event automat break-even: days a year to cover running cost and depreciation, planned days in year 3, payback (BC-72)`; Browser |
