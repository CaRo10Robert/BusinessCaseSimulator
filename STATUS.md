# Stand

Stand: 07.12.2026, 23:12 (Systemuhr).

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

## Offene Entscheidungen

Diese Punkte entscheidet der Auftraggeber. Der Simulator kann jede Variante schon rechnen; offen ist, welche als Base gilt.

1. **Kapazität gegen Trichter.** Der Trichter des Decks ergibt am Frankfurter Hbf rund 164 Ausleihen je Automat und Tag (329 je Tag auf 2 Automaten). Benchmarks liegen bei 1–5 (siehe [docs/recherche.md](docs/recherche.md)). Startwert ist jetzt 2 Umläufe je Powerbank und Tag, also 72 Ausleihen je Automat mit 36 Powerbanks. Frage: Trichter senken (zum Beispiel Conversion) oder Kapazitätsgrenze als Hauptannahme zeigen?
2. **Diskontsatz.** 8 % entspricht WACC nach Damodaran, VCs rechnen für Start-ups mit 50–70 % (siehe Recherche). Ein VC-Satz zusammen mit Szenarien zählt das Risiko doppelt. NBW bei 25 % und 50 % siehe oben.
3. **Werbepreis.** Das Deck setzt 30 € je Slot und Tag an. Der einzige gefundene Benchmark liegt bei 30 £ je Station und Monat (rund 1,15 € je Station und Tag). Dieser Treiber hat im Worst-Fall den größten Ausschlag (siehe Tornado oben).
4. **Mehrwertsteuer.** Der Preis von 5 € gilt als Bruttopreis. Der Simulator rechnet netto (4,20 €). Die 501 T€ im Deck sind brutto.
5. **Event-Paket.** Folie 5 des Decks nennt 500 € je Tag, die Backup-Folie 2.500 € je Tag für 32 Powerbanks. Startwert ist 500 €.
6. **Monte-Carlo 100 %.** Das Ergebnis heißt nur, dass innerhalb der angesetzten Bandbreiten kein Lauf negativ wird. Die Treiber sind unabhängig gezogen. Frage: Bandbreiten weiter fassen oder Korrelation (zum Beispiel Nachfrage und Conversion) ergänzen?

## Nächste Schritte

1. Entscheidungen 1–6 klären, dann Startwerte und Bandbreiten anpassen.
2. Folien für den Business-Case-Teil der Präsentation entwerfen (Tabelle, Fächer, Tornado, Finanzierungsbedarf).
3. Angebote einholen (Automaten, Powerbanks, Plattform, Miete), um Recherche-Werte zu ersetzen.
4. Entscheidung, ob GitHub Pages die Seite öffentlich ausliefern soll.

## Weitermachen

- Tests: `node --test` im Repo (21 Tests).
- Oberfläche: `index.html` im Browser öffnen.
- Neue Funktion: zuerst Anforderung in [docs/anforderungen.md](docs/anforderungen.md), dann Test, dann Code.
- Das Repo ist öffentlich: keine Vorlesungsfolien, keine Namen aus dem Team, keine Matrikelnummern.
