# Recherche

Abgerufen am 07.12.2026, Bildschirmwerbung und Event-Stationen am 08.12.2026. Die Links stehen auch im Abschnitt „Method and sources“ der Seite. Alle Werte gelten, bis Angebote vorliegen.

## Ähnliche Werkzeuge und was übernommen wurde

| Werkzeug | Art | Übernommen | Bewusst nicht übernommen |
| --- | --- | --- | --- |
| voozaa-Rechner | Rechner eines Franchise-Anbieters für Powerbank-Stationen | Ausleihen je Station; nicht zurückgegebene Powerbanks als einbehaltene Kaution minus Ersatz | 0 % Anteil des Standortgebers, keine Abzinsung |
| Guesstimate, Causal | Rechnen mit Bandbreiten | Bandbreite statt Einzelwert, Monte-Carlo im Browser, P10/P50/P90 | freie Formeln |
| @RISK, XLRisk | Monte-Carlo in Excel | Tornado und Histogramm; Verteilungsform je Treiber (Dreieck, Gleichverteilung, Normal, BC-59); Abhängigkeit der Treiber (bei uns vereinfacht über einen gemeinsamen Faktor, Entscheidung 6, BC-57) | Korrelationsmatrix je Treiberpaar |
| Foresight, LivePlan | Finanzplanung für Start-ups | Szenarien nebeneinander, Finanzierungsbedarf als Reichweite | Bilanz, Konten |
| Bajie, JUUGO | ROI-Leitfäden von Herstellern | Break-even je Station | Amortisation ohne Hardwarekosten, gemischte Preiseinheiten |

## Benchmarks für Kosten und Erlöse

| Größe | Wert | Startwert im Simulator | Bandbreite Worst–Best |
| --- | --- | --- | --- |
| Station mit 48 Fächern und Bildschirm | 735–1.520 $ ab Werk; 4.999 $ schlüsselfertig | 3.500 € je Automat + 800 € Montage | 5.500 – 2.000 € |
| Powerbank 5.000 mAh | 11 $ ab Werk, 20–40 $ Endkunde | 15 € | 25 – 10 € |
| Laptop-Powerbank | 12–21 $ ab Werk | 30 € | – |
| Plattform (Software) | 0–5 € je Station und Monat oder 0,25 € je Fach; Pilot 500–2.000 $ im Jahr | 25 € je Automat und Monat, 5.000 € Einrichtung | – |
| SIM (1NCE) | 12 € für 10 Jahre | 10 € je Automat und Monat (mit Puffer) | – |
| Zahlung (Stripe) | mit Karte vor Ort 1,4 % + 0,10 €; hinterlegte Karte 1,5 % + 0,25 € | 1,5 % + 0,25 € | – |
| Umsatzanteil Standortgeber | 15–30 %; Flughäfen und Malls 30–60 %; Energy Monster 48–58 % | 15 % | 30 – 10 % |
| Verlust je Ausleihe | 0,5–3,5 % | 1 % | 3 – 0,5 % |
| Ladezyklen je Powerbank | etwa 500 | 500 | – |
| Wartung | 5–10 % des Kaufpreises im Jahr | 7 % | – |
| Auslastung | ChargeSPOT im Mittel etwa 1,3 Ausleihen je Stand und Tag (INFORICH, Geschäftsjahr 2025); je nach Standort 1–5 | Kapazitätsgrenze 2 Umläufe je Powerbank und Tag | 1 – 3 |
| Bildschirmwerbung | Bahnhofs-Bildschirme 9–10 € je 1.000 Kontakte ([Ströer Media Guide City 2026, Düsseldorf](https://www.stroeer.de/media/02_downloads/planen_und_buchen/aussenwerbung/media_guides_city/media_guide_city_duesseldorf_2026.pdf)); Netze an Bahnhöfen 5–23 € je 1.000 Kontakte ([mediamixag 2026](https://mediamixag.de/blog/plakatwerbung-kosten)); ein Bildschirm am Ulmer Hbf 187 € je Woche und Werbekunde bei etwa 2.800 Kontakten am Tag (Goldbach 2022); kleine Standorte 30 £ je Station und Monat (voozaa) | 10 € je Slot und Tag (Entscheidung 3 vom 08.12.2026; Deck: 30 €) | 1,15 – 30 € |
| Event-Station | 149–499 € je Tag netto mit Lieferung und Aufbau (Rechargy 2026: 399 €; Fully Reloaded: 149/299/499 €); SHARE mit Umsatzbeteiligung | 500 € je Tag (Folie 5; Entscheidung 5 vom 08.12.2026) | über B2B-Faktor 0,5–1,5 |
| Kapitalkosten | Damodaran: Dienstleistungen 7,23 %, Einzelhandel (Spezial) 8,01 % | 8 % | – (kein Treiber; Knöpfe für 25 % und 50 %) |
| Zielrendite VC | Start-up 50–70 % | – | – |

## Hinweise

- Nicht gefunden: Umsatzanteile, die deutsche Bahnhöfe oder Malls verlangen. Der Startwert 15 % ist darum der untere Rand der allgemeinen Bandbreite; die Miete je Standort steht zusätzlich im Modell.
- Ein Diskontsatz mit VC-Zuschlag und zusätzlich Worst-Szenarien zählt das Risiko doppelt. Die Seite weist darauf in der Plausibilitätsprüfung hin.
- Herstellerangaben zur Auslastung sind Werbung; der Wert von INFORICH stammt aus einem Geschäftsbericht und gilt als verlässlicher.
