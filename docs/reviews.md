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

## Offen aus den Reviews

Nichts. Die fachlichen Fragen stehen in [STATUS.md](../STATUS.md) unter „Entscheidungen zum Modell“.
