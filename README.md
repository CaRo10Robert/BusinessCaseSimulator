# Business Case Simulator

Interaktiver Simulator für den Business Case von **PowerLoop**, einem Netz von Powerbank-Verleihautomaten an Bahnhöfen und in Malls (Frankfurt, Mannheim). Er setzt die Methode der Vorlesung *Business Model Development – Draft the Business Case* um und rechnet alle Kennzahlen sofort neu, wenn eine Annahme geändert wird.

Die Oberfläche ist auf Englisch, passend zur Präsentation, und lässt sich oben rechts mit **EN | DE** auf Deutsch umschalten. Die Wahl bleibt im Browser gespeichert und steht in der Adresse (`index.html?lang=de`), sodass ein Link in derselben Sprache öffnet.

## Starten

`index.html` im Browser öffnen. Es braucht keinen Server und keinen Build. Die Datei hat zwei Seiten:

- **Results** (`index.html#results`): Kennzahlen, Fächer des kumulierten Cashflows, Business-Case-Tabelle, Tornado, Monte-Carlo, Break-even je Standort, Szenarienvergleich, Plausibilitätsprüfungen. „Export results“ lädt alle Ergebnisse des Datensatzes als Markdown-Datei auf Englisch herunter, für die Folien: Kennzahlen je Szenario und Plan, Monte Carlo, Business-Case-Tabellen, die 60 Monate, NBW je Diskontsatz, Tornado, Einheit je Ausleihe und Break-even je Standort (`report.js`).
- **Settings** (`index.html#settings`): alle Einstellwerte mit dem Startwert daneben, nach den Datensätzen in sechs Clustern: Costs, B2C, B2B, Best case / worst case, Monte Carlo, Valuation. Geänderte Werte sind markiert und lassen sich einzeln zurücksetzen. Mit einem Filter findet man jeden Wert, auf Wunsch nur die geänderten. Darüber werden **Datensätze** verwaltet: anlegen, duplizieren, umbenennen, mit Notiz versehen, löschen, als JSON-Datei exportieren und importieren, als Text kopieren und einfügen.

Datensätze bleiben im Browser gespeichert. Für einen anderen Rechner oder das Team: „Export this set“ oder „Export all sets“, dort „Import file“. Einstellungen, die mit der früheren Version kopiert wurden, lassen sich weiter einfügen; ein früher im Browser gespeicherter Stand erscheint beim ersten Öffnen als eigener Datensatz.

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

- Szenarien Worst, Base und Best, im Vergleich daneben die Monte-Carlo-Simulation (Median, P10–P90).
- Ein Tornado-Diagramm, das zeigt, welche Annahme den NBW am stärksten bewegt.
- Eine Monte-Carlo-Simulation mit 1.000 Läufen: Fächer des kumulierten Cashflows und Histogramm des NBW.
- Break-even je Standort mit Auslastung und Amortisation je Automat.
- Wasserfall je Ausleihe: vom bezahlten Preis über MwSt., Anteil des Standortgebers, Zahlung, Verschleiß und Verlust zum Deckungsbeitrag.
- Umsatzmix je Jahr (B2C, Events, Werbung, Firmenkunden) mit operativer Marge.
- Finanzierungsbedarf als Verteilung aus der Monte-Carlo-Simulation: P50, P90, zu beschaffender Betrag mit Sicherheitszuschlag, Burn-Rate, Reichweite.
- Burn-Rate je Monat: Cashflow jedes Monats als Balken (Burn rot, Überschuss blau) unter dem kumulierten Cashflow; in der Business-Case-Tabelle die Netto-Burn-Rate je Jahr (negativer Cashflow des Jahres ÷ 12).
- Plan Steady oder Growth: Steady ist der Go-live in Monat 8 (Frankfurt und Q6/Q7 in Mannheim). Growth nimmt dazu Frankfurt 2 mit Flughafen und Messe (Monat 13), Mannheim mit SAP Arena (Monat 25) und die Expansionscluster 3 und 4 mit je 6 Stationen (Monate 37 und 49); Standorte und Event-Orte mit „Nur Growth“ und die Cluster stehen als Tabellen in den Settings. Die Tabelle „Steady against growth“ stellt beide Pläne nebeneinander. Ein Netzwerkeffekt hebt die Conversion mit der Zahl der Automaten in einer Stadt (n · log n statt Metcalfes n²).
- NBW über dem Diskontsatz (NBW-Profil) mit Markierung von Zinssatz und IKV.
- Heatmap: NBW für zwei frei wählbare Treiber zugleich.
- Plausibilitätsprüfungen gegen veröffentlichte Werte von Betreibern.

Szenarien, Tornado und Heatmap nutzen die Worst- und Best-Werte je Treiber. Die Monte-Carlo-Simulation hat je Treiber eigene Grenzen und eine Verteilungsform (Dreieck, Gleichverteilung, Normal); Startwerte sind die Worst/Best-Werte und das Dreieck.

Jeder Abschnitt und jede Kennzahl hat zwei Info-Knöpfe: „i“ erklärt die Methode nach Vorlesung und Literatur, das Regler-Symbol zeigt die verwendeten Einstellwerte. Auf der Seite Settings erklärt ein „i“ an jedem Wert, was er bedeutet, wie man ihn einstellt und was er verändert (Texte in `help.js`).

## Startwerte

Die Startwerte stammen aus dem PowerLoop-Deck (Passagierzahlen, Trichter, Preise, B2B-Angebote, Roadmap) und aus einer Web-Recherche vom 7.12.2026 (Automaten- und Powerbank-Preise, Plattform, Zahlungsgebühren, Umsatzanteil der Standortgeber, Verlustquoten, Kapitalkosten). Die Quellen stehen im Abschnitt „Method and sources“ der Seite. Alle Werte sind Annahmen, bis Angebote vorliegen.

## Dateien

- `index.html`: Oberfläche mit den Seiten Results und Settings, Diagramme und Tabellen
- `model.js`: Rechenmodell, Prüfung von Eingaben und Datensätzen; läuft im Browser und in Node
- `report.js`: Export der Ergebnisse als Markdown (BC-69); dieselben Tabellenzeilen wie auf der Seite
- `help.js`: Erklärungen zu jedem Einstellwert
- `i18n.js`: Sprachwahl; tauscht jeden angezeigten englischen Text gegen seine deutsche Fassung (die Zahlenformate stehen in `index.html`)
- `de.js`: alle deutschen Texte an einer Stelle (Schlüssel = englischer Text, wie die Seite ihn zeigt)
- `test/model.test.js`: Tests gegen das Rechenbeispiel der Vorlesung und die Zahlen des Decks
- `test/report.test.js`: prüft den Export gegen das Modell
- `test/status.test.js`: prüft, dass der Abschnitt „Ergebnisse mit den Startwerten“ in STATUS.md zum Modell passt
- `tools/status-results.js`: erzeugt diesen Abschnitt aus dem Modell; `node tools/status-results.js --write` ersetzt ihn in STATUS.md mit Datum und Uhrzeit der Systemuhr
- `test/page.test.js`: prüft den Quelltext der Seite, die mitgelieferten Datensätze, die deutschen Texte und dass keine Textdatei Steuerzeichen enthält (nur in Node)
- `test/ci.test.js`: prüft die Versionen der Actions im Workflow und die Dependabot-Einstellung (BC-75, nur in Node)
- `Dockerfile`, `nginx.conf`, `tools/check-image.sh`, `test/image.test.js`: das Container-Image und seine Prüfung (BC-76)
- `test/browser.html`: führt die Tests aus `model.test.js` im Browser aus, ohne Node.js
- `test/i18n.html`: Sprachprüfung; öffnet die Seite auf Englisch und Deutsch, liest jeden Text beider Seiten, aller Info-Fenster und Tooltips und listet, was im deutschen Modus noch englisch ist; prüft außerdem in beiden Sprachen, ob jede Diagrammbeschriftung in ihr Diagramm passt und jedes Info-Fenster im Fenster bleibt und seinen Knopf nicht verdeckt
- `slides/PowerLoop-BusinessCase.pptx`: die 13 Business-Case-Folien für die Präsentation (Englisch, mit Sprechernotizen), Zahlen aus dem Simulator; ohne Folien des Teams und ohne persönliche Daten (BC-62, geprüft von `test/slides.test.js`)
- `datasets/kapazitaet-varianten.json`: Vergleichsvarianten zur Kapazität (Entscheidung 1), in Settings über „Import file“ laden; die Datei enthält nur die abweichenden Werte, alles andere kommt aus den aktuellen Startwerten
- [STATUS.md](STATUS.md): Stand, Ergebnisse, Entscheidungen zum Modell, nächste Schritte
- [docs/anforderungen.md](docs/anforderungen.md): Anforderungen mit ID und zugehörigem Test
- [docs/recherche.md](docs/recherche.md): ähnliche Werkzeuge und Benchmarks mit Bandbreiten
- [docs/quellen.md](docs/quellen.md): Quellenverzeichnis, jede Quelle nummeriert mit Link und Abrufdatum, den Startwerten zugeordnet (BC-73)
- [docs/reviews.md](docs/reviews.md): Befunde der Reviews und ihre Korrektur

## Release

Ein Tag `vX.Y.Z` auf `main` ist ein Release: GitHub Actions führt alle Tests aus, baut das Image, prüft es im laufenden Container und schiebt es als `ghcr.io/caro10robert/businesscasesimulator:X.Y.Z` (BC-76). Ohne Tag wird das Image nur gebaut und geprüft. Lokal: `docker build -t bcs .` und `bash tools/check-image.sh bcs`. Nach dem ersten Release einmal auf GitHub unter Packages → businesscasesimulator → Package settings die Sichtbarkeit auf „Public“ stellen; ein neues Paket ist privat und lässt sich sonst nicht ohne Anmeldung laden.

```bash
git tag v1.0.1 origin/main && git push origin v1.0.1
```

## Tests

```bash
node --test
```

Ohne installiertes Node.js:

- `test/browser.html` im Browser öffnen; die Seite führt dieselben Tests aus und zeigt PASS oder FAIL.
- Oder die Node-Laufzeit von VS Code nutzen (PowerShell, im Repo):

  ```powershell
  $env:ELECTRON_RUN_AS_NODE = '1'; & "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" --test
  ```

Die Tests laufen bei jedem Push und Pull Request auch in GitHub Actions, dort zusätzlich `test/browser.html` und `test/i18n.html` in Chrome, und das Container-Image wird gebaut und im laufenden Container geprüft (`tools/check-image.sh`, BC-76). Dependabot prüft die Actions und das Basis-Image jede Woche und öffnet bei einer neuen Version einen eigenen PR (`.github/dependabot.yml`, BC-75, BC-76).

Die Sprachprüfung lokal (Edge oder Chrome; `--allow-file-access-from-files` erlaubt den Zugriff der Testseite auf `index.html`, das eigene Profil sorgt dafür, dass es auch bei geöffnetem Edge ein Ergebnis gibt):

```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless=new --user-data-dir="$env:TEMP\bcs-i18n" --allow-file-access-from-files --virtual-time-budget=60000 --dump-dom "file:///$PWD/test/i18n.html" | Select-String 'id="sum"'
```

Ein neuer Text auf der Seite braucht einen Eintrag in `de.js`: einen festen Text mit seinem englischen Wortlaut als Schlüssel; einen Text mit Zahlen im Code als `T('… {n} …', { n })` und mit derselben Vorlage als Schlüssel. Die Sprachprüfung nennt jeden fehlenden Text.
