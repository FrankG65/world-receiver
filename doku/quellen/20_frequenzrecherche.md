# Recherche 1: Was der Weltempfänger 2026 noch hören kann

Ende 2026 lohnen sich für einen SDR-Weltempfänger in Deutschland vor allem **Kurzwelle, UKW/DAB+ und die offen dekodierbaren Datendienste** wie ADS-B, AIS, Meteor-LRPT, NAVTEX, DWD-Seewetter, Radiosonden, ISM-Sensoren und QO-100. Die klassischen Rundfunkbereiche darunter sind dagegen fast leer. Auf der Langwelle hat **BBC Radio 4 auf 198 kHz am 27. Juni 2026 abgeschaltet**, in Deutschland gibt es seit 2016 keinen regulären Mittelwellen-Rundfunk mehr, und die amerikanischen NOAA-Wettersatelliten sind seit Juni bzw. August 2025 stumm. Rechtlich zählt nicht die Frequenz, sondern die einzelne Nachricht: Nach **§ 5 TDDDG** darf man nur abhören, was für die Allgemeinheit, für einen unbestimmten Personenkreis oder für Funkamateure bestimmt ist. Verstöße sind nach § 27 TDDDG eine **Straftat (bis zu zwei Jahre Freiheitsstrafe)**. BOS-Funk, adressierter Flug- und Seesprechfunk, Pager, Mobilfunk und Satellitentelefonie scheiden deshalb aus, unabhängig davon, was die Hardware technisch kann. Hardwareseitig braucht der Empfänger **mindestens zwei Geräteklassen**: einen 14- bis 16-Bit-Empfänger mit Loop-Antenne für 0–30 MHz und mehrere günstige RTL-SDR-Sticks, jeweils fest einem Dienst zugeordnet. Für Bereiche über 1,7 GHz kommen optional ein HackRF und für 10 GHz ein Sat-LNB hinzu. Am Ende steht eine Auswahlliste mit Empfehlung pro Band.

## Lesehinweise zu Quellen und Kennzeichnungen

Fachbegriffe und Abkürzungen wie SDR, DX, ADS-B oder RW sind im Kapitel [Glossar: Fachbegriffe und Abkürzungen](#glossar) am Ende der Dokumentation erklärt. Der Bericht stützt sich auf Recherchenotizen vom 04.12.2026. Belegte Aussagen sind inline mit Quelle verlinkt. Viele stabile Werte wurden in dieser Recherche nicht neu gegen eine Primärquelle geprüft, etwa Bandgrenzen, Seefunkkanäle, Zeitzeichenfrequenzen, GNSS-Frequenzen und Gerätepreise. Sie sind mit **(RW)** markiert. RW steht für „Referenzwert, häufig genannt, nicht verifiziert“. Diese Werte sollte der Auftraggeber vor dem Eintragen in Profile kurz gegen EiBi, den DARC-Bandplan oder den BNetzA-Frequenzplan prüfen. Eingestellte Dienste stehen mit Datum in der Abschalttabelle und sind im Text mit **eingestellt** markiert. Alle Zeiten sind in UTC angegeben. Kurzwellenpläne gelten für die Saison **B26 (25.10.2026–27.03.2027)** ([DRM.org](https://www.drm.org/broadcast-schedule)).

## Die einzelne Nachricht entscheidet, nicht die Frequenz

Den Rahmen setzt **§ 5 Abs. 1 TDDDG** (früher TTDSG, davor § 89 TKG). Mit einer Funkanlage dürfen nur Nachrichten abgehört werden, die „für den Betreiber der Funkanlage, für Funkamateure …, für die Allgemeinheit oder für einen unbestimmten Personenkreis bestimmt sind“. **Absatz 2** verbietet es, Inhalt und schon die Tatsache des Empfangs anderer Nachrichten weiterzugeben, und zwar auch bei unbeabsichtigtem Empfang ([gesetze-im-internet.de § 5](https://www.gesetze-im-internet.de/ttdsg/__5.html)). Nach **§ 27 Abs. 1** ist beides mit **Freiheitsstrafe bis zu zwei Jahren oder Geldstrafe** bedroht ([§ 27 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__27.html)). Es handelt sich also nicht um eine Ordnungswidrigkeit, wie oft behauptet wird. Besitz und Kauf eines Breitbandempfängers sind dagegen zulässig, verboten ist die Handlung ([12db.de Flugfunk](https://www.12db.de/lexikon/flugfunk/)). Polizei-, Feuerwehr-, Rettungsdienst-, Bahn- und Firmenfunk sind tabu. Wer zufällig hineingerät und bewusst weiterhört, macht sich ebenfalls strafbar ([GIGA](https://www.giga.de/ratgeber/specials/polizeifunk-abhoeren-frequenzen-mit-app-radio-und-online-empfangen-darf-man-das/), Sekundärquelle).

Daraus lässt sich eine praktische Dreiteilung ableiten. Eine amtliche Positivliste der Bundesnetzagentur gibt es nicht. **Klar erlaubt** sind Rundfunk (AM, FM, DAB+, DRM samt RDS), Amateurfunk einschließlich FT8, WSPR und APRS, Zeitzeichen, Wetterdienste für die Allgemeinheit (DWD-RTTY und Wetterfax, NAVTEX, Wettersatelliten), Rundfunksatelliten sowie Baken. **Grauzone** sind ATIS und VOLMET: Ob diese Rundsendungen an einen unbestimmten Personenkreis gehen, ist laut 12db.de eine „Bewertungsfrage“ ([12db.de](https://www.12db.de/lexikon/flugfunk/)). Ebenfalls Grauzone sind Datenfunk wie ACARS, VDL2 und HFDL (tendenziell verboten), Mode-S und MLAT, Seefunk-Rundrufe sowie fremde ISM-Sensoren auf 433/868 MHz. **Klar verboten** sind BOS-Funk, Sprechfunk zwischen Lotse und Pilot, adressierter Seefunk, Betriebs-, Taxi- und Bahnfunk, Mobilfunk, DECT, Pager-Nachrichten und Satellitentelefonie.

Für **ADS-B** spricht, dass es unverschlüsselt und ohne bestimmten Empfänger ausgestrahlt wird. Bei Mode-S-Antworten auf Radarabfragen ist die Lage unklarer. Eine Entscheidung der BNetzA oder eines Gerichts zum privaten Empfang oder zum Einspeisen in Netze wie Flightradar24 wurde nicht gefunden ([12db.de ADS-B](https://www.12db.de/lexikon/ads-b/)). Für AIS und Radiosonden gilt dieselbe Logik, allerdings nur als Analogieschluss. Fällt eine Nachricht unter Absatz 1, greift auch das Weitergabeverbot nicht. Das Einspeisen ist deshalb vertretbar, aber nicht rechtssicher.

Für die Architektur hat das eine konkrete Folge: OpenWebRX+ bringt Dekoder für POCSAG, FLEX, ACARS, VDL2, HFDL und BOS-Selektivruf (ZVEI, EEA) mit, DMR und NXDN lassen sich nachrüsten ([luarvique PPA](https://luarvique.github.io/ppa)). Diese Dekoder sollten deaktiviert bleiben. Ein **öffentlich erreichbarer Web-SDR** macht den Betreiber im Zweifel selbst zum „Mitteilenden“ im Sinne von § 5 Abs. 2. Der Weltempfänger gehört deshalb ins LAN oder hinter ein VPN. Wer ihn doch öffnet, sollte nur die erlaubten Profile freigeben. Aufnahmen von Rundfunksendungen unterliegen zusätzlich dem Urheberrecht. Senden ist ohne Zuteilung oder Amateurfunkzulassung unzulässig. HackRF, Pluto und LimeSDR können senden, ihr TX-Zweig bleibt daher ungenutzt ([sdrstore.eu](https://www.sdrstore.eu/best-sdr-receivers-2026-rtl-sdr-sdrplay-airspy-hackrf-plutosdr/)).

## Unter 1,6 MHz bleiben Zeitzeichen, Daten und Fernempfang

### VLF 3–30 kHz: Militärbaken und natürliche Signale

Den VLF-Bereich beherrschen Marinesender für die U-Boot-Kommunikation mit 100–1000 kW. Sie senden MSK oder FSK, fast immer verschlüsselt. Für den Weltempfänger dienen sie deshalb als **Ausbreitungsbake**, nicht als Informationsquelle, etwa zum Nachweis von Sonneneruptionen über plötzliche ionosphärische Störungen (SID). Die gängigen Stationslisten sind alt. Die Stanford-SOLAR-Liste hat den Stand Februar 2005 und nennt unter anderem NAA Cutler 24,0 kHz (1000 kW), GQD Anthorn 19,6 kHz, HWU Rosnay 15,1/18,3 kHz, ICV Tavolara 20,27 kHz, JXN Noviken 16,4 kHz und NRK Keflavík 37,5 kHz ([Stanford SOLAR](https://solar-center.stanford.edu/SID/vlf-list.html)). Der deutsche Marinesender **DHO38** (Rhauderfehn/Burlage) wird üblicherweise auf **23,4 kHz** geführt (RW). Die Stanford-Liste nennt widersprüchlich zusätzlich 18,5 kHz. **SAQ Grimeton** (17,2 kHz, CW) sendet nur zu besonderen Anlässen wie dem Alexanderson Day. Die russischen Alpha-Navigationssender liegen auf 11,905/12,649/14,881 kHz ([HFUnderground Wiki, Stand 2020](https://wiki.hfunderground.com/index.php?title=Longwave_Utility_Stations)). Ob Alpha 2026 noch sendet, ist nicht verifiziert. Natürliche Signale wie Sferics, Tweeks, Whistler und Dawn Chorus (RW) sind nur fern vom 50-Hz-Netzbrumm zu hören, praktisch also nur mit Batteriebetrieb im Freien. Für einen stationären Empfänger in der Wohnung ist das unrealistisch.

### LF 30–300 kHz: Zeitzeichen und Rundsteuerung statt Rundfunk

Das Referenzsignal ist **DCF77 auf 77,5 kHz** aus Mainflingen bei Frankfurt. Der Sender hat nominal 50 kW Leistung (abgestrahlt ca. 30–35 kW) und wird von Media Broadcast im Auftrag der PTB betrieben, mit mindestens 99,7 % Verfügbarkeit. Jede Sekunde wird der Träger auf 15 % abgesenkt: 0,1 s Absenkung bedeutet Bit 0, 0,2 s bedeutet Bit 1. Übertragen werden BCD-codierte Zeit und Datum. Die Bits 1–14 tragen seit 2006 Wetter- und Katastrophenschutzdaten, die verschlüsselt sind (RW) ([Wikipedia DCF77](https://en.wikipedia.org/wiki/DCF77)). **ALS162** (TDF, Allouis, 162 kHz, 675 kW) sendet nur noch ein phasenmoduliertes Zeitsignal. France Inter endete hier am 1. Januar 2017 ([BDXC Longwave Guide 08/2026](https://www.bdxc.org.uk/longwave.pdf)). Weitere Zeitsender sind MSF 60 kHz (Anthorn), RBU 66,666 kHz, BPC 68,5 kHz und WWVB/JJY 60 kHz. Die beiden letzten sind in Deutschland praktisch nicht dekodierbar ([HFUnderground](https://wiki.hfunderground.com/index.php?title=Longwave_Utility_Stations); Empfangbarkeit RW). Die **Europäische Funk-Rundsteuerung (EFR)** schaltet Tarife und Lasten über DCF49 (129,1 kHz, Mainflingen), DCF39 (139,0 kHz, Burg) und HGA22 (135,6 kHz, Ungarn). Sie arbeitet mit FSK, 200 Bd und 340 Hz Shift ([sigidwiki](https://www.sigidwiki.com/wiki/EFR_Teleswitch)) und ist 2026 aktiv ([efr.de](https://www.efr.de/wp-content/uploads/2026/07/Bedienungsanleitung_2026_EFR_Einstellhilfe-Aktivantennen_DE_260701_WEB.pdf)). Weil diese Telegramme an bestimmte Empfänger adressiert sind, ist der Mitschnitt eine Grauzone.

Der **Langwellenrundfunk ist in Westeuropa praktisch tot**. Ende 2026 sind von Deutschland aus noch diese Sender hörbar:

| Frequenz | Sender | Standort / Leistung | Empfang in DE |
|---|---|---|---|
| 153 kHz | Radio România Antena Satelor | Brașov, 200 kW nominal, seit 08/2025 halbe Leistung, 04–20 UTC | tagsüber schwach |
| 153 kHz | Radio Algérienne Chaîne 1 | Béchar, 2000 kW, seit 09/2025 wieder aktiv | abends/nachts |
| 171 kHz | Médi 1 | Nador (Marokko), 1600 kW | abends/nachts |
| 225 kHz | Polskie Radio Jedynka | Solec Kujawski, 1200 kW (nachts 700 kW) | ganztägig, bester LW-Sender |
| 252 kHz | Radio Algérienne Chaîne 3 | Tipaza, 750 kW, Französisch | abends/nachts |

Quellen: [BDXC Longwave Guide Summer 2026](https://www.bdxc.org.uk/longwave.pdf); [BDXC Europe on MW 2026/27](https://bdxc.org.uk/europeMW.pdf).

Zwischen 255 und 526 kHz senden **NDB-Luftfahrtfunkfeuer** ihre Morsekennung (RW). Die DFS baut sie zugunsten von GNSS-Anflügen zunehmend ab. **NAVTEX** sendet auf 518 kHz international und auf 490 kHz national, in Deutschland über Pinneberg. Die Modulation ist SITOR-B (RW), Nachrichten lassen sich mit fldigi oder OpenWebRX+ (SITOR-B) dekodieren. Die Amateurbänder 2200 m (135,7–137,8 kHz) und 630 m (472–479 kHz) sind WSPR- und QRSS-Spielwiesen (RW). Die **DGPS-Seefunkfeuer** (283,5–325 kHz) werden europaweit abgeschaltet, Norwegen etwa am **27.01.2026** ([Kystverket](https://www.kystverket.no/en/news/2024/dgps-service-discontiuned/)). Den Status der deutschen DGPS-Stationen 2026 konnte die Recherche nicht klären. Loran-C endete in Deutschland vor rund zehn Jahren. 2025 testeten IABG und Bundeswehr einen mobilen eLoran-Sender ([IABG](https://www.iabg.de/en/news/news/detail/deutschland-testet-eloran-als-backup-fuer-pnt-resilienz)), üblicherweise auf 100 kHz (RW).

### MW 526,5–1606,5 kHz: Deutschland stumm, Europa ausgedünnt, nachts DX

Deutschlandradio hat am **31.12.2015** abgeschaltet, **AFN Vilseck 1107 kHz** als letzter regulärer deutscher MW-Sender am **31.10.2016** ([de.wikipedia](https://de.wikipedia.org/wiki/Mittelwellenrundfunk)). Geblieben sind Klein- und Museumssender: welle370 auf 810 kHz (Funkerberg Königs Wusterhausen, 9 W, am dritten Sonntag im Monat), Funklust auf 1485 kHz (Erlangen, nachts 100 W, 00–05 UTC mit Testtönen für DXer), die Museumssender Cham und Wertingen auf 801 kHz sowie Radio Eule auf 1494 kHz ([BDXC Europe on MW](https://bdxc.org.uk/europeMW.pdf); [fading.de](https://www.fading.de/sendeplaene/deutsch)). Tagsüber hört man per Bodenwelle praktisch nur **Kossuth Rádió 540 kHz** (Solt, 2000 kW) und niederländische LPAM-Kleinsender. Nachts füllt sich das Band per Raumwelle:

| Frequenz | Sender | Hinweis |
|---|---|---|
| 540 kHz | Kossuth Rádió (HU), 2000 kW | seit 15.07.2026 Übergangsprogramm |
| 603/909/1197/1314/1593 kHz | Radio Rumänien inkl. Radio Bukarest (auch Deutsch) | seit 01.08.2025 nur 04–20 UTC, halbe Leistung |
| 648 kHz | Radio Caroline (Orfordness, UK), 4 kW | im Westen nachts schwach ([radiocaroline.co.uk](https://radiocaroline.co.uk/648_am.html)) |
| 666, 783, 792, 954, 999 kHz | SER, COPE, Onda Cero (Spanien) | private Netze. RNE-MW Ende 2025 **eingestellt** |
| 873 kHz | Radio Moldova, 50 kW | |
| 999 / 1413 kHz | Radio Rossii / Vesti FM, Grigoriopol (Transnistrien) | 1000 bzw. 500 kW |
| 1035 kHz | TWR / Radio Eli (Estland) | |
| 1386 kHz | Radio Baltic Waves (LT), Relais u. a. Polskie Radio Deutsch 16:30–17:00 | |
| 1467 kHz | TWR Roumoules (F), 1000 kW | 21:15–23:00 |
| 1557 kHz | Radio Lenta / Radio Pravda (LT), 50 kW | |

Quelle, soweit nicht anders angegeben: [BDXC Europe on MW Winter 2026/27, Stand 18.11.2026](https://bdxc.org.uk/europeMW.pdf).

Die Abschaltwelle hat die Mittelwelle zugleich „freier“ gemacht. Transatlantischer und nordafrikanischer Empfang ist nachts aus Deutschland leichter als früher (RW). Die MW eignet sich deshalb eher als DX-Band als zur Programmversorgung. DRM auf MW ist laut deutscher Wikipedia über Feldversuche nicht hinausgekommen ([de.wikipedia](https://de.wikipedia.org/wiki/Mittelwellenrundfunk)).

Technisch ist der Bereich unter 1,6 MHz der anspruchsvollste. Dafür eignet sich ein Direktabtaster (SDRplay RSPdx-R2, Airspy HF+ Discovery, KiwiSDR) mit **magnetischer Loop** oder **Mini-Whip** im Freien, fern von Schaltnetzteilen, LED-Treibern, PLC und Solarwechselrichtern. In Städten liegt der Störpegel auf LW/MW häufig 20–30 dB über dem ländlichen Wert (RW). Ein RTL-SDR erreicht diesen Bereich nur über Direct Sampling (V3/V4) und dann mit schlechter Dynamik.

## Kurzwelle bleibt der lebendigste Rundfunkbereich, aber mit anderen Absendern

Die Kurzwelle hat sich verändert, ist aber nicht tot. Die großen westlichen Staatssender sind weitgehend verschwunden. Die Deutsche Welle hat ihren deutschsprachigen KW-Dienst schon 2011 eingestellt (RW). Den BBC-DRM-Dienst für Europa gibt es seit B26 nicht mehr ([DRM.org](https://www.drm.org/broadcast-schedule)). An ihre Stelle sind rumänische, taiwanische und religiöse Sender, Relais-Dienstleister und eine lebhafte deutsch-niederländische Kleinsenderszene getreten ([BDXC europeSW B26, Stand 30.11.2026](https://mail.bdxc.org.uk/europeSW.pdf)).

### Deutschsprachige und für Deutschland verlässliche Sendungen (B26)

| Sender | Frequenz(en) | Zeit (UTC) | Standort |
|---|---|---|---|
| Radio Romania International, Deutsch | 11.620 (9440) / 7320 (9460) / 6110 (6180) kHz | 0700–0730 / 1500–1600 / 1900–2000 | Ţigăneşti |
| Radio Taiwan International, Deutsch | 5900 kHz | 1900–1930 | Kostinbrod (BG), 100 kW |
| Channel 292 | 3955 / 6070 / 9670 kHz | nahezu 24 h | Rohrbach, 10 kW |
| Radio DARC (Magazin des DARC) | 3955 + 6070 kHz / 6070 kHz / 9670 kHz | tägl. 1900–2000 / So 1000–1100 / Mo 1600–1700 | Rohrbach bzw. Woofferton |
| HCJB Deutschland | 3995 / 5920 kHz | 0500–0000 / 0700–2200 | Weenermoor, 1 kW |
| Shortwave Radio | 3975 (abends) / 6160 kHz | 0800–1600 auf 6160 | Winsen, 1 kW |
| Radio Mi Amigo | 6085 kHz | 0800–1800 | Kall |
| Europa 24 | 6150 kHz | 0800–1600 | Datteln |
| Missionsbote | 6055 kHz | Sa/So 1130–1200 | Nauen, 125 kW |
| DWD-Seewetter (Sprache) | 6180 kHz | 0600, 1200, 1600, 2000 (Winter; Sommer 1 h früher) – deutsche Zeit 7, 13, 17, 21 Uhr | Pinneberg, 10 kW |

Quelle: [BDXC europeSW B26](https://mail.bdxc.org.uk/europeSW.pdf). Kostinbrod- und Issoudun-Pläne beruhen laut Guide auf HFCC-Daten und sind „subject to confirmation“.

Hinzu kommen WRMI-Relais aus Florida, vor allem auf **15.770 kHz**: Radio Prague, Radio Poland, RTÉ „Good Morning Ireland“, DW-Englisch (Mo/Mi 1100–1130) und Radio Svoboda. Englisch- und Französischprogramme von RRI und RTI ergänzen das Angebot. Mehrere Sender mit Ziel Iran laufen über Nauen, Issoudun und Kostinbrod, etwa Iran International auf 5890/9525/15.730/17.900 kHz und Radio Zamaneh auf 6010 kHz. Adventist World Radio sendet aus Nauen nach Nigeria (11.790 kHz, 1900–2100). Niederländische Privatsender wie Radio Delta, Radio Piepzender und SunDance Radio belegen 3,2–7,4 MHz ([BDXC](https://mail.bdxc.org.uk/europeSW.pdf)). Die USA sind nach den Kürzungen 2025 nur noch eingeschränkt präsent: **VOA ist seit März 2026 zurück**, sendet aber vor allem Mandarin und Koreanisch nach Asien ([SWLing Post](https://swling.com/blog/2026/03/dan-notes-voice-of-americas-return-to-shortwave)). Seit Juni 2026 laufen USAGM-Tests in **Lampertheim (Hessen)** ([AmateurRadio.com](https://www.amateurradio.com/germany-usagm-shortwave-operations-return-to-lampertheim/)). RFA stellte die KW-Sendungen nach China und Tibet am 04.04.2025 ein ([RFA](https://rfa.org/english/asia/2025/04/04/china-tibet-shortwave-radio-free-asia/)) und sendet seit Februar 2026 wieder ([AsiaNews](https://www.asianews.it/news-en/Radio-Free-Asia-broadcasts-again-in-Mandarin,-Tibetan,-and-Uyghur-64888.html)). Große Staatssender wie CRI/CNR, Voice of Korea, REE, Radio Habana Cuba, KBS, NHK und Voice of Turkey senden nach allgemeinem Kenntnisstand weiter (RW). Ihre aktuellen Frequenzen liefern EiBi (Datei sked-b26.csv) oder short-wave.info. Diese Liste sollte der Auftraggeber direkt als Lesezeichenquelle für OpenWebRX+ nutzen.

**DRM-Kurzwelle** gibt es mit Ziel Europa noch vereinzelt: RFI auf 9565 kHz (2200–2300, Issoudun), TDF-Tests auf wechselnden Frequenzen, Music 4 Joy aus Nauen (Di/Do, u. a. 13.650 und 7225 kHz) und Sender Waldheim auf 6195 kHz an ausgewählten Terminen ([BDXC](https://mail.bdxc.org.uk/europeSW.pdf); [DRM.org](https://www.drm.org/sender-waldheim-returns-on-drm-shortwave/)). Dekodiert wird mit Dream oder SDRangel. Für den Aufwand ist die Ausbeute gering.

### Nicht-Rundfunk auf Kurzwelle

| Dienst | Frequenzen | Inhalt / Betreiber | Rechtlich |
|---|---|---|---|
| DWD RTTY (DDH/DDK) | 147,3 / 4583 / 7646 / 10.100,8 / 11.039 / 14.467,3 kHz, 50 Bd | Sturmwarnungen, Seewetter Nord-/Ostsee, Mittelmeer, Atlantik ([DWD-Sendeplan 2023](https://www.mikrocontroller.net/attachment/678380/DDH_sendeplan_rtty_02_092023.pdf)) | ja |
| DWD Wetterfax | 7880 kHz (DDK3) belegt ([OARC](https://wiki.oarc.uk/dwd-wefax)); 3855 und 13.882,5 kHz (RW, Betrieb unbestätigt) | Wetterkarten | ja |
| Shanwick Radio (NAT-HF) | u. a. 2872, 2899, 3016 kHz nachts; 5598, 5616, 5649 kHz H24; 8864, 8879, 8906 kHz tags | Nordatlantik-Flugverkehr, Irland (AirNav Ireland, eAIP GEN 3.4, Ausgabe 05/2026 – die damalige Online-Seite ist inzwischen durch neuere AIRAC-Ausgaben ersetzt) | nein (adressiert) |
| Shannon VOLMET | 3413, 5505, 8957, 13.264 kHz (RW) | Flugwetter | Grauzone |
| HFDL | z. B. 2998–17.985 kHz (RW) | ACARS über Kurzwelle | Grauzone, eher nein |
| Zeitzeichen | WWV 2,5–20 MHz, CHU 3330/7850/14.670 kHz, RWM 4996/9996/14.996 kHz (RW) | Zeit- und Frequenznormal | ja |
| Amateurfunk 160–10 m | z. B. 3500–3800, 7000–7200, 14.000–14.350 kHz; FT8 auf 3573/7074/14.074 kHz (RW) | SSB, CW, Digimodes; NCDXF-Baken 14.100–28.200 kHz | ja |
| CB-Funk | 26,965–27,405 MHz (K1–40), in DE zusätzlich 26,565–26,955 MHz (FM) (RW) | Jedermannfunk, bei Überreichweiten DX | ja (mit Vorbehalt) |
| Militär / Numbers / OTH | z. B. UVB-76 auf 4625 kHz, HFGCS 8992/11.175 kHz (RW) | verschlüsselt bzw. unklar adressiert | Grauzone |

Für den Winter 2026/27 gilt als Faustregel: Der Sonnenzyklus 25 ist nach dem Maximum um 2024/25 im Abstieg, aber noch aktiv (RW). Tagsüber tragen 15–21 MHz, abends und nachts 5,9–10 MHz. Die deutsch-niederländischen Kleinsender liegen auf 75 m und 49 m. Sinnvolle feste Profile sind 3,9–4,0 MHz, 5,8–6,3 MHz, 7,2–7,6 MHz, 9,4–9,9 MHz, 11,6–12,1 MHz und 15,1–15,8 MHz. Ein RSPdx-R2 oder RSPduo (10 MHz Bandbreite) deckt jeweils ein solches Fenster samt Nachbarband ab. Ein KiwiSDR sieht die gesamten 0–30 MHz auf einmal ([rtl-sdr.com Roundup](https://www.rtl-sdr.com/roundup-software-defined-radios/)).

## Zwischen 30 MHz und 1 GHz liegt die größte Ausbeute an Datendiensten

### Rundfunk: UKW bleibt, DAB+ wächst, DVB-T2 ist für SDR kaum dekodierbar

**UKW (87,5–108 MHz)** bleibt Ende 2026 der flächendeckende Hörfunkweg. Einen bundesweiten Abschalttermin gibt es nicht. Schleswig-Holstein peilt 2031 an, Rheinland-Pfalz vergibt keine neuen Lizenzen mehr, Sachsen-Anhalt lehnt einen gesetzlichen Termin ab ([teltarif 02/2026](https://www.teltarif.de/arch/2026/kw08/s102106.html)). Der Rückzug läuft schleichend: Deutschlandradio baut schrittweise ab, sieben nichtkommerzielle hessische Sender verloren UKW im Sommer 2026, 80s80s ging in Mecklenburg-Vorpommern zum 01.04.2026 auf digital-only ([teltarif Ausblick 2026](https://www.teltarif.de/dab-ukw-ausblick-2026)). RDS (Sendername, Radiotext, AF, TA) dekodieren SDR++, SDRangel, redsea und OpenWebRX+ (RW).

**DAB+ in Band III (174–230 MHz)** ist der wachsende Gegenpol. Der **1. Bundesmux auf Kanal 5C (178,352 MHz)** wird von Media Broadcast betrieben und trägt Deutschlandradio und neun Privatsender ([teltarif](https://www.teltarif.de/dab-ukw-ausblick-2026)). Der **2. Bundesmux** (Antenne Deutschland) mit 16 Privatprogrammen, darunter ROCK ANTENNE, RTL RADIO, NOSTALGIE und TOGGO Radio, sendet überwiegend auf 5D, regional auf 9B und 12D ([areaDVD](https://www.areadvd.de/news/dab-2-bundesweites-digitalradio-netz-bekommt-neue-sender/)). Dazu kommen ARD-Landesmuxe und regionale Privatmuxe. Ein RTL-SDR mit welle.io dekodiert DAB+ problemlos, inklusive Slideshow und DLS-Text (RW).

**DVB-T2 HD (470–694 MHz)** strahlt ARD, ZDF und die Dritten unverschlüsselt aus, die Privatsender verschlüsselt über freenet TV. freenet TV hatte Ende 2025 416.000 Kunden. Die Mobilfunker drängen auf das UHF-Band, die Entscheidung fällt auf der WRC-31 ([teltarif 07/2026](https://www.teltarif.de/arch/2026/kw28/s104572.html)). Mit SDR lässt sich DVB-T2 praktisch nicht dekodieren. Für den Weltempfänger ist es ein Spektrumbild, für Fernsehbild genügt ein DVB-T2-Stick. 5G Broadcast ist nur Versuchsbetrieb, Marktreife wird ab Q2 2027 angepeilt ([Rohde & Schwarz](https://www.rohde-schwarz.com/nl/about/news-press/all-news/major-european-broadcast-operators-signal-to-mobile-oems-5g-broadcast-commercial-services-readiness-set-to-begin-in-2027-press-release-detailpage_229356-1549408.html)).

### Luftfahrt, Seefahrt und Satelliten unter 1 GHz

Im **Flugfunkband 108–137 MHz** liegen Navigation (VOR, ILS-Localizer, 108–117,95 MHz) und AM-Sprechfunk (118–136,975 MHz, zunehmend 8,33-kHz-Raster) (RW). Die VOR-Morsekennung ist als Bake unkritisch. Sprechfunk zwischen Lotse und Pilot ist dagegen verboten, ATIS und VOLMET bleiben Grauzone. **ACARS** (131,525/131,725/131,825 MHz, RW) und **VDL Mode 2** (136,975 MHz plus regionale Kanäle, dekodierbar mit dumpvdl2) sind technisch einfach zu empfangen ([sigidwiki VDL2](https://sigidwiki.com/wiki/VHF_Data_Link_-_Mode_2_(VDL-M2)); [dumpvdl2](https://github.com/szpajder/dumpvdl2)). Rechtlich sind sie Grauzone mit Tendenz zu „nein“.

Bei **137 MHz** ist eine Ära vorbei. **NOAA-18** wurde am **06.06.2025** passiviert, **NOAA-19** am **13.08.2025** und **NOAA-15** am **19.08.2025**, die Sender sind aus ([NOAA NESDIS](https://www.nesdis.noaa.gov/news/legacy-orbit-noaa-decommissions-the-poes-satellite-constellation)). Den APT-Bildempfang ersetzen die russischen **Meteor-M N2-3 und N2-4** mit **LRPT auf 137,9 MHz** (gelegentlich 137,1 MHz). Sie senden QPSK mit 72 ksym/s, dekodierbar mit SatDump ([usradioguy, Stand 09/2025](https://usradioguy.com/?p=5849); [rtl-sdr.com](https://www.rtl-sdr.com/tag/meteor-m2-4/)). Ein V-Dipol oder eine QFH-Antenne mit RTL-SDR genügt. Den aktuellen Status Ende 2026 konnte die Recherche nicht prüfen, er steht vor jedem Überflug auf SatNOGS. Die **ISS** sendet auf 145,800 MHz FM (SSTV-Events) und betreibt APRS auf 145,825 MHz. Amateur-Cubesats senden bei 435–438 MHz (RW).

Im **Seefunk (156–162 MHz)** ist Kanal 16 (156,800 MHz) Not- und Anruffrequenz (RW). Sprechfunk zwischen Stationen ist adressiert und damit tabu. Die beiden **AIS-Kanäle 161,975 und 162,025 MHz** (GMSK, 9600 Bd, RW) gehen dagegen an alle Stationen. Mit AIS-catcher gehören sie zu den lohnendsten Diensten, an der Küste ebenso wie an Rhein, Elbe oder Main (Inland-AIS).

**Radiosonden (400–406 MHz)**: Der DWD und die Bundeswehr lassen an rund zwei Dutzend Standorten mindestens um 0 und 12 UTC Sonden aufsteigen. Ozonsonden starten in Lindenberg und Hohenpeißenberg ([wetterdienst.de](https://www.wetterdienst.de/Deutschlandwetter/Thema_des_Tages/5605/radiosonden-ein-wilder-ritt-durch-die-atmosphaere)). Üblich sind Vaisala RS41 (RW). Dekodiert wird mit radiosonde_auto_rx, die Daten lassen sich an sondehub.org melden.

### Amateurfunk, Jedermannfunk und ISM

Die Amateurbänder 2 m (144–146 MHz) und 70 cm (430–440 MHz) bieten FM-Relais, SSB, FT8, **APRS auf 144,800 MHz** (Direwolf) und unverschlüsselte digitale Sprache wie DMR, D-STAR, YSF und M17 (dsd-fme). Dazu kommen 6 m (50–52 MHz) und 4 m (RW, Bandgrenzen nach AFuV-Novelle 2024 prüfen). **PMR446** (446,0–446,2 MHz, 16 FM-Kanäle) und **Freenet** (149,025–149,1125 MHz) sind Jedermannfunk (RW). Ob die Freenet-Allgemeinzuteilung über 2025 hinaus verlängert wurde, ist ungeprüft.

Die **ISM/SRD-Bänder** sind das ergiebigste Spielfeld. Auf **433,05–434,79 MHz** senden Funkthermometer, Wetterstationen, Reifendrucksensoren und Funkschalter, rtl_433 kennt über 200 Protokolle (RW). Auf **863–870 MHz** liegen LoRaWAN mit den Pflichtkanälen 868,1/868,3/868,5 MHz ([TTN](https://thethingsnetwork.org/docs/lorawan/regional-parameters/eu868)) und Meshtastic auf 869,525 MHz ([Meshtastic](https://meshtastic.org/docs/overview/radio-settings)). Dazu kommen wM-Bus-Zähler (868,95 MHz) und Homematic (868,3 MHz) (RW). Die Payloads von LoRaWAN und wM-Bus sind meist AES-verschlüsselt. Fremde Sensoren mitzulesen ist rechtlich Grauzone. Unkritisch ist es bei eigenen Geräten und bei Diensten wie Meshtastic, deren Standardkanal öffentlich bekannt ist.

### Klar tabu: BOS, Pager, Bahn, Mobilfunk, Militärflugfunk

Der BOS-Sprechfunk ist auf **TETRA BOS (380–395 MHz)** migriert und Ende-zu-Ende-verschlüsselt (RW). Die Alarmierung läuft weiter über Pager: BOS-Pager z. B. auf 448,425 MHz, **e*Message/e*Cityruf auf 466,075 MHz** (POCSAG). e*Message ist der letzte verbliebene kommerzielle Pagerdienst, die Lizenz wurde bis 2032 verlängert. Sein **Wetterdienst über das Pagernetz endet am 31.12.2026** ([teltarif Paging](https://www.teltarif.de/mobilfunk/paging.html)). Dazu kommen GSM-R der Bahn (876–880/921–925 MHz), Mobilfunk (700/800/900 MHz) und das NATO-Flugfunkband 225–400 MHz (RW). Hier gilt das Abhörverbot. Im Weltempfänger erscheinen diese Bereiche höchstens als Spektrumbild mit dem Vermerk „nicht demodulieren“.

## Über 1 GHz zählen Satelliten, Flugzeuge und eine Schüssel auf 25,9° Ost

### ADS-B 1090 MHz: der Einstiegsdienst

**ADS-B/Mode S auf 1090 MHz** überträgt Kennung, Rufzeichen, Position, Höhe und Geschwindigkeit von Flugzeugen. Mit einem RTL-SDR, einem 1090-MHz-Filter mit LNA (z. B. FlightAware Pro Stick Plus) und einer hoch montierten Kollinearantenne sind 250–400 km Reichweite üblich (RW). Als Software dienen readsb und tar1090, optional mit Feeder für adsb.lol, airplanes.live, ADS-B Exchange oder Flightradar24. Militärflugzeuge senden in Deutschland oft nur Mode S ohne Position und erscheinen nur über MLAT. UAT 978 MHz wird nur in den USA genutzt. **FLARM** (868 MHz) lässt sich über das Open Glider Network dekodieren (RW). Rechtlich gilt ADS-B als vertretbar, siehe oben.

### GNSS, L-Band-Satcom und Wettersatelliten

**GNSS** liegt zwischen 1,16 und 1,61 GHz: GPS L1 und Galileo E1 auf 1575,42 MHz, L5/E5a auf 1176,45 MHz, GLONASS L1 um 1602 MHz (RW). GPS L1 und Galileo E1 lassen sich mit RTL-SDR, aktiver Patchantenne und GNSS-SDR bis zum Fix verarbeiten. Für L5/E5 sind 20 MS/s nötig (HackRF, USRP). Reizvoll ist die Beobachtung von GNSS-Störungen. Senden mit gps-sdr-sim ist verboten.

Im **L-Band-Satcom** ist Inmarsat (heute Viasat) der ergiebigste Dienst. **STD-C EGC/SafetyNET** (ca. 1537–1541 MHz, RW) verbreitet NAVAREA- und METAREA-Warnungen an alle Schiffe und ist rechtlich unkritisch. **Classic Aero** (ACARS über Satellit, JAERO, InmarScope) ist dagegen Grauzone mit Tendenz zu nein ([rtl-sdr.com JAERO](https://www.rtl-sdr.com/jaero-a-new-rtl-sdr-compatible-decoder-for-inmarsat-aero-signals/); [InmarScope](https://www.rtl-sdr.com/inmarscope-an-inmarsat-aero-and-std-c-decoder-with-multichannel-decoding-and-automatic-call-following)). Den Downlink von **Iridium** (1618–1626,5 MHz) dekodiert gr-iridium samt Pager- und Sprachbursts ([muccc/gr-iridium](https://github.com/muccc/gr-iridium)). Iridium ist Satellitentelefonie und damit tabu. Für Inmarsat genügen eine L-Band-Patch- oder Helixantenne, ein LNA und ein RTL-SDR, ausgerichtet auf Alphasat bei 25° Ost (RW).

Bei den **Wettersatelliten im L-Band** gibt es nach dem Ende der NOAA-POES-Satelliten (und damit von NOAA-HRPT) vor allem Metop-B/C (AHRPT 1701,3 MHz), Meteor-M N2-3/N2-4 (HRPT ca. 1700 MHz) und FengYun-3 (RW, Status Ende 2026 unverifiziert). Nötig sind eine 60–100-cm-Schüssel mit Helix-Feed, LNA, ein SDR mit mindestens 3 MS/s und Nachführung. **Meteosat (MSG und MTG) sendet keine Bilder direkt aus.** WMO OSCAR vermerkt für MTG-I1 ausdrücklich „No direct broadcast of data“, die Verteilung läuft über **EUMETCast** (WMO OSCAR/Space, Eintrag MTG-I1 ([space.oscar.wmo.int](https://space.oscar.wmo.int/))). EUMETCast nutzt DVB-S2 im Ku-Band von Hotbird 13° Ost und braucht eine Schüssel von 1,2–1,8 m (HVS), einen USB-Schlüssel (EKU) und eine Datenlizenz ([EUMETCast-Flyer 2025](https://www-cdn.eumetsat.int/files/2025-09/EUMETCast%20Flyer%202025.pdf)). **GOES HRIT (1694,1 MHz)** ist aus Mitteleuropa praktisch nicht empfangbar, weil GOES-East knapp über oder unter dem Horizont steht (RW). MTSAT HRIT/LRIT wurde 2016 **eingestellt** ([emitters.space](https://www.emitters.space/Metsats.html)). Metop-SG-A1 strahlt nur noch im X-Band aus (RW).

### Radioastronomie, QO-100, Satelliten-TV

Die **Wasserstofflinie bei 1420,405 MHz** im geschützten Band 1400–1427 MHz lässt sich mit RTL-SDR oder Airspy, H1-LNA mit Filter und einer Hornantenne bzw. einer 1–3-m-Schüssel nachweisen. Damit kann man die Rotationskurve der Milchstraße messen. Pulsare brauchen Schüsseln von mindestens 3–5 m (RW).

**QO-100 (Es'hail-2, 25,9° Ost)** ist der erste geostationäre Amateurfunk-Transponder und von Deutschland aus das Highlight über 1 GHz. Der Schmalband-Downlink liegt auf **10.489,5–10.490,0 MHz**, die Bake auf 10.489,5 MHz (CW), 10.489,75 MHz (BPSK) und 10.490,0 MHz. Der Bandplan reicht von CW über Digimodes bis SSB, mit eigener Notfunkfrequenz ([AMSAT-DL](https://amsat-dl.org/en/p4-a-nb-transponder-bandplan-and-operating-guidelines); [IARU R1](https://www.iaru-r1.org/2020/qo-100-international-emergency-frequency/)). Der Breitband-Transponder überträgt DATV ([BATC](https://wiki.batc.org.uk/QO-100_WB_Bandplan)). Für den Empfang reichen eine 60–90-cm-Schüssel, ein PLL-LNB oder ein LNB mit externer Referenz, ein Bias-Tee und ein beliebiger SDR an der Zwischenfrequenz um 739 MHz (RW). Hören ist erlaubt, Senden auf 2,4 GHz erfordert eine Amateurfunklizenz.

**Satelliten-TV im Ku-Band** (Astra 19,2° Ost, Hotbird 13° Ost) läuft über Universal-LNB mit einer Zwischenfrequenz von 950–2150 MHz (RW). Eine DVB-S2-Karte ist dafür effizienter als jeder SDR. Für den Weltempfänger reicht das Spektrumbild. Contribution-Feeds sind Grauzone, Starlink ist nur als Signal beobachtbar.

### Terrestrisch über 1 GHz: fast nur Spektrum

DECT (1880–1900 MHz), Mobilfunk (1800/2100/2600/3500 MHz), WLAN und Bluetooth (2,4/5/6 GHz) sind verschlüsselt und rechtlich tabu (RW). Zu sehen sind nur Struktur und Belegung. Offen ausgestrahlt wird **EU Direct Remote ID** von Drohnen: Registriernummer, Seriennummer, Position von Drohne und Pilot. Das Signal ist ein Einweg-Broadcast über WLAN bzw. Bluetooth ([DJI Enterprise](https://enterprise-insights.dji.com/blog/navigating-remote-id-compliance-for-drone-operations-in-the-eu)), wird aber besser mit WLAN- oder BLE-Hardware empfangen als mit SDR. DJI DroneID wurde von RUB und CISPA reverse-engineered ([DroneSecurity](https://github.com/RUB-SysSec/DroneSecurity)). Auswertung und Personenbezug sind hier heikel. Das C-Band-Netz des DWD (ca. 5,6 GHz) und Mikrowellenherde (2,45 GHz) sind dankbare Wasserfall-Demonstrationen (RW).

## Mindestens zwei Geräteklassen und fest zugeordnete Sticks

Ein einzelnes SDR deckt VLF bis 6 GHz nicht sinnvoll ab. Das zeigt schon der Vergleich der Grenzwerte:

| Gerät | Bereich | ADC / Bandbreite | Preis (ca.) | Rolle |
|---|---|---|---|---|
| RTL-SDR Blog V3 / V4L | 0,5 MHz–1,766 GHz | 8 Bit / 2,4 MHz stabil | 35–55 € (RW) | Spezialstick pro Dienst (ADS-B, AIS, 433, Meteor, DAB+) |
| SDRplay RSPdx-R2 | 1 kHz–2 GHz, 3 Antennenports | 14 Bit / 10 MHz | 258,65 € ([eleshop](https://eleshop.de/review/sdrplay-rspdx-r2-rf-empfanger)) | Hauptempfänger LW/MW/KW |
| SDRplay RSPduo | 2 × 1 kHz–2 GHz | 14 Bit | ca. 280–300 € (RW) | zwei Bänder gleichzeitig |
| Airspy HF+ Discovery | 0,5 kHz–31 MHz, 60–260 MHz | 16 Bit / ca. 660 kHz | ca. 200–230 € (RW) | Spitzen-KW mit YouLoop |
| Airspy Mini / R2 | 24–1700 MHz | 12 Bit / 6–10 MHz | ca. 130 / 200 € (RW) | VHF/UHF, L-Band-HRPT |
| KiwiSDR 2 | 0–30 MHz | 14 Bit / 30 MHz | ca. 350–400 € (RW) | ganze Kurzwelle im Browser |
| HackRF One / Pro | 1 MHz bzw. 100 kHz–6 GHz | 8 Bit / 20 MHz | Pro 400 USD ([rtl-sdr.com](https://www.rtl-sdr.com/hackrf-pro-pre-order-frequency-range-and-rf-performance-improvements-usb-c-tcxo-added/)) | 1,7–6 GHz, kann senden |
| ADALM-Pluto | 325 MHz–3,8 GHz (Hack 70 MHz–6 GHz) | 12 Bit / 20 MHz | ca. 200–250 € (RW) | Bastelgerät, kann senden |

Quellen zu den Spezifikationen: [sdrstore.eu 2026](https://www.sdrstore.eu/best-sdr-receivers-2026-rtl-sdr-sdrplay-airspy-hackrf-plutosdr/); [rtl-sdr.com Roundup](https://www.rtl-sdr.com/roundup-software-defined-radios/).

Wichtig für den Einkauf 2026: Der **RTL-SDR Blog V4 ist seit 14.05.2026 abgekündigt**, weil Rafael Micro den R828D-Tuner nicht mehr fertigt. Nachfolger ist der **V4L** mit R828S, der ein Treiber-Update braucht. Der V3 bleibt in Produktion. Auf Marktplätzen sind gefälschte V4 im Umlauf ([rtl-sdr.com](https://www.rtl-sdr.com/rtl-sdr-blog-v4-end-of-line/)). Ob der V4L im librtlsdr von Ubuntu bereits unterstützt wird, ist ungeprüft. Im Zweifel den rtl-sdr-blog-Fork bauen.

Auf der Softwareseite ist **OpenWebRX+** (luarvique-Fork) der naheliegende Kern. Es gibt offizielle apt-Pakete für Ubuntu 22.04 und 24.04 (amd64 und arm64). OpenWebRX+ verwaltet mehrere SDRs mit Profilen und bringt Dekoder für FAX, SSTV, AIS, RDS, CW, RTTY, SITOR-B (NAVTEX), ADS-B und ISM mit. SDRplay-Geräte brauchen zusätzlich `soapysdr-module-sdrplay3` und die proprietäre SDRplay-API ([luarvique PPA](https://luarvique.github.io/ppa)). Weil ein SDR in OpenWebRX+ immer nur ein Profil gleichzeitig bedient, sollten Dauerdienste eigene Sticks und eigene systemd-Dienste bekommen. Bewährt haben sich readsb/tar1090 (ADS-B), AIS-catcher, rtl_433 (mit MQTT), SatDump (zeitgesteuert), welle.io (DAB+) und radiosonde_auto_rx, zusammengefasst hinter einem Reverse-Proxy im LAN oder VPN (RW). Als Antennen kommen eine Loop oder Mini-Whip für 0–30 MHz, eine Discone für 25–1300 MHz, eine 1090-MHz-Kollinearantenne, ein V-Dipol oder eine QFH für 137 MHz sowie optional eine L-Band-Patchantenne und eine Satschüssel in Frage. Eine FM-Bandsperre schützt breitbandige Sticks vor Übersteuerung. Die Budgets aus den Notizen sind Richtwerte (RW): ein Einstieg mit Kurzwelle, UKW, ADS-B, AIS, Meteor und 433 MHz für etwa **300–500 €**, ein Vollausbau mit RSPdx-R2, Wellbrook-Loop, HackRF Pro und mehreren Sticks für etwa **1.500–2.500 €**.

## Eingestellte Dienste im Überblick

| Dienst | Frequenz | Eingestellt am |
|---|---|---|
| HBG Zeitzeichen (Prangins, CH) | 75 kHz | Ende 2011 (RW) |
| Deutsche Welle, deutschsprachige Kurzwelle | KW | Oktober 2011 (RW) |
| Deutschlandradio Mittelwelle | diverse MW | 31.12.2015 |
| Loran-C Westeuropa (NELS) | 100 kHz | Ende 2015 (RW) |
| AFN Vilseck (letzter deutscher MW-Sender) | 1107 kHz | 31.10.2016 |
| MTSAT HRIT/LRIT | L-Band | 2016 |
| France Inter Langwelle | 162 kHz | 01.01.2017 |
| Europe 1 Langwelle (Felsberg) | 183 kHz | Dezember 2019 |
| Český rozhlas, alle MW/LW (u. a. 270 kHz) | MW/LW | 31.12.2021 |
| Slowakei, alle MW-Sender | MW | 31.12.2022 |
| RTL Langwelle (Beidweiler) | 234 kHz | 01.01.2023 |
| Ukraine, inländische MW (657/873/1404 kHz) | MW | 01.01.2023 |
| RTÉ Radio 1 Langwelle | 252 kHz | April 2023 |
| World Music Radio (DK) | 927 kHz | Ende 2024 |
| SRG/SRF UKW (CH) | UKW | Ende 2024, durch Parlament 2025/26 rückgängig gemacht |
| RFA Kurzwelle nach China/Tibet | KW | 04.04.2025 (seit 02/2026 wieder auf Sendung) |
| NOAA-18 (APT/HRPT) | 137,9125 / 1707 MHz | 06.06.2025 |
| NOAA-19 | 137,1 / 1698 MHz | 13.08.2025 |
| NOAA-15 | 137,62 / 1702,5 MHz | 19.08.2025 |
| Radio Rumänien MW/LW | MW/LW | seit 01.08.2025 nur 04–20 UTC, halbe Leistung |
| RNE Radio 1 / Radio 5 Mittelwelle | MW | Ende 2025 |
| Kystverket DGPS (Norwegen) | 283,5–325 kHz | 27.01.2026 |
| 80s80s UKW Mecklenburg-Vorpommern | UKW | 01.04.2026 |
| BBC Radio 4 Langwelle (inkl. Teleswitching RTS) | 198 kHz | 27.06.2026 |
| BBC DRM Europa | KW | mit Saison B26 (25.10.2026) |
| e*Message Wetterdienst über Pager | 466 MHz | endet 31.12.2026 |

Quellen: wie in den jeweiligen Abschnitten; Daten ohne (RW) sind belegt ([BDXC LW](https://www.bdxc.org.uk/longwave.pdf); [BDXC MW](https://bdxc.org.uk/europeMW.pdf); [RadioToday](https://radiotoday.co.uk/2026/05/bbc-sets-june-date-for-radio-4-long-wave-closedown/); [NOAA NESDIS](https://www.nesdis.noaa.gov/news/legacy-orbit-noaa-decommissions-the-poes-satellite-constellation)). Die APT/HRPT-Einzelfrequenzen der NOAA-Satelliten sind RW.

## Auswahlliste für den Auftraggeber

Legende: **ja** = nach § 5 Abs. 1 TDDDG für die Allgemeinheit oder Funkamateure bestimmt. **Grauzone** = Einordnung nicht geklärt, nicht veröffentlichen. **nein** = Abhörverbot, Dekoder nicht aktivieren. Hardware-Kürzel: **HF-SDR** = RSPdx-R2/RSPduo, Airspy HF+ oder KiwiSDR mit Loop bzw. Mini-Whip. **RTL** = RTL-SDR V3/V4L. **Breitband** = HackRF/Pluto.

::: {.quer}
| Band / Dienst | Frequenzbereich | Inhalt | Beispielsender | Rechtlich hörbar | Benötigte Hardware | Empfehlung |
|---|---|---|---|---|---|---|
| VLF Marinesender | 15–45 kHz | MSK-Baken, SID-Ausbreitungsmessung | DHO38 23,4 kHz (RW), GQD 19,6 kHz, NAA 24,0 kHz | Grauzone (nur Pegel, kein Inhalt) | HF-SDR mit Direktabtastung, E-Feld-Antenne oder großer Loop | optional |
| VLF natürliche Signale, SAQ | 1–30 kHz, 17,2 kHz | Sferics, Whistler; SAQ-CW an Sondertagen | SAQ Grimeton | ja | HF-SDR oder Soundkarte, Batteriebetrieb im Freien | nicht empfohlen (stationär kaum machbar) |
| LF-Zeitzeichen | 60–162 kHz | Zeit, DCF77-Wetterbits | DCF77 77,5 kHz, MSF 60 kHz, ALS162 | ja | HF-SDR + Loop/Mini-Whip | empfohlen |
| EFR-Rundsteuerung | 129–140 kHz | Tarif-/Lastschaltung (FSK) | DCF49, DCF39, HGA22 | Grauzone | HF-SDR | nicht empfohlen |
| Langwellen-Rundfunk | 148,5–283,5 kHz | AM-Hörfunk | Polskie Radio 225 kHz, Médi 1 171 kHz, Alger 153/252 kHz | ja | HF-SDR + Loop | optional |
| NDB / Amateurfunk 136 und 472 kHz | 135–535 kHz | Morsekennungen, WSPR/QRSS | DFS-NDBs (RW) | ja | HF-SDR + Loop | optional |
| NAVTEX | 490 / 518 kHz | Seewarnungen, Seewetter | Pinneberg | ja | HF-SDR + Loop | empfohlen |
| DWD-RTTY auf Langwelle | 147,3 kHz | Seewetter, Sturmwarnungen | DWD Pinneberg (DDH) | ja | HF-SDR | optional |
| Mittelwellen-Rundfunk | 526,5–1606,5 kHz | AM-Hörfunk, nachts DX | Kossuth 540, Radio Bukarest, SER/COPE, welle370 810 | ja | HF-SDR + Loop | empfohlen (als DX-Band) |
| KW-Rundfunk 75/49/41/31/25/19 m | 3,9–15,8 MHz | int. Hörfunk, Deutsch u. a. | RRI, RTI 5900, Channel 292, HCJB, WRMI 15.770 | ja | HF-SDR + Loop/Mini-Whip (RTL mit Direct Sampling nur behelfsmäßig) | empfohlen |
| DRM-Kurzwelle | u. a. 6195, 9565, 13.650 kHz | Digitalradio | RFI, Music 4 Joy, Waldheim | ja | HF-SDR + Dream/SDRangel | optional |
| DWD-Seewetter KW (Sprache, RTTY, Fax) | 6180 (Sprache), 4583, 7646, 10.100,8, 11.039, 14.467,3 (RTTY), 7880 kHz (Fax) | Seewetter, Wetterkarten | DWD Pinneberg | ja | HF-SDR + fldigi/OpenWebRX+ | empfohlen |
| KW-Zeitzeichen | 2,5–20 MHz | Zeit- und Frequenznormal | WWV, CHU, RWM (RW) | ja | HF-SDR | optional |
| Amateurfunk 160–10 m | 1,8–29,7 MHz | SSB, CW, FT8, WSPR, Baken | DARC-Stationen, NCDXF-Baken | ja | HF-SDR + WSJT-X/fldigi | empfohlen |
| CB-Funk | 26,565–27,405 MHz | Jedermannfunk, DX bei Überreichweite | K9, K19 (RW) | ja (mit Vorbehalt) | HF-SDR oder RTL | optional |
| VOLMET / ATIS (KW und VHF) | 3–13 MHz; 118–137 MHz | Flugwetter, Platzinformation | Shannon VOLMET | Grauzone | HF-SDR bzw. RTL | optional (nur privat) |
| Flugfunk-Sprechverkehr KW/VHF | 2,8–18 MHz; 118–137 MHz | Lotse/Pilot | Shanwick, DFS | nein | – | nicht empfohlen |
| HFDL / ACARS / VDL2 | KW; 131,5 MHz; 136,975 MHz | Flugzeug-Datenfunk | SITA/ARINC | Grauzone (eher nein) | RTL bzw. HF-SDR | nicht empfohlen |
| Militär, Numbers, OTH-Radar | 3–22 MHz | verschlüsselt / unklar | UVB-76 4625 kHz (RW) | Grauzone | HF-SDR | nicht empfohlen |
| UKW-Rundfunk + RDS | 87,5–108 MHz | Hörfunk, Sendername, Radiotext | ARD, Deutschlandradio, Privatsender | ja | RTL + Discone oder Dipol | empfohlen |
| DAB+ | 174–230 MHz | Digitalradio, Slideshow | Bundesmux 5C/5D, ARD-Landesmuxe | ja | RTL + welle.io | empfohlen |
| DVB-T2 HD | 470–694 MHz | Fernsehen | ARD/ZDF (frei), freenet TV (verschlüsselt) | ja (freie Programme) | DVB-T2-Stick; SDR nur Spektrum | nicht empfohlen (per SDR) |
| VOR / ILS-Kennung | 108–117,95 MHz | Navigationsbaken, Morsekennung | DFS-VORs (RW) | ja | RTL | optional |
| Meteor-M LRPT | 137,1 / 137,9 MHz | Wetterbilder | Meteor-M N2-3, N2-4 | ja | RTL + V-Dipol/QFH + SatDump | empfohlen |
| NOAA APT | 137 MHz | – | NOAA-15/18/19, **eingestellt 2025** | – | – | entfällt |
| Amateurfunk 2 m / 70 cm, APRS, ISS | 144–146 / 430–440 MHz | FM-Relais, SSB, APRS, DMR, SSTV | ISS 145,800 MHz, APRS 144,800 MHz | ja | RTL + Discone | empfohlen |
| AIS | 161,975 / 162,025 MHz | Schiffspositionen | Berufs-, Binnenschifffahrt | ja (Analogie zu ADS-B) | RTL + Marinestab + AIS-catcher | empfohlen (nahe Küste/Wasserstraße) |
| Seefunk Sprechverkehr / DSC | 156–162 MHz | Schiff/Schiff, Schiff/Küste | Kanal 16, Kanal 70 | nein / Grauzone | – | nicht empfohlen |
| Radiosonden | 400–406 MHz | Wetterballon-Telemetrie | DWD/Bundeswehr, RS41 (RW) | ja | RTL + radiosonde_auto_rx | empfohlen |
| PMR446 / Freenet | 446,0–446,2 / 149,0–149,1 MHz | Jedermannfunk | – | ja (mit Vorbehalt) | RTL | optional |
| ISM 433 / 868 MHz | 433,05–434,79 / 863–870 MHz | Sensoren, LoRa, Meshtastic, wM-Bus | Funkthermometer, TTN, Meshtastic | Grauzone (eigene Geräte unkritisch) | RTL + rtl_433 | optional |
| BOS, Pager, TETRA, GSM-R, Mobilfunk | 74–88, 165–174, 380–395, 448/466, 700–960 MHz | Behörden, Alarmierung, Bahn, Telefonie | BDBOS, e*Message, DB InfraGO | nein | – | nicht empfohlen |
| Militär-Flugfunk UHF | 225–400 MHz | NATO-Flugfunk | Luftwaffe, US-Streitkräfte | nein | – | nicht empfohlen |
| ADS-B 1090 MHz | 1090 MHz | Flugzeugpositionen | alle Verkehrsflugzeuge | ja (Feeding rechtlich offen) | RTL + 1090-Filter/LNA + Kollinearantenne | empfohlen |
| Mode-S / MLAT | 1030 / 1090 MHz | Radarabfragen, Antworten | DFS-SSR | Grauzone | RTL | optional |
| GNSS | 1176–1610 MHz | Navigationssignale, Störungsbeobachtung | GPS, Galileo, GLONASS, BeiDou | ja | RTL (L1/E1) oder Breitband (L5/E5) + aktive Patchantenne | optional |
| Inmarsat STD-C EGC | ca. 1537–1541 MHz (RW) | SafetyNET-Seewarnungen | Alphasat 25° Ost | ja | RTL + L-Band-Patch + LNA | optional |
| Inmarsat Aero / Iridium | 1525–1559 / 1618–1626,5 MHz | Flug-ACARS, Satellitentelefonie | Viasat, Iridium | nein / Grauzone | – | nicht empfohlen |
| L-Band-HRPT | 1698–1705 MHz | hochaufgelöste Wetterbilder | Metop-B/C, Meteor, FengYun-3 (RW) | ja | Airspy/HackRF + 60–100-cm-Schüssel + Nachführung | optional (aufwendig) |
| EUMETCast | Ku-Band, Hotbird 13° Ost | Meteosat/MTG-Bilder, Produkte | EUMETSAT | ja (mit Lizenz/EKU) | 1,2–1,8-m-Schüssel + DVB-S2-Karte | optional |
| Wasserstofflinie | 1420,405 MHz | Radioastronomie | Milchstraße | ja | RTL/Airspy + H1-LNA + Horn/Schüssel | optional |
| QO-100 | 10.489,5–10.499 MHz | Amateurfunk-Transponder, DATV | AMSAT-DL-Baken | ja | 60–90-cm-Schüssel + PLL-LNB + Bias-Tee + beliebiger SDR | empfohlen |
| Satelliten-TV Ku-Band | 10,7–12,75 GHz | FTA-TV, Feeds | Astra 19,2°, Hotbird 13° | ja (Feeds Grauzone) | DVB-S2-Karte; SDR nur Spektrum | nicht empfohlen (per SDR) |
| Drohnen Remote ID | 2,4 / 5,8 GHz | Drohnen- und Pilotenposition | EU-Pflicht-Broadcast | Grauzone | WLAN/BLE-Hardware statt SDR | nicht empfohlen |
| DECT, WLAN, Mobilfunk > 1 GHz | 1,8–6 GHz | verschlüsselte Kommunikation | Telekom, Vodafone, O2 | nein (nur Spektrum) | Breitband | nicht empfohlen |
| Spektrum-Demos (Radar, Mikrowelle) | 2,45 / 5,6 GHz | Pulsmuster, Störsignale | DWD-Radarverbund (RW) | ja (keine Nachricht) | Breitband (HackRF) | optional |
:::

## Fazit

Die Lage 2026 kehrt das klassische Bild vom Weltempfänger um. Die Bänder, für die solche Geräte einst gebaut wurden, also Lang- und Mittelwelle, haben ihren Inhalt fast vollständig verloren und taugen noch als Zeitzeichen-, Daten- und DX-Bänder. Die meisten hörbaren Inhalte liegen heute bei UKW/DAB+ und in Datendiensten oberhalb von 100 MHz, die ein SDR in Karten, Bilder und Tabellen übersetzt. Für die Gestaltung heißt das: Der Weltempfänger sollte nicht nur ein „Radio mit Wasserfall“ sein, sondern eine Sammlung fest laufender Dekoder (ADS-B, AIS, Meteor, Radiosonden, NAVTEX, DWD) neben einem frei abstimmbaren Kurzwellen- und UKW-Teil. Vorgeschlagen ist eine Kernauswahl aus allen als „empfohlen“ markierten Zeilen der Auswahlliste. Sie ist mit einem HF-SDR, drei bis fünf RTL-Sticks und einer QO-100-Schüssel vollständig abgedeckt und bleibt rechtlich durchweg im grünen Bereich.

Die zweite Einsicht ist rechtlicher Natur. Was der Weltempfänger hören darf, entscheidet nicht die Hardware, sondern die Konfiguration. Weil OpenWebRX+ und verwandte Werkzeuge Dekoder für verbotene Inhalte von Haus aus mitbringen, muss die Rechtskonformität aktiv eingebaut werden: Dekoder abschalten, keine Profile für BOS-, Pager- oder Flugfunkbereiche, Zugriff nur im LAN oder VPN. Offen bleiben das öffentliche Einspeisen von ADS-B- und AIS-Daten sowie der Betrieb öffentlicher Web-SDRs. Dazu fehlt jede Behörden- oder Gerichtsentscheidung. Bei Grauzonen-Diensten ist „nur privat hören, nichts veröffentlichen“ deshalb die belastbare Linie.
