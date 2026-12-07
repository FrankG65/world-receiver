# Third-party components and data / Fremdbestandteile und Daten

Weltempfänger itself is licensed under the **GNU General Public License v3.0** (see `LICENSE`).
The table lists everything from other authors that the program uses, how it gets onto your computer, and why it is compatible with GPL-3.0.

*Deutsch: Der Weltempfänger steht unter der GPL-3.0. Die Tabelle nennt alle fremden Bestandteile, wie sie auf den Rechner kommen und warum sie mit der GPL-3.0 vereinbar sind.*

## Included in this repository / im Repository enthalten

| Component | Author / source | License | Where | Compatibility with GPL-3.0 |
|---|---|---|---|---|
| Ding German–English dictionary (`de-en.txt.gz`) and the word list derived from it (`programm/web/daten/en_de.json`) | Frank Richter, TU Chemnitz – <https://dict.tu-chemnitz.de/> | GPL-2.0-or-later | `programm/daten/quellen/`, `programm/web/daten/` | yes (GPL-2.0-or-later may be used under GPL-3.0) |
| FrequencyWords word frequency lists (`en_50k.txt`, `de_50k.txt`) and derived `de_woerter.json` | Hermit Dave – <https://github.com/hermitdave/FrequencyWords> | CC BY-SA 4.0 (content) | `programm/daten/quellen/`, `programm/web/daten/` | yes (Creative Commons lists CC BY-SA 4.0 as one-way compatible with GPL-3.0); attribution: © Hermit Dave, CC BY-SA 4.0 |
| Navaid list (`navaids.csv`) and derived NDB beacon list (`programm/daten/ndb.json`) | OurAirports – <https://ourairports.com/data/> | Public domain | `programm/daten/` | yes |
| GNU GPL v3 license text | Free Software Foundation | verbatim copying permitted | `LICENSE` | – |

## Downloaded or built by `setup.sh` (not in the repository) / von setup.sh geladen oder gebaut

| Component | Author / source | License | Used for |
|---|---|---|---|
| ft8_lib (`decode_ft8`) | Kārlis Goba – <https://github.com/kgoba/ft8_lib> | MIT | FT8/FT4 decoding (`./setup.sh --digimodes`) |
| wsprd from WSJT-X | Joe Taylor K1JT, Steven Franke K9AN and the WSJT-X team – <https://github.com/WSJTX/wsjtx> | GPL-3.0 | WSPR decoding (`./setup.sh --digimodes`) |
| FFTW 3 | Matteo Frigo, Steven G. Johnson – <https://www.fftw.org/> | GPL-2.0-or-later | used by wsprd |
| pandoc | John MacFarlane – <https://pandoc.org/> | GPL-2.0-or-later | building the documentation (`./setup.sh --docs`) |
| aiohttp | aio-libs – <https://github.com/aio-libs/aiohttp> | Apache-2.0 | web server (Python package) |
| NumPy | NumPy developers – <https://numpy.org/> | BSD-3-Clause | signal processing (Python package) |
| Playwright, Pillow (tests only) | Microsoft; Jeffrey A. Clark and contributors | Apache-2.0; MIT-CMU (HPND) | automated tests (`./setup.sh --dev`) |

Apache-2.0, MIT, BSD and HPND are compatible with GPL-3.0. None of these programs is distributed with this repository; they are fetched from their original sources.

## Loaded at run time from the internet / zur Laufzeit aus dem Internet

| Data / service | Source | Terms |
|---|---|---|
| Public KiwiSDR receivers (audio, waterfall) | the respective receiver operators, list via <http://rx.linkfanel.net/> (kiwisdr.com directory) | free public use under each operator's rules (time limits, slots, limits for non-browser clients). The program respects these limits. |
| KiwiSDR protocol | modeled on the official client kiwiclient (<https://github.com/jks-prv/kiwiclient>, MIT) and the KiwiSDR source (<https://github.com/jks-prv/Beagle_SDR_GPS>, GPL-3.0); no code copied | – |
| EiBi shortwave schedules (`sked-*.csv`) | Eike Bierwirth – <http://www.eibispace.de/> | free for private, non-commercial use; cached locally only |
| cty.dat (callsign prefixes → countries) | Jim Reisert AD1C – <https://www.country-files.com/> | free use; cached locally only |
| DX cluster spots | public DX cluster web services | read only, no login |
| Map tiles | © OpenStreetMap contributors – <https://www.openstreetmap.org/copyright> | ODbL; attribution shown on the map |
| Leaflet (map library, via cdnjs) | Volodymyr Agafonkin – <https://leafletjs.com/> | BSD-2-Clause |
| Web fonts (Inter, Share Tech Mono, VT323, Orbitron, IBM Plex Mono, Atkinson Hyperlegible, Playfair Display, Black Ops One …) via Google Fonts | their authors | SIL Open Font License 1.1 |

## Legal note / Rechtlicher Hinweis

The program only receives **public broadcasts** (broadcasting, time signals, weather services, amateur radio, beacons) through public internet receivers. In Germany, § 5 TDDDG (formerly § 89 TKG) forbids listening to other radio communications that are not intended for the general public, and passing on their content. Users are responsible for complying with the law in their country and with the rules of the receiver operators.

*Der Weltempfänger empfängt nur öffentliche Aussendungen über öffentliche Internet-Empfänger. Nach § 5 TDDDG ist das Abhören anderer, nicht für die Allgemeinheit bestimmter Funkaussendungen und die Weitergabe ihres Inhalts verboten. Jeder Nutzer ist selbst für die Einhaltung der Gesetze und der Regeln der Empfängerbetreiber verantwortlich.*
