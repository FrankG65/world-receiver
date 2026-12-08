# Glossary: Technical Terms and Abbreviations {#glossar}

This chapter explains the technical terms and abbreviations used in the documentation. The terms are grouped by topic and sorted alphabetically within each group. Where the German term differs from the English one, it is given after the English term (“· German: …”), so that German labels and texts can be matched up. If you are looking for a specific term, use Ctrl + F on the website or the search function of your PDF viewer. New terms from later project steps are added here on an ongoing basis.

## Basic Terms: Frequency, Band, Signal

| Term | Explanation |
|------|--------------|
| **Azimuth, elevation** · German: Azimut, Elevation | Direction information for antennas: azimuth is the compass direction in degrees (0° = north, 90° = east, 180° = south), elevation is the angle above the horizon. |
| **Band plan, frequency plan** · German: Bandplan, Frequenzplan | Directory of which frequency range is used for what. In Germany there is the frequency plan of the Bundesnetzagentur (Federal Network Agency) and, for amateur radio, the band plan of the DARC. |
| **Band, frequency band** · German: Band, Frequenzband | A contiguous section of frequencies allocated to a particular purpose, e.g. the FM broadcast band 87.5–108 MHz. |
| **Bandwidth** · German: Bandbreite | How “wide” a signal is on the frequency scale, or how large a section a receiver sees at once. An FM broadcast station occupies about 0.2 MHz. An RSPdx-R2 can display up to 10 MHz at once. |
| **Beacon, radio beacon** · German: Bake, Funkbake | Transmitter that automatically and regularly sends an identifier or a signal, e.g. for navigation or to check how far radio waves currently reach. |
| **Broadcasting** · German: Rundfunk | Transmissions for the general public: radio and television. |
| **Channel** · German: Kanal | A fixed, numbered frequency within a band, e.g. CB channel 9 or marine channel 16. |
| **dB (decibel)** · German: Dezibel | Measure for ratios of signal strengths. 10 dB less interference means one tenth of the interference power, 20 dB one hundredth. |
| **Decimal degrees** · German: Dezimalgrad | Notation for geographic coordinates as a decimal number instead of degrees, minutes and seconds, e.g. 51.16 °N instead of 51° 9′ 36″ N. This is how you enter your own location in Weltempfänger (World Receiver). |
| **Decoder** · German: Dekoder, Decoder | Program that converts a digital radio signal into something readable: text, an image, an aircraft or ship position. |
| **Downlink, uplink** | Downlink is the transmission from the satellite to Earth (what Weltempfänger receives). Uplink is the opposite direction, from Earth to the satellite. |
| **Frequency** · German: Frequenz | Number of oscillations of a radio wave per second. It determines “where” on the dial a station is, like the tuning scale of an old radio. |
| **Frequency standard** · German: Frequenznormal | Transmitter whose frequency and time signal are particularly accurate, so that receivers and clocks can be checked against it, e.g. the shortwave time signal stations WWV (USA), CHU (Canada) and RWM (Russia). |
| **Hz, kHz, MHz, GHz** | Units of frequency: hertz. 1 kHz = 1,000 Hz, 1 MHz = 1,000 kHz, 1 GHz = 1,000 MHz. |
| **I/Q data** · German: I/Q-Daten | Raw data of an SDR as pairs of numbers (I and Q) that fully describe the radio signal. From this, a program can decode any mode itself, e.g. DRM. |
| **Jammer** · German: Störsender | Transmitter that puts deliberate noise or music on another station's frequency to make it inaudible. Listed in EiBi e.g. as “Jammer” or “Firedrake” (Chinese music jammer). |
| **Memory slot** · German: Speicherplatz | Saved setting (frequency, mode, bandwidth, receiver), M1–M10 in the program, that can be recalled with one click, like the preset buttons of a radio. |
| **Meter band** · German: Meterband | Name of a shortwave broadcast band by its wavelength. Rule of thumb: wavelength in meters = 300 divided by frequency in MHz. So the 49 m band is around 6 MHz, the 25 m band around 12 MHz. |
| **Modulation** | Method by which speech, music or data are “impressed” onto a radio wave. The receiver must master the same method (see the section on modes). |
| **Nominal frequency, tuned frequency** · German: Nennfrequenz, Einstellfrequenz | The nominal frequency is the official transmit frequency of a service (e.g. weather fax DDK3: 7,880 kHz). The tuned frequency is the frequency the program actually tunes to (7,878.1 kHz USB) so that the tones of the signal lie in the middle of the audible range, where the decoder expects them. |
| **Passband (filter)** · German: Durchlassbereich (Filter) | The frequency range around the tuned frequency that is made audible. Its width is called the bandwidth. Shown as a bright box in the waterfall. |
| **Payload** · German: Nutzdaten (Payload) | The actual content of a radio message without address, control and check information. With LoRaWAN and wM-Bus it is usually encrypted. |
| **Q codes** · German: Q-Gruppen | Internationally defined three-letter abbreviations starting with Q, e.g. QTH = location, QRZ? = who is calling me?, QSL = confirmation of reception, QSO = radio contact, QSB = fading, QRM = interference from other stations, QRP = low transmit power, QRU = I have nothing for you. With a question mark they are a question. |
| **RF, AF** · German: HF, NF (Hochfrequenz, Niederfrequenz) | RF = radio frequency (German HF, Hochfrequenz): the frequency range of the radio waves themselves. AF = audio frequency (German NF, Niederfrequenz): the audible signal after demodulation. The RF gain sets the amplification before the demodulator. |
| **Ripple control, tariff/load switching** · German: Rundsteuerung, Tarif-/Lastschaltung | Longwave signals used by energy suppliers to switch devices remotely, such as night storage heaters or street lighting (transmitters DCF49, DCF39, HGA22; operator is Europäische Funk-Rundsteuerung, EFR). |
| **S-meter** | Signal strength indicator, in S units from S1 to S9 and above that in dB (“S9+20”). One S unit corresponds to 6 dB. |
| **Sample rate** · German: Abtastrate | How many times per second a signal is measured and converted into a number. The audio from the KiwiSDR comes at about 12,000 samples per second. Some functions, e.g. the DRM decoder in the KiwiSDR, only work at certain sample rates. |
| **SNR (signal-to-noise ratio)** · German: Signal-Rausch-Abstand | How much stronger a signal is than the noise floor, in dB. DRM needs about 12–15 dB for audio to come through. |
| **Spectrum** · German: Spektrum | Display showing how strong the signals are on each frequency of a section. Stations appear as peaks. |
| **Squelch** · German: Rauschsperre | Mutes the audio as long as no signal above an adjustable threshold is present. This way you don't hear constant noise between transmissions. |
| **Step size** · German: Schrittweite | How much the frequency changes per detent of the tuning knob, e.g. 5 kHz for shortwave broadcasting or 100 Hz for amateur radio. |
| **Time signal station** · German: Zeitzeichensender | Transmitter that broadcasts the official time. The best-known example is DCF77 (77.5 kHz, Mainflingen), to which radio-controlled clocks in Germany set themselves. Other examples: MSF (United Kingdom), WWV (USA), CHU (Canada), RWM (Russia). |
| **Transponder** | Repeater on board a satellite: it receives a signal from Earth and sends it back on a different frequency. |
| **Utility (non-broadcast)** · German: Nicht-Rundfunk (Utility) | Radio services that are not intended for listeners but transmit data, weather, time or navigation information. |
| **Waterfall** · German: Wasserfall | Continuous display of the spectrum over time as a colored image that “flows” downward. It also reveals short or weak signals. Standard view in SDR programs. |

## Frequency Ranges and Bands

| Term | Explanation |
|------|--------------|
| **Amateur radio bands** · German: Amateurfunkbänder | Ranges reserved for licensed radio amateurs. Anyone may listen to them. |
| **CB radio (citizens band)** · German: CB-Funk (Jedermannfunk) | License-free voice radio on 26.565–27.405 MHz. Channel 9 is considered the emergency channel, channel 19 the truckers' channel. |
| **Channel spacing (5, 9, 10 kHz raster)** · German: Kanalraster (5-, 9-, 10-kHz-Raster) | Fixed intervals at which broadcast stations are placed: shortwave worldwide 5 kHz, longwave and medium wave in Europe, Africa and Asia 9 kHz, medium wave in the Americas 10 kHz. In AM, a click in the waterfall rounds to this raster. |
| **DX band** · German: DX-Band | Frequency range that is worthwhile mainly for receiving distant stations, because there are hardly any nearby programs left there that you would listen to regularly. Example: medium wave in Germany is almost empty during the day, but at night stations from all over Europe, North Africa and sometimes the Americas come in. |
| **DX cluster, spot** · German: DX-Cluster, Spot | Network in which radio amateurs report (“spot”) which station they are currently hearing on which frequency. A spot contains callsign, frequency, time and reporter. Weltempfänger fetches the public spots from the DX cluster of HamQTH. |
| **DX, DXing, DXer** · German: DX, DXen, DXer | Radio operators' abbreviation for “long distance”. DXing means deliberately receiving distant, weak stations. A DXer does this as a hobby. |
| **FM broadcast band** · German: UKW | “Ultrakurzwelle” (ultra-short wave, i.e. VHF). Colloquially the FM radio range 87.5–108 MHz. |
| **HF (shortwave, SW)** · German: Kurzwelle, KW | 3–30 MHz. Shortwaves are reflected by the ionosphere and can therefore reach around the whole world. Note: in German, “HF” also generally stands for “Hochfrequenz” (radio frequency). |
| **ISM band, SRD** · German: ISM-Band, SRD | License-free ranges for industry, science, medicine and short-range devices (SRD), e.g. 433 MHz and 868 MHz. Wireless weather stations, remote controls and sensors transmit there. |
| **Ku band, X band** · German: Ku-Band, X-Band | Microwave ranges above 7 GHz. By the standard designation the Ku band extends from about 12 to 18 GHz; in satellite reception the range 10.7–12.75 GHz is also counted as part of it, where TV satellites such as Astra and Hotbird and EUMETCast transmit. The X band (around 8 GHz) is used among others by new weather satellites such as Metop-SG for their data. |
| **L band** · German: L-Band | About 1–2 GHz. Satellite navigation (GPS, Galileo), Inmarsat and high-resolution weather images are located here. |
| **LF (longwave, LW)** · German: Langwelle, LW | 30–300 kHz. The broadcast range is 148.5–283.5 kHz. Longwaves follow the curvature of the Earth and have a long range. |
| **MF (medium wave, MW)** · German: Mittelwelle, MW | 300–3,000 kHz. The broadcast range is 526.5–1,606.5 kHz. |
| **PMR446, Freenet** | License-free handheld radios (“walkie-talkies”) on 446 MHz (PMR446) or, in Germany, on 149 MHz (Freenet). |
| **SHF** | 3–30 GHz. Satellite TV and the QO-100 downlink at 10.5 GHz are located here. |
| **SWL, SWLing** · German: SWL, Kurzwellenhörer | Shortwave listener: someone who only listens and does not transmit. The hobby itself is called “SWLing”. |
| **UHF** | 300 MHz–3 GHz. Among other things, DVB-T2, ISM 433/868 MHz, radiosondes and ADS-B are located here. |
| **VHF** | 30–300 MHz. FM radio, airband (118–137 MHz), marine radio, DAB+ and weather satellites at 137 MHz are located here. |
| **VLF** · German: Längstwelle | 3–30 kHz. Used by navies to communicate with submerged submarines. Natural signals can also be heard here. |

## Propagation of Radio Waves

| Term | Explanation |
|------|--------------|
| **Extended-range propagation** · German: Überreichweite | Unusually long range, e.g. in summer due to the “sporadic E layer”, when CB radio or FM broadcasts suddenly become audible over distances of 1,000–2,000 km. |
| **Fading** · German: Schwund | Slow or fast rising and falling of a distant signal because the ionosphere is constantly changing. |
| **Ground wave** · German: Bodenwelle | Radio wave that follows the Earth's surface. Typical for longwave and medium wave during the day, range up to a few hundred kilometers. |
| **Ionosphere** · German: Ionosphäre | Electrically conductive layer of the atmosphere at an altitude of about 60–1,000 km. It is created by solar radiation, reflects shortwaves back to Earth and changes with time of day, season and solar activity. |
| **OTH radar (over-the-horizon radar)** · German: OTH-Radar | Military radar on shortwave that looks far beyond the horizon via the ionosphere. Audible in the receiver as a loud, broad rattling that covers whole sections of a band. |
| **Sferics, tweeks, whistlers, dawn chorus** | Natural radio signals in the VLF range. They are caused by lightning and the Earth's magnetic field and sound like crackling, whistling or birdsong in the loudspeaker. |
| **SID** | Sudden Ionospheric Disturbance: sudden disturbance of the ionosphere caused by a solar flare. It can be recognized by jumps in the level of VLF transmitters. |
| **Sky wave** · German: Raumwelle | Radio wave that is reflected by the ionosphere. This is how shortwave reaches other continents and medium wave covers long distances at night. |

## Modes and Modulation

| Term | Explanation |
|------|--------------|
| **AGC** | Automatic Gain Control: evens out loud and quiet stations to a similar volume. |
| **ALE** | Automatic Link Establishment: shortwave method in which stations automatically find a usable frequency and set up the link. Used by the military and authorities; not intended for the general public. |
| **AM** | Amplitude modulation. Classic method for longwave, medium wave and shortwave radio as well as airband radio. |
| **APRS** | Automatic Packet Reporting System: position reports and short messages from radio amateurs on 144.800 MHz. |
| **Callsign** · German: Rufzeichen | Worldwide unique identifier of a radio station, e.g. DL1ABC. The front part (prefix, here “DL”) shows the country, the digit often the region. Suffixes: /P = portable, /M = in a vehicle, /MM = at sea (maritime mobile). |
| **Contest** · German: Funkwettbewerb | Competition among radio amateurs to make as many contacts as possible in a short time, usually on weekends. The bands are then full, and Morse is often sent fast. |
| **cty.dat** | Freely available list of all callsign prefixes in the world with their country (country-files.com), maintained for logging programs. Weltempfänger uses it to name the country of origin for each callsign. |
| **CW** | Continuous Wave: Morse telegraphy. |
| **dBm** | Power figure relative to 1 milliwatt: 0 dBm = 1 mW, 30 dBm = 1 W, 37 dBm = 5 W. WSPR beacons report their transmit power this way. |
| **Digimodes** | Radio amateurs' short word for digital modes such as FT8, PSK31 or RTTY. |
| **DMR, D-STAR, YSF, NXDN, M17** | Digital voice radio methods in amateur and business radio. You need a suitable decoder to make them audible. |
| **dt (time offset)** · German: Zeitversatz | How many seconds an FT8/WSPR transmission arrives shifted relative to the exact start of the slot. Values up to about ±2 s are normal (transmitters' clocks, delay over the internet). |
| **Fano decoder (convolutional code)** · German: Fano-Dekoder (Faltungscode) | WSPR's error protection method: the message is sent “smeared out” with a lot of redundancy; on reception, the Fano algorithm searches for the most likely content. |
| **FAX (weather fax)** · German: Wetterfax | Transmission of weather maps as images over shortwave, e.g. from the Deutscher Wetterdienst (DWD, German Weather Service). |
| **FM** | Frequency modulation. Method for FM radio and analog voice radio. |
| **FSK, BPSK, QPSK, GMSK, MSK** | Basic methods of digital data transmission by radio. With FSK the frequency switches between fixed values, with PSK the phase of the wave. For the user it is enough to know: the decoder must know the method. |
| **FT4** | Faster sibling of FT8 with 7.5-second time slots, somewhat less sensitive; popular in contests. |
| **FT8** | Digital amateur radio mode: each station transmits a short, fixed-format message (callsign, locator, report) for 12.6 seconds, always in the 15-second cycle of the clock. Readable down to about −20 dB below the noise; today the most popular amateur radio mode. |
| **FT8, WSPR, QRSS** | Digital amateur radio modes for very weak signals. WSPR beacons show where the radio waves are currently reaching. QRSS is extremely slow Morse that is only visible in the waterfall. |
| **ggmorse** | Free Morse decoder (MIT license) by Georgi Gerganov. It was compiled and tested for comparison; the project's own decoder was as good or better and produced no false alarms. |
| **Goertzel algorithm** · German: Goertzel-Verfahren | Computational method that measures very efficiently how strongly a single tone frequency is present in an audio signal. The Morse decoder uses it to track the volume of the Morse tone every 8 ms. |
| **LDPC** | Low-Density Parity Check: error protection method. The transmitter appends check bits; the receiver can use them to reconstruct corrupted bits. FT8 and FT4 use it so that even very noisy signals can be read without errors. |
| **Locator (Maidenhead locator)** · German: Maidenhead-Locator | Short code for a location on Earth, e.g. JO51 (about 140 × 110 km, central Germany) or JO51FD (about 6 × 5 km). Radio amateurs give it in FT8 and WSPR, so the station can be plotted on the map. |
| **LoRa, LoRaWAN, TTN, Meshtastic** | LoRa is a very low-power radio method with long range in the ISM band (around 868 MHz in Europe). LoRaWAN is the network built on it for sensors; TTN (The Things Network) is a free, public LoRaWAN network. Meshtastic uses LoRa for text messages between small handheld devices without a mobile network. |
| **Misread** · German: Lesefehler | Character sequence read incorrectly by the Morse decoder, e.g. due to fading, interference or two stations at once. The plain-text bar marks it with strikethrough. |
| **Morse abbreviations (Q codes, abbreviations)** · German: Morse-Kurzschrift (Q-Gruppen, Abkürzungen) | Radio amateurs abbreviate heavily in Morse, e.g. CQ = general call, DE = from, K = over (please go ahead), 73 = best regards, GN = good night, GD = good day, DX = long-distance contact, ES = and, GL = good luck, 5NN = report “599” (very readable), TU = thank you, PSE = please, TNX = thanks, UR = your, FB = fine (great), OM = old man (radio amateur), VY = very, HR = here, BTU = back to you, KN = go ahead (only the station called), GM = good morning. |
| **Morse decoder** · German: Morse-Dekoder | Part of the program that automatically recognizes Morse characters and converts them into text. In Weltempfänger, a vertical bar at the edge. |
| **NCDXF beacon network** · German: NCDXF-Bakennetz | 18 amateur radio beacons on all continents (e.g. 4U1UN in New York, OH2B in Finland). They transmit in turn on 14,100, 18,110, 21,150, 24,930 and 28,200 kHz, 10 seconds each. If you hear them, you can see in which directions the band is currently “open”. |
| **Numbers station** · German: Numbers-Stationen (Zahlensender) | Shortwave station that reads out or sends sequences of numbers, letters or tones, presumably for secret services or the military. The best-known example is UVB-76 (“The Buzzer”) on 4,625 kHz. In the frequency research it is classified, together with military radio, as a gray area. |
| **POCSAG, FLEX, ZVEI, EEA** | Alerting and paging methods, used among others by fire departments and rescue services (e.g. e*Message/e*Cityruf on 466.075 MHz). ZVEI and EEA are tone sequences for selective calling. Listening in is prohibited. |
| **Prosigns** · German: Betriebszeichen (Prosigns) | Morse characters with a fixed meaning that are sent without a pause between the letters, e.g. `<SK>` = end of contact, `<KA>` = start, `<AS>` = please wait. |
| **Report (FT8)** · German: Rapport (FT8) | Number such as −12 in an FT8 message: the other station is received this many dB above or below the noise. “R−07” means “understood, and your report is −7 dB”. |
| **Report (RST)** · German: Rapport (RST) | Three-digit reception report: readability (1–5), signal strength (1–9), tone quality (1–9). 599 = perfect. In Morse often abbreviated as 5NN (N = 9). |
| **Reverse Beacon Network (RBN)** | Worldwide network of automatic Morse receivers (CW skimmers) that report heard callsigns with their frequency. Access via Telnet only with your own callsign. |
| **RR73, RRR, 73** | Closing phrases in FT8/FT4: RRR = all received, RR73 = all received and best regards (contact completed), 73 = best regards. |
| **RTTY** | Radio Teletype. The DWD sends marine weather reports as text this way. |
| **SAM** | Synchronous AM: reception mode for AM broadcasting in which the receiver locks onto the station's carrier. Less distortion during fading. |
| **SITOR-B** | Teleprinter method with error protection, used for NAVTEX. |
| **SSB (USB/LSB)** | Single sideband modulation, space-saving and typical for voice radio on shortwave (amateurs, aviation and marine radio). Here USB stands for “upper sideband”, LSB for “lower sideband”. Not to be confused with the USB port on a computer. |
| **SSTV** | Slow Scan Television: transmission of individual still images by radio, e.g. occasionally from the International Space Station (ISS). |
| **TETRA** | Digital, encrypted trunked radio, in Germany used for police and rescue services (BOS). Off limits. |
| **Time slot** · German: Zeitschlitz | Fixed period in which transmissions take place (FT8: 15 s, FT4: 7.5 s, WSPR: 2 min from an even minute). All stations go by the exact time; the decoder evaluates each slot as a whole at its end. |
| **wM-Bus, Homematic** | Wireless systems in the 868 MHz band: with wM-Bus (wireless M-Bus, mostly 868.95 MHz) electricity, water and heat meters transmit their consumption values; Homematic is used for home automation. The contents are usually encrypted. |
| **WpM (words per minute)** · German: Wörter pro Minute | Measure of Morse speed. The reference word is “PARIS” with 50 dot lengths. At 12 WpM a dot lasts 0.1 s, at 24 WpM 0.05 s. |
| **WSPR** | “Whisper”: beacon mode with very low power. A transmission (callsign, locator, power) takes just under 2 minutes and starts at an even minute; still readable at about −30 dB. Shows where the radio waves are currently reaching. |

## Broadcast Standards

| Term | Explanation |
|------|--------------|
| **5G Broadcast** | Broadcasting over mobile network technology directly to phones. Currently only in trial operation. |
| **AAC, xHE-AAC** | Methods of compressing audio heavily (like MP3, only better). xHE-AAC is the newest form and still sounds decent with very little data (about 12–20 kbit/s); many DRM stations use it. |
| **ARD, ZDF, Deutschlandradio** | Germany's public broadcasters (radio and television). |
| **BBC, VOA, RFA, USAGM, AFN** | International broadcasters: BBC (United Kingdom), Voice of America (VOA) and Radio Free Asia (RFA), both under the US Agency for Global Media (USAGM), and AFN (American Forces Network, US military radio). |
| **Bit rate (kbit/s)** · German: Bitrate | Amount of data per second, here for the audio of a DRM station. More kbit/s means better sound; DRM on shortwave mostly uses 12–24 kbit/s. |
| **DAB+** | Digital radio in VHF Band III (174–230 MHz). Several programs are transmitted together in a “multiplex”. |
| **DATV** | Digital amateur television, e.g. via the wideband transponder of QO-100. |
| **DLS** | Dynamic Label Segment: scrolling text (title, artist, info) in DAB+. |
| **Dream** | Free program that decodes DRM signals. An adapted version is built into many KiwiSDRs (extension “DRM”); Weltempfänger has the decoding done there. |
| **DRM** | Digital Radio Mondiale: digital broadcasting on longwave, medium wave and shortwave with almost FM quality. |
| **DRM mode (A–D)** · German: DRM-Modus (A–D) | Robustness level of a DRM station: A for local coverage, B for typical shortwave, C and D for very difficult propagation. The more robust, the less data fits in. |
| **DVB-T2, DVB-S2** | Digital television via antenna (T = terrestrial) or satellite (S). DVB-T2 is partly encrypted in Germany and hardly decodable with an SDR. |
| **FAC, SDC, MSC** | The three data channels of a DRM signal: FAC (fast basic information), SDC (station name, program description), MSC (the actual audio and text). The decoder decodes them in this order. |
| **FTA (Free-to-Air)** | Unencrypted television and radio programs. |
| **LPAM** | Low Power AM: medium wave stations with very low power, e.g. for hobby and local stations in the Netherlands. |
| **MER** | Modulation Error Ratio: how precisely the received data points lie at their target positions, in dB. High values (above about 15 dB) mean clean DRM reception; similar to SNR. |
| **OFDM** | Transmission method in which the data is spread across a large number of closely spaced individual carriers. This makes echoes and fading less disruptive; used by DRM, DAB+, Wi-Fi and DVB-T2. |
| **QAM (16-QAM, 64-QAM)** | Way of packing several bits at once into the amplitude and phase of a carrier. 64-QAM carries more data than 16-QAM but needs a better signal. |
| **RDS** | Radio Data System: additional data in the FM signal such as station name, scrolling text and traffic announcement flag (TA). AF stands for alternative frequencies of the same program. |

## Aviation

| Term | Explanation |
|------|--------------|
| **ACARS** | Short message system between aircraft and ground station, on VHF (around 131 MHz) and via satellite. |
| **ADS-B** | Automatic Dependent Surveillance – Broadcast: aircraft independently transmit their identifier, position, altitude and speed on 1,090 MHz. This lets you run your own live flight map. |
| **AIRAC** | Fixed 28-day cycle in which aviation data (frequencies, beacons) is updated worldwide. |
| **ATIS** | Automatic airport announcement in a continuous loop: weather, active runway, notices. |
| **DFS** | Deutsche Flugsicherung (German air navigation service provider). |
| **Feeder (ADS-B)** | Add-on program that passes the aircraft data you receive yourself on to an aggregation service such as adsb.lol, airplanes.live, ADS-B Exchange or Flightradar24. |
| **FLARM** | Collision warning system for gliders and light aircraft (868 MHz). |
| **HFDL** | HF Data Link: ACARS messages over shortwave, for flights over oceans. |
| **HFGCS** | Shortwave radio network of the US military. |
| **ILS** | Instrument Landing System: radio signals that guide aircraft onto the runway during approach. |
| **JAERO** | Program that decodes ACARS messages from Inmarsat satellites (Classic Aero). |
| **MLAT** | Multilateration: locating aircraft that do not transmit a position. Several receivers compare the arrival times of the signal for this. |
| **NAT-HF** | Shortwave voice radio for flights over the North Atlantic, e.g. Shanwick Radio (Shannon/Prestwick). |
| **Navaids** · German: Funknavigationshilfen | Radio navigation aids for aviation such as NDB, VOR and ILS. The OurAirports file navaids.csv lists them worldwide. |
| **NDB** | Non-directional beacon on longwave or medium wave. It transmits its identifier in Morse code, e.g. “FHA” for Friedrichshafen on 473 kHz. The plain-text bar recognizes such identifiers on the tuned frequency. |
| **Remote ID, DroneID** · German: Remote ID, DroneID (Drohnen) | Mandatory identification of drones: they broadcast their registration number, their own position and the pilot's position (in the EU via Wi-Fi or Bluetooth Low Energy, BLE). DroneID is DJI's proprietary variant. |
| **SITA, ARINC** | Operators of the worldwide aviation data radio networks that carry e.g. ACARS and VDL2 messages. |
| **SSR** | Secondary surveillance radar: ground stations interrogate aircraft on 1,030 MHz, which reply on 1,090 MHz (Mode S). |
| **UAT** | US variant of ADS-B on 978 MHz. |
| **VDL2 (VDL-M2)** | VHF Data Link Mode 2: faster successor to ACARS on VHF. |
| **VOLMET** | Broadcast of aviation weather reports, e.g. on shortwave from Shannon (Ireland). |
| **VOR** | VHF omnidirectional range (108–118 MHz) for aircraft navigation. |

## Maritime

| Term | Explanation |
|------|--------------|
| **AIS** | Automatic Identification System: ships transmit their name, position, course and destination on 161.975 and 162.025 MHz. This lets you run your own ship map. |
| **DGPS** | Differential GPS: correction data that improves GPS accuracy, formerly sent via longwave/medium wave beacons. |
| **DSC** | Digital Selective Calling in marine radio, used among other things for distress alerts. |
| **EGC, STD-C (Inmarsat-C), SafetyNET** | Safety messages for shipping via Inmarsat satellites. SafetyNET is the service that distributes NAVAREA and METAREA warnings this way. |
| **Loran-C, eLoran** | Radio navigation with longwave pulses around 100 kHz from the time before GPS. Loran-C has been switched off in Western Europe since the end of 2015. eLoran is a modernized version that is being tested as a backup for GNSS outages. |
| **Marine channel 16** · German: Seefunkkanal 16 | Calling and distress channel in marine radio on 156.800 MHz. |
| **NAVAREA, METAREA** | Worldwide sea areas for which navigation and weather warnings respectively are issued. |
| **NAVTEX** | Navigation and weather warnings for ships as teleprinter messages on 518 kHz (English) and 490 kHz (national language). |

## Weather, Satellites and Navigation

| Term | Explanation |
|------|--------------|
| **Alpha (RSDN-20)** | Russian very-low-frequency (VLF) navigation system with transmitters around 11.9–14.9 kHz. |
| **AMSAT-DL** | German association for amateur radio satellites. It operates the ground station of QO-100. |
| **APT** | Analog image format of the American NOAA weather satellites on 137 MHz. Discontinued in 2025. |
| **Beaufort (wind force)** · German: Beaufort (Windstärke) | Scale for wind force from 0 (calm) to 12 (hurricane). In marine weather reports, “E 3-4” means wind from the east at force 3 to 4 Beaufort (gentle to moderate breeze). |
| **CubeSat** · German: Cubesat | Small satellite built from cube-shaped modules with 10 cm edges, often built by universities and radio amateurs. Many transmit in the 70 cm amateur radio band (435–438 MHz). |
| **Data services (SatNOGS, SondeHub, adsb.lol)** · German: Datendienste (SatNOGS, SondeHub, adsb.lol) | Internet services that collect decoded data from many hobby receiving stations: SatNOGS for satellites, SondeHub for radiosondes, adsb.lol for aircraft. No audio, but positions and data. |
| **DWD** | Deutscher Wetterdienst (German Weather Service). |
| **EKU** | EUMETCast Key Unit: USB key required to receive EUMETCast. |
| **EUMETSAT, EUMETCast** | European organization for weather satellites (Meteosat, MTG, Metop). EUMETCast distributes their data via ordinary satellite TV (DVB-S2). A license and an EKU are required, and for the High Volume Service (HVS) a dish of 1.2–1.8 m. |
| **Fix (GNSS)** | Successful position determination by a satellite navigation receiver. |
| **Geostationary** · German: Geostationär | Satellite at an altitude of around 36,000 km above the equator that appears stationary in the sky as seen from Earth. A fixed dish is sufficient (e.g. Meteosat, QO-100, TV satellites). |
| **GNSS** | Global Navigation Satellite System: umbrella term for satellite navigation. It includes GPS (USA), Galileo (EU), GLONASS (Russia) and BeiDou (China). L1/E1 and L5/E5a are their frequency bands. |
| **GOES, MTSAT/Himawari, FengYun** | Weather satellites of the USA, Japan and China. |
| **H1 line (21 cm line)** · German: H1-Linie (21-cm-Linie) | Natural radio emission of hydrogen in the Milky Way at 1,420.4 MHz. Hobby radio astronomers receive it with a dish and LNA. |
| **hPa (hectopascal)** · German: Hektopascal | Unit of air pressure. On weather maps, “850 hPa” denotes the altitude at which the air pressure is 850 hPa (about 1.5 km). |
| **HRIT, LRIT** | Image services of geostationary weather satellites in high and low resolution respectively. |
| **HRPT, AHRPT** | High-resolution weather images from orbiting satellites in the L band (around 1.7 GHz). AHRPT is the variant of the European Metop satellites. You need a tracking dish or antenna. |
| **Inmarsat** | Operator of geostationary communication satellites for shipping and aviation in the L band (now part of Viasat), e.g. Alphasat at 25° east. |
| **Iridium** | Satellite network for telephone and data with many orbiting satellites (downlink 1,618–1,626.5 MHz). Calls and messages are private and must not be listened to. |
| **ISS** | International Space Station. It occasionally transmits SSTV images and APRS. |
| **LRPT** | Digital image format of the Russian Meteor-M weather satellites on 137 MHz. For hobby reception it replaces the switched-off APT. |
| **Meteor-M N2-3, N2-4** | Active Russian weather satellites that transmit images in LRPT format. |
| **Metop-B/C** | European orbiting weather satellites (AHRPT in the L band). |
| **MTG, Meteosat** | European geostationary weather satellites (MTG = Meteosat Third Generation). |
| **NOAA-15/18/19 (POES)** | American orbiting weather satellites (Polar Operational Environmental Satellites). Their transmissions have been switched off since 2025. |
| **Orbiting satellite (LEO)** · German: Umlaufender Satellit (LEO) | Satellite in low Earth orbit that passes over your location several times a day for about 10–15 minutes each. Reception has to be scheduled. |
| **OSCAR** | General name for amateur radio satellites. |
| **QO-100 (Es'hail-2)** | Geostationary amateur radio satellite at 25.9° east, receivable throughout Europe with a small satellite dish. Downlink around 10.489 GHz. |
| **Radiosonde (RS41)** | Small transmitter on a weather balloon that radios temperature, humidity, wind and position (around 400–406 MHz). The data can be received freely, and landed sondes can be tracked down. |
| **Satcom** | Satellite communication, e.g. via Inmarsat in the L band. |
| **SatNOGS** | Worldwide network of volunteer ground stations that records satellite signals and stores them with free access. It also shows which satellites are currently transmitting. |
| **SondeHub** | Internet service that collects radiosonde data from many receiving stations and shows it on a map. |
| **SST (Sea Surface Temperature)** | Water temperature at the sea surface. Appears in DWD marine weather reports, e.g. “SST: 20 C” = 20 degrees Celsius. |
| **WMO** | World Meteorological Organization. |

## Hardware and Antennas

| Term | Explanation |
|------|--------------|
| **ADC, bit depth** · German: ADC, Bit-Tiefe | The analog-to-digital converter turns the antenna signal into numbers. More bits (14–16 instead of 8) means that strong and weak stations are processed cleanly at the same time. This is important on shortwave. |
| **Band-stop filter (FM band-stop filter)** · German: Bandsperre (FM-Bandsperre) | Filter that blocks the FM broadcast range (88–108 MHz) so that the strong radio stations do not overload a sensitive stick. |
| **Coaxial cable** · German: Koaxialkabel | Shielded antenna cable with inner conductor and shield, connects antenna and receiver. The longer and thinner it is, the more signal is lost, especially at high frequencies. |
| **Collinear antenna** · German: Kollinearantenne | Vertical omnidirectional antenna with several elements stacked on top of each other, e.g. specifically for ADS-B on 1,090 MHz. |
| **Common-mode currents** · German: Mantelwellen | Interference currents that flow on the outside of the antenna cable's shield and carry interference from the house to the antenna. Remedy: ferrites or a common-mode choke. |
| **Direct sampling receiver** · German: Direktabtaster | SDR that digitizes the antenna signal directly without any intermediate step. Particularly good for 0–30 MHz. |
| **Discone** | Wideband omnidirectional antenna (about 25–1,300 MHz) that covers many VHF/UHF services with a single antenna. |
| **Ferrite, clip-on ferrite** · German: Ferrit, Klappferrit | Ring or hinged core made of magnetic material that is placed over a cable and dampens radio-frequency interference on the cable. |
| **HackRF (One/Pro)** | SDR for 1 MHz–6 GHz that can also transmit (not needed here). Good for ranges above 1.7 GHz. |
| **Helical antenna, horn antenna** · German: Helixantenne, Hornantenne | Directional antennas for high frequencies. The helical antenna is a wire wound in a screw shape (e.g. for Inmarsat in the L band), the horn antenna a funnel-shaped flared metal tube (e.g. for the H1 line). |
| **HF SDR** · German: HF-SDR | Abbreviation in this documentation for a high-quality shortwave receiver with a loop antenna, e.g. SDRplay RSPdx-R2, RSPduo, Airspy HF+ Discovery or KiwiSDR. |
| **KiwiSDR** | Shortwave SDR with a built-in web server, operated in the browser. |
| **LCD** | Liquid crystal display, as in pocket calculators or the gray-green display of 1980s radio scanners. |
| **LNA** | Low Noise Amplifier: low-noise preamplifier directly at the antenna. |
| **LNB, PLL-LNB** | Receiving head of a satellite dish that converts 10–12 GHz down to around 1 GHz so that an ordinary cable and SDR are sufficient. A PLL-LNB keeps the frequency very stable. This is necessary for QO-100. |
| **Log-periodic antenna** · German: Log-Periodic-Antenne | Directional antenna with many elements of different lengths that covers a very wide frequency range, e.g. 0.6–6.5 GHz. Must be pointed at the signal source. |
| **Loop (loop antenna)** · German: Rahmenantenne | Magnetic loop antenna for 0–30 MHz. It picks up considerably less interference from the house than a simple wire. Example: Wellbrook loop. |
| **LZ1AQ (AAA-1C)** | Amplifier for self-built active loop antennas (20 kHz–55 MHz) by the Bulgarian developer LZ1AQ. Together with a ring of aluminum or coax tubing, it makes a very good, low-noise loop. |
| **Main receiver** · German: Hauptempfänger | In this documentation, the central SDR (suggested: SDRplay RSPdx-R2) to which the antennas are connected and through which most frequencies are displayed and listened to. |
| **Mini-Whip** | Small active whip antenna for longwave, medium wave and shortwave. Inexpensive, but more susceptible to interference than a loop. |
| **MLA-30+** | Very inexpensive active loop antenna for 0–30 MHz. A good entry point, but noisier than high-quality loops such as the Wellbrook ALA1530 or the LNR Loop Pro. |
| **MS/s** | Megasamples per second: sample rate of an SDR. It determines how wide the frequency section visible at one time is. |
| **Overload** · German: Übersteuerung | A receiver gets signals that are too strong and then produces interference and spurious signals on other frequencies. |
| **Patch antenna** · German: Patchantenne | Flat, small antenna for the L band, e.g. for GNSS or Inmarsat. |
| **PCB (printed circuit board)** · German: Leiterplatte (PCB) | Circuit board. A log-periodic PCB antenna consists of conductor tracks on such a board. |
| **QFH, V-dipole** · German: QFH, V-Dipol | Antennas for weather satellites on 137 MHz. The QFH (quadrifilar helix) is more elaborate and better; the V-dipole is easy to build yourself. |
| **RFI, PLC** | RFI = Radio Frequency Interference, caused by power supplies, LED lamps or solar inverters. PLC (powerline, internet over the power line) particularly disturbs shortwave. |
| **RTL-SDR Blog V3, V4, V4L; R828D, R828S** | Versions of the most widespread RTL-SDR stick. R828D and R828S are the built-in tuner chips. The V4L is the successor of the V4. |
| **RTL-SDR, stick** | Very inexpensive USB receiver (approx. €30–50), originally a DVB-T TV stick with the Realtek chip RTL2832U. It receives about 24 MHz–1.7 GHz. In Weltempfänger, each permanent service (ADS-B, AIS …) gets its own stick. |
| **SDR** | Software Defined Radio: a small receiving device digitizes the radio signal, and software on the computer does everything else (tuning, demodulating, decoding, displaying). This allows one device to receive many different services; you only switch the software. This is the technical basis of Weltempfänger. |
| **SDRplay RSPdx-R2, RSPduo** | High-quality 14-bit SDRs for 1 kHz–2 GHz. The RSPduo has two receivers in one device. |
| **Spectrum analyzer** · German: Spektrumanalysator | Measuring instrument that displays the strength of the signals across frequency. Model for the laboratory design. |
| **TX, RX** | Radio operators' abbreviations for transmit/transmitter (TX) and receive/receiver (RX). The “TX branch” of an SDR is its transmitting section. |
| **USRP, ADALM-Pluto, Airspy, LimeSDR** | Other SDR devices or manufacturers in different price and performance classes. |

## Software and Computers

| Term | Explanation |
|------|--------------|
| **AES** | Advanced Encryption Standard: widespread encryption method. AES-encrypted contents cannot be read even when the signal is received. |
| **aiohttp** | Python library for web servers and internet connections. The Weltempfänger server is built with it; the start script installs it into `tools/venv` on first start. |
| **AIS-catcher** | Program for decoding ship data (AIS) with a map display. |
| **API** | Application programming interface through which programs talk to each other. |
| **%APPDATA%** | Folder for program settings in the Windows user profile. If the Weltempfänger folder is write-protected, the settings are stored in `%APPDATA%\Weltempfaenger`. |
| **apt, PPA** | apt is Ubuntu's package manager for installing programs. A PPA is an additional package source from a developer. |
| **Batch file (.bat)** · German: Batch-Datei | Text file with commands for the Windows Command Prompt; a double-click runs it. “Weltempfaenger starten.bat” starts the program. |
| **Bookmarks (PDF)** · German: Lesezeichen (PDF) | Outline that the PDF viewer shows at the side; a click jumps to the chapter or section. The bookmarks are created from the headings. |
| **Browser cache** · German: Browser-Zwischenspeicher (Cache) | The browser stores loaded files on the hard disk and reuses them next time without asking, to save time. After a program change you then still see the old version. Remedy: Ctrl + F5. Since program version 1.4, Weltempfänger prevents this itself. |
| **Character encoding (UTF-8)** · German: Zeichenkodierung (UTF-8) | Rule for how letters are stored as bytes. UTF-8 covers all characters including umlauts and symbols; under Windows the console is switched to it with `chcp 65001`. |
| **Clipboard** · German: Zwischenablage | The computer's storage for copied content. “⧉ Copy” puts the transcribed text there; with Ctrl + V it is pasted into another program. |
| **Commit** · German: Git-Stand | A saved state of all files in a Git repository with a short description. The publication script creates a new commit each time it runs. |
| **Cross-compiler (MinGW-w64)** | Compiler that builds programs for another system on Linux – here Windows programs (.exe) from C source code. |
| **CSS Grid** | Web page technique for arranging areas in a grid. Each Weltempfänger design uses it to define where each control sits. |
| **CSV** | Comma-separated values: simple text table, one line per entry, e.g. the EiBi schedule (sked-b26.csv) or navaids.csv. |
| **Ding dictionary** · German: Ding-Wörterbuch | Free German–English dictionary from TU Chemnitz (Chemnitz University of Technology, GPL license). The English–German translations of the plain-text bar in German mode come from it; in English mode it serves to recognize English words. |
| **DOM** | Document Object Model: the internal structure of a web page as a tree of elements. The tests check the order of the rows in the DOM and additionally their position on the screen. |
| **dumpvdl2** | Program that decodes VDL2 messages from aircraft. |
| **EiBi** | Freely available, regularly updated list of all shortwave broadcast schedules worldwide. |
| **elementFromPoint (click test)** | Browser function that tells which element lies on top at a given point of the screen – i.e. what a mouse click there would hit. The regular test `test_klickbar.py` asks it for the centre of every control: if another element (e.g. an output field) lies there, the button is visible but cannot be clicked. |
| **Embedded Python (embeddable package)** · German: Eingebettetes Python | Small Python edition from python.org that runs in a folder without installation. This means the Windows package needs no installed Python. |
| **F1 key** · German: F1-Taste | Opens the user manual directly in the program. |
| **Fair use** | Fair use of other people's receivers provided free of charge: only one connection, do not occupy slots permanently, respect time limits. |
| **FFTW** | “Fastest Fourier Transform in the West”: free computing library (GPL) that splits sounds into their frequencies very quickly. wsprd needs it. |
| **fldigi** | Free program for many digital modes (e.g. RTTY, PSK31, NAVTEX and weather fax) that decodes audio from the sound card. |
| **Fork** | Split-off, independently developed version of a free program, e.g. OpenWebRX+ as a fork of OpenWebRX. |
| **FrequencyWords** | Free word frequency lists for many languages (derived from movie subtitles, CC-BY-SA license). They show which words are common. This avoids rare chance matches when correcting misreads. |
| **ft8_lib** | Free program library (MIT license) by Kārlis Goba for decoding FT8 and FT4. The Weltempfänger server uses the decode_ft8 program from it. |
| **Git** | Version control: stores every state of a project so changes can be traced and shared. |
| **GitHub / GitHub Desktop** | GitHub is an internet platform for publishing Git repositories. GitHub Desktop is the program for uploading a repository without commands (“Publish repository”, later “Push origin”). |
| **GNSS-SDR** | Free program that evaluates satellite navigation signals (GPS, Galileo) from the raw data of an SDR all the way to a position fix. |
| **GPL, CC-BY-SA** | Free licenses: content may be used and passed on if the source is credited and the license is retained. |
| **GPL-3.0 (GNU General Public License, version 3)** | License of Weltempfänger: everyone may use, change and pass on the program, but must offer copies they pass on under GPL-3.0 again, with source code. |
| **gr-iridium** | Free program that decodes Iridium satellite signals. |
| **hackrf_sweep** | Program that scans the entire range 1 MHz–6 GHz with a HackRF in a few seconds and outputs an overview, but does not make anything audible. |
| **Highlight frame** · German: Leuchtrahmen | In Weltempfänger, the glowing border around the currently active button (band, service, mode, memory slot) and around the most recently used control group. |
| **Hover help (tooltip)** · German: Hover-Hilfe (Tooltip) | Small info box that appears when the mouse rests briefly over a control. In the Weltempfänger program it explains what happens when you press, turn or slide it. Can be switched off. |
| **HTML, CSS, JavaScript** | The three languages of web pages: HTML describes the content, CSS the appearance, JavaScript the behavior. The Weltempfänger interface is built with them. |
| **HTTP header (Cache-Control)** · German: HTTP-Header | Additional information that a web server sends along with each response. `Cache-Control: no-store` tells the browser not to keep a copy. |
| **HUD (head-up display)** · German: Head-up-Display | Display that overlays information on a main image, originally from aircraft cockpits. Model for design 11. |
| **Internet receivers (KiwiSDR, WebSDR, OpenWebRX)** · German: Internet-Empfänger | Receivers of other radio enthusiasts that can be operated and listened to free of charge via the browser or a program, without your own antenna. |
| **IP address** · German: IP-Adresse | Number under which a computer or connection can be reached on the internet. Some receivers limit the listening time per IP address. |
| **ISO image** · German: ISO-Abbild | File containing the complete content of an installation DVD, e.g. the Windows 10 installation medium for the virtual machine. |
| **JSON** | Simple text format for data (name–value pairs in curly braces). The settings file `programm/daten/einstellungen.json` is structured this way. |
| **kiwiclient** | Official Python program from the KiwiSDR developer that lets your own software retrieve audio, raw data and waterfall from KiwiSDR receivers on the internet. |
| **LAN, VPN, reverse proxy** · German: LAN, VPN, Reverse-Proxy | LAN is the home network. Via a VPN, the home network can be reached securely while on the move. A reverse proxy bundles several local web interfaces under one address. |
| **Language switch (🌐 EN / 🌐 DE)** · German: Sprachschalter | Button in the header that switches the interface between German and English. It shows the other language. |
| **Leaflet** | Free JavaScript library for interactive maps in the browser. Weltempfänger uses it to draw the world map of receivers and the maps for FT8, FT4, WSPR and NCDXF beacons. |
| **localhost:8080** | Address of a program on your own computer. “localhost” is your own computer, 8080 the number of the access point (port). Only reachable from your own computer. |
| **Material Design / Flat Design** | Design style of apps and websites from about 2013: flat surfaces, strong colors, cards with a slight shadow. Model for the former design “Flat/Material” (removed; now 27 designs). |
| **Morse similarity search** · German: Morse-Ähnlichkeitssuche | Method used by the plain-text bar: an unknown word is converted back into dots and dashes and compared with known words. The same dot-dash sequence with differently placed character boundaries, or exactly one differing dot/dash, produces the hint “maybe …”. Only an unambiguous match is reported. |
| **MQTT** | Lightweight messaging protocol, used e.g. by rtl_433 to pass sensor values on to home automation. |
| **NTP (time synchronization)** · German: Zeitsynchronisierung | Network Time Protocol: method by which the computer sets its clock over the internet to within fractions of a second. Called “automatic date & time” in Ubuntu. FT8, FT4, WSPR and the NCDXF beacons need an accurate clock. |
| **numpy** | Python library for fast calculations with long series of numbers. The Weltempfänger server needs it for signal processing; the start script installs it together with aiohttp. |
| **OCR (text recognition)** · German: Texterkennung (OCR) | Optical Character Recognition: a program (here tesseract) reads text from an image. The PDF check uses it to check screenshots for the wrong language and for personal data. |
| **OpenStreetMap** | Free world map created by volunteers. Provides the map tiles for receiver selection and the signal type maps; without a connection to it, the map stays gray. |
| **OpenWebRX+** | Web-based SDR interface: you operate the receiver in the browser with waterfall, tuning and built-in decoders. Planned core for later continuous operation with your own hardware. |
| **OurAirports** | Free, public-domain database of all airfields and radio beacons worldwide. Provides the 6,746 NDB identifiers for the plain-text bar. |
| **pandoc** | Program that generates the website from the text sources of this documentation. Located in the project folder under `tools/`. |
| **PID (process ID)** · German: Prozessnummer | Number under which Linux manages a running program. Weltempfänger reports its PID under `/api/info`; this allows the start script to stop an old version that is still running. |
| **Plain-text bar** · German: Klartext-Leiste | Area next to the Morse decoder that explains the transcribed Morse text offline in plain language. In English mode it is called “Plain text (English)” and explains abbreviations, Q codes, callsigns with country, numbers etc. in English (English words are not translated, German words get a short English meaning or “German word”); in German mode it is called “Klartext (Deutsch)” and translates into German. |
| **Playwright** | Tool that controls a browser automatically. It is used to test the program and to take the screenshots for the documentation. |
| **PNG** | Lossless image format. Weather maps and SSTV images are saved as PNG files in the Downloads folder with “💾 Save”. |
| **Port** | Number under which a program can be reached on a computer, e.g. 8080 for Weltempfänger and 8070 for the project website. Only one program can use a port at a time; otherwise the error “address already in use” appears. |
| **Python** | Widespread programming language. The Weltempfänger server is written in it. |
| **radiosonde_auto_rx** | Program that automatically finds and decodes weather balloon sondes and shows them on a map. |
| **README, LICENSE** | Standard files in a repository: README describes the project and is shown by GitHub on the start page of the repository (README.md English, README.de.md German), LICENSE contains the license text (here GPL-3.0). |
| **readsb, tar1090** | Programs for ADS-B: readsb decodes the aircraft signals, tar1090 shows them on a live map in the browser. |
| **Receiverbook** | Directory of public OpenWebRX receivers worldwide (receiverbook.de), sorted by location and frequency range. |
| **Redirect** · German: Weiterleitung (Redirect) | The server replies “look at this other address”, and the browser goes there by itself, e.g. from /doku to /doku/. |
| **redsea** | Program that decodes the RDS data of FM stations. |
| **Repository (repo)** | Project folder under Git version control, here `github/Weltempfaenger/`. |
| **rtl_433** | Program that decodes signals from wireless sensors on 433/868 MHz (weather stations, thermometers, tire pressure sensors). |
| **SatDump** | Program for receiving and decoding weather satellite images (Meteor, Metop and others). |
| **SDR++, SDRangel** | All-round programs for operating an SDR on the computer, with waterfall and many demodulators. |
| **Skeuomorphism** · German: Skeuomorphismus | Design style in which software imitates real objects (leather, brushed metal, glass buttons), widespread around 2005–2012. Model for design 25. |
| **SmartScreen** | Windows protection feature: warns about programs from the internet that are not signed with a purchased certificate. “More info” → “Run anyway”. |
| **SoapySDR, librtlsdr** | Driver layers through which programs access the SDR hardware. |
| **SpyServer** | Server program that provides a receiver's raw data over the internet. Public SpyServers can be used under Linux with SDR++. |
| **Start script** · German: Startskript | Small command file that starts a program with all preparations. For Weltempfänger it is `weltempfaenger_starten.sh`: it sets up Python if necessary, checks the port, asks what to do if a version is already running, and opens the browser. |
| **systemd** | Ubuntu's service manager: it starts programs automatically in the background and keeps them running. |
| **Tagged PDF (tags)** · German: Tags (getaggtes PDF) | Invisible marking of the structure of a PDF file (heading, paragraph, table, image with description). Read-aloud tools and screen readers need it to render the PDF correctly. |
| **Terminal** | Window in which you type commands (Ubuntu: Ctrl + Alt + T). The Weltempfänger server runs in a terminal until you press Ctrl + C there. |
| **Test suite** · German: Testsuite | Collection of automated tests that can be rerun at any time (here in `tools/tests`). This checks that a change has not broken anything. |
| **THIRD_PARTY_NOTICES** | File in the repository listing every third-party component with author, license and source. |
| **Time limit, inactivity limit** · German: Zeitlimit, Inaktivitätsgrenze | Many KiwiSDR operators disconnect listeners after a period without any operation (usually 30 minutes) or limit the listening time per day so that others get a turn. Marked with ⏳ in the program. Only a change of frequency, mode or zoom counts as operation (DK0TE: 30 minutes). |
| **Traceback** | Long Python error output with all program lines that were running at the time. Useful for developers, confusing for users; the start scripts show short messages instead (in German or English, depending on the system language). |
| **venv (Python environment)** · German: Python-Umgebung | Separate folder containing Python and all additional packages of a project (here `tools/venv`), kept apart from the rest of the system. This way programs do not interfere with each other. |
| **Virtual machine (VM), QEMU/KVM** · German: Virtuelle Maschine | A complete computer running as a program on your own computer (QEMU, accelerated by KVM). A fresh Windows 10 Home ran in it for testing, isolated from the real system. |
| **WAV** | Common, uncompressed audio format. Recordings can be played with any audio program. |
| **WCAG contrast** · German: WCAG-Kontrast | Web accessibility rule: text must stand out from the background in brightness by a ratio of at least 4.5 : 1 (large text 3 : 1). All designs were checked against it. |
| **Web app** · German: Web-App | Program whose interface runs in the browser. For Weltempfänger, a small server runs on your own computer for this purpose. |
| **Web Audio API** | Browser interface for playing and processing audio. Weltempfänger uses it to play the received audio. |
| **WebSDR** | Older technology for internet receivers in which many users listen to one receiver in the browser at the same time, e.g. the WebSDR of the University of Twente (websdr.org). |
| **WebSocket** | Permanent two-way connection between browser and server, through which audio and waterfall data flow continuously. |
| **welle.io** | Program for receiving DAB+ digital radio. |
| **Wine** | Re-implementation of the Windows interfaces on Linux that lets some Windows programs run. Suitable for Weltempfänger only as a pre-test (numpy does not run in it). |
| **WSJT-X** | Program for the digital amateur radio modes FT8 and WSPR. |
| **wsprd** | The WSPR decoder from WSJT-X (GPL license). The Weltempfänger server passes it an audio recording every 2 minutes. |
| **xdg-open** | Linux command that opens a file or web address with the default program, e.g. the browser. |
| **ZIP file** · German: ZIP-Datei | Compressed archive that bundles many files into one. The Windows package is distributed this way and must be extracted before starting. |

## Further Signal Types and Their Decoding

Terms from the decoding of RTTY, NAVTEX, PSK31, DCF77, NCDXF beacons, weather fax and SSTV (program version 1.5), plus terms from versions 1.5.3–1.5.8: connection to receivers (third-party programs), zooming in the waterfall, tuning wheel and improved Morse detection.

| Term | Explanation |
|------|--------------|
| **AFC (automatic frequency control)** · German: automatische Frequenznachführung | The decoder itself follows small deviations in pitch, so you do not have to tune to the exact hertz. |
| **Alternating transmissions** · German: Wechselverkehr | Two stations transmit in turn, often at slightly different pitches; the decoder follows whichever one is transmitting. |
| **Amplitude dip (amplitude keying)** · German: Absenkung (Amplitudentastung) | The DCF77 carrier becomes briefly quieter at the start of every second: 0.1 s means 0, 0.2 s means 1. |
| **B1B2B3B4** | The four-character NAVTEX identifier after ZCZC: transmitter identification letter, message type (A navigational warning, B meteorological warning, D search and rescue, E weather forecast …) and serial number (00 = important, always printed). |
| **Baud (Bd)** | Number of signal steps per second. 50 baud means each step lasts 20 milliseconds. PSK31 has 31.25 baud, NAVTEX 100 baud. |
| **Baudot code (ITA2)** · German: Baudot-Code (ITA2) | Old teleprinter code with 5 steps per character. This gives only 32 characters; digits and punctuation are reached via a shift. |
| **Birdie (spurious signal)** · German: Störlinie (Birdie) | A constant whistle generated within the receiver itself that looks like a signal. |
| **Bit order (LSB first)** · German: Bitreihenfolge (LSB zuerst) | Indicates whether a character is sent starting with the lowest or the highest bit. NAVTEX sends the lowest first. |
| **Bit slip** · German: Bitschlupf | The receive clock slips by a whole bit. Without correction, all subsequent characters are assembled incorrectly. |
| **Carrier** · German: Träger | The constant base tone of a transmitter, which the information modifies, e.g. by making it briefly quieter. |
| **CCIR 476 code** · German: CCIR-476-Code | 7-step SITOR code in which every valid character has exactly 4 ones. This makes corrupted characters detectable. |
| **CET / CEST** · German: MEZ / MESZ | Central European (winter) Time = UTC + 1 hour, summer time = UTC + 2 hours. |
| **Character error rate (CER)** · German: Zeichenfehlerrate (CER) | Proportion of letters read incorrectly, additionally or not at all, compared with the known reference text. |
| **Character timing (flywheel)** · German: Zeichentakt (Schwungrad) | The decoder remembers the regular timing of a transmission and uses it to bridge short disturbances. |
| **Color difference (YUV)** · German: Farbdifferenz (YUV) | Instead of red, green and blue, brightness and two color differences are transmitted. This is how the SSTV modes Robot and PD work. |
| **Contest exchange / serial number** · German: Contest-Austausch / Seriennummer | In a contest, the report (usually 5NN) and a running number of the contact are exchanged. |
| **Crosshair / tuning line** · German: Fadenkreuz / Abstimmstrich | The dashed line under the mouse pointer shows the frequency at that point. The red line is the tuned frequency; you can drag it with the mouse. |
| **Cut numbers** · German: Abgekürzte Ziffern (Cut Numbers) | In contests, letters stand for digits, e.g. T = 0, N = 9, A = 1, E = 5. |
| **DCF77** | Longwave time signal station in Mainflingen near Frankfurt (77.5 kHz), to which radio-controlled clocks in Europe set themselves. |
| **Detuning** · German: Verstimmung | Deviation of the tuned receive frequency. With fax and SSTV it shifts the brightness levels. The program compensates for small values itself. |
| **Dot-dash sequence** · German: Punkt-Strich-Folge | The Morse characters of a word without letter boundaries; if a boundary slips, “YP5A”, for example, becomes “NMP5A” with the same sequence. |
| **False alarm** · German: Fehlalarm | The decoder “reads” text from something that is not Morse at all, e.g. from noise or other signal types. |
| **FEC (forward error correction)** · German: Vorwärts-Fehlerkorrektur | The transmitter sends additional information (with NAVTEX, every character twice) so that the receiver can correct errors itself. |
| **Hand keying** · German: Handtastung | Sending Morse by hand with a mechanical key; dot and dash lengths are more irregular than with an electronic keyer. |
| **Identification letter (NAVTEX)** · German: Kennbuchstabe (NAVTEX) | Letter A–X that identifies the transmitter and at the same time determines its fixed 10-minute transmission times every 4 hours. Pinneberg has “S” (518 kHz, 03:00, 07:00, 11:00, 15:00 … UTC). |
| **Interfering carrier (steady carrier)** · German: Störträger (Dauerträger) | A constant tone without pauses, e.g. from a device; it contains no Morse characters. |
| **IOC (Index of Cooperation)** | Figure for the image resolution across the line. At 576 the map is 1,809 pixels wide, at 288 half as wide. |
| **Latency** · German: Laufzeit (Latenz) | How long the audio takes to travel from the receiver over the internet to the browser, usually a few tenths of a second. It is also contained in the “PC clock offset” for DCF77. |
| **Leap second** · German: Schaltsekunde | A rarely inserted extra second that adjusts the time to the Earth's rotation. DCF77 announces it in advance. |
| **Letters/figures shift (LTRS/FIGS)** · German: Buchstaben-/Ziffernumschaltung (LTRS/FIGS) | Two control characters in RTTY. They determine whether the following codes are read as letters or as digits and punctuation. |
| **Lines per minute (lpm)** · German: Zeilen pro Minute (lpm) | How many image lines are transmitted per minute. For weather fax usually 120, i.e. two lines per second. |
| **Mark / space** | The two tones of a teleprinter signal. Mark stands for “1” (and idle), space for “0”. |
| **Martin / Scottie / Robot / PD** | Names of common SSTV modes that differ in line duration, image size and color transmission. |
| **Minute marker** · German: Minutenmarke | In second 59 the dip is missing. This tells the clock that a new minute is about to begin. |
| **Narrow filter (Hann window)** · German: Schmales Filter (Hann-Fenster) | Computational magnifying glass that lets through only about 75 Hz around a pitch, so that neighboring stations and noise hardly interfere. |
| **Parity (check bit)** · German: Parität (Prüfbit) | An additional bit that allows transmission errors to be detected. |
| **Phase jump** · German: Phasensprung | The tone's oscillation abruptly jumps by half a wave without any change in volume or pitch. |
| **Phasing signal** · German: Phasing-Signal | Uniform lead-in pattern before a NAVTEX or fax transmission, which the receiver uses to lock onto the timing. |
| **Polarity (normal/reversed)** · German: Polarität (normal/umgekehrt) | Indicates whether the higher or the lower tone means “mark”. Some transmitters, including the DWD, send “reversed”. The program detects this itself. |
| **ppm (parts per million)** | Millionths. A deviation of 50 ppm means the clock is off by 0.005%. That is already enough to make a fax image visibly skewed. |
| **Propagation (band “open”)** · German: Ausbreitung (Band „offen“) | Whether shortwave is currently reaching a particular area via the ionosphere. The NCDXF beacons show this at a glance. |
| **PSK31 / BPSK** | Radio amateurs' keyboard-to-keyboard mode: 31.25 times per second, a quiet tone either continues unchanged or flips its oscillation. The bits are made from these flips. |
| **Quality (of a word)** · German: Güte (eines Wortes) | Measure of how clearly the characters of a word stood out above the noise and how evenly they were keyed; uncertain words are not displayed. |
| **Quality (PSK)** · German: Güte (PSK) | How clean the phase jumps are. Only at high quality is a signal considered genuine PSK31 and text displayed. |
| **Selective fading** · German: Selektiver Schwund | Shortwave effect in which one of the two tones temporarily becomes much quieter than the other. |
| **Shift** | Spacing between mark and space tones in hertz, e.g. 170 Hz for radio amateurs or 450 Hz for the Deutscher Wetterdienst. |
| **Signal level tracking (ATC)** · German: Pegelnachführung (ATC) | The decoder continuously tracks the volume of each tone and gives more weight to the clearer one. |
| **Slant correction** · German: Schrägkorrektur (Slant) | Compensation for the fact that the clocks of transmitter and receiver run at minimally different rates, which would otherwise make the image slanted. |
| **Soft decision** · German: Weiche Entscheidung | The receiver remembers how certain each bit was and chooses the character that fits best overall, instead of making a hard guess for each bit individually. |
| **SSTV (Slow Scan Television)** | Radio amateurs' method of transmitting still images as a sequence of tones. One image takes about half a minute to four minutes, usually on 14,230 kHz. |
| **Start and stop bits** · German: Start- und Stoppbit | A start step announces each teleprinter character, 1 to 1.5 stop steps complete it. This lets the receiver find the beginning of a character. |
| **Start tone / stop tone** · German: Startton / Stoppton | Rapid black-white switching at 300 Hz (or 675 Hz) before and 450 Hz after a map, so that the receiving device knows when a map begins and ends. |
| **Subcarrier / FM demodulation** · German: Unterträger / FM-Demodulation | The brightness is contained in the pitch of a tone (1,500 Hz black to 2,300 Hz white). The demodulation continuously measures this pitch. |
| **Sync pulse** · German: Synchronimpuls | Short low tone (1,200 Hz) at the beginning of each SSTV line, which the receiver uses to align itself. |
| **Third-party program (ext_api)** · German: Fremdprogramm (ext_api) | Any program that connects to a KiwiSDR without using its own web page, including Weltempfänger. The operator decides how many of them may listen at the same time (0 = none). |
| **Thumbwheel (knurled wheel)** · German: Rändelrad (Daumenrad) | A horizontal wheel with fine grooves (knurling) that you turn sideways with your thumb or, here, with the mouse. Familiar from handheld radios and measuring instruments. |
| **Time diversity (DX/RX)** · German: Zeitdiversität (DX/RX) | Every NAVTEX character arrives twice, a few characters apart, so that a short burst of interference does not hit both copies. |
| **Track (Morse)** · German: Spur (Morse) | A single Morse tone within the audio filter that the decoder follows and evaluates separately from the others. |
| **USOS** | “Unshift on Space”: automatic switch back to letters after each space, as some amateur radio programs do. |
| **Varicode** | The character table of PSK31: frequent letters such as “e” have short bit sequences, rare ones long sequences; “00” separates the characters. |
| **VIS code** · German: VIS-Kennung | Short tone sequence before each SSTV image whose bits indicate the image mode, so that the receiver sets it automatically. |
| **Weather fax (HF fax, WEFAX)** · German: Wetterfax (HF-Fax, WEFAX) | Weather maps that are transmitted as an audio signal over shortwave and reassembled into an image line by line. The DWD transmits from Pinneberg on 3,855, 7,880 and 13,882.5 kHz. |
| **ZCZC / NNNN** | Start and end identifiers of every NAVTEX message. |
| **Zoom level** · German: Zoomstufe | How much the waterfall is magnified. Level 0 shows 0–30 MHz; each level halves the width. The highest level depends on the receiver (e.g. 11 = 14.6 kHz, 14 = about 2 kHz). |

## Law, Authorities and Organizations

| Term | Explanation |
|------|--------------|
| **BDXC** | British DX Club. Among other things, it publishes regularly updated shortwave broadcast schedules. |
| **BNetzA** | Bundesnetzagentur (Federal Network Agency): responsible for frequencies and radio regulations in Germany. |
| **BOS, BDBOS** | Behörden und Organisationen mit Sicherheitsaufgaben (authorities and organizations with security tasks): police, fire departments, rescue services, THW (Federal Agency for Technical Relief). Listening to their radio traffic is prohibited. The BDBOS operates the digital BOS radio network. |
| **DARC** | Deutscher Amateur-Radio-Club (German Amateur Radio Club). |
| **DECT, GSM-R, mobile networks** · German: DECT, GSM-R, Mobilfunk | Cordless phones, railway radio and cellular networks. This is private or non-public communication; listening in is off limits. |
| **DK0TE** | Amateur radio club station of the Baden-Wuerttemberg Cooperative State University (DHBW) in Friedrichshafen. Operates public internet receivers (KiwiSDR and WebSDR). |
| **Gray area** · German: Grauzone | Label in the selection list: the legal classification is not clearly settled. Recommendation: do not use actively. |
| **HFCC** | Body in which international shortwave broadcasters coordinate their frequencies. |
| **IARU** | International Amateur Radio Union, umbrella organization of amateur radio associations. |
| **ITU, WRC** | The International Telecommunication Union (UN) regulates the worldwide allocation of frequencies at World Radiocommunication Conferences (WRC). The number after it is the year, e.g. WRC-31. |
| **PTB** | Physikalisch-Technische Bundesanstalt (Germany's national metrology institute). It is responsible for legal time and the DCF77 time signal station. |
| **TDDDG (formerly TTDSG), TKG** | German telecommunications laws (TDDDG: Telecommunications Digital Services Data Protection Act; TKG: Telecommunications Act). § 5 TDDDG prohibits listening to messages that are not intended for the general public, an unspecified group of people or radio amateurs. § 27 TDDDG makes violations a criminal offense. |
| **TDF** | Télédiffusion de France: French transmitter network operator, among other things for the time signal station ALS162 and the shortwave transmitters in Issoudun. |
| **USAGM** | U.S. Agency for Global Media: US agency responsible for the international broadcasters Voice of America (VOA) and Radio Free Asia (RFA). |

## Labels and Terms Used in This Documentation

| Term | Explanation |
|------|--------------|
| **B26 (broadcast season)** · German: Sendesaison | Shortwave broadcasters change their schedules twice a year when the clocks change. A stands for summer, B for winter, the number for the year. B26 is valid from 2026-10-25 to 2027-03-27. |
| **Choose station … (quick select)** · German: Sender wählen … (Schnellwahl) | List of known stations for a signal type under “Decoding”. One click sets frequency, mode and filter to match. |
| **Daily limit** · German: Tageslimit | Maximum listening time per day and internet address set by some receiver operators (e.g. 60 minutes). Once it is reached, Weltempfänger switches to a different receiver. |
| **Decoding (control panel)** · German: Auswertung (Bedienfeld) | Selection list at the top of the side panel. It determines which signal type is read automatically: Morse with plain text or one of the eleven other signal types. |
| **discontinued** · German: eingestellt | Marks services that no longer transmit. The date is given in the shutdown table. |
| **Fallback receiver** · German: Ausweichempfänger | Receiver to which Weltempfänger automatically switches when the selected one is full or has reached its daily limit: the nearest free one that covers the frequency and allows third-party programs. |
| **Garbled text** · German: Zeichensalat | Colloquial term for meaningless character sequences from a decoder, usually because several signals are in the filter at the same time or the signal is too weak. |
| **Keep listening** · German: Weiterhören | Button in the notice bar after a disconnection due to inactivity: reconnects with one click, with the same frequency, mode and bandwidth. |
| **Notice bar** · German: Hinweisleiste | Bar that appears at the top center when needed: warning about the inactivity limit, reconnecting, switching to a fallback. Contains suitable buttons such as “I'm still listening” or “▶ Keep listening”. |
| **RW** | Referenzwert (reference value): a value often cited in specialist sources but not re-verified in this research. Check against a current list before use. In the program's station lists such entries are marked “(unverified)”. |
| **Section (Morse bar)** · German: Abschnitt (Morse-Leiste) | Group of related words in the Morse and plain-text bar, marked by a line with ▲, time and frequency. A new section begins when the frequency or mode changes and after a transmission pause of more than 4 seconds. |
| **Short name (design)** · German: Kurzname (Design) | Short identifier of a design, e.g. `rack` for no. 26. With `http://localhost:8080/?design=rack` you open the program directly in this design. |
| **Status bar** · German: Statuszeile | Bottom line of the program. On the left the most recent message (red for errors), on the right the warning about the inactivity limit. |
| **Status light** · German: Statusleuchte | Colored dot next to the receiver name or in the side panel: gray = off, yellow = connecting or searching, green = connected or detected, red = error. |
| **Tokens** | Measure of the amount of text that the AI (Claude) reads and writes. Listed in the work log as a measure of the effort of a task. |
| **UTC** | Coordinated Universal Time. All broadcast times are given internationally in UTC. German winter time = UTC + 1 hour, summer time = UTC + 2 hours. |
| **Weltempfänger** | Originally a radio that receives longwave, medium wave and shortwave in addition to FM, and thus stations from all over the world (literally “world receiver”). In this project, an SDR-based system that makes as many radio services as possible audible or visible. |
