# Plan: Internet-Empfangsprogramm (Stufe 1a)

Stand: 04.12.2026. **Status: vom Auftraggeber am 04.12.2026 freigegeben und umgesetzt (Version 1.0).** Schritte 1, 2 und 4 sind fertig. Schritt 3 ist mit zehn Designs umgesetzt und wartet auf Design-Wahl des Auftraggebers (damals; Wahl am 06.12.2026: Nr. 1). Heute gibt es 27 Designs (Kapitel „Design-Auswahl für das Bedienfeld“). Ergänzung vom Auftraggeber: zehn Gestaltungsvarianten zur Auswahl.

## Entscheidung des Auftraggebers vom 04.12.2026

- **Zuerst nur der Empfang über das Internet.** Eigene Hardware kommt später. Dann wird das Paket „Empfohlen“ (ca. 600 €) beschafft: SDRplay RSPdx-R2, Loop mit LZ1AQ-Verstärker und selbst gebautem Ring, kompakte Discone 25 MHz–2 GHz unter der Brüstung, Balkonhalter. Das Programm wird dann um die eigene Hardware erweitert.
- **MUSS-Anforderungen an das Programm:**
  1. Ansprechende, übersichtliche Oberfläche nach Art eines professionellen Weltempfängers.
  2. Sehr ausführliche Bedienungsanleitung.
  3. Hover-Hilfen: Steht die Maus über einem Knopf oder Bereich, erscheint eine Info, wie die Bedienung funktioniert und was beim Drücken, Drehen oder Schieben passiert. Die Hilfen sind abschaltbar.

## Grundidee und Technik

Das Programm ist eine **Web-App**: Ein kleiner Server läuft auf dem Rechner des Auftraggebers, die Oberfläche öffnet sich im Browser unter **http://localhost:8080**. Der Server verbindet sich mit öffentlichen Internet-Empfängern, holt Ton und Wasserfall ab und gibt sie an den Browser weiter. So lässt sich später die eigene Hardware über denselben Server einbinden, ohne dass sich die Bedienung ändert.

| Baustein | Werkzeug | Ablage |
|---|---|---|
| Server | Python 3 mit aiohttp (Webserver und WebSocket) | `programm/` im Projektordner |
| Python-Umgebung | eigene virtuelle Umgebung, unabhängig von Systemprogrammen | `tools/venv/` |
| Oberfläche | HTML, CSS, JavaScript im Browser, Ton über die Web-Audio-Schnittstelle | `programm/web/` |
| Start | Startskript `weltempfaenger_starten.sh` | Projektordner |

Alle Werkzeuge liegen im Projektordner, es wird nichts systemweit installiert. Eine erste Prüfung am 04.12.2026 ergab: Der Empfänger DK0TE in Friedrichshafen ist erreichbar, hat 8 Plätze und erlaubt bis zu 4 Verbindungen von Programmen außerhalb des Browsers (`ext_api=4`; damals 4, heute 2).

## Plan in vier Schritten

### Schritt 1: Grundgerüst und Empfängerverzeichnis

- Lokaler Server, Startskript, alle Werkzeuge im Projektordner.
- Weltkarte und Liste der öffentlichen KiwiSDR-Empfänger (ca. 840), filterbar nach Entfernung vom Standort des Auftraggebers, Frequenzbereich und freien Plätzen. Anzeige von Name, Ort, Antenne, Belegung und Zeitlimits.
- Favorit voreingestellt: DK0TE Friedrichshafen.
- WebSDR- und OpenWebRX-Empfänger als Verzeichnis mit Link. Sie öffnen sich in einem eigenen Browserfenster, weil sie keine offene Schnittstelle haben.

### Schritt 2: Empfangsteil

- Verbindung zum KiwiSDR nach dem Vorbild des offiziellen Clients kiwiclient ([github.com/jks-prv/kiwiclient](https://github.com/jks-prv/kiwiclient)).
- Ton im Browser. Betriebsarten AM, SSB (USB/LSB), CW und FM.
- Bandbreite, Lautstärke, Rauschsperre, Regelung (AGC), S-Meter.
- Frequenzwahl per Tastenfeld, Drehknopf, Mausrad und Klick in den Wasserfall.
- Bandtasten (LW, MW, Kurzwellen-Meterbänder, Amateurfunkbänder, Zeitzeichen), Speicherplätze.
- „Was läuft gerade?“: Anzeige der Sender, die laut EiBi-Sendeplan gerade auf der eingestellten Frequenz senden.
- WAV-Aufnahme (nur für erlaubte Inhalte, siehe Begrenzungen), Uhr mit UTC und Ortszeit.

### Schritt 3: Oberfläche im Profi-Stil

- Dunkles Gerätepanel wie bei einem hochwertigen Weltempfänger: große, leuchtende Frequenzanzeige, Drehknopf, Tastenreihen, analoges S-Meter, Spektrum und Wasserfall.
- Hover-Hilfen an jedem Bedienelement, mit einem Schalter jederzeit abschaltbar. Die Einstellung wird gespeichert.

### Schritt 4: Bedienungsanleitung

- Sehr ausführliche Bedienungsanleitung in PDF und Website und direkt im Programm (Taste F1).
- Mit Bildschirmbildern, Schritt-für-Schritt-Beispielen (z. B. „Deutsche Welle hören“, „Amateurfunk im 40-m-Band“, „Zeitzeichen“) und einer Fehlerhilfe (kein Ton, Empfänger voll, Zeitlimit, keine Verbindung).

## Ausbaumöglichkeiten: weitere Arten von Funkverkehr (Frage des Auftraggebers vom 05.12.2026)

**Frage:** „Welche Art der Kommunikation kann man damit noch empfangen, auswerten und anzeigen lassen?“

Die Internet-Empfänger (KiwiSDR) decken 0–30 MHz ab. **Hören** kann man dort schon heute alles, was in AM, SSB oder CW gesendet wird. Ausgewertet und als Text angezeigt wird bisher nur Morse (Stand 05.12.2026; seit Version 1.5 sind alle Funkarten der Tabelle eingebaut). Die folgenden Dienste sind laut Recherche (Kapitel „Recherche 1: Was der Weltempfänger 2026 noch hören kann“) **erlaubt** (Rundfunk, Amateurfunk, Wetter, Zeit, Baken) und könnten ergänzt werden:

| Art | Was man sieht | Beispiel-Frequenzen | Aufwand | Nutzen |
|---|---|---|---|---|
| **Wetterfax (HF-Fax)** | Wetterkarten als Bild, Zeile für Zeile | DWD Pinneberg 3855, 7880, 13.882,5 kHz (RW) | mittel | hoch, sehr anschaulich |
| **RTTY / Fernschreiben** | Text, z. B. Seewetterberichte des DWD; Amateurfunk-RTTY | DWD 147,3 / 4583 / 7646 / 10.100,8 / 11.039 / 14.467,3 kHz, 50 Baud (RW); Amateure 45,45 Baud | mittel | hoch |
| **NAVTEX** | Seewarnungen und Wetter für die Schifffahrt als Text | 518 kHz (international), 490 kHz (national) | mittel | mittel |
| **FT8 / FT4** | Liste und **Weltkarte** der Funkamateure, die gerade senden, mit Rufzeichen, Land, Locator | 7074, 10.136, 14.074, 21.074 kHz … | hoch (eigener Dekoder) oder Einbindung der fertigen KiwiSDR-Erweiterung | sehr hoch: zeigt live, wohin das Band gerade „offen“ ist |
| **WSPR** | Karte schwacher Baken weltweit, Ausbreitungsbedingungen | 7038,6, 14.095,6 kHz … | wie FT8 | hoch |
| **PSK31** | Text von Funkamateuren (Tastatur-Funk) | 7040, 14.070 kHz | mittel | mittel |
| **SSTV** | Bilder, die Funkamateure senden | 14.230 kHz | mittel | mittel, unterhaltsam |
| **DRM** | digitaler Kurzwellen-Rundfunk mit Ton und Text | z. B. 9565 kHz (RFI), 6195 kHz (Waldheim, einzelne Termine) | hoch | gering (wenige Sender) |
| **Zeitzeichen** | Uhrzeit und Datum aus DCF77, Abgleich mit der PC-Uhr | 77,5 kHz | gering | gering, aber schön zu sehen |
| **Funkfeuer/Baken** | Kennung, Ort und Entfernung (bereits in der Klartext-Leiste); NCDXF-Bakenkarte (wer ist gerade hörbar) | 255–526 kHz, 14.100 kHz … | gering | mittel |

**Nicht vorgesehen (rechtlich Grauzone oder verboten nach § 5 TDDDG):** HFDL- und ACARS-Datenfunk von Flugzeugen, ALE, DSC-Selektivrufe und adressierter Seefunk, Militär- und Behördenfunk.

**Erst mit eigener Hardware (Stufe 1, eigene Hardware, Paket „Empfohlen“) über 30 MHz:** UKW-Rundfunk mit RDS, DAB+, Flugzeugpositionen (ADS-B) und Schiffspositionen (AIS) auf einer Karte, Wettersatellitenbilder (Meteor-M), Radiosonden, APRS sowie der Amateurfunksatellit QO-100.

**Empfehlung:** Zuerst **Wetterfax** und **RTTY/DWD-Seewetter** (sichtbare Ergebnisse, eigene Dekoder im Programm, passt zu den vorhandenen Leisten), danach **FT8/WSPR mit Weltkarte**. Der Auftraggeber entscheidet, was umgesetzt wird. (Entschieden am 05.12.2026: alle unbedenklichen Funkarten, siehe Vorgabe 27 im Kapitel „Projektüberblick“.)

## Begrenzungen

- **WebSDR und OpenWebRX** nur als Verzeichnis mit Link, weil es keine offene Schnittstelle gibt bzw. automatisierte Nutzung nicht freigegeben ist.
- **KiwiSDR-Plätze und Zeitlimits** werden angezeigt und eingehalten. Das Programm meldet sich beim Empfänger mit dem Namen „Weltempfaenger“ an, belegt keinen Platz dauerhaft im Hintergrund und trennt die Verbindung bei Inaktivität.
- **Keine verbotenen Dekoder.** Es gelten die Regeln aus § 5 TDDDG, auch bei Internet-Empfängern: Hören von Rundfunk, Amateurfunk, Wetter- und Zeitzeichendiensten ist erlaubt. Nachrichten, die nicht für die Allgemeinheit bestimmt sind, dürfen nicht aufgezeichnet oder weitergegeben werden.
- **Reichweite des Internet-Teils:** Fast alle öffentlichen KiwiSDRs decken nur 0–30 MHz ab (Lang-, Mittel- und Kurzwelle). UKW, DAB+ und höhere Frequenzen kommen mit der eigenen Hardware.

## Aufrufe

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh
```

Danach im Browser http://localhost:8080 öffnen.
