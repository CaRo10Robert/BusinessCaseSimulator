# Stand

Stand: 08.12.2026, 17:58 (Systemuhr).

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

Diskontsatz 8 %, mit Endwert (Terminal Value). Gerechnet mit dem Code von `cfae5f9`; ändern sich Startwerte, ist die Tabelle neu zu rechnen.

| Kennzahl | Worst | Base | Best |
| --- | --- | --- | --- |
| NBW gesamt | −3,34 Mio. € | 9,97 Mio. € | 22,65 Mio. € |
| davon 5 Jahre | −1,11 Mio. € | 1,82 Mio. € | 4,82 Mio. € |
| IKV | – (kein Vorzeichenwechsel) | 232 % | – (Jahres-CF nie negativ) |
| Abgezinste Amortisation | nicht in 5 Jahren | 1,9 Jahre | sofort |
| Finanzierungsbedarf (max. negativer kum. CF) | 1,40 Mio. € (Monat 60, fällt weiter) | 157 T€ (Monat 8) | 140 T€ (Monat 7) |
| Cash-Break-even | nicht in 5 Jahren | Monat 21 | Monat 11 |
| KPI-Gate Monat 11 (Ausleihen/Tag) | 0 | 258 (Ziel ≈ 192) | 545 |

- Monte-Carlo (1.000 Läufe, Seed 42): P(NBW > 0) = 100 %. NBW P10 4,13 / P50 6,83 / P90 9,63 Mio. €.
- NBW Base bei 25 %: 2,25 Mio. €; bei 50 %: 0,72 Mio. €.
- Größte Hebel im Tornado (Abstand Worst bis Best): Anteil mit kritischem Akku (−3,50 / +2,43 Mio. €), B2B-Faktor (±2,82 Mio. €), Werbepreis je Slot-Tag (−4,83 / 0 Mio. €), Umläufe je Tag (−2,88 / +0,93 Mio. €).
- Deckungsbeitrag je B2C-Ausleihe: 3,17 €. Frankfurt Hbf: Nachfrage 329/Tag, bedient 144/Tag (Kapazitätsgrenze). Netz-Break-even: 280 Ausleihen/Tag, bedient im Base-Fall 685/Tag.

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

## Offene Entscheidungen

Diese Punkte entscheidet der Auftraggeber. Der Simulator kann jede Variante schon rechnen; offen ist, welche als Base gilt.

1. ~~**Kapazität gegen Trichter.**~~ Entschieden am 08.12.2026: Variante A bleibt Base. Vergleich (Base-Fall, 8 %): A Trichter mit Grenze 10,0 Mio. € NBW, 157 T€ Bedarf, Break-even Monat 21; B ohne Grenze 12,4 Mio. €; C Conversion 4,4 % 6,0 Mio. €, 212 T€, Monat 31; D 5 Ausleihen je Automat 2,1 Mio. €, 363 T€, Monat 50; E Conversion 0,45 % 1,6 Mio. €, 403 T€, Monat 57. Auch D und E bleiben positiv, weil B2B und Werbung tragen; das hängt an Entscheidung 3.
2. ~~**Diskontsatz.**~~ Entschieden am 08.12.2026: 8 % (WACC) im Base-Fall, ein VC-Satz nur als Gegenprobe über das NBW-Profil. Vergleich Base-Fall: 8 % → 10,0 Mio. € (82 % aus dem Endwert), 15 % → 4,6 Mio. €, 25 % → 2,3 Mio. €, 50 % → 0,7 Mio. €; Monte-Carlo P(NBW > 0) bei 50 % noch 99 %.
3. **Werbepreis.** Das Deck setzt 30 € je Slot und Tag an. Der einzige gefundene Benchmark liegt bei 30 £ je Station und Monat (rund 1,15 € je Station und Tag). Dieser Treiber hat im Worst-Fall den größten Ausschlag (siehe Tornado oben).
4. ~~**Mehrwertsteuer.**~~ Entschieden am 08.12.2026: Es bleibt bei der Nettorechnung. Der Preis von 5 € ist der Bruttopreis, der Simulator rechnet mit 4,20 € netto. Die 501 T€ im Deck sind brutto.
5. **Event-Paket.** Folie 5 des Decks nennt 500 € je Tag, die Backup-Folie 2.500 € je Tag für 32 Powerbanks. Startwert ist 500 €.
6. **Monte-Carlo 100 %.** Das Ergebnis heißt nur, dass innerhalb der angesetzten Bandbreiten kein Lauf negativ wird. Die Treiber sind unabhängig gezogen. Frage: Bandbreiten weiter fassen oder Korrelation (zum Beispiel Nachfrage und Conversion) ergänzen?

## Nächste Schritte

1. Entscheidungen 3, 5 und 6 klären, dann Startwerte und Bandbreiten anpassen, am besten je Variante als eigener Datensatz.
2. Folien für den Business-Case-Teil der Präsentation entwerfen (Tabelle, Fächer, Tornado, Finanzierungsbedarf).
3. Angebote einholen (Automaten, Powerbanks, Plattform, Miete), um Recherche-Werte zu ersetzen.
4. Entscheidung, ob GitHub Pages die Seite öffentlich ausliefern soll.

## Weitermachen

- Tests: `node --test` im Repo (29 Tests; `test/page.test.js` läuft nur in Node); ohne Node.js `test/browser.html` öffnen oder die Laufzeit von VS Code nutzen (README).
- Oberfläche: `index.html` im Browser öffnen; Settings unter `index.html#settings`.
- Neue Funktion: zuerst Anforderung in [docs/anforderungen.md](docs/anforderungen.md), dann Test, dann Code.
- Das Repo ist öffentlich: keine Vorlesungsfolien, keine Namen aus dem Team, keine Matrikelnummern.
