# Weltempfänger

**Lang-, Mittel- und Kurzwelle aus aller Welt hören – im Browser, über öffentliche Internet-Empfänger (KiwiSDR) – und Morsezeichen, RTTY, NAVTEX, Wetterfax, SSTV, PSK31, FT8/FT4, WSPR, DCF77, NCDXF-Baken und DRM automatisch auswerten lassen.**

[English version → README.md](README.md)

![Der Weltempfänger im Design Nr. 1 „Profi-Kommunikationsempfänger“](doku/bilder/anl_gesamt.jpg)

## Was das Programm kann

- **Rund 840 öffentliche KiwiSDR-Empfänger** auf Weltkarte und in einer Liste, sortiert nach Entfernung vom eigenen Standort; Favoriten, Anzeige freier Plätze, automatischer Ausweichempfänger, wenn ein Empfänger voll ist oder trennt.
- **Frontplatte** mit Frequenzanzeige, S-Meter, Abstimmknopf und waagerechtem Abstimmrad, Tastenfeld, Bändern, Betriebsarten (AM, SAM, LSB, USB, CW, NBFM), Bandbreite, Rauschsperre, Regelung, Aufnahme und 10 Speicherplätzen.
- **Spektrum und Wasserfall** mit Zoom (Mausrad, Bereich aufziehen, Doppelklick stimmt auf ein Signal ab), Sendernamen aus dem EiBi-Sendeplan und „Jetzt auf Sendung“.
- **Morse-Dekoder** mit Klartext-Spalte: Abkürzungen, Q-Gruppen, Rufzeichen mit Land, Rapporte, Locator – auf Deutsch oder Englisch erklärt.
- **10 weitere Funkarten**: RTTY (DWD-Wetter), NAVTEX, Wetterfax (DWD), SSTV, PSK31, FT8/FT4 und WSPR (mit Weltkarte), Zeitzeichen DCF77, NCDXF/IARU-Baken, DRM (über die DRM-Erweiterung des Empfängers).
- **27 Designs** vom Röhrenradio der 1930er bis zum Science-Fiction-HUD; **Sprachschalter Deutsch/Englisch** in der Kopfleiste (DE | EN).
- **Hover-Hilfe** an jedem Bedienelement und ausführliche Bedienungsanleitung (Taste F1).

## Voraussetzungen

- Linux (getestet mit Ubuntu 24.04 und neuer), Python 3.10 oder neuer, aktueller Browser (Chrome/Chromium oder Firefox), Internetzugang.
- Optional: gcc, make, git (Dekoder für FT8/FT4 und WSPR), Chromium/Chrome (PDF der Dokumentation).

## Installation

```
git clone https://github.com/FrankG65/World-Receiver.git ~/Weltempfaenger
cd ~/Weltempfaenger && ./setup.sh --digimodes
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

Der Browser öffnet **http://localhost:8080**. Mit **📡 Empfänger** einen Empfänger wählen oder mit **⏻ Verbinden** den voreingestellten nutzen. Beenden mit **Strg+C** im Terminal.

Optionen von `setup.sh`: `--digimodes` (Dekoder für FT8/FT4 und WSPR bauen), `--docs` (pandoc für den Bau der Dokumentation), `--dev` (Testwerkzeuge), `--all`. Fehlende Systempakete nennt das Skript mit dem passenden Befehl `sudo apt install …`; es selbst benutzt nie sudo und legt alles im Projektordner ab.

Startoptionen von `weltempfaenger_starten.sh`: `--kein-browser`, `--port 8081`, `--neu-starten` (laufende Version ohne Rückfrage ersetzen). Meldungen im Terminal folgen der Systemsprache; deutsch erzwingen mit `WELTEMPFAENGER_LANG=de ./weltempfaenger_starten.sh`.

**Eigener Standort:** Das Programm startet mit der Mitte Deutschlands als Standort. Den eigenen unter **📡 Empfänger → Mein Standort** eintragen, damit Entfernungen und die Empfängerliste stimmen. Einstellungen werden nur auf dem eigenen Rechner gespeichert (`programm/daten/einstellungen.json`).

## Dokumentation

- Deutsch: [doku/website/index.html](doku/website/index.html) · PDF [doku/Weltempfaenger_Projektdokumentation.pdf](doku/Weltempfaenger_Projektdokumentation.pdf) · Quellen in `doku/quellen/`
- Englisch: [doku/website/en/index.html](doku/website/en/index.html) · PDF [doku/en/World_Receiver_Documentation.pdf](doku/en/World_Receiver_Documentation.pdf) · Quellen in `doku/en/quellen/`
- Bei laufendem Programm: **http://localhost:8080/doku/** (deutsch) und **http://localhost:8080/doku/en/** (englisch); Anleitung im Programm mit **F1**.
- Website, PDF und Anleitung neu bauen: `cd ~/Weltempfaenger && ./doku/build.sh` (braucht `./setup.sh --docs`).

Die Dokumentation enthält die gesamte Projektgeschichte: Vorgaben, Recherchen, Pläne, alle Tests mit Ergebnissen und ein Arbeitsprotokoll mit Zeit- und Tokenverbrauch – entwickelt wurde das Projekt mit dem KI-Assistenten Claude (Anthropic).

## Fairer Umgang und Rechtliches

- Die KiwiSDR-Empfänger gehören Privatleuten, Vereinen und Hochschulen und sind kostenlos nutzbar. Bitte ihre Regeln beachten: nur eine Verbindung gleichzeitig, keine Dauerverbindungen, Zeitlimits und Grenzen für Fremdprogramme respektieren. Das Programm hält sich automatisch daran (Warnung vor der Trennung wegen Inaktivität, keine Umgehung von Grenzen, Freigabe des Platzes nach dem Schließen des Browserfensters).
- Nur **öffentliche Aussendungen** empfangen. Nach § 5 TDDDG ist das Abhören nicht für die Allgemeinheit bestimmter Funkaussendungen und die Weitergabe ihres Inhalts verboten. Jeder Nutzer ist selbst für die Einhaltung der Gesetze verantwortlich.
- Morsezeichen und Funkarten werden lokal im Browser bzw. auf dem eigenen Rechner ausgewertet; nichts wird an Übersetzungs- oder andere Online-Dienste geschickt.

## Tests

`cd ~/Weltempfaenger && ./setup.sh --dev`, dann z. B.
`cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_profi.py; tools/tests/testserver.sh stop`.
Der Testserver läuft auf Port 8099 mit eigener Einstellungsdatei. Tests mit echten Aufnahmen erwarten diese in `tools/tests/aufnahmen/` (nicht im Repository; `tools/tests/aufnahmen_holen.sh` nimmt sie von einem KiwiSDR auf).

## Mitwirkende

- [FrankG65](https://github.com/FrankG65) – Idee, Vorgaben, Tests
- Claude (Anthropic) – Recherche, Programmierung, Dokumentation

## Lizenz

**GNU General Public License v3.0** – siehe [LICENSE](LICENSE). Fremdbestandteile, Daten und ihre Lizenzen: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
