# Hardware-Vorschlag für Stufe 1 (04.12.2026)

## Wunsch des Auftraggebers und Rahmen

Stufe 1 ist ein Programm auf dem PC, das alle möglichen Frequenzen anzeigt und hörbar macht. Zusätzlich sollen Signale über das Internet empfangen werden können. Antennen können im Haus jederzeit aufgestellt werden. Der Standort liegt nicht an einer Küste.

## Kernaussage

- **Es gibt keine Antenne und keinen bezahlbaren Empfänger, der alles von 10 kHz bis 6 GHz gut kann.** Sinnvoll ist ein Hauptempfänger für 1 kHz–2 GHz mit mehreren Antenneneingängen und dazu zwei bis drei Antennen.
- **Empfohlen für Stufe 1: ca. 600 €.** Damit lässt sich praktisch alles von Langwelle bis 2 GHz anzeigen und hören. Ein Minimalpaket kostet ca. 360 €, die Erweiterung bis 6 GHz ca. 600 € zusätzlich.
- **Für Lang-, Mittel- und Kurzwelle gehört die Antenne auf den Balkon.** In der Wohnung überdecken Störungen von Netzteilen, LED-Lampen und PC diese Bereiche stark. Eine aktive Loop-Antenne passt unter die Brüstung.
- **Über das Internet geht sofort und kostenlos sehr viel**, vor allem Kurzwelle. In Friedrichshafen steht ein öffentlicher Empfänger (DK0TE, Hochschule DHBW).
- **AIS entfällt:** für dieses Projekt nicht vorgesehen.

## Antennen

| Bereich | Antenne | Standort | Bemerkung |
|---|---|---|---|
| 10 kHz–30 MHz (Längst-, Lang-, Mittel-, Kurzwelle) | **Aktive Loop** (Magnetantenne), 0,8–1 m Durchmesser, drehbar auf kurzem Ständer | Balkon, unter der Brüstung, möglichst weit weg von Hauswand und Leitungen | Reagiert vor allem auf das Magnetfeld und nimmt dadurch weniger Störungen aus dem Haus auf. Durch Drehen lässt sich eine Störquelle ausblenden. Erfahrungswert: auf dem Balkon 10–20 dB weniger Störungen als innen (nicht gemessen). |
| 25 MHz–2 GHz (UKW, DAB+, Flugfunk, Amateurfunk, Radiosonden, ISM 433/868, ADS-B) | **Discone** (Breitband-Rundstrahler) | Balkonboden oder im Haus möglichst hoch am Fenster | Eine Antenne für fast alle Dienste. Unter ca. 100 MHz schwächer. Die große Diamond D-130J ist ca. 1,7 m hoch und passt nicht unter die Brüstung, die kompakte WiMo-Desktop-Discone schon. |
| 137 MHz (Meteor-Wetterbilder), Feinabstimmung | **Dipol-Kit** mit Teleskopstrahlern | Balkon | Als V-Dipol für Wettersatelliten, sonst als abstimmbare Zusatzantenne. Die amerikanischen NOAA-Satelliten senden seit 2025 nicht mehr. |
| 1090 MHz (Flugzeuge, ADS-B), optional | **ADS-B-Antenne** mit 1090-MHz-Filter | Balkon | Eine massive Brüstung kostet Reichweite. Erfahrungswert: 150–250 km statt bis zu 400 km (nicht verifiziert). |
| 0,6–6 GHz, nur mit Zweitgerät | **Log-Periodic-Platine** (Richtantenne) | Balkon oder Fenster | Nur nötig, wenn später ein Empfänger bis 6 GHz dazukommt. |

## Empfänger

| Gerät | Bereich | Bit | Preis (ca.) | Rolle |
|---|---|---|---|---|
| **SDRplay RSPdx-R2** | 1 kHz–2 GHz, 3 Antenneneingänge | 14 | 258,65 € ([eleshop.de](https://eleshop.de/review/sdrplay-rspdx-r2-rf-empfanger)) | **Hauptempfänger.** Sehr gut auf Lang-, Mittel- und Kurzwelle. Die drei Eingänge erlauben Loop, Discone und Dipol gleichzeitig anzuschließen und per Software umzuschalten. |
| SDRplay RSP1B | 1 kHz–2 GHz, 1 Eingang | 14 | 148,99 € ([Elektor](https://www.elektor.com/products/sdrplay-rsp1b-14-bit-sdr-receiver-1-khz-to-2-ghz)) | Günstigere Alternative, Antennen müssen dann umgesteckt werden. |
| RTL-SDR Blog V3 (Kit mit Dipol) | 0,5–1766 MHz | 8 | 59 € ([WiMo](https://www.wimo.com/de/rtl-sdr-v3-kit)) | Optional als Dauerempfänger, z. B. für ADS-B, damit der Hauptempfänger frei bleibt. Der Nachfolger V4L braucht unter Ubuntu einen selbst übersetzten Treiber. |
| HackRF Pro | 100 kHz–6 GHz | 8 | 429 € ([Elektor](https://www.elektor.com/products/great-scott-gadgets-hackrf-pro-sdr-100-khz-6-ghz)) | Optional für 2–6 GHz und eine schnelle Übersicht über den ganzen Bereich bis 6 GHz. Auf Kurzwelle deutlich schwächer als das SDRplay. |

Hinweis zur Linux-Unterstützung: Das RSPdx-R2 braucht die SDRplay-API ab Version 3.15. Ein Nutzerbericht von 2024 meldet, dass SDR++ das Gerät nicht erkannte, während es über SoapySDR lief. Das wird bei der Einrichtung als Erstes getestet.

## Pakete und Kosten

Preise inkl. MwSt., ohne Versand, Stand 04.12.2026. eBay- und Dollarpreise sind Momentaufnahmen.

**Minimal, ca. 360 €** (LW bis 2 GHz, einfache Antennen)

| Posten | Preis |
|---|---|
| SDRplay RSPdx-R2 | 259 € |
| Aktive Loop MLA-30+ (Einstiegsmodell, rauscht mehr) | ca. 36 € |
| RTL-SDR-Blog-Dipolkit | ca. 20 € |
| UKW-Bandsperre, 10 m Koaxialkabel H-155 mit Steckern, Klappferrite | ca. 45 € |

**Empfohlen, ca. 600 €** (deutlich bessere Loop, Discone für VHF/UHF)

| Posten | Preis |
|---|---|
| SDRplay RSPdx-R2 | 259 € |
| Aktive Loop: Verstärker LZ1AQ AAA-1C ([active-antenna.eu](https://active-antenna.eu/amplifier-kit/)) plus selbst gebauter Ring aus Alu- oder Koaxrohr, 1 m | ca. 133 € + 20 € |
| WiMo Desktop-Discone 25–2000 MHz mit Magnetfuß und Kabel ([wimo.com/de/18065](https://www.wimo.com/de/18065)) | 99 € |
| RTL-SDR-Blog-Dipolkit | ca. 20 € |
| UKW-Bandsperre, Kabel, Ferrite, Balkonständer/Geländerhalter | ca. 70 € |

**Erweiterung bis 6 GHz und Dauerempfang, ca. +600 €**

| Posten | Preis |
|---|---|
| HackRF Pro | 429 € |
| Log-Periodic-Antenne 0,6–6,5 GHz | ca. 31 € |
| RTL-SDR Blog V3 Kit für dauerhaften ADS-B-Empfang | 59 € |
| ADS-B-Antenne TEN-90 und 1090-MHz-Filter | ca. 67 € |
| Aktiver USB-Hub mit Netzteil | ca. 35 € |

Zur Loop: Die bekannte Wellbrook ALA1530 gibt es nicht mehr. Die Firma hat 2023 geschlossen, es gibt nur noch Gebrauchtgeräte. Eine fertige Spitzen-Loop ist die Bonito MegaLoop FX für 489 € ([wimo.com/de/ml-fx](https://www.wimo.com/de/ml-fx)). Sie lohnt sich erst, wenn die LZ1AQ-Loop an ihre Grenzen kommt.

## Störungen in der Wohnung

| Störquelle | Abhilfe |
|---|---|
| Schaltnetzteile (Laptop, USB-Ladegeräte), LED-Lampen | Mit einem Batterieradio aufspüren, Sicherungen einzeln abschalten, Geräte tauschen |
| Powerline-Adapter (Internet über die Stromleitung, auch beim Nachbarn) | Durch LAN-Kabel oder WLAN ersetzen, sonst der Bundesnetzagentur melden |
| PC und USB | Ferritkerne auf USB- und Netzkabel, Empfänger mit USB-Verlängerung vom PC entfernt aufstellen |
| Mantelwellen auf dem Antennenkabel | Ferrite am Antennenanschluss und dort, wo das Kabel ins Haus kommt |
| Starke UKW- und DAB-Sender | UKW-Bandsperre vor den Empfänger |

## Was in Stufe 1 nicht geht oder entfällt

- **Über 2 GHz:** Nur mit der Erweiterung (HackRF Pro). Dort sieht man meist nur, dass gesendet wird (WLAN, Radar), hörbar ist wenig.
- **QO-100 (Amateurfunksatellit, 10 GHz):** Braucht eine Satellitenschüssel (60 cm–1 m) mit LNB und freier Sicht nach Süd-Südost (in Mitteleuropa ca. 30–35° Erhebung). Hinter einer Balkonbrüstung geht das nur, wenn die Schüssel weit genug hinter der Brüstung steht, als Faustregel etwa 1,5-mal so weit, wie die Brüstung über die Schüsselmitte ragt. Auf einem tiefen Südbalkon ist das möglich. Beschichtetes Glas dämpft das Signal stark. Auf später verschoben; Material ca. 75 €.
- **AIS:** Entfällt (für dieses Projekt nicht vorgesehen).

## Empfang über das Internet

Öffentliche Empfänger anderer Funkfreunde lassen sich kostenlos im Browser oder per Programm nutzen. Für sie gelten dieselben Abhörregeln (§ 5 TDDDG). Aufzeichnen und Weitergeben von Nachrichten, die nicht für die Allgemeinheit bestimmt sind, ist verboten.

| Dienst | Bereich | Hinweise |
|---|---|---|
| **KiwiSDR-Netz** ([rx.kiwisdr.com](http://rx.kiwisdr.com), Karte [rx.linkfanel.net](http://rx.linkfanel.net)) | Meist 0–30 MHz | 841 öffentliche Empfänger (04.12.2026), typisch 4–8 Nutzer je Gerät. Die meisten haben Zeitlimits (z. B. 30 min pro Tag). |
| **WebSDR** ([websdr.org](http://websdr.org)) | Meist Kurzwelle | Universität Twente (NL) deckt 0–29 MHz durchgehend ab und verkraftet Hunderte Hörer gleichzeitig. |
| **OpenWebRX-Empfänger** ([receiverbook.de](https://www.receiverbook.de)) | Oft auch UKW und höher | Mit eingebauten Dekodern. Abhängig vom Betreiber. |
| **SpyServer-Netz** ([airspy.com/directory](https://airspy.com/directory)) | Je nach Gerät bis 1,8 GHz | Wichtigste öffentliche Quelle für UKW/UHF als Rohdaten. Unter Linux mit SDR++ nutzbar. Meist nur wenige Nutzer gleichzeitig. |
| **Daten-Dienste** (adsb.lol, SondeHub, SatNOGS) | Flugzeuge, Radiosonden, Satelliten | Kein Ton, sondern dekodierte Positionen und Daten. Kostenlos mit freier Lizenz. |

**Empfänger in der Region:**

| Region | Empfänger | Bereich |
|---|---|---|
| Süddeutschland | **DK0TE, DHBW Friedrichshafen**, KiwiSDR: [kiwisdr.inf.dhbw-ravensburg.de:8073](http://kiwisdr.inf.dhbw-ravensburg.de:8073) | 0–30 MHz |
| Süddeutschland | **DK0TE WebSDR**: [dk0te.inf.dhbw-ravensburg.de:8901](http://dk0te.inf.dhbw-ravensburg.de:8901/) | Kurzwellen-Amateurfunkbänder 160–10 m |
| Schweiz/Österreich | Mehrere öffentliche KiwiSDR | KiwiSDR 0–30 MHz |
| Schweiz | U. a. ein Gerät für Flugfunk 110–142 MHz | KiwiSDR |
| Schweiz | KiwiSDR 0–30 MHz und WebSDR 2 m an einem Standort | KW, 144 MHz |

**Was das Internet abdeckt und was nicht:** Kurzwelle gibt es fast lückenlos und weltweit, mit Wartezeiten und Zeitlimits. UKW, DAB+, Flugfunk, 433/868 MHz und andere örtliche Signale gibt es nur vereinzelt. Dafür braucht man eigene Hardware. Die Verzögerung liegt bei 0,5 bis einigen Sekunden.

**Einbindung in das Weltempfänger-Programm:** Für KiwiSDR gibt es den offiziellen Python-Client kiwiclient ([github.com/jks-prv/kiwiclient](https://github.com/jks-prv/kiwiclient)), der Ton, Rohdaten und Wasserfall liefert. SDR++ kann SpyServer direkt als Quelle nutzen. WebSDR hat keine Schnittstelle und ist für automatisierte Nutzung ausdrücklich nicht freigegeben. Der Internet-Teil kann sofort ohne eigene Hardware entwickelt werden.

## Software und PC

| Programm | Aufgabe |
|---|---|
| **SDR++** | Schnelles Programm für Spektrum, Wasserfall und Hören, mit Frequenzmanager und Scanner. Kann SpyServer-Internet-Empfänger einbinden. Pro Fenster ein Gerät. |
| **SDRangel** | Mehrere Geräte gleichzeitig in einem Programm, viele Dekoder. |
| **OpenWebRX+** | Bedienung im Browser, mehrere Geräte, Dekoder im Hintergrund. Geplanter Kern für den Dauerbetrieb. |
| **hackrf_sweep** | Übersicht über 1 MHz–6 GHz in Sekunden (nur mit HackRF), nicht zum Hören. |

PC: Ubuntu 24.04 oder neuer, 4 CPU-Kerne ab ca. Intel i5 der 8. Generation oder Ryzen 5 reichen für ein Gerät, 8–16 GB RAM, normale integrierte Grafik. USB 2.0 genügt für SDRplay, RTL-SDR und HackRF. Mehrere Geräte über einen aktiven USB-Hub mit eigenem Netzteil anschließen (Erfahrungswerte).

## Offene Entscheidung

Der Auftraggeber entscheidet (inzwischen entschieden am 04.12.2026: zuerst nur der Empfang über das Internet, eigene Hardware später mit dem Paket „Empfohlen“; siehe Kapitel „Plan: Internet-Empfangsprogramm (Stufe 1a)“):

1. Welches Paket: Minimal (ca. 360 €), Empfohlen (ca. 600 €), jeweils mit oder ohne Erweiterung bis 6 GHz (ca. +600 €).
2. Ob mit dem Internet-Teil des Programms schon vor dem Hardwarekauf begonnen werden soll.
3. Hilfreich: Wie ist der Balkon ausgerichtet und wie tief ist er? Hat er eine massive, eine Glas- oder eine Gitterbrüstung? Davon hängen ADS-B-Reichweite und QO-100 ab.
