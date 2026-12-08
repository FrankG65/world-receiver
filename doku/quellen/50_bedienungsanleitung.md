# Bedienungsanleitung: Weltempfänger (Internet-Empfang)

Programmversion 1.6.1, Stand 08.12.2026 (1.6.1: Design 27 „Smartphone-App“ in Handy-Breite korrigiert). Stand 1.6.0: 06.12.2026. Neu in Version 1.6: Oberfläche umschaltbar zwischen Deutsch und Englisch (🌐 EN / 🌐 DE), englische Dokumentation, Windows-Paket. Neu in Version 1.5: Verbindung halten mit Warnung, „Weiterhören“, automatischem Neuverbinden und Ausweichen; zehn weitere Funkarten über die Auswahl „Auswertung“ (heute 11 neben Morse); 27 Designs. Neu in 1.4: in Morse- und Klartext-Leiste steht **jedes neue Wort als eigene Zeile ganz oben**, Klartext mit Englisch-Deutsch-Wörterbuch, Funkfeuer- und Bakenkennungen und Morse-Ähnlichkeitssuche, Kontraste und S-Meter verbessert. Diese Anleitung steht auch im Programm selbst: Taste **F1** oder Knopf **❓ Anleitung**.

Alle Bilder dieser Anleitung zeigen das Lieblingsdesign des Auftraggebers **Nr. 1 „Profi-Kommunikationsempfänger“**. In den anderen Designs sind alle Bedienelemente und Funktionen gleich, nur Aussehen und Anordnung unterscheiden sich.

## Was das Programm kann

Der Weltempfänger macht dich zum Hörer an Funkempfängern in aller Welt. Er steuert öffentlich zugängliche **KiwiSDR-Empfänger** über das Internet, als würdest du selbst an deren Knöpfen drehen. Du brauchst dafür keine Antenne und keine eigene Funkhardware.

- **Empfangsbereich:** 0 bis 30 MHz, also Längst-, Lang-, Mittel- und Kurzwelle. Fast alle öffentlichen KiwiSDRs decken genau diesen Bereich ab.
- **Was du hörst:** internationalen Rundfunk aus allen Kontinenten, Amateurfunk, Zeitzeichensender, Wetterdienste, Mittelwellensender bei Nacht und vieles mehr.
- **Was du siehst:** eine große Frequenzanzeige, ein S-Meter für die Signalstärke, ein Spektrum und einen Wasserfall, in dem jeder Sender als heller Streifen erscheint, beschriftet mit dem Sendernamen aus dem EiBi-Sendeplan.
- **Morse-Dekoder mit Klartext:** Erkennt Morsezeichen automatisch, schreibt den Text in einer senkrechten Leiste am Rand mit und übersetzt ihn daneben in verständliches Deutsch (Abkürzungen, Q-Gruppen, Rufzeichen mit Herkunftsland).
- **Elf weitere Funkarten auswerten:** Über die Auswahl **Auswertung** in der Randleiste liest das Programm außer Morse auch Funkfernschreiben (RTTY), Seefahrtswarnungen (NAVTEX), Tastatur-Gespräche (PSK31), das Zeitzeichen DCF77 und digitalen Rundfunk (DRM) als Text, empfängt Wetterkarten (Wetterfax) und Amateurfunkbilder (SSTV) als Bild und zeigt die Digitalfunk-Stationen von FT8, FT4, WSPR und die Baken des NCDXF-Bakennetzes auf einer Weltkarte.
- **Verbindung halten:** Warnt rechtzeitig vor der Zeitgrenze des Empfängers, verbindet nach Internet-Aussetzern selbst neu und weicht bei vollen oder gesperrten Empfängern auf den nächsten freien aus.
- **27 Designs:** 10 klassische Gestaltungen mit gleicher Anordnung, dazu 9 futuristische und 8 aus verschiedenen Epochen, bei denen auch die Anordnung der Bedienelemente anders ist. Alle sind im Abschnitt „Designs und Anordnungen“ mit Nummer und Kurzbeschreibung aufgelistet.
- **Hover-Hilfen:** Jedes Bedienelement erklärt sich selbst, sobald die Maus kurz darauf ruht. Abschaltbar.
- **Rund 840 Empfänger** stehen zur Wahl, auf einer Weltkarte und in einer Liste, sortiert nach Entfernung. Voreingestellt ist DK0TE in Friedrichshafen.

**Was das Programm (noch) nicht kann:** UKW-Radio, DAB+, Flugfunk und andere Frequenzen über 30 MHz. Dafür kommt später die eigene Hardware (Projektschritt 5). WebSDR- und OpenWebRX-Empfänger lassen sich nicht steuern. Das Programm listet sie aber und öffnet sie auf Wunsch im Browser.

## Starten und Beenden

**Starten:** Ein Terminal öffnen und eingeben:

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

Nach etwa zwei Sekunden öffnet sich der Browser mit der Adresse **http://localhost:8080**. Falls nicht, diese Adresse selbst im Browser eingeben. Das Terminalfenster muss offen bleiben, solange du hörst.

**Beenden:** Im Terminalfenster **Strg + C** drücken. Wird nur das Browserfenster geschlossen, gibt das Programm den Platz am Empfänger nach 10 Sekunden automatisch frei, läuft aber im Hintergrund weiter.

**Weitere Startvarianten:**

- **Starten, ohne dass sich der Browser öffnet**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --kein-browser
  ```

- **Anderen Port verwenden (falls 8080 belegt ist)**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8081
  ```

  (dann http://localhost:8081 öffnen)

- **Laufende Version ohne Rückfrage beenden und neu starten (z. B. nach einem Update)**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --neu-starten
  ```

- **Programm mit bestimmtem Design öffnen**

  im Browser http://localhost:8080/?design=roehre (alle 27 Kurznamen stehen in der Tabelle im Abschnitt „Designs und Anordnungen“, z. B. profi, roehre, hud, rack, handy). Das Design gilt nur für dieses Fenster; gespeichert wird es erst, wenn man es in der Auswahl „Design“ wählt.

- **Andere Einstellungsdatei verwenden (z. B. zum Ausprobieren, ohne die eigenen Speicherplätze zu verändern)**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8099 --einstellungen tools/tmp/probe.json --kein-browser
  ```

  (dann http://localhost:8099 öffnen; die Datei wird bei Bedarf neu angelegt)


**Sprache der Meldungen im Terminal:** Startskript und Programm melden sich deutsch, wenn die Systemsprache Deutsch ist, sonst englisch. Erzwingen: `cd ~/Weltempfaenger && WELTEMPFAENGER_LANG=en ./weltempfaenger_starten.sh` (bzw. `=de`). Die Sprache der Oberfläche stellt der Schalter 🌐 EN / 🌐 DE in der Kopfleiste ein.

**Wenn das Programm schon läuft:** Das Startskript prüft vor dem Start, ob Port 8080 frei ist.

- Läuft dort bereits der Weltempfänger (z. B. in einem vergessenen Terminalfenster), erscheint:
  „Der Weltempfänger läuft bereits auf Port 8080 (http://localhost:8080). Laufende Version beenden und neu starten? (j/n)“.
  Mit **j** wird die alte Version sauber beendet (der Platz am Empfänger wird freigegeben) und die neue gestartet. Mit **n** bleibt alles, wie es ist, und der Browser öffnet die laufende Version.
- Belegt ein **anderes Programm** den Port, erklärt das Skript das und nennt den Befehl für einen anderen Port, z. B. `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8081`.

### Projekt-Website und PDF ansehen

**Am einfachsten, wenn das Programm läuft:** im Browser **http://localhost:8080/doku** öffnen. Das Programm liefert dann die Projekt-Website selbst aus; das PDF gibt es unter http://localhost:8080/doku/Weltempfaenger_Projektdokumentation.pdf. Die englische Fassung steht unter **http://localhost:8080/doku/en/** (PDF: http://localhost:8080/doku/en/World_Receiver_Documentation.pdf); jede Fassung hat oben rechts einen Link zur anderen. Der Browser holt dabei immer den neuesten Stand.

**Ohne laufendes Programm:** die Website mit eigenem Skript starten:

```
cd ~/Weltempfaenger && ./website_starten.sh
```

Das Skript öffnet die Seite **http://localhost:8070** von selbst im Standardbrowser und zeigt im Terminal „Website läuft: http://localhost:8070 – dieses Fenster offen lassen. Beenden mit Strg+C.“. **Beenden:** im Terminalfenster **Strg + C** drücken; es erscheint nur „Website beendet.“ (keine Fehlermeldung).

- **Website starten, ohne dass sich der Browser öffnet**

  ```
  cd ~/Weltempfaenger && ./website_starten.sh --ohne-browser
  ```

- **Anderen Port verwenden (falls 8070 belegt ist)**

  ```
  cd ~/Weltempfaenger && ./website_starten.sh --port 8071
  ```

  (dann http://localhost:8071 öffnen)

- **Laufende Website ohne Rückfrage ersetzen**

  ```
  cd ~/Weltempfaenger && ./website_starten.sh --neu-starten
  ```


**Wenn die Website schon läuft:** Das Skript erkennt die eigene Website auf Port 8070 und fragt „Laufende Website beenden und neu starten? (j/n)“. Mit **n** bleibt sie, wie sie ist, und der Browser öffnet sie. Belegt ein anderes Programm den Port, nennt das Skript den Befehl für einen anderen Port.

### Was das Startskript Schritt für Schritt macht

Das Startskript `weltempfaenger_starten.sh` nimmt dir alle Vorbereitungen ab. Es arbeitet in dieser Reihenfolge:

1. **In den Projektordner wechseln.** Das Skript wechselt selbst in den Ordner, in dem es liegt. Deshalb funktioniert es auch, wenn man es mit vollem Pfad aus einem anderen Ordner aufruft.
2. **Python-Umgebung prüfen.** Fehlt `tools/venv/bin/python`, richtet das Skript eine eigene Python-Umgebung ein und installiert die Pakete aiohttp und numpy (einmalig, ca. 1 Minute, Internet nötig). Meldung: „Python-Umgebung fehlt – wird jetzt eingerichtet …“. Schlägt das fehl, steht dort „Einrichtung fehlgeschlagen (Paket python3-venv installiert?).“ – dann ist meist keine Internetverbindung da oder das Ubuntu-Paket `python3-venv` fehlt (`cd ~/Weltempfaenger && sudo apt install python3-venv`).
3. **Optionen lesen.** Erlaubt sind `--kein-browser`, `--port NUMMER`, `--neu-starten` und `--einstellungen DATEI`. Eine unbekannte Option bricht mit „Unbekannte Option: … (möglich: `--kein-browser`, `--port` NUMMER, `--neu-starten`)“ ab. Eine Portangabe, die keine Zahl ist, meldet „Ungültiger Port: … Bitte eine Zahl angeben, z. B. `--port` 8081.“
4. **Port prüfen.** Ist der Port (normal 8080) frei, geht es mit Schritt 6 weiter.
5. **Port belegt: wer ist es?** Das Skript fragt unter `http://127.0.0.1:8080/api/info` nach. Antwortet dort ein Weltempfänger, nennt er seine Prozessnummer (PID).
   - **Eigener Weltempfänger:** Frage „Laufende Version beenden und neu starten? (j/n)“. Mit **j** (auch J, ja, y) wird die alte Version sauber beendet. Reagiert sie nicht innerhalb von 10 Sekunden, wird sie hart beendet. Dabei wird der Platz am Empfänger freigegeben. Mit **n** (oder jeder anderen Antwort) bleibt die alte Version laufen, und der Browser öffnet sie.
   - **Weltempfänger, der nicht zu deinem Benutzer gehört** (oder dessen Prozess sich nicht finden lässt): Hinweis, ihn in seinem eigenen Terminalfenster mit Strg + C zu beenden, oder auf einem anderen Port zu starten. Das Skript endet dann.
   - **Ohne Terminal** (z. B. Aufruf aus einem anderen Programm, das keine Eingabe zulässt): Das Skript kann nicht fragen und antwortet selbst mit „n“. Für einen Neustart ohne Rückfrage gibt es `--neu-starten`.
   - **Fremdes Programm auf dem Port:** Meldung „Port 8080 ist von einem anderen Programm belegt (nicht vom Weltempfänger)“ mit dem fertigen Befehl für den nächsten Port.
6. **Browser öffnen.** Zwei Sekunden nach dem Start öffnet das Skript http://localhost:8080 im Standardbrowser (nicht bei `--kein-browser`).
7. **Server starten.** Der Server läuft im Terminalfenster, bis du **Strg + C** drückst.

**Beispiele zum Ausprobieren:**

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

Startet normal. Ein zweiter Aufruf in einem anderen Terminal zeigt die Frage „Laufende Version beenden und neu starten? (j/n)“. Mit **n** antworten: Es passiert nichts, der Browser öffnet die laufende Version.

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port abc
```

zeigt die Meldung „Ungültiger Port: …“ und startet nichts.

Eine Python-Fehlermeldung („OSError: [Errno 98] Address already in use“) erscheint nicht mehr, auch nicht, wenn `programm/server.py` direkt aufgerufen wird.

**Beim ersten Start** richtet das Skript bei Bedarf selbst die Python-Umgebung in `tools/venv` ein (ca. 1 Minute, Internet nötig). Danach startet es in wenigen Sekunden.

**Ton:** Browser erlauben Ton erst, nachdem man einmal in die Seite geklickt oder eine Taste gedrückt hat. Das erledigt in der Regel schon der Klick auf „Verbinden“.

## Windows 10 und 11 (Home und Pro)

Den Weltempfänger gibt es als **Windows-Paket** (ZIP-Datei, ca. 85 MB). Es läuft ab **Windows 10 Home (64 Bit)**, ebenso unter Windows 10/11 Pro und Enterprise, und braucht **keine Python-Installation**: Python ist im Paket eingebettet, ebenso die Dekoder für FT8/FT4 (decode_ft8.exe) und WSPR (wsprd.exe), die fertige Dokumentation (deutsch und englisch) und die F1-Anleitung. Die Bedienung im Browser ist genau dieselbe wie unter Linux.

**Installieren und starten:**

1. Die Datei `Weltempfaenger-Windows-1.6.0.zip` mit Rechtsklick → **Alle extrahieren…** an einen Ort entpacken, an dem du schreiben darfst, z. B. in „Dokumente“ oder auf den Desktop. Nicht direkt aus der ZIP-Datei heraus starten.
2. Im entpackten Ordner `Weltempfaenger` auf **„Weltempfaenger starten.bat“** doppelklicken. Es öffnet sich ein schwarzes Fenster („Weltempfänger 1.6.0 läuft: http://localhost:8080 …“) – **offen lassen** – und nach 2 Sekunden der Standardbrowser (z. B. Edge) mit dem Programm.
3. **Beenden:** im schwarzen Fenster **Strg + C** drücken oder das Fenster schließen.
4. Optional: **„Desktop-Verknuepfung anlegen.bat“** legt eine Verknüpfung „Weltempfaenger“ auf den Desktop. **„Website starten.bat“** zeigt die Projektdokumentation (wie `website_starten.sh`).

![Windows 10 Home (Test-VM): Edge zeigt den Weltempfänger, im Hintergrund das Fenster des Programms](bilder/win_vm_desktop.jpg)

![Das Programmfenster unter Windows: „Weltempfänger 1.6.0 läuft …“ – offen lassen, Beenden mit Strg + C](bilder/win_vm_konsole.jpg)

**Hinweise beim ersten Start:**

| Meldung | Bedeutung und was tun |
|---|---|
| „Der Computer wurde durch Windows geschützt“ (Microsoft Defender SmartScreen) | Erscheint bei Dateien aus dem Internet, die nicht mit einem gekauften Zertifikat signiert sind. Auf **„Weitere Informationen“** und dann **„Trotzdem ausführen“** klicken. Das Paket enthält nur das offene Programm, das offizielle Python von python.org und die selbst gebauten Dekoder. |
| Windows-Firewall fragt nach Netzwerkzugriff für „Python“ | Kommt normalerweise nicht, weil das Programm nur auf diesem Rechner erreichbar ist (localhost). Falls doch: „Zugriff zulassen“ für private Netzwerke genügt. |
| „Port 8080 ist von einem anderen Programm belegt“ | Mit anderem Port starten: in der Eingabeaufforderung im Ordner `"Weltempfaenger starten.bat" --port 8081`, dann http://localhost:8081 öffnen. |

**Optionen** (wie unter Linux) werden an die Startdatei angehängt, z. B. in der Eingabeaufforderung (cmd) im Paketordner: `"Weltempfaenger starten.bat" --kein-browser`, `--port 8081`, `--neu-starten`. Die Meldungen im Fenster sind deutsch, wenn Windows deutsch ist, sonst englisch.

**Einstellungen** (Standort, Speicherplätze, Design …) liegen im Paketordner unter `programm\daten\einstellungen.json`. Liegt der Ordner an einem schreibgeschützten Ort (z. B. `C:\Programme`), nimmt das Programm automatisch `%APPDATA%\Weltempfaenger`.

**Grenzen unter Windows:** keine. Alle 11 Funkarten, Morse mit Klartext, Aufnahme, alle 27 Designs und beide Sprachen funktionieren. Die Doku lässt sich unter Windows nicht neu bauen (dafür braucht es Linux mit pandoc); sie liegt fertig im Paket.

**Windows-Paket selbst bauen (auf Linux):**

```
cd ~/Weltempfaenger && tools/windows_dekoder_bauen.sh && tools/windows_paket_bauen.sh
```

Ergebnis: `dist/Weltempfaenger-Windows-<Version>.zip`. Die Dekoder baut `tools/windows_dekoder_bauen.sh` mit dem Windows-Cross-Compiler MinGW-w64 (`sudo apt install mingw-w64`). Auf GitHub baut und testet der Ablauf `.github/workflows/windows.yml` das Paket nach jedem Hochladen automatisch auf einem echten Windows-Rechner von GitHub; das fertige ZIP steht dann unter „Actions“ zum Herunterladen bereit und kann als „Release“ veröffentlicht werden.

## Erste Schritte in einer Minute

1. Programm starten (siehe oben).
2. Oben auf **⏻ Verbinden** klicken. Das Programm verbindet sich mit dem zuletzt genutzten Empfänger, beim ersten Mal mit DK0TE Friedrichshafen. Die Leuchte neben dem Empfängernamen wird grün.
3. Unten bei „Rundfunk“ auf **31 m** klicken. Im Wasserfall erscheinen viele helle Streifen: Das sind Sender.
4. In einen hellen Streifen klicken. Der Ton dieses Senders ist zu hören, darunter steht unter „Was läuft gerade?“, wer es vermutlich ist.
5. Mit dem großen Drehknopf, dem Mausrad oder den Pfeiltasten weiterdrehen.

## Der Bildschirm im Überblick

![Das Programm mit allen Bereichen (Design 1, verbunden mit DK0TE, 49-m-Band)](bilder/anl_gesamt.jpg)

Von oben nach unten (Anordnung der Designs 1–10; bei den Designs 11–27 liegen die Bereiche an anderen Stellen, siehe „Designs und Anordnungen“):

| Bereich | Inhalt |
|---|---|
| **Kopfleiste** | Programmname, verbundener Empfänger mit Statusleuchte, Uhren (UTC und Ortszeit), Knöpfe für Empfängerwahl, Verbinden/Trennen, Design, Hover-Hilfen und Anleitung |
| **Frontplatte** | Frequenzanzeige, S-Meter, Abstimmknopf mit Schrittweite, Tastenfeld |
| **Bedienreihe** | Betriebsart, Bandbreite, Lautstärke, Rauschsperre, Regelung (AGC), Aufnahme |
| **Bandtasten** | Rundfunkbänder, Amateurfunkbänder und Sonderdienste mit einem Klick |
| **Spektrum und Wasserfall** | Bild des Frequenzbereichs mit Senderbeschriftung, Zoom- und Kontrastreglern |
| **Unten links** | „Was läuft gerade?“: Sender laut Sendeplan |
| **Unten rechts** | Speicherplätze M1–M10 |
| **Rechte Leiste** | Auswahl **Auswertung**, Morse-Dekoder mit mitgeschriebenem Text und daneben „Klartext (Deutsch)“ mit der Übersetzung; nach Wahl einer anderen Funkart deren Text, Bilder oder Weltkarte. Unten **⧉ Kopieren** und **🗑 Löschen**. |
| **Statuszeile** | Meldungen, Fehler, Warnung vor Trennung wegen Inaktivität |

**Hover-Hilfen:** Bleibt der Mauszeiger kurz über einem Knopf, Regler oder Bereich stehen, erscheint ein gelber Infokasten. Er erklärt, wofür das Element da ist und was beim Klicken, Drehen, Schieben oder Ziehen passiert. Abschalten mit dem Schalter **Hilfen** oben rechts oder der Taste **H**. Die Einstellung wird gespeichert.

![Beispiel einer Hover-Hilfe am Bandbreitenregler](bilder/anl_tooltip.jpg)

**Hover-Hilfen Schritt für Schritt:**

1. Die Maus auf ein Bedienelement bewegen und kurz stillhalten. Der Infokasten erscheint neben dem Element.
2. Die erste Zeile ist fett: der Name des Elements. Darunter steht, was es tut und was beim Klicken, Drehen, Schieben oder Ziehen passiert, oft mit der passenden Taste.
3. Maus wegbewegen: Der Kasten verschwindet.
4. Abschalten: Schalter **Hilfen** in der Kopfleiste ausschalten oder Taste **H** drücken. Wieder einschalten genauso. Die Einstellung bleibt nach einem Neustart erhalten (in den Einstellungen des Auftraggebers sind sie derzeit **aus**).

Hover-Hilfen gibt es an jedem Element, auch an Dingen, die erst später erscheinen: an jeder Funkart und ihren Optionen (mit ausführlicher Erklärung des Verfahrens), an jedem Speicherplatz, an den Knöpfen der Hinweisleiste, an den Bildknöpfen und an jeder Spalte der Empfängerliste. Beim Überfahren der Einträge in **Sender wählen …** erscheinen Sendezeiten und Hinweise.

## Kopfleiste

| Element | Bedienung und Bedeutung |
|---|---|
| **Statusleuchte** | grau = nicht verbunden, gelb blinkend = verbindet gerade, grün = verbunden, rot = Fehler (Text in der Statuszeile) |
| **Empfängername** | Name und Ort des Empfängers, Zahl seiner Plätze und Zeitlimit für Inaktivität (z. B. „⏳ 30 min“). Klicken öffnet die Empfängerwahl. |
| **UTC / Ortszeit** | Alle Sendepläne sind in UTC angegeben. Deutsche Winterzeit = UTC + 1, Sommerzeit = UTC + 2. |
| **📡 Empfänger** | öffnet Weltkarte und Liste aller Empfänger (siehe Abschnitt „Empfänger wählen“) |
| **⏻ Verbinden / Trennen** | verbindet mit dem zuletzt gewählten Empfänger bzw. trennt. Beim Trennen wird der Platz am Empfänger sofort für andere frei. |
| **Design** | eine von 27 Gestaltungen wählen (Liste mit Nummern im Abschnitt „Designs und Anordnungen“, Bilder im Kapitel „Design-Auswahl für das Bedienfeld“). Die Wahl wird sofort übernommen und gespeichert. Lange Namen erscheinen im geschlossenen Knopf gekürzt (z. B. „22 · 1970er KW-Weltempfänger“, englisch „1 · Prof. com. receiver“); die aufgeklappte Liste zeigt immer den vollen Namen. |
| **DE / EN** | Sprache der Oberfläche: **DE** = Deutsch, **EN** = Englisch. Umgeschaltet werden alle Beschriftungen, Hover-Hilfen, Meldungen (auch die ⓘ Info), die Funkarten-Texte und die F1-Anleitung. Die Klartext-Spalte heißt im englischen Modus „Plain text (English)“ und erklärt Abkürzungen, Q-Gruppen, Rufzeichen und Länder auf Englisch; englische Klartextwörter werden dann nicht übersetzt. Zahlen erscheinen im englischen Modus mit Dezimalpunkt (7,025.80 kHz), Eingaben nehmen Komma und Punkt an. Empfangener Text (Morsezeichen, RTTY, NAVTEX …) und Sendernamen bleiben, wie sie gesendet werden. Die Wahl wird im Browser gespeichert. Beim ersten Start richtet sich die Sprache nach der Spracheinstellung des Browsers. Direkt öffnen: http://localhost:8080/?lang=en bzw. ?lang=de |
| **Hilfen** | Hover-Hilfen ein- und ausschalten (Taste H) |
| **❓ Anleitung** | diese Anleitung öffnen (Taste F1), Schließen mit Esc oder ✕ |
| **Hinweisleiste** (erscheint nur bei Bedarf oben in der Mitte) | meldet, dass der Empfänger gleich wegen Inaktivität trennt, dass gerade neu verbunden wird oder dass auf einen anderen Empfänger ausgewichen wurde. Sie enthält die passenden Knöpfe („Ich höre noch zu“, „▶ Weiterhören“, „Jetzt“, „Abbrechen“, „Zurück zu …“). Einzelheiten im Abschnitt „Verbindung halten: Zeitgrenzen und automatisches Neuverbinden“. |
| **Statuszeile** (ganz unten) | links die letzte Meldung des Programms (rot hinterlegt bei Fehlern), rechts ab 5 Minuten vor der Inaktivitätsgrenze der Hinweis „⚠ Trennung wegen Inaktivität in ca. 4 min – einfach kurz abstimmen“ |

## Frontplatte: Anzeige, S-Meter, Knopf, Tastenfeld

![Frontplatte mit Frequenzanzeige, S-Meter, Abstimmknopf und Tastenfeld](bilder/anl_front.jpg)

### Frequenzanzeige

Die große Zahl ist die eingestellte Frequenz in **Kilohertz (kHz)**, mit zwei Nachkommastellen (10 Hz genau). Beispiel: „6.070,00 kHz“ = 6,07 MHz. Führende Nullen sind blass dargestellt.

- **Mausrad über einer Ziffer:** dreht genau diese Stelle hoch oder herunter. Über der Tausenderstelle ändert sich die Frequenz also um 1000 kHz, über der ersten Nachkommastelle um 0,1 kHz (100 Hz).
- **Klick auf die obere Hälfte einer Ziffer:** Stelle +1. **Klick auf die untere Hälfte:** Stelle −1.

Darüber stehen: das **Band** (z. B. „49 m“ oder „AFU 40 m“ für Amateurfunk), die **Betriebsart**, die **Filterbreite** und die **Schrittweite**. Darunter steht der **Sender**, der laut Sendeplan gerade hier sendet (sofern bekannt).

### S-Meter

Zeigt die Signalstärke wie bei einem echten Empfänger: **S1** (kaum hörbar) bis **S9** (kräftig), darüber in dB (z. B. „S9+20“). Jede S-Stufe entspricht 6 dB. Der rote Bereich steht für sehr starke Signale. Darunter steht der Messwert in dBm (Leistung am Antenneneingang des fernen Empfängers). ![S-Meter mit aktiver Rauschsperre: gelber Punkt mit Beschriftung „Sperre S6“ und darunter die Zeile „Rauschsperre ab S6 (−91 dBm)“](bilder/anl_smeter_sperre.jpg){width=45%}

**Der gelbe Punkt an der Skala ist die Schwelle der Rauschsperre.** Er erscheint nur, wenn der Regler „Rauschsperre“ nicht ganz links auf „aus“ steht. Am Punkt steht zur Erklärung „Sperre S6“, und unter dem Messwert die Zeile **„Rauschsperre ab S6 (−91 dBm)“**. Steht der Zeiger links vom Punkt (Signal schwächer als die Schwelle), bleibt der Ton stumm, und die Zeile wechselt auf **„gesperrt – Signal unter Schwelle“**. Ist die Rauschsperre aus, bleiben Punkt und Zeile weg; der Platz für die Zeile bleibt reserviert, damit nichts springt. Steht der Punkt z. B. bei S6, hörst du nur Signale ab etwa S6. Zum Entfernen den Regler „Rauschsperre“ ganz nach links schieben.

### Abstimmknopf und Schrittweite

Der große Knopf funktioniert wie am Radio:

- **Ziehen:** Maustaste drücken, halten und im Kreis bewegen. Im Uhrzeigersinn steigt die Frequenz. Je 15° Drehung ändert sich die Frequenz um einen Schritt.
- **Mausrad über dem Knopf:** ein Schritt pro Raste.
- **Pfeiltasten** ← → (oder ↓ ↑): ein Schritt.

**Waagerechtes Abstimmrad** (seit Version 1.5.6) direkt unter dem Knopf. Ein liegendes Rändelrad, wie ein Daumenrad an einem Handfunkgerät:

![Abstimmknopf mit dem waagerechten Abstimmrad darunter und der Schrittwahl (Design 1)](bilder/anl_daumenrad.jpg){width=35%}

- **Ziehen nach rechts/links:** Frequenz höher/tiefer, ein Schritt je Rille (8 Bildpunkte).
- **Mausrad über dem Rad:** ein Schritt pro Raste.
- **Klick auf die linke bzw. rechte Hälfte:** ein Schritt tiefer bzw. höher.
- **Pfeiltasten** (wenn das Rad angeklickt ist): ein Schritt, **Bild ↑ / Bild ↓**: zehn Schritte.

**Knopf und Rad bewegen sich immer gemeinsam.** Egal womit du abstimmst, mit dem Knopf, dem Rad, den Tasten, dem Wasserfall oder dem Tastenfeld: Beide drehen sich um dieselbe Zahl von Schritten (am Knopf 15° je Schritt, am Rad eine Rille). Bei großen Sprüngen, etwa mit einer Bandtaste, drehen sie höchstens eine Umdrehung weit. Die Schrittweite gilt für beide.

Die **Schrittweite** (Auswahlfeld unter dem Knopf) bestimmt, um wie viel sich die Frequenz pro Schritt ändert:

| Schrittweite | Wofür |
|---|---|
| 10 Hz | Feinabstimmung bei Morsezeichen (CW) und SSB |
| 100 Hz | Amateurfunk, Seefunk, Wetterdienste in SSB |
| 1 kHz | allgemeines Suchen |
| 5 kHz | Kurzwellen-Rundfunk (Sender liegen im 5-kHz-Raster) |
| 9 kHz | Lang- und Mittelwelle in Europa (9-kHz-Raster) |
| 10 kHz | CB-Funk, Mittelwelle in Amerika |
| 100 kHz | schnelles Durchfahren |

Die Bandtasten stellen die passende Schrittweite automatisch ein.

### Tastenfeld

Frequenz direkt eintippen und mit **kHz** oder **MHz** abschließen:

- `6` `0` `7` `0` **kHz** → 6070 kHz
- `9` `,` `6` **MHz** → 9600 kHz
- `7` `7` `,` `5` **kHz** → 77,5 kHz (DCF77)
- **C** löscht die Eingabe.

Das geht auch mit der **Computertastatur**: Zahlen tippen (Komma oder Punkt für Nachkommastellen), **Enter** = kHz, **Rücktaste** löscht die letzte Ziffer. Wird eine Frequenz in einem bekannten Band eingegeben, stellt das Programm Betriebsart und Schrittweite passend ein.

## Bedienreihe

![Bedienreihe mit Betriebsart, Bandbreite, Lautstärke, Rauschsperre, Regelung und Aufnahme](bilder/anl_bedien.jpg)

### Betriebsart

Die Betriebsart legt fest, wie das Funksignal in Ton umgewandelt wird. Die falsche Betriebsart klingt verzerrt, piepsig oder wie „Donald Duck“.

| Betriebsart | Name | Wann verwenden | Taste |
|---|---|---|---|
| **AM** | Amplitudenmodulation | Rundfunk auf Lang-, Mittel- und Kurzwelle, Zeitzeichen WWV | A |
| **SAM** | Synchron-AM | wie AM, aber weniger Verzerrung, wenn der Sender schwankt (Schwund). Gut für weit entfernte Sender. | S |
| **LSB** | unteres Seitenband | Amateurfunk-Sprechfunk unter 10 MHz (160, 80, 40 m) | L |
| **USB** | oberes Seitenband | Amateurfunk über 10 MHz, Flug- und Seefunk, Wetterdienste (Fernschreiben, Fax), Zeitzeichen CHU | U |
| **CW** | Morsetelegrafie | Morsezeichen, Zeitzeichen DCF77. Ein Sender erklingt als Ton von ca. 500 Hz. | C |
| **FM** | Schmalband-FM | CB-Funk, 10-m-Amateurfunk-Relais. (Kein UKW-Radio, das braucht eigene Hardware.) | F |

### Bandbreite

Schieberegler für die Breite des Filters. **Breiter** klingt voller und natürlicher, lässt aber mehr Störungen von Nachbarsendern durch. **Schmaler** unterdrückt Störungen, klingt aber dumpfer. Der eingestellte Wert steht über dem Regler und in der Anzeige. Im Wasserfall zeigt ein heller Kasten genau den Bereich, den du hörst.

| Betriebsart | Regelbereich | Voreinstellung |
|---|---|---|
| AM, SAM | 2–12 kHz | 9,8 kHz |
| LSB, USB | 1,2–4 kHz | 2,7 kHz |
| CW | 100–1500 Hz | 500 Hz |
| FM | 6–16 kHz | 12 kHz |

Die Bandbreite wird für jede Betriebsart getrennt gespeichert.

### Lautstärke und Stumm

Schieberegler für die Lautstärke im Browser (0–100 %). Der Knopf 🔈 daneben (oder Taste **M**) schaltet stumm und wieder ein. Die Grundlautstärke regelt zusätzlich der Lautstärkeregler des Computers.

### Rauschsperre

Ganz links steht sie auf „aus“, dann ist immer Ton zu hören. Nach rechts geschoben wird der Ton stumm geschaltet, solange das Signal **schwächer** als die eingestellte Schwelle ist (Wert in dBm über dem Regler, gelber Punkt im S-Meter). So hört man bei Sprechfunk nur die Durchsagen und nicht das Rauschen dazwischen. **Tipp:** Erst in einer Pause ohne Sprache den Regler so weit schieben, bis das Rauschen gerade verstummt.

### Regelung (AGC und HF-Verstärkung)

Die **AGC** (automatische Verstärkungsregelung) gleicht laute und leise Sender aus und ist normalerweise eingeschaltet. Bei ausgeschalteter AGC wird der Regler **HF-Verstärkung** aktiv (0–120 dB). Damit lässt sich die Verstärkung von Hand einstellen, z. B. wenn starke Störimpulse die AGC „zuziehen“.

### Aufnahme

**● REC** startet eine Aufnahme dessen, was du hörst. **■ STOP** beendet sie. Die Datei landet als WAV im Download-Ordner des Browsers. Der Dateiname enthält Frequenz, Betriebsart, Datum und Uhrzeit, z. B. `Weltempfaenger_6070-00kHz_am_2026-12-04-22-30-00.wav`. Taste: **R**.

**Wichtig (§ 5 TDDDG):** Aufnehmen nur, was für die Allgemeinheit bestimmt ist: Rundfunk, Amateurfunk, Wetterdienste, Zeitzeichen. Nachrichten, die nicht für die Allgemeinheit bestimmt sind, dürfen weder aufgezeichnet noch weitergegeben werden. Das gilt auch beim Empfang über Internet-Empfänger.

## Bandtasten

![Bandtasten für Rundfunk, Amateurfunk und Sonderdienste](bilder/anl_baender.jpg)

Ein Klick auf eine Bandtaste springt in die Mitte des Bandes, stellt Betriebsart und Schrittweite ein und zoomt den Wasserfall so, dass das ganze Band zu sehen ist.

**Rundfunk:**

| Taste | Bereich | Hinweis |
|---|---|---|
| LW | 148,5–283,5 kHz | Langwelle, in Europa inzwischen fast leer |
| MW | 526,5–1606,5 kHz | Mittelwelle, tagsüber nur nahe Sender, nachts Sender aus ganz Europa (DX) |
| 120 m, 90 m, 60 m | 2,3–5,06 MHz | Tropenbänder, nachts |
| 75 m, 49 m, 41 m | 3,9–7,45 MHz | abends und nachts sehr belebt |
| 31 m, 25 m | 9,4–12,1 MHz | rund um die Uhr, abends am stärksten |
| 22 m, 19 m, 16 m, 15 m, 13 m, 11 m | 13,57–26,1 MHz | tagsüber, besonders bei hoher Sonnenaktivität |

**Amateurfunk:** Alle Tasten stellen 100 Hz Schrittweite ein. Die Betriebsart folgt der Gewohnheit der Funkamateure:

| Taste | Bereich | Betriebsart | Was dort typisch ist |
|---|---|---|---|
| 160 m | 1810–2000 kHz | LSB | nachts, Morse unten, Sprache oben; im Winter am besten |
| 80 m | 3500–3800 kHz | LSB | abends und nachts deutsche Runden in SSB, Morse 3500–3570 kHz |
| 60 m | 5351,5–5366,5 kHz | USB | kleines Band, international USB auch unter 10 MHz |
| 40 m | 7000–7200 kHz | LSB | rund um die Uhr Europa, Morse 7000–7040 kHz, FT8 auf 7074 kHz |
| 30 m | 10.100–10.150 kHz | CW | nur Morse und Digitalfunk, kein Sprechfunk |
| 20 m | 14.000–14.350 kHz | USB | tagsüber weltweit, das wichtigste Fernverbindungsband |
| 17 m | 18.068–18.168 kHz | USB | tagsüber |
| 15 m | 21.000–21.450 kHz | USB | tagsüber bei guter Sonnenaktivität |
| 12 m | 24.890–24.990 kHz | USB | tagsüber, stark abhängig von der Sonnenaktivität |
| 10 m | 28.000–29.700 kHz | USB | tagsüber, bei hoher Sonnenaktivität weltweit; oben FM-Relais (Taste F) |

Zwei Bänder tragen den gleichen Namen wie ein Rundfunkband (60 m und 15 m). Im Programm sind das zwei getrennte Tasten in den Gruppen „Rundfunk“ und „Amateurfunk“.

**Dienste:**

| Taste | Frequenz | Was ist zu hören |
|---|---|---|
| DCF77 | 77,5 kHz (CW) | deutsches Zeitzeichen: jede Sekunde ein kurzes Aussetzen des Tons, in Sekunde 59 eine Pause |
| WWV | 10.000 kHz (AM) | Zeitzeichen aus den USA mit Zeitansage jede Minute (englisch) |
| CHU | 7850 kHz (USB) | Zeitzeichen aus Kanada, Ansage englisch und französisch |
| RWM | 9996 kHz (USB) | russisches Zeitzeichen, Morse-Sekundenimpulse |
| Seewetter | 6180 kHz (AM) | Seewetterbericht des DWD aus Pinneberg, im Winter 06:00, 12:00, 16:00, 20:00 UTC |
| DWD RTTY | 11.039 kHz (USB) | Seewetter als Funkfernschreiben, klingt wie schnelles Zwitschern |
| Wetterfax | 7878,1 kHz (USB) | Wetterkarten als Funkfax, klingt wie gleichmäßiges Schaben |
| NAVTEX | 516,3 kHz (USB) | Seewarnungen als Fernschreiben auf 518 kHz |
| CB K9 | 27.065 kHz (AM) | CB-Funk-Notrufkanal |

## Spektrum und Wasserfall

![Spektrum (oben) und Wasserfall (unten) mit Senderbeschriftung](bilder/anl_wasserfall.jpg)

**So liest man das Bild:** Ganz oben die **Frequenzskala**. Rundfunkbänder sind gelblich, Amateurfunkbänder bläulich hinterlegt. Darunter das **Spektrum**: Die Kurve zeigt die Signalstärke über der Frequenz, jede Spitze ist ein Sender. Darunter der **Wasserfall**: Er zeigt den zeitlichen Verlauf, die neueste Zeile ist oben. Ein Rundfunksender ist ein gleichmäßiger heller Streifen, Morsezeichen sind gestrichelte Linien, Sprechfunk erscheint als kurze Flecken, Fernschreiben als zwei dünne parallele Linien.

**Markierungen:** Die **rote Linie** ist die eingestellte Frequenz. Der **helle Kasten** ist der Bereich, den du gerade hörst (Bandbreite). Die gelben **Senderbeschriftungen** zeigen, wer laut EiBi-Sendeplan jetzt auf dieser Frequenz sendet. Sie erscheinen, sobald der Ausschnitt schmaler als ca. 2 MHz ist, und lassen sich mit dem Schalter **Sender** abschalten.

**Bedienung mit der Maus:**

| Aktion | Wirkung |
|---|---|
| **Klicken** | auf diese Frequenz abstimmen. In AM und SAM wird auf das Raster der Schrittweite gerundet (z. B. 5 kHz auf Kurzwelle, 9 kHz auf Mittelwelle), damit du genau auf dem Sender landest. |
| **Doppelklick auf ein Signal** | hineinzoomen (3 Stufen) und **genau auf das Signal abstimmen**: Das Programm sucht die stärkste Spitze neben dem Mauszeiger. In CW und AM wird mittig abgestimmt, in LSB/USB so, dass ein Morseträger mit etwa 700 Hz zu hören ist. |
| **Mausrad** | **hinein- oder herauszoomen**, die Stelle unter der Maus bleibt stehen (seit Version 1.5.4; vorher Strg + Mausrad) |
| **Umschalt + Mausrad** | Frequenz in Schritten der Schrittweite ändern |
| **Strg + Mausrad** | fein abstimmen in 10-Hz-Schritten |
| **Ziehen** (Maustaste halten und seitlich bewegen) | Ausschnitt verschieben |
| **Umschalt + Ziehen** | Bereich aufziehen. Beim Loslassen wird genau dieser Bereich bildschirmfüllend gezeigt. |
| **Roten Abstimmstrich ziehen** | fein abstimmen (Mauszeiger wird ↔). Das Raster passt sich der Zoomstufe an: 10 Hz bei wenigen kHz Breite, 50 Hz, 100 Hz, 1 kHz bei breiter Anzeige. |
| Maus über dem Bild | Fadenkreuz-Linie mit der Frequenz unter dem Mauszeiger |

**So positionierst du das Fadenkreuz genau:** Mit dem Mausrad über dem Signal hineinzoomen, bis die Spur breit genug ist. Dann entweder doppelt auf das Signal klicken oder den roten Strich mit der Maus darauf ziehen. Zum Schluss mit Strg + Mausrad in 10-Hz-Schritten nachstellen.

![Gezoomt auf 40 m (Zoom 8, 117 kHz breit): einzelne Morsesignale als Spuren](bilder/anl_wf_zoom8.jpg)

![Höchste Zoomstufe des Empfängers (hier 11, 14,6 kHz breit) mit Skala im 200-Hz-Raster; der Kontrast wird automatisch angepasst](bilder/anl_wf_zoommax.jpg)

**Viele Sender auf engem Raum:** Passen nicht alle Senderbeschriftungen in die vier Zeilen, steht rechts „+12 weitere – zum Einzeln-Anzeigen hineinzoomen“. Beim Hineinzoomen erscheinen sie einzeln.

**Knöpfe und Regler darüber:**

| Element | Wirkung |
|---|---|
| **－ / ＋** | Ausschnitt doppelt so breit bzw. halb so breit (Tasten − und +) |
| **0–30 MHz** | ganzer Empfangsbereich |
| **Band** | passend auf das aktuelle Band zoomen |
| Bereichsangabe | von–bis-Frequenz, Breite des Ausschnitts und **Zoomstufe** (z. B. „Zoom 11/11“). Die höchste Stufe hängt vom Empfänger ab: DK0TE schafft 11 (14,6 kHz breit), andere bis 14 (1,8 kHz breit). Bei feinem Zoom zeigt die Skala Striche bis 10 Hz. |
| **Boden** | Kontrast: Unterhalb dieser Stärke bleibt das Bild dunkel. Nach rechts = Rauschen verschwindet, aber auch schwache Signale. **Nach jedem Zoomwechsel stellt das Programm Boden und Spitze selbst passend ein**; bei hohem Zoom liegt das Rauschen viel tiefer, ohne Anpassung bliebe das Bild schwarz. Danach kannst du von Hand nachregeln. |
| **Spitze** | Kontrast: Ab dieser Stärke erscheint die hellste Farbe. Nach links = schwache Signale werden heller. |
| **Tempo** | wie schnell der Wasserfall läuft (1–4). Langsamer schont die Internetleitung des Empfängers. |
| **Sender** | Senderbeschriftung ein/aus |

Läuft die eingestellte Frequenz aus dem sichtbaren Ausschnitt heraus, wird der Ausschnitt automatisch nachgeführt.

## Was läuft gerade?

![Unten links „Was läuft gerade?“, rechts die Speicherplätze](bilder/anl_unten.jpg)

Die Liste zeigt, was laut **EiBi-Sendeplan** im Moment ausgestrahlt wird. EiBi ist eine frei verfügbare, regelmäßig aktualisierte Liste aller Kurzwellensender. Das Programm lädt sie automatisch (höchstens einmal pro Woche) und filtert nach Uhrzeit, Wochentag und Gültigkeitsdatum.

- Reiter **Auf der Frequenz:** Sender im Bereich ±5 kHz um die Einstellung.
- Reiter **Im Band:** alle Sender, die jetzt im aktuellen Band senden. Gut, um zu sehen, was es zu entdecken gibt.
- Je Zeile: Frequenz, Sendezeit in UTC, Sendername, Sprache, Land, Zielgebiet.
- **Klick auf eine Zeile:** genau diese Frequenz einstellen.

**Hinweis:** Sendepläne ändern sich, und viele Sender stehen nicht in der Liste (Amateurfunk, Wetterdienste, kurzfristige Sendungen). Was tatsächlich zu hören ist, kann abweichen. Steht in der Liste „Jammer“ oder „Firedrake“, handelt es sich um Störsender, die andere Programme unhörbar machen sollen.

## Speicherplätze

Zehn Speicherplätze **M1–M10** funktionieren wie die Stationstasten eines Radios. Ab Werk sind sie mit Beispielen belegt (Zeitzeichen, DWD-Seewetter, Amateurfunk, Mittelwelle).

| Aktion | Wirkung |
|---|---|
| **Klick auf einen Platz** | gespeicherte Frequenz und Betriebsart einstellen |
| **Umschalt + Klick** oder **✎** | aktuelle Einstellung auf diesen Platz speichern. Es öffnet sich ein Fenster für den Namen (Vorschlag: Sender aus „Was läuft gerade?“). Enter oder „Speichern“ bestätigt. |
| **🗑** | Platz leeren |

Die Speicherplätze bleiben auch nach einem Neustart erhalten (Datei `programm/daten/einstellungen.json`).

**Ab Werk belegt** (lässt sich jederzeit überschreiben):

| Platz | Name | Frequenz | Betriebsart |
|---|---|---|---|
| M1 | DCF77 Zeitzeichen (Mainflingen) | 77,5 kHz | CW |
| M2 | WWV Zeitzeichen (USA) | 10.000 kHz | AM |
| M3 | CHU Zeitzeichen (Kanada) | 7850 kHz | USB |
| M4 | DWD Seewetter (Sprache) | 6180 kHz | AM |
| M5 | DWD Seewetter RTTY (DDH) | 11.039 kHz | USB |
| M6 | DWD Wetterfax (DDK3) | 7878,1 kHz | USB |
| M7 | Kurzwelle 49-m-Band | 6070 kHz | AM |
| M8 | Amateurfunk 40 m (LSB) | 7150 kHz | LSB |
| M9 | Amateurfunk 20 m (USB) | 14.200 kHz | USB |
| M10 | Mittelwelle nachts (DX) | 1440 kHz | AM |

**Schritt für Schritt: einen Sender speichern**

1. Den Sender einstellen, z. B. 6070 kHz AM.
2. Bei gedrückter **Umschalttaste** auf einen Speicherplatz klicken (oder auf **✎** daneben). Ein Klick auf einen **leeren** Platz öffnet das Fenster auch ohne Umschalttaste.
3. Im Fenster steht als Name der Sender aus „Was läuft gerade?“ oder, wenn keiner bekannt ist, Frequenz und Betriebsart (z. B. „6.070,00 kHz AM“). Darunter: „Wird gespeichert: 6.070,00 kHz, AM.“ Namen bei Bedarf ändern (höchstens 40 Zeichen).
4. **Enter** oder **Speichern**. Die Statuszeile meldet „Auf M7 gespeichert.“

**Gut zu wissen:** Gespeichert werden Frequenz und Betriebsart, nicht die Bandbreite. Beim Abrufen stellt das Programm die zum Band passende Schrittweite ein und zoomt den Wasserfall so, dass die Umgebung des Senders gut zu sehen ist. Der Speicherplatz, dessen Frequenz und Betriebsart gerade eingestellt sind, bekommt einen Leuchtrahmen. Esc oder ✕ schließt das Fenster, ohne zu speichern.

## Morse-Dekoder

![Morse-Dekoder (links) und Klartext (rechts) mit einer echten Aufnahme von DK0TE (40 m, CW): Jedes Wort ist eine Zeile, das neueste steht ganz oben. Das Rufzeichen HA8SIS kam in zwei Teilen an und wurde nachträglich zusammengesetzt.](bilder/anl_morse.jpg){width=55%}

Die senkrechte Leiste am Rand übersetzt Morsezeichen automatisch in Text. Du musst dafür nichts einschalten: Sobald das Programm Morsezeichen erkennt, erscheint der Text.

| Element | Bedeutung |
|---|---|
| **Statusleuchte** | grün „Morse erkannt“ = Text wird mitgeschrieben. Gelb „sucht Morsezeichen …“ = ein Signal ist da, aber (noch) nicht als Morse erkannt. Grau = kein auswertbares Signal, nicht verbunden, Betriebsart FM oder Dekoder aus. |
| **WpM** | Morsetempo in Wörtern pro Minute (wird nur bei erkanntem Morse angezeigt). 12 WpM ist gemächlich, 25 WpM flott, über 35 WpM sehr schnell. |
| **Hz** | Tonhöhe des erkannten Morsetons im Lautsprecher. In AM/SAM steht hier „AM“, weil dort die Signalstärke statt des Tons ausgewertet wird. |
| **dB** | Abstand des Signals zum Rauschen. Ab etwa 10 dB gut auswertbar, ab 20 dB sehr sicher. |
| **Textfeld** | Der übersetzte Text. **Jedes erkannte Wort steht in einer eigenen Zeile, das neueste immer GANZ OBEN.** Die oberste Zeile ist farbig hinterlegt und hat eine blinkende Schreibmarke ▌, solange das Wort noch entsteht. Ist es fertig (Wortpause), bleibt es als fertige Zeile stehen, und das nächste Wort erscheint darüber. Über jedem Wort stehen klein die Uhrzeit (UTC) und die Frequenz in kHz. Eine kräftige Linie mit ▲ (z. B. „▲ 01:25:47 UTC · 7.040,00 kHz · CW“) markiert den **Beginn eines Abschnitts**: Die Wörter darüber gehören dazu. Ein neuer Abschnitt beginnt, sobald du Frequenz oder Betriebsart änderst, und nach einer Sendepause von mehr als 4 Sekunden (meist sendet dann die Gegenstation). Die Leiste bleibt oben, solange du nicht selbst nach unten blätterst. Blätterst du nach unten, erscheint oben der Knopf **„▲ neue Meldungen“**: ein Klick springt wieder nach oben. Zeichen in spitzen Klammern sind Betriebszeichen, z. B. `<SK>` = Ende der Verbindung. Eine Tonfolge, die kein gültiges Zeichen ergibt, erscheint als Punkt-Strich-Muster, z. B. „[·−−·−]“. |
| **Auto** | Ein = der Dekoder läuft immer mit (empfohlen). Aus = keine Auswertung. Die Einstellung wird gespeichert. |
| **⧉ Kopieren** (neben 🗑 Löschen) | kopiert den ganzen Text in die Zwischenablage, z. B. für ein Logbuch. Beim Kopieren steht der Text in **zeitlicher Reihenfolge (älteste Zeile zuerst)**, je Abschnitt eine Kopfzeile mit Uhrzeit und Frequenz, darunter die Wörter. So lässt er sich normal von oben nach unten lesen. |
| **🗑 Löschen** | leert die Leiste |

**Wie die Erkennung funktioniert:** In den Betriebsarten **CW, LSB und USB** sucht das Programm im Ton nach einer gleichbleibenden Tonhöhe zwischen 250 und 1500 Hz und misst, wann sie ein- und ausgeschaltet wird. In **AM und SAM** wertet es stattdessen die Signalstärke aus. Damit lassen sich langsame Kennungen von Funkfeuern lesen, die einen Träger ein- und ausschalten. Das Tempo stellt sich automatisch ein (getestet von 8 bis 40 WpM). Text erscheint erst, wenn die Zeichen eindeutig nach Morse aussehen: zwei klar getrennte Längen für Punkt und Strich (ungefähr 1 : 3) und dazu passende Pausen. So erscheint bei Sprache, Rauschen oder Datensignalen kein Unsinn. In FM wird nicht ausgewertet.

**Tipps für die beste Erkennung (seit Version 1.5.8):**

- Der Dekoder filtert **selbst schmal** (etwa 75 Hz um jeden Morseton) und verfolgt bis zu **vier Sender getrennt**, auch wenn du in LSB/USB mit 2,7 kHz hörst. Ausgegeben wird immer **ein** Sender. Gewechselt wird erst, wenn dieser 0,9 s schweigt und ein anderer sendet (Wechselverkehr) oder wenn ein deutlich stärkerer dauerhaft kommt.
- Der Text erscheint **wortweise**, etwa eine halbe Sekunde nach jedem Wort. Unsichere Wörter (zu schwach, unregelmäßig, nur „E E T I“) werden zurückgehalten statt als Zeichensalat gezeigt.
- Bei sehr vielen gleich starken Sendern (Contest am Wochenende) hilft weiterhin die Taste **CW** mit schmalem Filter, oder ein Doppelklick im Wasserfall genau auf die gewünschte Spur.
- Rauschsperre auf „aus“ lassen, sonst fehlen leise Zeichen.
- Sehr schwache Stationen mit starkem Schwund bleiben schwierig; dann lieber einen näheren Empfänger wählen.

**Grenzen:** Wie jeder automatische Dekoder liest er bei schwachen, schwankenden oder von Hand ungleichmäßig gegebenen Zeichen nicht fehlerfrei. Wortabstände werden manchmal verschluckt (z. B. „73GD“ statt „73 GD“). Stören sich zwei Morsesender auf fast gleicher Frequenz, entsteht Zeichensalat. Dann die Bandbreite verringern oder genauer auf einen der beiden abstimmen.

**Regeln:** Das Abhörverbot nach § 5 TDDDG gilt auch für dekodierte Inhalte. Erlaubt sind Amateurfunk, Baken, Zeitzeichen und Kennungen von Rundfunksendern und Funkfeuern. Mitgeschriebener Text aus Nachrichten, die nicht für die Allgemeinheit bestimmt sind, darf weder gespeichert noch weitergegeben werden.

## Klartext (Deutsch)

![Morse-Dekoder (links) und Klartext (rechts): Abschnitte (Linie mit ▲), neueste Zeile oben. Wort und Übersetzung stehen jeweils auf gleicher Höhe.](bilder/anl_klartext.jpg){width=55%}

Funkverkehr in Morse besteht fast nur aus Abkürzungen. Die Leiste **Klartext (Deutsch)** neben dem Morse-Dekoder übersetzt den mitgeschriebenen Text Wort für Wort. **Zu jeder Morsezeile gehört genau eine Klartext-Zeile**: gleiche Uhrzeit, gleiche Reihenfolge, gleiche Höhe. Stehen die beiden Leisten nebeneinander, liegen Wort und Übersetzung genau auf einer Linie und blättern gemeinsam. Auch hier steht **das neueste Wort ganz oben**. Solange ein Wort noch entsteht, zeigt die Klartext-Zeile „…“.

| Was | Beispiel | Klartext |
|---|---|---|
| Abkürzungen (über 460, aus 12 Quellen) | CQ, DE, K, 73, TU, FB, OM, PSE, UR, ES | Allgemeiner Anruf an alle Stationen, hier ist / von, bitte kommen, viele Grüße, danke, ausgezeichnet, Funkfreund, bitte, dein, und |
| Q-Gruppen (60) | QTH, QRZ?, QSB, QRM, QSL, QRP | Mein Standort ist …, Wer ruft mich?, Schwund, Störungen durch andere Sender, Bestätigung, kleine Leistung. Mit „?“ als Frage, ohne als Aussage. |
| Rufzeichen mit Herkunft (4862 Präfixe aus cty.dat) | OH3YR, RW7K, R9ABC, DL1ABC/P, EA8/DK0TE | Funkamateur aus Finnland, aus Russland, aus Russland (asiatischer Teil), aus Deutschland (tragbar), von den Kanarischen Inseln |
| Rapporte | 599, 579, 5NN | Lesbarkeit (1–5), Stärke (1–9), Ton (1–9), z. B. „perfekt lesbar, sehr stark, reiner Ton“. N steht in Rapporten für 9, T für 0. |
| Zahlen, Leistung, Locator | 1430, 100W, JO51 | evtl. Uhrzeit 14:30 UTC, 100 Watt, Standort-Planquadrat |
| Zusammengelaufene Wörter | 73GDDXESGL | wird zerlegt in 73 GD DX ES GL, mit Hinweis „Wortabstände ergänzt“ |
| **Kennungen auf dieser Frequenz** (neu) | FHA auf 473 kHz, 4U1UN auf 14.100 kHz, OK0EU | Funkfeuer (NDB) Friedrichshafen, Deutschland, ca. … km entfernt · Bake des NCDXF-Bakennetzes · Kennung laut Sendeplan EiBi |
| **Englische Wörter** (neu, über 15.000) | WEATHER, SUNNY, ANTENNA, HOPE | englisch „weather“ = Wetter, sonnig, Antenne, hoffe(n) |
| **Deutsche Wörter** (neu, 15.000 häufigste) | GUTE NACHT | deutsches Wort „gute“, „nacht“ (Umlaute werden in Morse als AE, OE, UE gegeben) |
| **Morse-Ähnlichkeit** (neu) | ein Wort mit verrutschten Zeichengrenzen | vielleicht „TNX“ (gleiche Punkt-Strich-Folge, Zeichengrenzen verrutscht): danke |

**Darstellung:** Das Originalwort steht fett links, dahinter die Übersetzung. Rufzeichen und Kennungen haben einen Strich am Rand. Wird ein Rufzeichen nachträglich zusammengesetzt (z. B. kamen „U A 4 A N V“ als sechs einzelne Wörter an), dann steht die Übersetzung in der Zeile des ersten Teils, und die übrigen Zeilen zeigen „↳ gehört zu UA4ANV“. Die Zeilen werden dabei an Ort und Stelle ersetzt, die Reihenfolge bleibt.

Wörter, die nicht im Wörterbuch stehen, werden eingeordnet statt nur markiert:

| Einordnung | Darstellung | Beispiel |
|---|---|---|
| Rufzeichen | „Funkamateur aus …“ (Land aus der vollständigen Präfixliste cty.dat) | UA4ANV = Russland (europäischer Teil) |
| auseinandergerissenes Rufzeichen | wird wieder zusammengesetzt | „U A 4 A N V“ → UA4ANV |
| zusammengelaufene Wörter | werden zerlegt | 73GDDXESGL → 73 GD DX ES GL |
| Vorname oder Ortsname | „Vorname“, „Ortsname oder Klartextwort“ | PETER, BERLIN |
| englisches oder deutsches Wort | Übersetzung aus dem Wörterbuch | NICE = schön, nett |
| ähnliches bekanntes Wort | „vielleicht …“ mit Begründung, kursiv | |
| aussprechbares unbekanntes Wort | „unbekanntes Wort – vermutlich Name, Ort oder Lesefehler“, gepunktet unterstrichen | |
| Lesefehler des Dekoders | durchgestrichen, „vermutlich Lesefehler“ | HALFSQ |
| ungültige Tonfolge | „ungültige Zeichenfolge … vermutlich Störung; gemeint war vielleicht: …“ | [·−−·−] → J, P, Q, 1 |
| Störung | „unleserlich / Störung“ | E E E |

**DX-Cluster-Abgleich:** Über der Klartext-Liste steht, welche Rufzeichen laut öffentlichem DX-Cluster (HamQTH) in den letzten Minuten auf ±1,5 kHz um deine Frequenz gemeldet wurden, z. B. „DX-Cluster: UA4ANV (Russland) 7025,8 kHz, 00:35 UTC“. Passt ein gelesenes Bruchstück bis auf ein Zeichen zu einem dieser Rufzeichen, steht dort „vermutlich UA4ANV … (laut DX-Cluster-Spot)“. Die Liste wird höchstens einmal pro Minute abgefragt. Es werden keine Daten von dir übertragen.

**Warum bleiben trotzdem unbekannte Wörter?** Die Wörterbücher übersetzen alles, was tatsächlich gesendet wurde: Abkürzungen, Q-Gruppen, Rufzeichen, Kennungen, englische und deutsche Wörter. Was danach übrig bleibt, sind fast immer **Lesefehler des Dekoders**, also Zeichen, die so nie gesendet wurden (z. B. „HALFSQ“). Dafür kann es keine Übersetzung geben. Die Ähnlichkeitssuche schlägt nur dann ein Wort vor, wenn der Treffer eindeutig ist. Beispiel aus einem Mitschnitt des Auftraggebers vom 05.12.2026 (7005 kHz, LSB, 2,7 kHz breit, mehrere Sender gleichzeitig): 197 Einträge. Davon sind 111 übersetzt (Abkürzungen, Q-Gruppen, Rufzeichen, Rapporte, Zahlen, englische und deutsche Wörter), 15 als Teil eines zusammengesetzten Rufzeichens erkannt, 25 als Störung, 3 mit „vielleicht“ gedeutet, 6 als unbekanntes Wort und 37 als Lesefehler eingeordnet. Vorher stand bei 58 % „nicht im Wörterbuch“, diese Meldung gibt es nicht mehr. Abhilfe ist sauberer Empfang: Taste **CW** (schmales Filter) und genau auf einen Sender abstimmen.

**Woher kommen die Übersetzungen?**

| Quelle | Inhalt | Lizenz |
|---|---|---|
| eigenes CW-Wörterbuch aus 12 Quellen | 461 Abkürzungen, 60 Q-Gruppen, 32 Betriebszeichen | eigene Zusammenstellung |
| cty.dat (country-files.com) | 4862 Rufzeichen-Präfixe und 2784 Einzelrufzeichen mit Land | frei nutzbar |
| Ding-Wörterbuch der TU Chemnitz | Englisch–Deutsch, davon die 15.757 häufigsten englischen Wörter | GPL 2 oder neuer |
| FrequencyWords (Hermit Dave) | Häufigkeitslisten Englisch und Deutsch (welche Wörter häufig sind) | CC-BY-SA 4.0 |
| OurAirports navaids.csv | 6746 Funkfeuer (NDB) weltweit mit Kennung, Frequenz, Ort | gemeinfrei |
| NCDXF-Bakennetz | 18 Baken auf 14.100, 18.110, 21.150, 24.930, 28.200 kHz | – |
| EiBi-Sendeplan | Kennungen von Sendern auf der eingestellten Frequenz | frei nutzbar |
| HamQTH DX-Cluster | aktuell gemeldete Rufzeichen auf der Frequenz | öffentlich |

Die Wörterbücher liegen im Programmordner und arbeiten offline. Neu bauen (z. B. nach einem Update der Quellen in `programm/daten/quellen`):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/daten_bauen.py
```

**Schalter:** „Klartext“ blendet die Leiste ein oder aus. Ist sie aus, wird der Bereich am Rand schmaler. „Störungen aus“ blendet Wörter, die nur aus verstümmelten Zeichen bestehen, in **beiden** Leisten aus (damit die Zeilen zueinander passen). Beim Kopieren sind sie weiterhin enthalten. Beide Einstellungen werden gespeichert.

**Datenschutz:** Die Übersetzung arbeitet vollständig offline mit den Wörterbüchern im Programmordner. Kein mitgeschriebener Text wird ins Internet geschickt. Nur die eingestellte Frequenz verlässt die Oberfläche: Sie geht an den Weltempfänger-Server auf deinem eigenen Rechner (um Kennungen nachzuschlagen) und, im Amateurfunk, an den öffentlichen DX-Cluster.

**Reverse Beacon Network (RBN):** Das RBN wird nicht genutzt. Es setzt ein eigenes Rufzeichen voraus, und der Auftraggeber hat keines (Stand 05.12.2026). Der Abgleich läuft deshalb über den öffentlichen DX-Cluster von HamQTH.

## Weitere Funkarten auswerten (RTTY, NAVTEX, Wetterfax, SSTV, PSK31, FT8, FT4, WSPR, DCF77, NCDXF-Baken, DRM)

Seit Version 1.5 wertet der Weltempfänger außer Morse weitere Funkarten aus, heute elf (FT8 und FT4 getrennt gezählt). Alle gelten nach § 5 TDDDG als unbedenklich, denn sie sind für die Allgemeinheit oder für Funkamateure bestimmt. Flugzeug- und Schiffsdatenfunk (HFDL, ACARS, ALE, DSC) sind bewusst nicht dabei.

**Bedienung, für alle Funkarten gleich:**

1. In der Randleiste oben die Liste **Auswertung** öffnen (dort steht zunächst „Morse (CW) mit Klartext“) und eine Funkart wählen. Die Leiste heißt jetzt wie die Funkart.
2. Darunter erscheint **„Sender wählen …“**: die Senderliste dieser Funkart mit Frequenz. Ein Klick stellt **Frequenz, Betriebsart und Filter** passend ein. Beim Überfahren eines Eintrags stehen Sendezeiten und Hinweise. „(RW)“ heißt: Referenzwert, nicht sicher geprüft. Im Zweifel im Wasserfall nachsehen.
3. Je nach Funkart gibt es kleine **Optionen**, z. B. Baud oder Shift bei RTTY. „Auto“ erkennt fast immer alles selbst. Die Optionen werden gespeichert.
4. Statusleuchte und drei Messwerte zeigen, ob ein Signal erkannt ist. Grün heißt: Es wird gelesen.
5. Die Ausgabe:
   - **Text-Funkarten** (RTTY, NAVTEX, PSK31, DCF77, DRM): Jede Zeile steht einzeln in der linken Spalte, **die neueste ganz oben**, die entstehende mit Schreibmarke ▌. Rechts daneben, auf gleicher Höhe, steht die **Erklärung auf Deutsch**: Abkürzungen, Rufzeichen mit Land, englische Wörter, bei NAVTEX die Art der Meldung.
   - **Bild-Funkarten** (Wetterfax, SSTV): Die Bilder entstehen rechts Zeile für Zeile, das neueste Bild steht oben. **⤢ Groß** zeigt ein Bild in voller Größe, **💾 Speichern** legt es als PNG-Datei in den Download-Ordner.
   - **Karten-Funkarten** (FT8, FT4, WSPR, NCDXF-Baken): Links steht die Liste der gehörten Stationen (neueste oben, mit Erklärung), rechts eine **Weltkarte**. Die Farbe zeigt die Signalstärke, die Punkte der letzten Auswertung sind größer. **⤢ Groß** öffnet die Karte bildschirmfüllend.
6. **⧉ Kopieren** kopiert die Textzeilen in zeitlicher Reihenfolge. **🗑 Löschen** leert die Anzeige. Zurück zum Morse-Dekoder geht es mit „Auswertung → Morse“.

Die Wahl der Auswertung wird gespeichert. Beim nächsten Start ist sie wieder eingestellt.

| Funkart | Was man bekommt | Wo die Auswertung läuft | Getestet mit |
|---|---|---|---|
| RTTY | Fernschreibtext, z. B. Seewetter des DWD | im Browser | echten DWD-Aufnahmen 7646 und 10.100,8 kHz, fast fehlerfrei |
| NAVTEX | Seewarnungen und Wetter als Text, Kopf auf Deutsch erklärt | im Browser | echter Abendsendung von Pinneberg (Seewetterbericht Deutsche Bucht lesbar) |
| Wetterfax | Wetterkarten als Bild | im Browser | siehe Kapitel „Tests und Prüfliste“ |
| SSTV | Farbbilder von Funkamateuren | im Browser | siehe Kapitel „Tests und Prüfliste“ |
| PSK31 | Tastatur-Gespräche der Funkamateure | im Browser | echtem Gespräch auf 14.070 kHz |
| FT8 / FT4 | Stationsliste + Weltkarte | im Programm-Server (ft8_lib) | echter FT8-Minute: 60 Stationen |
| WSPR | Bakenliste + Weltkarte | im Programm-Server (wsprd) | echter Aufnahme: 10 Baken |
| DCF77 | Uhrzeit, Datum, Abweichung der PC-Uhr | im Browser | echter Aufnahme 77,5 kHz |
| NCDXF-Baken | welche der 18 Baken gerade zu hören sind, Karte | im Browser | echter Aufnahme 14.100 kHz |
| DRM | digitaler Rundfunk: Ton, Sendername, Text | im Empfänger (KiwiSDR) | Start und Status live; Ton abends |

### So empfängst du den Seewetterbericht des DWD (RTTY)

![RTTY live: der Deutsche Wetterdienst (DDK2) auf 4583 kHz, abends, links der Text (neueste Zeile oben), rechts die Erklärung](bilder/anl_rtty.jpg){width=50%}

1. Verbinden, z. B. mit DK0TE.
2. **Auswertung → RTTY (Funkfernschreiben)**.
3. **Sender wählen → DWD Pinneberg (DDH7) · 7.646 kHz**. Das Programm stellt USB und 7645,0 kHz ein; die beiden Töne liegen dann bei etwa 775 und 1225 Hz. Tagsüber geht auch **DWD Pinneberg (DDK9) · 10.100,8 kHz**, nachts **DWD Pinneberg (DDK2) · 4.583 kHz**.
4. Optionen auf **Auto** lassen. Nach etwa 5 Sekunden zeigt die Leiste „50 Bd · 450 Hz“ und den Text, z. B. „TAURUS-W (35.7N 30.0E) SST: 20 C … SA 5. 12Z: E 3-4 1 M“. SST ist die Wassertemperatur, „E 3-4“ heißt Wind aus Ost mit Stärke 3–4 Beaufort, „1 M“ eine Wellenhöhe von 1 Meter.
5. Funkamateure senden RTTY meist mit 45,45 Bd und 170 Hz, z. B. **Amateurfunk 20 m (14080–14090 kHz) · 14.080 kHz**, vor allem bei Wettbewerben am Wochenende.

### So empfängst du NAVTEX (Warnungen für die Schifffahrt)

1. **Auswertung → NAVTEX**.
2. Sender wählen: **Pinneberg – Kennung S · 518 kHz** (englisch) oder **Pinneberg – Kennung L · 490 kHz** (deutsch). Jeder Sender hat feste 10-Minuten-Fenster alle 4 Stunden. Pinneberg S sendet ab 03:00, 07:00, 11:00, 15:00, 19:00 und 23:00 UTC, Pinneberg L ab 01:50, 05:50, 09:50, 13:50, 17:50 und 21:50 UTC. Die Zeiten stehen im Hinweis jedes Eintrags.
3. Jede Meldung beginnt mit „ZCZC SA12“. Rechts steht dann z. B. „Sender S (Pinneberg) · Navigationswarnung · Nr. 12“. Sie endet mit „NNNN“. **Tagsüber kommt auf 518 und 490 kHz in Süddeutschland meist gar nichts an**, auch Pinneberg nicht. Abends klappt es: Am 05.12.2026 um 19:00 UTC war der Seewetterbericht für die Deutsche Bucht gut lesbar („WEATHERFORECAST FOR GERMAN BIGHT … WIND: SOUTH 3 TO 4 …“).

### So empfängst du Wetterkarten (Wetterfax)

1. **Auswertung → Wetterfax (HF-Fax)**.
2. Sender wählen: **DWD Pinneberg (DDK3) · 7.880 kHz** tagsüber, **DWD Pinneberg (DDH3) · 3.855 kHz** nachts, **DWD Pinneberg (DDK6) · 13.882,5 kHz** mittags. Das Programm stellt die Frequenz 1,9 kHz tiefer in USB ein; Schwarz liegt dann bei 1500 Hz, Weiß bei 2300 Hz.
3. Eine Karte beginnt mit einem Startton und einem Phasing-Signal. Das Programm erkennt beides und beginnt dann automatisch ein neues Bild. Eine Karte dauert bei 120 Zeilen pro Minute etwa 10–20 Minuten. Schaltet man mitten in eine Sendung, **Start: sofort beginnen** wählen.
4. Läuft das Bild schräg, gleicht **Schrägkorrektur: automatisch** das aus. Sonst von Hand mit den ppm-Werten nachstellen.
5. Fertige Karten mit **💾 Speichern** sichern.

### So empfängst du SSTV-Bilder von Funkamateuren

1. **Auswertung → SSTV (Bildfunk)**, **Sender wählen → SSTV 20 m (Hauptfrequenz) · 14.230 kHz**. Am Wochenende ist dort tagsüber am meisten los.
2. Am Anfang jedes Bildes steht eine kurze Kennung (VIS). Das Programm erkennt daran den Modus (z. B. Scottie 1, Martin 1, PD 120) und baut das Bild Zeile für Zeile auf. Ein Bild dauert je nach Modus 36 Sekunden bis 4 Minuten.

### So liest du PSK31-Gespräche mit

1. **Auswertung → PSK31**, **Sender wählen → PSK31 20 m · 14.070 kHz**.
2. Im Wasserfall sieht man mehrere schmale Spuren. Mit **Signale: nur das stärkste** wird nur ein Signal gelesen. Mit **mehrere gleichzeitig** steht vor jeder Zeile die Tonhöhe, z. B. „[1503 Hz] QTH: GARWOLIN“.
3. Rechts stehen die Erklärungen, z. B. QTH = Mein Standort ist …, BTU = zurück zu dir, PSE = bitte, KN = bitte kommen.

### So siehst du, wer gerade auf FT8 funkt (Weltkarte)

![FT8 live auf 14.074 kHz: links die Stationen mit Erklärung, rechts die Weltkarte](bilder/anl_ft8.jpg){width=50%}

1. **Auswertung → FT8**, **Sender wählen → 20 m FT8 · 14.074 kHz** (tagsüber) oder **40 m FT8 · 7.074 kHz** (abends).
2. FT8 sendet in Zeitschlitzen von 15 Sekunden. Der Wert „bis Schlitz“ zählt bis zur nächsten Auswertung herunter. Danach erscheinen alle gelesenen Stationen auf einmal: links als Liste, z. B. „−12 dB · +1,2 kHz · CQ DL1ABC JN48“ mit Erklärung „Allgemeiner Anruf von DL1ABC (Deutschland), Locator JN48, ca. 310 km“, rechts als Punkte auf der Karte.
3. **FT4** funktioniert genauso mit 7,5-Sekunden-Schlitzen, z. B. auf 14.080 kHz.
4. **Die PC-Uhr muss auf etwa 1 Sekunde genau gehen.** Unter Ubuntu ist das mit der automatischen Zeit (NTP) normalerweise erfüllt.

### So siehst du die Ausbreitung mit WSPR

1. **Auswertung → WSPR**, **Sender wählen → 20 m WSPR · 14.095,6 kHz**.
2. Ausgewertet wird alle 2 Minuten, jeweils zur geraden Minute plus knapp 2 Minuten. Jede Bake meldet Rufzeichen, Locator und Sendeleistung (z. B. 37 dBm = 5 W). Die Karte zeigt, wohin das Band gerade reicht.

### So stellst du die Uhrzeit mit DCF77 fest

1. **Auswertung → Zeitzeichen DCF77**, **Sender wählen → DCF77 Mainflingen · 77,5 kHz**. Das Programm stellt 76,5 kHz USB ein; der Träger ist dann als 1000-Hz-Ton zu hören, mit einem kurzen Absinken jede Sekunde.
2. Nach 1–2 Minuten (eine volle Minute muss einmal vollständig empfangen worden sein) erscheint z. B. „DCF77: Samstag, 05.12.2026, 12:29 MEZ – Abweichung der PC-Uhr: −0,2 s“. Die Abweichung enthält die Laufzeit über das Internet und ist deshalb nur auf einige Zehntelsekunden genau.

### So siehst du, welche Weltgegenden gerade erreichbar sind (NCDXF-Baken)

1. **Auswertung → NCDXF-Bakennetz**, Band wählen, z. B. **NCDXF-Baken 20 m · 14.100 kHz**.
2. 18 Baken auf allen Kontinenten senden reihum je 10 Sekunden: erst das Rufzeichen, dann vier Striche mit 100 W, 10 W, 1 W und 0,1 W. Der Status zeigt, wer jetzt sendet und wer als Nächstes kommt. Nach jedem Fenster steht in der Liste z. B. „OH2B Finnland: gehört, 23 dB, bis 0,1 W“. Auf der Karte ist die Bake dann farbig, nicht gehörte Baken bleiben grau. Nach 3 Minuten hat man ein vollständiges Bild des Bandes.

### So hörst du digitalen Kurzwellenrundfunk (DRM)

1. **Auswertung → DRM**. Die Senderliste enthält z. B. **Radio Rumänien Int. (Deutsch) · 6.110 kHz** (19–20 UTC) und **Radio France Internationale · 9.565 kHz** (22–23 UTC). DRM-Sender senden meist nur zu bestimmten Zeiten, am ehesten abends.
2. Nach der Wahl startet das Programm den DRM-Dekoder **im Empfänger** (KiwiSDR mit DRM-Erweiterung, z. B. DK0TE). Der Ton kommt bereits fertig dekodiert. Links stehen Sendername, Bitrate, Textnachrichten und die Empfangsqualität (SNR, „Qualität %“). Für Ton braucht DRM etwa 12–15 dB.
3. **Rücksicht:** Pro Empfänger kann nur eine Person gleichzeitig DRM nutzen, und solange DRM läuft, nimmt der Empfänger weniger weitere Hörer an. Das Programm beendet DRM deshalb **nach 15 Minuten automatisch**. Zum Weiterhören den Sender erneut wählen.

### Die Randleiste im Funkart-Betrieb

Sobald in **Auswertung** etwas anderes als „Morse (CW) mit Klartext“ gewählt ist, ändert sich die Randleiste:

| Bereich | Morse-Betrieb | Funkart-Betrieb |
|---|---|---|
| Titel der linken Spalte | „Morse-Dekoder“ | Name der Funkart, z. B. „RTTY (Funkfernschreiben)“ |
| Titel der rechten Spalte | „Klartext (Deutsch)“ | „Erklärung (Deutsch)“ bei Text-Funkarten, „Bilder“ bei Wetterfax und SSTV, „Karte“ bei FT8, FT4, WSPR und NCDXF-Baken |
| unter der Auswahl | nichts | Liste **Sender wählen …** und die **Optionen** der Funkart |
| drei Messwerte | WpM, Hz, dB | je nach Funkart (Tabelle unten) |
| Schalter unten | Auto, Klartext, Störungen aus | ausgeblendet (sie gelten nur für Morse); **⧉ Kopieren** und **🗑 Löschen** bleiben |
| DX-Cluster-Zeile | sichtbar | ausgeblendet |

Der Morse-Dekoder ruht, solange eine andere Funkart gewählt ist. Zurück geht es mit **Auswertung → Morse (CW) mit Klartext**. Mit der Wahl der Funkart ändert sich noch nichts am Empfang. Erst ein Eintrag aus **Sender wählen …** stellt Frequenz, Betriebsart und Filterbreite ein. Die Statuszeile meldet dann z. B. „RTTY (Funkfernschreiben): DWD Pinneberg (DDH7), 7.646,0 kHz eingestellt (USB, Einstellfrequenz 7.645,00 kHz). Sendezeiten: rund um die Uhr (RW)“.

**Nennfrequenz und Einstellfrequenz:** Bei Text- und Bild-Funkarten liegt die eingestellte Frequenz (Einstellfrequenz) absichtlich etwas unter der Sendefrequenz (Nennfrequenz). Nur so liegen die Töne des Signals mitten im hörbaren Bereich, wo der Dekoder sie erwartet. Ein Beispiel: Der Wetterfax-Sender DDK3 sendet auf 7880 kHz, das Programm stellt 7878,1 kHz USB ein. Weiß liegt dann bei 2300 Hz, Schwarz bei 1500 Hz. Wer von Hand nachstimmt, verschiebt diese Töne.

**Kopieren und Löschen:**

- **⧉ Kopieren** legt alle Textzeilen der linken Spalte in die Zwischenablage, in zeitlicher Reihenfolge (älteste zuerst). Die Statuszeile bestätigt das mit dem Namen der Funkart, z. B. „RTTY-Text (älteste Zeile zuerst) in die Zwischenablage kopiert.“; ist noch nichts da, steht dort „Noch kein RTTY-Text vorhanden.“ Lässt der Browser keinen Zugriff auf die Zwischenablage zu, markiert das Programm stattdessen den sichtbaren Text der Funkart-Spalte und meldet „Text ist markiert – mit Strg+C kopieren.“ Mit Strg + V lassen sie sich in einen Texteditor oder ein Logbuch einfügen. Bei Bild-Funkarten enthält die Kopie die Meldungszeilen (z. B. „Wetterkarte fertig (14:20 UTC, 1809 × 1200 Pixel, 10:00 min)“ oder „SSTV-Bild Martin 1 empfangen …“), nicht die Bilder; die Bilder werden mit **💾 Speichern** gesichert.
- **🗑 Löschen** leert Textzeilen, Bilder und Kartenpunkte der aktuellen Funkart. Die Einstellungen bleiben.
- Blättert man in einer Spalte nach unten, erscheint oben **▲ neue Meldungen**. Ein Klick springt in beiden Spalten wieder nach oben zum Neuesten.

**Knöpfe an Bildern (Wetterfax, SSTV):** Unter jedem Bild stehen drei Knöpfe:

| Knopf | Wirkung |
|---|---|
| **⤢ Groß** | zeigt das Bild bildschirmfüllend in einem eigenen Fenster. Schließen mit ✕ oder Esc. |
| **💾 Speichern** | legt das Bild als PNG-Datei im Download-Ordner ab, Dateiname z. B. `weltempfaenger_fax_2026-12-05-14-20-00.png` |
| **⟳ Drehen** | dreht das Bild um 90° im Uhrzeigersinn. Der DWD sendet viele Karten hochkant; nach einmal Drehen steht die Beschriftung richtig. Die Drehung gilt auch für „Groß“ und „Speichern“. |

**Karte (FT8, FT4, WSPR, NCDXF):** Die Weltkarte zeigt jede gehörte Station als Punkt. Ein Klick auf einen Punkt nennt Rufzeichen, Land und Signalstärke. Mausrad zoomt, Ziehen verschiebt. **⤢ Groß** öffnet die Karte bildschirmfüllend. Ohne Internetverbindung zum Kartendienst steht dort „Karte nicht verfügbar“; die Liste links funktioniert trotzdem.

### Referenz: alle Funkarten im Detail

Die folgenden Tabellen enthalten **alle** Einträge der Senderlisten, Optionen und Messwerte, wie sie im Programm stehen. Alle Zeiten in UTC. „(RW)“ = Referenzwert, nicht sicher geprüft.

#### RTTY (Funkfernschreiben)

Zwei Töne („Mark“ und „Space“) wechseln im Takt der Zeichen. Klingt wie schnelles, gleichmäßiges Zwitschern. Ausgabe: fortlaufender Text, rechts die deutsche Erklärung. Läuft im Browser.

| Messwert | Bedeutung |
|---|---|
| Bd | erkannte Geschwindigkeit in Baud (45,45, 50 oder 75) |
| Shift Hz | gemessener Abstand der beiden Töne |
| dB | Abstand des Signals zum Rauschen |

| Option | Werte | Wofür |
|---|---|---|
| Baud | Auto, 45,45, 50, 75 | 45,45 = Amateurfunk, 50 = DWD, 75 = selten. Auto probiert alle gleichzeitig. |
| Shift | Auto, 85, 170, 425, 450, 850 Hz | 170 Hz = Amateurfunk, 450 Hz = DWD Kurzwelle, 85 Hz = DWD Langwelle |
| Polarität | Auto, normal, umgekehrt | welcher Ton „1“ bedeutet. Bei Zeichensalat trotz guter Töne umschalten. |
| Leerz.→Buchst. | aus, an | USOS: nach Leerzeichen zurück auf Buchstaben. „an“, wenn in Rufzeichen Ziffern statt Buchstaben erscheinen. Für den DWD „aus“. |

| Sender | Nennfrequenz | Einstellfrequenz (USB) | Hinweis |
|---|---|---|---|
| DWD Pinneberg (DDK9) | 10.100,8 kHz | 10.099,8 kHz | 50 Bd, 450 Hz, rund um die Uhr (RW) |
| DWD Pinneberg (DDH7) | 7646 kHz | 7645,0 kHz | 50 Bd, 450 Hz, rund um die Uhr (RW), **bestes Beispiel** |
| DWD Pinneberg (DDK2) | 4583 kHz | 4582,0 kHz | 50 Bd, 450 Hz, nachts (RW) |
| DWD Pinneberg (DDH47) | 147,3 kHz | 146,3 kHz | Langwelle, 50 Bd, 85 Hz (RW) |
| DWD Pinneberg (DDH9) | 11.039 kHz | 11.038,0 kHz | 50 Bd, 450 Hz (RW) |
| DWD Pinneberg (DDH8) | 14.467,3 kHz | 14.466,3 kHz | 50 Bd, 450 Hz (RW) |
| Amateurfunk 20 m | 14.080 und 14.085 kHz | gleich | 45,45 Bd, 170 Hz, tagsüber, Wettbewerbe am Wochenende |
| Amateurfunk 40 m | 7040 kHz | gleich | abends und nachts |
| Amateurfunk 80 m | 3580 kHz | gleich | abends und nachts |

**Grenzen:** Text erscheint erst, wenn der Zeichentakt sicher erkannt ist; bei Rauschen bleibt die Anzeige leer. Es gibt nur Großbuchstaben, denn RTTY kennt keine Kleinbuchstaben.

#### NAVTEX (Seefunk-Warnungen)

Fernschreiben mit 100 Baud und 170 Hz Shift (SITOR-B). Jedes Zeichen wird zweimal gesendet, damit kurze Störungen nichts kosten. Nicht lesbare Zeichen erscheinen als „_“. Läuft im Browser. Keine Optionen.

| Messwert | Bedeutung |
|---|---|
| Bd | Geschwindigkeit (100) |
| Shift Hz | Tonabstand (170) |
| dB | Abstand zum Rauschen |

**Aufbau einer Meldung:** „ZCZC“ + vier Zeichen (B1 = Kennbuchstabe des Senders, B2 = Art der Meldung, B3B4 = laufende Nummer) … Text … „NNNN“. Die rechte Spalte erklärt den Kopf, z. B. „Sender S (Pinneberg) · Navigationswarnung · Nr. 12“.

| B2 | Art der Meldung |
|---|---|
| A | Navigationswarnung |
| B | Wetterwarnung (Sturm-/Starkwindwarnung) |
| C | Eisbericht |
| D | Such- und Rettungsinformation, Piraterie-Warnung (wird immer angezeigt) |
| E | Wettervorhersage (Seewetterbericht) |
| F | Lotsendienst-Meldung |
| G | AIS-Meldung (früher Decca) |
| H | LORAN-Meldung |
| J | Satellitennavigation (GNSS/GPS) |
| K | andere elektronische Navigationshilfen |
| L | Navigationswarnung (Ergänzung zu A, z. B. Bohrinseln) |
| T | Testmeldung (RW) |
| V, W, X, Y | Sondermeldungen (national festgelegt) |
| Z | keine Meldungen vorhanden (QRU) |

**Senderliste** (Einstellfrequenz jeweils 1,7 kHz tiefer in USB, also 516,3 kHz bzw. 488,3 kHz). Jeder Sender hat feste 10-Minuten-Fenster: Kennbuchstabe A beginnt um 00:00, B um 00:10 … X um 03:50 UTC, danach wiederholt alle 4 Stunden.

| Kennung | Station | Frequenz | Gebiet und Sprache | Sendefenster (UTC, je 10 Minuten) |
|---|---|---|---|---|
| S | Pinneberg (Deutschland) | 518 kHz | Deutsche Bucht, Nordsee – englisch | 03:00, 07:00, 11:00, 15:00, 19:00, 23:00 |
| L | Pinneberg (Deutschland) | 490 kHz | Deutsche Bucht, Nord- und Ostsee – deutsch | 01:50, 05:50, 09:50, 13:50, 17:50, 21:50 |
| E | Niton (England) | 518 kHz | Ärmelkanal, englisch (RW) | 00:40, 04:40, 08:40, 12:40, 16:40, 20:40 |
| K | Niton (England) | 518 kHz | Ärmelkanal Süd/Frankreich-Küste, englisch (RW) | 01:40, 05:40, 09:40, 13:40, 17:40, 21:40 |
| I | Niton (England) | 490 kHz | Ärmelkanal, Zusatzdienst (Wetter/Inshore), englisch (RW) | 01:20, 05:20, 09:20, 13:20, 17:20, 21:20 |
| G | Cullercoats (England) | 518 kHz | Nordsee West, englisch (RW) | 01:00, 05:00, 09:00, 13:00, 17:00, 21:00 |
| U | Cullercoats (England) | 490 kHz | Nordsee West, Zusatzdienst, englisch (RW) | 03:20, 07:20, 11:20, 15:20, 19:20, 23:20 |
| O | Portpatrick (Schottland) | 518 kHz | Irische See, Westschottland, englisch (RW) | 02:20, 06:20, 10:20, 14:20, 18:20, 22:20 |
| C | Portpatrick (Schottland) | 490 kHz | Irische See, Zusatzdienst, englisch (RW) | 00:20, 04:20, 08:20, 12:20, 16:20, 20:20 |
| P | Den Helder (Niederlande) | 518 kHz | Niederländische Küste, englisch (RW) | 02:30, 06:30, 10:30, 14:30, 18:30, 22:30 |
| M | Oostende (Belgien) | 518 kHz | Belgische Küste, südliche Nordsee, englisch (RW) | 02:00, 06:00, 10:00, 14:00, 18:00, 22:00 |
| T | Oostende (Belgien) | 518 kHz | Belgische Küste, Zusatzsendungen, englisch (RW) | 03:10, 07:10, 11:10, 15:10, 19:10, 23:10 |
| Q | Malin Head (Irland) | 518 kHz | Nordirland/Irische Nordküste, englisch (RW) | 02:40, 06:40, 10:40, 14:40, 18:40, 22:40 |
| W | Valentia (Irland) | 518 kHz | Irische Süd-/Westküste, englisch (RW) | 03:40, 07:40, 11:40, 15:40, 19:40, 23:40 |
| A | Corsen (Frankreich) | 518 kHz | Bretagne, Biskaya, englisch (RW) | 00:00, 04:00, 08:00, 12:00, 16:00, 20:00 |
| E | Corsen (Frankreich) | 490 kHz | Bretagne, französisch (RW) | 00:40, 04:40, 08:40, 12:40, 16:40, 20:40 |
| L | Rogaland (Norwegen) | 518 kHz | Südnorwegen, englisch (RW) | 01:50, 05:50, 09:50, 13:50, 17:50, 21:50 |
| N | Ørlandet (Norwegen) | 518 kHz | Mittelnorwegen, englisch (RW) | 02:10, 06:10, 10:10, 14:10, 18:10, 22:10 |
| B | Bodø (Norwegen) | 518 kHz | Nordnorwegen, englisch (RW) | 00:10, 04:10, 08:10, 12:10, 16:10, 20:10 |
| V | Vardø (Norwegen) | 518 kHz | Barentssee, englisch (RW) | 03:30, 07:30, 11:30, 15:30, 19:30, 23:30 |
| J | Gislövshammar (Schweden) | 518 kHz | Südliche Ostsee, englisch (RW) | 01:30, 05:30, 09:30, 13:30, 17:30, 21:30 |
| I | Grimeton (Schweden) | 518 kHz | Kattegat, Skagerrak, englisch (RW) | 01:20, 05:20, 09:20, 13:20, 17:20, 21:20 |
| H | Bjuröklubb (Schweden) | 518 kHz | Bottnischer Meerbusen, englisch (RW) | 01:10, 05:10, 09:10, 13:10, 17:10, 21:10 |
| U | Tallinn (Estland) | 518 kHz | Finnischer Meerbusen, englisch (RW) | 03:20, 07:20, 11:20, 15:20, 19:20, 23:20 |
| R | Reykjavík (Island) | 518 kHz | Island, englisch (RW) | 02:50, 06:50, 10:50, 14:50, 18:50, 22:50 |
| D | A Coruña (Spanien) | 518 kHz | Nordwestspanien, englisch (RW) | 00:30, 04:30, 08:30, 12:30, 16:30, 20:30 |

#### Wetterfax (HF-Fax)

Wetterkarten als Tonfolge: 1500 Hz = Schwarz, 2300 Hz = Weiß, meist 120 Zeilen pro Minute (2 Zeilen pro Sekunde). Klingt wie gleichmäßiges Schaben. Vor jeder Karte kommen Startton (schnarrend) und Phasing-Signal, danach die Karte (10–20 Minuten), am Ende ein Stoppton. Läuft im Browser.

| Messwert | Bedeutung |
|---|---|
| Z/min | Zeilen pro Minute (meist 120) |
| Hz | gemessene mittlere Tonhöhe |
| dB | Abstand zum Rauschen |

| Option | Werte | Wofür |
|---|---|---|
| Start | automatisch (Startton/Phasing), sofort beginnen | automatisch: neues Bild erst nach Startton oder Phasing, damit keine Bilder aus Rauschen entstehen. „sofort“: wenn man mitten in eine Karte schaltet (der linke Rand liegt dann zufällig im Bild). |
| Zeilen/min | 120, 60, 90, 240, automatisch | fast alle Dienste und der DWD: 120. „automatisch“ misst den Wert am Phasing. |
| IOC | 576, 288 | Auflösung. Üblich 576 (1809 Pixel breit). Der Startton verrät den Wert (300 Hz = 576, 675 Hz = 288) und stellt um. |
| Breite | volle Breite, 1200 Pixel, 900 Pixel | kleinere Bilder brauchen weniger Speicher, feine Schrift wird unschärfer |
| Schrägkorrektur | automatisch (Phasing), −200 … +200 ppm | gleicht die Uhrabweichung des Empfängers aus. Läuft die Karte schräg nach rechts unten oder links unten, einen festen Wert probieren. |
| Zeilenanfang | wie Phasing, +¼, +½, +¾ Zeile | verschiebt den linken Rand, wenn eine Karte seitlich „zerschnitten“ erscheint. Gilt ab der nächsten Karte. |

| Sender | Nennfrequenz | Einstellfrequenz (USB) | Hinweis |
|---|---|---|---|
| DWD Pinneberg (DDH3) | 3855 kHz | 3853,1 kHz | Nord-/Ostsee/Atlantik, nachts am besten |
| DWD Pinneberg (DDK3) | 7880 kHz | 7878,1 kHz | tagsüber gut, **bestes Beispiel** |
| DWD Pinneberg (DDK6) | 13.882,5 kHz | 13.880,6 kHz | tagsüber |
| Northwood GYA (RW) | 2618,5 / 4610 / 8040 / 11.086,5 kHz | jeweils 1,9 kHz tiefer | britische Marine, Atlantik-Karten |
| Athen SVJ4 (RW) | 4481 / 8105 kHz | jeweils 1,9 kHz tiefer | griechischer Wetterdienst, Mittelmeer |
| Murmansk RBW41 (RW) | 6445,5 kHz | 6443,6 kHz | russischer Wetterdienst, Nordmeer |

**Meldungen in der linken Spalte:** „Wetterfax: Startton erkannt (IOC 576) – warte auf Phasing“, „Wetterfax-Empfang beginnt: 120 Zeilen/min, IOC 576, 1809 Pixel breit – Start durch …“, „Wetterkarte fertig (… UTC, … Pixel, … min)“.

#### SSTV (Bildfunk der Funkamateure)

Standbilder (oft Fotos mit Rufzeichen) als Tonfolge: 1500 Hz Schwarz bis 2300 Hz Weiß, kurze 1200-Hz-Impulse am Zeilenanfang. Vor jedem Bild kommt die VIS-Kennung (kurzes Trillern), die das Verfahren verrät. Läuft im Browser.

| Messwert | Bedeutung |
|---|---|
| Modus | erkanntes Verfahren, z. B. „S1“ (Scottie 1) |
| Hz | gemessene Tonhöhe |
| dB | Abstand zum Rauschen |

| Option | Werte | Wofür |
|---|---|---|
| Start | automatisch (VIS), sofort beginnen | automatisch: Bild nur nach sicher erkannter VIS-Kennung. „sofort“: wenn man mitten in ein Bild schaltet. |
| Modus | automatisch, Martin 1, Martin 2, Scottie 1, Scottie 2, Scottie DX, Robot 36, Robot 72, PD 50, PD 90, PD 120, PD 160, PD 180, PD 240 | nur bei „sofort beginnen“ wichtig. Steht er auf „automatisch“, misst das Programm einige Sekunden den Zeilentakt; findet es keinen, meldet es nach 30 s „kein Zeilentakt gefunden – bitte Modus von Hand wählen“. |
| Schrägkorrektur | automatisch, aus | richtet schräge Bilder gerade aus (das bisher Empfangene wird neu gezeichnet) |

| Sender | Frequenz (USB) | Hinweis |
|---|---|---|
| SSTV 20 m (Hauptfrequenz) | 14.230 kHz | weltweit meistgenutzt, tagsüber, am Wochenende am meisten, **bestes Beispiel** |
| SSTV 20 m (Ausweich) | 14.233 kHz | neben 14.230 |
| SSTV 15 m | 21.340 kHz | bei guter Ausbreitung |
| SSTV 10 m | 28.680 kHz | nur bei offenem 10-m-Band |
| SSTV 40 m | 7171 kHz | Europa, abends |
| SSTV 80 m | 3730 kHz | Deutschland und Nachbarländer, abends |

**Grenze:** SSTV-Bilder der Internationalen Raumstation ISS kommen auf 145,800 MHz FM. Das liegt außerhalb von 0–30 MHz und ist mit Internet-KiwiSDRs nicht empfangbar.

#### PSK31 (Tastatur-Funk)

Ein schmaler, nur 31 Hz breiter Ton, dessen Schwingung 31,25-mal pro Sekunde weiterläuft oder umklappt (Phasensprung). Funkamateure tippen damit Texte in Echtzeit. Im Wasserfall: feine senkrechte Doppelspuren. Läuft im Browser.

| Messwert | Bedeutung |
|---|---|
| Ton Hz | Tonhöhe des gelesenen Signals |
| Abstand dB | Abstand zum Rauschen |
| Güte % | wie sauber die Phasensprünge genau 180° betragen; je höher, desto sicherer die Erkennung |

| Option | Werte | Wofür |
|---|---|---|
| Tonfrequenz | Automatisch, 500, 700, 800, 1000, 1200, 1500, 2000 Hz | Automatisch: das stärkste Signal. Fester Wert: nur das Signal bei dieser Tonhöhe (±40 Hz), praktisch bei mehreren Funkern. |
| Signale | nur das stärkste, mehrere gleichzeitig | „mehrere“: bis zu sechs Signale parallel; jede Zeile beginnt mit der Tonhöhe, z. B. „[1250 Hz]“ |

| Sender | Frequenz (USB) | Hinweis |
|---|---|---|
| PSK31 20 m | 14.070 kHz | meistbenutzt, tagsüber weltweit, **bestes Beispiel** |
| PSK31 40 m | 7040 kHz | abends und nachts, Europa |
| PSK31 80 m | 3580 kHz | abends und nachts, Deutschland und Nachbarländer |
| PSK31 30 m | 10.142 kHz | tags und nachts |
| PSK31 15 m | 21.070 kHz | tagsüber bei guten Bedingungen |
| PSK31 10 m | 28.120 kHz | tagsüber, nur bei guten Bedingungen |

#### Zeitzeichen DCF77

Langwellensender bei Frankfurt (77,5 kHz, 50 kW), nach dem sich Funkuhren stellen. Jede Sekunde wird der Träger kurz leiser (0,1 s = Bit 0, 0,2 s = Bit 1), in Sekunde 59 nicht (Minutenmarke). Läuft im Browser. Keine Optionen. Einziger Eintrag in der Senderliste: **DCF77 Mainflingen · 77,5 kHz**, Einstellfrequenz 76,5 kHz USB (der Träger klingt dann als 1000-Hz-Ton).

| Messwert | Bedeutung |
|---|---|
| Ton Hz | Tonhöhe des Trägers (soll 1000 sein) |
| Absenkung % | wie stark der Träger in jeder Sekunde absinkt |
| Sekunde | aktuelle Sekunde der DCF77-Minute (0–58) |

Nach 1–2 Minuten erscheint Datum, Uhrzeit, Zeitzone (MEZ/MESZ) und die Abweichung der PC-Uhr. Die Abweichung enthält die Laufzeit über Empfänger und Internet (meist einige Zehntelsekunden). Am besten nachts oder mit einem Empfänger in Mitteleuropa.

#### DRM (Digitalradio Kurzwelle)

Digitaler Rundfunk: im Wasserfall ein scharf begrenzter, etwa 10 kHz breiter „Block“. **Dekodiert wird im KiwiSDR selbst**, nicht auf deinem Rechner. Deshalb geht DRM nur bei Empfängern mit DRM-Erweiterung (z. B. DK0TE). Betriebsart AM mit ±5 kHz Filter wird automatisch gesetzt.

| Messwert | Bedeutung |
|---|---|
| SNR dB | Signal-Rausch-Abstand. Ton ab etwa 12–15 dB. |
| kbit/s | Datenrate des Tons |
| Qualität % | Empfangsqualität laut DRM-Dekoder des KiwiSDR; ab 70 % leuchtet die Statusleuchte grün |

| Option | Werte | Wofür |
|---|---|---|
| Programm | 1, 2, 3, 4 | ein DRM-Sender kann bis zu vier Programme tragen; meist gibt es nur 1 |
| Testaufnahme | aus, Kuwait, Delhi | spielt eine im KiwiSDR eingebaute DRM-Aufnahme ab (Kuwait 15.110 kHz, All India Radio 828 kHz), um DRM ohne laufenden Sender auszuprobieren. Nicht jeder Betreiber hat sie installiert. Danach wieder „aus“. |

| Sender | Frequenz | Sendezeit (UTC) |
|---|---|---|
| Radio Rumänien Int. (Deutsch) | 6110 kHz | täglich 19:00–20:00 |
| Radio Rumänien Int. (Englisch) | 9570 kHz | täglich 18:00–19:00 |
| Radio Rumänien Int. (Französisch) | 9720 kHz | täglich 17:00–18:00 |
| Radio Rumänien Int. (Italienisch) | 5955 kHz | täglich 19:00–19:30 |
| Radio France Internationale | 9565 kHz | täglich 22:00–23:00 |
| Radio France Internationale (Ostafrika) | 13.740 kHz | täglich 22:00–23:00 |
| Music 4 Joy (Nauen) | 7225 / 9810 / 13.650 kHz | Di und Do 18:30–19:30 / 20:00–21:00 / 13:00–14:00 |
| Sender Waldheim / Radio SE-TA2 | 6195 kHz | unregelmäßig, meist 09:00–14:00 (RW) |
| funklust (Erlangen) | 15.785 kHz | laut EiBi rund um die Uhr, sehr schwach (RW) |
| Trans World Radio (Usbekistan) | 12.105 kHz | Sa 12:00–13:00, nur über Empfänger im Osten |

**Mögliche Meldungen beim Start:** „DRM-Dekoder des Empfängers gestartet.“ – „Der Empfänger ist gerade zu stark belegt, um zusätzlich DRM zu dekodieren“ – „Dieser Empfänger kann DRM in seiner aktuellen Einstellung (Abtastrate) nicht dekodieren.“ – „Der Betreiber hat DRM auf diesem Empfänger abgeschaltet.“ In den letzten drei Fällen einen anderen Empfänger wählen. Nach **15 Minuten** beendet das Programm DRM aus Rücksicht selbst („DRM nach 15 Minuten automatisch beendet“).

#### FT8 und FT4 (Digitalfunk mit Weltkarte)

Funkamateure senden kurze, fest aufgebaute Nachrichten (Rufzeichen, Locator, Signalbericht) im Takt der Uhr: FT8 in 15-Sekunden-Schlitzen (:00, :15, :30, :45), FT4 in 7,5-Sekunden-Schlitzen. Die Auswertung läuft im **Programm-Server** mit dem freien Dekoder ft8_lib (`tools/ft8/decode_ft8`). Keine Optionen.

| Messwert | Bedeutung |
|---|---|
| Stationen | Zahl der im letzten Schlitz gelesenen Stationen |
| bis Schlitz | Sekunden bis zur nächsten Auswertung |
| dB best | bester Signal-Rausch-Abstand im letzten Schlitz |

**Farben auf der Karte:** grün = 0 dB und besser, gelb = −1 bis −10 dB, orange = −11 bis −18 dB, rot = schwächer als −18 dB. Die Punkte des letzten Schlitzes sind größer.

| FT8 | Frequenz (USB) | Zeit |
|---|---|---|
| 160 m | 1840 kHz | abends und nachts, Winter |
| 80 m | 3573 kHz | abends und nachts |
| 40 m | 7074 kHz | rund um die Uhr, **bestes Beispiel abends** |
| 30 m | 10.136 kHz | rund um die Uhr |
| 20 m | 14.074 kHz | tagsüber, belebtestes Band, **bestes Beispiel tagsüber** |
| 17 m | 18.100 kHz | tagsüber |
| 15 m | 21.074 kHz | tagsüber |
| 12 m | 24.915 kHz | tagsüber |
| 10 m | 28.074 kHz | tagsüber |

| FT4 | Frequenz (USB) | Zeit |
|---|---|---|
| 80 m (RW) | 3575 kHz | abends und nachts |
| 40 m | 7047,5 kHz | abends |
| 30 m | 10.140 kHz | tagsüber, wenig Betrieb |
| 20 m | 14.080 kHz | tagsüber, meiste Aktivität |
| 17 m | 18.104 kHz | tagsüber |
| 15 m | 21.140 kHz | tagsüber |
| 12 m (RW) | 24.919 kHz | selten |
| 10 m | 28.180 kHz | tagsüber |

**Wichtig:** Die PC-Uhr muss auf etwa eine Sekunde genau gehen (Ubuntu: automatische Zeit/NTP an). Sonst werden keine oder nur wenige Stationen gelesen.

#### WSPR (Baken mit Weltkarte)

Kleine Baken senden mit wenig Leistung (oft 0,2–5 W) Rufzeichen, Locator und Leistung. Eine Sendung dauert knapp 2 Minuten und beginnt zur geraden Minute. Ausgewertet wird im Programm-Server mit wsprd (`tools/wspr/wsprd`), jeweils kurz nach Ende des 2-Minuten-Schlitzes. Messwerte wie bei FT8. Die Leistung wird umgerechnet (z. B. 37 dBm = 5 W, 23 dBm = 0,2 W).

| Band | Einstellfrequenz (USB) | Baken liegen bei | Zeit |
|---|---|---|---|
| 2200 m (RW) | 136,0 kHz | 137,4–137,6 kHz | nachts |
| 630 m | 474,2 kHz | 475,6–475,8 kHz | nachts |
| 160 m | 1836,6 kHz | 1838,0–1838,2 kHz | nachts |
| 80 m | 3568,6 kHz | 3570,0–3570,2 kHz | abends und nachts |
| 40 m | 7038,6 kHz | 7040,0–7040,2 kHz | rund um die Uhr |
| 30 m | 10.138,7 kHz | 10.140,1–10.140,3 kHz | rund um die Uhr, sehr beliebt |
| 20 m | 14.095,6 kHz | 14.097,0–14.097,2 kHz | tagsüber, **bestes Beispiel** |
| 17 m | 18.104,6 kHz | 18.106,0–18.106,2 kHz | tagsüber |
| 15 m | 21.094,6 kHz | 21.096,0–21.096,2 kHz | tagsüber |
| 12 m (RW) | 24.924,6 kHz | 24.926,0–24.926,2 kHz | tagsüber |
| 10 m | 28.124,6 kHz | 28.126,0–28.126,2 kHz | tagsüber |

#### NCDXF-Bakennetz (Ausbreitung)

18 Baken auf allen Kontinenten senden reihum je 10 Sekunden auf fünf Frequenzen, in einem festen 3-Minuten-Plan nach UTC: Rufzeichen in Morse, dann vier lange Töne mit 100 W, 10 W, 1 W und 0,1 W. Das Programm weiß aus dem Plan, welche Bake gerade dran ist, misst den Rauschabstand (in ca. 40 Hz Bandbreite) und zählt die hörbaren Striche. Läuft im Browser. Keine Optionen.

| Messwert | Bedeutung |
|---|---|
| Abstand dB | Rauschabstand der aktuellen Bake |
| Striche | wie viele der vier Leistungsstufen hörbar waren |
| Rest s | Sekunden bis zur nächsten Bake |

| Eintrag | Frequenz | Einstellfrequenz (USB) |
|---|---|---|
| NCDXF-Baken 20 m | 14.100 kHz | 14.099,3 kHz |
| NCDXF-Baken 17 m | 18.110 kHz | 18.109,3 kHz |
| NCDXF-Baken 15 m | 21.150 kHz | 21.149,3 kHz |
| NCDXF-Baken 12 m | 24.930 kHz | 24.929,3 kHz |
| NCDXF-Baken 10 m | 28.200 kHz | 28.199,3 kHz |

**Kartenfarben:** dunkelgrün = 30 dB und mehr, grün = 20–29 dB, hellgrün = 10–19 dB, orange = 3–9 dB, rot = unter 3 dB, grau = nicht gehört, hellgrau = noch nicht gemessen; der größere Punkt sendet gerade. Die PC-Uhr sollte auf 1–2 s genau gehen, sonst werden Baken falsch zugeordnet.

### Fehlerbehebung bei den Funkarten

| Problem | Ursache und Abhilfe |
|---|---|
| Leuchte bleibt grau, nichts erscheint | Noch keinen Sender gewählt oder nicht verbunden. Erst verbinden, dann **Sender wählen …**. Viele Sender senden nur zu bestimmten Zeiten (Hinweis beim Überfahren des Eintrags). Im Wasserfall prüfen, ob auf der Frequenz überhaupt ein Signal ist. |
| Leuchte gelb, aber kein Text | Signal zu schwach oder gestört. Einen Empfänger näher am Sender wählen, z. B. für NAVTEX einen an der Nord- oder Ostsee. |
| RTTY: Zeichensalat | Polarität auf „umgekehrt“ stellen; bei Funkamateuren „Leerz.→Buchst.“ auf „an“. |
| NAVTEX: nur „_“ | Außerhalb des 10-Minuten-Fensters des Senders, oder Signal zu schwach. Tagsüber kommen ferne Sender oft nicht an. |
| Wetterfax: Bild schräg | Schrägkorrektur „automatisch“ braucht das Phasing am Anfang der Karte. Sonst einen festen ppm-Wert wählen und bei der nächsten Karte vergleichen. |
| Wetterfax/SSTV: Bild seitlich verschoben | Mitten in die Sendung geschaltet. Nächste Karte bzw. nächstes Bild abwarten; beim Fax ggf. „Zeilenanfang“ anpassen. |
| SSTV: „kein Zeilentakt gefunden“ | Mit „Start: sofort“ ohne VIS-Kennung: Modus von Hand wählen, meist Scottie 1 oder Martin 1. |
| FT8/FT4/WSPR: keine Stationen | PC-Uhr prüfen: `cd ~/Weltempfaenger && timedatectl` muss „System clock synchronized: yes“ zeigen. Fehlt der Dekoder (Meldung im Terminal), neu bauen: `cd ~/Weltempfaenger && tools/digimodi_bauen.sh` |
| DRM: kein Ton | SNR unter 12 dB, oder Sender sendet gerade nicht (Zeiten beachten). Mit „Testaufnahme: Kuwait“ prüfen, ob DRM auf diesem Empfänger überhaupt geht. |
| DCF77: nach 3 Minuten noch keine Uhrzeit | Signal schwach (tagsüber und weit weg von Frankfurt). Einen Empfänger in Mitteleuropa wählen. |
| NCDXF: Baken falsch zugeordnet | PC-Uhr geht falsch. Zeitsynchronisierung einschalten. |

## Auswahllisten

Die Auswahllisten (Design, Schritt, Wasserfall-Tempo, Auswertung, Sender wählen … und alle Optionen der Funkarten) sind im Stil des jeweiligen Designs gestaltet: Hintergrund, Schrift, Hervorhebung beim Überfahren, Gruppenüberschriften und Scrollbalken passen zum Design. Bedienung: anklicken, dann einen Eintrag wählen. Mit dem Tastenfokus auf der Liste gehen auch Pfeiltasten ↑ ↓, Enter öffnet und schließt, Esc schließt.

## Leuchtrahmen: was gerade aktiv ist

Was gerade aktiv ist, bekommt einen **leuchtenden Rahmen** in der Akzentfarbe des gewählten Designs:

- die **Bandtaste**, in deren Bereich die eingestellte Frequenz liegt (z. B. „40 m“ bei 7025 kHz). Verlässt die Frequenz das Band, erlischt der Rahmen bzw. springt auf das neue Band.
- die **Dienst-Taste** (z. B. „DCF77“), wenn genau deren Frequenz und Betriebsart eingestellt sind
- die eingestellte **Betriebsart**
- der **Speicherplatz**, dessen Frequenz und Betriebsart gerade eingestellt sind
- die **zuletzt bediente Reglergruppe** (z. B. Bandbreite, Lautstärke, Rauschsperre, Tastenfeld, Abstimmknopf, Wasserfall-Regler)

Liegt die Frequenz in keinem Band (z. B. 8000 kHz), leuchtet keine Bandtaste.

## Designs und Anordnungen

Oben rechts im Auswahlfeld **Design** stehen **27 Gestaltungen** in drei Gruppen. Die Gruppen heißen in der Liste „Klassisch (gleiche Anordnung)“, „Futuristisch (eigene Anordnung)“ und „Querschnitt der Epochen (eigene Anordnung)“. Die Wahl wird sofort übernommen und gespeichert. Beim Überfahren eines Eintrags erscheint seine Kurzbeschreibung.

| Nr. | Name | Kurzname für `?design=` | Gruppe | Kurzbeschreibung |
|---|---|---|---|---|
| 1 | Profi-Kommunikationsempfänger | `profi` | Klassisch | Schwarz-graues Gerät mit grün-türkiser Anzeige, wie ein moderner Kurzwellen-Kommunikationsempfänger. Voreinstellung bei neuen Einstellungen. **Derzeit in den Einstellungen des Auftraggebers gespeichert.** |
| 2 | Klassischer Röhren-Weltempfänger | `roehre` | Klassisch | Holzgehäuse, cremefarbene Skala und warm leuchtende Anzeige wie ein Röhrenradio der 1950er. |
| 3 | Militär / Marine | `marine` | Klassisch | Olivgrau, Schablonenschrift, orange Anzeige – robust wie ein Funkraum-Gerät. |
| 4 | Retro 70er Hi-Fi | `hifi70` | Klassisch | Gebürstetes Aluminium, blau hinterleuchtete Skala, schwarze Knöpfe wie ein Tuner der 70er-Jahre. |
| 5 | Glas / Dark Modern | `glas` | Klassisch | Dunkle, halbtransparente Glasflächen mit Neonfarben – wie eine moderne App. |
| 6 | Labor-Messgerät | `labor` | Klassisch | Hellgraues Messgeräte-Gehäuse mit blauen Akzenten und LCD-Anzeige wie ein Spektrumanalysator. |
| 7 | Amber-Display | `amber` | Klassisch | Schwarz mit bernsteinfarbener Einfarb-Anzeige wie ein alter Computermonitor. |
| 8 | Hell / Tageslicht | `hell` | Klassisch | Helle, freundliche Oberfläche, gut bei Tageslicht und hellen Räumen. |
| 9 | Hoher Kontrast / barrierearm | `kontrast` | Klassisch | Schwarz-Gelb, große Schrift, dicke Rahmen – besonders gut lesbar. |
| 10 | Minimalistisch | `minimal` | Klassisch | Ruhig und flach, wenig Dekor, nur das Nötigste. |
| 11 | HUD-Cockpit | `hud` | Futuristisch | Wasserfall als großes Hauptbild in der Mitte, Bänder in einer Leiste links, Anzeige und Knopf rechts, Bedienung als Leiste unten. Türkise Linien mit Eckmarken wie ein Head-up-Display. |
| 12 | Orbit | `orbit` | Futuristisch | Breite Frequenzkapsel oben, darunter ein großer runder Abstimmknopf zwischen runder Signalanzeige und Tastenfeld, runde Betriebsart-Tasten. Alles mit kreisrunden Formen, Wasserfall darunter. |
| 13 | Raumschiff-Brücke | `bruecke` | Futuristisch | Breites Frequenzband oben über die ganze Breite, Steuerpult links, Hauptbildschirm in der Mitte. Abgeschrägte Ecken, Orange und Violett. |
| 14 | Neon-Cyberpunk | `cyber` | Futuristisch | Schräg gestellte Neon-Tafeln in Magenta und Gelb, großer Wasserfall links, alle Regler gestapelt rechts. |
| 15 | Touch-Konsole | `touch` | Futuristisch | Große, fingerfreundliche Kacheln wie auf einem Bedien-Tablet, Wasserfall oben, Bänder als Leiste unten. |
| 16 | Weißes Labor der Zukunft | `quanten` | Futuristisch | Strahlend weiß mit sanftem Leuchten, Wasserfall oben über die volle Breite, darunter eine flache Konsole. |
| 17 | Mars-Station | `mars` | Futuristisch | Rostrot und Sand, Sechseck-Muster, zweigeteilt: links das Gerät im 2×2-Raster, rechts der Wasserfall. |
| 18 | Hologramm | `holo` | Futuristisch | Durchscheinendes Blau mit Lichtlinien, Bedientafeln leicht nach hinten gekippt und frei schwebend um den Wasserfall. |
| 19 | Bedienschiene | `schiene` | Futuristisch | Alle Bedienelemente in einer schmalen senkrechten Schiene links, rechts daneben ein sehr hoher Wasserfall. |
| 20 | 1920er Detektor/Röhrenradio | `detektor` | Epochen | Schwarze Hartgummi-Frontplatte auf Holzbrett, Messingknöpfe, großes Skalenrad links, Anzeige im kleinen Fenster. |
| 21 | 1950er Musiktruhe | `truhe` | Epochen | Nussbaum, breite Glasskala mit Goldschrift oben, großes grün leuchtendes magisches Auge mit dunkel unterlegter, gut lesbarer Zeigerskala, Betriebsarten als Klaviertasten. |
| 22 | 1970er Kurzwellen-Weltempfänger | `welt70` | Epochen | Schwarz-Silber, lange Reihe von Bandschaltern oben, Zeigerinstrument und große Skala. |
| 23 | 1980er Scanner mit LCD | `scanner` | Epochen | Graues Kunststoffgehäuse, grünlich-graue Flüssigkristallanzeige, großes Gummi-Tastenfeld rechts. |
| 24 | 1990er PC-Software | `pc90` | Epochen | Graue Fenster mit plastischen Rändern und blauen Titelleisten, alles in einzelnen Programmfenstern. |
| 25 | 2000er Skeuomorph | `skeuo` | Epochen | Gebürstetes Metall, glänzende Glasknöpfe und Leder – Software, die echte Gegenstände nachahmt. |
| 26 | 19-Zoll-Rack-Profigerät | `rack` | Epochen | Einzelne Einschübe übereinander wie in einem Geräteschrank, mit Griffen und Schrauben. |
| 27 | Smartphone-App | `handy` | Epochen | Schmale Hochformat-Ansicht wie auf einem Handy, große Anzeige oben, Bedienung darunter. Steht als letztes Design ganz am Ende der Liste. |

**So wechselst du das Design, Schritt für Schritt:**

1. Oben rechts auf das Auswahlfeld **Design** klicken. Es öffnet sich eine Liste im Stil des aktuellen Designs.
2. Mit der Maus oder den Pfeiltasten ↑ ↓ einen Eintrag wählen, mit Klick oder Enter bestätigen.
3. Die Oberfläche wechselt sofort, auch die Farben des Wasserfalls. Verbindung, Frequenz und Ton laufen ungestört weiter.
4. Zum Ausprobieren ohne Speichern: im Browser die Adresse mit `?design=` und dem Kurznamen öffnen, z. B. http://localhost:8080/?design=hud. Das gilt nur, solange diese Adresse geöffnet ist.

**Entfernte Designs:** Wer früher „Fenster-Kacheln“, „1960er Kofferradio“ oder „Flat/Material“ gespeichert hatte, bekommt automatisch ein ähnliches: Amber-Display (7), Musiktruhe (21) bzw. Hell/Tageslicht (8).

**Handy-Design (27):** Es zeigt alles in einer schmalen Spalte untereinander, wie auf einem Smartphone.

**Theme-Auswahllisten:** Alle Auswahllisten des Programms (Design, Schritt, Wasserfall-Tempo, Auswertung, Sender wählen … und die Optionen der Funkarten) sind im Stil des jeweiligen Designs gezeichnet, siehe Abschnitt „Auswahllisten“.

| Gruppe | Nummern | Besonderheit |
|---|---|---|
| Klassisch | 1–10 | Gleiche Anordnung (Frontplatte, Bedienreihe, Bandtasten, Wasserfall, unten Sender und Speicher, rechts Morse), nur Farben, Schriften und Materialien ändern sich. |
| Futuristisch | 11–19 | Eigene Anordnung, z. B. Wasserfall in der Mitte mit Bandleiste links (11), riesiger runder Knopf in der Mitte (12), alles in einer schmalen Schiene links (19). |
| Querschnitt der Epochen | 20–27 | Eigene Anordnung nach Vorbildern von 1920 bis heute, z. B. großes Skalenrad links (20), Klaviertasten für die Betriebsart (21), Bandschalter-Reihe ganz oben (22), Programmfenster wie in den 1990ern (24), Rack-Einschübe (26), Handy-Hochformat (27, ganz am Ende der Liste). |

In allen 27 Designs sind **alle Bedienelemente und Funktionen gleich**, auch die Hover-Hilfen. Es ändern sich nur Aussehen und Position. Wer ein Bedienelement nicht findet: Maus über die Bereiche bewegen, die Hover-Hilfe nennt jeden Bereich. Bilder aller Designs stehen im Kapitel „Design-Auswahl für das Bedienfeld“. Bei schmalen Fenstern (unter ca. 1250 Bildpunkten Breite) ordnen alle Designs die Bedienelemente untereinander an.

## Empfänger wählen

Knopf **📡 Empfänger** oder Klick auf den Empfängernamen in der Kopfleiste.

![Empfängerwahl mit Weltkarte und Liste, sortiert nach Entfernung](bilder/anl_empfaenger.jpg)

**Weltkarte (links):** Jeder Punkt ist ein Empfänger. **Grün** = mindestens zwei Plätze frei, **Orange** = nur noch ein Platz, **Rot** = voll. Der **blaue Punkt** ist dein Standort. Mausrad zoomt, Ziehen verschiebt. Klick auf einen Punkt zeigt Name, Ort, Entfernung, Belegung, Antenne und den Knopf **Verbinden**.

**Liste (rechts):** alle Empfänger mit Name, Ort, Frequenzbereich, Antenne, Zeitlimit (⏳), Entfernung in km, Plätzen (belegt/vorhanden) und SNR (Empfangsqualität: je höher, desto rauschärmer). Klick auf eine Überschrift sortiert, noch einmal klicken kehrt die Reihenfolge um. Klick auf eine Zeile zeigt den Empfänger auf der Karte. **Verbinden** verbindet sofort.

**Filter (oben):**

| Filter | Wirkung |
|---|---|
| Suche | nach Name, Ort, Land, Rufzeichen oder Antenne, z. B. „Schweiz“, „DK0TE“, „Japan“, „Loop“ |
| bis … km | nur Empfänger bis zu dieser Entfernung (ganz rechts = alle) |
| nur mit freien Plätzen | blendet volle Empfänger aus (voreingestellt) |
| ohne Zeitlimit | nur Empfänger ohne angekündigtes Zeitlimit |
| nur ★ Favoriten | nur deine Lieblingsempfänger |

**Favoriten:** Klick auf den Stern ★ in der ersten Spalte markiert einen Empfänger als Favorit (gelber Stern). DK0TE ist voreingestellt.

**Reiter „WebSDR / OpenWebRX“:** Liste weiterer Empfänger, die sich nicht vom Programm steuern lassen, z. B. der WebSDR der Universität Twente (0–29 MHz) oder die Karte aller OpenWebRX-Empfänger (dort auch UKW und Flugfunk). Ein Klick öffnet sie in einem neuen Browserfenster, wo deren eigene Bedienung gilt.

![Reiter mit WebSDR- und OpenWebRX-Empfängern](bilder/anl_links.jpg)

**Reiter „Mein Standort“:** Name und Koordinaten deines Standorts (Breite und Länge in Dezimalgrad, z. B. 51,16 und 10,45). Daraus werden die Entfernungen berechnet. Der Standort wird nur auf deinem Rechner gespeichert. Die Koordinaten deines Wohnorts findest du z. B. auf openstreetmap.org: Rechtsklick auf den Ort, dann „Adresse anzeigen“.

**Welchen Empfänger nehmen?** Für Sender aus Europa ist ein Empfänger in Mitteleuropa ideal (z. B. DK0TE). Für ferne Sender lohnt sich ein Empfänger nahe am Sender: Um Asien zu hören, z. B. ein Empfänger in Japan oder Australien. Mittelwellensender aus Amerika hört man nachts am besten über Empfänger an der Küste Nordamerikas. Ein Empfänger mit hohem SNR und guter Antenne (z. B. „Loop“, „Wellbrook“, „Dipol“) rauscht weniger.

## Verbindung halten: Zeitgrenzen und automatisches Neuverbinden

![Warnleiste kurz vor der Inaktivitäts-Trennung mit dem Knopf „Ich höre noch zu“](bilder/anl_warnung.jpg)

Die Internet-Empfänger gehören Privatleuten, Vereinen oder Hochschulen. Damit nicht ein vergessenes Browserfenster einen Platz stundenlang belegt, trennen viele Empfänger nach einer **Inaktivitätsgrenze**: Wird eine bestimmte Zeit lang nichts bedient, wird getrennt. **Bei DK0TE (Friedrichshafen) sind das 30 Minuten.** Das war die Ursache für die Abbrüche „nach einiger Zeit“. Der Wert jedes Empfängers steht in der Kopfleiste neben dem Namen (⏳ 30 min).

So geht das Programm damit um (seit Version 1.5):

| Situation | Was passiert | Was du tun kannst |
|---|---|---|
| Du bedienst das Programm (Klick, Taste, Mausrad) | Das zählt als Bedienung. Der Empfänger selbst wertet nur eine Änderung von Frequenz, Betriebsart oder Zoom als Bedienung. Das Programm verstellt deshalb nach deiner Bedienung die Frequenz für wenige Millisekunden um 10 Hz und sofort zurück (unhörbar, höchstens einmal pro Minute), und die 30 Minuten beginnen neu. | nichts |
| 2 Minuten vor der Grenze | Oben erscheint eine Hinweisleiste: „⚠ Der Empfänger trennt in 119 s, weil seit 28 Minuten nichts bedient wurde.“ | **Ich höre noch zu** klicken (oder irgendetwas bedienen). Die Frist beginnt neu. |
| Die Grenze ist abgelaufen | Der Empfänger trennt. Die Leiste zeigt „Getrennt: 30 Minuten ohne Bedienung (Regel des Empfängers)“. | **▶ Weiterhören** klicken: Das Programm verbindet sofort wieder, mit derselben Frequenz, Betriebsart und Bandbreite. |
| Kurzer Internet-Aussetzer, Empfänger neu gestartet, Programm neu gestartet | **Automatisches Neuverbinden.** Die Leiste zeigt z. B. „Getrennt – Internetverbindung abgerissen. Verbinde neu in 5 s (Versuch 2) …“ mit dem Grund und ⓘ Info. Wartezeiten 2, 5, 10, 20, 30 s, danach jede Minute, bis es klappt. Frequenz, Betriebsart und Bandbreite bleiben erhalten. | Warten, oder **Jetzt** (sofort) bzw. **Abbrechen** |
| Empfänger voll belegt, oder sein Kontingent für Fremdprogramme ist erschöpft (siehe unten) | Das Programm weicht automatisch auf den **nächstgelegenen freien Empfänger** aus, der die Frequenz abdeckt und Programme wie dieses zulässt. Lehnt der ab, kommt der nächste dran (bis zu fünf). | **Zurück zu DK0TE** versucht es erneut beim alten Empfänger. |
| Tageslimit des Empfängers erreicht (manche erlauben z. B. 60 Minuten pro Tag und Internetadresse) | kein sinnloses Neuverbinden, sondern Ausweichen auf einen anderen Empfänger; der gesperrte wird für den Rest der Sitzung übersprungen | morgen wieder, oder anderen Empfänger wählen |
| Empfänger in Wartung | neuer Versuch alle 2 Minuten | warten oder anderen Empfänger wählen |
| Passwort verlangt / abgelehnt | kein automatischer Versuch | anderen Empfänger wählen |

**ⓘ Info zu jeder Meldung (seit Version 1.5.3):** Jede Verbindungsmeldung in der Hinweisleiste und in der Statuszeile unten hat einen Knopf **ⓘ Info**. Er klappt vier Angaben auf: den **Grund** in verständlichem Deutsch, die **Meldung des Empfängers** im Original (z. B. „MSG too_busy=2“), was **das Programm** jetzt tut und was **du tun kannst**. Den Grund liest das Programm aus den Meldungen und Trennungscodes des Empfängers ab, es rät nicht. Meldet der Empfänger keinen Grund, steht dort ehrlich „Grund nicht gemeldet“.

![Hinweisleiste mit aufgeklapptem ⓘ Info: DK0TE lässt nur 2 Programme wie dieses gleichzeitig zu](bilder/anl_meldung_info.jpg)

| Meldung (Kopfzeile) | Grund | Was das Programm tut | Was du tun kannst |
|---|---|---|---|
| „DK0TE ist voll für Programme wie dieses“ | Der Empfänger lässt nur wenige Fremdprogramme gleichzeitig zu (DK0TE am 06.12.2026: 2) und diese Plätze sind belegt. Er prüft das 10 s nach dem Verbinden, deshalb läuft der Ton kurz und bricht dann ab. | weicht auf den nächstgelegenen freien Empfänger aus und versucht den vollen 10 Minuten lang nicht mehr von selbst | weiterhören oder später „Zurück zu …“ |
| „… ist voll belegt“ | alle Plätze belegt | weicht aus | wie oben |
| „… ist für DRM reserviert“ | DRM-Empfang läuft, der Empfänger nimmt kaum weitere Hörer an | weicht aus | später erneut |
| „Getrennt: 30 Minuten ohne Bedienung“ | Inaktivitätsgrenze des Betreibers | verbindet bewusst nicht von selbst neu | „▶ Weiterhören“; vorbeugend „Ich höre noch zu“ |
| „Tageslimit des Empfängers erreicht“ | z. B. 60 Minuten pro Tag und Internetadresse | weicht aus und überspringt den Empfänger heute | anderen Empfänger nutzen |
| „Kein Zugang zu …“ | Passwort verlangt, Adresse gesperrt, Empfänger wird verwaltet o. Ä. (Code im Info) | kein automatischer Versuch | „📡 Anderen Empfänger wählen“ |
| „Getrennt – Empfänger in Wartung“ | Betreiber hat ihn abgeschaltet oder aktualisiert ihn | neuer Versuch alle 2 Minuten | warten oder wechseln |
| „Getrennt – Internetverbindung abgerissen“ | Verbindung ohne ordentliches Ende abgebrochen (Code 1006), meist Internet-Aussetzer | verbindet nach 2, 5, 10 … s neu | warten; bei Häufung Internet/WLAN prüfen |
| „Getrennt – Empfänger neu gestartet“ | Empfänger fährt herunter oder startet neu (Code 1001) | verbindet neu | 1–2 Minuten warten |
| „Getrennt – … antwortet nicht“ | Empfänger aus, überlastet oder nicht erreichbar | verbindet neu bzw. weicht aus | warten oder wechseln |
| „Getrennt – vom Empfänger beendet (Grund nicht gemeldet)“ | Der Empfänger hat ordentlich getrennt, aber keinen Grund genannt | verbindet neu | bei Häufung anderen Empfänger wählen |
| „Kein freier Ausweichempfänger gefunden“ | alle nahen Empfänger voll oder gesperrt | neuer Versuch beim ursprünglichen in 60 s | warten |
| „Verbindung zum Weltempfänger-Programm unterbrochen“ | Das Programm im Terminal läuft nicht mehr | versucht alle 3 s, es wieder zu erreichen | Terminal prüfen, neu starten |

**Verbindungsprotokoll:** Alle Verbindungen und Trennungen werden mit Uhrzeit, Empfänger und Grund in `programm/daten/verbindung.log` festgehalten. Im Browser sind sie unter http://localhost:8080/api/verbindungslog abrufbar. So lässt sich später genau nachvollziehen, warum eine Verbindung abbrach.

**Fremdprogramme: Was ist das?** Ein KiwiSDR unterscheidet zwischen Hörern über seine eigene Webseite und „Fremdprogrammen“, also allen anderen Programmen, die sich verbinden, auch dem Weltempfänger. Der Betreiber legt fest, wie viele Fremdprogramme gleichzeitig hören dürfen. Bei DK0TE waren es am 05.12.2026 noch 4, am 06.12.2026 nur noch 2 (der Betreiber kann das jederzeit ändern), bei anderen Empfängern oft 2 oder 3. **161 Empfänger der Liste lassen gar keine zu.** Sie sind in der Empfängerliste mit „⛔ lässt keine Fremdprogramme zu“ markiert, und ihr Knopf heißt „gesperrt“. Der Empfänger prüft das 10 Sekunden nach dem Verbinden. Sind alle Plätze für Fremdprogramme belegt, trennt er mit der Meldung „Der Empfänger lässt nur 2 Fremdprogramme gleichzeitig zu …“ (Zahl je nach Empfänger), und das Programm weicht aus. Diese Grenze wird respektiert, nicht umgangen.

**Warum nicht einfach still im Hintergrund neu verbinden?** Die Inaktivitätsgrenze ist eine Regel des Betreibers. Ein heimliches, endloses Neuverbinden würde sie umgehen. Deshalb genügt ein Klick, wenn du wirklich zuhörst, und das Programm erinnert dich rechtzeitig daran.

### Die zwei Warnstufen vor der Inaktivitätsgrenze

Das Programm kennt die Grenze des Empfängers (sie wird beim Verbinden mitgeteilt und steht in der Kopfleiste als „⏳ 30 min“) und zählt selbst mit:

| Restzeit | Anzeige | Wo |
|---|---|---|
| unter 5 Minuten | „⚠ Trennung wegen Inaktivität in ca. 4 min – einfach kurz abstimmen“ | rechts in der Statuszeile ganz unten |
| unter 2 Minuten | „⚠ Der Empfänger trennt in 119 s, weil seit 28 Minuten nichts bedient wurde.“ mit Knopf **Ich höre noch zu**, die Sekunden zählen herunter | Hinweisleiste oben in der Mitte |

**Was als Bedienung zählt:** jeder Klick, jede Taste und jede Mausrad-Bewegung im Programmfenster. Das Programm meldet das höchstens einmal pro Minute an den Empfänger, indem es die Frequenz unhörbar kurz um 10 Hz verstellt und zurückstellt. Ein Klick irgendwo ins Fenster, z. B. auf eine leere Fläche, genügt also. Bewegungen der Maus ohne Klick zählen nicht.

**Schritt für Schritt: lange Sendung ohne Unterbrechung hören**

1. Verbinden und Sender einstellen.
2. Beim Zuhören etwa alle 25 Minuten einmal ins Fenster klicken. Oder warten, bis rechts unten die Warnung erscheint, und dann klicken.
3. Erscheint oben die Hinweisleiste, auf **Ich höre noch zu** klicken. Die Leiste verschwindet, die Frist beginnt neu.
4. Hat man es verpasst: Die Leiste zeigt „Getrennt: 30 Minuten ohne Bedienung (Regel des Empfängers)“. Auf **▶ Weiterhören** klicken. Nach wenigen Sekunden läuft der Ton wieder, mit derselben Frequenz, Betriebsart und Bandbreite.

**Ein Empfänger ohne Zeitgrenze** (in der Kopfleiste steht dann kein ⏳) zeigt keine Warnungen. Manche Empfänger erlauben außerdem nur eine bestimmte Hörzeit pro Tag. Dann steht beim Verbinden in der Statuszeile z. B. „Hinweis: Dieser Empfänger erlaubt pro Tag 60 Minuten Hörzeit.“

### Gesperrte Empfänger (⛔) und Ausweichen Schritt für Schritt

In der Empfängerliste sind Empfänger, die keine Fremdprogramme zulassen, so gekennzeichnet: In der Namensspalte steht „⛔ lässt keine Fremdprogramme zu (nur über seine eigene Webseite nutzbar)“, der Knopf rechts heißt **gesperrt** und lässt sich nicht anklicken. Bei allen anderen steht, wie viele Plätze für Programme wie dieses frei sind, z. B. „für Programme wie dieses: 4 Plätze“. Gesperrte Empfänger werden beim Filter „nur mit freien Plätzen“ ausgeblendet und beim automatischen Ausweichen nie gewählt. Wer einen gesperrten Empfänger trotzdem nutzen möchte, öffnet seine Webseite direkt im Browser (dort gilt seine eigene Bedienung).

So läuft das Ausweichen ab:

1. Der Empfänger meldet „voll“ (alle Plätze oder alle Fremdprogramm-Plätze belegt, oder gerade für DRM reserviert) oder sein Tageslimit ist erreicht.
2. Das Programm lädt die Empfängerliste und sucht die fünf nächstgelegenen Empfänger, die frei sind, die eingestellte Frequenz abdecken und Fremdprogramme zulassen.
3. Die Statuszeile meldet „DK0TE … nimmt gerade keine weiteren Hörer bzw. Programme an – weiche aus auf … (… km)“. Die Hinweisleiste zeigt den Ausweichempfänger und den Knopf **Zurück zu DK0TE**.
4. Lehnt auch dieser ab, kommt der nächste der fünf dran. Sind alle erschöpft, versucht das Programm es in Abständen wieder beim ursprünglichen Empfänger.
5. Ein Empfänger, dessen Tageslimit erreicht ist, wird bis zum Neuladen der Seite nicht mehr versucht.

**Zwei Browserfenster:** Es darf immer nur ein Fenster verbunden sein. Öffnest du das Programm ein zweites Mal, übernimmt das neue Fenster die Verbindung. Das alte zeigt „Dieses Fenster ist getrennt, weil der Weltempfänger in einem anderen Browserfenster geöffnet wurde. Zum Weiterhören hier die Seite neu laden (F5).“ Es verbindet sich bewusst nicht von selbst zurück, damit die beiden Fenster sich nicht gegenseitig hinauswerfen.

## Tastaturkürzel

| Taste | Wirkung |
|---|---|
| 0–9, Komma/Punkt, Enter | Frequenz eintippen, Enter = kHz |
| Rücktaste | letzte Ziffer der Eingabe löschen |
| ← → oder ↓ ↑ | einen Schritt tiefer/höher |
| + / − | Wasserfall hinein-/herauszoomen |
| A, S, L, U, C, F | Betriebsart AM, SAM, LSB, USB, CW, FM |
| M | stumm / Ton an |
| R | Aufnahme starten/beenden |
| H | Hover-Hilfen ein/aus |
| F1 | Bedienungsanleitung |
| Esc | Dialog schließen, große Bild-/Kartenansicht schließen, Textfeld verlassen |

**Wann die Tasten wirken:** Die Kürzel wirken, solange kein Textfeld (z. B. die Suche in der Empfängerwahl), keine Auswahlliste und kein Dialog den Tastenfokus hat. In einem Textfeld tippt man ganz normal; **Esc** verlässt das Feld, danach wirken die Kürzel wieder. Die Kürzel gelten auch für Groß- und Kleinbuchstaben (A und a). Die Ziffern 0–9 der Haupttastatur und des Ziffernblocks funktionieren beide.

## Beispiele Schritt für Schritt

### Beispiel 1: Deutschsprachige Sendungen auf Kurzwelle

Auch 2026 senden einige Stationen auf Deutsch nach Europa, z. B. laut EiBi (Saison B26): **Radio Rumänien International** um 19:00–20:00 UTC auf 6180 kHz, **Radio Taiwan International** um 19:00–19:30 UTC auf 5900 kHz, **Europa24** tagsüber auf 6150 kHz, **Radio Gloria** (Schweiz) auf 6140 kHz.

1. Verbinden mit DK0TE (⏻ Verbinden).
2. Taste **49 m** drücken.
3. Auf dem Tastenfeld `6` `1` `5` `0` **kHz** eingeben.
4. Unter „Was läuft gerade?“ steht, ob Europa24 jetzt sendet. Ist der Ton verzerrt, **SAM** probieren.
5. Mit Reiter **Im Band** sehen, was sonst gerade im 49-m-Band läuft, und eine Zeile anklicken.

### Beispiel 2: Das Zeitzeichen DCF77 hören

1. Taste **DCF77** drücken. Eingestellt werden 77,5 kHz, CW, 10-Hz-Schritte.
2. Zu hören ist ein Dauerton, der jede Sekunde kurz aussetzt (0,1 s = Bit 0, 0,2 s = Bit 1). In der 59. Sekunde fehlt das Aussetzen: Danach beginnt die neue Minute.
3. Im Wasserfall ist der Sender eine helle senkrechte Linie bei 77,5 kHz.

### Beispiel 3: Funkamateure im 40-m-Band belauschen

1. Taste **40 m** drücken (7000–7200 kHz, LSB, 100 Hz).
2. Im Wasserfall nach Flecken suchen, die kommen und gehen: Das sind Sprechfunkverbindungen.
3. Mit der Maus knapp **rechts** neben den Fleck klicken (bei LSB liegt die Sprache unterhalb der eingestellten Frequenz) und nachstimmen, bis die Stimme natürlich klingt: über dem Wasserfall mit **Umschalt + Mausrad** in der Schrittweite (z. B. 100 Hz) oder mit **Strg + Mausrad** in 10-Hz-Schritten. Das Mausrad allein zoomt im Wasserfall.
4. Klingt sie zu hoch oder zu tief („Mickymaus“ oder „Brummbär“), in 10-Hz-Schritten feiner abstimmen.
5. Für Morsezeichen im unteren Bandteil (7000–7040 kHz) **CW** wählen und die Bandbreite auf ca. 500 Hz stellen.

### Beispiel 4: Den Seewetterbericht des DWD hören

1. Taste **Seewetter** drücken (6180 kHz, AM).
2. Der Bericht kommt im Winter um 06:00, 12:00, 16:00 und 20:00 UTC (7, 13, 17, 21 Uhr deutscher Zeit) für jeweils ca. 30 Minuten.
3. Außerhalb dieser Zeiten sendet hier z. B. Radio Rumänien International. „Was läuft gerade?“ zeigt es an.

### Beispiel 5: Nachts Mittelwelle aus ganz Europa (DX)

1. Nach Einbruch der Dunkelheit Taste **MW** drücken (AM, 9-kHz-Schritte).
2. Mit dem Drehknopf durch das Band drehen. Nachts tragen die Mittelwellen über die Ionosphäre bis zu 2000 km weit.
3. Für Sender aus Amerika einen Empfänger an der Ostküste der USA oder in Kanada wählen (📡 Empfänger, Suche „Canada“ oder „Maine“). Dort sind die amerikanischen Sender im 10-kHz-Raster zu hören. Schrittweite auf 10 kHz stellen.

### Beispiel 6: Über einen Empfänger am anderen Ende der Welt hören

1. **📡 Empfänger** öffnen, Haken „nur mit freien Plätzen“ lassen.
2. In der Suche „Japan“ oder „Australia“ eingeben, oder auf der Karte nach Ostasien zoomen.
3. Einen Empfänger mit freien Plätzen und gutem SNR wählen, **Verbinden**.
4. Taste **31 m** oder **25 m**. Jetzt sind die asiatischen Sender kräftig, die in Europa kaum zu hören sind.
5. Uhrzeit beachten: Dort ist es tagsüber, wenn bei uns Nacht ist.

### Beispiel 7: Eine Sendung aufnehmen

1. Sender einstellen (nur erlaubte Inhalte, siehe Abschnitt „Aufnahme“).
2. **● REC** drücken. Die Taste blinkt rot, daneben läuft die Zeit.
3. **■ STOP** drücken. Die WAV-Datei liegt im Download-Ordner und lässt sich mit jedem Audioprogramm abspielen.

### Beispiel 8: Morsezeichen im 40-m-Band automatisch mitlesen

Dieses Beispiel stammt aus dem Live-Test vom 04.12.2026 um 23:37 UTC (00:37 Uhr deutscher Zeit). Der Auftraggeber hat es kurz darauf selbst bestätigt: Auf 7025,12 kHz in LSB mit 2,7 kHz Filter zeigte der Morse-Dekoder u. a. „DE OH3YR“ und „CQ RW7K“, die Klartext-Leiste machte daraus „hier ist · Funkamateur aus Finnland“ und „Allgemeiner Anruf · Funkamateur aus Russland“. Dabei erkannte das Programm eine Amateurfunkverbindung mit 13 WpM auf 7025,85 kHz und schrieb „…GN 73 GD DX ES GL…“ mit. Das ist Funkerkurzschrift für „Gute Nacht, beste Grüße, guten Fernempfang und viel Glück“.

![Morse-Empfang im Design Nr. 1: echte Aufnahme von DK0TE (40 m, 7015 kHz, CW) im Morse-Dekoder, rechts die Klartext-Spalte. Das Bild ist eine Aufnahme vom 05.12.2026 auf 7015 kHz; die Tabelle beschreibt den Live-Test vom 04./05.12.2026.](bilder/anl_morse_live.jpg)

| Einstellung | Wert im Test |
|---|---|
| Empfänger | DK0TE, DHBW Friedrichshafen (KiwiSDR, 0–30 MHz) |
| Bandtaste | **40 m** (Amateurfunk) |
| Frequenzbereich zum Suchen | 7000–7040 kHz (der Morse-Teil des 40-m-Bands) |
| Betriebsart | **CW** (Taste C) |
| Bandbreite | **500 Hz** (Voreinstellung bei CW, Durchlass 250–750 Hz) |
| Schrittweite | 10 Hz |
| Regelung | **AGC an** |
| Morse-Dekoder | **Auto an** |
| Eingestellte Frequenz | 7025,35 kHz, also 0,5 kHz unter dem Sender auf 7025,85 kHz. So klingt der Morseton mit etwa 500 Hz. |
| Ergebnis | „Morse erkannt“, 13 WpM, Ton 517 Hz, Signalabstand 30 dB |
| Variante des Auftraggebers (bestätigt) | 7025,12 kHz, Betriebsart **LSB**, Filter **2,7 kHz**. Im breiteren Filter sind mehrere Morsestationen gleichzeitig hörbar. Der Dekoder sucht sich den stärksten Ton selbst. |

So gehst du vor:

1. Verbinden (⏻ Verbinden, z. B. DK0TE oder ein anderer Empfänger).
2. Taste **40 m** drücken, dann Betriebsart **CW** wählen.
3. Den Wasserfall auf den Morse-Teil zoomen: mehrmals **＋** drücken, bis etwa 7000–7040 kHz zu sehen sind (Breite um 40 kHz).
4. **CW-Signale erkennen:** Morsesender sind **dünne senkrechte Linien, die immer wieder kurz unterbrochen sind** (gestrichelt). Durchgehende Linien sind Träger oder Baken ohne Tastung. Breite Bänder oder mehrere parallele Linien sind Datensignale (z. B. FT8, RTTY). Diese lassen sich nicht als Morse lesen.
5. **Knapp links neben eine gestrichelte Linie klicken**, etwa 0,5 kHz darunter. In CW liegt der hörbare Ton oberhalb der eingestellten Frequenz. Den Ton mit **Strg + Mausrad** über dem Wasserfall in 10-Hz-Schritten auf eine angenehme Höhe von 500–700 Hz bringen. Einfacher: mit dem Mausrad hineinzoomen und **doppelt auf die Linie klicken**, dann stimmt das Programm selbst genau ab. Der helle Kasten im Wasserfall muss über der Linie liegen.
6. Nach einigen Sekunden wird die Leuchte im Morse-Dekoder grün, und der Text erscheint. WpM und Hz zeigen Tempo und Tonhöhe. Daneben übersetzt die Klartext-Leiste die Abkürzungen und nennt bei Rufzeichen das Herkunftsland. Typischer Ablauf einer Verbindung: „CQ CQ DE OH3YR K“ (Anruf) – „OH3YR DE DL1ABC K“ (Antwort) – Rapport, Name, Standort (5NN, NAME, QTH) – „TU 73 <SK>“ (Dank, Grüße, Ende).
7. Kommt kein Text: Vielleicht gibt die Station gerade nichts, oder das Signal ist zu schwach (dB unter 10). Dann die nächste gestrichelte Linie versuchen. Morseverbindungen bestehen aus Pausen und Durchgängen. Oft geht es nach ein paar Sekunden weiter.

**Beste Zeiten:** Das 40-m-Band ist abends und nachts am belebtesten (von etwa Sonnenuntergang bis zum Morgen), tagsüber eher mit Stationen aus Deutschland und den Nachbarländern. Am Wochenende finden oft Funkwettbewerbe (Conteste) statt, dann ist der Morse-Teil voll mit schnellen Stationen (oft 25–35 WpM). Weitere Morse-Bereiche: 3500–3570 kHz (80 m, nachts), 10.100–10.130 kHz (30 m, fast nur Morse und Daten), 14.000–14.070 kHz (20 m, tagsüber).

**Bei Lesefehlern:**

- Bandbreite **schmaler** stellen (200–300 Hz), wenn ein Nachbarsender stört.
- **Genauer abstimmen**, sodass nur ein Morseton zu hören ist.
- Viele Punkt-Strich-Muster wie [·−−·−] oder sinnlose Buchstaben bedeuten: Signal zu schwach, stark schwankend (Schwund) oder unregelmäßig von Hand gegeben. Dann einen Empfänger näher an der Station oder mit weniger Rauschen wählen.
- Bei sehr schnellem Tempo (über 40 WpM) kann die Erkennung aussetzen.
- Mit LSB oder USB und 2,7 kHz Filter (wie in der Variante des Auftraggebers) hörst du mehrere Stationen. Wenn der Text durcheinandergerät, auf CW mit 500 Hz umschalten und genau auf eine Station abstimmen.

## Regeln und Fair Use

- **Abhörverbot (§ 5 TDDDG):** Hören ist erlaubt bei Rundfunk, Amateurfunk, Zeitzeichen und Wetterdiensten für die Allgemeinheit. Nachrichten, die nicht für die Allgemeinheit bestimmt sind (z. B. Funkgespräche von Behörden, Flug- oder Seefunk zwischen bestimmten Stellen), dürfen nicht abgehört, aufgezeichnet oder weitergegeben werden. Das gilt auch beim Empfang über Internet-Empfänger. Verstöße sind eine Straftat (§ 27 TDDDG).
- **Die Empfänger gehören anderen Funkfreunden**, die sie kostenlos bereitstellen. Deshalb:
  - Das Programm nutzt **immer nur eine Verbindung** gleichzeitig. Wird es in einem zweiten Browserfenster geöffnet, trennt es das erste.
  - Es meldet sich beim Empfänger mit dem Namen **„Weltempfaenger“** an.
  - Beim Schließen des Browserfensters wird der Platz nach 10 Sekunden freigegeben.
  - **Zeitlimits** der Betreiber werden eingehalten: Viele Empfänger trennen nach einer gewissen Zeit ohne Bedienung (meist 30 Minuten) oder begrenzen die Hörzeit pro Tag. Das Programm zeigt das Limit in der Kopfleiste an, warnt 5 Minuten vorher in der Statuszeile und 2 Minuten vorher mit der Hinweisleiste („Ich höre noch zu“). Jeder Klick ins Programmfenster setzt die Zeit zurück.
  - Bitte nach dem Hören **⏻ Trennen** drücken, damit der Platz frei wird.
- Das Empfängerverzeichnis wird höchstens alle 6 Stunden neu geladen, der Sendeplan höchstens einmal pro Woche.

## Fehlerhilfe

| Problem | Ursache und Lösung |
|---|---|
| **Kein Ton** | 1. Leuchte grün? Sonst erst verbinden. 2. Einmal in die Seite klicken (Browser geben Ton erst nach einer Benutzeraktion frei). 3. Lautstärkeregler und 🔈 (stumm?) prüfen. 4. Rauschsperre ganz nach links („aus“). 5. Lautstärke des Computers prüfen. 6. Ist auf der Frequenz überhaupt ein Sender? Im Wasserfall auf einen hellen Streifen klicken. |
| **Ton verzerrt oder piepsig** | Falsche Betriebsart: Rundfunk = AM, Amateurfunk unter 10 MHz = LSB, darüber = USB. In SSB mit kleinen Schritten (100 Hz, 10 Hz) nachstimmen. |
| **Ton stockt oder hat Aussetzer** | Internetverbindung zum Empfänger überlastet. Wasserfall-Tempo auf 1 stellen oder einen anderen Empfänger wählen, möglichst in der Nähe. |
| **„Der Empfänger ist voll belegt“** | Alle Plätze sind besetzt. Anderen Empfänger wählen oder später erneut versuchen. |
| **„Der Empfänger hat die Verbindung beendet“ / Leiste „Getrennt: 30 Minuten ohne Bedienung“** | Inaktivitätsgrenze des Empfängers (DK0TE: 30 min). **▶ Weiterhören** klicken. Damit es gar nicht so weit kommt: auf die Warnleiste „Ich höre noch zu“ klicken. Bei Internet-Aussetzern verbindet das Programm von selbst neu, siehe „Verbindung halten: Zeitgrenzen und automatisches Neuverbinden“. Bei Tageslimits erst am nächsten Tag wieder. |
| **„Keine Verbindung zu …“ / „antwortet nicht“** | Der Empfänger ist offline oder überlastet. Anderen Empfänger wählen. |
| **„Verlangt ein Passwort“** | Dieser Empfänger ist nicht öffentlich nutzbar. Anderen wählen. |
| **„Verbindung zum Weltempfänger-Programm unterbrochen“** | Das Programm im Terminal läuft nicht mehr. Neu starten: `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh` |
| **Browser zeigt „Seite nicht erreichbar“** | Programm nicht gestartet oder anderer Port. Starten (siehe oben) und http://localhost:8080 öffnen. |
| **Beim Start: „Der Weltempfänger läuft bereits auf Port 8080“** | Eine ältere Version läuft noch, oft in einem vergessenen Terminalfenster. Die Frage „Laufende Version beenden und neu starten? (j/n)“ mit **j** beantworten. Ohne Rückfrage: `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --neu-starten` |
| **Beim Start: „Port 8080 ist von einem anderen Programm belegt“** | Ein fremdes Programm nutzt den Port. Auf einem anderen Port starten: `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8081`, dann http://localhost:8081 öffnen. |
| **„In einem anderen Browserfenster geöffnet“** | Das Programm wurde ein zweites Mal geöffnet. Es darf nur ein Fenster aktiv sein. Das neueste Fenster benutzen. |
| **Karte bleibt grau** | Keine Verbindung zum Kartendienst OpenStreetMap. Die Liste rechts funktioniert trotzdem. |
| **„Was läuft gerade?“ bleibt leer** | Entweder sendet laut Plan gerade niemand (dann trotzdem in den Wasserfall schauen), oder der Sendeplan konnte nicht geladen werden (Internet prüfen). |
| **Wasserfall nur schwarz oder nur hell** | Kontrast anpassen: Ist das Bild nur schwarz, „Boden“ und „Spitze“ nach links schieben; ist es zu hell, beide nach rechts, bis Sender als helle Streifen erscheinen. |
| **Beim Ziehen an einem Regler wird Text markiert** | Seit Version 1.5.7 behoben: Markieren geht nur noch in den Textspalten (Morse, Klartext, Funkarten), in Eingabefeldern und Dialogen. Falls doch etwas markiert ist: irgendwo ins Bild klicken. |
| **Hover-Hilfen stören** | Schalter „Hilfen“ oben rechts ausschalten oder Taste H. |
| **Nach einem Update sieht etwas noch „alt“ aus** (Farben, Leisten) | Der Browser hat alte Programmdateien zwischengespeichert. Einmal **Strg + F5** drücken. Seit Version 1.4 passiert das nicht mehr: Jede Programmversion hat eigene Dateinamen-Kennungen, und der Server verbietet das Zwischenspeichern. |
| **Knopf „gesperrt“ in der Empfängerliste** | Der Betreiber lässt keine Fremdprogramme zu (⛔). Anderen Empfänger wählen, siehe „Gesperrte Empfänger (⛔) und Ausweichen Schritt für Schritt“. |
| **„… ist gerade voll für Programme wie dieses … Ausweichempfänger: …“** | Alle Plätze für Fremdprogramme sind belegt. Das Programm ist selbst ausgewichen. Mit „Zurück zu …“ später erneut versuchen. |
| **„Getrennt – … Verbinde neu in … s“** | Internet-Aussetzer oder Neustart des Empfängers. Abwarten, „Jetzt“ für sofort, „Abbrechen“ zum Aufhören. |
| **„Der Empfänger ist gerade außer Betrieb (Wartung oder Update)“** | Das Programm versucht es alle 2 Minuten wieder. Oder anderen Empfänger wählen. |
| **„Kopieren“, „Löschen“ oder „Auto“ lassen sich nicht anklicken, das Morse-Ausgabefeld ist kaum zu sehen** | Dieser Darstellungsfehler (bis Version 1.5.8 in Design 27 „Smartphone-App“ bei Fenstern bis ca. 1600 Bildpunkte Breite und bei „Auto“ in den Designs 9 und 15 bei 1366 × 768) ist seit Version 1.6.0 behoben; in Handy-Breite (unter 560 Bildpunkten) lag in Design 27 außerdem „Löschen“ über „Störungen aus“, behoben in 1.6.1. Geprüft wird das mit `tools/tests/test_klickbar.py` für alle Bedienelemente in allen Designs und fünf Fenstergrößen. Falls er in einer ungewöhnlichen Fenstergröße doch auftritt: Fenster vergrößern oder ein anderes Design wählen. |
| **Funkart zeigt nichts an** | siehe Abschnitt „Fehlerbehebung bei den Funkarten“ |
| **Morse-Leiste zeigt viel Zeichensalat** | Breites Filter (LSB/USB) lässt mehrere Sender durch. Taste **CW** drücken und genau auf einen Sender abstimmen. |

## Technische Hinweise

| Thema | Details |
|---|---|
| Aufbau | Kleiner Server in Python (aiohttp) auf deinem Rechner. Die Oberfläche läuft im Browser und spricht nur mit diesem Server. Der Server verbindet sich mit dem Internet-Empfänger. |
| Adresse | http://localhost:8080, nur vom eigenen Rechner erreichbar (an 127.0.0.1 gebunden) |
| Programmdateien (Server) | `programm/server.py` (Server, Einstellungen, Schnittstellen), `programm/kiwi.py` (KiwiSDR-Verbindung, Gründe für Trennungen), `programm/verzeichnis.py` (Empfängerliste, Sendeplan, Kennungen), `programm/digimodi.py` (FT8, FT4, WSPR über ft8_lib und wsprd), `programm/drm.py` (DRM-Dekoder im KiwiSDR steuern) |
| Programmdateien (Oberfläche) | `programm/web/index.html`, `app.js` (Hauptprogramm), `wasserfall.js`, `empfaenger.js` (Empfängerwahl), `morse.js`, `klartext.js` und `woerterbuch.js` (Morse und Klartext), `funkarten.js` und `dek_*.js` (je eine Datei pro Funkart: rtty, navtex, fax, sstv, psk31, ft8, dcf77, ncdxf, drm), `designs.js`, `auswahl.js` (Auswahllisten im Design-Stil), `sprache.js`, `klartext_en.js` und `lang/` (englische Oberfläche), `style.css`, `designs_zukunft.css`, `designs_epochen.css`, `kontrast.css`, `anleitung.html` und `anleitung_en.html` (diese Anleitung deutsch/englisch, erzeugt von `doku/build.sh`) |
| Schnittstellen des Servers | `/api/empfaenger`, `/api/eibi`, `/api/einstellungen`, `/api/websdr`, `/api/praefixe`, `/api/spots`, `/api/kennungen`, `/api/verbindungslog` (Verbindungsprotokoll), `/api/info` (Programmname, Version, Prozessnummer; nutzt das Startskript) und `/ws` (Ton, Wasserfall, Befehle) |
| Einstellungen | `programm/daten/einstellungen.json`: Standort, Hover-Hilfen, Morse „Auto“, Klartext ein/aus, „Störungen aus“, gewählte Auswertung, Optionen jeder Funkart, Design, Lautstärke, Favoriten, letzter Empfänger, letzte Frequenz und Betriebsart, Speicherplätze |
| Externe Dekoder | `tools/ft8/decode_ft8` (ft8_lib, MIT-Lizenz) und `tools/wspr/wsprd` (WSJT-X, GPL 3). Neu bauen: `cd ~/Weltempfaenger && tools/digimodi_bauen.sh` |
| Zwischenspeicher | `programm/daten/cache/`: Empfängerverzeichnis, EiBi-Sendeplan und cty.dat (Rufzeichen-Präfixe) |
| Python-Umgebung | `tools/venv/` mit aiohttp und numpy. Wird bei Bedarf vom Startskript eingerichtet. |
| Datenquellen | Empfängerverzeichnis: rx.linkfanel.net (aus kiwisdr.com). Sendeplan: eibispace.de. Karte: OpenStreetMap. |
| Tonformat | 16 Bit, mono, ca. 12.000 Abtastwerte pro Sekunde, unkomprimiert vom Empfänger |
| Alle Einstellungen zurücksetzen | Programm beenden, dann `cd ~/Weltempfaenger && rm programm/daten/einstellungen.json` und neu starten |
