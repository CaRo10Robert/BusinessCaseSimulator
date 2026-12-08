# Business Case Simulator

Interaktiver Simulator für den Business Case von **PowerLoop**, einem Netz von Powerbank-Verleihautomaten an Bahnhöfen und in Malls (Frankfurt, Mannheim). Er setzt die Methode der Vorlesung *Business Model Development – Draft the Business Case* um und rechnet alle Kennzahlen sofort neu, wenn eine Annahme geändert wird.

Oberfläche und Beschriftungen sind auf Englisch, passend zur Präsentation.

## Starten

`index.html` im Browser öffnen. Es braucht keinen Server und keinen Build. Eingaben bleiben im Browser gespeichert. Mit „Copy settings“ und „Load settings“ lässt sich ein Stand im Team weitergeben.

## Was der Simulator rechnet

| Vorlesung | Umsetzung |
| --- | --- |
| Umsatz bottom-up (Kunden × Menge × Preis) | Passagiere je Standort × Anteil am Automaten vorbei × Smartphone × ohne eigene Powerbank × Akku kritisch × Conversion, begrenzt durch die Kapazität der Automaten |
| Umsatz top-down | Abgleich: Jahr-3-Umsatz als Anteil am adressierbaren Markt (SAM) der Standorte |
| Business-Case-Tabelle | Cash-in nach Erlösquelle, Invest (einmalig) und laufende Kosten nach Kategorie, Cashflow und kumulierter Cashflow für 2027–2031; per Knopf als Tabelle nach Excel kopierbar |
| Risikoadjustierter DCF | NBW = Σ CF<sub>t</sub>/(1+i)<sup>t</sup> + CF<sub>5</sub>/(i·(1+i)<sup>5</sup>); Investitionen stehen in den Jahres-Cashflows, daher I<sub>0</sub> = 0 |
| IKV, Amortisation | Zinssatz, bei dem dieser NBW null wird; Jahr, in dem der kumulierte abgezinste Cashflow null erreicht |
| Gesamtrisiko | maximaler negativer kumulierter Cashflow (Monatsbasis) = Finanzierungsbedarf, eingeordnet nach Rundengrößen (Pre-Seed, Seed) |

Zusätzlich gibt es:

- Szenarien Worst, Base und Best.
- Ein Tornado-Diagramm, das zeigt, welche Annahme den NBW am stärksten bewegt.
- Eine Monte-Carlo-Simulation mit 1.000 Läufen: Fächer des kumulierten Cashflows und Histogramm des NBW.
- Break-even je Standort.
- Plausibilitätsprüfungen gegen veröffentlichte Werte von Betreibern.

Alle drei Unsicherheitsanalysen hängen an **einer** Tabelle mit Worst- und Best-Werten je Treiber.

## Startwerte

Die Startwerte stammen aus dem PowerLoop-Deck (Passagierzahlen, Trichter, Preise, B2B-Angebote, Roadmap) und aus einer Web-Recherche vom 7.12.2026 (Automaten- und Powerbank-Preise, Plattform, Zahlungsgebühren, Umsatzanteil der Standortgeber, Verlustquoten, Kapitalkosten). Die Quellen stehen im Abschnitt „Method and sources“ der Seite. Alle Werte sind Annahmen, bis Angebote vorliegen.

## Dateien

- `index.html`: Oberfläche, Diagramme und Tabellen
- `model.js`: Rechenmodell; läuft im Browser und in Node
- `test/model.test.js`: Tests gegen das Rechenbeispiel der Vorlesung und die Zahlen des Decks
- [STATUS.md](STATUS.md): Stand, Ergebnisse, offene Entscheidungen, nächste Schritte
- [docs/anforderungen.md](docs/anforderungen.md): Anforderungen mit ID und zugehörigem Test
- [docs/recherche.md](docs/recherche.md): ähnliche Werkzeuge und Benchmarks mit Bandbreiten
- [docs/reviews.md](docs/reviews.md): Befunde der Reviews und ihre Korrektur

## Tests

```bash
node --test
```

Die Tests laufen bei jedem Push und Pull Request auch in GitHub Actions.
