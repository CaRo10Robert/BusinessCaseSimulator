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

## Passagiere und Fahrgäste der Standorte (abgerufen am 10.12.2026, BC-70)

| Standort | Passagiere am Tag (Startwert) | Herleitung | Quelle |
| --- | --- | --- | --- |
| Frankfurt Airport Terminal 1 | 34.900 | (63,2 Mio. − 13,5 Mio.) Passagiere im Jahr × (1 − 48,7 % Umsteiger) ÷ 2 (nur Ankünfte) ÷ 365. Annahme: Der Flughafen bleibt 2027 bei etwa 63 Mio., und Terminal 1 hat alles außer Terminal 3. Terminal 2 ist noch in Betrieb; seine Airlines sollen im Frühsommer 2027 umziehen (Radio Frankfurt, 29.11.2026), sein Anteil ist nicht veröffentlicht. 34.900 ist deshalb eine Obergrenze. | [Fraport: Zahlen, Daten und Fakten](https://www.fraport.com/de/konzern/ueber-uns/zahlen--daten-und-fakten1.html) (63,2 Mio. 2025, 48,7 % Umsteiger); [dpa via ariva, 06.11.2026](https://www.ariva.de/news/neues-terminal-entspannt-betrieb-am-frankfurter-flughafen-12197846) (rund 63 Mio. 2026) |
| Frankfurt Airport Terminal 3 | 9.500 | 13,5 Mio. Passagiere 2027 (Erwartung Fraport-Vorstand Focke, nach dem Umzug von Condor) × (1 − 48,7 %) ÷ 2 ÷ 365. Umsteiger sind in Terminal 3 vermutlich seltener als im Lufthansa-Drehkreuz Terminal 1; dazu gibt es keine veröffentlichte Zahl, daher derselbe Anteil. | [Radio Frankfurt, November 2026](https://radiofrankfurt.de/grosser-umbau-am-terminal-3-warum-der-condor-umzug-den-frankfurter-flughafen-veraendert/) |
| Mannheim Paradeplatz | 44.910 | Ein- und Aussteiger je Werktag, Stadtbahn und Bus | [Nahverkehrsplan Mannheim 2018, Abb. 15](https://www.vrn.de/mam/verbund/vergabestelle/dokumente/nvp_mannheim_2018_web.pdf) (AFZS 07/2016–06/2017) |
| Mannheim Abendakademie | 24.450 | wie oben | wie oben |
| Mannheim Marktplatz | 21.930 | wie oben | wie oben |
| Mannheim Alte Feuerwache | 21.420 | wie oben | wie oben |

Die Summe beider Terminals (44.400) entspricht dem bisherigen Startwert „Frankfurt Airport arrivals“ (45.000). Mannheim Hbf (100.000) und Q 6 Q 7 (19.726) behalten ihre Werte aus dem Deck. Die sechs Mannheimer Stationen haben zusammen 232.436 Passanten am Tag; der bisherige Cluster „Next city“ hatte 420.000 ohne Quelle.
