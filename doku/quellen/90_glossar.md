# Glossar: Fachbegriffe und Abkürzungen {#glossar}

Dieses Kapitel erklärt die Fachbegriffe und Abkürzungen, die in der Dokumentation vorkommen. Die Begriffe sind nach Themen gruppiert und innerhalb jeder Gruppe alphabetisch sortiert; nur die Gruppe „Weitere Funkarten und ihre Auswertung“ ist nach Funkarten geordnet. Wer einen bestimmten Begriff sucht, findet ihn auf der Website mit Strg + F und im PDF mit der Suchfunktion des PDF-Betrachters. Neue Begriffe aus späteren Projektschritten werden hier laufend ergänzt.

## Grundbegriffe: Frequenz, Band, Signal

| Begriff | Erklärung |
|------|--------------|
| **Abtastrate** | Wie oft pro Sekunde ein Signal gemessen und in eine Zahl umgewandelt wird. Der Ton vom KiwiSDR kommt mit etwa 12.000 Abtastwerten pro Sekunde. Manche Funktionen, z. B. der DRM-Dekoder im KiwiSDR, gehen nur bei bestimmten Abtastraten. |
| **Azimut, Elevation** | Richtungsangaben für Antennen: Azimut ist die Himmelsrichtung in Grad (0° = Nord, 90° = Ost, 180° = Süd), Elevation der Winkel über dem Horizont. |
| **Bake, Funkbake** | Sender, der automatisch und regelmäßig eine Kennung oder ein Signal ausstrahlt, etwa zur Navigation oder um zu prüfen, wie weit Funkwellen gerade reichen. |
| **Band, Frequenzband** | Zusammenhängender Frequenzabschnitt, der einem bestimmten Zweck zugeteilt ist, z. B. das UKW-Rundfunkband 87,5–108 MHz. |
| **Bandbreite** | Wie „breit“ ein Signal auf der Frequenzskala ist, bzw. wie groß der Ausschnitt ist, den ein Empfänger gleichzeitig sieht. Ein UKW-Sender belegt etwa 0,2 MHz. Ein RSPdx-R2 kann bis zu 10 MHz gleichzeitig darstellen. |
| **Bandplan, Frequenzplan** | Verzeichnis, welcher Frequenzbereich wofür genutzt wird. In Deutschland gibt es den Frequenzplan der Bundesnetzagentur und für den Amateurfunk den Bandplan des DARC. |
| **dB (Dezibel)** | Maß für Verhältnisse von Signalstärken. 10 dB weniger Störung bedeutet ein Zehntel der Störleistung, 20 dB ein Hundertstel. |
| **Dekoder, Decoder** | Programm, das ein digitales Funksignal in etwas Lesbares umwandelt: Text, Bild, Flugzeug- oder Schiffsposition. |
| **Dezimalgrad** | Schreibweise für geografische Koordinaten als Kommazahl statt in Grad, Minuten und Sekunden, z. B. 51,16 °N statt 51° 9′ 36″ N. So wird im Weltempfänger der eigene Standort eingegeben. |
| **Downlink, Uplink** | Downlink ist die Übertragung vom Satelliten zur Erde (das, was der Weltempfänger empfängt). Uplink ist die Gegenrichtung von der Erde zum Satelliten. |
| **Durchlassbereich (Filter)** | Der Frequenzbereich um die eingestellte Frequenz, der hörbar gemacht wird. Seine Breite heißt Bandbreite. Im Wasserfall als heller Kasten dargestellt. |
| **Einstellfrequenz, Nennfrequenz** | Die Nennfrequenz ist die offizielle Sendefrequenz eines Dienstes (z. B. Wetterfax DDK3: 7880 kHz). Die Einstellfrequenz ist die Frequenz, die das Programm tatsächlich einstellt (7878,1 kHz USB), damit die Töne des Signals mitten im hörbaren Bereich liegen, wo der Dekoder sie erwartet. |
| **Frequenz** | Anzahl der Schwingungen einer Funkwelle pro Sekunde. Sie legt fest, „wo“ auf der Skala ein Sender liegt, so wie die Senderskala eines alten Radios. |
| **Frequenznormal** | Sender, dessen Frequenz und Zeitsignal besonders genau sind, sodass man damit Empfänger und Uhren prüfen kann, z. B. die Kurzwellen-Zeitzeichensender WWV (USA), CHU (Kanada) und RWM (Russland). |
| **HF, NF (Hochfrequenz, Niederfrequenz)** | HF ist der Frequenzbereich der Funkwellen selbst (englisch RF, radio frequency). NF ist das hörbare Signal nach der Demodulation (englisch AF, audio frequency). Die HF-Verstärkung (RF gain) stellt die Verstärkung vor dem Demodulator ein. |
| **Hz, kHz, MHz, GHz** | Einheiten der Frequenz: Hertz. 1 kHz = 1000 Hz, 1 MHz = 1000 kHz, 1 GHz = 1000 MHz. |
| **I/Q-Daten** | Rohdaten eines SDR als Zahlenpaare (I und Q), die das Funksignal vollständig beschreiben. Daraus kann ein Programm jede Betriebsart selbst dekodieren, z. B. DRM. |
| **Kanal** | Fest zugeteilte Frequenz innerhalb eines Bands mit einer Nummer, z. B. CB-Kanal 9 oder Seefunkkanal 16. |
| **Meterband** | Bezeichnung eines Kurzwellen-Rundfunkbands nach seiner Wellenlänge. Faustformel: Wellenlänge in Metern = 300 geteilt durch Frequenz in MHz. Das 49-m-Band liegt also um 6 MHz, das 25-m-Band um 12 MHz. |
| **Modulation** | Verfahren, mit dem Sprache, Musik oder Daten auf eine Funkwelle „aufgeprägt“ werden. Der Empfänger muss dasselbe Verfahren beherrschen (siehe Abschnitt Betriebsarten). |
| **Nicht-Rundfunk (Utility)** | Funkdienste, die nicht für Hörer gedacht sind, sondern Daten, Wetter, Zeit oder Navigationsinformationen übertragen. |
| **Nutzdaten (Payload)** | Der eigentliche Inhalt einer Funknachricht ohne Adress-, Steuer- und Prüfangaben. Bei LoRaWAN und wM-Bus sind sie meist verschlüsselt. |
| **Q-Gruppen** | International festgelegte Dreibuchstaben-Abkürzungen, die mit Q beginnen, z. B. QTH = Standort, QRZ? = Wer ruft mich?, QSL = Empfangsbestätigung, QSO = Funkverbindung, QSB = Schwund, QRM = Störungen durch andere Sender, QRP = kleine Sendeleistung, QRU = keine Nachrichten für dich. Mit Fragezeichen sind sie eine Frage. |
| **Rauschsperre (Squelch)** | Schaltet den Ton stumm, solange kein Signal über einer einstellbaren Schwelle da ist. So hört man kein Dauerrauschen zwischen Funksprüchen. |
| **Rundfunk** | Sendungen für die Allgemeinheit: Radio und Fernsehen. |
| **Rundsteuerung, Tarif-/Lastschaltung** | Langwellensignale, mit denen Energieversorger aus der Ferne Geräte schalten, etwa Nachtspeicheröfen oder Straßenbeleuchtung (Sender DCF49, DCF39, HGA22; Betreiber ist die Europäische Funk-Rundsteuerung, EFR). |
| **Schrittweite** | Um wie viel sich die Frequenz pro Raste des Abstimmknopfs ändert, z. B. 5 kHz für Kurzwellen-Rundfunk oder 100 Hz für Amateurfunk. |
| **S-Meter** | Anzeige der Signalstärke, in S-Stufen von S1 bis S9 und darüber in dB („S9+20“). Eine S-Stufe entspricht 6 dB. |
| **SNR (Signal-Rausch-Abstand)** | Wie viel stärker ein Signal als das Grundrauschen ist, in dB. Bei DRM braucht man etwa 12–15 dB, damit Ton kommt. |
| **Speicherplatz** | Gespeicherte Einstellung (Frequenz, Betriebsart, Bandbreite, Empfänger), im Programm M1–M10, die sich mit einem Klick wieder aufrufen lässt, wie die Stationstasten eines Radios. |
| **Spektrum** | Darstellung, die zeigt, wie stark die Signale auf jeder Frequenz eines Ausschnitts sind. Sender erscheinen als Spitzen. |
| **Störsender (Jammer)** | Sender, die ein gezieltes Rauschen oder Musik auf die Frequenz eines anderen Senders legen, um ihn unhörbar zu machen. In EiBi z. B. als „Jammer“ oder „Firedrake“ (chinesischer Musik-Störsender) eingetragen. |
| **Transponder** | Umsetzer an Bord eines Satelliten: Er empfängt ein Signal von der Erde und sendet es auf einer anderen Frequenz wieder zurück. |
| **Wasserfall** | Fortlaufende Darstellung des Spektrums über die Zeit als farbiges Bild, das nach unten „herabläuft“. So erkennt man auch kurze oder schwache Signale. Standardansicht in SDR-Programmen. |
| **Zeitzeichensender** | Sender, der die amtliche Uhrzeit ausstrahlt. Bekanntestes Beispiel ist DCF77 (77,5 kHz, Mainflingen), nach dem sich Funkuhren in Deutschland stellen. Weitere Beispiele: MSF (Großbritannien), WWV (USA), CHU (Kanada), RWM (Russland). |

## Frequenzbereiche und Bänder

| Begriff | Erklärung |
|------|--------------|
| **Amateurfunkbänder** | Bereiche, die lizenzierten Funkamateuren vorbehalten sind. Sie dürfen von jedem abgehört werden. |
| **CB-Funk (Jedermannfunk)** | Lizenzfreier Sprechfunk auf 26,565–27,405 MHz. Kanal 9 gilt als Notrufkanal, Kanal 19 als Fernfahrerkanal. |
| **DX, DXen, DXer** | Funkerkürzel für „große Entfernung“. DXen heißt, gezielt weit entfernte, schwache Sender zu empfangen. Ein DXer betreibt das als Hobby. |
| **DX-Band** | Frequenzbereich, der sich vor allem für den Empfang weit entfernter Sender lohnt, weil es dort kaum noch Programme aus der Nähe gibt, die man regulär hören würde. Beispiel: Die Mittelwelle ist in Deutschland tagsüber fast leer, nachts kommen aber Sender aus ganz Europa, Nordafrika und manchmal Amerika herein. |
| **DX-Cluster, Spot** | Netz, in dem Funkamateure melden („spotten“), welche Station sie gerade auf welcher Frequenz hören. Ein Spot enthält Rufzeichen, Frequenz, Uhrzeit und Melder. Der Weltempfänger holt die öffentlichen Spots aus dem DX-Cluster von HamQTH. |
| **HF (Kurzwelle, KW)** | 3–30 MHz. Kurzwellen werden von der Ionosphäre zurückgeworfen und reichen dadurch um die ganze Welt. Achtung: Im Deutschen steht „HF“ allgemein auch für „Hochfrequenz“. |
| **ISM-Band, SRD** | Lizenzfrei nutzbare Bereiche für Industrie, Wissenschaft, Medizin und Geräte mit kurzer Reichweite (Short Range Devices), z. B. 433 MHz und 868 MHz. Dort senden Funk-Wetterstationen, Fernbedienungen und Sensoren. |
| **Kanalraster (5-, 9-, 10-kHz-Raster)** | Feste Abstände, in denen Rundfunksender liegen: Kurzwelle weltweit 5 kHz, Lang- und Mittelwelle in Europa, Afrika und Asien 9 kHz, Mittelwelle in Amerika 10 kHz. Ein Klick in den Wasserfall rundet in AM auf dieses Raster. |
| **Ku-Band, X-Band** | Mikrowellenbereiche oberhalb von 7 GHz. Das Ku-Band reicht nach der Normbezeichnung von etwa 12 bis 18 GHz; beim Satellitenempfang zählt auch der Bereich 10,7–12,75 GHz dazu, in dem die Fernsehsatelliten wie Astra und Hotbird und EUMETCast senden. Das X-Band (um 8 GHz) nutzen u. a. neue Wettersatelliten wie Metop-SG für ihre Daten. |
| **L-Band** | Etwa 1–2 GHz. Dort liegen Satellitennavigation (GPS, Galileo), Inmarsat und hochauflösende Wetterbilder. |
| **LF (Langwelle, LW)** | 30–300 kHz. Der Rundfunkbereich liegt bei 148,5–283,5 kHz. Langwellen folgen der Erdkrümmung und haben große Reichweite. |
| **MF (Mittelwelle, MW)** | 300–3000 kHz. Der Rundfunkbereich liegt bei 526,5–1606,5 kHz. |
| **PMR446, Freenet** | Lizenzfreie Handfunkgeräte („Walkie-Talkies“) auf 446 MHz (PMR446) bzw. in Deutschland auf 149 MHz (Freenet). |
| **SHF** | 3–30 GHz. Hier liegen Satellitenfernsehen und der Downlink von QO-100 bei 10,5 GHz. |
| **SWL, Kurzwellenhörer** | Shortwave Listener: jemand, der nur zuhört und nicht sendet. Das Hobby selbst heißt auf Englisch „SWLing“. |
| **UHF** | 300 MHz–3 GHz. Hier liegen u. a. DVB-T2, ISM 433/868 MHz, Radiosonden und ADS-B. |
| **UKW** | Ultrakurzwelle. Umgangssprachlich der FM-Radiobereich 87,5–108 MHz. |
| **VHF** | 30–300 MHz. Hier liegen UKW-Radio, Flugfunk (118–137 MHz), Seefunk, DAB+ und Wettersatelliten bei 137 MHz. |
| **VLF (Längstwelle)** | 3–30 kHz. Wird von Marinen zur Kommunikation mit getauchten U-Booten genutzt. Hier hört man auch natürliche Signale. |

## Ausbreitung der Funkwellen

| Begriff | Erklärung |
|------|--------------|
| **Bodenwelle** | Funkwelle, die der Erdoberfläche folgt. Typisch für Lang- und Mittelwelle am Tag, Reichweite bis einige hundert Kilometer. |
| **Fading (Schwund)** | Langsames oder schnelles An- und Abschwellen eines fernen Signals, weil sich die Ionosphäre ständig verändert. |
| **Ionosphäre** | Elektrisch leitfähige Luftschicht in etwa 60–1000 km Höhe. Sie entsteht durch die Sonnenstrahlung, wirft Kurzwellen zur Erde zurück und ändert sich mit Tageszeit, Jahreszeit und Sonnenaktivität. |
| **OTH-Radar** | Over-the-Horizon-Radar: Militärradar auf Kurzwelle, das über die Ionosphäre weit hinter den Horizont blickt. Im Empfänger als lautes, breites Knattern zu hören, das ganze Bandabschnitte überdeckt. |
| **Raumwelle** | Funkwelle, die von der Ionosphäre zurückgeworfen wird. Damit erreicht die Kurzwelle andere Kontinente und die Mittelwelle nachts große Entfernungen. |
| **Sferics, Tweeks, Whistler, Dawn Chorus** | Natürliche Funksignale im VLF-Bereich. Sie entstehen durch Blitze und das Erdmagnetfeld und klingen im Lautsprecher wie Knacken, Pfeifen oder Vogelgezwitscher. |
| **SID** | Sudden Ionospheric Disturbance: plötzliche Störung der Ionosphäre durch eine Sonneneruption. Man erkennt sie an Pegelsprüngen von VLF-Sendern. |
| **Überreichweite** | Ungewöhnlich große Reichweite, z. B. im Sommer durch die „sporadische E-Schicht“, bei der CB-Funk oder UKW plötzlich aus 1000–2000 km Entfernung hörbar werden. |

## Betriebsarten und Modulation

| Begriff | Erklärung |
|------|--------------|
| **AGC** | Automatic Gain Control, automatische Verstärkungsregelung: gleicht laute und leise Sender auf eine ähnliche Lautstärke aus. |
| **ALE** | Automatic Link Establishment: automatischer Verbindungsaufbau im Kurzwellen-Betriebsfunk von Behörden und Militär. Kurze digitale Rufe, mit denen die Stationen selbst eine gut gehende Frequenz finden. Adressiert, also nicht zum Mithören bestimmt. |
| **AM** | Amplitudenmodulation. Klassisches Verfahren für Lang-, Mittel- und Kurzwellenradio sowie den Flugfunk. |
| **APRS** | Automatic Packet Reporting System: Positions- und Kurznachrichten von Funkamateuren auf 144,800 MHz. |
| **Betriebszeichen (Prosigns)** | Morsezeichen mit fester Bedeutung, die ohne Pause zwischen den Buchstaben gegeben werden, z. B. `<SK>` = Ende der Verbindung, `<KA>` = Beginn, `<AS>` = bitte warten. |
| **Contest (Funkwettbewerb)** | Wettbewerb unter Funkamateuren, möglichst viele Verbindungen in kurzer Zeit herzustellen, meist am Wochenende. Die Bänder sind dann voll, Morse wird oft schnell gegeben. |
| **cty.dat** | Frei verfügbare Liste aller Rufzeichen-Präfixe der Welt mit Land (country-files.com), gepflegt für Logprogramme. Der Weltempfänger nutzt sie, um zu jedem Rufzeichen das Herkunftsland zu nennen. |
| **CW** | Continuous Wave: Morsetelegrafie. |
| **dBm** | Leistungsangabe im Verhältnis zu 1 Milliwatt: 0 dBm = 1 mW, 30 dBm = 1 W, 37 dBm = 5 W. WSPR-Baken melden ihre Sendeleistung so. |
| **Digimodes** | Kurzwort der Funkamateure für digitale Betriebsarten wie FT8, PSK31 oder RTTY. |
| **DMR, D-STAR, YSF, NXDN, M17** | Digitale Sprechfunkverfahren im Amateur- und Betriebsfunk. Man braucht einen passenden Dekoder, um sie hörbar zu machen. |
| **dt (Zeitversatz)** | Wie viele Sekunden eine FT8/WSPR-Sendung gegenüber dem genauen Schlitzbeginn verschoben ankommt. Werte bis etwa ±2 s sind normal (Uhren der Sender, Laufzeit über das Internet). |
| **Fano-Dekoder (Faltungscode)** | Fehlerschutz-Verfahren von WSPR: Die Nachricht wird mit viel Redundanz „verschmiert“ gesendet; der Fano-Algorithmus sucht beim Empfang den wahrscheinlichsten Inhalt. |
| **FAX (Wetterfax)** | Übertragung von Wetterkarten als Bild über Kurzwelle, z. B. vom Deutschen Wetterdienst. |
| **FM** | Frequenzmodulation. Verfahren für UKW-Radio und analogen Sprechfunk. |
| **FSK, BPSK, QPSK, GMSK, MSK** | Grundverfahren der digitalen Datenübertragung per Funk. Bei FSK wechselt die Frequenz zwischen festen Werten, bei PSK die Phase der Welle. Für den Nutzer genügt: Der Dekoder muss das Verfahren kennen. |
| **FT4** | Schnellere Schwester von FT8 mit 7,5-Sekunden-Zeitschlitzen, etwas weniger empfindlich; beliebt bei Funkwettbewerben. |
| **FT8** | Digitale Amateurfunk-Betriebsart: Jede Station sendet 12,6 Sekunden lang eine kurze, fest aufgebaute Nachricht (Rufzeichen, Locator, Rapport), immer im 15-Sekunden-Takt der Uhr. Lesbar noch bei etwa −20 dB, also unterhalb des Rauschens; heute die beliebteste Amateurfunk-Betriebsart. |
| **FT8, WSPR, QRSS** | Digitale Amateurfunk-Betriebsarten für sehr schwache Signale. WSPR-Baken zeigen, wohin die Funkwellen gerade reichen. QRSS ist extrem langsames Morsen, das nur im Wasserfall sichtbar wird. |
| **ggmorse** | Freier Morse-Dekoder (MIT-Lizenz) von Georgi Gerganov. Wurde zum Vergleich übersetzt und getestet; der eigene Dekoder war gleich gut oder besser und ohne Fehlalarme. |
| **Goertzel-Verfahren** | Rechenverfahren, das sehr effizient misst, wie stark eine einzelne Tonfrequenz in einem Tonsignal enthalten ist. Der Morse-Dekoder verfolgt damit alle 8 ms die Lautstärke des Morsetons. |
| **LDPC** | Low-Density Parity Check: Fehlerschutz-Verfahren. Der Sender hängt Prüfbits an; der Empfänger kann damit verfälschte Bits zurückrechnen. FT8 und FT4 nutzen es, damit auch stark verrauschte Signale fehlerfrei gelesen werden. |
| **Lesefehler** | Vom Morse-Dekoder falsch gelesene Zeichenfolge, z. B. durch Schwund, Störungen oder zwei Stationen gleichzeitig. Die Klartext-Leiste kennzeichnet sie durchgestrichen. |
| **Locator (Maidenhead-Locator)** | Kurzer Code für einen Ort auf der Erde, z. B. JO51 (etwa 140 × 110 km, Mitte Deutschlands) oder JO51FD (etwa 6 × 5 km). Funkamateure nennen ihn bei FT8 und WSPR, so lässt sich die Station auf der Karte eintragen. |
| **LoRa, LoRaWAN, TTN, Meshtastic** | LoRa ist ein sehr sparsames Funkverfahren mit großer Reichweite im ISM-Band (in Europa um 868 MHz). LoRaWAN ist das Netz dazu für Sensoren; TTN (The Things Network) ist ein freies, öffentliches LoRaWAN-Netz. Meshtastic nutzt LoRa für Textnachrichten zwischen kleinen Funkgeräten ohne Mobilfunknetz. |
| **Morse-Dekoder** | Programmteil, der Morsezeichen automatisch erkennt und in Text übersetzt. Im Weltempfänger als senkrechte Leiste am Rand. |
| **Morse-Kurzschrift (Q-Gruppen, Abkürzungen)** | Funkamateure kürzen beim Morsen stark ab, z. B. CQ = allgemeiner Anruf, DE = von, K = bitte kommen, 73 = beste Grüße, GN = gute Nacht, GD = guten Tag, DX = Fernverbindung, ES = und, GL = viel Glück, 5NN = Rapport „599“ (sehr gut lesbar), TU = danke, TNX = danke, PSE = bitte, KN = bitte kommen (nur die gerufene Station), BTU = zurück zu dir, FB = prima, OM = Funker („old man“), UR = dein, VY = sehr, HR = hier, GM = guten Morgen. |
| **NCDXF-Bakennetz** | 18 Amateurfunk-Baken auf allen Kontinenten (z. B. 4U1UN in New York, OH2B in Finnland). Sie senden reihum auf 14.100, 18.110, 21.150, 24.930 und 28.200 kHz, je 10 Sekunden. Wer sie hört, sieht, in welche Richtungen das Band gerade „offen“ ist. |
| **Numbers-Stationen (Zahlensender)** | Kurzwellensender, die Zahlen- oder Buchstabenkolonnen oder Töne verlesen bzw. senden, vermutlich für Geheimdienste oder Militär. Bekanntestes Beispiel ist UVB-76 („The Buzzer“) auf 4625 kHz. In der Frequenzrecherche zusammen mit Militärfunk als Grauzone eingestuft. |
| **POCSAG, FLEX, ZVEI, EEA** | Alarmierungs- und Pagerverfahren, u. a. für Feuerwehr und Rettungsdienst (z. B. e*Message/e*Cityruf auf 466,075 MHz). ZVEI und EEA sind Tonfolgen für den Selektivruf. Abhören ist verboten. |
| **Rapport (FT8)** | Zahl wie −12 in einer FT8-Nachricht: So viele dB über oder unter dem Rauschen kommt die Gegenstation an. „R−07“ heißt „verstanden, und dein Rapport ist −7 dB“. |
| **Rapport (RST)** | Empfangsbericht aus drei Ziffern: Lesbarkeit (1–5), Signalstärke (1–9), Tonqualität (1–9). 599 = perfekt. In Morse oft gekürzt als 5NN (N = 9). |
| **Reverse Beacon Network (RBN)** | Weltweites Netz automatischer Morse-Empfänger (CW-Skimmer), die gehörte Rufzeichen mit Frequenz melden. Zugang per Telnet nur mit eigenem Rufzeichen. |
| **RR73, RRR, 73** | Schlussformeln bei FT8/FT4: RRR = alles erhalten, RR73 = alles erhalten und viele Grüße (Verbindung abgeschlossen), 73 = viele Grüße. |
| **RTTY** | Radio Teletype: Funkfernschreiben. Der DWD sendet so Seewetterberichte als Text. |
| **Rufzeichen** | Weltweit eindeutige Kennung einer Funkstation, z. B. DL1ABC. Der vordere Teil (Präfix, hier „DL“) zeigt das Land, die Ziffer oft die Region. Zusätze: /P = tragbar, /M = im Fahrzeug, /MM = auf See. |
| **SAM** | Synchron-AM: Empfangsart für AM-Rundfunk, bei der der Empfänger sich auf den Träger des Senders einrastet. Weniger Verzerrung bei Schwund (Fading). |
| **SITOR-B** | Fernschreibverfahren mit Fehlerschutz, wird für NAVTEX verwendet. |
| **SSB (USB/LSB)** | Einseitenbandmodulation, platzsparend und typisch für Sprechfunk auf Kurzwelle (Amateure, Flug- und Seefunk). USB steht hier für „oberes“, LSB für „unteres Seitenband“. Nicht zu verwechseln mit dem USB-Anschluss am Computer. |
| **SSTV** | Slow Scan Television: Übertragung einzelner Standbilder per Funk, z. B. gelegentlich von der Raumstation ISS. |
| **TETRA** | Digitaler, verschlüsselter Bündelfunk, in Deutschland für Polizei und Rettungsdienste (BOS). Tabu. |
| **wM-Bus, Homematic** | Funksysteme im 868-MHz-Band: Mit wM-Bus (Wireless M-Bus, meist 868,95 MHz) senden Strom-, Wasser- und Heizungszähler ihre Verbrauchswerte, Homematic dient der Hausautomation. Die Inhalte sind in der Regel verschlüsselt. |
| **WpM (Wörter pro Minute)** | Maß für das Morsetempo. Bezugswort ist „PARIS“ mit 50 Punktlängen. Bei 12 WpM dauert ein Punkt 0,1 s, bei 24 WpM 0,05 s. |
| **WSPR** | „Whisper“: Bakenbetriebsart mit sehr kleiner Leistung. Eine Sendung (Rufzeichen, Locator, Leistung) dauert knapp 2 Minuten und beginnt zu einer geraden Minute; noch bei etwa −30 dB lesbar. Zeigt, wohin die Funkwellen gerade reichen. |
| **Zeitschlitz** | Fester Zeitabschnitt, in dem gesendet wird (FT8: 15 s, FT4: 7,5 s, WSPR: 2 min ab gerader Minute). Alle Stationen richten sich nach der genauen Uhrzeit; der Dekoder wertet jeden Schlitz am Ende als Ganzes aus. |

## Rundfunk-Standards

| Begriff | Erklärung |
|------|--------------|
| **5G Broadcast** | Rundfunk über Mobilfunktechnik direkt aufs Handy. Derzeit nur im Versuchsbetrieb. |
| **AAC, xHE-AAC** | Verfahren, Ton stark zu verkleinern (wie MP3, nur besser). xHE-AAC ist die neueste Form und klingt schon mit sehr wenigen Daten (etwa 12–20 kbit/s) noch ordentlich; viele DRM-Sender nutzen es. |
| **ARD, ZDF, Deutschlandradio** | Die öffentlich-rechtlichen Rundfunkanstalten in Deutschland (Radio und Fernsehen). |
| **BBC, VOA, RFA, USAGM, AFN** | Auslandssender: BBC (Großbritannien), Voice of America (VOA) und Radio Free Asia (RFA), beide unter der US-Behörde USAGM (U.S. Agency for Global Media), sowie AFN (American Forces Network, Radio des US-Militärs). |
| **Bitrate (kbit/s)** | Datenmenge pro Sekunde, hier für den Ton eines DRM-Senders. Mehr kbit/s bedeuten besseren Klang; DRM auf Kurzwelle nutzt meist 12–24 kbit/s. |
| **DAB+** | Digitales Radio im VHF-Band III (174–230 MHz). Mehrere Programme werden zusammen in einem „Multiplex“ gesendet. |
| **DATV** | Digitales Amateurfunk-Fernsehen, z. B. über den Breitbandtransponder von QO-100. |
| **DLS** | Dynamic Label Segment: Lauftext (Titel, Interpret, Infos) bei DAB+. |
| **Dream** | Freies Programm, das DRM-Signale entschlüsselt. Eine angepasste Fassung steckt in vielen KiwiSDR (Erweiterung „DRM“); der Weltempfänger lässt dort dekodieren. |
| **DRM** | Digital Radio Mondiale: digitaler Rundfunk auf Lang-, Mittel- und Kurzwelle mit fast UKW-Qualität. |
| **DRM-Modus (A–D)** | Robustheitsstufe eines DRM-Senders: A für Nahbereich, B für die übliche Kurzwelle, C und D für sehr schwierige Ausbreitung. Je robuster, desto weniger Daten passen hinein. |
| **DVB-T2, DVB-S2** | Digitales Fernsehen über Antenne (T = terrestrisch) bzw. Satellit (S). DVB-T2 ist in Deutschland teilweise verschlüsselt und mit einem SDR kaum dekodierbar. |
| **FAC, SDC, MSC** | Die drei Datenkanäle eines DRM-Signals: FAC (schnelle Grundangaben), SDC (Sendername, Programmbeschreibung), MSC (der eigentliche Ton und Text). Der Dekoder entschlüsselt sie in dieser Reihenfolge. |
| **FTA (Free-to-Air)** | Unverschlüsselt ausgestrahlte Fernseh- und Radioprogramme. |
| **LPAM** | Low Power AM: Mittelwellen-Kleinsender mit sehr geringer Leistung, z. B. für Hobby- und Lokalsender in den Niederlanden. |
| **MER** | Modulation Error Ratio: wie genau die empfangenen Datenpunkte an ihrer Sollstelle liegen, in dB. Hohe Werte (über etwa 15 dB) bedeuten sauberen DRM-Empfang; ähnlich dem SNR. |
| **OFDM** | Übertragungsverfahren, bei dem die Daten auf sehr viele dicht nebeneinander liegende Einzelträger verteilt werden. Dadurch stören Echos und Schwund weniger; genutzt von DRM, DAB+, WLAN und DVB-T2. |
| **QAM (16-QAM, 64-QAM)** | Art, mehrere Bits gleichzeitig in Stärke und Phase eines Trägers zu packen. 64-QAM transportiert mehr Daten als 16-QAM, braucht aber ein besseres Signal. |
| **RDS** | Radio Data System: Zusatzdaten im UKW-Signal wie Sendername, Lauftext und Verkehrsfunkkennung (TA). AF steht für Alternativfrequenzen desselben Programms. |

## Luftfahrt

| Begriff | Erklärung |
|------|--------------|
| **ACARS** | Kurznachrichtensystem zwischen Flugzeug und Bodenstation, auf VHF (um 131 MHz) und per Satellit. |
| **ADS-B** | Automatic Dependent Surveillance – Broadcast: Flugzeuge senden auf 1090 MHz selbständig Kennung, Position, Höhe und Geschwindigkeit. Damit kann man eine eigene Live-Flugkarte betreiben. |
| **AIRAC** | Fester 28-Tage-Zyklus, in dem Luftfahrtdaten (Frequenzen, Funkfeuer) weltweit aktualisiert werden. |
| **ATIS** | Automatische Ansage eines Flughafens in Dauerschleife: Wetter, aktive Piste, Hinweise. |
| **DFS** | Deutsche Flugsicherung. |
| **Feeder (ADS-B)** | Zusatzprogramm, das die selbst empfangenen Flugzeugdaten an einen Sammeldienst wie adsb.lol, airplanes.live, ADS-B Exchange oder Flightradar24 weitergibt. |
| **FLARM** | Kollisionswarnsystem für Segelflugzeuge und Kleinflugzeuge (868 MHz). |
| **HFDL** | HF Data Link: ACARS-Nachrichten über Kurzwelle, für Flüge über Ozeanen. |
| **HFGCS** | Kurzwellen-Funknetz des US-Militärs. |
| **ILS** | Instrumentenlandesystem: Funksignale, die Flugzeuge im Landeanflug auf die Piste führen. |
| **JAERO** | Programm, das ACARS-Nachrichten von Inmarsat-Satelliten (Classic Aero) dekodiert. |
| **MLAT** | Multilateration: Ortung von Flugzeugen, die keine Position senden. Mehrere Empfänger vergleichen dazu die Ankunftszeiten des Signals. |
| **NAT-HF** | Kurzwellen-Sprechfunk für Flüge über den Nordatlantik, z. B. Shanwick Radio (Shannon/Prestwick). |
| **Navaids (Funknavigationshilfen)** | Funknavigationshilfen der Luftfahrt wie NDB, VOR und ILS. Die OurAirports-Datei navaids.csv listet sie weltweit. |
| **NDB** | Ungerichtetes Funkfeuer auf Lang- oder Mittelwelle. Es sendet seine Kennung als Morsecode, z. B. „FHA“ für Friedrichshafen auf 473 kHz. Die Klartext-Leiste erkennt solche Kennungen auf der eingestellten Frequenz. |
| **Remote ID, DroneID (Drohnen)** | Vorgeschriebene Kennung von Drohnen: Sie senden Registriernummer, eigene Position und Pilotenposition (in der EU per WLAN oder Bluetooth Low Energy, BLE). DroneID ist die herstellereigene Variante von DJI. |
| **SITA, ARINC** | Betreiber der weltweiten Datenfunknetze der Luftfahrt, über die z. B. ACARS- und VDL2-Nachrichten laufen. |
| **SSR** | Sekundärradar: Bodenstationen fragen Flugzeuge auf 1030 MHz ab, die auf 1090 MHz antworten (Mode S). |
| **UAT** | US-amerikanische Variante von ADS-B auf 978 MHz. |
| **VDL2 (VDL-M2)** | VHF Data Link Mode 2: schnellerer Nachfolger von ACARS auf VHF. |
| **VOLMET** | Rundsendung von Flugwetterberichten, z. B. auf Kurzwelle aus Shannon (Irland). |
| **VOR** | UKW-Drehfunkfeuer (108–118 MHz) zur Navigation von Flugzeugen. |

## Seefahrt

| Begriff | Erklärung |
|------|--------------|
| **AIS** | Automatic Identification System: Schiffe senden auf 161,975 und 162,025 MHz Name, Position, Kurs und Ziel. Damit lässt sich eine eigene Schiffskarte betreiben. |
| **DGPS** | Differential GPS: Korrekturdaten, die die GPS-Genauigkeit verbessern, früher über Langwellen-/Mittelwellen-Baken gesendet. |
| **DSC** | Digital Selective Calling: digitaler Selektivruf im Seefunk, u. a. für Notalarme. |
| **EGC, STD-C (Inmarsat-C), SafetyNET** | Sicherheitsmeldungen für die Schifffahrt über Inmarsat-Satelliten. SafetyNET heißt der Dienst, der darüber NAVAREA- und METAREA-Warnungen verbreitet. |
| **Loran-C, eLoran** | Funknavigation mit Langwellen-Pulsen um 100 kHz aus der Zeit vor GPS. Loran-C ist in Westeuropa seit Ende 2015 abgeschaltet. eLoran ist eine modernisierte Form, die als Ersatz bei GNSS-Ausfällen erprobt wird. |
| **NAVAREA, METAREA** | Weltweite Seegebiete, für die jeweils Navigations- bzw. Wetterwarnungen herausgegeben werden. |
| **NAVTEX** | Navigations- und Wetterwarnungen für Schiffe als Fernschreiben auf 518 kHz (englisch) und 490 kHz (Landessprache). |
| **Seefunkkanal 16** | Anruf- und Notkanal im Seefunk auf 156,800 MHz. |

## Wetter, Satelliten und Navigation

| Begriff | Erklärung |
|------|--------------|
| **Alpha (RSDN-20)** | Russisches Längstwellen-Navigationssystem mit Sendern um 11,9–14,9 kHz. |
| **AMSAT-DL** | Deutsche Vereinigung für Amateurfunk-Satelliten. Sie betreibt die Bodenstation von QO-100. |
| **APT** | Analoges Bildformat der amerikanischen NOAA-Wettersatelliten auf 137 MHz. Eingestellt 2025. |
| **Beaufort (Windstärke)** | Skala für die Windstärke von 0 (Windstille) bis 12 (Orkan). In Seewetterberichten heißt „E 3-4“ Wind aus Ost mit Stärke 3 bis 4 Beaufort (schwache bis mäßige Brise). |
| **Cubesat** | Kleinsatellit aus würfelförmigen Bausteinen von 10 cm Kantenlänge, oft von Hochschulen und Funkamateuren gebaut. Viele senden im 70-cm-Amateurfunkband (435–438 MHz). |
| **Datendienste (SatNOGS, SondeHub, adsb.lol)** | Internetdienste, die dekodierte Daten vieler Hobby-Empfangsstationen sammeln: SatNOGS für Satelliten, SondeHub für Radiosonden, adsb.lol für Flugzeuge. Kein Ton, aber Positionen und Daten. |
| **DWD** | Deutscher Wetterdienst. |
| **EKU** | EUMETCast Key Unit: USB-Schlüssel, der für den Empfang von EUMETCast nötig ist. |
| **EUMETSAT, EUMETCast** | Europäische Organisation für Wettersatelliten (Meteosat, MTG, Metop). EUMETCast verteilt deren Daten über normales Satellitenfernsehen (DVB-S2). Nötig sind eine Lizenz und eine EKU, für den High Volume Service (HVS) außerdem eine Schüssel von 1,2–1,8 m. |
| **Fix (GNSS)** | Erfolgreiche Positionsbestimmung eines Satellitennavigations-Empfängers. |
| **Geostationär** | Satellit in rund 36.000 km Höhe über dem Äquator, der von der Erde aus still am Himmel steht. Eine fest ausgerichtete Schüssel genügt (z. B. Meteosat, QO-100, Fernsehsatelliten). |
| **GNSS** | Global Navigation Satellite System: Oberbegriff für Satellitennavigation. Dazu gehören GPS (USA), Galileo (EU), GLONASS (Russland) und BeiDou (China). L1/E1 und L5/E5a sind deren Frequenzbänder. |
| **GOES, MTSAT/Himawari, FengYun** | Wettersatelliten der USA, Japans und Chinas. |
| **H1-Linie (21-cm-Linie)** | Natürliche Funkstrahlung von Wasserstoff in der Milchstraße auf 1420,4 MHz. Hobby-Radioastronomen empfangen sie mit Schüssel und LNA. |
| **hPa (Hektopascal)** | Einheit des Luftdrucks. Auf Wetterkarten bezeichnet „850 hPa“ die Höhe, in der ein Luftdruck von 850 hPa herrscht (etwa 1,5 km). |
| **HRIT, LRIT** | Bilddienste geostationärer Wettersatelliten in hoher bzw. niedriger Auflösung. |
| **HRPT, AHRPT** | Hochauflösende Wetterbilder umlaufender Satelliten im L-Band (um 1,7 GHz). AHRPT ist die Variante der europäischen Metop-Satelliten. Man braucht eine nachgeführte Schüssel oder Antenne. |
| **Inmarsat** | Betreiber geostationärer Kommunikationssatelliten für Schiff- und Luftfahrt im L-Band (heute Teil von Viasat), z. B. Alphasat auf 25° Ost. |
| **Iridium** | Satellitennetz für Telefon und Daten mit vielen umlaufenden Satelliten (Downlink 1618–1626,5 MHz). Gespräche und Nachrichten sind privat und dürfen nicht abgehört werden. |
| **ISS** | Internationale Raumstation. Sie sendet zeitweise SSTV-Bilder und APRS. |
| **LRPT** | Digitales Bildformat der russischen Meteor-M-Wettersatelliten auf 137 MHz. Es ersetzt für Hobbyempfang das abgeschaltete APT. |
| **Meteor-M N2-3, N2-4** | Aktive russische Wettersatelliten, die Bilder im LRPT-Format senden. |
| **Metop-B/C** | Europäische umlaufende Wettersatelliten (AHRPT im L-Band). |
| **MTG, Meteosat** | Europäische geostationäre Wettersatelliten (MTG = Meteosat Third Generation). |
| **NOAA-15/18/19 (POES)** | Amerikanische umlaufende Wettersatelliten (Polar Operational Environmental Satellites). Ihre Aussendungen sind seit 2025 abgeschaltet. |
| **OSCAR** | Allgemeine Bezeichnung für Amateurfunksatelliten. |
| **QO-100 (Es'hail-2)** | Geostationärer Amateurfunksatellit auf 25,9° Ost, für ganz Europa mit einer kleinen Satellitenschüssel empfangbar. Downlink um 10,489 GHz. |
| **Radiosonde (RS41)** | Kleiner Sender an einem Wetterballon, der Temperatur, Feuchte, Wind und Position funkt (um 400–406 MHz). Die Daten sind frei empfangbar, und man kann gelandete Sonden aufspüren. |
| **Satcom** | Satellitenkommunikation, z. B. über Inmarsat im L-Band. |
| **SatNOGS** | Weltweites Netz freiwilliger Bodenstationen, das Satellitensignale aufnimmt und frei zugänglich ablegt. Dort sieht man auch, welche Satelliten gerade senden. |
| **SondeHub** | Internetdienst, der die Daten von Radiosonden aus vielen Empfangsstationen sammelt und auf einer Karte zeigt. |
| **SST (Sea Surface Temperature)** | Wassertemperatur an der Meeresoberfläche. Steht in DWD-Seewetterberichten, z. B. „SST: 20 C“ = 20 Grad Celsius. |
| **Umlaufender Satellit (LEO)** | Satellit in niedriger Umlaufbahn, der mehrmals täglich für jeweils etwa 10–15 Minuten über den Standort fliegt. Der Empfang muss zeitlich geplant werden. |
| **WMO** | Weltorganisation für Meteorologie. |

## Hardware und Antennen

| Begriff | Erklärung |
|------|--------------|
| **ADC, Bit-Tiefe** | Der Analog-Digital-Wandler macht aus dem Antennensignal Zahlen. Mehr Bit (14–16 statt 8) bedeutet, dass starke und schwache Sender gleichzeitig sauber verarbeitet werden. Das ist auf Kurzwelle wichtig. |
| **Bandsperre (FM-Bandsperre)** | Filter, der den UKW-Rundfunkbereich (88–108 MHz) ausblendet, damit die starken Radiosender einen empfindlichen Stick nicht übersteuern. |
| **Direktabtaster** | SDR, der das Antennensignal ohne Umweg direkt digitalisiert. Besonders gut für 0–30 MHz. |
| **Discone** | Breitbandige Rundstrahlantenne (etwa 25–1300 MHz), die viele VHF/UHF-Dienste mit einer Antenne abdeckt. |
| **Ferrit, Klappferrit** | Ring oder aufklappbarer Kern aus magnetischem Material, der über ein Kabel gesteckt wird und hochfrequente Störungen auf dem Kabel dämpft. |
| **HackRF (One/Pro)** | SDR für 1 MHz–6 GHz, das auch senden kann (wird hier nicht benötigt). Gut für Bereiche oberhalb von 1,7 GHz. |
| **Hauptempfänger** | In dieser Dokumentation das zentrale SDR (vorgeschlagen: SDRplay RSPdx-R2), an dem die Antennen hängen und über das man den Großteil der Frequenzen anzeigt und hört. |
| **Helixantenne, Hornantenne** | Richtantennen für hohe Frequenzen. Die Helixantenne ist ein schraubenförmig gewickelter Draht (z. B. für Inmarsat im L-Band), die Hornantenne ein trichterförmig aufgeweitetes Metallrohr (z. B. für die H1-Linie). |
| **HF-SDR** | Kürzel dieser Dokumentation für einen hochwertigen Kurzwellen-Empfänger mit Loop-Antenne, z. B. SDRplay RSPdx-R2, RSPduo, Airspy HF+ Discovery oder KiwiSDR. |
| **KiwiSDR** | Kurzwellen-SDR mit eingebautem Webserver, bedienbar im Browser. |
| **Koaxialkabel** | Abgeschirmtes Antennenkabel mit Innenleiter und Schirm, verbindet Antenne und Empfänger. Je länger und dünner, desto mehr Signal geht verloren, besonders bei hohen Frequenzen. |
| **Kollinearantenne** | Senkrechte Rundstrahlantenne mit mehreren Elementen übereinander, z. B. speziell für ADS-B auf 1090 MHz. |
| **LCD** | Liquid Crystal Display, Flüssigkristallanzeige, wie in Taschenrechnern oder die grau-grüne Anzeige der Funkscanner aus den 1980er-Jahren. |
| **Leiterplatte (PCB)** | Platine (englisch printed circuit board). Eine Log-Periodic-Leiterplattenantenne besteht aus Leiterbahnen auf einer solchen Platine. |
| **LNA** | Low Noise Amplifier: rauscharmer Vorverstärker direkt an der Antenne. |
| **LNB, PLL-LNB** | Empfangskopf einer Satellitenschüssel, der 10–12 GHz auf rund 1 GHz herabsetzt, damit ein normales Kabel und SDR genügen. Ein PLL-LNB hält die Frequenz sehr stabil. Das ist für QO-100 nötig. |
| **Log-Periodic-Antenne** | Richtantenne mit vielen unterschiedlich langen Elementen, die einen sehr breiten Frequenzbereich abdeckt, z. B. 0,6–6,5 GHz. Muss auf die Signalquelle ausgerichtet werden. |
| **Loop (Rahmenantenne)** | Magnetische Ringantenne für 0–30 MHz. Sie nimmt deutlich weniger Störungen aus dem Haus auf als ein einfacher Draht. Beispiel: Wellbrook-Loop. |
| **LZ1AQ (AAA-1C)** | Verstärker für selbst gebaute aktive Loop-Antennen (20 kHz–55 MHz) des bulgarischen Entwicklers LZ1AQ. Mit einem Ring aus Alu- oder Koaxrohr entsteht eine sehr gute, rauscharme Loop. |
| **Mantelwellen** | Störströme, die außen auf dem Schirm des Antennenkabels laufen und Störungen aus dem Haus zur Antenne tragen. Abhilfe: Ferrite oder eine Mantelwellensperre. |
| **Mini-Whip** | Kleine aktive Stabantenne für Lang-, Mittel- und Kurzwelle. Günstig, aber störanfälliger als eine Loop. |
| **MLA-30+** | Sehr günstige aktive Loop-Antenne für 0–30 MHz. Guter Einstieg, rauscht aber mehr als hochwertige Loops wie die Wellbrook ALA1530 oder die LNR Loop Pro. |
| **MS/s** | Mega-Samples pro Sekunde: Abtastrate eines SDR. Sie bestimmt, wie breit der gleichzeitig sichtbare Frequenzausschnitt ist. |
| **Patchantenne** | Flache, kleine Antenne für das L-Band, z. B. für GNSS oder Inmarsat. |
| **QFH, V-Dipol** | Antennen für Wettersatelliten auf 137 MHz. Die QFH (Quadrifilar-Helix) ist aufwendiger und besser, der V-Dipol einfach selbst zu bauen. |
| **RFI, PLC** | RFI = Radio Frequency Interference, Funkstörungen durch Netzteile, LED-Lampen oder Solarwechselrichter. PLC (Powerline, Internet über die Stromleitung) stört besonders die Kurzwelle. |
| **RTL-SDR Blog V3, V4, V4L; R828D, R828S** | Versionen des verbreitetsten RTL-SDR-Sticks. R828D und R828S sind die eingebauten Tuner-Chips. Der V4L ist der Nachfolger des V4. |
| **RTL-SDR, Stick** | Sehr günstiger USB-Empfänger (ca. 30–50 €), ursprünglich ein DVB-T-Fernsehstick mit Realtek-Chip RTL2832U. Er empfängt etwa 24 MHz–1,7 GHz. Im Weltempfänger bekommt jeder Dauerdienst (ADS-B, AIS …) einen eigenen Stick. |
| **SDR** | Software Defined Radio, „softwaredefiniertes Radio“: Ein kleines Empfangsgerät digitalisiert das Funksignal, und alles Weitere übernimmt Software am Computer (Abstimmen, Demodulieren, Dekodieren, Anzeigen). Ein Gerät kann dadurch viele verschiedene Dienste empfangen, man wechselt nur die Software. Das ist die technische Grundlage des Weltempfängers. |
| **SDRplay RSPdx-R2, RSPduo** | Hochwertige SDRs mit 14 Bit für 1 kHz–2 GHz. Der RSPduo hat zwei Empfänger in einem Gerät. |
| **Spektrumanalysator** | Messgerät, das die Stärke der Signale über der Frequenz anzeigt. Vorbild für das Labor-Design. |
| **TX, RX** | Funkerkürzel für Senden bzw. Sender (TX) und Empfangen bzw. Empfänger (RX). Der „TX-Zweig“ eines SDR ist sein Sendeteil. |
| **Übersteuerung** | Ein Empfänger bekommt zu starke Signale und erzeugt dann Störungen und Scheinsignale auf anderen Frequenzen. |
| **USRP, ADALM-Pluto, Airspy, LimeSDR** | Weitere SDR-Geräte bzw. -Hersteller in unterschiedlichen Preis- und Leistungsklassen. |

## Software und Computer

| Begriff | Erklärung |
|------|--------------|
| **AES** | Advanced Encryption Standard: verbreitetes Verschlüsselungsverfahren. AES-verschlüsselte Inhalte lassen sich auch bei empfangenem Signal nicht lesen. |
| **aiohttp** | Python-Bibliothek für Webserver und Internetverbindungen. Der Server des Weltempfängers ist damit gebaut; das Startskript installiert sie beim ersten Start in `tools/venv`. |
| **AIS-catcher** | Programm zum Dekodieren von Schiffsdaten (AIS) mit Kartenanzeige. |
| **API** | Programmierschnittstelle, über die Programme miteinander sprechen. |
| **%APPDATA%** | Ordner für Programmeinstellungen im Windows-Benutzerprofil. Ist der Weltempfänger-Ordner schreibgeschützt, werden die Einstellungen in `%APPDATA%\Weltempfaenger` abgelegt. |
| **apt, PPA** | apt ist die Paketverwaltung von Ubuntu zum Installieren von Programmen. Ein PPA ist eine zusätzliche Paketquelle eines Entwicklers. |
| **Batch-Datei (.bat)** | Textdatei mit Befehlen für die Windows-Eingabeaufforderung; ein Doppelklick führt sie aus. „Weltempfaenger starten.bat“ startet das Programm. |
| **Browser-Zwischenspeicher (Cache)** | Der Browser legt geladene Dateien auf der Festplatte ab und nimmt sie beim nächsten Mal ohne Rückfrage wieder, um Zeit zu sparen. Nach einer Programmänderung sieht man dann noch den alten Stand. Abhilfe: Strg + F5. Seit Programmversion 1.4 verhindert der Weltempfänger das selbst. |
| **Commit (Git-Stand)** | Ein gespeicherter Stand aller Dateien in einem Git-Repository mit kurzer Beschreibung. Das Veröffentlichungsskript legt bei jedem Lauf einen neuen Stand an. |
| **Cross-Compiler (MinGW-w64)** | Übersetzer, der auf Linux Programme für ein anderes System baut – hier Windows-Programme (.exe) aus C-Quelltext. |
| **CSS Grid** | Technik von Webseiten, mit der Bereiche in einem Raster angeordnet werden. Damit legt jedes Design des Weltempfängers fest, wo welches Bedienelement sitzt. |
| **CSV** | Comma-separated values: einfache Texttabelle, eine Zeile pro Eintrag, z. B. der EiBi-Sendeplan (sked-b26.csv) oder navaids.csv. |
| **Ding-Wörterbuch** | Freies Wörterbuch Deutsch–Englisch der TU Chemnitz (Lizenz GPL). Daraus stammen die englisch-deutschen Übersetzungen der Klartext-Leiste im deutschen Modus; im englischen Modus dient es dazu, englische Wörter zu erkennen. |
| **DOM** | Document Object Model: der innere Aufbau einer Webseite als Baum von Elementen. Die Tests prüfen die Reihenfolge der Zeilen im DOM und zusätzlich ihre Position auf dem Bildschirm. |
| **dumpvdl2** | Programm, das VDL2-Nachrichten von Flugzeugen dekodiert. |
| **EiBi** | Frei verfügbare, regelmäßig aktualisierte Liste aller Kurzwellen-Sendepläne weltweit. |
| **Eingebettetes Python (embeddable package)** | Kleine Python-Ausgabe von python.org, die ohne Installation in einem Ordner läuft. Damit braucht das Windows-Paket kein installiertes Python. |
| **elementFromPoint (Klick-Test)** | Funktion des Browsers, die sagt, welches Element an einem bestimmten Bildschirmpunkt ganz oben liegt – also das, was ein Mausklick dort treffen würde. Der Dauertest `test_klickbar.py` fragt sie für die Mitte jedes Bedienelements ab: Liegt dort ein anderes Element (z. B. ein Ausgabefeld), ist der Knopf zwar sichtbar, aber nicht anklickbar. |
| **F1-Taste** | Öffnet im Programm direkt die Bedienungsanleitung. |
| **Fair Use** | Faire Nutzung fremder, kostenlos bereitgestellter Empfänger: nur eine Verbindung, Plätze nicht dauerhaft belegen, Zeitlimits einhalten. |
| **FFTW** | „Fastest Fourier Transform in the West“: freie Rechenbibliothek (GPL), die Töne sehr schnell in ihre Frequenzen zerlegt. wsprd braucht sie. |
| **fldigi** | Freies Programm für viele digitale Betriebsarten (z. B. RTTY, PSK31, NAVTEX und Wetterfax), das den Ton von der Soundkarte dekodiert. |
| **Fork** | Abgespaltene, eigenständig weiterentwickelte Fassung eines freien Programms, z. B. OpenWebRX+ als Fork von OpenWebRX. |
| **FrequencyWords** | Freie Häufigkeitslisten von Wörtern vieler Sprachen (aus Filmuntertiteln ermittelt, Lizenz CC-BY-SA). Sie zeigen, welche Wörter häufig sind. So werden seltene Zufallstreffer bei Lesefehlern vermieden. |
| **ft8_lib** | Freie Programmbibliothek (MIT-Lizenz) von Kārlis Goba zum Dekodieren von FT8 und FT4. Der Weltempfänger-Server nutzt daraus das Programm decode_ft8. |
| **Git** | Versionsverwaltung: speichert jeden Stand eines Projekts, sodass Änderungen nachvollziehbar sind und mit anderen geteilt werden können. |
| **GitHub / GitHub Desktop** | GitHub ist eine Internet-Plattform, auf der Git-Repositorys veröffentlicht werden. GitHub Desktop ist das Programm, mit dem man ein Repository ohne Befehle hochlädt („Publish repository“, später „Push origin“). |
| **GNSS-SDR** | Freies Programm, das aus den Rohdaten eines SDR Satellitennavigationssignale (GPS, Galileo) bis zur Positionsbestimmung auswertet. |
| **GPL, CC-BY-SA** | Freie Lizenzen: Inhalte dürfen genutzt und weitergegeben werden, wenn die Quelle genannt und die Lizenz beibehalten wird. |
| **GPL-3.0 (GNU General Public License, Version 3)** | Lizenz des Weltempfängers: Jeder darf das Programm nutzen, ändern und weitergeben, muss Weitergaben aber wieder unter der GPL-3.0 mit Quelltext anbieten. |
| **gr-iridium** | Freies Programm, das Iridium-Satellitensignale dekodiert. |
| **hackrf_sweep** | Programm, das mit einem HackRF in wenigen Sekunden den ganzen Bereich 1 MHz–6 GHz abtastet und als Übersicht ausgibt, aber nichts hörbar macht. |
| **Hover-Hilfe (Tooltip)** | Kleines Infofeld, das erscheint, wenn die Maus kurz über einem Bedienelement steht. Im Weltempfänger-Programm erklärt es, was beim Drücken, Drehen oder Schieben passiert. Abschaltbar. |
| **HTML, CSS, JavaScript** | Die drei Sprachen von Webseiten: HTML beschreibt den Inhalt, CSS das Aussehen, JavaScript das Verhalten. Die Oberfläche des Weltempfängers ist damit gebaut. |
| **HTTP-Header (Cache-Control)** | Zusatzangaben, die ein Webserver mit jeder Antwort mitschickt. `Cache-Control: no-store` sagt dem Browser, dass er keine Kopie aufbewahren soll. |
| **HUD (Head-up-Display)** | Anzeige, die Informationen über ein Hauptbild legt, ursprünglich aus Flugzeug-Cockpits. Vorbild für Design 11. |
| **Internet-Empfänger (KiwiSDR, WebSDR, OpenWebRX)** | Empfänger anderer Funkfreunde, die man kostenlos über den Browser oder ein Programm bedienen und anhören kann, ohne eigene Antenne. |
| **IP-Adresse** | Nummer, unter der ein Rechner oder Anschluss im Internet erreichbar ist. Manche Empfänger begrenzen die Hörzeit je IP-Adresse. |
| **ISO-Abbild** | Datei mit dem vollständigen Inhalt einer Installations-DVD, z. B. das Windows-10-Installationsmedium für die virtuelle Maschine. |
| **JSON** | Einfaches Textformat für Daten (Name–Wert-Paare in geschweiften Klammern). Die Einstellungsdatei `programm/daten/einstellungen.json` ist so aufgebaut. |
| **kiwiclient** | Offizielles Python-Programm des KiwiSDR-Entwicklers, mit dem eigene Software Ton, Rohdaten und Wasserfall von KiwiSDR-Empfängern im Internet abrufen kann. |
| **Klartext-Leiste** | Bereich neben dem Morse-Dekoder, der den mitgeschriebenen Morsetext offline in verständliche Sprache übersetzt. Im deutschen Modus heißt sie „Klartext (Deutsch)“ und übersetzt ins Deutsche; im englischen Modus heißt sie „Plain text (English)“ und erklärt Abkürzungen, Q-Gruppen, Rufzeichen mit Land, Zahlen usw. auf Englisch (englische Wörter werden nicht übersetzt, deutsche bekommen eine kurze englische Bedeutung oder „German word“). |
| **LAN, VPN, Reverse-Proxy** | LAN ist das Heimnetz. Über ein VPN ist das Heimnetz sicher von unterwegs erreichbar. Ein Reverse-Proxy bündelt mehrere lokale Weboberflächen unter einer Adresse. |
| **Leaflet** | Freie JavaScript-Bibliothek für interaktive Landkarten im Browser. Damit zeichnet der Weltempfänger die Weltkarte der Empfänger und die Karten von FT8, FT4, WSPR und NCDXF-Baken. |
| **Lesezeichen (PDF)** | Gliederung, die der PDF-Betrachter seitlich anzeigt; ein Klick springt zum Kapitel oder Abschnitt. Die Lesezeichen entstehen aus den Überschriften. |
| **Leuchtrahmen** | Im Weltempfänger der leuchtende Rand um die gerade aktive Taste (Band, Dienst, Betriebsart, Speicherplatz) und um die zuletzt bediente Reglergruppe. |
| **localhost:8080** | Adresse eines Programms auf dem eigenen Rechner. „localhost“ ist der eigene Computer, 8080 die Nummer des Zugangs (Port). Nur vom eigenen Rechner aus erreichbar. |
| **Material Design / Flat Design** | Gestaltungsstil von Apps und Webseiten ab etwa 2013: flache Flächen, kräftige Farben, Karten mit leichtem Schatten. Vorbild für das frühere Design „Flat/Material“, das inzwischen entfernt wurde (seither 27 Designs). |
| **Morse-Ähnlichkeitssuche** | Verfahren der Klartext-Leiste: Ein unbekanntes Wort wird in Punkte und Striche zurückverwandelt und mit bekannten Wörtern verglichen. Gleiche Punkt-Strich-Folge mit anders gesetzten Zeichengrenzen oder genau ein abweichender Punkt/Strich ergibt den Hinweis „vielleicht …“. Es wird nur ein eindeutiger Treffer gemeldet. |
| **MQTT** | Schlankes Nachrichtenprotokoll, mit dem z. B. rtl_433 Sensorwerte an Hausautomation weitergibt. |
| **NTP (Zeitsynchronisierung)** | Network Time Protocol: Verfahren, mit dem der Computer seine Uhr über das Internet auf Bruchteile einer Sekunde genau stellt. Unter Ubuntu „automatische Zeit“. FT8, FT4, WSPR und die NCDXF-Baken brauchen eine genaue Uhr. |
| **numpy** | Python-Bibliothek für schnelles Rechnen mit langen Zahlenreihen. Der Weltempfänger-Server braucht sie für die Signalauswertung; das Startskript installiert sie zusammen mit aiohttp. |
| **OpenStreetMap** | Freie Weltkarte, die von Freiwilligen erstellt wird. Liefert die Kartenbilder für die Empfängerwahl und die Funkart-Karten; ohne Verbindung dorthin bleibt die Karte grau. |
| **OpenWebRX+** | Webbasierte SDR-Oberfläche: Man bedient den Empfänger im Browser mit Wasserfall, Abstimmung und eingebauten Dekodern. Geplanter Kern für einen späteren Dauerbetrieb mit eigener Hardware. |
| **OurAirports** | Freie, gemeinfreie Datenbank aller Flugplätze und Funkfeuer weltweit. Liefert die 6746 NDB-Kennungen für die Klartext-Leiste. |
| **pandoc** | Programm, das aus den Textquellen dieser Dokumentation die Website erzeugt. Liegt im Projektordner unter `tools/`. |
| **PID (Prozessnummer)** | Nummer, unter der Linux ein laufendes Programm führt. Der Weltempfänger nennt seine PID unter `/api/info`; damit kann das Startskript eine alte, noch laufende Version gezielt beenden. |
| **Playwright** | Werkzeug, das einen Browser automatisch steuert. Damit wird das Programm getestet und werden die Bildschirmbilder für die Dokumentation aufgenommen. |
| **PNG** | Bildformat ohne Qualitätsverlust. Wetterkarten und SSTV-Bilder werden mit „💾 Speichern“ als PNG-Datei im Download-Ordner abgelegt. |
| **Port** | Nummer, unter der ein Programm auf einem Rechner erreichbar ist, z. B. 8080 für den Weltempfänger und 8070 für die Projektwebsite. Einen Port kann immer nur ein Programm belegen; sonst erscheint der Fehler „address already in use“. |
| **Python** | Verbreitete Programmiersprache. Der Server des Weltempfängers ist darin geschrieben. |
| **radiosonde_auto_rx** | Programm, das Wetterballon-Sonden automatisch findet, dekodiert und auf einer Karte zeigt. |
| **README, LICENSE** | Standarddateien eines Repositorys: README beschreibt das Projekt und wird von GitHub auf der Startseite des Repositorys angezeigt (README.md englisch, README.de.md deutsch), LICENSE enthält den Lizenztext (hier GPL-3.0). |
| **readsb, tar1090** | Programme für ADS-B: readsb dekodiert die Flugzeugsignale, tar1090 zeigt sie auf einer Live-Karte im Browser. |
| **Receiverbook** | Verzeichnis öffentlicher OpenWebRX-Empfänger weltweit (receiverbook.de), sortiert nach Ort und Frequenzbereich. |
| **redsea** | Programm, das die RDS-Zusatzdaten von UKW-Sendern dekodiert. |
| **Repository (Repo)** | Projektordner unter Git-Verwaltung, hier `github/Weltempfaenger/`. |
| **rtl_433** | Programm, das Signale von Funksensoren auf 433/868 MHz entschlüsselt (Wetterstationen, Thermometer, Reifendrucksensoren). |
| **SatDump** | Programm zum Empfangen und Dekodieren von Wettersatellitenbildern (Meteor, Metop u. a.). |
| **SDR++, SDRangel** | Allround-Programme zum Bedienen eines SDR am Computer, mit Wasserfall und vielen Demodulatoren. |
| **Skeuomorphismus** | Gestaltungsstil, bei dem Software echte Gegenstände nachahmt (Leder, gebürstetes Metall, Glasknöpfe), verbreitet um 2005–2012. Vorbild für Design 25. |
| **SmartScreen** | Schutzfunktion von Windows: warnt vor Programmen aus dem Internet, die nicht mit einem gekauften Zertifikat signiert sind. „Weitere Informationen“ → „Trotzdem ausführen“. |
| **SoapySDR, librtlsdr** | Treiberschichten, über die Programme die SDR-Hardware ansprechen. |
| **Sprachschalter (🌐 EN / 🌐 DE)** | Taste in der Kopfleiste: schaltet die Oberfläche zwischen Deutsch und Englisch um. Sie zeigt die jeweils andere Sprache. |
| **SpyServer** | Server-Programm, das Rohdaten eines Empfängers über das Internet bereitstellt. Öffentliche SpyServer lassen sich unter Linux mit SDR++ nutzen. |
| **Startskript** | Kleine Befehlsdatei, die ein Programm mit allen Vorbereitungen startet. Beim Weltempfänger `weltempfaenger_starten.sh`: richtet bei Bedarf Python ein, prüft den Port, fragt bei laufender Version nach und öffnet den Browser. |
| **systemd** | Dienstverwaltung von Ubuntu: Sie startet Programme automatisch im Hintergrund und hält sie am Laufen. |
| **Tags (getaggtes PDF)** | Unsichtbare Kennzeichnung des Aufbaus einer PDF-Datei (Überschrift, Absatz, Tabelle, Bild mit Beschreibung). Vorlesegeräte und Bildschirmleser brauchen sie, um das PDF richtig wiederzugeben. |
| **Terminal** | Fenster, in dem man Befehle eintippt (Ubuntu: Strg + Alt + T). Der Weltempfänger-Server läuft in einem Terminal, bis man dort Strg + C drückt. |
| **Testsuite** | Sammlung automatischer Tests, die man jederzeit wieder laufen lassen kann (hier in `tools/tests`). So wird geprüft, dass eine Änderung nichts kaputt gemacht hat. |
| **Texterkennung (OCR)** | Optical Character Recognition: Ein Programm (hier tesseract) liest Text aus einem Bild. Die PDF-Prüfung nutzt es, um Bildschirmfotos auf falsche Sprache und persönliche Daten zu prüfen. |
| **THIRD_PARTY_NOTICES** | Datei im Repository, die alle Fremdbestandteile mit Urheber, Lizenz und Bezugsweg auflistet. |
| **Traceback** | Lange Python-Fehlerausgabe mit allen Programmzeilen, die gerade liefen. Für Entwickler nützlich, für Nutzer verwirrend; die Startskripte zeigen stattdessen kurze Meldungen (je nach Systemsprache auf Deutsch oder Englisch). |
| **venv (Python-Umgebung)** | Eigener Ordner mit Python und allen Zusatzpaketen eines Projekts (hier `tools/venv`), getrennt vom restlichen System. So stören sich Programme nicht gegenseitig. |
| **Virtuelle Maschine (VM), QEMU/KVM** | Ein vollständiger Computer als Programm auf dem eigenen Rechner (QEMU, beschleunigt durch KVM). Darin lief ein frisches Windows 10 Home zum Testen, abgeschottet vom echten System. |
| **WAV** | Verbreitetes, unkomprimiertes Tonformat. Aufnahmen lassen sich mit jedem Audioprogramm abspielen. |
| **WCAG-Kontrast** | Regel der Web-Barrierefreiheit: Text muss sich mindestens im Verhältnis 4,5 : 1 (große Schrift 3 : 1) in der Helligkeit vom Hintergrund abheben. Alle Designs wurden danach geprüft. |
| **Web-App** | Programm, dessen Oberfläche im Browser läuft. Im Weltempfänger läuft dazu ein kleiner Server auf dem eigenen Rechner. |
| **Web Audio API** | Schnittstelle des Browsers zum Abspielen und Verarbeiten von Ton. Der Weltempfänger spielt damit den empfangenen Ton ab. |
| **WebSDR** | Ältere Technik für Internet-Empfänger, bei der viele Nutzer gleichzeitig einen Empfänger im Browser hören, z. B. der WebSDR der Universität Twente (websdr.org). |
| **WebSocket** | Dauerhafte Zwei-Wege-Verbindung zwischen Browser und Server, über die Ton- und Wasserfalldaten laufend fließen. |
| **Weiterleitung (Redirect)** | Der Server antwortet „schau unter dieser anderen Adresse“, und der Browser geht selbst dorthin, z. B. von /doku auf /doku/. |
| **welle.io** | Programm zum Empfang von DAB+-Digitalradio. |
| **Wine** | Nachbau der Windows-Schnittstellen unter Linux, mit dem manche Windows-Programme laufen. Für den Weltempfänger nur als Vortest geeignet (numpy läuft darin nicht). |
| **WSJT-X** | Programm für die digitalen Amateurfunk-Betriebsarten FT8 und WSPR. |
| **wsprd** | Der WSPR-Dekoder aus WSJT-X (GPL-Lizenz). Der Weltempfänger-Server übergibt ihm alle 2 Minuten eine Tonaufnahme. |
| **xdg-open** | Linux-Befehl, der eine Datei oder Internetadresse mit dem Standardprogramm öffnet, z. B. mit dem Browser. |
| **Zeichenkodierung (UTF-8)** | Regel, wie Buchstaben als Bytes gespeichert werden. UTF-8 umfasst alle Zeichen samt Umlauten und Symbolen; unter Windows wird die Konsole mit `chcp 65001` darauf umgestellt. |
| **Zeitlimit, Inaktivitätsgrenze** | Viele KiwiSDR-Betreiber trennen Hörer nach einer Zeit ohne Bedienung (meist 30 Minuten) oder begrenzen die Hörzeit pro Tag, damit andere auch an die Reihe kommen. Im Programm durch ⏳ gekennzeichnet. Als Bedienung zählt dabei nur eine Änderung von Frequenz, Betriebsart oder Zoom (DK0TE: 30 Minuten). |
| **ZIP-Datei** | Gepackte Datei, die viele Dateien und Ordner enthält. Das Windows-Paket des Weltempfängers wird so verteilt und muss vor dem Start entpackt werden. |
| **Zwischenablage** | Speicher des Computers für Kopiertes. „⧉ Kopieren“ legt den mitgeschriebenen Text dort ab; mit Strg + V wird er in ein anderes Programm eingefügt. |

## Weitere Funkarten und ihre Auswertung

Begriffe aus der Auswertung von RTTY, NAVTEX, PSK31, DCF77, NCDXF-Baken, Wetterfax und SSTV (Programmversion 1.5), dazu Begriffe aus den Versionen 1.5.3–1.5.8: Verbindung zu Empfängern (Fremdprogramme), Zoomen im Wasserfall, Abstimmrad und verbesserte Morse-Erkennung.

| Begriff | Erklärung |
|------|--------------|
| **AFC (automatische Frequenznachführung)** | Der Dekoder folgt selbst kleinen Tonhöhen-Abweichungen, damit man nicht auf das Hertz genau abstimmen muss. |
| **Baud (Bd)** | Zahl der Signalschritte pro Sekunde. 50 Baud heißt: Jeder Schritt dauert 20 Millisekunden. PSK31 hat 31,25 Baud, NAVTEX 100 Baud. |
| **Baudot-Code (ITA2)** | Alter Fernschreib-Code mit 5 Schritten je Zeichen. Damit gibt es nur 32 Zeichen, Ziffern und Satzzeichen erreicht man über eine Umschaltung. |
| **Buchstaben-/Ziffernumschaltung (LTRS/FIGS)** | Zwei Steuerzeichen bei RTTY. Sie legen fest, ob die folgenden Codes als Buchstaben oder als Ziffern und Satzzeichen gelesen werden. |
| **USOS** | „Unshift on Space“: Automatisches Zurückschalten auf Buchstaben nach jedem Leerzeichen, wie es manche Amateurfunk-Programme machen. |
| **Mark / Space** | Die beiden Töne eines Fernschreibsignals. Mark steht für „1“ (und Ruhe), Space für „0“. |
| **Shift** | Abstand zwischen Mark- und Space-Ton in Hertz, z. B. 170 Hz bei Funkamateuren oder 450 Hz beim Deutschen Wetterdienst. |
| **Start- und Stoppbit** | Ein Startschritt kündigt jedes Fernschreibzeichen an, 1 bis 1,5 Stoppschritte schließen es ab. So findet der Empfänger den Zeichenanfang. |
| **Polarität (normal/umgekehrt)** | Gibt an, ob der höhere oder der tiefere Ton „Mark“ bedeutet. Manche Sender, auch der DWD, senden „umgekehrt“. Das Programm erkennt das selbst. |
| **Selektiver Schwund** | Kurzwellen-Effekt, bei dem einer der beiden Töne zeitweise viel leiser wird als der andere. |
| **Pegelnachführung (ATC)** | Der Dekoder verfolgt die Lautstärke jedes Tons laufend und gewichtet den deutlicheren stärker. |
| **Zeichentakt (Schwungrad)** | Der Dekoder merkt sich den regelmäßigen Takt einer Sendung und überbrückt damit kurze Störungen. |
| **FEC (Vorwärts-Fehlerkorrektur)** | Der Sender schickt zusätzliche Information mit (bei NAVTEX jedes Zeichen zweimal), damit der Empfänger Fehler selbst beheben kann. |
| **Zeitdiversität (DX/RX)** | Jedes NAVTEX-Zeichen kommt zweimal im Abstand von einigen Zeichen, damit ein kurzer Störknall nicht beide Kopien trifft. |
| **CCIR-476-Code** | 7-Schritt-Code von SITOR, bei dem jedes gültige Zeichen genau 4 Einsen hat. So erkennt man verfälschte Zeichen. |
| **Phasing-Signal** | Gleichförmiges Vorlaufmuster vor einer NAVTEX- oder Faxsendung, an dem sich der Empfänger auf den Takt einstellt. |
| **ZCZC / NNNN** | Anfangs- und Endkennung jeder NAVTEX-Meldung. |
| **B1B2B3B4** | Die vierstellige NAVTEX-Kennung hinter ZCZC: Sender-Kennbuchstabe, Nachrichtenart (A Navigationswarnung, B Wetterwarnung, D Seenot/Suche, E Wettervorhersage …) und laufende Nummer (00 = wichtig, wird immer ausgedruckt). |
| **Kennbuchstabe (NAVTEX)** | Buchstabe A–X, der den Sender und zugleich seine festen 10-Minuten-Sendezeiten alle 4 Stunden festlegt. Pinneberg hat „S“ (518 kHz, 03:00, 07:00, 11:00, 15:00 … UTC). |
| **PSK31 / BPSK** | Funk-Tastaturverfahren der Funkamateure: Ein leiser Ton läuft 31,25-mal pro Sekunde entweder gleich weiter oder klappt seine Schwingung um. Aus diesen Umklappern entstehen Bits. |
| **Phasensprung** | Die Tonschwingung springt schlagartig um eine halbe Welle, ohne dass sich Lautstärke oder Tonhöhe ändern. |
| **Varicode** | Die Buchstabentabelle von PSK31: Häufige Buchstaben wie „e“ haben kurze, seltene lange Bitfolgen, „00“ trennt die Zeichen. |
| **Güte (PSK)** | Wie sauber die Phasensprünge sind. Nur bei hoher Güte gilt ein Signal als echtes PSK31, und Text wird angezeigt. |
| **DCF77** | Langwellen-Zeitzeichensender in Mainflingen bei Frankfurt (77,5 kHz), nach dem sich Funkuhren in Europa stellen. |
| **Träger** | Der gleichbleibende Grundton eines Senders, den die Information verändert, z. B. kurz leiser macht. |
| **Absenkung (Amplitudentastung)** | Der DCF77-Träger wird zu Beginn jeder Sekunde kurz leiser: 0,1 s bedeutet 0, 0,2 s bedeutet 1. |
| **Minutenmarke** | In Sekunde 59 fehlt die Absenkung. Daran erkennt die Uhr, dass gleich eine neue Minute beginnt. |
| **Parität (Prüfbit)** | Ein Zusatzbit, mit dem sich Übertragungsfehler erkennen lassen. |
| **MEZ / MESZ** | Mitteleuropäische (Winter-)Zeit = UTC + 1 Stunde, Sommerzeit = UTC + 2 Stunden. |
| **Schaltsekunde** | Eine selten eingefügte Zusatzsekunde, die die Uhrzeit an die Erddrehung anpasst. DCF77 kündigt sie vorher an. |
| **Ausbreitung (Band „offen“)** | Ob Kurzwelle über die Ionosphäre gerade ein bestimmtes Gebiet erreicht. Die NCDXF-Baken zeigen das auf einen Blick. |
| **Störlinie (Birdie)** | Ein dauernder, im Empfänger selbst erzeugter Pfeifton, der wie ein Signal aussieht. |
| **Fremdprogramm (ext_api)** | Jedes Programm, das sich mit einem KiwiSDR verbindet, ohne dessen eigene Webseite zu benutzen, also auch der Weltempfänger. Der Betreiber legt fest, wie viele davon gleichzeitig hören dürfen (0 = keines). |
| **Wetterfax (HF-Fax, WEFAX)** | Wetterkarten, die als Tonsignal über Kurzwelle gesendet und Zeile für Zeile wieder zu einem Bild zusammengesetzt werden. Der DWD sendet aus Pinneberg auf 3855, 7880 und 13.882,5 kHz. |
| **IOC (Index of Cooperation)** | Kennzahl für die Bildauflösung quer zur Zeile. Bei 576 ist die Karte 1809 Pixel breit, bei 288 halb so breit. |
| **Zeilen pro Minute (lpm)** | Wie viele Bildzeilen je Minute übertragen werden. Beim Wetterfax meist 120, also zwei Zeilen pro Sekunde. |
| **Startton / Stoppton** | Schnelles Hell-Dunkel-Schalten mit 300 Hz (bzw. 675 Hz) vor und 450 Hz nach einer Karte, damit das Empfangsgerät weiß, wann eine Karte beginnt und endet. |
| **Schrägkorrektur (Slant)** | Ausgleich dafür, dass die Uhren von Sender und Empfänger minimal verschieden laufen und das Bild sonst schräg wird. |
| **ppm (parts per million)** | Millionstel. 50 ppm Abweichung heißt, die Uhr geht um 0,005 % falsch. Das macht ein Faxbild schon sichtbar schief. |
| **Unterträger / FM-Demodulation** | Die Helligkeit steckt in der Tonhöhe eines Tons (1500 Hz schwarz bis 2300 Hz weiß). Die Demodulation misst laufend diese Tonhöhe. |
| **SSTV (Slow Scan Television)** | Verfahren der Funkamateure, Standbilder als Tonfolge zu übertragen. Ein Bild dauert etwa eine halbe bis vier Minuten, meist auf 14.230 kHz. |
| **VIS-Kennung** | Kurze Tonfolge vor jedem SSTV-Bild, deren Bits das Bildverfahren angeben, damit der Empfänger es automatisch einstellt. |
| **Synchronimpuls** | Kurzer tiefer Ton (1200 Hz) am Anfang jeder SSTV-Zeile, an dem sich der Empfänger ausrichtet. |
| **Martin / Scottie / Robot / PD** | Namen verbreiteter SSTV-Verfahren, die sich in Zeilendauer, Bildgröße und Farbübertragung unterscheiden. |
| **Farbdifferenz (YUV)** | Statt Rot, Grün und Blau werden Helligkeit und zwei Farbunterschiede übertragen. So arbeiten die SSTV-Verfahren Robot und PD. |
| **Verstimmung** | Abweichung der eingestellten Empfangsfrequenz. Beim Fax und bei SSTV verschiebt sie die Helligkeiten. Kleine Werte gleicht das Programm selbst aus. |
| **Bitreihenfolge (LSB zuerst)** | Gibt an, ob ein Zeichen mit dem niedrigsten oder dem höchsten Bit beginnend gesendet wird. NAVTEX schickt das niedrigste zuerst. |
| **Weiche Entscheidung** | Der Empfänger merkt sich, wie sicher jedes Bit war, und wählt das Zeichen, das insgesamt am besten passt, statt jedes Bit einzeln hart zu raten. |
| **Bitschlupf** | Der Empfangstakt verrutscht um ein ganzes Bit. Ohne Korrektur werden danach alle Zeichen falsch zusammengesetzt. |
| **Rändelrad (Daumenrad)** | Ein liegendes Rad mit feinen Rillen (Rändelung), das man mit dem Daumen oder hier mit der Maus seitlich dreht. Bekannt von Handfunkgeräten und Messgeräten. |
| **Zoomstufe** | Wie stark der Wasserfall vergrößert ist. Stufe 0 zeigt 0–30 MHz, jede Stufe halbiert die Breite. Die höchste Stufe hängt vom Empfänger ab (z. B. 11 = 14,6 kHz, 14 = ca. 2 kHz). |
| **Fadenkreuz / Abstimmstrich** | Die gestrichelte Linie unter dem Mauszeiger zeigt die Frequenz an dieser Stelle. Der rote Strich ist die eingestellte Frequenz; man kann ihn mit der Maus ziehen. |
| **Spur (Morse)** | Ein einzelner Morseton im Hörfilter, den der Dekoder getrennt von den anderen verfolgt und auswertet. |
| **Schmales Filter (Hann-Fenster)** | Rechnerische Lupe, die nur etwa 75 Hz rund um eine Tonhöhe durchlässt, damit Nachbarsender und Rauschen kaum stören. |
| **Störträger (Dauerträger)** | Ein gleichbleibender Ton ohne Pausen, z. B. von einem Gerät; er enthält keine Morsezeichen. |
| **Handtastung** | Morsen mit einer mechanischen Taste von Hand; Punkt- und Strichlängen sind unregelmäßiger als bei einer elektronischen Taste. |
| **Zeichenfehlerrate (CER)** | Anteil der falsch, zusätzlich oder gar nicht gelesenen Buchstaben im Vergleich zum bekannten Solltext. |
| **Fehlalarm** | Der Dekoder „liest“ Text aus etwas, das gar kein Morse ist, z. B. aus Rauschen oder anderen Funkarten. |
| **Güte (eines Wortes)** | Maß dafür, wie deutlich die Zeichen eines Wortes über dem Rauschen lagen und wie gleichmäßig sie getastet waren; unsichere Wörter werden nicht angezeigt. |
| **Wechselverkehr** | Zwei Stationen senden abwechselnd, oft auf leicht verschiedenen Tonhöhen; der Dekoder folgt der jeweils sendenden. |
| **Contest-Austausch / Seriennummer** | Im Funkwettbewerb werden Rapport (meist 5NN) und eine laufende Nummer der Verbindung ausgetauscht. |
| **Abgekürzte Ziffern (Cut Numbers)** | Im Contest stehen Buchstaben für Ziffern, z. B. T = 0, N = 9, A = 1, E = 5. |
| **Punkt-Strich-Folge** | Die Morsezeichen eines Wortes ohne Buchstabengrenzen; verrutscht eine Grenze, entsteht aus „YP5A“ z. B. „NMP5A“ mit derselben Folge. |
| **Laufzeit (Latenz)** | Wie lange der Ton vom Empfänger über das Internet bis in den Browser braucht, meist einige Zehntelsekunden. Sie steckt auch in der „Abweichung der PC-Uhr“ bei DCF77. |

## Recht, Behörden und Organisationen

| Begriff | Erklärung |
|------|--------------|
| **BDXC** | British DX Club. Er gibt u. a. regelmäßig aktualisierte Kurzwellen-Sendepläne heraus. |
| **BNetzA** | Bundesnetzagentur: zuständig für Frequenzen und Funkregeln in Deutschland. |
| **BOS, BDBOS** | Behörden und Organisationen mit Sicherheitsaufgaben: Polizei, Feuerwehr, Rettungsdienst, THW. Deren Funk abzuhören ist verboten. Die BDBOS betreibt das digitale BOS-Funknetz. |
| **DARC** | Deutscher Amateur-Radio-Club. |
| **DECT, GSM-R, Mobilfunk** | Schnurlostelefone, Bahnfunk und Handynetze. Das ist private bzw. nicht öffentliche Kommunikation, Abhören ist tabu. |
| **DK0TE** | Amateurfunk-Klubstation der Dualen Hochschule (DHBW) in Friedrichshafen. Betreibt öffentliche Internet-Empfänger (KiwiSDR und WebSDR). |
| **Grauzone** | Kennzeichnung in der Auswahlliste: Die rechtliche Einordnung ist nicht eindeutig geklärt. Empfehlung: nicht aktiv nutzen. |
| **HFCC** | Gremium, in dem internationale Kurzwellensender ihre Frequenzen abstimmen. |
| **IARU** | Internationale Amateur Radio Union, Dachverband der Amateurfunkvereine. |
| **ITU, WRC** | Die Internationale Fernmeldeunion (UN) regelt die weltweite Frequenzverteilung auf Weltfunkkonferenzen (WRC). Die Zahl dahinter ist das Jahr, z. B. WRC-31. |
| **PTB** | Physikalisch-Technische Bundesanstalt. Sie verantwortet die gesetzliche Zeit und den Zeitzeichensender DCF77. |
| **TDDDG (früher TTDSG), TKG** | Gesetze zur Telekommunikation. § 5 TDDDG verbietet das Abhören von Nachrichten, die nicht für die Allgemeinheit, einen unbestimmten Personenkreis oder Funkamateure bestimmt sind. § 27 TDDDG stellt Verstöße unter Strafe. |
| **TDF** | Télédiffusion de France: französischer Sendernetzbetreiber, u. a. für den Zeitzeichensender ALS162 und die Kurzwellensender in Issoudun. |
| **USAGM** | U.S. Agency for Global Media: US-Behörde, der die Auslandssender Voice of America (VOA) und Radio Free Asia (RFA) unterstehen. |

## Kennzeichnungen und Begriffe dieser Dokumentation

| Begriff | Erklärung |
|------|--------------|
| **Abschnitt (Morse-Leiste)** | Gruppe zusammengehöriger Wörter in der Morse- und Klartext-Leiste, markiert mit einer Linie mit ▲, Uhrzeit und Frequenz. Ein neuer Abschnitt beginnt bei Frequenz- oder Betriebsartwechsel und nach mehr als 4 Sekunden Sendepause. |
| **Ausweichempfänger** | Empfänger, auf den der Weltempfänger automatisch umschaltet, wenn der gewählte voll ist oder sein Tageslimit erreicht hat: der nächstgelegene freie, der die Frequenz abdeckt und Fremdprogramme zulässt. |
| **Auswertung (Bedienfeld)** | Auswahlliste oben in der Randleiste. Legt fest, welche Funkart automatisch gelesen wird: Morse mit Klartext oder eine der elf weiteren Funkarten. |
| **B26 (Sendesaison)** | Kurzwellensender ändern ihre Pläne zweimal im Jahr zur Zeitumstellung. A steht für Sommer, B für Winter, die Zahl für das Jahr. B26 gilt vom 25.10.2026 bis 27.03.2027. |
| **eingestellt** | Markiert Dienste, die nicht mehr senden. Das Datum steht in der Abschalttabelle. |
| **Hinweisleiste** | Leiste, die bei Bedarf oben in der Mitte erscheint: Warnung vor der Inaktivitätsgrenze, Neuverbinden, Ausweichen. Enthält passende Knöpfe wie „Ich höre noch zu“ oder „▶ Weiterhören“. |
| **Kurzname (Design)** | Kurze Kennung eines Designs, z. B. `rack` für Nr. 26. Mit `http://localhost:8080/?design=rack` öffnet man das Programm direkt in diesem Design. |
| **RW** | Referenzwert: in Fachquellen häufig genannter, aber in dieser Recherche nicht neu geprüfter Wert. Vor der Nutzung gegen eine aktuelle Liste prüfen. In den Senderlisten des Programms sind solche Einträge mit „(RW)“ gekennzeichnet. |
| **Sender wählen (Schnellwahl)** | Liste bekannter Sender einer Funkart unter „Auswertung“. Ein Klick stellt Frequenz, Betriebsart und Filter passend ein. |
| **Statusleuchte** | Farbiger Punkt neben dem Empfängernamen bzw. in der Randleiste: grau = aus, gelb = verbindet bzw. sucht, grün = verbunden bzw. erkannt, rot = Fehler. |
| **Statuszeile** | Unterste Zeile des Programms. Links die letzte Meldung (rot bei Fehlern), rechts die Warnung vor der Inaktivitätsgrenze. |
| **Tageslimit** | Höchste Hörzeit pro Tag und Internetadresse, die manche Empfängerbetreiber festlegen (z. B. 60 Minuten). Ist es erreicht, weicht der Weltempfänger auf einen anderen Empfänger aus. |
| **Tokens** | Maß für die Textmenge, die die KI (Claude) liest und schreibt. Steht im Arbeitsprotokoll als Maß für den Aufwand einer Aufgabe. |
| **UTC** | Koordinierte Weltzeit. Alle Sendezeiten werden international in UTC angegeben. Deutsche Winterzeit = UTC + 1 Stunde, Sommerzeit = UTC + 2 Stunden. |
| **Weiterhören** | Knopf in der Hinweisleiste nach einer Trennung wegen Inaktivität: verbindet mit einem Klick wieder, mit gleicher Frequenz, Betriebsart und Bandbreite. |
| **Weltempfänger** | Ursprünglich ein Radio, das neben UKW auch Lang-, Mittel- und Kurzwelle empfängt und damit Sender aus aller Welt. In diesem Projekt ein SDR-basiertes System, das möglichst viele Funkdienste hörbar oder sichtbar macht. |
| **Zeichensalat** | Umgangssprachlich für sinnlose Zeichenfolgen eines Dekoders, meist weil mehrere Signale gleichzeitig im Filter liegen oder das Signal zu schwach ist. |
