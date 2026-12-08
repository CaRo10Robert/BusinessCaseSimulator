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
