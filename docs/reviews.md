# Reviews

Am 07.12.2026 haben drei unabhängige Prüfer den Code geprüft, jeweils nur mit dem Code und der Anforderung, durch Ausführen und nicht nur durch Lesen. Review 2 prüfte die Korrekturen aus Review 1, Review 3 die aus Review 2. Die Korrekturen aus Review 3 hat kein weiterer Prüfer gesehen; die erste ist durch einen Test abgedeckt.

## Review 1

| Befund | Korrektur |
| --- | --- |
| IKV über 1.000 % wurde nicht gefunden. | Obergrenze der Suche verdoppelt sich bis 1e9. Test `IRR above 1,000 % is found …`. |
| Conversion stieg einen Monat zu spät. | Rampe korrigiert. Test `conversion: 12 months at year-1 rate …`. |
| 0 Automaten oder 0 Umläufe ergaben NaN. | Division abgesichert. Test `edge inputs stay finite …`. |
| Firmenkundenpreis brutto statt netto, ohne Anteil des Standortgebers. | Netto mit Rabatt und Anteil. Test `corporate rentals carry smartphone wear …`. |
| Beschriftung des IKV ignorierte den Endwert. | Text nennt, ob der Endwert enthalten ist. |
| „Load settings“ ließ Markup und NaN durch. | `PL.sanitize` für Schlüssel und Werte, Escaping der Namen bei der Anzeige. Test `pasted settings are sanitised …`. |
| TSV-Export mit „=“ am Zeilenanfang und Nachkommastellen. | Ganze Zahlen, „=“ entfernt. |
| Plausibilitätstexte nutzten Base-Werte statt des gewählten Szenarios. | Texte nutzen das gewählte Szenario. |
| Kleinigkeiten: Amortisation beim ersten statt letzten Übergang, doppelte Formel des Endwerts, MwSt.-Satz an mehreren Stellen statt als eine Konstante, Gate-Text ohne Standorte, Top-down-Zählung. | Alle behoben; Test `payback counts the last time …`. |

## Review 2

| Befund | Korrektur |
| --- | --- |
| 1e308 oder Anteile über 100 % ergaben NaN. | Eine Regel `PL.bound` für alle Werte. Test `one bound for typed and pasted values …`. |
| Oberfläche und `sanitize` prüften nach verschiedenen Regeln. | Beide nutzen `PL.bound`. |
| Kleinigkeiten: Hinweise zum IKV, Gate-Hinweis, Verschleiß bei Firmenkunden, Plural, Wahrheitswerte, Methodentext. | Behoben. |

## Review 3

| Befund | Korrektur |
| --- | --- |
| `null`, `''`, `true` und `[5]` wurden zu Zahlen. | `PL.bound` nimmt nur Zahlen und nicht leere Texte. Test `pasted values of the wrong type fall back …`. |
| Gerundeter Wert wurde bei Prozentfeldern zurückgeschrieben. | Zurückschreiben nur bei Feldern ohne „%“. |

## Review der Doku (Stand 07.12.2026, 23:11)

Ein Prüfer hat alle Zahlen in [STATUS.md](../STATUS.md) nachgerechnet: alle stimmen. Behoben: BC-07 nannte einen Test, der den Finanzierungsbedarf des Modells nicht prüft (neuer Test `funding need is the deepest point …`, vorher gegen einen eingebauten Fehler rot gesehen); Kapazität hieß „Fächer“, rechnet aber mit Powerbanks; Tests, die eine Anforderung nur teilweise abdecken, sind als „teilweise“ markiert.

## Review Sprachwahl BC-61 (09.12.2026)

Ein unabhängiger Prüfer hat Diff und Anforderung geprüft, Tests ausgeführt, Fehler in Kopien eingebaut (jede Prüfung wurde rot), die deutsche Seite angesehen und Eingaben mit HTML getestet (keine Einschleusung). Kein Muss-Befund.

| Befund | Korrektur |
| --- | --- |
| Soll: BC-61 sagte „englischer Modus unverändert“, aber Diagrammränder und Beschriftungszeilen ändern sich auch im Englischen. | Wortlaut präzisiert: Texte unverändert, Diagramme richten sich in beiden Sprachen nach der Beschriftung; STATUS nennt die 1.400 px des Vergleichs. |
| Soll: Info-Fenster wurden mit der englischen Höhe platziert, ein deutsches lag am unteren Rand außerhalb. | `showPop` übersetzt vor dem Messen (`I18N.localize`). |
| Soll: README-Befehl ohne eigenes Profil liefert bei geöffnetem Edge nichts. | `--user-data-dir` ergänzt. |
| Soll: „Durchschnittlicher Burn, base“ klein; zwei Einträge in `de.js` wurden nie verwendet. | Szenarioname im Deutschen groß, Einträge entfernt. |
| Kann: Breiten wurden vor dem Laden der Schrift gemessen. | Diagramme werden nach `document.fonts.ready` neu gezeichnet. |
| Kann: ungenutzter Code (`I18N.keys`, Liste `en-texts`) und 12 nie verwendete Einträge. | Entfernt. |
| Kann: deutsche Einheiten an zwei Stellen, „nach Start“ und „nach dem Start“. | Nur noch `de.js`; `unit()` übersetzt über `T()`. |
| Kann: Quellen als `lang="en"` markiert, obwohl teils übersetzt; die Prüfung übersprang sie. | Markierung entfernt; die Prüfung liest die Quellen und meldet eine, die ganz englisch ist. Dabei fielen vier unübersetzte Quellen auf, jetzt übersetzt. |
| Kann: CI zeigte bei Fehlern nur die Summenzeile. | Die Liste der Funde wird ausgegeben. |
| Kann: README schrieb die Zahlenformate `i18n.js` zu. | Korrigiert. |
| Kann: gekürzte Wasserfall-Beschriftung ohne vollen Text. | `<title>` an gekürzten Beschriftungen. |
| Kann: „nach MwSt.“ missverständlich. | „nach Abzug von MwSt.“ |

## Nachprüfung der Korrekturen zu BC-61 (09.12.2026)

| Befund | Korrektur |
| --- | --- |
| Muss: Der README-Befehl enthielt ein Steuerzeichen (Rückschritt statt `\b`), geschrieben von einem Skript; der Befehl lief nicht. | Behoben; neuer Test `the docs contain no control characters …` prüft README, STATUS und docs (gegen die fehlerhafte Datei rot gesehen). Der Befehl läuft in PowerShell wie geschrieben. |
| Soll: Die Ausnahme für Quellen galt für den ganzen Quellen-Absatz und verdeckte englische Reste in „Jetzt …; Startwert …“. | Ausnahme nur für die Liste der Quellentitel (`.src > span`); gegen eine Kopie ohne „days“ rot gesehen. |
| Soll: Nichts prüfte die Lage der Info-Fenster. | `test/i18n.html` öffnet jedes Info-Fenster am unteren Rand eines 700 px hohen Fensters; gegen eine Kopie ohne Übersetzen vor dem Messen rot gesehen. |
| Kann: Bei einem einzigen Fund gab CI den Rest der Testseite aus. | `sed` endet nach `</pre>`. |
| Einfacher: Szenarioname für die Burn-Kacheln doppelt berechnet. | Einmal als `scn`. |
| Zweite Nachprüfung, Soll: Die Prüfung der Info-Fenster fand den Fehler nur an einem von 72 betroffenen Fenstern. | Sie meldet auch ein Fenster, das seinen Knopf verdeckt; gegen die Kopie ohne Übersetzen vor dem Messen jetzt 72 Funde. |
| Zweite Nachprüfung, Kann: Steuerzeichen-Test nur für die Doku. | Gilt für alle Textdateien (md, js, html, json, yml). |

## Review Business-Case-Folien BC-62 (09.12.2026)

Unabhängiges Review mit Ausführen, danach vier Nachprüfungen der geänderten Stellen; die vierte fand 0 Muss, 0 Soll. Gesucht wurde mit 49 Merkmalen aus dem ganzen Deck (Namen, Kennungen, Kommentartexte, Matrikelnummern) in allen Teilen der Datei, auch in den Tabellen hinter den Diagrammen: 0 Treffer, gegen das ganze Deck 59.

| Befund | Korrektur |
| --- | --- |
| Soll: Der Test zählte nur die Folien; eine Team-Folie statt einer Business-Case-Folie bliebe grün. | Test vergleicht die Titel mit einer festen Liste; gegen eine Fassung mit geändertem Titel rot gesehen. |
| Kann: Autorfeld mit Attributen (`<dc:creator xml:lang="de">`) nicht erkannt. | Regex erlaubt Attribute; rot gesehen. |
| Kann: 95 Einträge in `[Content_Types].xml` für entfernte Teile. | Datei ohne sie neu erzeugt; Inhalt der Folien byte-gleich. |
| Kann: STATUS nannte nicht alles Entfernte und keinen Weg, eine neue Fassung zu bereinigen. | Ergänzt, Menüpfad nach der Hilfe von Microsoft. |
| Nachprüfung, Kann: Menüpfad in STATUS nicht im Wortlaut der Hilfe von Microsoft. | „Datei > Info > Auf Probleme prüfen > Dokument prüfen“. |
| Nachprüfung, Kann: „ohne Vorschaubild speichern“ nennt nicht, wo man das einstellt. | Gestrichen; PowerPoint schrieb beim Speichern keines, der Test erkennt eines. |
| Nachprüfung, Kann: Nichts prüfte die Sprechernotizen, die der Dokumentinspektor ebenfalls entfernen kann. | Test zählt die Notizseiten; STATUS: Notizen nicht entfernen. |
| Zweite Nachprüfung, Muss: Der Inspektor leert die Notizseiten, statt sie zu löschen; die Zählung blieb grün. | Es zählen nur Notizseiten mit Text; gegen eine geleerte und eine fehlende Notizseite rot gesehen. |
| Zweite Nachprüfung, Kann: In der Anforderung standen die roten Fälle beim falschen Test. | Je Test eigene Liste der roten Fälle. |
| Dritte Nachprüfung, Muss: Eine Foliennummer auf der Notizseite zählte als Text; nach dem Inspektor blieb der Test grün. | Es zählt nur Text im Notizfeld (`type="body"`); gegen die vom Inspektor bereinigte Fassung mit Foliennummern rot gesehen. |
| Dritte Nachprüfung, Soll: Zahl der Kann-Punkte in STATUS und hier verschieden. | Fehlende zwei Zeilen ergänzt. |
| Nicht übernommen: 53 ungenutzte Layouts der Vorlage; Suche nach Matrikelnummern im Folientext. | Layouts ohne persönliche Daten; die Titelliste schließt Team-Folien aus. |
| Vierte Nachprüfung, Kann, nicht übernommen: Eine Tabelle mit Text direkt vor einem leeren Notizfeld zählt als Notiz; ein Notizfeld nur mit Leerzeichen ebenso. | Beides auf Notizseiten sehr selten; die Datei hat keines davon. |

## Review Burn-Rate BC-63 bis BC-65 (09.12.2026)

| Befund | Korrektur |
| --- | --- |
| Muss: `'cmb'.includes(r.cls)` ist auch für die Klasse `''` wahr; „Discounted cash flow“ verlor seine Fünfjahressumme (NBW über fünf Jahre). | Ausdrückliche Liste; `test/i18n.html` prüft, dass nur kumulierte, nachrichtliche und Burn-Zeilen keine Summe haben (gegen den Fehler rot). |
| Soll: Die Monatsachse lag nicht unter der des kumulierten Cashflows (bis etwa vier Monate Versatz bei 1.400 px). | Gemeinsamer Helfer `monthGrid` und gleiche Monatsfelder (`monthX`) für beide Diagramme; der linke Rand passt für die Beschriftung beider. |
| Soll: BC-63 „in beiden Sprachen“ prüfte nur Englisch. | Der Test prüft auch die deutschen Texte (gegen „− Laufende Kosten“ rot). |
| Kann: Kurze Balken schwer zu treffen. | Jeder Monat reagiert über die ganze Höhe. |
| Kann: „Szenario Base“ neben „Base-Szenario“. | „{Scn}-Szenario“ wie in den übrigen Notizen. |
| Kann: Kopie für Excel schreibt 0 statt „–“. | In BC-64 festgehalten. |
| Kann: Die Prüfung rechnet mit Startwerten und speichert den Klappzustand. | Kopfkommentar und Anforderung sagen das. |
| Kann: Kommentar über `drawBurn` ohne Warum. | Ergänzt. |
| Nachprüfung, Soll: Die gemeinsame Monatsachse hatte keine automatische Prüfung. | `test/i18n.html` vergleicht die x-Werte der Jahres-, Start- und KPI-Linien beider Diagramme und jede Balkenmitte mit dem Punkt der Linie darüber (gegen die alte Achse rot). |
| Nachprüfung, Kann: Das Burn-Diagramm wurde bei Größenänderung zuerst mit alten Rändern gezeichnet; `monthGrid` hatte einen ungenutzten Parameter; Slotbreite doppelt gerechnet. | Nur noch über `drawFan` neu gezeichnet; Parameter entfernt; Slotbreite aus `monthX`. |
| Zweite Nachprüfung, Soll: Die Prüfung der Balkenmitten las die Punkte aus dem Pfad und wurde bei anderem Pfadformat stillschweigend grün. | Sie rechnet die Monatsmitten aus der Hover-Fläche des Diagramms darüber; ein fehlender Wert zählt als Abweichung. |
| Dritte Nachprüfung, Kann: Die Bemerkung über der Prüfung sprach noch von den Punkten der Linie. | Angepasst: Monatsmitten der Plotfläche. |

## Review Growth-Plan BC-66 bis BC-68 (10.12.2026)

Unabhängiger Agent, nur Diff und Anforderungen, mit Ausführen: Node-Tests, Browser-Tests, Sprachprüfung, eigene Prüfseite für Schalter und Häkchen, zwölf Mutationen in einer Kopie, alle Zahlen in STATUS.md nachgerechnet (ohne Abweichung).

| Befund | Korrektur |
| --- | --- |
| Muss: `de.js` ging mit CRLF ins Repo (1.760 geänderte Zeilen statt 54). Ursache: Ein Skript ließ beim Entfernen eines Eintrags ein einzelnes CR stehen; eine Datei mit einzelnem CR stellt Git nicht auf LF um. | Zurück auf LF. `test/page.test.js` meldet jede Textdatei mit einzelnem CR (gegen den Commit rot). |
| Soll: Zwei Standorte ohne Stadt teilten sich ein Netz; ein Standort „X“ ohne Stadt teilte es mit der Stadt „X“. | Jeder Standort ohne Stadt bildet sein eigenes Netz (Schlüssel je Standort); zwei Fälle im Test (gegen den alten Stand rot). |
| Soll: Die Prüfung von BC-68 sah nicht, wenn beide Spalten denselben Plan zeigen. | `test/i18n.html` vergleicht die Growth-Spalte vor dem Umschalten mit der Kennzahl danach (gegen die Mutation rot). |
| Soll: Kein Test, dass Schalter und Häkchen eine Einstellung sind. | `test/i18n.html` schaltet auf der Ergebnisseite um, prüft das Häkchen in den Settings und schaltet dort zurück (gegen die Mutation ohne Neuzeichnen der Settings rot). |
| Soll: Mit früherem Start gingen neue Stationen in das KPI-Gate ein; die Anforderung sagte „ohne“. | Neue Stationen frühestens im Monat 12, nach dem Gate (Test). Anforderung genauer: Das Ziel des Gates rechnet ohne Netzwerkeffekt, die gemessenen Ausleihen enthalten ihn, wenn vor dem Gate ein weiterer Standort in derselben Stadt startet. |
| Soll: Hilfetext nannte 69.000 als Median ohne Frankfurt Hbf; das gilt nur ohne Hbf und ohne den Städte-Cluster. | Text ergänzt. |
| Kann: „Reihum“ sprang, wenn eine Stadt dazukam (Mannheim zweimal hintereinander). | Die Stadt nach der zuletzt bedienten kommt dran; Test der ersten acht Stationen. Growth-Zahlen in STATUS.md neu gerechnet. |
| Kann: Stationen vor dem ersten Start fielen still weg. | Durch den frühesten Start 12 erledigt. |
| Kann: Leerzeichen am Rand der Stadt ergaben eine neue Stadt. | Die Stadt wird ohne Leerzeichen am Rand verglichen (Test). |
| Kann: „about 3.5 % conversion“ ließ sich als Prozentpunkte lesen. | „by about 3.5 % of itself, from 10 % to 10.35 %“. |
| Kann: Der Test prüfte weder den Startbezug noch die Verzögerung. | Fälle mit 2 Automaten am ersten Standort und mit Verzögerung (gegen den alten Stand rot). |
| Kann: Der zweite Monte Carlo wird bei jedem Zeichnen gerechnet. | Belassen: Die Seite rechnet ihren eigenen Monte Carlo bei jedem Szenario-Klick ebenfalls neu; ein Zwischenspeicher wäre zusätzliche Logik für etwa 0,2 s. |
| Kann: `on: true` an neuen Stationen, Kopie der Liste, `PL.burn` doppelt. | `on: true` und die doppelte Rechnung entfernt. |
| Nachprüfung, Soll: Reihum hing von der Reihenfolge der Tabelle ab (eine neue Stadt vor einer laufenden: Mannheim wieder zweimal). Zweiter Befund derselben Art, deshalb Ansatz geändert. | Die Städte kommen in der Reihenfolge ihres Starts dran; eine neue steht damit immer hinter den laufenden, der Zeiger auf die Stadt nach der zuletzt bedienten bleibt. Test mit umgekehrter Tabelle. |
| Nachprüfung, Kann: Stationen vor dem ersten Start einer Stadt fallen weiter weg. | So gewollt und jetzt in BC-67 genannt: Ohne laufende Stadt gibt es keinen Ort für die Station. Die Zeile „durch den frühesten Start 12 erledigt“ galt nur, solange ein Standort spätestens im Monat 12 startet. |
| Nachprüfung, Kann: Das Ziel des KPI-Gates konnte neue Stationen enthalten, wenn alle Standorte erst im Monat 13 starten. | Neue Stationen zählen nie zum Ziel (Test). |
| Nachprüfung, Kann: Ein Standort ohne Stadt bekam im Growth-Plan neue Stationen in sein Netz. | Neue Stationen gehen nur in Städte; BC-67 nennt das (Test). |
| Nachprüfung, Kann: Kommentar „per city“ an `networkFactors`. | „per network (city)“. |
| Zweite Nachprüfung, Kann: Der Hinweis unter der Standort-Tabelle sagte nicht, dass ein Standort ohne Stadt keine neuen Stationen bekommt. | Ergänzt, auch auf Deutsch. |
| Zweite Nachprüfung, Kann: Gleicher Startmonat nicht beschrieben; „kommt nach allen laufenden an die Reihe“ mehrdeutig. | BC-67: bei gleichem Startmonat Reihenfolge der Tabelle; „reiht sich hinter die laufenden ein“. Testkommentar angepasst. |
| Zweite Nachprüfung, Kann: Kein Test für „ohne laufende Stadt entfällt die Station“. | Fall mit allen Standorten ab Monat 20: Stationen ab Monat 22. |
| Zweite Nachprüfung, Kann: `indexOf` als Umweg. | Zeiger direkt über den Index. |
| Dritte Nachprüfung (50.000 Zufallstabellen gegen die vorige Fassung, 0 Abweichungen), Kann: „bei gleichem Startmonat in der Reihenfolge der Tabelle“ lässt offen, welche Zeile zählt; es ist die Zeile des Standorts, mit dem die Stadt startet, nicht die erste Zeile der Stadt. | Offen, siehe unten. |

## Review Ergebnis-Export BC-69 (10.12.2026)

Unabhängiger Agent, nur Diff und Anforderung, mit Ausführen: Node-Tests, Browser-Tests, Sprachprüfung, DOM der Seite gegen `main` (Tabellen in beiden Sprachen und zwei Zuständen Byte für Byte gleich), Datei mit Startwerten, einer Variante und sieben Randfällen erzeugt und mit markdown-it gerendert, Abgleich mit dem Text des Decks, 17 Mutationen in einer Kopie. Kein Muss.

| Befund | Korrektur |
| --- | --- |
| Soll: Acht Mutationen blieben grün (Spalten Steady/Growth vertauscht, P90 als P50, Tornado-Spalten vertauscht, NBW je Satz ohne Endwert, Break-even aus der Nachfrage, Wasserfall ohne erste Zeile, Best-Tabelle mit Base-Werten, IKV ohne Endwert fehlt); die Testspalte von BC-69 versprach mehr, als geprüft wurde. | Test „every section of the export follows the model, in both plans“: je Abschnitt eine Stichprobe gegen das Modell (gegen den alten Stand rot). Alle 17 Mutationen jetzt rot; P90 erst nach einem Vergleich direkt mit dem Monte Carlo statt über die gemeinsame Zeile. Testspalte nennt, was geprüft wird. |
| Soll: Das Ziel des KPI-Gates (70 % des Plans), das das Deck zitiert, fehlte. | Zeile „KPI gate target (70 % of plan)“ in den Kennzahlen; in der Nachprüfung ersetzt, siehe unten. |
| Kann: Cash-in je Monat fehlte für die Brücke zum Marktmodell (Monate 8–19). | Spalten „Cash-in“ und „Rental revenue“ in der Monatstabelle. |
| Kann: Tornado ohne Basiswert (Backup-Folie). | Spalte „Base value“. |
| Kann: Stadt aus Leerzeichen ergab eine leere Zelle. | „–“. |
| Kann: Dateityp ohne Zeichensatz. | `text/markdown;charset=utf-8`. |
| Kann: Die zwei Zeilen unter „Monte Carlo“ renderten als ein Absatz. | Als Liste. |
| Kann: Kein Test merkt, wenn die Seite wieder eigene Tabellenzeilen definiert. | `test/page.test.js` prüft es. |
| Kann: Geänderte Einstellungen mit internen Schlüsseln, IKV „n/a“ ohne Begründung, Namen nicht gegen Markdown-Formatierung geschützt, Sprachprüfung erkennt nicht, welcher Datensatz exportiert wird. | Belassen: Die Datei ist Quelle für Claude und das Deck; die Node-Tests decken `markdown(p)` mit geänderten Einstellungen ab. |
| Geht es einfacher? Worst- und Best-Tabellen beider Pläne nutzt das Deck heute nicht. | Belassen: Entscheidung „alles für die Folien“. |
| Nachprüfung, Muss: Die Zeile zum Ziel des KPI-Gates rechnete 70 % des Plans je Szenario und je Monte-Carlo-Lauf; die Seite und das Deck haben ein Ziel aus dem Plan des Base-Falls. Best verfehlte in der Datei das Gate, auf der Seite nicht. | Zeile entfernt; ein Satz unter den Kennzahlen nennt das eine Ziel und die Szenarien, die es erreichen oder verfehlen (Test für alle drei Szenarien). |
| Nachprüfung, Soll: Cash-in je Monat nur in Monat 8 geprüft; „ohne Corporate“ und „um einen Monat verschoben“ blieben grün. | Alle 60 Monate, Cash-in und Mieterlöse, in beiden Plänen. |
| Nachprüfung, Kann: Kopf und Worst-/Best-Wert des Tornados ungeprüft; „–“ für eine Stadt aus Leerzeichen ohne Test; Prüfung „keine eigenen Zeilen“ im Test zu BC-63. | Geprüft; eigener Test zu BC-69. Liste unter „Monte Carlo“ und Zeichensatz ohne Test belassen (nur Darstellung). |
| Zweite Nachprüfung, Soll: Der Satz ohne Plan (kein Startstandort, Conversion 0) hatte keinen Test. Kann: Basiswert im Tornado nur mit Startwerten geprüft; Satz „met in base, best, missed in worst“ schwer lesbar. | Test mit Conversion 0 und geändertem Treiber; „met in base and best; missed in worst“. |
| Dritte Nachprüfung: kein Muss, kein Soll. Kann: Satz für drei Szenarien („met in worst, base and best“) und die Grenze `>=` ohne Test. | Belassen: Der Satz ist von Hand für alle Fälle geprüft (alle erreichen, alle verfehlen, ein Szenario, kein Plan), ein Gleichstand mit dem Ziel kommt praktisch nicht vor. |

## Review Rollout BC-70 bis BC-72 (10.12.2026)

Unabhängiger Agent, nur Diff und Anforderung, mit Ausführen: Node-Tests, Browser-Tests, Sprachprüfung, 38 Mutationen (30 rot, 3 nur über die festen Monte-Carlo-Werte rot, 5 grün), Passagierzahlen und Quellen nachgerechnet, alle Ergebnisse in STATUS mit dem Modell verglichen. Kein Muss.

| Befund | Korrektur |
| --- | --- |
| Soll: „Terminal 2 seit Juni 2026 geschlossen“ ist nicht belegt; laut Radio Frankfurt (29.11.2026) ist es in Betrieb, seine Airlines ziehen im Frühsommer 2027 um. | In [recherche.md](recherche.md) als Annahme gekennzeichnet: Terminal 1 hat alles außer Terminal 3, 34.900 ist eine Obergrenze. |
| Soll: Deutscher Text zu „events“ sprach noch von einem Automaten. | Übersetzt wie der englische Text („die Event-Automaten“). |
| Soll: Ohne Event-Automaten zeigte der Export die Zeile mit 20 geplanten Tagen; mit Start nach Monat 36 plante der Break-even trotzdem Tage im Jahr 3. | Zeile nur mit Event-Automaten, wie auf der Seite; geplante Tage 0 ohne Automaten oder bei Start nach Monat 36. Tests dafür. |
| Soll: Überlebende Mutationen: geplante Tage ohne B2B-Faktor, Zahl der Automaten fest 2, Amortisation fehlt auf der Seite, `eventsLive` nicht ganzzahlig, Zeile bei 0 Automaten. | Tests mit B2B-Faktor 0,5 und 3 Automaten, Rundung von `eventsLive`; die Browser-Prüfung vergleicht auch die Amortisation; Export ohne Zeile bei 0 Automaten. |
| Kann: Laufende Kosten des Event-Automaten an zwei Stellen. | Eine Funktion `eventRunMonth` im Modell. Die Zeile steht weiter auf der Seite (HTML) und im Export (Markdown), wie die Zeilen der Standorte. |
| Kann: Bedingung `p.eventAutomats > 0` in der Simulation überflüssig. | Entfernt. |
| Kann: Verzögerung des Go-live verschiebt die Events, ohne dass Anforderung und Hilfe es sagen. | In BC-71 und in der Hilfe ergänzt. |
| Kann: Testname „IRR above 1,000 %“ passt für das Modell nicht mehr. | Umbenannt. |
| Kann: Spaltenköpfe „a day“ über den Event-Tagen im Jahr; drei Mutationen nur über die festen Monte-Carlo-Werte rot. | Belassen: Die erste Zelle nennt die Einheit; die festen Werte fangen sie. |
| Nachprüfung (7 Mutationen, alle rot), Soll: Die geplanten Event-Tage im Jahr 3 übersahen die Verzögerung des Go-live. | Bedingung mit Verzögerung wie bei der Top-down-Prüfung; Test mit Start in Monat 34 und 4 Monaten Verzögerung. |
| Nachprüfung, Kann: Kommentar „before its end“ ungenau; Quelle zu Terminal 2 ohne Link; Zeile der Seite bei 0 Automaten ohne Test; Bedingung „Event-Automaten > 0“ in den geplanten Tagen doppelt. | Kommentar und Quelle korrigiert (mit der Korrektur der Standorte am selben Abend). Belassen: Die Seite blendet die Zeile mit derselben Bedingung aus wie der Export, der getestet ist; die Bedingung hält die geplanten Tage ohne Automaten bei 0. |
| Nachprüfung der korrigierten Standorte (alle Zahlen gegen die Quellen nachgerechnet, Wasserturm über die Textpositionen im PDF bestätigt; kein Muss, kein Soll), Kann: zweiter Umsteigeranteil der Fraport-Seite unerwähnt; „über die Reihenfolge der Balken abgelesen“ unnötig; Quelle für 100–125 Veranstaltungen fehlte; der Deck-Test fing den neuen Wert von Mannheim Hbf (101.100) nicht; Bezug „er“ und Klammer in BC-70 unklar; Rückgang des NBW in STATUS nicht beziffert. | Alles übernommen: Halbsatz zu 48,4 %, Zuordnung in Abb. 16 als belegt, zwei Quellen zur SAP Arena; der Deck-Test prüft die Summe der Passagiere des Decks (839.616) statt Miete und Automaten, die bei aufgehobener Kapazität nicht wirken; Texte präzisiert, Gegenprobe beziffert. |
| Nachprüfung dazu (kein Muss, kein Soll), Kann: Verteilung der 420.000 in der Gegenprobe ungenannt; „bleibt unverändert“ beim Netzwerkeffekt in Mannheim ungenau; Satz ohne Verb in BC-70. | Übernommen: „proportional skaliert“, „wirkt im Steady-Plan nicht (Faktor 1)“, Satz ergänzt. Der Ergebnisabschnitt in STATUS kommt seitdem aus einem Skript, das alle Zahlen aus dem Modell rechnet. |
| Nachprüfung SAP Arena (kein Muss), Soll: Das Skript lag nur im temporären Ordner; nichts verhinderte, dass STATUS wieder veraltet. Kann: Startwert der Event-Pakete ohne direkten Test; IKV Best 26.122 % ohne Hinweis; feste Werte im Skript statt aus dem Modell; zwei Deutungssätze entfallen; Deck-Trichter und Datensatzname; Zwischenwerte im Testkommentar. | Skript als `tools/status-results.js` im Repo, Werte aus dem Modell, fehlende deutsche Texte brechen ab; `test/status.test.js` vergleicht den Abschnitt mit der Ausgabe. Test des Startwerts, Hinweis bei IKV über 1.000 %, Deutungssätze zurück, nächster Schritt zum Deck ergänzt, Testkommentar vollständig. Belassen: den Abschnitt auf `report.js` zu stützen, wäre mehr Umbau als Nutzen (andere Sprache und Auswahl). |
| Nachprüfung des Skripts (kein Muss), Soll: README nennt Skript und Test nicht. Kann: Test scheitert, wenn der Abschnitt am Dateiende steht; TypeError statt klarer Meldung, wenn ein Standort umbenannt ist; feste Texte im Skript ungeprüft; Abschnitt muss von Hand kopiert werden. | README ergänzt (auch `report.js` und `test/report.test.js`, die fehlten). Eine Funktion `locate` findet den Abschnitt bis zur nächsten Überschrift oder zum Dateiende, mit eigenem Test; klare Meldung bei fehlendem Standort; `--write` ersetzt den Abschnitt in STATUS.md mit Datum und Uhrzeit der Systemuhr. Geprüft an einer Kopie: Abschnitt am Dateiende, CRLF bleibt, Test grün und bei einer geänderten Zahl rot. Belassen: Die festen Texte (früherer Stand, Rollout) sind Beschreibung, kein Ergebnis; der Kopfkommentar des Skripts sagt, dass sie von Hand zu pflegen sind. |
| Nachprüfung dazu (kein Muss, kein Soll), Kann: Abschnitt endete nur vor `## `, eine folgende `# `-Überschrift wäre überschrieben worden; ein Tippfehler wie `--wrte` wurde zum Zeitstempel, der Test prüfte dessen Format nicht; die Überschrift wurde auch als `### …` oder mitten in einer Zeile gefunden. Geht es einfacher: Der Ausdruck für den Rest nach dem Abschnitt in `write()` war überflüssig. | Alles übernommen: Überschrift nur am Zeilenanfang, Ende vor der nächsten Überschrift der Ebene 1 oder 2, Format des Zeitstempels im Skript und im Test geprüft, `write()` setzt den Rest unverändert an. Test für `locate` um diese Fälle erweitert. |
| Nachprüfung dazu (kein Muss, kein Soll; neue Tests mit dem alten Skript rot), Kann: ein falscher Zeitstempel bricht mit Stacktrace statt einer Zeile ab; `+ 1` in `locate` ohne Wirkung. | Belassen: Exit-Code und Schutz der Datei stimmen, die Meldung steht in der ersten Zeile; das `+ 1` ändert kein Ergebnis. Beides ist keine weitere Nachprüfungsrunde wert. |

## Review Event-Orte und Quellenverzeichnis (10.12.2026, Commit 9102ea2)

Unabhängiger Agent, nur Diff und Anforderung, mit Ausführen: Node- und Browser-Tests, Mutationen an Modell, Seite und Skript, Zahlen in STATUS und Quellenverzeichnis nachgerechnet. Kein Muss. Die Korrekturen kamen mit dem Umbau auf die Expansionscluster am selben Abend.

| Befund | Korrektur |
| --- | --- |
| Soll: Die Bedienung der Event-Orte war ungetestet; ohne Speichern einer Eingabe oder ohne Entfernen blieben alle Tests grün. | BC-74: Die Tabellen „Sites“, „Event venues“ und „Growth clusters“ baut eine Funktion; `test/i18n.html` ändert, lehnt ungültige Werte ab, setzt „Nur Growth“, fügt hinzu, entfernt und setzt zurück, in beiden Sprachen. Mit kaputtem Entfernen rot (6 Befunde). |
| Soll: Die Jahresspalten 2027–2031 der Event-Pakete passten nicht mehr, weil die Pakete ab dem Start des Orts zählen. | Zeile „Event packages per venue, its years 1–5“; die Beschriftung für Screenreader nennt „its year 1“ bis „5“ statt der Kalenderjahre. |
| Soll: Kalenderjahre ab dem Startjahr ließen schon einen Monat Verzögerung des Go-live den Trichter der Messe um ein Jahr springen (Event-Anteil am NBW 371 → 290 T€). | Robert entschied „12 Monate ab Start“: Jahre des Orts sind 12-Monats-Abschnitte ab seinem Start. |
| Kann: Bedingung `v.start <= 36` im Break-even überflüssig. | Mit den 12-Monats-Abschnitten entfallen; die geplanten Tage sind die Summe der Monate 25 bis 36. |
| Kann: `must(be.events, …)` prüfe ein leeres Array nicht. | Trifft nicht zu: `must` lehnt leere Arrays ab (`tools/status-results.js`, Zeile 25). |
| Kann: Monte-Carlo-Wert und „60.000“ fest im Text des Skripts. | Der Abschnitt ist für beide Pläne neu; feste Werte stehen nur noch in der Zeile „Vor den Expansionsclustern“, die Gegenprobe daneben rechnet das Skript. |
| Kann: „belegten“ Standorte im Median 44.910 falsch, darin sind drei Werte aus dem Deck. | „geplanten“ in [quellen.md](quellen.md) und STATUS, Q30 als Quelle ergänzt. |
| Kann: Bitkom fehlte im Quellenverzeichnis. | Zeile „Smartphone-Nutzer 86 %, ohne eigene Powerbank 76 %: Bitkom, über Q30“. |
| Kann: Der Test zu BC-73 prüfte Nummer und Abrufdatum nicht. | Erweitert: jede Quelle mit fortlaufender Nummer und Datum (nur Q30 ohne); mit einer Quelle ohne Datum rot; prüft auch mit CRLF. |
| Kann: Ältere Datensätze im Browser behalten `events` mit der alten Bedeutung (Pakete insgesamt). | Belassen, siehe unten. |

## Review Expansionscluster (10.12.2026, Commit a4c4c2b)

Unabhängiger Agent, nur Diff und Anforderung, mit Ausführen: Node- und Browser-Tests, 33 Mutationen in einer Kopie (22 rot, 11 überlebt), alle Zahlen des Ergebnisabschnitts mit dem Modell nachgerechnet, die Zeile „Vor den Expansionsclustern“ mit der Fassung davor bestätigt. 1 Muss, 4 Soll, 9 Kann.

| Befund | Korrektur |
| --- | --- |
| Muss: Die Plausibilitätsprüfung „Rentals per automat“ teilte die bedienten Ausleihen des Plans durch alle eingeschalteten Standorte der Tabelle, ohne Plan und ohne Cluster: Steady zeigte 27 statt 59, Growth 81 statt 39 am Tag. Kein Test sah es. | Das Modell gibt die Automaten des Netzes mit (`network.automats`), die Seite teilt dadurch. Modelltest (5 und 23 Automaten) und Browser-Prüfung in beiden Plänen und Sprachen; mit dem alten Nenner rot mit genau 27/59 und 81/39. |
| Soll: Export schrieb „Sites of the table only“ und „new stations of the growth plan“. | Steady: die Standorte und Event-Orte ohne „Growth only“, der Go-live in Frankfurt; Growth: alle, dazu die Growth-Cluster. |
| Soll: Testlücken der Tabellen: Name und Stadt nicht gespeichert, Startmonat der Cluster gegen die falsche Grenze, Stationen gegen die falsche Grenze, Markierung in der Zusammenfassung der Settings — alles blieb grün. | `test/i18n.html` speichert Name und Stadt, prüft je Liste die Grenzen (Standort-Monat 0, Event-Ort- und Cluster-Monat 11, 51 Stationen) und die Markierung in der Zusammenfassung vor und nach dem Zurücksetzen. Mit drei eingebauten Fehlern rot. |
| Soll: Automaten und Miete der Cluster-Stationen ungetestet. | Modelltest mit 2 Automaten und 600 € Miete je Station. |
| Soll: Wortlaut in BC-67 widersprüchlich („Monat 13 in beiden Plänen“ und „Steady nur Go-live Frankfurt“). | Satz ergänzt: Die erste Frage betraf den Startmonat (12 oder 13), die zweite die Pläne; Frankfurt 2 startet in Monat 13 und gehört nur zum Growth-Plan. |
| Kann: Absatz „Ohne Rückfrage festgelegt“ und Hilfe zum Netzwerkeffekt nannten noch Terminals im Steady-Plan und neue Stationen. | Absatz als überholt markiert, Hilfe (englisch und deutsch) neu: mit den Startwerten nur im Growth-Plan in Frankfurt ab Monat 13. |
| Kann: Ein Cluster mit dem Namen einer Stadt kam in deren Netz; zwei Cluster gleichen Namens teilten eines. | Netz eines Clusters ist seine Position, nicht sein Name; `city` und `on` im Cluster-Objekt entfallen (nirgends gelesen). Test mit zwei Clustern „Frankfurt“; alter Code 7,702 statt 7,384 Mio. €. |
| Kann: Ein Growth-Standort vor dem Go-live verschob den Go-live; mit Monat 5 hatte das KPI-Gate kein Ziel („no plan“). | Den Go-live bestimmen die Standorte beider Pläne; BC-67 sagt, dass Growth-Standorte nach dem KPI-Gate starten sollen und sonst in der Messung, nicht im Ziel zählen. Test; alter Code Go-live 5 und Ziel 0. |
| Kann: Häkchen „Growth only“ der Standorte im Test auf den Startwert gesetzt, also ohne Wirkung; Export-Spalte „Growth only“ mit dem Wert von „On“ blieb grün. | Der Test kehrt das Häkchen um; der Export-Test prüft auch Frankfurt Hbf (On ja, Growth only nein). |
| Kann: Kommentar im Quellen-Test, Kopfkommentar und Cluster ohne Stationen im Skript, Cluster ohne Stationen im Hinweis der Tabelle „Steady against growth“. | Korrigiert. |
| Kann: Plan-Filter im Skript doppelt zu `planSites`; Hilfe zu Standorten nennt den Pfad `docs/quellen.md`; ein neuer Cluster ohne Personenzahl fällt keinem Test auf; Stationen mindestens 0 statt 1. | Belassen: Das Skript beschreibt die Startwerte nach Art (Standort, Event-Ort, Cluster mit Stationen), `planSites` fasst sie zusammen und verliert die Angaben je Station; der Pfad ist für Leser des Repos richtig; `sanitize` setzt fehlende Werte auf 0; 0 Stationen schaltet einen Cluster ab. |
| Nachprüfung der Korrekturen (6a0e0aa; jede neue Prüfung rot, wenn ihre Korrektur in einer Kopie zurückgenommen wird; Ergebnisse unverändert; kein Muss), Soll: Der eingefügte Satz zu Frankfurt 2 trennte im Absatz der Entscheidung die Klammer vom Befund „12 Monate ab Start“, den sie begründet. | Klammer zurück hinter „12 Monate ab Start“. |
| Nachprüfung, Kann: Export-Text des Steady-Plans nennt fest Frankfurt; Rückfall des Go-live ohne Standorte ohne Häkchen nicht in BC-67; Cluster-Filter im Skript doppelt; die Lesart der Antwort zu Frankfurt 2 steht wie eine Tatsache. | Alle übernommen: Text ohne Stadt; BC-67 nennt den Rückfall; Filter einmal; Lesart als solche gekennzeichnet, Bestätigung durch Robert offen (STATUS, Nächste Schritte). |
| Nachprüfung dazu (7e51766; kein Muss), Soll: Der Rückfall des Go-live stand in BC-67 ohne Test (`?? 1` blieb grün). Kann: Halbsatz ließ die Cluster aus; Ortsangabe „in BC-67“ statt im Absatz der Entscheidung; Bezüge der Lesart; STATUS nicht nachgeführt. | Test: ohne Standort beider Pläne Go-live 8, Ziel 0. Halbsatz „die übrigen Starts des Plans“, wie vom Reviewer vorgeschlagen; Ortsangabe korrigiert; „Damit entfallen“ vor die Lesart, „die erste Frage“; STATUS nachgeführt. Mehrere Runden fanden nur noch Wortlaut und eine Testlücke am selben Halbsatz; keine neue Logik. |
| Nachprüfung dazu (8b2ea9e; Test gegen den alten Rückfall rot; kein Muss, kein Soll), Kann: Der Halbsatz in BC-67 nennt die Event-Orte und den Fall ganz ohne Standort (Monat 1) nicht; Testname und Kommentar „growth-only sites never move the go-live“ gelten nur, solange es einen Standort beider Pläne gibt. | Belassen, siehe unten: konstruierte Randfälle ohne Wirkung auf die Startwerte. |

## Review CI auf Node 24 (11.12.2026, Commit 9d86235)

Unabhängiger Agent, nur Diff und Anforderung BC-75, mit Ausführen: Node-Tests, 25 Varianten von Workflow und Dependabot-Datei gegen den Test, Laufzeit von v4 bis v7 beider Actions in ihrer `action.yml`, Release-Notes von v5, v6 und v7 (keine Breaking Change trifft diesen Workflow), Schema der Dependabot-Datei nach der Doku von GitHub. Kein Muss.

| Befund | Korrektur |
| --- | --- |
| Soll: Der Testname versprach „keine Action auf Node 20“, geprüft wurden nur `actions/*`; zugleich machte jede weitere `actions/*`-Action den Test rot. | Test und Testname auf die zwei Actions beschränkt, aus denen die Warnung kam (der Text von BC-75 nannte schon nur sie); die Liste der Namen entfällt. |
| Soll: STATUS und Review-Log im selben PR nachführen. | Nachgetragen; die Entscheidungen vom 11.12. kommen danach in einen eigenen PR von `main`, weil beide dieselbe Stelle in STATUS ändern. |
| Kann: Die Prüfung der Dependabot-Datei reichte über Einträge und Kommentare und prüfte `directory` nicht; Anführungszeichen machten den Test rot; README klang nach einem PR je Woche; Test in `page.test.js` schwer zu finden. | Alle übernommen: Der Test prüft den Eintrag für `github-actions` allein mit `directory` und `interval`, nimmt beide Arten von Anführungszeichen, findet er eine Action nicht als `@vN`, ist er rot; README „prüft jede Woche und öffnet bei einer neuen Version einen eigenen PR“; eigene Datei `test/ci.test.js`. Neun Varianten nachgeprüft (alter Workflow, setup-node v4, Actions monatlich und npm wöchentlich, nur Kommentar, falsches Verzeichnis, SHA-Pin rot; Anführungszeichen und v8 grün). |
| Nachprüfung (3ed5577; 31 Varianten; kein Muss), Soll: Der Test prüfte je Action nur die erste Fundstelle; ein zweiter Job mit `checkout@v4` blieb grün. Kann: Messung in STATUS las sich wie ein Ergebnis; „Test und Anforderung“ beschränkt, obwohl BC-75 schon nur die zwei Actions nannte. | Alle Fundstellen jeder Action werden geprüft (zweiter Job mit v4 jetzt rot); Messung als ausstehend gekennzeichnet; Wortlaut korrigiert. |
| Nachprüfung dazu (43058af; Fix gegen den alten Test rot; kein Muss), Soll: Die neue Zeile stand hinter einer Leerzeile und erschien als Text unter der Tabelle. Derselbe Fehler war am 10.12. schon einmal von Hand abgefangen worden; Ursache: Das Skript setzte neue Zeilen vor die nächste Überschrift, also hinter die Leerzeile. Kann: Auskommentierte `uses:`-Zeilen zählen im Test mit (rot, also die sichere Richtung). | Leerzeile entfernt. Neuer Test in `test/page.test.js`: Jede Tabelle in README, STATUS und `docs/` beginnt mit Kopf und Trennzeile; gegen diese Datei vorher rot (`docs/reviews.md:231`). Kann belassen. |
| Nachprüfung dazu (d813fe6, 5d02a15; kein Muss, kein Soll), Kann: Der Tabellentest meldet eine Zeile mit `|` in einem Codeblock und eine Tabelle ohne `|` am Zeilenende fälschlich; er übersieht eingerückte Zeilen, ungleiche Spaltenzahl und Tabellen ohne `|` am Zeilenanfang. | Belassen: Keiner dieser Fälle kommt im Repo vor; der Test fängt das Muster ab, das zweimal auftrat, und schlägt sonst eher zu oft an als zu selten. |

## Review Entscheidungen vom 11.12. und Q6/Q7 im Go-live (11.12.2026, Commits c78be00 bis 898ce77)

Unabhängige Agenten, nur Diff und Wortlaut des Auftraggebers, mit Ausführen: Node-Tests, Browser-Tests (Edge headless), Testdatei gegen das alte `model.js`, Nachrechnen von Netzwerkeffekt, Median und Personalstufe.

| Befund | Korrektur |
| --- | --- |
| Review der Entscheidungen (c78be00, 00e63d5; kein Muss), Soll: Punkt 4 deutete den Wortlaut („er selbst“) statt ihn zu zitieren. Kann: Folien-Regel unter „Weitermachen“, Satz innerhalb des Durchgestrichenen bei 5c, Zitat mit Bezug zum Arbeitsrechner, Kennungen nicht gepushter Commits. | Punkt 4 „entfällt“ mit Wortlaut; die vier Kann übernommen (f9c1a0b). Belassen: der Satz zur Backup-Folie in Entscheidung 5, weil er die Entscheidung vom 08.12. festhält. |
| Review Q6/Q7 (898ce77, f9c1a0b), Muss: Die Hilfe zum Netzwerkeffekt (Englisch und Deutsch) sagte noch „die Mannheimer Standorte starten zusammen“. Soll: Median der Standorte ohne Frankfurt Hbf jetzt 40.400 statt 44.910; Zahl der roten Tests in STATUS. Kann: Personen und Miete aller Go-live-Standorte im Test statt über die Position, Faktor des Netzwerkeffekts als Zahl, Zahl der geprüften Texte schwankt (2.744/2.745), Monte-Carlo-Kommentar sammelt alte Werte, gespeicherter Standort „Q 6 Q 7 mall“ bekommt keine Stadt. | Hilfe, Median (Hilfe, `de.js`, Quellen), Test, Faktor und STATUS korrigiert (07f3dab). Belassen: Kommentar im Monte-Carlo-Test; alte Datensätze im Browser fallen unter „Nichts bauen“. |
| Nachprüfung (07f3dab; kein Muss), Soll: Ein Absatz vom 10.12. in den Anforderungen nannte noch Netzwerkeffekt nur in Frankfurt und Median 44.910. Kann: genaue Zahl roter Tests der endgültigen Testdatei (5), Plan beim Faktor nennen. | Absatz als überholt gekennzeichnet, Plan genannt, 5 rote Tests in STATUS (e6592d2). |
| Nachprüfung dazu (e6592d2; kein Muss, kein Soll), Kann: Im Klammersatz des alten Absatzes fehlt „im Growth-Plan“. | Belassen: Der Satz davor nennt den Growth-Plan, der Absatz darunter auch. |

## Offen aus den Reviews

- Go-live in Randfällen (Kann aus der Nachprüfung von 8b2ea9e): Ohne jeden Standort beginnt der Go-live in Monat 1, Event-Orte zählen dafür nicht; Testname und Kommentar „growth-only sites never move the go-live“ setzen einen Standort beider Pläne voraus. Bei Bedarf in BC-67, im Testnamen und im Kommentar in `model.js` nachtragen.
- ~~Wortlaut von BC-67 bei gleichem Startmonat.~~ Entfallen am 10.12.2026: Der Growth-Plan verteilt keine Stationen mehr reihum auf die Städte, er hat feste Expansionscluster.
- Ältere Datensätze im Browser (Kann aus dem Review der Event-Orte): Ein Datensatz von diesem Branch vor 22:46 hat Event-Pakete 2, 4, 8, 12, 16, die jetzt je Ort gelten. Betrifft nur Datensätze, die zwischen 22:08 und 22:46 gespeichert wurden; „Neu aus Startwerten“ behebt es.

Die fachlichen Fragen stehen in [STATUS.md](../STATUS.md) unter „Entscheidungen zum Modell“.
