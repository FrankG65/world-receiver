# Design-Auswahl für das Bedienfeld

Stand: 06.12.2026. **Status: 27 Designs eingebaut.** Auf Wunsch des Auftraggebers entfernt: „Flat/Material“ (früher Nr. 28), „Fenster-Kacheln“ (früher Nr. 15) und „1960er Kofferradio“ (früher Nr. 23); die Smartphone-App steht jetzt an letzter Stelle (Nr. 27). Wer eines der entfernten Designs gespeichert hatte, bekommt automatisch ein ähnliches (Flat/Material → Hell/Tageslicht, Kacheln → Amber-Display, Kofferradio → Musiktruhe). **Wahl des Auftraggebers (06.12.2026): Lieblingsdesign ist Nr. 1 „Profi-Kommunikationsempfänger“.** Es ist das Hauptdesign: Voreinstellung beim Start, Grundlage aller Bilder der Bedienungsanleitung und besonders gründlich geprüft (alle Funkarten, drei Fenstergrößen, Kontrast jeder Zeile, Hover-Hilfen, Bündigkeit). Alle anderen 26 Designs bleiben wählbar.

Der Auftraggeber wünscht für die Oberfläche Gestaltungsvarianten zur Auswahl: zuerst zehn (Nr. 1–10), dann am 05.12.2026 zusätzlich zehn futuristische (heute Nr. 11–19) und zehn als Querschnitt durch die Gerätedesigns aller Epochen (heute Nr. 20–27 nach dem Entfernen von drei Designs am 05.12.2026). Bei 11–27 ändert sich nicht nur das Aussehen, sondern auch die **Anordnung der Bedienelemente**. Technisch wird dazu die Oberfläche in einzelne Felder zerlegt (Frequenzanzeige, S-Meter, Abstimmknopf, Tastenfeld, Betriebsart, Bandbreite, Lautstärke, Rauschsperre, Regelung, Aufnahme, Rundfunkbänder, Amateurfunkbänder, Dienste, Wasserfall, „Was läuft gerade?“, Speicher, Morse-Dekoder), die jedes Design in einem eigenen Raster (CSS Grid) frei platziert. Die Funktionen gibt es nur einmal. Alle 27 Designs sind voll bedienbar, mit Hover-Hilfen, Leuchtrahmen und Morse-Leiste am Rand.

**So probierst du die Designs selbst aus:** Programm starten (siehe Bedienungsanleitung) und oben rechts im Auswahlfeld „Design“ eine Variante wählen. Die Umschaltung erfolgt sofort, die Wahl wird gespeichert.

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

**Entscheidung:** Der Auftraggeber hat am 06.12.2026 Nr. 1 gewählt. Änderungswünsche dazu (z. B. Farben, Schriftgröße) können jederzeit eingearbeitet werden.

Alle Bilder wurden am 06.12.2026 mit dem Programm aufgenommen, verbunden mit dem Empfänger DK0TE in Friedrichshafen, eingestellt auf das 49-m-Rundfunkband. In der Morse-Leiste steht zur Veranschaulichung ein Beispieltext.

![Alle zehn Designs im Überblick (oben 1–5, unten 6–10)](bilder/designs_uebersicht.jpg)

## Designs 1–10: Klassisch (gleiche Anordnung)

### 1 · Profi-Kommunikationsempfänger
Schwarz-graues Gerät mit grün-türkiser, leicht leuchtender Anzeige, wie ein moderner Kurzwellen-Kommunikationsempfänger. Wasserfall in den klassischen SDR-Farben (blau, türkis, gelb, rot). **★ Lieblingsdesign des Auftraggebers und Voreinstellung.**

![Design 1 · Profi-Kommunikationsempfänger](bilder/design_01_profi.jpg)

### 2 · Klassischer Röhren-Weltempfänger {.neue-seite}
Gehäuse in Holzoptik, cremefarbene Skala mit dunkler Serifenschrift, warm leuchtende Anzeige und runde, beige Tasten wie bei einem Röhrenradio der 1950er-Jahre. Wasserfall in Bernstein- und Orangetönen.

![Design 2 · Klassischer Röhren-Weltempfänger](bilder/design_02_roehre.jpg)

### 3 · Militär / Marine {.neue-seite}
Olivgraues Gehäuse, Schablonenschrift, kantige schwarze Tasten und orange leuchtende Anzeige, robust wie ein Gerät im Funkraum. Wasserfall in Oliv und Orange.

![Design 3 · Militär / Marine](bilder/design_03_marine.jpg)

### 4 · Retro 70er Hi-Fi {.neue-seite}
Gebürstetes Aluminium, blau hinterleuchtete Anzeige, schwarze Tasten und ein silberner Drehknopf wie ein Tuner der 1970er-Jahre. Wasserfall in Blautönen.

![Design 4 · Retro 70er Hi-Fi](bilder/design_04_hifi70.jpg)

### 5 · Glas / Dark Modern {.neue-seite}
Halbtransparente, unscharf hinterlegte Glasflächen auf dunklem Farbverlauf, Neonfarben Türkis und Violett, runder Leuchtring als Drehknopf. Wirkt wie eine moderne App.

![Design 5 · Glas / Dark Modern](bilder/design_05_glas.jpg)

### 6 · Labor-Messgerät {.neue-seite}
Hellgraues Messgeräte-Gehäuse, grünliche LCD-Anzeige mit dunkler Schrift, blaue Akzente, nüchterne Schrift wie bei einem Spektrumanalysator.

![Design 6 · Labor-Messgerät](bilder/design_06_labor.jpg)

### 7 · Amber-Display {.neue-seite}
Alles schwarz mit bernsteinfarbener Einfarb-Darstellung und großer Bildschirmschrift wie ein alter Computermonitor. Sehr stimmungsvoll bei abgedunkeltem Raum.

![Design 7 · Amber-Display](bilder/design_07_amber.jpg)

### 8 · Hell / Tageslicht {.neue-seite}
Weiße Flächen, blaue Akzente, weiche Schatten. Gut lesbar bei Tageslicht und in hellen Räumen. Der Wasserfall ist hell mit blauen und roten Signalen.

![Design 8 · Hell / Tageslicht](bilder/design_08_hell.jpg)

### 9 · Hoher Kontrast / barrierearm {.neue-seite}
Schwarz-Gelb mit weißer Schrift, besonders gut lesbare Schrift (Atkinson Hyperlegible), größere Buchstaben, dicke Rahmen und deutliche Markierung des gerade bedienten Elements. Für schlechte Sicht oder große Entfernung zum Bildschirm.

![Design 9 · Hoher Kontrast / barrierearm](bilder/design_09_kontrast.jpg)

### 10 · Minimalistisch {.neue-seite}
Ruhig und flach, ohne Rahmen und Dekor, dünne Schrift, nur das Nötigste. Wasserfall in Grautönen.

![Design 10 · Minimalistisch](bilder/design_10_minimal.jpg)

## Designs 11–19: Futuristisch (eigene Anordnung)

![Übersicht Designs 11–19](bilder/designs_uebersicht_zukunft.jpg)

### 11 · HUD-Cockpit {.neue-seite}
Wasserfall als großes Hauptbild in der Mitte, Bänder in einer Leiste links, Anzeige und Knopf rechts, Bedienung als Leiste unten. Türkise Linien mit Eckmarken wie ein Head-up-Display.

![Design 11 · HUD-Cockpit](bilder/design_11_hud.jpg)

### 12 · Orbit {.neue-seite}
Breite Frequenzkapsel oben, darunter ein großer runder Abstimmknopf zwischen runder Signalanzeige und Tastenfeld, runde Betriebsart-Tasten. Alles mit kreisrunden Formen, Wasserfall darunter.

![Design 12 · Orbit](bilder/design_12_orbit.jpg)

### 13 · Raumschiff-Brücke {.neue-seite}
Breites Frequenzband oben über die ganze Breite, Steuerpult links, Hauptbildschirm in der Mitte. Abgeschrägte Ecken, Orange und Violett.

![Design 13 · Raumschiff-Brücke](bilder/design_13_bruecke.jpg)

### 14 · Neon-Cyberpunk {.neue-seite}
Schräg gestellte Neon-Tafeln in Magenta und Gelb, großer Wasserfall links, alle Regler gestapelt rechts.

![Design 14 · Neon-Cyberpunk](bilder/design_14_cyber.jpg)

### 15 · Touch-Konsole {.neue-seite}
Große, fingerfreundliche Kacheln wie auf einem Bedien-Tablet, Wasserfall oben, Bänder als Leiste unten.

![Design 15 · Touch-Konsole](bilder/design_15_touch.jpg)

### 16 · Weißes Labor der Zukunft {.neue-seite}
Strahlend weiß mit sanftem Leuchten, Wasserfall oben über die volle Breite, darunter eine flache Konsole.

![Design 16 · Weißes Labor der Zukunft](bilder/design_16_quanten.jpg)

### 17 · Mars-Station {.neue-seite}
Rostrot und Sand, Sechseck-Muster, zweigeteilt: links das Gerät im 2×2-Raster, rechts der Wasserfall.

![Design 17 · Mars-Station](bilder/design_17_mars.jpg)

### 18 · Hologramm {.neue-seite}
Durchscheinendes Blau mit Lichtlinien, Bedientafeln leicht nach hinten gekippt und frei schwebend um den Wasserfall.

![Design 18 · Hologramm](bilder/design_18_holo.jpg)

### 19 · Bedienschiene {.neue-seite}
Alle Bedienelemente in einer schmalen senkrechten Schiene links, rechts daneben ein sehr hoher Wasserfall.

![Design 19 · Bedienschiene](bilder/design_19_schiene.jpg)

## Designs 20–27: Querschnitt der Epochen (eigene Anordnung)

![Übersicht Designs 20–27](bilder/designs_uebersicht_epochen.jpg)

### 20 · 1920er Detektor/Röhrenradio {.neue-seite}
Schwarze Hartgummi-Frontplatte auf Holzbrett, Messingknöpfe, großes Skalenrad links, Anzeige im kleinen Fenster.

![Design 20 · 1920er Detektor/Röhrenradio](bilder/design_20_detektor.jpg)

### 21 · 1950er Musiktruhe {.neue-seite}
Nussbaum, breite Glasskala mit Goldschrift oben, großes grün leuchtendes magisches Auge als Signalanzeige mit dunkel unterlegter, gut lesbarer Zeigerskala, Betriebsarten als Klaviertasten.

![Design 21 · 1950er Musiktruhe](bilder/design_21_truhe.jpg)

### 22 · 1970er Kurzwellen-Weltempfänger {.neue-seite}
Schwarz-Silber, lange Reihe von Bandschaltern oben, Zeigerinstrument und große Skala.

![Design 22 · 1970er Kurzwellen-Weltempfänger](bilder/design_22_welt70.jpg)

### 23 · 1980er Scanner mit LCD {.neue-seite}
Graues Kunststoffgehäuse, grünlich-graue Flüssigkristallanzeige, großes Gummi-Tastenfeld rechts.

![Design 23 · 1980er Scanner mit LCD](bilder/design_23_scanner.jpg)

### 24 · 1990er PC-Software {.neue-seite}
Graue Fenster mit plastischen Rändern und blauen Titelleisten, alles in einzelnen Programmfenstern.

![Design 24 · 1990er PC-Software](bilder/design_24_pc90.jpg)

### 25 · 2000er Skeuomorph {.neue-seite}
Gebürstetes Metall, glänzende Glasknöpfe und Leder – Software, die echte Gegenstände nachahmt.

![Design 25 · 2000er Skeuomorph](bilder/design_25_skeuo.jpg)

### 26 · 19-Zoll-Rack-Profigerät {.neue-seite}
Einzelne Einschübe übereinander wie in einem Geräteschrank, mit Griffen und Schrauben.

![Design 26 · 19-Zoll-Rack-Profigerät](bilder/design_26_rack.jpg)

### 27 · Smartphone-App {.neue-seite}
Schmale Hochformat-Ansicht wie auf einem Handy: Frequenz oben, darunter S-Meter und Knopf, Bedienung, Wasserfall, dann Morse- und Klartext-Leiste mit fester Höhe (blättern innerhalb der Leisten), Bänder und Listen.

![Design 27 · Smartphone-App](bilder/design_27_handy.jpg){width=50%}

