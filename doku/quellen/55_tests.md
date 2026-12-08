# Tests und Prüfliste

Erster Stand: 05.12.2026, Programmversion 1.3; fortgeschrieben bis Programmversion 1.6.0 (06.12.2026). Jeder Abschnitt beschreibt den Programmstand zur Zeit des Tests. Alle Tests liefen auf einem eigenen Testserver (Port 8099, eigene Einstellungsdatei), damit das laufende Programm des Auftraggebers nicht gestört wird. Verbindungen zu Empfängern waren kurz und immer einzeln.

## Morse-Dekoder: eigener Dekoder gegen ggmorse

Auf Hinweis des Auftraggebers wurde der bewährte Open-Source-Dekoder **ggmorse** (Georgi Gerganov, MIT-Lizenz, github.com/ggerganov/ggmorse) als Datenstrom-Programm übersetzt (`tools/ggmorse/ggmorse_stream`) und mit dem eigenen Dekoder an denselben Tonaufnahmen verglichen: 8 künstliche Aufnahmen mit bekanntem Text sowie zwei echte Aufnahmen aus dem 40-m-Band (DK0TE, 04.12.2026).

| Aufnahme | Sollte | Eigener Dekoder | ggmorse |
|---|---|---|---|
| 18 WpM, 15 dB | CQ CQ DX DE UA4ANV UA4ANV UA4ANV DX K | fehlerfrei | fehlerfrei |
| lange Zeichen-/Wortpausen (4,5 / 9 Punkte) | dto. | fehlerfrei | fehlerfrei |
| 22 WpM, Temposchwankung ±10 %, 12 dB | dto. | fehlerfrei | fehlerfrei + 1 Zeichen zu viel |
| starkes Fading (Signal schwankt um 20 dB) | dto. | teilweise („UA4ANIE UASTANV …“) | unbrauchbar |
| 28 WpM, sehr lange Pausen | dto. | fehlerfrei | Wörter auseinandergerissen („U A 4 A N V“) |
| nur 3 dB Abstand zum Rauschen | dto. | fehlerfrei | fehlerfrei |
| zweite Station mit 900 Hz daneben | dto. | fehlerfrei | fehlerfrei |
| 20 WpM | CQ CQ DE DL1ABC DL1ABC PSE K | fehlerfrei | fehlerfrei |
| echte Funkverbindung 7015 kHz | (unbekannt) | „… VY73 S ES GLDB … HR DE DE HA 8 SIS …“ | „… VYDE 3 S EJ S ES MELDLDB … DE DE HA8 SIS“ |
| nur Rauschen (7025 kHz) | nichts | **nichts** | viele Fehlzeichen („I5ESE?5E?IH?H…“) |

Ergebnis: Der eigene Dekoder ist gleich gut oder besser und zeigt bei Rauschen **keinen** Unsinn. In 40 weiteren Fehlalarm-Versuchen (Rauschen, Dauerträger, Zufallstastung, sprachähnliche Signale) erschien kein einziges Zeichen. Er bleibt deshalb im Programm, ggmorse liegt zum Vergleich unter `tools/ggmorse`. Ein schmales digitales Filter um den stärksten Ton ist bereits eingebaut: Der Dekoder misst nur in einem etwa 125 Hz breiten Bereich um die erkannte Tonhöhe (Goertzel-Verfahren), auch wenn der Empfangsfilter 2,7 kHz breit ist (seit Version 1.5.8 etwa 75 Hz je Ton, siehe „Morse-Erkennung verbessert“).

Verbesserungen dieser Runde: Die Grenze zwischen Zeichen- und Wortpause wird jetzt aus den gemessenen Pausen gelernt (zwei Gruppen, geometrische Mitte, Sendepausen über 12 Punkten zählen nicht). Dadurch kommt das Beispiel des Auftraggebers „CQ CQ DX DE UA4ANV UA4ANV UA4ANV DX K“ sauber heraus, statt „U A 4 A N V“. Ungültige Tonfolgen erscheinen als Punkt-Strich-Muster (z. B. „[·−−·−]“) statt als Kasten.

## Klartext: Anteil „unbekannt“ vorher und nachher

Gemessen an fünf Texten, darunter Live-Mitschriften des Auftraggebers mit Lesefehlern („CQ CQDXDE UA4ANV U A 4 A N V …“, „F QDX DE U A4 A N V …“, „IALF HALFSQ …“), zusammen 131 Wörter:

| | Version 1.2 | Version 1.3 |
|---|---|---|
| „nicht im Wörterbuch / unbekannt“ | 76 von 131 Wörtern (58 %) | entfällt |
| „vermutlich Lesefehler“ (zusammengefasst) | – | ca. 5 % |
| „Wort (nicht im Wörterbuch)“ | – | ca. 2 % |
| zerrissene Rufzeichen wieder zusammengesetzt | nein | ja (UA4ANV ×4) |

Grundlagen: 461 Abkürzungen, 60 Q-Gruppen, 32 Betriebszeichen aus 12 Quellen (u. a. de.wikipedia „Liste von Abkürzungen im Amateurfunk“, „Q-Schlüssel“, en.wikipedia „Morse code abbreviations“, „Prosigns for Morse code“, ÖVSV-Wiki, qsl.net/dk5ke), Rufzeichen-Präfixe vollständig aus **cty.dat** von country-files.com (4862 Präfixe, 2784 Sonderrufzeichen, lokal zwischengespeichert, höchstens monatlich neu geladen), dazu Vornamen- und Wortliste.

## DX-Cluster-Abgleich

Das Programm fragt höchstens einmal pro Minute die letzten 500 öffentlichen Spots des **HamQTH-DX-Clusters** ab (ohne Anmeldung, es werden keine Daten vom Auftraggeber übertragen) und zeigt die Rufzeichen an, die in den letzten Minuten auf ±1,5 kHz um die eingestellte Frequenz gemeldet wurden. Dekodierte Bruchstücke, die bis auf ein Zeichen zu einem dieser Rufzeichen passen, werden als „vermutlich … (laut DX-Cluster-Spot)“ erklärt. Das **Reverse Beacon Network** (telnet.reversebeacon.net:7000) verlangt zur Anmeldung ein Rufzeichen. Ohne Zustimmung des Auftraggebers und ein eigenes Rufzeichen wird es nicht genutzt.

## S-Meter darf nicht springen

In allen damals 29 Designs (heute 27) wurden neun Pegel von −130 bis −20 dBm (S0 bis S9+53) eingestellt und die Position der Skala gemessen. Ergebnis: Die Skala steht in **allen 29 Designs** an genau einer Position. Der Text darunter hat feste Breite und Ziffern gleicher Breite.

## Pflichttest: jede neue Zeile oben (beide Spalten)

**Vorgabe (Auftraggeber, 05.12.2026, 02:05):** Jede neue Zeile bzw. Erkennung steht OBERHALB der vorherigen, in der Morse- und in der Klartext-Spalte. Bis Version 1.3 stand nur jeder neue *Abschnitt* oben, innerhalb eines Abschnitts wuchs der Text nach unten. Das war falsch. Seit Version 1.4 ist jedes Wort eine eigene Zeile, und die neueste steht immer ganz oben.

**Test `tools/tests/test_reihenfolge.py` (dauerhaft in der Testsuite, ohne Internet):** Er speist 44 Wörter in vier Abschnitten ein, darunter eine Sendepause von über 4 s, einen Frequenz- und Betriebsartwechsel, ein auseinandergerissenes Rufzeichen („U A 4 A N V“), ein Betriebszeichen und eine Störung. Die Eingabe läuft Zeichen für Zeichen. Nach **jedem Zeichen** (bei 1366 px und im ersten Durchgang) bzw. nach **jedem Wort** wird in beiden Spalten geprüft:

1. Die oberste Zeile ist die neueste, im DOM (Reihenfolge der Elemente) und auf dem Bildschirm (Position), und sie liegt sichtbar oben in der Spalte.
2. Alle Zeilen sind streng absteigend nach Entstehung geordnet, im DOM und auf dem Bildschirm.
3. Die Spalte steht oben (scrollTop 0).
4. Zu jeder Morsezeile gibt es die Klartext-Zeile mit derselben Nummer. Stehen die Spalten nebeneinander, liegen beide auf derselben Höhe (±1,5 Bildpunkte).
5. Das gerade entstehende Wort ist als „live“ markiert und steht oben.
6. Das Rufzeichen UA4ANV wird nachträglich zusammengesetzt; die Teilzeilen zeigen „↳ gehört zu UA4ANV“, ohne dass sich die Reihenfolge ändert.
7. „Kopieren“ liefert den Text chronologisch (älteste Zeile zuerst).
8. Nach dem Blättern erscheint „▲ neue Meldungen“; ein Klick springt nach oben.

**Ergebnis: bestanden in allen damals 29 Designs (heute 27) × 3 Fenstergrößen (87 von 87), keine Skriptfehler.** Im ersten Lauf fielen zwei Dinge auf, beide sind behoben. Erstens standen Wort und Übersetzung nicht auf gleicher Höhe, weil die beiden Textfelder unterschiedlich hoch beginnen; jetzt werden sie oben bündig ausgerichtet. Zweitens summierten sich Rundungsfehler auf 2 Bildpunkte; jetzt wird mit exakten Höhen gerechnet.

**Test `tools/tests/test_aufnahme.py` (Ende zu Ende):** Er schickt eine echte Aufnahme von DK0TE (7015 kHz, CW) und eine künstliche Aufnahme mit bekanntem Text durch den Dekoder in beide Spalten. Nach jeweils 2 Sekunden Ton wird die Reihenfolge geprüft. Ergebnis: bestanden. Der bekannte Text „CQ CQ DE DL1ABC DL1ABC PSE K“ wird vollständig gelesen.

**Live an DK0TE (Port 8099, `tools/tests/live_kurztest.py`):** Verbindung und Abstimmung funktionierten. Am 05.12.2026 gegen 01:20 UTC war auf 7004–7040 kHz und auf dem Funkfeuer FHA (473 kHz) aber kein Morsesignal klar genug für eine Mitschrift. Der Test lief deshalb ohne Text und ohne Fehler. Die Reihenfolge mit echtem Ton ist durch die Aufnahme oben belegt.

![Echte Aufnahme DK0TE: neueste Zeile oben, Wort und Übersetzung auf gleicher Höhe](bilder/anl_morse.jpg){width=55%}

## Klartext: neue Quellen (Version 1.4)

Auf Wunsch des Auftraggebers wurden weitere frei verfügbare Listen eingebunden: das Ding-Wörterbuch Englisch–Deutsch der TU Chemnitz (15.757 häufige Wörter), deutsche und englische Häufigkeitslisten (FrequencyWords), 6746 Funkfeuer mit Kennung (OurAirports), das NCDXF-Bakennetz, Kennungen aus dem EiBi-Sendeplan sowie eine Morse-Ähnlichkeitssuche. **Ergebnis an einem echten Mitschnitt des Auftraggebers** vom 05.12.2026 (7005 kHz, LSB, 197 Einträge): 111 übersetzt, 15 als Teil eines zusammengesetzten Rufzeichens, 25 Störungen, 3 „vielleicht“, 6 unbekannte Wörter, 37 Lesefehler. Die Meldung „nicht im Wörterbuch“ gibt es nicht mehr. Die verbleibenden Lesefehler sind Zeichen, die so nie gesendet wurden. Die Ursache war der Empfang in LSB mit 2,7 kHz breitem Filter, bei dem mehrere Morsesender zugleich durchkommen. Deshalb zeigt das Programm jetzt den Tipp, die Taste CW zu benutzen.

Die Ähnlichkeitssuche war anfangs zu großzügig: Bei Zeichensalat fand sie zufällige Treffer (z. B. ENTIKE → ALC). Sie arbeitet jetzt nur noch mit dem Kernwortschatz des Funkverkehrs, ab 8 Punkten/Strichen und mit ähnlicher Zeichenzahl, und meldet nur eindeutige Treffer als „vielleicht“.

## Prüfung des Auftraggebers vom 05.12.2026 (01:32): Ursache „alte Farben“

Bildschirmfotos des Auftraggebers (damalige Design-Nummern bei 29 Designs: Designs 21, 23, 26, Klartext mit „nicht im Wörterbuch“, Design 22 mit kleinem Auge) zeigten einen **älteren Programmstand**. Der Browser hatte die Programmdateien zwischengespeichert, obwohl sie auf der Festplatte schon geändert waren. Seit Version 1.4 haben alle Programmdateien eine Versionskennung im Namen (`?v=1.4`), und der Server verbietet das Zwischenspeichern. Zusätzlich wurden behoben: das Schild „Schritt“ unter dem Drehregler in Design 21 (stand auf den hellen Strahlen), das S-Meter in Design 28 (Skala und Wert jetzt untereinander, dadurch kein Springen mehr) und die blasse Unterzeile der Speicherplätze.

## Kontrastprüfung Version 1.4

Die automatische Prüfung aller 29 Designs (damals 29 Designs mit damaliger Nummerierung; heute 27) in drei Größen lief nach dem Umbau erneut. Dabei fielen zwei echte Schwächen auf, beide sind behoben. Erstens war die Fehlermeldung in der Kopfleiste (z. B. „Das Programm wurde in einem anderen Browserfenster geöffnet“) in den Designs 17, 18, 19, 23, 25 und 26 in Warnfarbe auf farbiger Leiste schlecht lesbar (1,8–4,2 : 1). Sie behält jetzt die Schriftfarbe der Leiste und bekommt einen Warnrahmen. Zweitens waren die kleinen Zeitstempel über den Wörtern in Design 3 mit 3,7 : 1 zu blass; sie sind jetzt 12 px groß und fett. Die übrigen Meldungen (hervorgehobene Live-Zeile, am unteren Rand angeschnittene Zeile, bekannte Messfehler aus der Prüfliste unten) wurden an Bildausschnitten geprüft: alles gut lesbar.

## Weitere Funkarten (Version 1.5)

Jede Funkart wurde in drei Stufen geprüft. Erstens mit **künstlichen Signalen** mit bekanntem Inhalt (Rauschen, Frequenzversatz, Drift, Schwund), dazu mit Fehlalarm-Tests: Rauschen, Sprache und die jeweils anderen Funkarten dürfen nichts ausgeben. Zweitens mit **echten Aufnahmen** von einem KiwiSDR in Süddeutschland (05.12.2026, 11:12–12:01 UTC). Drittens **live im fertigen Programm** (Port 8099, `tools/tests/live_funkarten.py`, zwei Empfänger in Deutschland). Die dauerhaften Tests stehen im Ordner `tools/tests`. Aufruf aller Tests:

```
cd ~/Weltempfaenger && for t in test_rtty_navtex test_fax_sstv test_psk_dcf_ncdxf test_digimodi test_drm; do tools/venv/bin/python tools/tests/$t.py | tail -1; done
```

| Funkart | künstlich | echte Aufnahme | live im Programm |
|---|---|---|---|
| RTTY | 100 % bis 0 dB, 98 % bei −3 dB, kein Fehlalarm | DWD 7646 und 10.100,8 kHz fast fehlerfrei („TAURUS-W (35.7N 30.0E) SST: 20 C …“) | DWD 7646 kHz: „CQ CQ CQ DE DDK2 DDH7 DDK9 … FREQUENCIES 4583 KHZ 7646 KHZ 10100.8 KHZ“, 50 Bd/450 Hz/umgekehrt automatisch erkannt |
| NAVTEX | 99–100 % (nach Korrektur der Bitreihenfolge) | **abends 518 kHz (05.12., 19:00 UTC, DK0TE): Seewetterbericht von Pinneberg lesbar**, Kopf „ZCZC SE49“ = Pinneberg · Wettervorhersage · Nr. 49: „NAVTEX-HAMBURG … WEATHERFORECAST FOR GERMAN BIGHT … WIND: SOUTH 3 TO 4 … SEA: NORTHERN PART 1 METER“; zweite, schwächere Meldung (Navigationswarnung NAV. WARN. NO 649) mit Lücken. Tagsüber (490 und 518 kHz) nur Rauschen, Dekoder korrekt stumm | – |
| Wetterfax | Korrelation 0,97 (Schräglage ±50 ppm ausgeglichen) | DWD 7880 kHz: lesbare Karte „Temperature 850 hPa … © 2026 Deutscher Wetterdienst“ | DWD 7880 kHz: Bild entsteht Zeile für Zeile (gestartet mitten in einer Sendung) |
| SSTV | Korrelation 0,83–0,99 je Modus | zwei Bilder in 10 Minuten: SM7YTC (Scottie 1), G6VUE (Martin 2) | in 5 Minuten auf 14.230 kHz kein Bild gesendet (Signal vorhanden, keine VIS-Kennung) |
| PSK31 | 98 % bei −8 dB, zwei Signale getrennt | echtes Gespräch SQ5AKY–PA4ARP | „RSQ: 599 599“, „Hi OM fine copy! IMD -37dB S/N 39dB“ |
| FT8 | −5 und −12 dB dekodiert, SNR ±1 dB | 60 Stationen in 4 Zeitschlitzen | 16 Stationen pro Schlitz, 34 Kartenpunkte, mit Erklärung |
| FT4 | −8 dB dekodiert | – | 5 Stationen pro Schlitz, 28 Zeilen in 40 s |
| WSPR | −22 dB dekodiert | 10 Baken in 4 Minuten | siehe unten |
| DCF77 | Zeit bei −3 dB, Sommerzeit, Datumswechsel | „Samstag, 05.12.2026, 12:29 MEZ“ | „Samstag, 05.12.2026, 13:12 MEZ – Abweichung der PC-Uhr: +0,0 s“ |
| NCDXF-Baken | 5 Baken richtig eingestuft | OH2B Finnland 23 dB, bis 0,1 W | Zeitplan „jetzt: JA2IGY Japan, als Nächstes: RR9O“; die Baken zu dieser Zeit nicht hörbar |
| DRM | 53 Prüfungen (Protokoll, Paketzerlegung, Status) | – | Start und Statusmeldungen an einem KiwiSDR in Deutschland. **Live mit Ton am 06.12.2026** (Hintergrundauftrag `tools/tests/drm_termine.sh` über DK0TE): 17:05 UTC 9720 kHz „SNR Tiganesti E1“ (Rumänien), AAC, SNR bis 21 dB, alle Dekoderstufen grün, Ton dekodiert, nach 22 s Schwund; 18:05 UTC 9570 kHz: Empfänger lehnte DRM wegen Auslastung ab (richtig gemeldet); 19:05 UTC 6110 kHz: „SNR Tiganesti E1“ und „BBC WS“, SNR bis 21,3 dB, Tonteil in 61 von 87 Sekunden fehlerfrei, Ton dekodiert |

Alle Live-Läufe: Reihenfolge „neueste Zeile oben“ geprüft (in Ordnung), keine Skriptfehler.

**Fund beim Live-Test:** Ein Empfänger erlaubt pro Tag 60 Minuten je Internetadresse. Die waren durch die Testaufnahmen aufgebraucht, und das Programm versuchte immer wieder neu zu verbinden. Jetzt erkennt es die Meldung „ip_limit“ als **Tageslimit** und weicht auf einen anderen Empfänger aus.

![Live: FT8 auf 7074 kHz (abends, 40 m) – 18 Stationen mit Erklärung und Karte](bilder/beleg_live_ft8.jpg){width=48%}

![Live: RTTY des DWD auf 7646 kHz mit Erklärung](bilder/beleg_live_rtty.jpg){width=48%}

![Live: PSK31 auf 14.070 kHz](bilder/beleg_live_psk31.jpg){width=48%}

![Live: Zeitzeichen DCF77](bilder/beleg_live_dcf77.jpg){width=48%}

![Echte Aufnahme: Wetterkarte des DWD, 7880 kHz (gedreht)](bilder/beleg_fax_dwd.jpg){width=45%}

![Echte Aufnahme: zwei SSTV-Bilder von 14.230 kHz (SM7YTC, Scottie 1; G6VUE, Martin 2)](bilder/beleg_sstv.jpg)

## Verbindung halten: Langtests an DK0TE

| Lauf | Was geschah | Folge |
|---|---|---|
| 1 | 10 s nach dem simulierten Netzfehler trennte DK0TE mit „too_busy“. Das Programm wich korrekt auf einen Ausweichempfänger aus. | Ursache im KiwiSDR-Quelltext gefunden: Kontingent für „Fremdprogramme“. Gesperrte Empfänger werden markiert und übersprungen. |
| 2 | Warnung nach 28 min ✓, „Ich höre noch zu“ geklickt, trotzdem nach 30 min getrennt; Grund „Inaktivität“ richtig erkannt, „Weiterhören“ ✓ | Der Empfänger rundet die Frequenz auf 10 Hz; die 1-Hz-Verstellung zählte nicht. Jetzt 10 Hz und sofort zurück. |
| 3 | Warnung nach 28 min ✓, „Ich höre noch zu“ geklickt, **danach weitere 30 Minuten verbunden** (über die alte Grenze hinaus) ✓. Ohne weitere Bedienung trennte DK0TE nach 58 min; Grund „Inaktivität“ erkannt ✓, „Weiterhören“ verband sofort wieder ✓. **Ergebnis: bestanden** (`tools/tests/ergebnis_reihenfolge/verbindung_lang.log`) | Korrektur wirkt |

## Dauertest: Spalten bündig, Knöpfe auf gleicher Höhe

**Vorgabe (Auftraggeber, 05.12.2026, 13:53):** Die Ausgabefelder der beiden Spalten am Rand beginnen auf gleicher Höhe. Die Knöpfe „Kopieren“ und „Löschen“ stehen auf gleicher Höhe. Bisher lag das rechte Feld je nach Design bis zu 15 px tiefer, weil über ihm eine andere Kopfzeile steht (DX-Cluster statt Status und Messwerte). Außerdem rutschte „Löschen“ in eine eigene Zeile unter „Kopieren“.

**Lösung:** Das Programm gleicht den Höhenunterschied der Kopfzeilen immer aus, auch wenn die Felder leer sind, und auch bei jeder Größenänderung, jedem Design- und Funkartwechsel. „Kopieren“ und „Löschen“ bilden ein festes Paar. Die Knopfzeilen beider Spalten sind gleich hoch, deshalb liegen auch die **Unterkanten** gleich.

**Nachtrag 14:28 (Wunsch des Auftraggebers zur Fußzeile):** Unter beiden Spalten steht jetzt ein Raster mit zwei Zeilen. In Zeile 1 stehen „☑ Auto“ und „☑ Klartext“ auf gleicher Mittellinie. In Zeile 2 stehen „Kopieren“ und „Löschen“ sowie „☐ Störungen aus“, mittig zu den Knöpfen. Alles ist linksbündig: „Kopieren“ beginnt genau unter dem Haken von „Auto“, „Störungen aus“ genau unter „Klartext“. Die Symbole in den Knöpfen haben eine feste Größe, deshalb stehen die Beschriftungen „Kopieren“ und „Löschen“ auf gleicher Grundlinie. Der Test misst diese fünf Werte zusätzlich (je höchstens 1 px Abweichung). **Nachtrag 17:22:** „Löschen“ endet jetzt rechtsbündig mit dem Ausgabefeld der Morse-Spalte, „Kopieren“ bleibt linksbündig unter „Auto“. Auch das wird gemessen (rechte Kanten, ±1 px). Ergebnis wieder: 324 von 324 bestanden.

**Test `tools/tests/test_buendig.py`:** 27 Designs × 3 Fenstergrößen × 4 Zustände (Morse leer, Morse mit Text, RTTY mit Text, FT8 mit Karte) = 324 Fälle. Gemessen werden: Abstand der Oberkanten (Soll 0 px, erlaubt 0,5 px), Abstand der Unterkanten (erlaubt 1,5 px) und Versatz zwischen Kopieren und Löschen (Soll 0 px). **Ergebnis: bestanden, 324 von 324.** Im ersten Lauf ragte im Smartphone-Design die Karte 2 px unten heraus; die Mindesthöhe der Karte ist jetzt kleiner. Die Bilder aller Designs (1920 px) wurden angesehen.

![Design 26 (Rack): beide Felder oben und unten bündig, Kopieren und Löschen nebeneinander](bilder/beleg_buendig_rack.jpg){width=48%}

## Aktualität von PDF und Website (06.12.2026)

**Vorgabe des Auftraggebers (11:23):** PDF und Website immer aktuell halten.

**Stand bei der Prüfung:** PDF, Website und F1-Anleitung hatten den Stand 11:19 und enthielten Version 1.5.8 samt Arbeitsprotokoll und Änderungsverlauf bis einschließlich der Morse-Verbesserung. Seitdem war keine Datei geändert worden.

**Abgesichert:**

- Website und PDF zeigen oben „Stand: Datum Uhrzeit · Programmversion x.y.z“.
- `website_starten.sh` verbietet dem Browser das Zwischenspeichern (`Cache-Control: no-store`); vorher hätte ein Browser eine ältere Fassung zeigen können.
- `tools/doku_pruefen.py` prüft vor jeder Meldung: Die Programmversion steht in Website, PDF und F1-Anleitung, und alle drei sind jünger als die zuletzt geänderte Programm- oder Doku-Datei.

## Letzte Prüfung vor dem Hochladen (06.12.2026, 23:07–00:45)

**Vorgehen:** Vier Seitenprüfer (Teilaufgaben) lasen beide PDFs Seite für Seite als Bild und als Text: deutsch S. 1–98 und 99–195, englisch S. 1–94 und 95–187 (Seitenzahlen der damaligen Fassung). Alle Befunde wurden in den deutschen und englischen Quellen gemeinsam korrigiert, Umbrüche zentral (CSS und Filter).

| Kategorie | vorher | nachher |
|---|---|---|
| persönliche Daten (Entfernungen vom Wohnort, Locator, QO-100-Richtung) | 4 | 0 |
| Kapitel fehlte im englischen PDF | 1 | 0 |
| Bild ↔ Text | 14 | 0 |
| Inhalt/Zahlen | 20 | 0 |
| Begriffe/Einheitlichkeit | 25 | 0 |
| Rechtschreibung/Grammatik/Zeichensetzung | 30 | 0 |
| Umbrüche (Zahl/Einheit, Tabellenzeilen, URLs) | ca. 60 | 0 |
| PDF-Eigenschaften (Lesezeichen, Tags fehlten) | 2 | 0 |

Nachher: 0 (siehe Prüfprotokoll `tools/tests/ergebnis_pdf/protokoll.md`).

**Neue Dauerprüfungen in `tools/pdf_pruefen.py`:**

- PDF-Eigenschaften: Titel, Lesezeichen, Tags, Sprache, Schriften, Metadaten,
- DE und EN gleicher Aufbau (Überschriften, Bilder, Tabellenzeilen),
- Zahlenformat je Sprache (deutsch: Tausenderpunkt und Dezimalkomma, englisch umgekehrt),
- erweiterte Prüfung persönlicher Daten: Entfernungen vom Standort, Orte im Umkreis, Postleitzahlen, 6-stellige Locator – auch im Text der Bilder (Texterkennung).

## Prüfung der Dokumentation vor der Veröffentlichung (06.12.2026, 19:38–20:40)

**Auftrag des Auftraggebers (19:38):** „Bitte unbedingt nochmal die PDFs auf Fehler aller Art überprüfen, ich möchte keine Fehler auf GitHub hochladen.“

**Vorgehen:** (1) neues Prüfskript `tools/pdf_pruefen.py` (läuft jetzt in `veroeffentlichung_erstellen.sh` mit; ohne „keine Befunde“ entsteht kein Git-Stand): Zeichensalat, Platzhalter, doppelte Wörter, Version auf dem Titelblatt, Seitenzahlen, leere Seiten, Designanzahl, persönliche Daten, deutsche Reste im englischen PDF, Rechtschreibung mit hunspell (de_DE/en_US, Projekt-Wortlisten `tools/pdf_woerter_*.txt`), überstehende/abgeschnittene Elemente in der Druckansicht, kaputte Bilder, interne Links, externe Links (HTTP-Status); geprüfte Ausnahmen mit Begründung in `tools/pdf_pruefen_ausnahmen.json`. (2) Sichtprüfung jeder Seite beider PDFs als Bild. (3) Korrekturlesen aller Kapitel deutsch und englisch (8 Teilaufgaben) inkl. Aktualität, Befehlen, Querverweisen. Prüfprotokoll: `tools/tests/ergebnis_pdf/protokoll.md` (vorher: `protokoll_vorher.md`).

| Kategorie | vorher | nachher |
|---|---|---|
| automatische Prüfung gesamt (Kandidaten) | 1244 | **0** |
| davon Rechtschreibung DE / EN (Kandidaten, überwiegend Fachbegriffe) | 662 / 506 | 0 / 0 (echte Fehler korrigiert, Fachbegriffe in Wortlisten) |
| externe Links nicht erreichbar | 16 (2 tot, 14 Bot-Sperre 403) | 0 (2 ersetzt, 403-Seiten von Hand bestätigt) |
| Sichtprüfung jeder Seite (5 Durchgänge) | 1. Durchgang: 13 Fehlerarten auf ca. 120 Seiten | 2.: 8 Arten · 3.: 12 Einzelbefunde · 4.: 2 · 5.: 2 · **danach 0** (Prüfung der letzten beiden Korrekturen am Bild bzw. Text) |
| Korrekturlesen: behobene Stellen (DE + EN) | – | ca. 400 (Rechtschreibung/Grammatik ca. 30, Zeichensetzung ca. 180, Inhalt/veraltet ca. 75, Querverweise ca. 30, Befehle 0 Fehler bei ca. 150 geprüften, Glossar +35 DE / +38 EN Einträge) |

**Wichtigste Korrekturen am Layout:** PDF jetzt mit Seitenzahlen („Seite N von M“); hohe Bilder werden nicht mehr über Seiten geteilt; Tabellen nehmen ihre Spaltenbreiten aus dem Inhalt (vorher gleich breite Spalten mit Trennungen mitten im Wort); Codeblöcke brechen nur, wo nötig; „--“ bleibt „--“ (vorher Gedankenstrich); keine halbleeren Seiten mehr durch lange Tabellenzeilen. Anleitungsbilder neu bei 1920 px (Morse-Dekoder und Klartext nebeneinander, wie beschrieben), Morse-Bild aus einer echten DK0TE-Aufnahme.

**Nachtrag 21:47 – Hinweis des Auftraggebers:** Die Windows-Bilder in der englischen Anleitung zeigten das Programm auf Deutsch. **Ursache:** Die Sichtprüfungen hatten deutsche Bilder im englischen PDF nur auf eine erklärende Bildunterschrift geprüft („German Windows“) und dann als bewusst gewertet – für die Anleitung (nicht für historische Testbelege) ist das falsch. **Behebung:** In der Test-VM englisches Windows installiert (Sprachpaket en-US), Programm dort englisch gestartet (Fenster meldet sich automatisch englisch, weil Windows englisch ist), beide Bilder neu nach `bilder/en/`. **Neue Dauerprüfung:** `tools/pdf_pruefen.py` liest jetzt den Text jedes Bildes per Texterkennung (tesseract, deutsch + englisch) und meldet Oberflächen in der falschen Sprache – deutsche Wörter in Bildern der englischen Doku, englische in der deutschen; ohne Ausnahmen. **Nachtrag 22:11 (Auftraggeber):** Auch alle Testbelege der englischen Doku wurden mit englischer Oberfläche nachgestellt und neu aufgenommen (19 Bilder in `doku/bilder/en/`, Skript `tools/belegbilder_en.py`; live FT8 abends auf 40 m mit 25 Stationen, RTTY des DWD (DDK9, 10.100,8 kHz), DCF77; PSK31 aus der echten DK0TE-Aufnahme, weil nachts kein PSK31-Verkehr war). Vorher: 2 Befunde (Windows-Bilder) bzw. 19 Bilder mit deutscher Oberfläche, nachher: 0.

**Weitere Layout-Korrekturen aus den Durchgängen 2–5:** breite Auswahlliste auf Querformat-Seiten; jedes Design im Designkapitel auf eigener Seite; englische Designbilder neu (englische Oberfläche und Namen); Datumsangaben und Kürzel wie GPL‑3.0, CC‑BY‑SA mit geschütztem Bindestrich; Befehle mit Optionen nicht mehr am Bindestrich getrennt („Weitere Startvarianten“ als Liste mit Codeblöcken).

**Dabei gefundene und behobene Programmfehler:** Design 4 „Retro 70er Hi-Fi“: aktive Taste mit zu wenig Kontrast (3,7 : 1); Design 20 „1920er Detektor/Röhrenradio“: obere Skalenzeile im runden Rahmen; Design 14 „Neon-Cyberpunk“: 1 Bildpunkt waagerechtes Blättern bei 1366 px; Design 24 „1990er PC-Software“: Fenstertitel im englischen Modus noch deutsch; Randleiste bei Fenstern bis 1750 px: bei vielen Optionen (Wetterfax) überdeckten sich die Felder – jetzt wächst die Leiste mit, die Textfelder blättern selbst. Außerdem:

**Programmfehler „Knöpfe verdeckt“:** In Design 27 „Smartphone-App“ (Fenster bis ca. 1600 px) und bei 1366 × 768 in den Designs 9 und 15 lag das Ausgabefeld über „Auto“, „Kopieren“ und „Löschen“ (nicht anklickbar; in der Fehlerhilfe als bekannter Darstellungsfehler beschrieben). Behoben; neuer Dauertest `tools/tests/test_klickbar.py` (27 Designs × 3 Größen, 5 Bedienelemente): bestanden.

## Windows-Version und Design-Kurznamen (06.12.2026, 16:07–16:45)

**Wünsche des Auftraggebers (16:07):** 1. englischer Designname im Knopf abgeschnitten („1 · Professional communications rec…“) → „Prof. com. receiver“; 2. Ist das Programm unter Windows Home/Pro lauffähig? In Sandboxen testen und eine Windows-Version erzeugen (ab Windows 10 Home).

**Design-Kurznamen:** Messung aller 27 Designs deutsch und englisch in 3 Fenstergrößen: abgeschnitten waren nur EN „1 · Professional communications receiver“ und DE „22 · 1970er Kurzwellen-Weltempfänger“. Im geschlossenen Knopf stehen jetzt „1 · Prof. com. receiver“ bzw. „22 · 1970er KW-Weltempfänger“ (Liste unverändert). Neuer Dauertest `tools/tests/test_designknopf.py`: bestanden (0 abgeschnitten, Umschalten zeigt den Kurznamen).

**Windows-Tauglichkeit (geprüft und angepasst):** Pfade mit Leerzeichen und Umlauten (Python, kein Problem); Startskripte `.sh` → neues plattformunabhängiges Startprogramm `programm/starten.py` und `Weltempfaenger starten.bat`; Port-Prüfung (unter Windows erlaubt `SO_REUSEADDR` das Mitbenutzen belegter Ports → dort exklusive Prüfung); Dekoder-Aufruf (`.exe`, niedrige Priorität ohne `os.nice`, kein Konsolenfenster); Browser öffnen (`webbrowser` statt `xdg-open`); Zeichenkodierung (UTF-8-Modus `-X utf8`, Konsole `chcp 65001`); schreibgeschützter Programmordner → Einstellungen in `%APPDATA%\Weltempfaenger`; Meldungen nach Windows-Sprache deutsch/englisch.

**Windows-Paket:** `tools/windows_paket_bauen.sh` (eingebettetes Python 3.13.9 von python.org, aiohttp und numpy als Windows-Pakete, Programm, Doku DE/EN, Dekoder); `tools/windows_dekoder_bauen.sh` baut decode_ft8.exe, gen_ft8.exe und wsprd.exe mit MinGW-w64 statisch (nur Windows-Systembibliotheken nötig). Ergebnis `dist/Weltempfaenger-Windows-1.6.0.zip`, 85 MB.

| Prüfung | Ergebnis |
|---|---|
| Vortest mit Wine 10 | numpy bricht in Wine ab („ucrtbase.dll.crealf nicht implementiert“) – eine Lücke von Wine, kein Programmfehler; nicht weiter verfolgt. Dabei erschien versehentlich ein Wine-Fehlerfenster auf dem Bildschirm; Wine wird nicht mehr benutzt. |
| **Echte Windows-10-Home-VM** (offizielles Microsoft-ISO 22H2 deutsch, ohne Aktivierung, QEMU/KVM ohne Fenster, vollautomatische Installation mit `autounattend.xml`, Paket entpackt nach `Desktop\Wältempfänger Test` – mit Umlaut und Leerzeichen, Start per Startdatei wie ein Doppelklick) | Programm startet, Meldung deutsch mit richtigen Umlauten, Edge öffnet das Programm (Bilder im Abschnitt „Windows 10 und 11 (Home und Pro)“) |
| Test von außen (`tools/windows_vm/vm_test.py`, Server läuft in Windows) | **bestanden:** Doku DE/EN, beide PDFs, F1 englisch; Oberfläche DE, Umschalten EN; Empfang über DK0TE aus Windows heraus (S8 bzw. S9+15); **FT8 mit decode_ft8.exe: 19 bzw. 24 Zeilen in 2 Läufen; WSPR mit wsprd.exe: 10 Baken**; keine Seitenfehler |
| Automatischer Windows-Test auf GitHub (`.github/workflows/windows.yml`: Bau unter Ubuntu, Test auf „windows-latest“ mit Umlaut-Ordner, Startdatei, 6 Seiten, FT8-Testsignal) | eingerichtet; läuft nach dem Hochladen auf GitHub |

![FT8 unter Windows: decode_ft8.exe in der Windows-VM dekodiert 14.074 kHz (DK0TE)](bilder/win_ft8_aus_vm.jpg)

## Englische Fassung und Veröffentlichung auf GitHub (06.12.2026, Version 1.6.0)

**Auftrag des Auftraggebers (12:04):** Projekt fertig machen zur Veröffentlichung auf GitHub; englische Version in eigenem Unterverzeichnis; Schalter Deutsch/Englisch in der Oberfläche; alle persönlichen Informationen in den übertragenen Dateien entfernen oder umbenennen. Hochladen macht der Auftraggeber selbst mit GitHub Desktop. Lizenz: GPL-3.0 (Entscheidung des Auftraggebers).

**Umsetzung:**

- **Sprachschalter** „🌐 EN“ / „🌐 DE“ in der Kopfleiste (zeigt die jeweils andere Sprache). `programm/web/sprache.js` übersetzt im englischen Modus jeden Text, jede Hover-Hilfe und jede Meldung, auch alles später Eingefügte; Grundlage ist das Wörterbuch `programm/web/lang/en_*.json` (1349 Texte, 179 Muster für Texte mit Zahlen und Namen), gebaut zu `lang/en.js` von `tools/sprache_bauen.py` (läuft in `doku/build.sh` mit). Empfangener Text (Morse, RTTY, NAVTEX …) und Sendernamen sind mit `data-roh` gekennzeichnet und bleiben unverändert. Zahlen im englischen Modus mit Dezimalpunkt (auch Frequenzanzeige und Taste „.“ im Tastenfeld).
- **Klartext-Spalte englisch** (`klartext_en.js`): eigene englische Tabellen für Abkürzungen, Q-Gruppen, Wettbewerbe, Länder, Funkjargon und häufige deutsche Funkwörter; englische Klartextwörter werden nicht übersetzt. Die Erkennung ist unverändert.
- **Englische Doku** in `doku/en/quellen` (alle 8 Kapitel), Website `doku/website/en/index.html`, PDF `doku/en/World_Receiver_Documentation.pdf`, F1-Anleitung `programm/web/anleitung_en.html`, Bilder `doku/bilder/en/`.
- **Startskripte und Server** melden sich je nach Systemsprache deutsch oder englisch.
- **Veröffentlichungsordner** `github/Weltempfaenger/` mit `./veroeffentlichung_erstellen.sh` (siehe Abschnitt „Veröffentlichung auf GitHub“).
- **Persönliches** auch im Arbeitsstand neutralisiert, wo es im Programm stand: Startwert des Standorts „Deutschland (Mitte)“ (51,16° N, 10,45° O) statt des Wohnorts, Beispielkoordinaten in Hilfen und Meldungen, Entfernungsangaben in der WebSDR-Liste, Beispieltext „NAME PETER“ statt des Vornamens in Bildern und Tests, Pfade in Meldungen aus dem tatsächlichen Programmordner.

| Prüfung | Ergebnis |
|---|---|
| Sprachtest `test_sprache.py`: 27 Designs × 3 Größen englisch (Kontrast WCAG, Überlauf, Verdecktes, deutsche Reste) und Umschalten DE → EN → DE | bestanden. Gefunden und behoben: Design „Touch-Konsole“ 1366 px drückte den Empfängernamen zusammen (englische Leiste passt knapp in eine Zeile); Design „1920er Detektor/Röhrenradio“: obere Skalenzeile lief in den runden Rahmen (auch deutsch). Bekannte Messfehler des Bildschirmfoto-Verfahrens (Leuchtränder, Farbverläufe; von Hand geprüft) sind im Test aufgeführt. |
| `test_profi.py` englisch (39 Zustände, nichts Deutsches übrig) | bestanden |
| `test_buendig.py` englisch und deutsch (je 324 Fälle) | bestanden |
| alle 13 deutschen Dauertests | bestanden (4 zunächst gestört, weil gleichzeitig Bildschirmfotos liefen – ein zweites Browserfenster trennt das erste; einzeln wiederholt: bestanden) |
| Morse-Messung deutsch und englisch | gleiche Werte wie vorher (231 Einträge, 74 % übersetzt, 16 % Lesefehler, 1 % Störung), englisch kein deutscher Text |
| Veröffentlichungsordner: Prüfung auf Vorname, Pfade, Ordnername, Wohnort, Koordinaten, Hausangaben, E-Mail, Sitzungskennungen (alle Dateien und Text der PDFs) | keine Fundstellen |
| Syntax nach der Bereinigung (Python, Shell, JavaScript) | erst 1 Fehler gefunden (ersetzter Pfad mit Anführungszeichen in einer Meldung, Koordinaten im Code), behoben; Prüfung fest ins Skript eingebaut |
| frischer Klon in einen leeren Ordner: `./setup.sh --digimodes --docs`, Start auf Port 8097 mit englischer Systemsprache, Verbindung mit DK0TE, Umschalten EN → DE, FT8 wählen, Doku-Bau | bestanden: Meldungen englisch, Browser (englisch) startet englisch, Empfang S9+11, keine Seitenfehler, Dekoder gebaut, Website/PDF/F1 DE+EN gebaut, keine fehlenden Bilder, nichts Ungewolltes im Git-Status |

### Website-Start (06.12.2026, 11:30–11:58)

**Anlass:** Der Auftraggeber drückte Strg + C im Fenster von `website_starten.sh` und bekam einen langen Python-Traceback (KeyboardInterrupt).

**Umbau:** `website_starten.sh` ruft jetzt `tools/website_server.py` auf (eigener kleiner Server statt `python3 -m http.server`).

| Prüfung (Port 8071/8072, die Ports 8070 und 8080 des Auftraggebers unberührt) | Ergebnis |
|---|---|
| Strg + C | nur „Website beendet.“, kein Traceback |
| Antwort-Kopf | `Cache-Control: no-store`, Kennung `X-Weltempfaenger` |
| Port belegt durch eigene Website, Antwort „n“ | „Nichts geändert – die laufende Website wird im Browser geöffnet.“, Ende ohne Fehler |
| `--neu-starten` | „Alte Website beendet.“, neue startet |
| Port belegt durch fremdes Programm | Hinweis mit Befehl `--port 8073`, Ende mit Code 2 |
| Ladevorgang abgebrochen (z. B. Browser schließt während der 19-MB-Seite) | vorher BrokenPipe-/ConnectionReset-Traceback, jetzt still |
| Programm (Testserver 8099): `/doku` | Weiterleitung auf `/doku/`, Website 200, PDF 200 (`application/pdf`), Programmseite `/` weiter 200 |

## Morse-Erkennung verbessert (06.12.2026, Version 1.5.8)

**Auftrag des Auftraggebers (07:47):** Meldungen wie „unleserlich / Störung“ und „vermutlich Lesefehler“ deutlich verringern, ohne falsche Übersetzungen zu erfinden.

**Messung (`tools/tests/test_morse_qualitaet.py`):**

- **Künstliche Aufnahmen** mit bekanntem Text: Zeichenfehlerrate.
- **Echte Aufnahmen** von einem Empfänger in der Schweiz mit breitem Filter (USB 2,7 kHz, mehrere Sender gleichzeitig, wie der Auftraggeber hört): Einordnung jedes Wortes.
- **Fehlalarm-Prüfung** mit Aufnahmen anderer Funkarten.

**Künstlich (Zeichenfehlerrate):**

| Fall | vorher | nachher |
|---|---|---|
| sieben Grundfälle (Tempo, Lücken, Drift, 3 dB, zweites Signal, DL1ABC) | 0 % | 0 % |
| Schwund | 24 % | **0 %** |
| drei Signale gleichzeitig (neu) | 5 % | **0 %** |
| Nachbarsender 150 Hz daneben (neu) | 64 % | **0 %** |
| Störträger (neu) | 100 % | **0 %** |
| Handtastung (neu) | 195 % (Unsinn nach Sendeende) | **0 %** |
| Contest-Wechselverkehr (neu) | 46 % | **9 %** |
| sehr schwach, −8 dB (neu) | 100 % (nichts) | 23 % |
| sehr starker Schwund (neu) | 62 % | 58 % |
| nur Rauschen (neu) | kein Text | kein Text |

**Echt (7 Aufnahmen, rund 230 Wörter):**

| | übersetzt | vermutet | unbekannt | Lesefehler | Störung |
|---|---|---|---|---|---|
| vorher | 56 % | 2 % | 3 % | 21 % | 19 % |
| **nachher** | **74 %** | 3 % | 5 % | **16 %** | **1 %** |

Auf dem ursprünglichen Korpus (5 Aufnahmen) sank Lesefehler + Störung von 38 % auf 15 %, übersetzt stieg von 59 % auf 72 %. **Fehlalarm:** WSPR, FT8, RTTY und PSK31 ergeben keinen Text. Aus der SSTV-Aufnahme liest der Dekoder „DE G6VUE G6VUE DE G6VUE“; das ist die echte Morsekennung der SSTV-Station am Ende ihrer Sendung (vorher 122 Zeichen Unsinn).

**Was geholfen hat (getrennt gemessen):**

- Der neue Dekoder allein senkt Lesefehler + Störung von 38 % auf 21 %; mit den Klartext-Ergänzungen sind es 15 %.
- Im Dekoder:
  - ein eigenes schmales Filter je Ton (etwa 75 Hz, 20-ms-Fenster),
  - Tonsuche über 200–2900 Hz, Dauerträger werden ignoriert,
  - bis zu 4 Spuren, nur eine wird ausgegeben; gewechselt wird erst nach 0,9 s Pause oder bei einem deutlich stärkeren Sender,
  - Schwellen mit gleitendem Maximum gegen Schwund,
  - wortweise Ausgabe mit Gütemaß (unsichere Wörter und reine E/T/I-Folgen werden zurückgehalten).
- Im Klartext:
  - Lesefehler mit gleicher Punkt-Strich-Folge wie ein mehrfach gelesenes oder gemeldetes Rufzeichen werden als „vielleicht …“ gedeutet,
  - Contest-Namen und Seriennummern werden erkannt.
- Nicht übernommen: strengere Gütegrenzen (weniger Lesefehler, aber echte Wörter gingen verloren).

**Grenzen:**

- Die Ausgabe kommt jetzt wortweise, etwa 0,3–0,5 s nach dem Wortende, statt Zeichen für Zeichen.
- Kurze Einwürfe einer zweiten Station können fehlen.
- Parallele Verbindungen werden nicht gleichzeitig gezeigt.
- Die Rechenlast liegt bei etwa 0,5 %.

Weiterhin bestanden: Reihenfolge, Aufnahme (jetzt schneller, Aufnahme wird nur einmal geladen), RTTY/NAVTEX, PSK31/DCF77/NCDXF.

## Ziehen markiert keinen Text mehr (06.12.2026, Version 1.5.7)

**Hinweis des Auftraggebers (08:32):** Beim Ziehen am waagerechten Abstimmrad wurden die Beschriftungen der Seite markiert, als wolle man sie kopieren.

**Ursache:** Der Browser startet beim Ziehen mit gedrückter Maustaste eine Textauswahl, sobald die Maus das Bedienelement verlässt.

**Behoben:**

- Rad, Drehknopf und Wasserfall verhindern das beim Drücken der Maustaste (`preventDefault`).
- Eine Auswahl, die doch entstanden ist, wird danach entfernt.
- Seitenweit ist Markieren nur noch dort möglich, wo es sinnvoll ist: Morse-, Klartext- und Funkart-Spalten, Eingabefelder, Dialoge und Info-Felder.

**Dauertest `tools/tests/test_markieren.py`, alle 27 Designs:**

- 9 Zieharten: Abstimmrad, Drehknopf im Kreis, Wasserfall, Umschalt-Ziehen, Abstimmstrich, Lautstärke, Bandbreite, Rauschsperre, Wasserfall-Boden. Die Maus fährt dabei jeweils weit über die Seite.
- Gegenprobe: Text in der Morse-Spalte lässt sich weiter durch Ziehen markieren.

Erster Lauf: 29 Fälle mit Markierung (vor allem bei Schiebereglern). **Nach der seitenweiten Regel: bestanden, 27 von 27 Designs.**

## Waagerechtes Abstimmrad unter dem Drehknopf (06.12.2026, Version 1.5.6)

**Wunsch des Auftraggebers (08:16):** ein zusätzlicher waagerechter Drehregler direkt unter dem Drehknopf. Beide sollen sich synchron bewegen, die Schrittwahl gilt für beide.

**Umgesetzt:**

- Ein liegendes Rändelrad in den Farben des jeweiligen Knopfs, mit mitlaufender Markierung.
- Bedienung: Ziehen, Mausrad, Klick links/rechts, Pfeil- und Bildtasten.
- Jede Frequenzänderung, gleich woher, dreht Knopf und Rad um dieselbe Zahl von Schritten.

**Test `tools/tests/test_daumenrad.py`:**

- **Synchronität**, 10 Bedienwege (Rad ziehen, Klick links und rechts, Mausrad am Rad und am Knopf, Bild-Taste, Knopf ziehen, Pfeiltaste, Abstimmen von außen, andere Schrittweite): Frequenz n Schritte, Knopf n · 15°, Rad n Rillen.
- **Lage in 27 Designs × 3 Größen:** direkt unter dem Knopf, keine Überlappung mit Knopf oder Schrittwahl, innerhalb des Bereichs, Hover-Hilfe vorhanden.
- **Ergebnis: bestanden.**

Die Layoutprüfung aller Designs (Überlauf, verdeckte Bedienelemente) blieb ohne neuen Befund. Erstes Testergebnis mit 4 Meldungen: Knopf-Ziehweg zu knapp gewählt und Schrägstellung im Cyberpunk-Design. Beides waren Messfehler, die Messung ist korrigiert.

## Rauschsperre im S-Meter erklärt (06.12.2026)

**Frage des Auftraggebers (08:11):** „Was bedeutet der gelbe Punkt in der Anzeige?“ Es ist die Schwelle der Rauschsperre. **Wunsch (08:13):** die Erklärung in die Anzeige selbst.

**Umgesetzt:**

- Am Punkt steht „Sperre S6“.
- Unter dem Messwert steht „Rauschsperre ab S6 (−91 dBm)“, bei stummgeschaltetem Ton „gesperrt – Signal unter Schwelle“.
- Beides erscheint nur bei aktiver Rauschsperre; der Platz bleibt reserviert.

**Test `tools/tests/test_sperre.py`, 27 Designs × 3 Größen = 81 Fälle:** Zeile vorhanden, nicht abgeschnitten, keine Überlappung, Kontrast mindestens 4,5 : 1, das S-Meter verschiebt sich beim Ein- und Ausschalten nicht.

Erster Lauf: 2 echte Fehler (dazu Messfehler beim Hologramm-Design, siehe unten).

- In der „Bedienschiene“ (Nr. 19) stehen Skala und Messwert nebeneinander. Die Zeile verdrängte die Skala nach links; jetzt hat sie eine eigene Zeile.
- In der „Musiktruhe“ (Nr. 21) verschob ein Abstand die Skala um 1,5 px.

Daneben gab es Messfehler beim schräg gestellten Hologramm-Design. **Nach der Korrektur: bestanden, 81 von 81.**

## Zoomen im Wasserfall (06.12.2026, Version 1.5.4)

**Wunsch des Auftraggebers (07:58):** in die große Anzeige hineinzoomen können, um das Fadenkreuz genauer zu setzen.

**Umgesetzt:**

- Das Mausrad zoomt um die Mausposition.
- Umschalt + Mausrad stimmt in der Schrittweite ab, Strg + Mausrad in 10-Hz-Schritten.
- Umschalt + Ziehen zieht einen Bereich auf und zoomt dorthin.
- Ein Doppelklick zoomt um 3 Stufen ein und stimmt auf die stärkste Spitze neben dem Mauszeiger ab.
- Der rote Abstimmstrich lässt sich ziehen, mit einem Raster von 10 Hz bis 5 kHz je nach Zoom.
- Die Zoomstufe wird angezeigt, mit der echten Höchststufe des Empfängers.
- Kontrast nach jedem Zoomwechsel automatisch.
- Ein Hinweis „+N weitere“ erscheint, wenn Senderbeschriftungen nicht mehr passen.

**Live-Test `tools/tests/test_wasserfall.py`** (echter Empfänger; DK0TE war voll, das Programm wich auf einen Ausweichempfänger aus): Mausrad hinein und heraus ✓, Umschalt + Rad (+5 kHz) ✓, Strg + Rad (+10 Hz) ✓, Bereich aufziehen (Zoom 7 → 10) ✓, Doppelklick (Zoom 10 → 11, auf 7018,61 kHz abgestimmt) ✓, Strich ziehen (7018,61 → 7018,85 kHz, Ausschnitt bleibt) ✓, höchste Stufe ✓. **Bestanden.**

**Zwei Funde dabei, behoben:**

1. Chrome meldet Umschalt + Mausrad als waagerechte Bewegung. Das Abstimmen reagierte deshalb zuerst nicht; jetzt werden beide Richtungen ausgewertet.
2. DK0TE meldet als höchste Zoomstufe 14, liefert aber höchstens 11 (14,6 kHz breit; Betrieb mit 8 Kanälen). Das Programm übernimmt die echte Grenze aus der Antwort des Empfängers und zeigt „Zoom 11/11“.

Bei hohem Zoom war das Bild zudem fast schwarz, weil das Rauschen je Bildpunkt viel tiefer liegt; deshalb stellt sich der Kontrast jetzt automatisch ein. In allen 27 Designs und 3 Fenstergrößen läuft die längere Bereichsangabe nicht über.

![Umschalt + Ziehen: aufgezogener Bereich bildschirmfüllend](bilder/beleg_wf_bereich.jpg)

## Verbindungsabbrüche am 06.12.2026: Ursache und Info-Meldungen

**Beobachtung des Auftraggebers (07:39):** Die Verbindung zu DK0TE bricht ständig ab. Die rote Leiste zeigt „Verbindung unterbrochen – verbinde neu in 45 s (Versuch 1)“.

**Ermittelt, nicht geraten:**

1. Die öffentliche Statusseite von DK0TE (`/status`) meldete am 06.12.2026 um 06:39 UTC **`ext_api=2`**. Der Betreiber lässt nur noch 2 Fremdprogramme gleichzeitig zu, am Vortag waren es 4.
2. Ein Verbindungsversuch mit dem Testprogramm (Port 8099) zeigte das Muster genau: verbunden, nach **10 s** `MSG too_busy=2`, getrennt. Das passt zu den Bildern des Auftraggebers (Ton kurz da, ein paar Morsewörter, dann Abbruch).
3. **Unsere eigenen Hintergrundaufträge waren nicht beteiligt.** Zum Zeitpunkt war keine Verbindung von diesem Rechner zu DK0TE offen; die DRM-Termine warten bis zum Abend. Der Ausweichempfänger war ebenfalls voll (Kontingent 2).
4. **Schwächen im Programm**, die das Problem verschärft haben:
   - Ausgewichen wurde nur einmal, danach wurde DK0TE alle 60 s erneut versucht und nach 10 s wieder getrennt.
   - Jeder Kurzkontakt setzte den Zähler zurück („Versuch 1“).
   - Die Leiste nannte keinen Grund.
   - Ein nicht antwortender Ausweichempfänger blockierte die Liste.

**Behoben (Version 1.5.3):**

- Bei „voll“ wird immer ausgewichen. Volle Empfänger werden 10 Minuten gemieden.
- Nicht antwortende Ausweichempfänger und die Weiterleitungen über `proxy.kiwisdr.com` (antworteten in keinem Test) werden übersprungen.
- Der Versuchszähler wird erst nach 30 s stabiler Verbindung zurückgesetzt.
- Ist kein Ausweichempfänger frei, kommt ein ruhiger neuer Versuch nach 60 s statt einer Dauerschleife.
- Ein Verbindungsprotokoll mit allen Ereignissen und Gründen ist neu.

**Echter Test um 07:43 Ortszeit:** DK0TE trennte nach 10 s (voll), der erste Ausweichempfänger ebenso, der zweite antwortete nicht, **der dritte verbunden und stabil**.

**ⓘ Info zu jeder Meldung (Vorgabe 32):** Jede Verbindungsmeldung nennt jetzt in einem aufklappbaren Info-Feld:

- den Grund,
- die Originalmeldung des Empfängers,
- was das Programm tut,
- was man tun kann.

Test `tools/tests/test_meldungen.py`: alle 11 Gründe simuliert (Fremdprogramm-Kontingent, alle Plätze, DRM, Inaktivität, Tageslimit, abgelehnt, Wartung, Internetabbruch, Neustart, ohne Grund, keine Antwort). Geprüft werden Kopfzeile, Info-Feld in Leiste und Statuszeile und das Verhalten. **Ergebnis: bestanden, 11 von 11.** Der Verbindungstest (`test_verbindung.py`) wurde angepasst und ist ebenfalls bestanden.

## NAVTEX: Fehler an echtem Signal gefunden und behoben (06.12.2026)

Die Abendaufnahme vom 05.12.2026 (518 kHz, 18:58–19:13 UTC) enthielt ein echtes NAVTEX-Signal, aber der Dekoder lieferte nur Zeichensalat. **Ursache:** Echte Sender schicken jedes 7-Bit-Zeichen mit dem niedrigstwertigen Bit zuerst. Der Dekoder las es andersherum. Die künstlichen Testsignale hatten denselben Fehler, deshalb fiel er vorher nicht auf.

Ermittelt wurde das durch Durchprobieren aller Varianten (Bitreihenfolge × Polarität × Versatz × Abstand der Wiederholung) am echten Bitstrom. Nur eine Variante ergab „ZCZC SE49 / NAVTEX-HAMBURG“.

Zusätzlich verbessert:

- weiche Entscheidung aus beiden Kopien jedes Zeichens,
- ruhigere Taktnachführung (der Nachrichtenkopf ging beim Übergang vom Phasing verloren),
- sofortiger Ausgleich von Bitschlupf,
- tolerantere Kopferkennung,
- Schutz gegen Fehlalarm.

Die echte Aufnahme ist jetzt **Pflichtfall** im Dauertest (`test_rtty_navtex.py`: Kopf „ZCZC S…“ mit Erklärung und mindestens 8 von 10 erwarteten englischen Wörtern). **Ergebnis: bestanden.**

Die Nachtaufnahme (06.12., 02:16–02:46 UTC) brach nach 30 Minuten wegen der Inaktivitätsgrenze von DK0TE ab. Darin sind nur schwache Bruchstücke (vermutlich Portpatrick, „WAVEHEIGHT AROUND 0.5 METER … OCCASIONALLY DRIZZLE“). **Grenze:** Unter etwa 8 dB Abstand im Spektrum bleibt der Text lückenhaft.

## Hauptdesign Nr. 1 „Profi-Kommunikationsempfänger“: gründliche Prüfung (06.12.2026)

Der Auftraggeber hat Nr. 1 als Lieblingsdesign gewählt. Der Test `tools/tests/test_profi.py` prüft es in drei Fenstergrößen (1366, 1920, 2560 px) und 13 Zuständen der Randleiste: Morse mit Text, alle 11 Funkarten mit Beispielinhalt (Textzeilen, Bilder, Karten) und die Warnleiste der Verbindung. Das sind 39 Fälle. Geprüft werden:

- der Kontrast jeder sichtbaren Textzeile nach WCAG, gemessen am Bildschirmfoto,
- Überlauf, verdeckte Bedienelemente, waagerechtes Blättern,
- eine Hover-Hilfe an jedem sichtbaren Bedienelement der Randleiste und der Warnleiste,
- die Bündigkeit der beiden Ausgabefelder.

**Ergebnis: bestanden, 39 von 39, ohne Kontrastbefund.** Bei der Sichtprüfung der Bilder fielen zwei inhaltliche Fehler auf, die keine Messung erkennt:

1. Bei NAVTEX wurde „WIND SW 5 TO 6“ zum „Rufzeichen SW5TO (Dodekanes)“ zusammengesetzt. Die Zusammensetzung zerrissener Rufzeichen ist nur bei Morse sinnvoll. Bei sauber getrenntem Text (RTTY, NAVTEX, PSK31) ist sie jetzt abgeschaltet.
2. Eigene Meldungen der Dekoder (z. B. „Kein Empfänger verbunden“) wurden durch das Wörterbuch geschickt („KEIN = deutsches Wort“), und DRM zeigte dieselbe Fehlermeldung dreimal. Meldungen werden jetzt nicht mehr übersetzt, gleiche Fehler höchstens alle 30 s angezeigt.

Aufruf:

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_profi.py; tools/tests/testserver.sh stop
```

![Design 1, NAVTEX nach der Korrektur: „SW 5 TO 6“ bleibt eine Windangabe](bilder/beleg_profi_navtex.jpg){width=48%}

**Nebenbei im Echtbetrieb bestätigt (06.12.2026, 03:30):** Beim Aufnehmen der Anleitungsbilder war DK0TE für Fremdprogramme belegt (einen Platz nutzte die laufende NAVTEX-Aufnahme). Das Programm wich selbstständig auf einen Ausweichempfänger aus und bot „Zurück zu DK0TE“ an.

## Start bei belegtem Port (05.12.2026)

Anlass: Der Auftraggeber bekam beim Start die Python-Fehlermeldung „OSError: [Errno 98] address already in use“, weil noch eine ältere Version lief. Jetzt prüfen Startskript und Server vorher, ob der Port frei ist. Getestet auf Port 8099 (der Port 8080 des Auftraggebers blieb unberührt):

| Fall | Ergebnis |
|---|---|
| Weltempfänger läuft, `server.py` direkt gestartet | deutsche Meldung „läuft bereits“ mit Hinweisen, Ende mit Code 2, keine Python-Fehlerausgabe |
| Weltempfänger läuft, Startskript, Antwort **n** | „Nichts geändert …“, alte Version läuft weiter |
| Weltempfänger läuft, Startskript, Antwort **j** | alte Version (Prozessnummer aus /api/info) sauber beendet, Port frei, neue Version gestartet |
| Weltempfänger läuft, `--neu-starten` | wie **j**, ohne Rückfrage |
| fremdes Programm (Python-Webserver) belegt den Port | Startskript und `server.py`: „von einem anderen Programm belegt“, Vorschlag `--port 8100`, Code 2 |

## Prüfliste aller Designs (automatische Prüfung in drei Fenstergrößen)

Prüfung je Design bei 1366 × 768, 1920 × 1080 und 2560 × 1440 Bildpunkten, verbunden mit DK0TE, Morse- und Klartext-Leiste mit langem Text gefüllt. Geprüft wurden: **Kontrast jedes sichtbaren Textes** nach WCAG (mindestens 4,5 : 1, große Schrift 3 : 1; gemessen gegen den tatsächlich dargestellten Hintergrund), Überlauf/abgeschnittene Bereiche, Elemente über die ganze Fensterhöhe, verdeckte Bedienelemente, waagerechtes Blättern. Zusätzlich wurden die Bildschirmbilder angesehen. Die Liste stammt vom 05.12.2026 und zeigt die damals 29 Designs mit ihrer damaligen Nummerierung; heute sind es 27 (die früheren Nr. 15 und 23 entfielen, das Smartphone-Design steht jetzt am Ende).

„✓“ = keine Beanstandung. „K“ = Anzahl Texte unter dem Kontrast-Grenzwert, „L“ = Layout-Befund.

| Design | 1366 × 768 | 1920 × 1080 | 2560 × 1440 | betroffen |
|---|---|---|---|---|
| 1 · Profi-Kommunikationsempfänger | ✓ | ✓ | ✓ | – |
| 2 · Klassischer Röhren-Weltempfänger | ✓ | ✓ (behoben, Messrest siehe Beleg) | ✓ | Hinweis „Wortabstände ergänzt“ |
| 3 · Militär / Marine | ✓ | ✓ | ✓ | – |
| 4 · Retro 70er Hi-Fi | ✓ | ✓ | ✓ | – |
| 5 · Glas / Dark Modern | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #baender-rundfunk button.taste |
| 6 · Labor-Messgerät | ✓ | ✓ | ✓ | – |
| 7 · Amber-Display | ✓ | ✓ | ✓ | – |
| 8 · Hell / Tageslicht | ✓ | ✓ | ✓ | – |
| 9 · Hoher Kontrast / barrierearm | ✓ | ✓ | ✓ | – |
| 10 · Minimalistisch | ✓ | ✓ | ✓ | – |
| 11 · HUD-Cockpit | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #baender-rundfunk button.taste |
| 12 · Orbit | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #modi button.taste |
| 13 · Raumschiff-Brücke | ✓ | ✓ | ✓ | – |
| 14 · Neon-Cyberpunk | ✓ | ✓ | ✓ | – |
| 15 · Fenster-Kacheln | ✓ | ✓ | ✓ | – |
| 16 · Touch-Konsole | 0 K / 1 L | ✓ | ✓ | #empf-info |
| 17 · Weißes Labor der Zukunft | ✓ | ✓ | ✓ | – |
| 18 · Mars-Station | ✓ (behoben) | ✓ | ✓ | – |
| 19 · Hologramm | 1 K / 0 L | 2 K / 0 L | 1 K / 0 L | #baender-rundfunk button.taste |
| 20 · Bedienschiene | ✓ | ✓ | ✓ | – |
| 21 · 1920er Detektor/Röhrenradio | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #anz-band |
| 22 · 1950er Musiktruhe | 6 K / 0 L | 6 K / 0 L | 6 K / 0 L | #frequenz span.ziffer |
| 23 · 1960er Kofferradio | ✓ | ✓ | ✓ | – |
| 24 · 1970er Kurzwellen-Weltempfänger | ✓ | ✓ | ✓ | – |
| 25 · 1980er Scanner mit LCD | ✓ | ✓ | ✓ | – |
| 26 · 1990er PC-Software | 6 K / 0 L | ✓ | ✓ | #frequenz span.ziffer |
| 27 · 2000er Skeuomorph | 6 K / 0 L | 6 K / 0 L | 6 K / 0 L | #frequenz span.ziffer |
| 28 · Smartphone-App | ✓ | ✓ | ✓ | – |
| 29 · 19-Zoll-Rack-Profigerät | ✓ | ✓ | ✓ | – |

**Zwei echte Befunde behoben (05.12.2026, zweite Prüfrunde):**

- **Design 18 · Mars-Station, Taste „Trennen“ bei 1366 Bildpunkten:** Der Farbverlauf der aktiven Tasten endete unten in dunklem Orange (#c44a10). Dunkle Schrift darauf ergab nur 4,1 : 1. Der Verlauf ist jetzt heller (#ff8a45 → #e2601c). Nachmessung: kein Befund mehr. Das gilt für alle aktiven Tasten in diesem Design.
- **Design 2 · Röhre, Klartext-Leiste:** Der Zusatz „(Wortabstände ergänzt: …)“ nahm die helle Schriftfarbe der Seite an, obwohl die Leiste in diesem Design cremefarben ist. Das ergab etwa 1,3 : 1, also kaum sichtbar. Der Zusatz übernimmt jetzt die Schriftfarbe der Leiste (kursiv, etwas kleiner), in allen Designs. Die automatische Messung meldet für diesen zweizeiligen Eintrag weiterhin 1,3 : 1, weil ihr Messfeld die Zeilen überspannt. Der vergrößerte Ausschnitt unten zeigt, dass der Text jetzt gut lesbar ist.

**Bewertung der übrigen Befunde – Sichtprüfung mit vergrößerten Ausschnitten:** Die Meldungen bei den Frequenzziffern (Designs 22, 26, 27), den gerade leuchtenden Bandtasten (5, 11, 19), der runden Betriebsart-Taste (12) und der Bandanzeige (21) sind Messfehler. Das Messverfahren nimmt dort den Hintergrund an Leuchtrahmen, Farbverläufen oder Rundungen ab. Bei den Frequenzziffern wertet es außerdem die absichtlich abgedunkelte führende Null (Platzhalter-Ziffer wie bei echten Anzeigen) als „unlesbar“. Die Ausschnitte unten wurden mit doppelter Auflösung aufgenommen. Alle betroffenen Texte sind darauf gut lesbar. Beim Touch-Design (16) wird der lange Empfängername bei 1366 Bildpunkten absichtlich mit „…“ gekürzt.

### Belege (vergrößerte Ausschnitte, doppelte Auflösung)

![Design 18 · Mars-Station, 1366 px: Taste „Trennen“ nach der Korrektur](bilder/pruef_18_trennen.jpg){width=30%}

![Design 2 · Röhre, 1920 px: Klartext-Leiste mit lesbarem Zusatz „(Wortabstände ergänzt: 73 GM)“ nach der Korrektur](bilder/pruef_02_klartext.jpg){width=45%}

![Design 5 · Glas: aktive Bandtaste „49 m“ – gut lesbar (Messfehler am Leuchtrahmen)](bilder/pruef_05_band.jpg)

![Design 11 · HUD-Cockpit: aktive Bandtaste „49 m“ – gut lesbar](bilder/pruef_11_band.jpg){width=40%}

![Design 12 · Orbit: runde Taste „AM“ – gut lesbar (Messfehler am Farbverlauf)](bilder/pruef_12_am.jpg)

![Design 19 · Hologramm: aktive Bandtaste „49 m“ – gut lesbar](bilder/pruef_19_band.jpg){width=60%}

![Design 21 · 1920er Detektor: Bandanzeige „49 m“ – gut lesbar](bilder/pruef_21_bandanzeige.jpg)

![Design 22 · Musiktruhe: Frequenzziffern – gut lesbar, nur die führende Null ist absichtlich abgedunkelt](bilder/pruef_22_frequenz.jpg)

![Design 26 · PC-Software (1366 px): Frequenzziffern – gut lesbar](bilder/pruef_26_frequenz.jpg)

![Design 27 · Skeuomorph: Frequenzziffern – gut lesbar](bilder/pruef_27_frequenz.jpg)

**In dieser Runde behoben:** Unlesbare rechte Leiste in mehreren Designs (jetzt Anzeigefarbe des Designs, keine Abschwächung, keine Kursivschrift, mindestens 13 Bildpunkte), Zeitstempel, „WpM/Hz/dB“-Beschriftungen, Uhren und Reglerwerte in den Holz-, Creme- und Grau-Designs, Aqua-Knöpfe im Skeuomorph-Design, aktive Tasten in 8 Designs, Schrift in Mars-Station und Scanner, Kopfzeile bei schmalen Fenstern (bricht jetzt um statt zu überlappen), Frequenzanzeige passt sich automatisch der verfügbaren Breite an, Randleiste bei Fenstern unter 1750 Bildpunkten untereinander statt nebeneinander, S-Meter ohne Springen, Smartphone-Design mit begrenzten Höhen.

**Noch nicht perfekt:** Bei starkem Schwund (Fading) und sehr schnellem Morsen über 40 WpM macht der Dekoder weiterhin Fehler. Wenn mehrere Stationen im breiten Filter gleich laut sind, folgt er der lautesten, ein Wechsel kann ein paar Zeichen kosten. Die Klartext-Übersetzung kann Lesefehler des Dekoders nicht vollständig erraten. Sie werden aber als solche gekennzeichnet statt als Wörterbuchlücke.

## Version 1.5.1: Hilfetexte und „Kopieren“ (05.12.2026)

**Behoben:** (1) Die Hover-Hilfe am Auswahlfeld „Design“ nannte „zehn Gestaltungen“; die Zahl kommt jetzt aus der Designliste (27). (2) Die Hilfe der Dienste-Tasten nannte „Flugwetter“, das es nicht gibt; jetzt stehen dort die echten Tasten. (3) „⧉ Kopieren“ meldete auch bei anderen Funkarten „Morsetext … kopiert“; jetzt z. B. „RTTY-Text (älteste Zeile zuerst) in die Zwischenablage kopiert.“ bzw. „Noch kein RTTY-Text vorhanden.“ Ist die Zwischenablage gesperrt, wird der sichtbare Funkart-Text markiert statt der ausgeblendeten Morse-Spalte. (4) Die Hilfe der Morse-Spalte erklärt ungültige Tonfolgen als Punkt-Strich-Muster wie [·−−·−] (das frühere Zeichen ▯ gibt das Programm seit Version 1.3 nicht mehr aus).

**Neuer Test `tools/tests/test_kopieren.py`:** Morse- und RTTY-Betrieb, jeweils mit erlaubter und mit gesperrter Zwischenablage (4 Fälle), dazu die drei Hilfetexte. Geprüft werden die Meldung bei leerer Ausgabe, der Inhalt der Zwischenablage in zeitlicher Reihenfolge und beim Ersatzweg, dass die Markierung im sichtbaren Ausgabefeld liegt. Bilder in `tools/tests/ergebnis_kopieren`. Ergebnis: **bestanden**.

![Kopieren im RTTY-Betrieb bei gesperrter Zwischenablage: Der sichtbare Funkart-Text ist markiert](bilder/test_kopieren_rtty.png){width=80%}

**Dauertests nach der Änderung (Port 8099):** `test_reihenfolge.py` bestanden (5 min 38 s). `test_aufnahme.py` bestanden für die beiden Morse-Aufnahmen h_dl1abc.wav und z_echt_7015.wav. Ein vollständiger Lauf über alle Aufnahmen im Ordner `tools/tests/aufnahmen` dauert inzwischen über 25 Minuten, weil dort seit Version 1.5 auch große Aufnahmen anderer Funkarten liegen (NAVTEX, Wetterfax, zusammen rund 150 MB), die der Test ebenfalls durch den Morse-Dekoder schickt; er wurde dabei nach 25 Minuten ohne Fehlermeldung abgebrochen. `test_buendig.py` bestanden (324 Fälle, 1 min 54 s). Dieser Test misst Bündigkeit und Höhen, aber nicht, ob die Knöpfe anklickbar sind – den folgenden Fehler findet er deshalb nicht.

**Dabei gefunden (damals nicht behoben, nicht Teil der Freigabe; seit Version 1.6.0 behoben):** Im Design 27 „Smartphone-App“ liegt bei Fensterbreiten bis etwa 1600 Bildpunkte das Morse-Ausgabefeld über den Knöpfen „Auto“, „Kopieren“ und „Löschen“; sie sind sichtbar, lassen sich aber nicht anklicken, und das Ausgabefeld ist nur etwa 60 Bildpunkte hoch. Bei 1366 × 768 betrifft das den Schalter „Auto“ auch in den Designs 9 und 15. Bei 1920 × 1080 tritt es in keinem Design auf.

## Version 1.6.1: Klick-Test für alle Bedienelemente (08.12.2026)

**Anlass:** Freigabe des Auftraggebers vom 08.12.2026 für die Frage vom 05.12.2026 („Layoutfehler in Design 27 beheben und Klick-Test ergänzen“). Beim Nachprüfen zeigte sich: Der Fehler „Knöpfe verdeckt“ war bereits in Version 1.5.8 behoben, und `test_aufnahme.py` schickt seit Version 1.6.0 nur noch Morse-Aufnahmen durch den Morse-Dekoder (die Aufnahmen der anderen Funkarten prüfen ihre eigenen Tests). Neu war deshalb nur der erweiterte Klick-Test.

**`tools/tests/test_klickbar.py` erweitert:** Bisher prüfte er 5 Bedienelemente der Randleiste in 3 Fenstergrößen. Jetzt prüft er zusätzlich **jedes sichtbare Bedienelement** der Oberfläche (Knöpfe, Schieberegler, Schalter, Auswahllisten, Reiter, Speicherplätze, Band- und Dienste-Tasten): Jedes wird in die Fenstermitte gerollt, und `elementFromPoint` muss an seiner Mitte das Element selbst liefern. Fünf Fenstergrößen: Handy-Breite 390 × 844, 1366 × 768, 1600 × 900, 1920 × 1080, 2560 × 1440. Die Randleiste wird vorher auf „Morse (CW) mit Klartext“ gestellt. Das war nötig, weil die Testeinstellungen von einem anderen Test noch „RTTY“ enthielten und dann „Auto“ und „Störungen aus“ absichtlich ausgeblendet sind: Der alte Test meldete dadurch 81 Scheinfehler. Problemfälle werden mit rotem Rahmen fotografiert (`tools/tests/ergebnis_klickbar`).

**Gefundener Fehler (behoben in 1.6.1):** Design 27 „Smartphone-App“ in Handy-Breite (390 px): Morse- und Klartext-Spalte standen nebeneinander und waren nur je ca. 150 px breit; „Löschen“ lag über „Störungen aus“. Jetzt stehen die beiden Spalten unter 560 px Fensterbreite untereinander (nur CSS, `kontrast.css`; alle anderen Designs, auch Design 26 „Rack“, unverändert).

![Design 27 in Handy-Breite nach der Korrektur: „Kopieren“, „Löschen“, „Klartext“ und „Störungen aus“ frei anklickbar](bilder/test_klickbar_handy390.png){width=40%}

**Ergebnisse (Port 8099, Version 1.6.1):**

| Test | Umfang | Ergebnis | Dauer |
|---|---|---|---|
| `test_klickbar.py` | 27 Designs × 5 Größen = 135 Fälle, 15 660 Elementprüfungen | bestanden | 2 min 1 s |
| `test_buendig.py` | 324 Fälle | bestanden | 1 min 54 s |
| `test_reihenfolge.py` | alle Designs, 3 Größen | bestanden | 5 min 36 s |
| `test_sprache.py` | 27 Designs × 3 Größen, englisch | bestanden (im ersten Lauf ein Kontrast-Messfehler bei Design 9 @ 1366 – 1,0 : 1 an „kHz“, „CW“, „Band“; in drei Wiederholungen, englisch und deutsch, nicht wieder aufgetreten) | 1 min 45 s |
