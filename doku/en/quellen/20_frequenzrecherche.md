# Research 1: What the Weltempfänger Can Still Hear in 2026

At the end of 2026, the bands most worthwhile for an SDR-based Weltempfänger (World Receiver) in Germany are above all **shortwave, FM/DAB+ and the openly decodable data services** such as ADS-B, AIS, Meteor-LRPT, NAVTEX, DWD marine weather (DWD = Deutscher Wetterdienst, the German Weather Service), radiosondes, ISM sensors and QO-100. The classic broadcast bands below shortwave, by contrast, are almost empty. On longwave, **BBC Radio 4 on 198 kHz shut down on 2026-06-27**, Germany has had no regular medium-wave broadcasting since 2016, and the American NOAA weather satellites have been silent since mid-2025 (June/August). Legally, what matters is not the frequency but the individual message: under **§ 5 TDDDG** (Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz, the German Telecommunications Digital Services Data Protection Act) you may only listen to what is intended for the general public, for an indeterminate group of people, or for radio amateurs. Under § 27 TDDDG, violations are a **criminal offense (up to two years' imprisonment)**. BOS radio (Behörden und Organisationen mit Sicherheitsaufgaben, i.e. police, fire and rescue services), addressed aeronautical and maritime voice radio, pagers, mobile networks and satellite telephony are therefore ruled out, regardless of what the hardware can technically do. On the hardware side, the setup needs **at least two device classes**: a 14- to 16-bit receiver with a loop antenna for 0–30 MHz, and several inexpensive RTL-SDR sticks, each permanently assigned to one service. For ranges above 1.7 GHz, a HackRF can optionally be added, and a satellite LNB for 10 GHz. At the end there is a selection list with a recommendation per band.

## Notes on Sources and Markings

Technical terms and abbreviations such as SDR, DX, ADS-B or RW are explained in the chapter [Glossary: Technical Terms and Abbreviations](#glossar) at the end of the documentation. The report is based on research notes from 2026-12-04. Substantiated statements are linked inline to their source. Many stable values were not re-checked against a primary source in this research, for example band edges, marine radio channels, time signal frequencies, GNSS frequencies and device prices. They are marked **(RW)**. RW stands for “Referenzwert” – “reference value, frequently cited, not verified”. The project owner should briefly check these values against EiBi, the DARC band plan (DARC = Deutscher Amateur-Radio-Club, the German amateur radio association) or the BNetzA frequency plan (BNetzA = Bundesnetzagentur, the German Federal Network Agency) before entering them into profiles. Discontinued services are listed with their date in the shutdown table and are marked **discontinued** in the text. All times are given in UTC. Shortwave schedules apply to season **B26 (2026-10-25 – 2027-03-27)** ([DRM.org](https://www.drm.org/broadcast-schedule)).

## The Individual Message Decides, Not the Frequency

The framework is set by **§ 5 (1) TDDDG** (formerly TTDSG, before that § 89 TKG, the German Telecommunications Act). With a radio installation, only messages may be listened to that are “intended for the operator of the radio installation, for radio amateurs …, for the general public or for an indeterminate group of people”. **Subsection 2** prohibits passing on the content of other messages, and even the fact that they were received – and this applies even to unintentional reception ([gesetze-im-internet.de § 5](https://www.gesetze-im-internet.de/ttdsg/__5.html)). Under **§ 27 (1)**, both are punishable by **imprisonment of up to two years or a fine** ([§ 27 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__27.html)). So, contrary to frequent claims, this is not a mere administrative offense. Owning and buying a wideband receiver, on the other hand, is permitted; it is the act that is prohibited ([12db.de aeronautical radio](https://www.12db.de/lexikon/flugfunk/)). Police, fire brigade, rescue service, railway and business radio are off-limits. Anyone who stumbles into such traffic by chance and deliberately keeps listening is also committing an offense ([GIGA](https://www.giga.de/ratgeber/specials/polizeifunk-abhoeren-frequenzen-mit-app-radio-und-online-empfangen-darf-man-das/), secondary source).

From this, a practical three-way split can be derived. There is no official whitelist from the Bundesnetzagentur. **Clearly permitted** are broadcasting (AM, FM, DAB+, DRM including RDS), amateur radio including FT8, WSPR and APRS, time signals, weather services for the general public (DWD RTTY and weather fax, NAVTEX, weather satellites), broadcast satellites, and beacons. ATIS and VOLMET are a **gray area**: according to 12db.de, whether these broadcasts are aimed at an indeterminate group of people is “a matter of assessment” ([12db.de](https://www.12db.de/lexikon/flugfunk/)). Also in the gray area are data links such as ACARS, VDL2 and HFDL (leaning toward prohibited), Mode-S and MLAT, maritime broadcast calls, and other people's ISM sensors on 433/868 MHz. **Clearly prohibited** are BOS radio, voice traffic between controller and pilot, addressed maritime radio, business, taxi and railway radio, mobile networks, DECT, pager messages and satellite telephony.

What speaks in favor of **ADS-B** is that it is broadcast unencrypted and without a specific recipient. For Mode-S replies to radar interrogations the situation is less clear. No decision by the BNetzA or a court on private reception or on feeding into networks such as Flightradar24 was found ([12db.de ADS-B](https://www.12db.de/lexikon/ads-b/)). The same logic applies to AIS and radiosondes, though only by analogy. If a message falls under subsection 1, the prohibition on passing it on does not apply either. Feeding is therefore defensible, but not legally certain.

For the architecture this has a concrete consequence: OpenWebRX+ ships with decoders for POCSAG, FLEX, ACARS, VDL2, HFDL and BOS selective calling (ZVEI, EEA), and DMR and NXDN can be added ([luarvique PPA](https://luarvique.github.io/ppa)). These decoders should stay disabled. A **publicly reachable web SDR** may, in case of doubt, make the operator a “communicator” within the meaning of § 5 (2). The Weltempfänger therefore belongs in the LAN or behind a VPN. Anyone who does open it up should only expose the permitted profiles. Recordings of broadcasts are additionally subject to copyright. Transmitting is not allowed without a frequency assignment or an amateur radio license. HackRF, Pluto and LimeSDR can transmit, so their TX path remains unused ([sdrstore.eu](https://www.sdrstore.eu/best-sdr-receivers-2026-rtl-sdr-sdrplay-airspy-hackrf-plutosdr/)).

## Below 1.6 MHz, Time Signals, Data and DX Remain

### VLF 3–30 kHz: Military Beacons and Natural Signals

The VLF range is dominated by naval transmitters for submarine communication with 100–1,000 kW. They transmit MSK or FSK, almost always encrypted. For the Weltempfänger they therefore serve as a **propagation beacon**, not as a source of information – for instance to detect solar flares via sudden ionospheric disturbances (SID). The common station lists are old. The Stanford SOLAR list dates from February 2005 and includes NAA Cutler 24.0 kHz (1,000 kW), GQD Anthorn 19.6 kHz, HWU Rosnay 15.1/18.3 kHz, ICV Tavolara 20.27 kHz, JXN Noviken 16.4 kHz and NRK Keflavík 37.5 kHz ([Stanford SOLAR](https://solar-center.stanford.edu/SID/vlf-list.html)). The German naval transmitter **DHO38** (Rhauderfehn/Burlage) is usually listed on **23.4 kHz** (RW). The Stanford list contradictorily also gives 18.5 kHz. **SAQ Grimeton** (17.2 kHz, CW) only transmits on special occasions such as Alexanderson Day. The Russian Alpha navigation transmitters are on 11.905/12.649/14.881 kHz ([HFUnderground Wiki, as of 2020](https://wiki.hfunderground.com/index.php?title=Longwave_Utility_Stations)). Whether Alpha is still transmitting in 2026 is not verified. Natural signals such as sferics, tweeks, whistlers and dawn chorus (RW) can only be heard far away from 50 Hz mains hum, so in practice only on battery power outdoors. For a stationary receiver in an apartment, this is unrealistic.

### LF 30–300 kHz: Time Signals and Ripple Control Instead of Broadcasting

The reference signal is **DCF77 on 77.5 kHz** from Mainflingen near Frankfurt. The transmitter radiates a nominal 50 kW (approx. 30–35 kW) and is operated by Media Broadcast on behalf of the PTB (Physikalisch-Technische Bundesanstalt, Germany's national metrology institute), with at least 99.7 % availability. Every second the carrier is reduced to 15 %: a 0.1 s reduction means bit 0, 0.2 s means bit 1. BCD-coded time and date are transmitted. Since 2006, bits 1–14 have carried weather and civil-protection data, which are encrypted (RW) ([Wikipedia DCF77](https://en.wikipedia.org/wiki/DCF77)). **ALS162** (TDF, Allouis, 162 kHz, 675 kW) now only transmits a phase-modulated time signal. France Inter ended here on 2017-01-01 ([BDXC Longwave Guide 08/2026](https://www.bdxc.org.uk/longwave.pdf)). Other time signal stations are MSF 60 kHz (Anthorn), RBU 66.666 kHz, BPC 68.5 kHz and WWVB/JJY 60 kHz. The last two are practically undecodable in Germany ([HFUnderground](https://wiki.hfunderground.com/index.php?title=Longwave_Utility_Stations); reception quality RW). The **European Radio Ripple Control (EFR, Europäische Funk-Rundsteuerung)** switches tariffs and loads via DCF49 (129.1 kHz, Mainflingen), DCF39 (139.0 kHz, Burg) and HGA22 (135.6 kHz, Hungary). It uses FSK, 200 Bd and 340 Hz shift ([sigidwiki](https://www.sigidwiki.com/wiki/EFR_Teleswitch)) and is active in 2026 ([efr.de](https://www.efr.de/wp-content/uploads/2026/07/Bedienungsanleitung_2026_EFR_Einstellhilfe-Aktivantennen_DE_260701_WEB.pdf)). Because these telegrams are addressed to specific receivers, recording them is a gray area.

**Longwave broadcasting is practically dead in Western Europe.** At the end of 2026, the following stations can still be heard from Germany:

| Frequency | Station | Location / power | Reception in DE |
|---|---|---|---|
| 153 kHz | Radio România Antena Satelor | Brașov, 200 kW nominal, half power since 08/2025, 04–20 UTC | weak during the day |
| 153 kHz | Radio Algérienne Chaîne 1 | Béchar, 2,000 kW, active again since 09/2025 | evening/night |
| 171 kHz | Médi 1 | Nador (Morocco), 1,600 kW | evening/night |
| 225 kHz | Polskie Radio Jedynka | Solec Kujawski, 1,200 kW (700 kW at night) | all day, best LW station |
| 252 kHz | Radio Algérienne Chaîne 3 | Tipaza, 750 kW, French | evening/night |

Sources: [BDXC Longwave Guide Summer 2026](https://www.bdxc.org.uk/longwave.pdf); [BDXC Europe on MW 2026/27](https://bdxc.org.uk/europeMW.pdf).

Between 255 and 526 kHz, **aeronautical NDB beacons** transmit their Morse identifiers (RW). The DFS (Deutsche Flugsicherung, the German air navigation service provider) is increasingly dismantling them in favor of GNSS approaches. **NAVTEX** transmits on 518 kHz internationally and on 490 kHz nationally, in Germany via Pinneberg. The modulation is SITOR-B (RW); messages can be decoded with fldigi or OpenWebRX+ (SITOR-B). The amateur bands 2200 m (135.7–137.8 kHz) and 630 m (472–479 kHz) are playgrounds for WSPR and QRSS (RW). The **DGPS marine beacons** (283.5–325 kHz) are being switched off across Europe, Norway for example on **2026-01-27** ([Kystverket](https://www.kystverket.no/en/news/2024/dgps-service-discontiuned/)). The research could not clarify the status of the German DGPS stations in 2026. Loran-C ended in Germany about ten years ago. In 2025, IABG and the Bundeswehr (German armed forces) tested a mobile eLoran transmitter ([IABG](https://www.iabg.de/en/news/news/detail/deutschland-testet-eloran-als-backup-fuer-pnt-resilienz)), usually on 100 kHz (RW).

### MW 526.5–1,606.5 kHz: Germany Silent, Europe Thinned Out, DX at Night

Deutschlandradio shut down on **2015-12-31**, and **AFN Vilseck 1,107 kHz**, the last regular German MW station, on **2016-10-31** ([de.wikipedia](https://de.wikipedia.org/wiki/Mittelwellenrundfunk)). What remains are small and museum stations: welle370 on 810 kHz (Funkerberg Königs Wusterhausen, 9 W, on the third Sunday of the month), Funklust on 1,485 kHz (Erlangen, 100 W at night, 00–05 UTC with test tones for DXers), the museum stations Cham and Wertingen on 801 kHz, and Radio Eule on 1,494 kHz ([BDXC Europe on MW](https://bdxc.org.uk/europeMW.pdf); [fading.de](https://www.fading.de/sendeplaene/deutsch)). During the day, ground-wave reception yields practically only **Kossuth Rádió 540 kHz** (Solt, 2,000 kW) and small Dutch LPAM stations. At night the band fills up via skywave:

| Frequency | Station | Note |
|---|---|---|
| 540 kHz | Kossuth Rádió (HU), 2,000 kW | interim program since 2026-07-15 |
| 603/909/1,197/1,314/1,593 kHz | Radio Romania incl. Radio Bucharest (also in German) | since 2025-08-01 only 04–20 UTC, half power |
| 648 kHz | Radio Caroline (Orfordness, UK), 4 kW | weak at night in western Germany ([radiocaroline.co.uk](https://radiocaroline.co.uk/648_am.html)) |
| 666, 783, 792, 954, 999 kHz | SER, COPE, Onda Cero (Spain) | private networks. RNE MW **discontinued** at the end of 2025 |
| 873 kHz | Radio Moldova, 50 kW | |
| 999 / 1,413 kHz | Radio Rossii / Vesti FM, Grigoriopol (Transnistria) | 1,000 and 500 kW respectively |
| 1,035 kHz | TWR / Radio Eli (Estonia) | |
| 1,386 kHz | Radio Baltic Waves (LT), relays incl. Polskie Radio in German 16:30–17:00 | |
| 1,467 kHz | TWR Roumoules (F), 1,000 kW | 21:15–23:00 |
| 1,557 kHz | Radio Lenta / Radio Pravda (LT), 50 kW | |

Source unless stated otherwise: [BDXC Europe on MW Winter 2026/27, as of 2026-11-18](https://bdxc.org.uk/europeMW.pdf).

At the same time, the wave of shutdowns has made medium wave “clearer”. Transatlantic and North African reception at night from Germany is easier than it used to be (RW). MW is therefore better suited as a DX band than for regular program listening. According to the German Wikipedia, DRM on MW never got beyond field trials ([de.wikipedia](https://de.wikipedia.org/wiki/Mittelwellenrundfunk)).

Technically, the range below 1.6 MHz is the most demanding. A direct-sampling receiver (SDRplay RSPdx-R2, Airspy HF+ Discovery, KiwiSDR) with a **magnetic loop** or **mini-whip** outdoors is suitable, far away from switch-mode power supplies, LED drivers, PLC and solar inverters. In cities, the noise level on LW/MW is often 20–30 dB above the rural value (RW). An RTL-SDR reaches this range only via direct sampling (V3/V4), and then with poor dynamic range.

## Shortwave Remains the Liveliest Broadcast Range, but with Different Broadcasters

Shortwave has changed, but it is not dead. The big Western state broadcasters have largely disappeared. Deutsche Welle discontinued its German-language shortwave service back in 2011 (RW). The BBC DRM service for Europe no longer exists as of B26 ([DRM.org](https://www.drm.org/broadcast-schedule)). Their place has been taken by Romanian, Taiwanese and religious broadcasters, relay service providers, and a lively German-Dutch scene of small stations ([BDXC europeSW B26, as of 2026-11-30](https://mail.bdxc.org.uk/europeSW.pdf)).

### German-Language Broadcasts and Broadcasts Reliably Receivable in Germany (B26)

| Station | Frequency(ies) | Time (UTC) | Location |
|---|---|---|---|
| Radio Romania International, German | 11,620 (9,440) / 7,320 (9,460) / 6,110 (6,180) kHz | 07:00–07:30 / 15:00–16:00 / 19:00–20:00 | Ţigăneşti |
| Radio Taiwan International, German | 5,900 kHz | 19:00–19:30 | Kostinbrod (BG), 100 kW |
| Channel 292 | 3,955 / 6,070 / 9,670 kHz | almost 24 h | Rohrbach, 10 kW |
| Radio DARC (DARC magazine) | 3,955 + 6,070 kHz / 6,070 kHz / 9,670 kHz | daily 19:00–20:00 / Sun 10:00–11:00 / Mon 16:00–17:00 | Rohrbach or Woofferton |
| HCJB Deutschland | 3,995 / 5,920 kHz | 05:00–00:00 / 07:00–22:00 | Weenermoor, 1 kW |
| Shortwave Radio | 3,975 (evenings) / 6,160 kHz | 08:00–16:00 on 6,160 | Winsen, 1 kW |
| Radio Mi Amigo | 6,085 kHz | 08:00–18:00 | Kall |
| Europa 24 | 6,150 kHz | 08:00–16:00 | Datteln |
| Missionsbote | 6,055 kHz | Sat/Sun 11:30–12:00 | Nauen, 125 kW |
| DWD marine weather (voice) | 6,180 kHz | 06:00, 12:00, 16:00, 20:00 (winter; summer 1 h earlier) – German time 07:00, 13:00, 17:00, 21:00 | Pinneberg, 10 kW |

Source: [BDXC europeSW B26](https://mail.bdxc.org.uk/europeSW.pdf). According to the guide, the Kostinbrod and Issoudun schedules are based on HFCC data and are “subject to confirmation”.

In addition there are WRMI relays from Florida, above all on **15,770 kHz**: Radio Prague, Radio Poland, RTÉ “Good Morning Ireland”, DW English (Mon/Wed 11:00–11:30) and Radio Svoboda. English and French programs from RRI and RTI round out the offering. Several stations targeting Iran run via Nauen, Issoudun and Kostinbrod, such as Iran International on 5,890/9,525/15,730/17,900 kHz and Radio Zamaneh on 6,010 kHz. Adventist World Radio transmits from Nauen to Nigeria (11,790 kHz, 19:00–21:00). Dutch private stations such as Radio Delta, Radio Piepzender and SunDance Radio occupy 3.2–7.4 MHz ([BDXC](https://mail.bdxc.org.uk/europeSW.pdf)). After the 2025 cuts, the USA is only present to a limited extent: **VOA has been back since March 2026**, but mainly broadcasts Mandarin and Korean to Asia ([SWLing Post](https://swling.com/blog/2026/03/dan-notes-voice-of-americas-return-to-shortwave)). Since June 2026, USAGM tests have been running in **Lampertheim (Hesse)** ([AmateurRadio.com](https://www.amateurradio.com/germany-usagm-shortwave-operations-return-to-lampertheim/)). RFA ended its shortwave broadcasts to China and Tibet on 2025-04-04 ([RFA](https://rfa.org/english/asia/2025/04/04/china-tibet-shortwave-radio-free-asia/)) and has been transmitting again since February 2026 ([AsiaNews](https://www.asianews.it/news-en/Radio-Free-Asia-broadcasts-again-in-Mandarin,-Tibetan,-and-Uyghur-64888.html)). Large state broadcasters such as CRI/CNR, Voice of Korea, REE, Radio Habana Cuba, KBS, NHK and Voice of Turkey continue to broadcast according to general knowledge (RW). Their current frequencies are provided by EiBi (file sked-b26.csv) or short-wave.info. The project owner should use this list directly as a bookmark source for OpenWebRX+.

**DRM shortwave** aimed at Europe still exists sporadically: RFI on 9,565 kHz (22:00–23:00, Issoudun), TDF tests on changing frequencies, Music 4 Joy from Nauen (Tue/Thu, incl. 13,650 and 7,225 kHz) and Sender Waldheim on 6,195 kHz on selected dates ([BDXC](https://mail.bdxc.org.uk/europeSW.pdf); [DRM.org](https://www.drm.org/sender-waldheim-returns-on-drm-shortwave/)). Decoding is done with Dream or SDRangel. The yield is small for the effort.

### Non-Broadcast Services on Shortwave

| Service | Frequencies | Content / operator | Legal |
|---|---|---|---|
| DWD RTTY (DDH/DDK) | 147.3 / 4,583 / 7,646 / 10,100.8 / 11,039 / 14,467.3 kHz, 50 Bd | Storm warnings, marine weather for the North Sea/Baltic, Mediterranean, Atlantic ([DWD schedule 2023](https://www.mikrocontroller.net/attachment/678380/DDH_sendeplan_rtty_02_092023.pdf)) | yes |
| DWD weather fax | 7,880 kHz (DDK3) confirmed ([OARC](https://wiki.oarc.uk/dwd-wefax)); 3,855 and 13,882.5 kHz (RW, operation unconfirmed) | Weather charts | yes |
| Shanwick Radio (NAT-HF) | incl. 2,872, 2,899, 3,016 kHz at night; 5,598, 5,616, 5,649 kHz H24; 8,864, 8,879, 8,906 kHz by day | North Atlantic air traffic, Ireland (AirNav Ireland, eAIP GEN 3.4, edition 05/2026 – that online page has since been replaced by newer AIRAC editions) | no (addressed) |
| Shannon VOLMET | 3,413, 5,505, 8,957, 13,264 kHz (RW) | Aviation weather | gray area |
| HFDL | e.g. 2,998–17,985 kHz (RW) | ACARS via shortwave | gray area, leaning no |
| Time signals | WWV 2.5–20 MHz, CHU 3,330/7,850/14,670 kHz, RWM 4,996/9,996/14,996 kHz (RW) | Time and frequency standard | yes |
| Amateur radio 160–10 m | e.g. 3,500–3,800, 7,000–7,200, 14,000–14,350 kHz; FT8 on 3,573/7,074/14,074 kHz (RW) | SSB, CW, digital modes; NCDXF beacons 14,100–28,200 kHz | yes |
| CB radio | 26.965–27.405 MHz (ch. 1–40), in DE additionally 26.565–26.955 MHz (FM) (RW) | Citizens' radio, DX during band openings | yes (with reservations) |
| Military / numbers / OTH | e.g. UVB-76 on 4,625 kHz, HFGCS 8,992/11,175 kHz (RW) | encrypted or unclearly addressed | gray area |

For winter 2026/27, a rule of thumb applies: solar cycle 25 is declining after its maximum around 2024/25, but is still active (RW). During the day, 15–21 MHz carry; in the evening and at night, 5.9–10 MHz. The small German-Dutch stations are on 75 m and 49 m. Sensible fixed profiles are 3.9–4.0 MHz, 5.8–6.3 MHz, 7.2–7.6 MHz, 9.4–9.9 MHz, 11.6–12.1 MHz and 15.1–15.8 MHz. An RSPdx-R2 or RSPduo (10 MHz bandwidth) covers one such window plus the neighboring band. A KiwiSDR sees the entire 0–30 MHz at once ([rtl-sdr.com Roundup](https://www.rtl-sdr.com/roundup-software-defined-radios/)).

## Between 30 MHz and 1 GHz Lies the Biggest Yield of Data Services

### Broadcasting: FM Stays, DAB+ Grows, DVB-T2 Is Hardly Decodable with SDR

**FM (87.5–108 MHz)** remains the nationwide radio distribution path at the end of 2026. There is no nationwide switch-off date. Schleswig-Holstein is aiming for 2031, Rhineland-Palatinate is no longer issuing new licenses, Saxony-Anhalt rejects a statutory date ([teltarif 02/2026](https://www.teltarif.de/arch/2026/kw08/s102106.html)). The retreat is gradual: Deutschlandradio is reducing step by step, seven non-commercial Hessian stations lost FM in summer 2026, and 80s80s went digital-only in Mecklenburg-Western Pomerania as of 2026-04-01 ([teltarif outlook 2026](https://www.teltarif.de/dab-ukw-ausblick-2026)). RDS (station name, radio text, AF, TA) is decoded by SDR++, SDRangel, redsea and OpenWebRX+ (RW).

**DAB+ in Band III (174–230 MHz)** is the growing counterpart. The **1st national multiplex on channel 5C (178.352 MHz)** is operated by Media Broadcast and carries Deutschlandradio and nine private stations ([teltarif](https://www.teltarif.de/dab-ukw-ausblick-2026)). The **2nd national multiplex** (Antenne Deutschland) with 16 private programs, including ROCK ANTENNE, RTL RADIO, NOSTALGIE and TOGGO Radio, broadcasts mostly on 5D, regionally on 9B and 12D ([areaDVD](https://www.areadvd.de/news/dab-2-bundesweites-digitalradio-netz-bekommt-neue-sender/)). On top of that come ARD state multiplexes (ARD = the association of German public broadcasters) and regional private multiplexes. An RTL-SDR with welle.io decodes DAB+ without problems, including slideshow and DLS text (RW).

**DVB-T2 HD (470–694 MHz)** carries ARD, ZDF and the regional public channels unencrypted, the private channels encrypted via freenet TV. freenet TV had 416,000 customers at the end of 2025. Mobile operators are pushing for the UHF band; the decision will be made at WRC-31 ([teltarif 07/2026](https://www.teltarif.de/arch/2026/kw28/s104572.html)). DVB-T2 is practically not decodable with SDR. For the Weltempfänger it is a spectrum display; for a TV picture, a DVB-T2 stick is sufficient. 5G Broadcast is only in trial operation, with market readiness targeted from Q2 2027 ([Rohde & Schwarz](https://www.rohde-schwarz.com/nl/about/news-press/all-news/major-european-broadcast-operators-signal-to-mobile-oems-5g-broadcast-commercial-services-readiness-set-to-begin-in-2027-press-release-detailpage_229356-1549408.html)).

### Aviation, Maritime and Satellites Below 1 GHz

The **airband 108–137 MHz** contains navigation (VOR, ILS localizer, 108–117.95 MHz) and AM voice radio (118–136.975 MHz, increasingly on the 8.33 kHz raster) (RW). The VOR Morse identifier is unproblematic as a beacon. Voice traffic between controller and pilot, by contrast, is prohibited, and ATIS and VOLMET remain a gray area. **ACARS** (131.525/131.725/131.825 MHz, RW) and **VDL Mode 2** (136.975 MHz plus regional channels, decodable with dumpvdl2) are technically easy to receive ([sigidwiki VDL2](https://sigidwiki.com/wiki/VHF_Data_Link_-_Mode_2_(VDL-M2)); [dumpvdl2](https://github.com/szpajder/dumpvdl2)). Legally they are a gray area leaning toward “no”.

At **137 MHz**, an era is over. **NOAA-18** was passivated on **2025-06-06**, **NOAA-19** on **2025-08-13** and **NOAA-15** on **2025-08-19**; the transmitters are off ([NOAA NESDIS](https://www.nesdis.noaa.gov/news/legacy-orbit-noaa-decommissions-the-poes-satellite-constellation)). APT image reception has been replaced by the Russian **Meteor-M N2-3 and N2-4** with **LRPT on 137.9 MHz** (occasionally 137.1 MHz). They transmit QPSK at 72 ksym/s, decodable with SatDump ([usradioguy, as of 09/2025](https://usradioguy.com/?p=5849); [rtl-sdr.com](https://www.rtl-sdr.com/tag/meteor-m2-4/)). A V-dipole or a QFH antenna with an RTL-SDR is sufficient. The research could not check the current status at the end of 2026; it can be looked up on SatNOGS before each pass. The **ISS** transmits on 145.800 MHz FM (SSTV events) and operates APRS on 145.825 MHz. Amateur cubesats transmit at 435–438 MHz (RW).

In **maritime radio (156–162 MHz)**, channel 16 (156.800 MHz) is the distress and calling frequency (RW). Voice traffic between stations is addressed and therefore off-limits. The two **AIS channels 161.975 and 162.025 MHz** (GMSK, 9600 Bd, RW), on the other hand, are addressed to all stations. With AIS-catcher they are among the most rewarding services, on the coast as well as on the Rhine, Elbe or Main (inland AIS).

**Radiosondes (400–406 MHz)**: The DWD and the Bundeswehr launch sondes from around two dozen sites, at least at 0 and 12 UTC. Ozone sondes are launched in Lindenberg and Hohenpeißenberg ([wetterdienst.de](https://www.wetterdienst.de/Deutschlandwetter/Thema_des_Tages/5605/radiosonden-ein-wilder-ritt-durch-die-atmosphaere)). Vaisala RS41 is common (RW). Decoding is done with radiosonde_auto_rx, and the data can be reported to sondehub.org.

### Amateur Radio, Citizens' Radio and ISM

The amateur bands 2 m (144–146 MHz) and 70 cm (430–440 MHz) offer FM repeaters, SSB, FT8, **APRS on 144.800 MHz** (Direwolf) and unencrypted digital voice such as DMR, D-STAR, YSF and M17 (dsd-fme). In addition there are 6 m (50–52 MHz) and 4 m (RW; check band edges after the 2024 amendment of the AFuV, the German Amateur Radio Ordinance). **PMR446** (446.0–446.2 MHz, 16 FM channels) and **Freenet** (149.025–149.1125 MHz) are license-free citizens' radio (RW). Whether the Freenet general assignment was extended beyond 2025 has not been checked.

The **ISM/SRD bands** are the most productive playground. On **433.05–434.79 MHz**, wireless thermometers, weather stations, tire pressure sensors and wireless switches transmit; rtl_433 knows over 200 protocols (RW). On **863–870 MHz** are LoRaWAN with the mandatory channels 868.1/868.3/868.5 MHz ([TTN](https://thethingsnetwork.org/docs/lorawan/regional-parameters/eu868)) and Meshtastic on 869.525 MHz ([Meshtastic](https://meshtastic.org/docs/overview/radio-settings)). In addition there are wM-Bus meters (868.95 MHz) and Homematic (868.3 MHz) (RW). The payloads of LoRaWAN and wM-Bus are mostly AES-encrypted. Reading other people's sensors is legally a gray area. It is unproblematic with your own devices and with services such as Meshtastic, whose default channel is publicly known.

### Clearly Off-Limits: BOS, Pagers, Railway, Mobile Networks, Military Airband

BOS voice radio has migrated to **TETRA BOS (380–395 MHz)** and is end-to-end encrypted (RW). Alerting still runs via pagers: BOS pagers e.g. on 448.425 MHz, **e*Message/e*Cityruf on 466.075 MHz** (POCSAG). e*Message is the last remaining commercial paging service; its license has been extended until 2032. Its **weather service over the paging network ends on 2026-12-31** ([teltarif Paging](https://www.teltarif.de/mobilfunk/paging.html)). Added to this are the railway's GSM-R (876–880/921–925 MHz), mobile networks (700/800/900 MHz) and the NATO airband 225–400 MHz (RW). The prohibition on listening applies here. In the Weltempfänger, these ranges appear at most as a spectrum display with the note “do not demodulate”.

## Above 1 GHz, Satellites, Aircraft and a Dish at 25.9° East Count

### ADS-B 1,090 MHz: The Entry-Level Service

**ADS-B/Mode S on 1,090 MHz** transmits the identifier, callsign, position, altitude and speed of aircraft. With an RTL-SDR, a 1,090 MHz filter with LNA (e.g. FlightAware Pro Stick Plus) and a high-mounted collinear antenna, ranges of 250–400 km are typical (RW). Software is readsb and tar1090, optionally with a feeder for adsb.lol, airplanes.live, ADS-B Exchange or Flightradar24. Military aircraft in Germany often only transmit Mode S without position and appear only via MLAT. UAT 978 MHz is only used in the USA. **FLARM** (868 MHz) can be decoded via the Open Glider Network (RW). Legally, ADS-B is considered defensible, see above.

### GNSS, L-Band Satcom and Weather Satellites

**GNSS** lies between 1.16 and 1.61 GHz: GPS L1 and Galileo E1 on 1,575.42 MHz, L5/E5a on 1,176.45 MHz, GLONASS L1 around 1,602 MHz (RW). GPS L1 and Galileo E1 can be processed up to a position fix with an RTL-SDR, an active patch antenna and GNSS-SDR. L5/E5 requires 20 MS/s (HackRF, USRP). Observing GNSS interference is appealing. Transmitting with gps-sdr-sim is prohibited.

In **L-band satcom**, Inmarsat (now Viasat) is the most productive service. **STD-C EGC/SafetyNET** (approx. 1,537–1,541 MHz, RW) distributes NAVAREA and METAREA warnings to all ships and is legally unproblematic. **Classic Aero** (ACARS via satellite, JAERO, InmarScope), on the other hand, is a gray area leaning toward no ([rtl-sdr.com JAERO](https://www.rtl-sdr.com/jaero-a-new-rtl-sdr-compatible-decoder-for-inmarsat-aero-signals/); [InmarScope](https://www.rtl-sdr.com/inmarscope-an-inmarsat-aero-and-std-c-decoder-with-multichannel-decoding-and-automatic-call-following)). The **Iridium** downlink (1,618–1,626.5 MHz) is decoded by gr-iridium including pager and voice bursts ([muccc/gr-iridium](https://github.com/muccc/gr-iridium)). Iridium is satellite telephony and therefore off-limits. For Inmarsat, an L-band patch or helix antenna, an LNA and an RTL-SDR aimed at Alphasat at 25° East are sufficient (RW).

For **weather satellites in the L-band**, after the end of the NOAA POES satellites (and thus of NOAA HRPT), there are mainly Metop-B/C (AHRPT 1,701.3 MHz), Meteor-M N2-3/N2-4 (HRPT approx. 1,700 MHz) and FengYun-3 (RW, status at the end of 2026 unverified). You need a 60–100 cm dish with a helix feed, an LNA, an SDR with at least 3 MS/s, and tracking. **Meteosat (MSG and MTG) does not broadcast images directly.** WMO OSCAR explicitly notes “No direct broadcast of data” for MTG-I1; distribution is via **EUMETCast** (WMO OSCAR/Space, entry MTG-I1 ([space.oscar.wmo.int](https://space.oscar.wmo.int/))). EUMETCast uses DVB-S2 in the Ku band from Hotbird 13° East and requires a dish of 1.2–1.8 m (HVS), a USB key (EKU) and a data license ([EUMETCast flyer 2025](https://www-cdn.eumetsat.int/files/2025-09/EUMETCast%20Flyer%202025.pdf)). **GOES HRIT (1,694.1 MHz)** is practically not receivable from Central Europe because GOES-East sits just above or below the horizon (RW). MTSAT HRIT/LRIT was **discontinued** in 2016 ([emitters.space](https://www.emitters.space/Metsats.html)). Metop-SG-A1 only transmits in the X band (RW).

### Radio Astronomy, QO-100, Satellite TV

The **hydrogen line at 1,420.405 MHz** in the protected band 1,400–1,427 MHz can be detected with an RTL-SDR or Airspy, an H1 LNA with filter, and a horn antenna or a 1–3 m dish. This lets you measure the rotation curve of the Milky Way. Pulsars require dishes of at least 3–5 m (RW).

**QO-100 (Es'hail-2, 25.9° East)** is the first geostationary amateur radio transponder and, from Germany, the highlight above 1 GHz. The narrowband downlink is at **10,489.5–10,490.0 MHz**, with beacons on 10,489.5 MHz (CW), 10,489.75 MHz (BPSK) and 10,490.0 MHz. The band plan ranges from CW through digital modes to SSB, with its own emergency frequency ([AMSAT-DL](https://amsat-dl.org/en/p4-a-nb-transponder-bandplan-and-operating-guidelines); [IARU R1](https://www.iaru-r1.org/2020/qo-100-international-emergency-frequency/)). The wideband transponder carries DATV ([BATC](https://wiki.batc.org.uk/QO-100_WB_Bandplan)). For reception, a 60–90 cm dish, a PLL LNB or an LNB with an external reference, a bias tee and any SDR at the intermediate frequency around 739 MHz are enough (RW). Listening is permitted; transmitting on 2.4 GHz requires an amateur radio license.

**Satellite TV in the Ku band** (Astra 19.2° East, Hotbird 13° East) runs via a universal LNB with an intermediate frequency of 950–2,150 MHz (RW). A DVB-S2 card is more efficient for this than any SDR. For the Weltempfänger, the spectrum display is sufficient. Contribution feeds are a gray area; Starlink can only be observed as a signal.

### Terrestrial Above 1 GHz: Almost Only Spectrum

DECT (1,880–1,900 MHz), mobile networks (1,800/2,100/2,600/3,500 MHz), Wi-Fi and Bluetooth (2.4/5/6 GHz) are encrypted and legally off-limits (RW). Only structure and occupancy can be seen. What is broadcast openly is **EU Direct Remote ID** from drones: registration number, serial number, position of drone and pilot. The signal is a one-way broadcast over Wi-Fi or Bluetooth ([DJI Enterprise](https://enterprise-insights.dji.com/blog/navigating-remote-id-compliance-for-drone-operations-in-the-eu)), but is better received with Wi-Fi or BLE hardware than with SDR. DJI DroneID was reverse-engineered by RUB and CISPA ([DroneSecurity](https://github.com/RUB-SysSec/DroneSecurity)). Evaluation and personal data are a sensitive issue here. The DWD's C-band radar network (approx. 5.6 GHz) and microwave ovens (2.45 GHz) make rewarding waterfall demonstrations (RW).

## At Least Two Device Classes and Permanently Assigned Sticks

A single SDR does not sensibly cover VLF up to 6 GHz. A comparison of the limits already shows this:

| Device | Range | ADC / bandwidth | Price (approx.) | Role |
|---|---|---|---|---|
| RTL-SDR Blog V3 / V4L | 0.5 MHz–1.766 GHz | 8 bit / 2.4 MHz stable | €35–55 (RW) | Dedicated stick per service (ADS-B, AIS, 433, Meteor, DAB+) |
| SDRplay RSPdx-R2 | 1 kHz–2 GHz, 3 antenna ports | 14 bit / 10 MHz | €258.65 ([eleshop](https://eleshop.de/review/sdrplay-rspdx-r2-rf-empfanger)) | Main receiver LW/MW/SW |
| SDRplay RSPduo | 2 × 1 kHz–2 GHz | 14 bit | approx. €280–300 (RW) | Two bands simultaneously |
| Airspy HF+ Discovery | 0.5 kHz–31 MHz, 60–260 MHz | 16 bit / approx. 660 kHz | approx. €200–230 (RW) | Top-class shortwave with YouLoop |
| Airspy Mini / R2 | 24–1,700 MHz | 12 bit / 6–10 MHz | approx. €130 / €200 (RW) | VHF/UHF, L-band HRPT |
| KiwiSDR 2 | 0–30 MHz | 14 bit / 30 MHz | approx. €350–400 (RW) | Entire shortwave range in the browser |
| HackRF One / Pro | 1 MHz or 100 kHz–6 GHz | 8 bit / 20 MHz | Pro USD 400 ([rtl-sdr.com](https://www.rtl-sdr.com/hackrf-pro-pre-order-frequency-range-and-rf-performance-improvements-usb-c-tcxo-added/)) | 1.7–6 GHz, can transmit |
| ADALM-Pluto | 325 MHz–3.8 GHz (hack: 70 MHz–6 GHz) | 12 bit / 20 MHz | approx. €200–250 (RW) | Tinkering device, can transmit |

Sources for the specifications: [sdrstore.eu 2026](https://www.sdrstore.eu/best-sdr-receivers-2026-rtl-sdr-sdrplay-airspy-hackrf-plutosdr/); [rtl-sdr.com Roundup](https://www.rtl-sdr.com/roundup-software-defined-radios/).

Important for purchasing in 2026: the **RTL-SDR Blog V4 has been discontinued since 2026-05-14**, because Rafael Micro no longer manufactures the R828D tuner. Its successor is the **V4L** with the R828S, which needs a driver update. The V3 remains in production. Counterfeit V4s are circulating on marketplaces ([rtl-sdr.com](https://www.rtl-sdr.com/rtl-sdr-blog-v4-end-of-line/)). Whether the V4L is already supported by Ubuntu's librtlsdr has not been checked. If in doubt, build the rtl-sdr-blog fork.

On the software side, **OpenWebRX+** (the luarvique fork) is the obvious core. There are official apt packages for Ubuntu 22.04 and 24.04 (amd64 and arm64). OpenWebRX+ manages several SDRs with profiles and ships decoders for FAX, SSTV, AIS, RDS, CW, RTTY, SITOR-B (NAVTEX), ADS-B and ISM. SDRplay devices additionally need `soapysdr-module-sdrplay3` and the proprietary SDRplay API ([luarvique PPA](https://luarvique.github.io/ppa)). Because an SDR in OpenWebRX+ can only serve one profile at a time, continuous services should get their own sticks and their own systemd services. Proven choices are readsb/tar1090 (ADS-B), AIS-catcher, rtl_433 (with MQTT), SatDump (scheduled), welle.io (DAB+) and radiosonde_auto_rx, combined behind a reverse proxy in the LAN or VPN (RW). Suitable antennas are a loop or mini-whip for 0–30 MHz, a discone for 25–1,300 MHz, a 1,090 MHz collinear antenna, a V-dipole or QFH for 137 MHz, and optionally an L-band patch antenna and a satellite dish. An FM band-stop filter protects wideband sticks from overload. The budgets from the notes are guide values (RW): an entry-level setup with shortwave, FM, ADS-B, AIS, Meteor and 433 MHz for about **€300–500**, a full build-out with RSPdx-R2, Wellbrook loop, HackRF Pro and several sticks for about **€1,500–2,500**.

## Overview of Discontinued Services

| Service | Frequency | Discontinued on |
|---|---|---|
| HBG time signal (Prangins, CH) | 75 kHz | end of 2011 (RW) |
| Deutsche Welle, German-language shortwave | SW | October 2011 (RW) |
| Deutschlandradio medium wave | various MW | 2015-12-31 |
| Loran-C Western Europe (NELS) | 100 kHz | end of 2015 (RW) |
| AFN Vilseck (last German MW station) | 1,107 kHz | 2016-10-31 |
| MTSAT HRIT/LRIT | L-band | 2016 |
| France Inter longwave | 162 kHz | 2017-01-01 |
| Europe 1 longwave (Felsberg) | 183 kHz | December 2019 |
| Český rozhlas, all MW/LW (incl. 270 kHz) | MW/LW | 2021-12-31 |
| Slovakia, all MW stations | MW | 2022-12-31 |
| RTL longwave (Beidweiler) | 234 kHz | 2023-01-01 |
| Ukraine, domestic MW (657/873/1,404 kHz) | MW | 2023-01-01 |
| RTÉ Radio 1 longwave | 252 kHz | April 2023 |
| World Music Radio (DK) | 927 kHz | end of 2024 |
| SRG/SRF FM (CH) | FM | end of 2024, reversed by parliament 2025/26 |
| RFA shortwave to China/Tibet | SW | 2025-04-04 (back on air since 02/2026) |
| NOAA-18 (APT/HRPT) | 137.9125 / 1,707 MHz | 2025-06-06 |
| NOAA-19 | 137.1 / 1,698 MHz | 2025-08-13 |
| NOAA-15 | 137.62 / 1,702.5 MHz | 2025-08-19 |
| Radio Romania MW/LW | MW/LW | since 2025-08-01 only 04–20 UTC, half power |
| RNE Radio 1 / Radio 5 medium wave | MW | end of 2025 |
| Kystverket DGPS (Norway) | 283.5–325 kHz | 2026-01-27 |
| 80s80s FM Mecklenburg-Western Pomerania | FM | 2026-04-01 |
| BBC Radio 4 longwave (incl. Teleswitching RTS) | 198 kHz | 2026-06-27 |
| BBC DRM Europe | SW | with season B26 (2026-10-25) |
| e*Message weather service via pager | 466 MHz | ends 2026-12-31 |

Sources: as in the respective sections; dates without (RW) are substantiated ([BDXC LW](https://www.bdxc.org.uk/longwave.pdf); [BDXC MW](https://bdxc.org.uk/europeMW.pdf); [RadioToday](https://radiotoday.co.uk/2026/05/bbc-sets-june-date-for-radio-4-long-wave-closedown/); [NOAA NESDIS](https://www.nesdis.noaa.gov/news/legacy-orbit-noaa-decommissions-the-poes-satellite-constellation)). The individual APT/HRPT frequencies of the NOAA satellites are RW.

## Selection List for the Project Owner

Legend: **yes** = intended for the general public or radio amateurs under § 5 (1) TDDDG. **Gray area** = classification not settled, do not publish. **no** = listening prohibited, do not enable decoders. Hardware abbreviations: **HF-SDR** = RSPdx-R2/RSPduo, Airspy HF+ or KiwiSDR with loop or mini-whip. **RTL** = RTL-SDR V3/V4L. **Wideband** = HackRF/Pluto.

::: {.quer}
| Band / service | Frequency range | Content | Example stations | Legally receivable | Required hardware | Recommendation |
|---|---|---|---|---|---|---|
| VLF naval transmitters | 15–45 kHz | MSK beacons, SID propagation measurement | DHO38 23.4 kHz (RW), GQD 19.6 kHz, NAA 24.0 kHz | gray area (level only, no content) | HF-SDR with direct sampling, E-field antenna or large loop | optional |
| VLF natural signals, SAQ | 1–30 kHz, 17.2 kHz | Sferics, whistlers; SAQ CW on special days | SAQ Grimeton | yes | HF-SDR or sound card, battery operation outdoors | not recommended (hardly feasible as a stationary setup) |
| LF time signals | 60–162 kHz | Time, DCF77 weather bits | DCF77 77.5 kHz, MSF 60 kHz, ALS162 | yes | HF-SDR + loop/mini-whip | recommended |
| EFR ripple control | 129–140 kHz | Tariff/load switching (FSK) | DCF49, DCF39, HGA22 | gray area | HF-SDR | not recommended |
| Longwave broadcasting | 148.5–283.5 kHz | AM radio | Polskie Radio 225 kHz, Médi 1 171 kHz, Algiers 153/252 kHz | yes | HF-SDR + loop | optional |
| NDB / amateur radio 136 and 472 kHz | 135–535 kHz | Morse identifiers, WSPR/QRSS | DFS NDBs (RW) | yes | HF-SDR + loop | optional |
| NAVTEX | 490 / 518 kHz | Navigational warnings, marine weather | Pinneberg | yes | HF-SDR + loop | recommended |
| DWD RTTY on longwave | 147.3 kHz | Marine weather, storm warnings | DWD Pinneberg (DDH) | yes | HF-SDR | optional |
| Medium-wave broadcasting | 526.5–1,606.5 kHz | AM radio, DX at night | Kossuth 540, Radio Bucharest, SER/COPE, welle370 810 | yes | HF-SDR + loop | recommended (as a DX band) |
| SW broadcasting 75/49/41/31/25/19 m | 3.9–15.8 MHz | Int'l radio, German and others | RRI, RTI 5,900, Channel 292, HCJB, WRMI 15,770 | yes | HF-SDR + loop/mini-whip (RTL with direct sampling only as a makeshift) | recommended |
| DRM shortwave | incl. 6,195, 9,565, 13,650 kHz | Digital radio | RFI, Music 4 Joy, Waldheim | yes | HF-SDR + Dream/SDRangel | optional |
| DWD marine weather SW (voice, RTTY, fax) | 6,180 (voice), 4,583, 7,646, 10,100.8, 11,039, 14,467.3 (RTTY), 7,880 kHz (fax) | Marine weather, weather charts | DWD Pinneberg | yes | HF-SDR + fldigi/OpenWebRX+ | recommended |
| SW time signals | 2.5–20 MHz | Time and frequency standard | WWV, CHU, RWM (RW) | yes | HF-SDR | optional |
| Amateur radio 160–10 m | 1.8–29.7 MHz | SSB, CW, FT8, WSPR, beacons | DARC stations, NCDXF beacons | yes | HF-SDR + WSJT-X/fldigi | recommended |
| CB radio | 26.565–27.405 MHz | Citizens' radio, DX during band openings | ch. 9, ch. 19 (RW) | yes (with reservations) | HF-SDR or RTL | optional |
| VOLMET / ATIS (SW and VHF) | 3–13 MHz; 118–137 MHz | Aviation weather, aerodrome information | Shannon VOLMET | gray area | HF-SDR or RTL | optional (private listening only) |
| Aeronautical voice traffic SW/VHF | 2.8–18 MHz; 118–137 MHz | Controller/pilot | Shanwick, DFS | no | – | not recommended |
| HFDL / ACARS / VDL2 | SW; 131.5 MHz; 136.975 MHz | Aircraft data link | SITA/ARINC | gray area (leaning no) | RTL or HF-SDR | not recommended |
| Military, numbers, OTH radar | 3–22 MHz | encrypted / unclear | UVB-76 4,625 kHz (RW) | gray area | HF-SDR | not recommended |
| FM broadcasting + RDS | 87.5–108 MHz | Radio, station name, radio text | ARD, Deutschlandradio, private stations | yes | RTL + discone or dipole | recommended |
| DAB+ | 174–230 MHz | Digital radio, slideshow | National multiplex 5C/5D, ARD state multiplexes | yes | RTL + welle.io | recommended |
| DVB-T2 HD | 470–694 MHz | Television | ARD/ZDF (free), freenet TV (encrypted) | yes (free channels) | DVB-T2 stick; SDR spectrum only | not recommended (via SDR) |
| VOR / ILS identifier | 108–117.95 MHz | Navigation beacons, Morse identifier | DFS VORs (RW) | yes | RTL | optional |
| Meteor-M LRPT | 137.1 / 137.9 MHz | Weather images | Meteor-M N2-3, N2-4 | yes | RTL + V-dipole/QFH + SatDump | recommended |
| NOAA APT | 137 MHz | – | NOAA-15/18/19, **discontinued 2025** | – | – | dropped |
| Amateur radio 2 m / 70 cm, APRS, ISS | 144–146 / 430–440 MHz | FM repeaters, SSB, APRS, DMR, SSTV | ISS 145.800 MHz, APRS 144.800 MHz | yes | RTL + discone | recommended |
| AIS | 161.975 / 162.025 MHz | Ship positions | Commercial and inland shipping | yes (by analogy with ADS-B) | RTL + marine whip + AIS-catcher | recommended (near coast/waterway) |
| Maritime voice traffic / DSC | 156–162 MHz | Ship-to-ship, ship-to-shore | Channel 16, channel 70 | no / gray area | – | not recommended |
| Radiosondes | 400–406 MHz | Weather balloon telemetry | DWD/Bundeswehr, RS41 (RW) | yes | RTL + radiosonde_auto_rx | recommended |
| PMR446 / Freenet | 446.0–446.2 / 149.0–149.1 MHz | Citizens' radio | – | yes (with reservations) | RTL | optional |
| ISM 433 / 868 MHz | 433.05–434.79 / 863–870 MHz | Sensors, LoRa, Meshtastic, wM-Bus | Wireless thermometers, TTN, Meshtastic | gray area (own devices unproblematic) | RTL + rtl_433 | optional |
| BOS, pagers, TETRA, GSM-R, mobile networks | 74–88, 165–174, 380–395, 448/466, 700–960 MHz | Authorities, alerting, railway, telephony | BDBOS, e*Message, DB InfraGO | no | – | not recommended |
| Military airband UHF | 225–400 MHz | NATO aeronautical radio | Luftwaffe (German Air Force), US forces | no | – | not recommended |
| ADS-B 1,090 MHz | 1,090 MHz | Aircraft positions | all commercial aircraft | yes (feeding legally open) | RTL + 1090 filter/LNA + collinear antenna | recommended |
| Mode-S / MLAT | 1,030 / 1,090 MHz | Radar interrogations, replies | DFS SSR | gray area | RTL | optional |
| GNSS | 1,176–1,610 MHz | Navigation signals, interference monitoring | GPS, Galileo, GLONASS, BeiDou | yes | RTL (L1/E1) or wideband (L5/E5) + active patch antenna | optional |
| Inmarsat STD-C EGC | approx. 1,537–1,541 MHz (RW) | SafetyNET maritime warnings | Alphasat 25° East | yes | RTL + L-band patch + LNA | optional |
| Inmarsat Aero / Iridium | 1,525–1,559 / 1,618–1,626.5 MHz | Aircraft ACARS, satellite telephony | Viasat, Iridium | no / gray area | – | not recommended |
| L-band HRPT | 1,698–1,705 MHz | High-resolution weather images | Metop-B/C, Meteor, FengYun-3 (RW) | yes | Airspy/HackRF + 60–100 cm dish + tracking | optional (elaborate) |
| EUMETCast | Ku band, Hotbird 13° East | Meteosat/MTG images, products | EUMETSAT | yes (with license/EKU) | 1.2–1.8 m dish + DVB-S2 card | optional |
| Hydrogen line | 1,420.405 MHz | Radio astronomy | Milky Way | yes | RTL/Airspy + H1 LNA + horn/dish | optional |
| QO-100 | 10,489.5–10,499 MHz | Amateur radio transponder, DATV | AMSAT-DL beacons | yes | 60–90 cm dish + PLL LNB + bias tee + any SDR | recommended |
| Satellite TV Ku band | 10.7–12.75 GHz | FTA TV, feeds | Astra 19.2°, Hotbird 13° | yes (feeds gray area) | DVB-S2 card; SDR spectrum only | not recommended (via SDR) |
| Drone Remote ID | 2.4 / 5.8 GHz | Drone and pilot position | Mandatory EU broadcast | gray area | Wi-Fi/BLE hardware instead of SDR | not recommended |
| DECT, Wi-Fi, mobile networks > 1 GHz | 1.8–6 GHz | Encrypted communication | Telekom, Vodafone, O2 | no (spectrum only) | Wideband | not recommended |
| Spectrum demos (radar, microwave) | 2.45 / 5.6 GHz | Pulse patterns, interference | DWD radar network (RW) | yes (no message) | Wideband (HackRF) | optional |
:::

## Conclusion

The situation in 2026 turns the classic image of the world receiver upside down. The bands such devices were once built for, namely longwave and medium wave, have lost almost all of their content and are still useful as time signal, data and DX bands. Most of the listenable content today is on FM/DAB+ and in data services above 100 MHz, which an SDR translates into maps, images and tables. For the design this means: the Weltempfänger should not just be a “radio with a waterfall”, but a collection of continuously running decoders (ADS-B, AIS, Meteor, radiosondes, NAVTEX, DWD) alongside a freely tunable shortwave and FM section. The proposed core selection consists of all rows marked “recommended” in the selection list. It is fully covered by one HF-SDR, three to five RTL sticks and a QO-100 dish, and stays legally in the clear throughout.

The second insight is a legal one. What the Weltempfänger may listen to is decided not by the hardware but by the configuration. Because OpenWebRX+ and related tools ship with decoders for prohibited content out of the box, legal compliance has to be built in actively: disable decoders, no profiles for BOS, pager or aeronautical voice ranges, access only in the LAN or VPN. What remains open is public feeding of ADS-B and AIS data and the operation of public web SDRs. There is no decision by any authority or court on these. For gray-area services, “listen privately only, publish nothing” is therefore the robust line.
