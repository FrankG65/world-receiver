# Projektüberblick

## Ziel

Der **Weltempfänger** soll eine große Menge von Rundfunk- und anderen Funkfrequenzen empfangen und hörbar bzw. sichtbar machen. Grundlage ist ein softwaredefinierter Empfänger (SDR) auf einem Ubuntu-Rechner mit lokaler Weboberfläche (inzwischen läuft das Programm auch unter Windows 10 und 11).

Alle Fachbegriffe und Abkürzungen sind im Kapitel **„Glossar: Fachbegriffe und Abkürzungen“** am Ende der Dokumentation erklärt.

## Vorgaben vom Auftraggeber (04.12.2026)

1. Alle notwendigen Dateien, Tools und Programme liegen im Verzeichnis `~/Weltempfaenger`. Der Zugang erfolgt per Claude Remote Control.
2. Es gibt eine PDF-Datei, die stets auf dem neuesten Stand ist. Sie enthält alles, was recherchiert, getestet und entwickelt wurde, Vorgaben des Auftraggebers, alle Aufrufe, die ein Nutzer zum Starten und Bedienen der Programme und Websites kennen muss, sowie die Zeiträume und Tokens jeder Aufgabe.
3. Dieselben Inhalte stehen auf einer lokalen Website, die ebenfalls jederzeit aktuell ist.
4. Das Projekt beginnt bei null. Claude sucht alle Informationen selbst zusammen.
5. Es gibt weder Termin noch Budget. Die Werkzeugwahl liegt bei Claude. Weitere Personen sind nicht beteiligt.
6. Bei jedem Aufruf in der Doku steht der `cd`-Befehl in den Projektordner mit dabei.
7. Fachbegriffe und Abkürzungen (z. B. DX-Bänder, SDR) werden immer erklärt, gesammelt im Kapitel „Glossar: Fachbegriffe und Abkürzungen“ am Ende der Dokumentation.
8. **Schritt 1:** Herausfinden, auf welchen Frequenzen gesendet wird, was dort gesendet wird und von wem. Danach entscheidet der Auftraggeber, welche Bereiche der Weltempfänger empfangen und hörbar machen soll.
9. Stufe 1: PC-Programm, das alle möglichen Frequenzen anzeigt und hörbar macht; auch Empfang über Internet-Empfänger. Standort in Deutschland, Antennen im Haus beliebig, auf einem Balkon mit begrenztem Platz (z. B. hinter einer Brüstung).
10. Entscheidung vom 04.12.2026: Zuerst nur das Programm für den Empfang über das Internet; Hardware später (dann Paket „Empfohlen“).
11. MUSS für das Programm: professionelle Weltempfänger-Optik, sehr ausführliche Bedienungsanleitung, abschaltbare Hover-Hilfen an jedem Bedienelement (was passiert beim Drücken, Drehen, Schieben).
12. Für die Oberfläche 10 Gestaltungsvarianten zur Auswahl (04.12.2026).
13. Morse-Dekoder: erkannter Morsecode (jeder Art) wird automatisch übersetzt und am Rand in einem senkrechten Bereich angezeigt (05.12.2026).
14. Alle bisherigen Designs behalten, dazu 10 futuristische und 10 als Querschnitt aller Epochen, jeweils auch mit eigener Anordnung der Bedienelemente (05.12.2026).
15. Der aktive bzw. zuletzt bediente Knopf (Bänder, Dienste, Betriebsart, Speicherplatz, Regler) bekommt einen leuchtenden Rahmen im Stil des Designs (05.12.2026).
16. Das Live-Morse-Beispiel aus dem Test kommt als Schritt-für-Schritt-Beispiel in die Bedienungsanleitung (05.12.2026).
17. Zweite senkrechte Leiste „Klartext (Deutsch)“ neben dem Morse-Dekoder: übersetzt Abkürzungen, Q-Gruppen, Rapporte, Rufzeichen mit Herkunftsland; offline, ohne Weitergabe der Inhalte (05.12.2026).
18. Auswahllisten (Design, Schritt, Tempo) im Stil des jeweiligen Designs statt heller Systemlisten (05.12.2026).
19. „Nicht im Wörterbuch“ genauer auflösen (Internetquellen), neueste Meldungen in beiden Leisten oben, Designs 22 und 27 verbessern, Nr. 28 entfernen (damalige Nummern; heute Nr. 21 „Musiktruhe“ und Nr. 25 „Skeuomorph“, Nr. 28 war „Flat/Material“), Smartphone-Fenster kürzen, gründliche Fehlerprüfung aller Designs (05.12.2026).
20. Rechte Leiste in allen Designs gut lesbar (Kontrast), S-Meter darf nicht springen, großes magisches Auge in Design 22 (heute Nr. 21) behalten, bewährten Dekoder prüfen, Live-Spots zum Abgleich nutzen (05.12.2026).
21. **Jede neue Zeile bzw. Erkennung steht OBERHALB der vorherigen, in BEIDEN Spalten (Morse und Klartext).** Nicht nur neue Abschnitte, sondern jedes einzelne Wort; Text darf nie nach unten weiterwachsen. Zu jeder Morsezeile gehört die Klartext-Zeile mit gleicher Uhrzeit und Reihenfolge (05.12.2026, 02:05).
22. Kontraste in der rechten Spalte und unter dem Drehregler (Design 21), rechte Spalte in den Designs 23 und 26, S-Meter-Skala in Design 28 darf beim Wechsel des dBm-Werts nicht springen, großes grünes Auge in Design 22 bleibt mit gut lesbarer Skala (05.12.2026, 01:32; damalige Nummern: 21 → heute 20, 22 → 21, 26 → 24, 28 → 27; Nr. 23 „Kofferradio“ wurde später entfernt).
23. Übersetzungen, Kennungen und Listen im Internet suchen und nutzen, damit möglichst wenig unübersetzt bleibt (05.12.2026, 01:32).
24. Der Auftraggeber hat **kein Amateurfunk-Rufzeichen**. Das Reverse Beacon Network (RBN) wird daher nicht genutzt, der Abgleich bleibt beim öffentlichen DX-Cluster (05.12.2026, 02:05).
25. Verbindungsabbrüche zum Empfänger beheben: nicht ständig neu verbinden müssen (05.12.2026, 11:57).
26. Designs 15 „Fenster-Kacheln“ und 23 „1960er Kofferradio“ entfernen, Smartphone-App an die letzte Position (05.12.2026, 11:57). Seitdem 27 Designs.
27. Alle unbedenklichen weiteren Funkarten auswerten und anzeigen: Wetterfax, RTTY, NAVTEX, FT8/FT4, WSPR, SSTV, DRM, Zeitzeichen DCF77, NCDXF-Baken, dazu PSK31. Nicht: HFDL, ACARS, ALE, DSC (05.12.2026, 11:57).
28. Die Ausgabefelder der beiden Spalten am Rand beginnen auf gleicher Höhe; „Kopieren“ und „Löschen“ stehen auf gleicher Höhe nebeneinander, in allen Designs und Fenstergrößen (05.12.2026, 13:53).
29. Fußzeile als Raster: „Auto“ und „Klartext“ auf einer Höhe; „Kopieren“ linksbündig unter „Auto“; „Störungen aus“ linksbündig unter „Klartext“ und auf Höhe der Knöpfe; Beschriftungen von „Kopieren“ und „Löschen“ auf gleicher Höhe (05.12.2026, 14:28).
30. „Löschen“ rechtsbündig mit dem Ausgabefeld der Morse-Spalte, „Kopieren“ linksbündig darunter (05.12.2026, 17:22).
31. **Lieblingsdesign = Nr. 1 „Profi-Kommunikationsempfänger“** (06.12.2026, 03:24). Voreinstellung, Grundlage der Anleitungsbilder, besonders gründlich geprüft; alle anderen Designs bleiben wählbar.
32. Jede Status- und Fehlermeldung bekommt ein ⓘ-Info, aus dem der Grund klar ersichtlich ist (Grund, Originalmeldung des Empfängers, was das Programm tut, was man tun kann) (06.12.2026, 07:42).
33. Zoomen in Spektrum und Wasserfall, um das Fadenkreuz genau zu setzen (06.12.2026, 07:58).
34. Bedeutung von Anzeigen direkt in der Anzeige erklären, z. B. gelber Punkt im S-Meter = Schwelle der Rauschsperre (06.12.2026, 08:13).
35. Waagerechtes Abstimmrad direkt unter dem Drehknopf; beide bewegen sich synchron, die Schrittwahl gilt für beide (06.12.2026, 08:16).
36. Morse-Erkennung so verbessern, dass „unleserlich / Störung“ und „vermutlich Lesefehler“ möglichst selten vorkommen, ohne Übersetzungen zu erfinden (06.12.2026, 07:47).
37. Veröffentlichung auf GitHub (06.12.2026, 12:04): eigener Veröffentlichungsordner ohne persönliche Daten (Name, Pfade, Wohnort, Hausangaben, Einstellungen, Protokolle, Aufnahmen); der Auftraggeber lädt selbst mit GitHub Desktop hoch. Englische Fassung in eigenem Unterverzeichnis (`doku/en/`), Sprachschalter DE/EN in der Oberfläche. **Jede künftige Änderung an Oberfläche oder Doku auch englisch nachziehen.**
38. Lizenz: GNU GPL 3.0 (Entscheidung des Auftraggebers, 06.12.2026).
39. Windows-Version ab Windows 10 Home, ohne Python-Installation, in einer echten Windows-Umgebung getestet; lange Designnamen im Knopf gekürzt (06.12.2026, 16:07). Keine Testfenster auf Bildschirm des Auftraggebers (Tests ohne Fenster).
40. Keine Fehler veröffentlichen: PDFs und Websites vor jeder Veröffentlichung auf Fehler aller Art prüfen (Sichtprüfung, Rechtschreibung DE/EN, Inhalt, Links, persönliche Daten); `tools/pdf_pruefen.py` muss „keine Befunde“ melden (06.12.2026, 19:38).

## Projektplan

| Nr. | Schritt | Status |
|---|---|---|
| 1 | Recherche: Frequenzen, Inhalte, Betreiber, Rechtslage, Hardware | **erledigt** (04.12.2026) |
| 2 | Der Auftraggeber wählt die Bereiche aus (Auswahlliste im Kapitel „Recherche 1: Was der Weltempfänger 2026 noch hören kann“) | **erledigt:** Der Auftraggeber wünscht Stufe 1 = alle Frequenzen (04.12.2026) |
| 3 | Hardware und Antennen festlegen und beschaffen | **zurückgestellt**, später Paket „Empfohlen“ (ca. 600 €) |
| 4 | Internet-Empfangsprogramm (Stufe 1a) | **Programm läuft** (Version 1.0, 04.12.2026). Schritte 1–4 fertig. Version 1.5 (05.12.2026): **11 weitere Funkarten** (RTTY, NAVTEX, Wetterfax, SSTV, PSK31, FT8, FT4, WSPR, DCF77, NCDXF-Baken, DRM), Verbindung halten (Warnung, Weiterhören, Neuverbinden, Ausweichen); Morse-Dekoder mit Klartext (**jedes neue Wort als Zeile ganz oben**, Englisch-Deutsch-Wörterbuch, Funkfeuer-Kennungen), DX-Cluster-Abgleich, Leuchtrahmen, Auswahllisten im Design-Stil, **27 Designs**, alle geprüft (Kapitel „Tests und Prüfliste“, dauerhafte Testsuite in `tools/tests`), Lieblingsdesign Nr. 1 gewählt (06.12.2026). **Version 1.6.0 (06.12.2026): Oberfläche Deutsch/Englisch umschaltbar, englische Doku, veröffentlichungsfertig für GitHub** (Abschnitt „Veröffentlichung auf GitHub“), Windows-Version ab Windows 10 Home |
| 5 | Programm um eigene Hardware erweitern | offen |

## Aufrufe für Nutzer

Alle Befehle werden in einem Terminal eingegeben. Jeder Aufruf beginnt mit dem Wechsel in den Projektordner, damit klar ist, wo er ausgeführt wird.

**Projekt-Website starten** (lokal, Port 8070; der Browser öffnet sich von selbst). Beenden mit Strg + C:

```
cd ~/Weltempfaenger && ./website_starten.sh
```

Optionen: `--ohne-browser`, `--port 8071`, `--neu-starten` (laufende Website ohne Rückfrage ersetzen), z. B. `cd ~/Weltempfaenger && ./website_starten.sh --ohne-browser`.

**Website über das laufende Programm:** im Browser `http://localhost:8080/doku` öffnen (PDF: `http://localhost:8080/doku/Weltempfaenger_Projektdokumentation.pdf`), englisch `http://localhost:8080/doku/en/`.

**Veröffentlichungsordner für GitHub erzeugen bzw. aktualisieren** (bereinigt, geprüft, lokaler Git-Stand; lädt nichts hoch):

```
cd ~/Weltempfaenger && ./veroeffentlichung_erstellen.sh
```

**Englische Oberfläche direkt öffnen:** `http://localhost:8080/?lang=en` (deutsch: `?lang=de`). **Terminal-Meldungen englisch:** `cd ~/Weltempfaenger && WELTEMPFAENGER_LANG=en ./weltempfaenger_starten.sh`

**Windows-Paket bauen** (Ergebnis `dist/Weltempfaenger-Windows-<Version>.zip`; Dekoder brauchen `sudo apt install mingw-w64`):

```
cd ~/Weltempfaenger && ./veroeffentlichung_erstellen.sh && tools/windows_dekoder_bauen.sh && tools/windows_paket_bauen.sh
```

**Windows-Test-VM starten** (ohne Fenster; Paket vorher als `tools/windows_vm/test.iso` bereitlegen, siehe Kapitel „Tests und Prüfliste“) **und von außen prüfen:**

```
cd ~/Weltempfaenger && tools/windows_vm/vm_starten.sh &
cd ~/Weltempfaenger && tools/venv/bin/python tools/windows_vm/vm_test.py
```

**Klick-Test: Ist jedes sichtbare Bedienelement anklickbar?** (alle 27 Designs × 5 Fenstergrößen inkl. Handy-Breite, ca. 5 min; Bilder von Problemfällen in `tools/tests/ergebnis_klickbar`):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_klickbar.py; tools/tests/testserver.sh stop
```

**Sprachtest (27 Designs × 3 Größen, englisch):**

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_sprache.py; tools/tests/testserver.sh stop
```

Alle anderen Tests laufen deutsch; englisch mit vorangestelltem `TEST_SPRACHE=en`, z. B. `cd ~/Weltempfaenger && TEST_SPRACHE=en tools/venv/bin/python tools/tests/test_profi.py`.

**Website ohne Server ansehen:**

```
cd ~/Weltempfaenger
xdg-open doku/website/index.html
```

**PDF öffnen:**

```
cd ~/Weltempfaenger
xdg-open doku/Weltempfaenger_Projektdokumentation.pdf
```

**PDF und Website neu erzeugen** (nutzt pandoc aus `tools/` und Google Chrome):

```
cd ~/Weltempfaenger
./doku/build.sh
```

**Weltempfänger-Programm starten** (Internet-Empfang, öffnet den Browser mit http://localhost:8080). Beenden mit Strg + C im Terminal:

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh
```

**Weltempfänger-Programm starten, ohne den Browser zu öffnen** (dann http://localhost:8080 selbst aufrufen):

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh --kein-browser
```

**Laufende Version beenden und neu starten, ohne Rückfrage** (z. B. nach einem Update; ohne diese Option fragt das Startskript „Laufende Version beenden und neu starten? (j/n)“, wenn der Weltempfänger schon läuft):

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh --neu-starten
```

**Weltempfänger-Programm auf einem anderen Port starten** (falls 8080 von einem anderen Programm belegt ist, dann http://localhost:8081):

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh --port 8081
```

**Automatische Tests** (laufen auf Port 8099 und stören das normale Programm nicht; Ergebnisse und Bilder in `tools/tests/ergebnis_reihenfolge`). Reihenfolge „neueste Zeile oben“ in allen 27 Designs und 3 Fenstergrößen, danach eine echte Aufnahme durch die ganze Kette:

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_reihenfolge.py && tools/venv/bin/python tools/tests/test_aufnahme.py && tools/venv/bin/python tools/tests/test_buendig.py; tools/tests/testserver.sh stop
```

**Test „Kopieren“ und Hilfetexte** (Morse und RTTY, mit und ohne Zwischenablage, ca. 30 s; Bilder in `tools/tests/ergebnis_kopieren`):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_kopieren.py; tools/tests/testserver.sh stop
```

**Kurzer Live-Test am Empfänger DK0TE** (ca. 2 Minuten, danach wird getrennt; Frequenz und Betriebsart wählbar, weitere Frequenzen werden der Reihe nach abgesucht):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/live_kurztest.py 7010 cw 7020 7030; tools/tests/testserver.sh stop
```

**Tests der Funkarten** (künstliche Signale und echte Aufnahmen, ohne Internet):

```
cd ~/Weltempfaenger && for t in test_rtty_navtex test_fax_sstv test_psk_dcf_ncdxf test_digimodi test_drm; do tools/venv/bin/python tools/tests/$t.py | tail -1; done
```

**Live-Test aller Funkarten im Programm** (eine Empfängerverbindung, ca. 15 min; Bilder in `tools/tests/ergebnis_funkarten`):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/live_funkarten.py kiwisdr.inf.dhbw-ravensburg.de 8073; tools/tests/testserver.sh stop
```

**Verbindungstest** (kurz ca. 1 min; mit `--lang` ca. 70 min an der echten 30-Minuten-Grenze):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_verbindung.py; tools/tests/testserver.sh stop
```

**FT8/FT4/WSPR-Dekoder neu bauen** (ft8_lib, wsprd, FFTW im Ordner `tools/`, ca. 15 s):

```
cd ~/Weltempfaenger && tools/digimodi_bauen.sh
```

**Testaufnahme von einem KiwiSDR** (Beispiel: 3 min DWD-Fernschreiben):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/kiwi_aufnahme.py --khz 7645.0 --modus usb --sek 180 \
    --datei tools/tests/aufnahmen/rtty.wav
```

**Design-Bilder und Übersichtstafeln neu aufnehmen:**

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/design_bilder.py; tools/tests/testserver.sh stop
```

**Doku neu bauen** (Website, PDF und F1-Anleitung; geschieht nach jeder Änderung):

```
cd ~/Weltempfaenger && ./doku/build.sh
```

**Prüfen, ob PDF, Website und F1-Anleitung aktuell sind** (Programmversion enthalten, jünger als jede geänderte Datei; läuft vor jeder Meldung an den Auftraggeber):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/doku_pruefen.py
```

**Wörterbücher für die Klartext-Leiste neu bauen** (aus den Quellen in `programm/daten/quellen`):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/daten_bauen.py
```

Alle Einzelheiten zur Bedienung stehen im Kapitel „Bedienungsanleitung“ und im Programm unter F1.

## Veröffentlichung auf GitHub

Der Ordner **`github/Weltempfaenger/`** enthält die veröffentlichungsfähige Fassung. Er wird jederzeit neu aus dem Arbeitsstand erzeugt; dabei werden persönliche Angaben automatisch ersetzt (Vorname → „der Auftraggeber“, eigene Pfade → `~/Weltempfaenger`, Wohnort und Hausangaben entfernt) und nie kopiert: Einstellungen, Verbindungsprotokolle, Aufnahmen, Testergebnisse, gebaute Werkzeuge und die Python-Umgebung. Danach prüft das Skript alle Dateien und das PDF auf übrig gebliebene persönliche Daten und bricht ab, wenn es etwas findet. Zum Schluss legt es einen lokalen Git-Stand an (Autor „Weltempfaenger-Projekt“, keine echte E-Mail). Hochgeladen wird nichts.

```
cd ~/Weltempfaenger && ./veroeffentlichung_erstellen.sh
```

**Hochladen mit GitHub Desktop (Schritt für Schritt):**

1. Veröffentlichungsordner erzeugen bzw. aktualisieren (Befehl oben). Am Ende muss „PRÜFUNG: keine persönlichen Daten gefunden“ stehen.
2. GitHub Desktop öffnen → Menü **File → Add Local Repository…** → Ordner `~/Weltempfaenger/github/Weltempfaenger` wählen → **Add Repository**.
3. Oben **Publish repository** klicken. Name: `Weltempfaenger`, Beschreibung z. B. „Weltempfänger – KiwiSDR world receiver with Morse and digital mode decoders (DE/EN)“. **Keep this code private** abhaken, wenn das Repository zunächst nur für dich sichtbar sein soll; ohne Haken ist es öffentlich. Als Konto ist das GitHub-Konto voreingestellt, mit dem GitHub Desktop angemeldet ist.
4. Im Dialog **Publish repository** klicken. Fertig – die Startseite auf GitHub zeigt README.md (englisch) mit Link zur deutschen Fassung.
5. Spätere Aktualisierungen: Befehl oben erneut ausführen (er erzeugt einen neuen Git-Stand), in GitHub Desktop **Push origin** klicken.

**Hinweis zum Autor der Git-Stände:** Das Veröffentlichungsskript nimmt als Autor das GitHub-Konto des Besitzers mit dessen privater noreply-Adresse (aus der lokalen Datei `tools/git_autor.txt`, die nicht veröffentlicht wird), damit die Stände im GitHub-Profil erscheinen, ohne die echte E-Mail-Adresse zu zeigen; ohne diese Datei den neutralen Autor „Weltempfaenger-Projekt“. Jeder Stand nennt außerdem Claude als Mitautor („Co-Authored-By: Claude“), damit GitHub die Mitarbeit der KI beim Stand und in der Liste „Contributors“ zeigt. Wer künftig selbst in GitHub Desktop Änderungen festschreibt, bekommt den eigenen GitHub-Namen; GitHub Desktop bietet dafür eine private noreply-Adresse an (Einstellungen → Git), damit die echte E-Mail nicht öffentlich wird.

**Inhalt des Repositorys:** README.md (englisch), README.de.md, LICENSE (GPL-3.0), THIRD_PARTY_NOTICES.md (Fremdbestandteile und ihre Lizenzen), setup.sh (Einrichtung unter Ubuntu/Debian: Python-Umgebung, auf Wunsch FT8/WSPR-Dekoder, pandoc, Testwerkzeuge), requirements.txt, .gitignore, Programm, Startskripte, Werkzeuge und Tests (ohne Aufnahmen), Doku deutsch (`doku/quellen`, Website, PDF) und englisch (`doku/en/quellen`, `doku/website/en`, `doku/en/World_Receiver_Documentation.pdf`), Bilder.

## Arbeitsprotokoll: Dauer und Tokens je Schritt

Zeiten in UTC (deutsche Zeit = UTC + 1 Stunde). Tokens der Recherche- und Berichtsschritte sind gemessen. Die Tokens der Projektsteuerung (Gespräch, Planung, Erstellen von PDF und Website) kann Claude nicht direkt auslesen. Sie sind geschätzt und als „ca.“ markiert.

| Datum | Aufgabe | Zeitraum (UTC) | Dauer | Tokens |
|---|---|---|---|---|
| 04.12.2026 | Projektstart, Rückfragen an den Auftraggeber, Vorgaben festhalten | 20:37–20:52 | ca. 15 min (inkl. Wartezeit auf Antwort) | ca. 15.000 (geschätzt) |
| 04.12.2026 | Recherche VLF, Langwelle, Mittelwelle | 20:52–20:58 | 5 min 12 s | 79.213 |
| 04.12.2026 | Recherche Kurzwelle | 20:52–20:57 | 4 min 22 s | 80.463 |
| 04.12.2026 | Recherche VHF/UHF (30 MHz–1 GHz) | 20:52–20:57 | 4 min 15 s | 82.296 |
| 04.12.2026 | Recherche über 1 GHz und Satelliten | 20:52–20:57 | 4 min 44 s | 75.846 |
| 04.12.2026 | Recherche Recht, SDR-Hardware und Software | 20:52–20:58 | 5 min 9 s | 83.930 |
| 04.12.2026 | Bericht aus den Recherchen zusammenführen | 20:58–21:03 | 4 min 30 s | 148.661 |
| 04.12.2026 | PDF, Website, Startskripte erstellen und auf dem Rechner des Auftraggebers ablegen (inkl. pandoc-Installation) | 21:04–21:17 | ca. 13 min | ca. 40.000 (geschätzt) |
| 04.12.2026 | Doku: Aufrufe mit `cd`-Befehl ergänzen | 21:23–21:30 | ca. 7 min | ca. 8.000 (geschätzt) |
| 04.12.2026 | Glossar mit allen Fachbegriffen erstellen | 21:33–21:45 | ca. 12 min | ca. 25.000 (geschätzt) |
| 04.12.2026 | Recherche 2a: Antennen für Wohnung und Balkon, AIS | 21:53–21:57 | 3 min 59 s | 102.324 |
| 04.12.2026 | Recherche 2b: SDR-Empfänger, Preise, Software, PC | 21:53–21:56 | 2 min 36 s | 80.112 |
| 04.12.2026 | Recherche 2c: Empfang über das Internet | 21:53–21:56 | 3 min 15 s | 76.515 |
| 04.12.2026 | Hardware-Beratung Stufe 1: Kapitel schreiben, mit Recherchen abgleichen, Glossar, Bau | 21:52–22:05 | ca. 13 min | ca. 45.000 (geschätzt) |
| 04.12.2026 | Planung Internet-Empfangsprogramm | 22:11–22:20 | ca. 9 min | ca. 20.000 (geschätzt) |
| 04.12.2026 | Internet-Programm Schritt 1+2: Server, KiwiSDR-Anbindung, Empfängerverzeichnis, EiBi-Sendeplan, Tests an DK0TE | 22:16–22:23 | ca. 7 min | ca. 45.000 (geschätzt) |
| 04.12.2026 | Internet-Programm Schritt 3: Oberfläche, 10 Designs, Hover-Hilfen, Browsertests | 22:23–22:31 | ca. 8 min | ca. 60.000 (geschätzt) |
| 04.12.2026 | Screenshots, Kapitel „Design-Auswahl für das Bedienfeld“, Bedienungsanleitung, Doku | 22:31–22:40 | ca. 9 min | ca. 50.000 (geschätzt) |
| 04./05.12.2026 | Morse-Dekoder: Bau, Tests mit künstlichen Signalen (8 Texte, 40 Fehlalarm-Versuche), Live-Tests an DK0TE, Verbindungsweg /ws/kiwi | 22:56–23:28 | ca. 32 min | ca. 120.000 (geschätzt) |
| 04.12.2026 | Layout-System, Designs 11–30 (damals 30 Designs; heute 27), Screenshots, Nachbesserungen | 23:28–23:36 | ca. 8 min | ca. 80.000 (geschätzt) |
| 04.12.2026 | Leuchtrahmen für aktive Tasten, Live-Morse-Beispiel aufgenommen | 23:34–23:39 | ca. 5 min | ca. 30.000 (geschätzt) |
| 04.12.2026 | Doku: Anleitung (Morse, Beispiel 8, Leuchtrahmen, Anordnungen), Design-Kapitel 11–30 (damals 30 Designs; heute 27), Glossar, Bau | 23:39–23:50 | ca. 11 min | ca. 40.000 (geschätzt) |
| 04.12.2026 | Klartext-Leiste (Wörterbuch, Q-Gruppen, Rufzeichen-Präfixe, Zerlegung), eigene Auswahllisten, Tests, neue Bilder aller 30 Designs (heute 27), Bedienbarkeitstest | 23:41–23:53 | ca. 12 min | ca. 90.000 (geschätzt) |
| 04.12.2026 | Doku: Klartext, Auswahllisten, Beispiel 8 mit den Einstellungen des Auftraggebers, Glossar, Bau | 23:53–23:58 | ca. 5 min | ca. 25.000 (geschätzt) |
| 05.12.2026 | Recherche CW-Wörterbuch (12 Quellen, 461 Abkürzungen, 60 Q-Gruppen) | 00:08–00:12 | 3 min 52 s | 163.596 |
| 05.12.2026 | Korrekturen nach Prüfung des Auftraggebers: Dekoder (Wortpausen), Klartext (Präfixe cty.dat, Einordnung, Zusammensetzen), neueste oben, Designs 22/27/28 (damalige Nummern; 22 und 27 heute Nr. 21 und 25, Nr. 28 „Flat/Material“ entfernt), automatische Prüfung (WCAG, Layout) in 3 Größen | 00:08–00:33 | ca. 25 min | ca. 150.000 (geschätzt) |
| 05.12.2026 | Qualitätsrunde: ggmorse übersetzt und verglichen, DX-Cluster-Spots, Lesefehler-Einordnung, S-Meter-Sprungtest, Kontraste aller Designs, Prüfliste, Doku | 00:33–00:58 | ca. 25 min | ca. 160.000 (geschätzt) |
| 05.12.2026 | Prüfliste nachgearbeitet: Mars-Taste „Trennen“ und Klartext-Zusatz in Design 2 behoben, 10 vergrößerte Belegbilder, Nachmessung aller Designs, Doku | 01:58–02:10 | ca. 12 min | ca. 60.000 (geschätzt) |
| 05.12.2026 | Prüfung des Auftraggebers 01:32 und Vorgabe 02:05: jede Zeile oben in beiden Spalten (Umbau, Zeilen auf gleicher Höhe), dauerhafte Testsuite (Reihenfolge 87 Fälle, Aufnahme, Live), Zwischenspeicher-Ursache behoben, Designs 21/22/23/26/28 (damalige Nummern: heute 20/21/–/24/27, Nr. 23 später entfernt), Ding-Wörterbuch, Funkfeuer, Baken, Morse-Ähnlichkeit, Kontrastprüfung, Doku | 02:10–02:31 | ca. 21 min | ca. 420.000 (geschätzt) |
| 05.12.2026 | Start bei belegtem Port: Prüfung und Rückfrage im Startskript, deutsche Meldung im Server statt Python-Fehler, Tests auf Port 8099, Doku | 08:16–08:21 | ca. 12 min (mit Vorbereitung) | ca. 45.000 (geschätzt) |
| 05.12.2026 | Frage des Auftraggebers: weitere empfangbare und auswertbare Kommunikationsarten (Übersicht mit Empfehlung) | 10:44–10:45 | ca. 5 min (mit Vorbereitung) | ca. 15.000 (geschätzt) |
| 05.12.2026 | Verbindungsabbrüche (Ursachen im KiwiSDR-Quelltext, Warnung, Weiterhören, Neuverbinden, Ausweichen, Fremdprogramm-Kontingent, Tageslimit, 3 Langtests), Designs 15/23 entfernt und neu fotografiert, 10 Funkarten (FT8/FT4 als eine gezählt; heute 11) (5 parallele Teilaufgaben: RTTY/NAVTEX, Fax/SSTV, PSK31/DCF77/NCDXF, FT8/FT4/WSPR, DRM), Bedienfeld „Auswertung“, Testaufnahmen, Live-Tests, Doku | 11:57–13:37 | ca. 1 h 40 min | ca. 1.300.000 (geschätzt; davon Teilaufgaben 1.040.000) |
| 05.12.2026 | Langtest 3 (bestanden), Spalten bündig und Fußzeilen-Raster nach Bildern des Auftraggebers, Dauertest „bündig“ (324 Fälle), neue Bilder, Doku | 13:37–14:33 | ca. 56 min | ca. 180.000 (geschätzt) |
| 05.12.2026 | NAVTEX-Aufnahmen 490/518 kHz ausgewertet, „Löschen“ rechtsbündig, Dauertest erweitert, Bilder, Doku | 17:22–17:25 | ca. 5 min | ca. 40.000 (geschätzt) |
| 05.12.2026 | Bedienungsanleitung vollständig mit dem Programmcode abgeglichen: Startskript Schritt für Schritt, Kopfleiste/Hinweisleiste/Statuszeile, alle Amateurfunkbänder, Werksbelegung der Speicherplätze, Randleiste im Funkart-Betrieb (Kopieren, Löschen, Groß, Speichern, Drehen), Referenz aller 10 Funkarten (heute als 11 gezählt) mit Senderlisten, Optionen und Messwerten, Fehlerbehebung Funkarten, Liste aller 27 Designs mit Kurznamen, zwei Warnstufen, gesperrte Empfänger und Ausweichen, Tastaturregeln, Technische Hinweise; 29 neue Glossarbegriffe; Bau und Prüfung von PDF und Website | 19:11–19:21 | ca. 10 min | ca. 260.000 (geschätzt) |
| 05.12.2026 | Programm 1.5.1 nach Freigabe des Auftraggebers (19:49): Design-Hilfe mit Anzahl aus der Designliste, Dienste-Hilfe ohne „Flugwetter“, „Kopieren“ im Funkart-Betrieb (Meldung mit Funkart, Ersatz markiert sichtbaren Text), Morse-Hilfe mit Punkt-Strich-Muster; neue Cache-Kennungen; neuer Test test_kopieren.py; Dauertests Reihenfolge, Aufnahme, bündig auf Port 8099; Layoutfehler im Design 27 gefunden; Anleitung, Tests, Bau | 19:49–21:08 | ca. 1 h 19 min (davon ca. 45 min Testlaufzeit) | ca. 200.000 (geschätzt) |
| 06.12.2026 | Stand gemeldet, Abendaufnahme NAVTEX ausgewertet (Signal da, Dekoder fehlerhaft → Korrektur beauftragt), Nachtaufnahme, DRM-Termine als Hintergrundauftrag; Lieblingsdesign Nr. 1: Standard, Prüfung in 39 Zuständen (test_profi.py), 2 inhaltliche Fehler behoben, Anleitungsbilder neu, Doku | 03:15–03:47 | ca. 35 min | ca. 160.000 (geschätzt) |
| 06.12.2026 | NAVTEX-Dekoder an echter Abendaufnahme korrigiert (Bitreihenfolge, weiche Entscheidung, Taktnachführung; Teilaufgabe), Pflichtfall im Dauertest, Doku | 03:50–03:51 | ca. 35 min (Teilaufgabe parallel) | ca. 330.000 (davon Teilaufgabe 311.000) |
| 06.12.2026 | Verbindungsabbrüche: Ursache ermittelt (DK0TE ext_api=2, too_busy nach 10 s), Ausweich-Logik verbessert, Verbindungsprotokoll, ⓘ-Info an allen Meldungen (11 Gründe), Tests, Doku | 07:39–07:50 | ca. 30 min (mit Vorbereitung) | ca. 160.000 (geschätzt) |
| 06.12.2026 | Zoomen im Wasserfall (Mausrad, Bereich aufziehen, Doppelklick, Strich ziehen, Zoomstufe, Auto-Kontrast), Live-Test, Doku; CW-Messkorpus aufgenommen | 07:58–08:06 | ca. 40 min (mit Vorbereitung) | ca. 140.000 (geschätzt) |
| 06.12.2026 | Morse-Messkorpus und Ausgangsmessung, Verbesserung beauftragt (Teilaufgabe); gelber Punkt erklärt: Beschriftung und Zeile im S-Meter, Test 81 Fälle, Doku | 08:06–08:19 | ca. 20 min (Teilaufgabe parallel) | ca. 90.000 (geschätzt) |
| 06.12.2026 | Waagerechtes Abstimmrad (synchron mit dem Knopf), Test Synchronität + 27 Designs × 3 Größen, Layoutprüfung, Doku | 08:19–08:23 | ca. 20 min (mit Vorbereitung) | ca. 90.000 (geschätzt) |
| 06.12.2026 | Ziehen markiert keinen Text mehr (Rad, Knopf, Wasserfall, Regler; seitenweite Regel), Dauertest 27 Designs, Doku | 08:32–08:43 | ca. 15 min (mit Vorbereitung) | ca. 60.000 (geschätzt) |
| 06.12.2026 | Morse-Erkennung verbessert (Teilaufgabe: schmales Filter je Ton, Spuren, Gütemaß, Klartext-Kontext; 2 weitere Aufnahmen), Nachmessung, Test-Beschleunigung, Doku | 08:08–11:19 | ca. 3 h 10 min (Teilaufgabe parallel) | ca. 380.000 (davon Teilaufgabe 317.000) |
| 06.12.2026 | Aktualität von PDF/Website abgesichert: Programmversion und Bauzeit oben, Website-Server ohne Zwischenspeicher, Prüfskript doku_pruefen.py | 11:23–11:24 | ca. 10 min (mit Vorbereitung) | ca. 40.000 (geschätzt) |
| 06.12.2026 | website_starten.sh überarbeitet (Meldung des Auftraggebers zu Strg + C): Strg + C ohne Traceback, Browser öffnet sich selbst, Rückfrage bei belegtem Port, keine Fehlermeldungen bei abgebrochenen Ladevorgängen; Programm liefert die Doku unter /doku; Tests auf Port 8071/8072/8099, Doku | 11:30–11:58 | ca. 30 min | ca. 120.000 (geschätzt) |
| 06.12.2026 | GitHub-Veröffentlichung (Auftrag des Auftraggebers 12:04): Sprachschalter DE/EN mit Übersetzungsschicht (sprache.js, 1349 Texte, 179 Muster), englischer Klartext-Modus, englische Doku (8 Kapitel, 6 Teilaufgaben + Angleichung), Bereinigungs- und Veröffentlichungsskript mit Prüfung (Name, Pfade, Wohnort, Koordinaten, Syntax), README EN/DE, LICENSE GPL-3.0, Fremdlizenzen, setup.sh, .gitignore, zweisprachige Startskripte, neutraler Standort; Bilder DE/EN neu (27 Designs, 2 × 21 Anleitungsbilder); Tests: Sprachtest 27 × 3, alle 13 deutschen Dauertests, frischer Klon (setup, Start, Empfang DK0TE, DE/EN, Doku-Bau); Version 1.6.0 | 12:04–13:35 | ca. 1 h 31 min (davon Teilaufgaben parallel) | ca. 2.120.000 (davon Teilaufgaben ca. 1.670.000) |
| 06.12.2026 | Design-Kurznamen im Knopf (Messung 27 × 3 × 2, Dauertest); Windows-Version: Analyse, Startprogramm starten.py, Windows-Anpassungen (Port, Dekoder, Kodierung, Schreibrechte), Windows-Paket mit eingebettetem Python, Dekoder per MinGW, Windows-10-Home-VM (unbeaufsichtigte Installation, Test von außen: Empfang, FT8, WSPR, Doku), GitHub-Actions-Ablauf, Doku DE/EN | 16:07–16:45 | ca. 40 min | ca. 420.000 (geschätzt) |
| 06.12.2026 | Prüfung der Dokumentation vor der Veröffentlichung: Prüfskript pdf_pruefen.py (hunspell, Links, Layout, persönliche Daten), PDF mit Seitenzahlen, Druck-Layout (Bilder, Tabellen, Code), Sichtprüfung aller Seiten in zwei Durchgängen, Korrekturlesen DE/EN in 8 Teilaufgaben (ca. 400 Korrekturen, Glossar +73 Einträge), 2 tote Links ersetzt, Programmfehler „Knöpfe verdeckt“ behoben (test_klickbar.py), Anleitungsbilder neu, DRM-Live-Ergebnisse eingetragen | 19:38–20:40 | ca. 1 h (Teilaufgaben parallel) | ca. 2.100.000 (davon Teilaufgaben ca. 1.850.000) |
| 06.12.2026 | Englische Bilder, Bild-Sprachprüfung, letzte PDF-Prüfung vor dem Hochladen in zwei Runden (je 4 Seitenprüfer, Korrekturen DE/EN, Bilder neu, Umbruchregeln) | 21:47–23:05 | ca. 1 h 18 min (Teilaufgaben parallel) | ca. 3.250.000 (geschätzt; davon Teilaufgaben ca. 2.800.000) |
| 06.12.2026 | Veröffentlichungsordner: Ausweichempfänger und Hausangaben neutral formuliert, Sperrliste erweitert, Testbild neu | 23:05–23:20 | ca. 15 min | ca. 150.000 (geschätzt) |
| 07.12.2026 | Arbeitsprotokoll vervollständigt, Zusammenfassung nach Phasen | 03:58–04:15 | ca. 17 min | ca. 80.000 (geschätzt) |
| 08.12.2026 | Version 1.6.1 nach Freigabe des Auftraggebers (04:31): Stand geprüft (Layoutfehler seit 1.5.8, Aufnahme-Test seit 1.6.0 bereits behoben), Klick-Test auf alle Bedienelemente und 5 Fenstergrößen erweitert, Design 27 in Handy-Breite korrigiert, Dauertests, Doku DE/EN, Bau | 04:31–05:00 | ca. 29 min | ca. 150.000 (geschätzt) |
| | **Summe** | 20:37–05:00 (mit Pausen, über fünf Tage) | ca. 21 h 53 min | **ca. 14.336.000** |

Die fünf Recherchen von Schritt 1 und die drei Recherchen 2a–2c liefen jeweils parallel, deshalb ist die Summe der Einzeldauern größer als der Zeitraum.

**Zusammenfassung nach Phasen** (Summe der Einzeldauern; parallel laufende Teilaufgaben zählen einzeln):

| Phase | Schritte | Dauer | Tokens |
|---|---|---|---|
| Projektstart und Frequenzrecherche | 7 | ca. 43 min | ca. 565.000 |
| Dokumentation: PDF, Website, Glossar | 3 | ca. 32 min | ca. 73.000 |
| Hardware-Beratung Stufe 1 | 4 | ca. 23 min | ca. 304.000 |
| Programm 1.0: Planung, Server, Oberfläche, Designs | 7 | ca. 57 min | ca. 325.000 |
| Morse-Dekoder und Klartext (1.1–1.3) | 8 | ca. 2 h 16 min | ca. 1.189.000 |
| Funkarten und Dekoder (1.4–1.5) | 6 | ca. 6 h 25 min | ca. 2.300.000 |
| Bedienung, Verbindungen, Stabilität (1.4–1.5) | 11 | ca. 5 h 7 min | ca. 1.310.000 |
| Veröffentlichung GitHub mit englischer Fassung (1.6) | 1 | ca. 1 h 31 min | ca. 2.120.000 |
| Windows-Version (1.6) | 1 | ca. 40 min | ca. 420.000 |
| Prüfungen vor der Veröffentlichung, englische Bilder, Arbeitsprotokoll | 4 | ca. 2 h 50 min | ca. 5.580.000 |
| Nachbesserung nach der Veröffentlichung (1.6.1) | 1 | ca. 29 min | ca. 150.000 |
| **Summe** | 53 | **ca. 21 h 53 min** | **ca. 14.336.000** |

## Änderungsverlauf der Dokumentation

| Version | Datum | Änderung |
|---|---|---|
| 1 | 04.12.2026 | Erste Fassung: Vorgaben, Projektplan, Recherche 1 (Frequenzbelegung), Arbeitsprotokoll |
| 2 | 04.12.2026 | Aufrufe: jeder Befehl mit `cd` in den Projektordner (Wunsch vom Auftraggeber); pandoc liegt in `tools/` |
| 3 | 04.12.2026 | Neues Kapitel „Glossar: Fachbegriffe und Abkürzungen“ mit allen Fachbegriffen und Abkürzungen (Wunsch vom Auftraggeber) |
| 4 | 04.12.2026 | Neues Kapitel „Hardware-Vorschlag für Stufe 1“ (Antennen, Empfänger, Pakete mit Kosten, Störungen, Internet-Empfang, Software); Projektplan und Vorgaben aktualisiert |
| 5 | 04.12.2026 | Neues Kapitel „Plan: Internet-Empfangsprogramm (Stufe 1a)“; Projektplan und Vorgaben (MUSS-Anforderungen) aktualisiert |
| 6 | 04.12.2026 | Weltempfänger-Programm 1.0 (Internet-Empfang); neue Kapitel „Design-Auswahl für das Bedienfeld“ und „Bedienungsanleitung“ mit Bildern; Aufrufe zum Starten des Programms; Projektplan aktualisiert |
| 7 | 05.12.2026 | Programm 1.1: Morse-Dekoder, Leuchtrahmen, Designs 11–30 mit eigener Anordnung (damals 30 Designs; heute 27); Anleitung um Morse-Dekoder, Beispiel 8 (Live-Morse 40 m), Leuchtrahmen und Anordnungen ergänzt; Design-Kapitel um Nr. 11–30 erweitert; Glossar ergänzt |
| 8 | 05.12.2026 | Programm 1.2: Klartext-Leiste (Deutsch) neben dem Morse-Dekoder, eigene Auswahllisten im Design-Stil, Fehler in Design 26 (heute Nr. 24) behoben; alle 30 Designs (heute 27) neu fotografiert und auf Bedienbarkeit getestet; Anleitung um Klartext, Auswahllisten und Morse-Einstellungen des Auftraggebers ergänzt; Glossar ergänzt |
| 9 | 05.12.2026 | Programm 1.3: neueste Meldungen oben, adaptive Wortpausen, ungültige Tonfolgen als Punkt-Strich-Muster, Klartext mit cty.dat-Präfixen, erweitertem Wörterbuch, Lesefehler-Einordnung und DX-Cluster-Abgleich; Design 28 entfernt (jetzt 29), Designs 22/27/28 überarbeitet (damalige Nummern; 22 und 27 heute Nr. 21 und 25), Kontraste aller Designs, S-Meter ohne Springen; neues Kapitel „Tests und Prüfliste“ |
| 10 | 05.12.2026 | Prüfliste: zwei echte Kontrastfehler behoben (Design 18, heute Nr. 17, aktive Tasten, Klartext-Zusatz „Wortabstände ergänzt“), Messfehler mit 10 vergrößerten Ausschnitten belegt |
| 11 | 05.12.2026 | Programm 1.4: jedes neue Wort als eigene Zeile ganz oben in Morse- und Klartext-Spalte (Vorgabe 21), Zeilen auf gleicher Höhe, „▲ neue Meldungen“, Kopieren chronologisch; Klartext mit Ding-Wörterbuch, Funkfeuer-/Bakenkennungen und Morse-Ähnlichkeit; kein Browser-Zwischenspeicher mehr; Designs 21, 23, 26, 28 (damalige Nummern: heute 20, –, 24, 27; Nr. 23 später entfernt) und Kopfleisten-Meldung verbessert; Vorgaben 21–24 (u. a. kein Rufzeichen, daher kein RBN); Testsuite in tools/tests; Anleitung, Tests, Glossar |
| 12 | 05.12.2026 | Startskript prüft belegten Port: fragt „Laufende Version beenden und neu starten? (j/n)“, Option `--neu-starten`, Hinweis auf `--port` bei fremdem Programm; Server ohne Python-Fehlerausgabe; Anleitung (Starten, Fehlerhilfe), Aufrufe, Tests |
| 13 | 05.12.2026 | Neuer Abschnitt „Ausbaumöglichkeiten: weitere Arten von Funkverkehr“ im Plan-Kapitel (Wetterfax, RTTY, NAVTEX, FT8/WSPR, PSK31, SSTV, DRM, Zeitzeichen) |
| 14 | 05.12.2026 | Programm 1.5: Verbindung halten (Warnung vor der 30-Minuten-Grenze, „Ich höre noch zu“, „Weiterhören“, automatisches Neuverbinden, Ausweichen, Tageslimit, Fremdprogramm-Kontingent); Designs 15 und 23 entfernt, Smartphone ans Ende (27 Designs, neue Bilder); 10 neue Funkarten (FT8/FT4 als eine gezählt; heute 11) mit Bedienfeld „Auswertung“, Senderlisten, Bild- und Kartenanzeige; Anleitung, Tests (mit Belegbildern), Glossar, Vorgaben 25–27 |
| 15 | 05.12.2026 | Spalten am Rand oben und unten bündig, Fußzeilen-Raster (Auto/Klartext, Kopieren/Löschen/Störungen aus), Dauertest „bündig“; Langtest der Verbindung bestanden; neue Design- und Anleitungsbilder |
| 16 | 05.12.2026 | „Löschen“ rechtsbündig mit dem Morse-Ausgabefeld (Vorgabe 30), NAVTEX-Ergebnisse 490/518 kHz, neue Bilder |
| 17 | 05.12.2026 | Bedienungsanleitung an den tatsächlichen Funktionsumfang von Programmversion 1.5 angepasst: neue Abschnitte „Was das Startskript Schritt für Schritt macht“, „Die Randleiste im Funkart-Betrieb“, „Referenz: alle Funkarten im Detail“ (RTTY, NAVTEX mit allen 25 Sendern und Sendefenstern, Wetterfax, SSTV, PSK31, DCF77, DRM, FT8/FT4, WSPR, NCDXF), „Fehlerbehebung bei den Funkarten“, „Die zwei Warnstufen vor der Inaktivitätsgrenze“, „Gesperrte Empfänger (⛔) und Ausweichen Schritt für Schritt“, Hover-Hilfen Schritt für Schritt, Tabelle aller 27 Designs mit Nummer, Kurzname und Beschreibung; veraltete Angaben korrigiert (zehn bzw. 29 Designs, Warnzeit, Design-Kurznamen, Programmdateien, Einstellungen); Amateurfunkbänder, Werksbelegung der Speicherplätze, Fehlerhilfe und Technische Hinweise ergänzt; 29 neue Glossarbegriffe |
| 18 | 05.12.2026 | Programm 1.5.1: Hilfetexte (Design-Anzahl, Dienste, ungültige Morse-Tonfolgen) und „Kopieren“ im Funkart-Betrieb korrigiert; neuer Test test_kopieren.py; Anleitung (Kopieren, Fehlerhilfe mit Layoutfehler in Design 27), Kapitel „Tests und Prüfliste“, Aufrufe |
| 19 | 06.12.2026 | Lieblingsdesign Nr. 1 (Vorgabe 31): Voreinstellung, alle Anleitungsbilder neu in Design 1, Prüfung in 39 Zuständen, Korrekturen (NAVTEX-Text nicht zu Rufzeichen zusammensetzen, Dekoder-Meldungen nicht übersetzen); NAVTEX- und DRM-Stand |
| 20 | 06.12.2026 | Programm 1.5.2: NAVTEX-Dekoder korrigiert (Bitreihenfolge LSB zuerst u. a.), echter Seewetterbericht Pinneberg als Pflichttest; Anleitung (NAVTEX tagsüber/abends), Tests, Glossar |
| 21 | 06.12.2026 | Programm 1.5.3: Verbindungsabbrüche (Fremdprogramm-Kontingent DK0TE = 2) – Ausweichen verbessert, Verbindungsprotokoll, ⓘ-Info an allen Meldungen (Vorgabe 32), Fehlerhilfe mit Liste aller Meldungen, Tests |
| 22 | 06.12.2026 | Programm 1.5.4: Zoomen im Wasserfall (Mausrad, Umschalt/Strg-Abstimmen, Bereich aufziehen, Doppelklick, Abstimmstrich ziehen, Zoomstufe, automatischer Kontrast), Anleitung mit Bildern, Test, Glossar |
| 23 | 06.12.2026 | Programm 1.5.5: S-Meter erklärt die Rauschsperre direkt (Beschriftung am Punkt, Zeile darunter); Anleitung mit Bild, Test |
| 24 | 06.12.2026 | Programm 1.5.6: waagerechtes Abstimmrad unter dem Drehknopf, synchron mit dem Knopf (alle Abstimmwege), Anleitung mit Bild, Glossar, Test |
| 25 | 06.12.2026 | Programm 1.5.7: Ziehen an Bedienelementen markiert keinen Text mehr (Textspalten bleiben markierbar), Dauertest |
| 26 | 06.12.2026 | Programm 1.5.8: neue Morse-Erkennung (schmales Filter je Ton, bis zu 4 Spuren, wortweise Ausgabe mit Gütemaß, Klartext-Kontext für Rufzeichen und Contests); Messung vorher/nachher, Anleitung (Tipps), Glossar |
| 27 | 06.12.2026 | Website und PDF zeigen oben Bauzeit und Programmversion; website_starten.sh liefert ohne Browser-Zwischenspeicher; neues Prüfskript tools/doku_pruefen.py (Vorgabe 2 abgesichert) |
| 28 | 06.12.2026 | Website-Start: neuer Abschnitt „Projekt-Website und PDF ansehen“ in der Anleitung (Strg + C, `--ohne-browser`, `--port`, `--neu-starten`, http://localhost:8080/doku); Aufrufe, Tests, Protokoll |
| 29 | 06.12.2026 | Version 1.6.0: Vorgaben 37/38, Abschnitt „Veröffentlichung auf GitHub“, Aufrufe (Veröffentlichung, `?lang=en`, Sprachtest), englische Fassung aller Kapitel in `doku/en/quellen` (Website `doku/website/en`, PDF `doku/en/World_Receiver_Documentation.pdf`, F1 englisch); Anleitung: Sprachschalter, /doku/en; Tests; Glossar (Git, GitHub, GPL-3.0, Repository, Commit, Sprachschalter, THIRD_PARTY_NOTICES) |
| 30 | 06.12.2026 | Kapitel „Windows 10 und 11 (Home und Pro)“ in der Anleitung, Windows-Tests mit Belegbildern aus der VM, Design-Kurznamen, Vorgabe 39, Aufrufe (Windows-Paket, VM-Test), Glossar (Batch-Datei, Cross-Compiler, eingebettetes Python, SmartScreen, VM/QEMU/KVM, Wine) |
| 31 | 06.12.2026 | Gesamtdurchsicht vor der Veröffentlichung: alle Kapitel korrekturgelesen (DE/EN), veraltete Angaben mit „damals/heute“ erklärt, Querverweise auf genaue Kapitelnamen, Glossar ergänzt und alphabetisch, PDF mit Seitenzahlen und neuem Druck-Layout, neue Anleitungsbilder, Abschnitt „Prüfung der Dokumentation vor der Veröffentlichung“ in den Tests, DRM-Ergebnisse, Vorgabe 40 |
| 32 | 06.12.2026 | Alle Bilder der englischen Doku mit englischer Oberfläche: Windows-Bilder mit englischem Windows, 19 Testbelege nachgestellt (tools/belegbilder_en.py); Bild-Sprachprüfung ohne Ausnahmen per Texterkennung in pdf_pruefen.py; Nachtrag im Kapitel „Tests und Prüfliste“ |
| 33 | 06.12.2026 | Letzte Gesamtprüfung: Rechtschreibung, Zuordnungen, Umbrüche (geschützte Leerzeichen Zahl–Einheit, Tabellenzeilen), Entfernungen vom Wohnort entfernt, Kapitel Hardware in EN, Lesezeichen/Tags im PDF, Glossare DE/EN gleich |
| 34 | 07.12.2026 | Arbeitsprotokoll vervollständigt (bis 07.12.2026) und umbenannt in „Arbeitsprotokoll: Dauer und Tokens je Schritt“, neue Zusammenfassung nach Phasen |
| 35 | 07.12.2026 | Veröffentlichung: Git-Autor ist das GitHub-Konto des Besitzers (private noreply-Adresse), Claude als Mitautor in jedem Stand, Abschnitt „Mitwirkende“ in der README |
| 36 | 08.12.2026 | Programm 1.6.1: Klick-Test für alle Bedienelemente in 5 Fenstergrößen (Kapitel Tests, Aufrufe), Design 27 in Handy-Breite korrigiert, Glossar „elementFromPoint“, Anleitung (Version, Fehlerhilfe) |
