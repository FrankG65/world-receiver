# Tests and checklist

First version: 2026-12-05, program version 1.3; continued up to program version 1.6.0 (2026-12-06). Each section describes the program as it was at the time of the test. All tests of Weltempfänger (World Receiver) ran on a separate test server (port 8099, separate settings file) so that the project owner's running program was not disturbed. Connections to receivers were short and always one at a time.

## Morse decoder: own decoder versus ggmorse

At the project owner's suggestion, the proven open-source decoder **ggmorse** (Georgi Gerganov, MIT license, github.com/ggerganov/ggmorse) was compiled as a streaming program (`tools/ggmorse/ggmorse_stream`) and compared with our own decoder on the same audio recordings: 8 synthetic recordings with known text plus two real recordings from the 40 m band (DK0TE, 2026-12-04).

| Recording | Expected | Own decoder | ggmorse |
|---|---|---|---|
| 18 WpM, 15 dB | CQ CQ DX DE UA4ANV UA4ANV UA4ANV DX K | error-free | error-free |
| long character/word gaps (4.5 / 9 dots) | same | error-free | error-free |
| 22 WpM, speed variation ±10 %, 12 dB | same | error-free | error-free + 1 extra character |
| heavy fading (signal varies by 20 dB) | same | partial (“UA4ANIE UASTANV …”) | unusable |
| 28 WpM, very long gaps | same | error-free | words torn apart (“U A 4 A N V”) |
| only 3 dB above noise | same | error-free | error-free |
| second station 900 Hz away | same | error-free | error-free |
| 20 WpM | CQ CQ DE DL1ABC DL1ABC PSE K | error-free | error-free |
| real QSO on 7,015 kHz | (unknown) | “… VY73 S ES GLDB … HR DE DE HA 8 SIS …” | “… VYDE 3 S EJ S ES MELDLDB … DE DE HA8 SIS” |
| noise only (7,025 kHz) | nothing | **nothing** | many false characters (“I5ESE?5E?IH?H…”) |

Result: our own decoder is as good or better and shows **no** gibberish on noise. In 40 further false-alarm trials (noise, steady carrier, random keying, speech-like signals) not a single character appeared. It therefore stays in the program; ggmorse is kept for comparison under `tools/ggmorse`. A narrow digital filter around the strongest tone is already built in: the decoder measures only within a range about 125 Hz wide around the detected pitch (Goertzel algorithm), even when the receive filter is 2.7 kHz wide.

Improvements in this round: the threshold between character gap and word gap is now learned from the measured gaps (two clusters, geometric mean, transmission pauses over 12 dots do not count). As a result, the project owner's example “CQ CQ DX DE UA4ANV UA4ANV UA4ANV DX K” comes out cleanly instead of “U A 4 A N V”. Invalid tone sequences appear as dot-dash patterns (e.g. “[·−−·−]”) instead of as a box.

## Plain text: share of “unknown” before and after

Measured on five texts, including live transcripts by the project owner with reading errors (“CQ CQDXDE UA4ANV U A 4 A N V …”, “F QDX DE U A4 A N V …”, “IALF HALFSQ …”), 131 words in total:

| | Version 1.2 | Version 1.3 |
|---|---|---|
| “not in dictionary / unknown” | 76 of 131 words (58 %) | no longer occurs |
| “probably a reading error” (grouped) | – | approx. 5 % |
| “word (not in dictionary)” | – | approx. 2 % |
| torn-apart callsigns reassembled | no | yes (UA4ANV ×4) |

Basis: 461 abbreviations, 60 Q codes, 32 prosigns from 12 sources (including de.wikipedia “Liste von Abkürzungen im Amateurfunk” [list of amateur radio abbreviations], “Q-Schlüssel” [Q code], en.wikipedia “Morse code abbreviations”, “Prosigns for Morse code”, the ÖVSV wiki [Austrian amateur radio association], qsl.net/dk5ke), callsign prefixes complete from **cty.dat** by country-files.com (4,862 prefixes, 2,784 special callsigns, cached locally, reloaded at most monthly), plus a list of first names and a word list.

## DX cluster cross-check

At most once per minute, the program fetches the last 500 public spots from the **HamQTH DX cluster** (no login, no data about the project owner is transmitted) and shows the callsigns that were reported in the last few minutes within ±1.5 kHz of the tuned frequency. Decoded fragments that match one of these callsigns except for one character are explained as “probably … (per DX cluster spot)”. The **Reverse Beacon Network** (telnet.reversebeacon.net:7000) requires a callsign to log in. Without the project owner's consent and a callsign of their own, it is not used.

## The S-meter must not jump

In all 29 designs of that time (now 27), nine levels from −130 to −20 dBm (S0 to S9+53) were set and the position of the scale was measured. Result: the scale stays at exactly one position in **all 29 designs**. The text below it has a fixed width and digits of equal width.

## Mandatory test: every new line at the top (both columns)

**Requirement (project owner, 2026-12-05, 02:05):** Every new line or detection appears ABOVE the previous one, in both the Morse column and the plain-text column. Up to version 1.3, only each new *section* appeared at the top; within a section the text grew downward. That was wrong. Since version 1.4, every word is its own line, and the newest one is always at the very top.

**Test `tools/tests/test_reihenfolge.py` (permanently in the test suite, no internet needed):** It feeds in 44 words in four sections, including a transmission pause of over 4 s, a change of frequency and mode, a torn-apart callsign (“U A 4 A N V”), a prosign and interference. Input runs character by character. After **every character** (at 1,366 px and in the first pass) or after **every word**, the following is checked in both columns:

1. The top line is the newest one, in the DOM (order of elements) and on screen (position), and it is visibly at the top of the column.
2. All lines are in strictly descending order of creation, in the DOM and on screen.
3. The column is scrolled to the top (scrollTop 0).
4. For every Morse line there is a plain-text line with the same number. When the columns are side by side, both are at the same height (±1.5 pixels).
5. The word currently being formed is marked as “live” and is at the top.
6. The callsign UA4ANV is reassembled afterward; the partial lines show “↳ part of UA4ANV” without the order changing.
7. “Copy” returns the text in chronological order (oldest line first).
8. After scrolling, “▲ new messages” appears; a click jumps to the top.

**Result: passed in all 29 designs of that time (now 27) × 3 window sizes (87 of 87), no script errors.** The first run revealed two issues, both fixed. First, word and translation were not at the same height because the two text fields start at different heights; they are now aligned flush at the top. Second, rounding errors added up to 2 pixels; exact heights are now used in the calculation.

**Test `tools/tests/test_aufnahme.py` (end to end):** It sends a real recording from DK0TE (7,015 kHz, CW) and a synthetic recording with known text through the decoder into both columns. The order is checked after every 2 seconds of audio. Result: passed. The known text “CQ CQ DE DL1ABC DL1ABC PSE K” is read completely.

**Live on DK0TE (port 8099, `tools/tests/live_kurztest.py`):** Connecting and tuning worked. On 2026-12-05 at around 01:20 UTC, however, there was no Morse signal on 7,004–7,040 kHz or on the beacon FHA (473 kHz) clear enough for a transcript. The test therefore ran without text and without errors. The order with real audio is proven by the recording above.

![Real recording DK0TE: newest line at the top, word and translation at the same height](bilder/en/anl_morse.jpg){width=55%}

## Plain text: new sources (version 1.4)

At the project owner's request, further freely available lists were integrated: the Ding English–German dictionary of TU Chemnitz (15,757 common words), German and English frequency lists (FrequencyWords), 6,746 beacons with identifiers (OurAirports), the NCDXF beacon network, identifiers from the EiBi broadcast schedule, and a Morse similarity search. **Result on a real recording by the project owner** from 2026-12-05 (7,005 kHz, LSB, 197 entries): 111 translated, 15 as part of a reassembled callsign, 25 interference, 3 “perhaps”, 6 unknown words, 37 reading errors. The message “not in dictionary” no longer exists. The remaining reading errors are characters that were never sent like that. The cause was reception in LSB with a 2.7 kHz wide filter, which lets several Morse transmitters through at once. The program therefore now shows the tip to use the CW button.

The similarity search was initially too generous: with character salad, it found random matches (e.g. ENTIKE → ALC). It now works only with the core vocabulary of radio traffic, from 8 dots/dashes upward and with a similar number of characters, and reports only unambiguous matches as “perhaps”.

## Project owner's review of 2026-12-05 (01:32): cause of “old colors”

Screenshots by the project owner (design numbers of that time, when there were 29 designs: designs 21, 23, 26, plain text with “not in dictionary”, design 22 with a small eye) showed an **older program version**. The browser had cached the program files even though they had already been changed on disk. Since version 1.4, all program files carry a version tag in their name (`?v=1.4`), and the server forbids caching. The following were also fixed: the “Step” label below the tuning knob in design 21 (it sat on the bright rays), the S-meter in design 28 (scale and value now stacked, so no more jumping) and the faint subtitle line of the memory slots.

## Contrast check version 1.4

The automatic check of all 29 designs (at that time 29 designs with the numbering of that time; now 27) at three sizes was run again after the rework. It revealed two real weaknesses, both fixed. First, the error message in the header bar (e.g. “The program was opened in another browser window”) was hard to read in designs 17, 18, 19, 23, 25 and 26, being in warning color on a colored bar (1.8–4.2 : 1). It now keeps the bar's text color and gets a warning border. Second, the small timestamps above the words in design 3 were too faint at 3.7 : 1; they are now 12 px and bold. The remaining findings (highlighted live line, line cut off at the bottom edge, known measurement errors from the checklist below) were checked on image crops: everything is easily readable.

## More modes (version 1.5)

Each mode was tested in three stages. First with **synthetic signals** with known content (noise, frequency offset, drift, fading), plus false-alarm tests: noise, speech and each of the other modes must produce no output. Second with **real recordings** from a KiwiSDR in southern Germany (2026-12-05, 11:12–12:01 UTC). Third **live in the finished program** (port 8099, `tools/tests/live_funkarten.py`, two receivers in Germany). The permanent tests are in the folder `tools/tests`. To run all tests:

```
cd ~/Weltempfaenger && for t in test_rtty_navtex test_fax_sstv test_psk_dcf_ncdxf test_digimodi test_drm; do tools/venv/bin/python tools/tests/$t.py | tail -1; done
```

| Mode | synthetic | real recording | live in the program |
|---|---|---|---|
| RTTY | 100 % down to 0 dB, 98 % at −3 dB, no false alarm | DWD (German Weather Service) 7,646 and 10,100.8 kHz almost error-free (“TAURUS-W (35.7N 30.0E) SST: 20 C …”) | DWD 7,646 kHz: “CQ CQ CQ DE DDK2 DDH7 DDK9 … FREQUENCIES 4583 KHZ 7646 KHZ 10100.8 KHZ”, 50 Bd/450 Hz/inverted detected automatically |
| NAVTEX | 99–100 % (after correcting the bit order) | **evening on 518 kHz (2026-12-05, 19:00 UTC, DK0TE): marine weather report from Pinneberg readable**, header “ZCZC SE49” = Pinneberg · weather forecast · no. 49: “NAVTEX-HAMBURG … WEATHERFORECAST FOR GERMAN BIGHT … WIND: SOUTH 3 TO 4 … SEA: NORTHERN PART 1 METER”; second, weaker message (navigational warning NAV. WARN. NO 649) with gaps. During the day (490 and 518 kHz) only noise, decoder correctly silent | – |
| Weather fax | correlation 0.97 (slant of ±50 ppm compensated) | DWD 7,880 kHz: readable chart “Temperature 850 hPa … © 2026 Deutscher Wetterdienst” | DWD 7,880 kHz: image builds up line by line (started in the middle of a transmission) |
| SSTV | correlation 0.83–0.99 per mode | two images in 10 minutes: SM7YTC (Scottie 1), G6VUE (Martin 2) | no image sent on 14,230 kHz within 5 minutes (signal present, no VIS code) |
| PSK31 | 98 % at −8 dB, two signals separated | real QSO SQ5AKY–PA4ARP | “RSQ: 599 599”, “Hi OM fine copy! IMD -37dB S/N 39dB” |
| FT8 | −5 and −12 dB decoded, SNR ±1 dB | 60 stations in 4 time slots | 16 stations per slot, 34 map points, with explanation |
| FT4 | −8 dB decoded | – | 5 stations per slot, 28 lines in 40 s |
| WSPR | −22 dB decoded | 10 beacons in 4 minutes | see below |
| DCF77 | time at −3 dB, daylight saving time, date change | “Saturday, 05.12.2026, 12:29 CET” | “Saturday, 05.12.2026, 13:12 CET – PC clock offset: +0.0 s” |
| NCDXF beacons | 5 beacons classified correctly | OH2B Finland 23 dB, down to 0.1 W | schedule “now: JA2IGY Japan, next: RR9O”; the beacons were not audible at that time |
| DRM | 53 checks (protocol, packet parsing, status) | – | start and status messages on a KiwiSDR in Germany. **Live with audio on 2026-12-06** (background job `tools/tests/drm_termine.sh` via DK0TE): 17:05 UTC 9,720 kHz “SNR Tiganesti E1” (Romania), AAC, SNR up to 21 dB, all decoder stages green, audio decoded, fading after 22 s; 18:05 UTC 9,570 kHz: the receiver declined DRM because it was busy (reported correctly); 19:05 UTC 6,110 kHz: “SNR Tiganesti E1” and “BBC WS”, SNR up to 21.3 dB, audio part error-free in 61 of 87 seconds, audio decoded |

All live runs: order “newest line at the top” checked (OK), no script errors.

**Finding during the live test:** One receiver allows 60 minutes per day per internet address. These had been used up by the test recordings, and the program kept trying to reconnect. It now recognizes the message “ip_limit” as a **daily limit** and switches to another receiver.

![Live: FT8 on 7,074 kHz (evening, 40 m) – 15 stations with explanation and map](bilder/en/beleg_live_ft8.jpg){width=48%}

![Live: RTTY from the DWD (DDK9, 10,100.8 kHz), received text with timestamps](bilder/en/beleg_live_rtty.jpg){width=48%}

![PSK31 on 14,070 kHz – real recording from DK0TE, decoded by the program](bilder/en/beleg_live_psk31.jpg){width=48%}

![Live: time signal DCF77 with date, time and PC clock offset](bilder/en/beleg_live_dcf77.jpg){width=48%}

![Real recording: weather chart from the DWD, 7,880 kHz (rotated)](bilder/beleg_fax_dwd.jpg){width=45%}

![Real recording: two SSTV images from 14,230 kHz (SM7YTC, Scottie 1; G6VUE, Martin 2)](bilder/beleg_sstv.jpg)

## Keeping the connection: long-duration tests on DK0TE

| Run | What happened | Consequence |
|---|---|---|
| 1 | 10 s after the simulated network error, DK0TE disconnected with “too_busy”. The program correctly switched to a fallback receiver. | Cause found in the KiwiSDR source code: quota for “third-party programs”. Blocked receivers are marked and skipped. |
| 2 | Warning after 28 min ✓, “I'm still listening” clicked, disconnected after 30 min anyway; reason “inactivity” correctly detected, “Keep listening” ✓ | The receiver rounds the frequency to 10 Hz; the 1 Hz adjustment did not count. Now 10 Hz and immediately back. |
| 3 | Warning after 28 min ✓, “I'm still listening” clicked, **then connected for another 30 minutes** (beyond the old limit) ✓. Without further interaction, DK0TE disconnected after 58 min; reason “inactivity” detected ✓, “Keep listening” reconnected immediately ✓. **Result: passed** (`tools/tests/ergebnis_reihenfolge/verbindung_lang.log`) | Fix works |

## Permanent test: columns flush, buttons at the same height

**Requirement (project owner, 2026-12-05, 13:53):** The output fields of the two side columns start at the same height. The “Copy” and “Clear” buttons are at the same height. Previously, the right field was up to 15 px lower depending on the design, because a different header sits above it (DX cluster instead of status and readings). In addition, “Clear” slipped into its own line below “Copy”.

**Solution:** The program always compensates for the difference in header height, even when the fields are empty, and also on every resize and every change of design or mode. “Copy” and “Clear” form a fixed pair. The button rows of both columns are the same height, so the **bottom edges** also line up.

**Addendum 14:28 (project owner's request regarding the footer):** Below both columns there is now a grid with two rows. Row 1 holds “☑ Auto” and “☑ Plain text” on the same center line. Row 2 holds “Copy” and “Clear” as well as “☐ Hide noise”, centered on the buttons. Everything is left-aligned: “Copy” starts exactly below the checkmark of “Auto”, “Hide noise” exactly below “Plain text”. The icons in the buttons have a fixed size, so the labels “Copy” and “Clear” sit on the same baseline. The test additionally measures these five values (each with at most 1 px deviation). **Addendum 17:22:** “Clear” now ends right-aligned with the output field of the Morse column, while “Copy” stays left-aligned below “Auto”. This is measured too (right edges, ±1 px). Result again: 324 of 324 passed.

**Test `tools/tests/test_buendig.py`:** 27 designs × 3 window sizes × 4 states (Morse empty, Morse with text, RTTY with text, FT8 with map) = 324 cases. Measured: distance between top edges (target 0 px, allowed 0.5 px), distance between bottom edges (allowed 1.5 px) and offset between Copy and Clear (target 0 px). **Result: passed, 324 of 324.** In the first run, the map stuck out 2 px at the bottom in the smartphone design; the map's minimum height is now smaller. The images of all designs (1,920 px) were inspected.

![Design 26 (rack): both fields flush at top and bottom, Copy and Clear side by side](bilder/en/beleg_buendig_rack.jpg){width=48%}

## Keeping the PDF and website up to date (2026-12-06)

**Project owner's requirement (11:23):** Always keep the PDF and website up to date.

**State at the time of the check:** PDF, website and F1 manual had the timestamp 11:19 and contained version 1.5.8 including the work log and change history up to and including the Morse improvement. No file had been changed since then.

**Safeguards:**

- Website and PDF show at the top “As of: date time · program version x.y.z”.
- `website_starten.sh` forbids the browser from caching (`Cache-Control: no-store`); previously a browser could have shown an older version.
- `tools/doku_pruefen.py` checks before every report: the program version appears in the website, PDF and F1 manual, and all three are newer than the most recently changed program or documentation file.

## Final check before upload (2026-12-06, 23:07–00:45)

**Approach:** Four page checkers (subtasks) read both PDFs page by page as images and as text: German pp. 1–98 and 99–195, English pp. 1–94 and 95–187 (page numbers of the version at that time). All findings were corrected jointly in the German and English sources, line breaks centrally (CSS and filter).

| Category | before | after |
|---|---|---|
| personal data (distances from the place of residence, locator, QO-100 direction) | 4 | 0 |
| chapter missing in the English PDF | 1 | 0 |
| image ↔ text | 14 | 0 |
| content/numbers | 20 | 0 |
| terms/consistency | 25 | 0 |
| spelling/grammar/punctuation | 30 | 0 |
| line breaks (number/unit, table rows, URLs) | about 60 | 0 |
| PDF properties (bookmarks, tags missing) | 2 | 0 |

After: 0 (see check report `tools/tests/ergebnis_pdf/protokoll.md`).

**New permanent checks in `tools/pdf_pruefen.py`:**

- PDF properties: title, bookmarks, tags, language, fonts, metadata,
- same structure in DE and EN (headings, images, table rows),
- number format per language (German: thousands point and decimal comma, English the other way round),
- extended check for personal data: distances from the location, places in the surrounding area, postal codes, 6-character locators – also in the text of the images (OCR).

## Checking the documentation before publication (2026-12-06, 19:38–20:40)

**The project owner's request (19:38):** “Please be sure to check the PDFs again for errors of all kinds, I don't want to upload any errors to GitHub.”

**Approach:** (1) new check script `tools/pdf_pruefen.py` (now part of `veroeffentlichung_erstellen.sh`; without “no findings” no Git commit is created): garbled characters, placeholders, doubled words, version on the title page, page numbers, empty pages, number of designs, personal data, German remnants in the English PDF, spelling with hunspell (de_DE/en_US, project word lists `tools/pdf_woerter_*.txt`), elements sticking out or cut off in the print view, broken images, internal links, external links (HTTP status); checked exceptions with reasons in `tools/pdf_pruefen_ausnahmen.json`. (2) Visual check of every page of both PDFs as an image. (3) Proofreading of all chapters in German and English (8 subtasks), including whether statements are current, commands and cross-references. Check report: `tools/tests/ergebnis_pdf/protokoll.md` (before: `protokoll_vorher.md`).

| Category | before | after |
|---|---|---|
| automatic check, total (candidates) | 1,244 | **0** |
| of which spelling DE / EN (candidates, mostly technical terms) | 662 / 506 | 0 / 0 (real errors corrected, technical terms in word lists) |
| external links not reachable | 16 (2 dead, 14 blocked for bots with 403) | 0 (2 replaced, 403 pages confirmed by hand) |
| visual check of every page (5 passes) | 1st pass: 13 kinds of errors on about 120 pages | 2nd: 8 kinds · 3rd: 12 single findings · 4th: 2 · 5th: 2 · **then 0** (last two fixes checked in the image and the text) |
| proofreading: places fixed (DE + EN) | – | about 400 (spelling/grammar about 30, punctuation about 180, content/outdated about 75, cross-references about 30, commands 0 errors among about 150 checked, glossary +35 DE / +38 EN entries) |

**Main layout fixes:** the PDF now has page numbers (“Page N of M”); tall images are no longer split across pages; tables take their column widths from the content (before: equal-width columns with breaks in the middle of words); code blocks only break where necessary; “--” stays “--” (before: a dash); no more half-empty pages caused by long table rows. Manual images retaken at 1,920 px (Morse decoder and plain text side by side, as described), the Morse image from a real DK0TE recording.

**Addendum 21:47 – note from the project owner:** the Windows images in the English manual showed the program in German. **Cause:** the visual checks had only checked German images in the English PDF for an explanatory caption (“German Windows”) and then treated them as intentional – wrong for the manual (as opposed to historical test evidence). **Fix:** English Windows installed in the test VM (language pack en-US), the program started there in English (its window automatically speaks English because Windows is English), both images retaken into `bilder/en/`. **New permanent check:** `tools/pdf_pruefen.py` now reads the text of every image with OCR (tesseract, German + English) and reports interfaces in the wrong language – German words in images of the English documentation, English ones in the German; without exceptions. **Addendum 22:11 (project owner):** all test evidence images of the English documentation were also recreated with the English interface (19 images in `doku/bilder/en/`, script `tools/belegbilder_en.py`; live FT8 in the evening on 40 m with 25 stations, DWD RTTY (DDK9, 10,100.8 kHz), DCF77; PSK31 from the real DK0TE recording because there was no PSK31 traffic at night). Before: 2 findings (Windows images) or 19 images with German interface, after: 0.

**Further layout fixes from passes 2–5:** the wide selection list on landscape pages; every design in the design chapter on its own page; English design images retaken (English interface and names); dates and abbreviations such as GPL‑3.0, CC‑BY‑SA with a non-breaking hyphen; commands with options no longer broken at a hyphen (“Other ways to start” as a list with code blocks).

**Program bugs found and fixed on the way:** design 4 “Retro 70s hi-fi”: active button with too little contrast (3.7 : 1); design 20 “1920s crystal/valve radio”: top scale line inside the round frame; design 14 “Neon cyberpunk”: 1 pixel horizontal scrolling at 1,366 px; design 24 “1990s PC software”: window titles still German in English mode; side panel in windows up to 1,750 px: with many options (weather fax) the fields overlapped – now the panel grows and the text fields scroll themselves. Also:

**Program bug “buttons covered”:** in design 27 “Smartphone app” (windows up to about 1,600 px) and at 1366 × 768 in designs 9 and 15, the output field lay over “Auto”, “Copy” and “Clear” (not clickable; described in the troubleshooting section as a known display bug). Fixed; new permanent test `tools/tests/test_klickbar.py` (27 designs × 3 sizes, 5 controls): passed.

## Windows version and design short names (2026-12-06, 16:07–16:45)

**The project owner's requests (16:07):** 1. English design name cut off in the button (“1 · Professional communications rec…”) → “Prof. com. receiver”; 2. Does the program run on Windows Home/Pro? Test in sandboxes and create a Windows version (Windows 10 Home and later).

**Design short names:** Measurement of all 27 designs in German and English at 3 window sizes: only EN “1 · Professional communications receiver” and DE “22 · 1970er Kurzwellen-Weltempfänger” (EN “22 · 1970s shortwave world receiver”) were cut off. The closed button now shows “1 · Prof. com. receiver” and “22 · 1970er KW-Weltempfänger” (EN “22 · 1970s SW world receiver”) respectively (list unchanged). New permanent test `tools/tests/test_designknopf.py`: passed (0 cut off, switching shows the short name).

**Windows compatibility (checked and adapted):** paths with spaces and umlauts (Python, no problem); `.sh` start scripts → new platform-independent start program `programm/starten.py` and `Weltempfaenger starten.bat`; port check (on Windows, `SO_REUSEADDR` allows sharing ports already in use → exclusive check there); decoder call (`.exe`, low priority without `os.nice`, no console window); opening the browser (`webbrowser` instead of `xdg-open`); character encoding (UTF-8 mode `-X utf8`, console `chcp 65001`); write-protected program folder → settings in `%APPDATA%\Weltempfaenger`; messages in German/English depending on the Windows language.

**Windows package:** `tools/windows_paket_bauen.sh` (embedded Python 3.13.9 from python.org, aiohttp and numpy as Windows packages, program, documentation DE/EN, decoders); `tools/windows_dekoder_bauen.sh` builds decode_ft8.exe, gen_ft8.exe and wsprd.exe statically with MinGW-w64 (only Windows system libraries needed). Result `dist/Weltempfaenger-Windows-1.6.0.zip`, 85 MB.

| Check | Result |
|---|---|
| Pre-test with Wine 10 | numpy aborts in Wine (“ucrtbase.dll.crealf not implemented”) – a gap in Wine, not a program error; not pursued further. In the process a Wine error window accidentally appeared on the screen; Wine is no longer used. |
| **Real Windows 10 Home VM** (official Microsoft ISO 22H2 German, without activation, QEMU/KVM without a window, fully automatic installation with `autounattend.xml`, package unpacked to `Desktop\Wältempfänger Test` – with umlaut and space, started via the start file like a double-click) | Program starts, message in German with correct umlauts, Edge opens the program (pictures in the section “Windows 10 and 11 (Home and Pro)”) |
| Test from outside (`tools/windows_vm/vm_test.py`, server runs in Windows) | **passed:** documentation DE/EN, both PDFs, F1 in English; interface DE, switching to EN; reception via DK0TE from within Windows (S8 and S9+15 respectively); **FT8 with decode_ft8.exe: 19 and 24 lines in 2 runs; WSPR with wsprd.exe: 10 beacons**; no page errors |
| Automatic Windows test on GitHub (`.github/workflows/windows.yml`: build on Ubuntu, test on “windows-latest” with umlaut folder, start file, 6 pages, FT8 test signal) | set up; runs after uploading to GitHub |

![FT8 on Windows: decode_ft8.exe in the Windows VM decodes 7,074 kHz (DK0TE, evening, 20 stations)](bilder/en/win_ft8_aus_vm.jpg)

## English version and publication on GitHub (2026-12-06, version 1.6.0)

**The project owner's request (12:04):** Get the project ready for publication on GitHub; English version in its own subdirectory; German/English switch in the interface; remove or rename all personal information in the transferred files. The project owner does the upload personally with GitHub Desktop. License: GPL-3.0 (the project owner's decision).

**Implementation:**

- **Language switch** “🌐 EN” / “🌐 DE” in the header bar (shows the other language in each case). In English mode, `programm/web/sprache.js` translates every text, every hover help and every message, including everything inserted later; it is based on the dictionary `programm/web/lang/en_*.json` (1,349 texts, 179 patterns for texts with numbers and names), built into `lang/en.js` by `tools/sprache_bauen.py` (runs as part of `doku/build.sh`). Received text (Morse, RTTY, NAVTEX …) and station names are marked with `data-roh` and remain unchanged. Numbers in English mode use a decimal point (including the frequency display and the “.” key on the keypad).
- **Plain-text column in English** (`klartext_en.js`): separate English tables for abbreviations, Q codes, contests, countries, radio jargon and common German radio words; English plain-language words are not translated. The detection is unchanged.
- **English documentation** in `doku/en/quellen` (all 8 chapters), website `doku/website/en/index.html`, PDF `doku/en/World_Receiver_Documentation.pdf`, F1 manual `programm/web/anleitung_en.html`, images `doku/bilder/en/`.
- **Start scripts and server** report in German or English depending on the system language.
- **Publication folder** `github/Weltempfaenger/` with `./veroeffentlichung_erstellen.sh` (see section “Publication on GitHub”).
- **Personal details** neutralized in the working copy too, wherever they were in the program: default location “Germany (center)” (51.16° N, 10.45° E) instead of the place of residence, example coordinates in help texts and messages, distance information in the WebSDR list, example text “NAME PETER” instead of the first name in images and tests, paths in messages taken from the actual program folder.

| Check | Result |
|---|---|
| Language test `test_sprache.py`: 27 designs × 3 sizes in English (WCAG contrast, overflow, hidden elements, German leftovers) and switching DE → EN → DE | passed. Found and fixed: design “Touch console” at 1,366 px squeezed the receiver name (the English bar just fits into one line); design “1920s crystal/valve radio”: the upper dial line ran into the round frame (in German as well). Known measurement errors of the screenshot method (glowing edges, color gradients; checked by hand) are listed in the test. |
| `test_profi.py` in English (39 states, nothing German left) | passed |
| `test_buendig.py` in English and German (324 cases each) | passed |
| all 13 German permanent tests | passed (4 initially disrupted because screenshots were running at the same time – a second browser window disconnects the first; repeated individually: passed) |
| Morse measurement in German and English | same values as before (231 entries, 74 % translated, 16 % reading errors, 1 % interference), no German text in English |
| Publication folder: check for first name, paths, folder name, place of residence, coordinates, house details, e-mail, session identifiers (all files and the text of the PDFs) | no matches |
| Syntax after the cleanup (Python, shell, JavaScript) | 1 error found at first (replaced path with quotation marks in a message, coordinates in the code), fixed; check permanently built into the script |
| Fresh clone into an empty folder: `./setup.sh --digimodes --docs`, start on port 8097 with English system language, connection to DK0TE, switching EN → DE, selecting FT8, documentation build | passed: messages in English, browser (English) starts in English, reception S9+11, no page errors, decoders built, website/PDF/F1 DE+EN built, no missing images, nothing unwanted in the Git status |

### Website start (2026-12-06, 11:30–11:58)

**Reason:** The project owner pressed Ctrl + C in the window of `website_starten.sh` and got a long Python traceback (KeyboardInterrupt).

**Rework:** `website_starten.sh` now calls `tools/website_server.py` (a small dedicated server instead of `python3 -m http.server`).

| Check (ports 8071/8072, the project owner's ports 8070 and 8080 untouched) | Result |
|---|---|
| Ctrl + C | only “Website stopped.” (on a German system “Website beendet.”), no traceback |
| Response header | `Cache-Control: no-store`, identifier `X-Weltempfaenger` |
| Port occupied by our own website, answer “n” | “Nothing changed – opening the running website in the browser.”, exits without error |
| `--neu-starten` | “Old website stopped.”, new one starts |
| Port occupied by another program | hint with the command `--port 8073`, exits with code 2 |
| Loading aborted (e.g. browser closes during the 19 MB page) | previously a BrokenPipe/ConnectionReset traceback, now silent |
| Program (test server 8099): `/doku` | redirect to `/doku/`, website 200, PDF 200 (`application/pdf`), program page `/` still 200 |

## Morse detection improved (2026-12-06, version 1.5.8)

**Project owner's assignment (07:47):** Significantly reduce messages such as “illegible / interference” and “probably a reading error” without inventing false translations.

**Measurement (`tools/tests/test_morse_qualitaet.py`):**

- **Synthetic recordings** with known text: character error rate.
- **Real recordings** from a receiver in Switzerland with a wide filter (USB 2.7 kHz, several transmitters at once, the way the project owner listens): classification of every word.
- **False-alarm check** with recordings of other modes.

**Synthetic (character error rate):**

| Case | before | after |
|---|---|---|
| seven basic cases (speed, gaps, drift, 3 dB, second signal, DL1ABC) | 0 % | 0 % |
| fading | 24 % | **0 %** |
| three signals at once (new) | 5 % | **0 %** |
| neighboring transmitter 150 Hz away (new) | 64 % | **0 %** |
| interfering carrier (new) | 100 % | **0 %** |
| hand keying (new) | 195 % (gibberish after end of transmission) | **0 %** |
| contest exchanges (new) | 46 % | **9 %** |
| very weak, −8 dB (new) | 100 % (nothing) | 23 % |
| very heavy fading (new) | 62 % | 58 % |
| noise only (new) | no text | no text |

**Real (7 recordings, about 230 words):**

| | translated | guessed | unknown | reading error | interference |
|---|---|---|---|---|---|
| before | 56 % | 2 % | 3 % | 21 % | 19 % |
| **after** | **74 %** | 3 % | 5 % | **16 %** | **1 %** |

On the original corpus (5 recordings), reading errors + interference fell from 38 % to 15 %, and the share translated rose from 59 % to 72 %. **False alarm:** WSPR, FT8, RTTY and PSK31 yield no text. From the SSTV recording, the decoder reads “DE G6VUE G6VUE DE G6VUE”; this is the real Morse identifier of the SSTV station at the end of its transmission (previously 122 characters of gibberish).

**What helped (measured separately):**

- The new decoder alone lowers reading errors + interference from 38 % to 21 %; with the plain-text additions it is 15 %.
- In the decoder:
  - a separate narrow filter per tone (about 75 Hz, 20 ms window),
  - tone search over 200–2,900 Hz, steady carriers are ignored,
  - up to 4 tracks, only one is output; switching happens only after a 0.9 s pause or for a clearly stronger transmitter,
  - thresholds with a sliding maximum against fading,
  - word-by-word output with a quality measure (uncertain words and pure E/T/I sequences are held back).
- In the plain text:
  - reading errors with the same dot-dash sequence as a callsign read or reported several times are interpreted as “perhaps …”,
  - contest names and serial numbers are recognized.
- Not adopted: stricter quality limits (fewer reading errors, but real words were lost).

**Limitations:**

- Output now comes word by word, about 0.3–0.5 s after the end of the word, instead of character by character.
- Short interjections by a second station may be missing.
- Parallel QSOs are not shown simultaneously.
- The CPU load is about 0.5 %.

Still passing: order, recording (now faster, the recording is loaded only once), RTTY/NAVTEX, PSK31/DCF77/NCDXF.

## Dragging no longer selects text (2026-12-06, version 1.5.7)

**Project owner's note (08:32):** When dragging the horizontal tuning wheel, the page's labels were selected as if to copy them.

**Cause:** When dragging with the mouse button held down, the browser starts a text selection as soon as the mouse leaves the control.

**Fixed:**

- Wheel, tuning knob and waterfall prevent this when the mouse button is pressed (`preventDefault`).
- Any selection that does arise is removed afterward.
- Page-wide, selecting is now only possible where it makes sense: Morse, plain-text and mode columns, input fields, dialogs and info boxes.

**Permanent test `tools/tests/test_markieren.py`, all 27 designs:**

- 9 kinds of drag: tuning wheel, tuning knob in a circle, waterfall, Shift-drag, tuning line, volume, bandwidth, squelch, waterfall floor. In each case the mouse travels far across the page.
- Cross-check: text in the Morse column can still be selected by dragging.

First run: 29 cases with selection (mostly with sliders). **After the page-wide rule: passed, 27 of 27 designs.**

## Horizontal tuning wheel below the tuning knob (2026-12-06, version 1.5.6)

**Project owner's request (08:16):** an additional horizontal tuning control directly below the tuning knob. Both should move in sync, and the step size selection applies to both.

**Implemented:**

- A horizontal knurled wheel in the colors of the respective knob, with a moving marker.
- Operation: drag, mouse wheel, click left/right, arrow and Page keys.
- Every frequency change, wherever it comes from, turns the knob and the wheel by the same number of steps.

**Test `tools/tests/test_daumenrad.py`:**

- **Synchronization**, 10 operating paths (drag wheel, click left and right, mouse wheel on the wheel and on the knob, Page key, drag knob, arrow key, tuning from outside, different step size): frequency n steps, knob n · 15°, wheel n grooves.
- **Position in 27 designs × 3 sizes:** directly below the knob, no overlap with the knob or the step selection, within the area, hover help (tooltip) present.
- **Result: passed.**

The layout check of all designs (overflow, hidden controls) produced no new findings. The first test result had 4 findings: knob drag distance chosen too short, and slant in the cyberpunk design. Both were measurement errors; the measurement has been corrected.

## Squelch explained in the S-meter (2026-12-06)

**Project owner's question (08:11):** “What does the yellow dot in the display mean?” It is the squelch threshold. **Request (08:13):** put the explanation into the display itself.

**Implemented:**

- Next to the dot it says “Squelch S6”.
- Below the reading it says “Squelch from S6 (−91 dBm)”, and when the audio is muted “muted – signal below threshold”.
- Both appear only when the squelch is active; the space stays reserved.

**Test `tools/tests/test_sperre.py`, 27 designs × 3 sizes = 81 cases:** line present, not cut off, no overlap, contrast at least 4.5 : 1, the S-meter does not shift when switching on and off.

First run: 2 real errors (plus measurement errors with the hologram design, see below).

- In the “Control rail” design (no. 19), scale and reading sit side by side. The line pushed the scale to the left; it now has its own line.
- In the “Radiogram” design (no. 21), a margin shifted the scale by 1.5 px.

In addition, there were measurement errors with the slanted hologram design. **After the fix: passed, 81 of 81.**

## Zooming in the waterfall (2026-12-06, version 1.5.4)

**Project owner's request (07:58):** to be able to zoom into the large display in order to place the crosshair more precisely.

**Implemented:**

- The mouse wheel zooms around the mouse position.
- Shift + mouse wheel tunes by the step size, Ctrl + mouse wheel in 10 Hz steps.
- Shift + drag draws a range and zooms to it.
- A double-click zooms in by 3 levels and tunes to the strongest peak next to the mouse pointer.
- The red tuning line can be dragged, with a grid from 10 Hz to 5 kHz depending on zoom.
- The zoom level is displayed, with the receiver's real maximum level.
- Contrast is adjusted automatically after every zoom change.
- A hint “+N more” appears when station labels no longer fit.

**Live test `tools/tests/test_wasserfall.py`** (real receiver; DK0TE was full, the program switched to a fallback receiver): mouse wheel in and out ✓, Shift + wheel (+5 kHz) ✓, Ctrl + wheel (+10 Hz) ✓, drawing a range (zoom 7 → 10) ✓, double-click (zoom 10 → 11, tuned to 7,018.61 kHz) ✓, dragging the line (7,018.61 → 7,018.85 kHz, view stays) ✓, highest level ✓. **Passed.**

**Two findings along the way, fixed:**

1. Chrome reports Shift + mouse wheel as horizontal movement. Tuning therefore did not respond at first; now both directions are evaluated.
2. DK0TE reports 14 as the highest zoom level, but delivers at most 11 (14.6 kHz wide; operation with 8 channels). The program takes the real limit from the receiver's response and shows “zoom 11/11”.

At high zoom, the image was also almost black, because the noise per pixel is much lower; that is why the contrast now adjusts automatically. In all 27 designs and 3 window sizes, the longer range display does not overflow.

![Shift + drag: drawn range filling the screen](bilder/en/beleg_wf_bereich.jpg)

## Connection drops on 2026-12-06: cause and info messages

**Project owner's observation (07:39):** The connection to DK0TE keeps dropping. The red bar shows “Connection lost – reconnecting in 45 s (attempt 1)”.

**Determined, not guessed:**

1. The public status page of DK0TE (`/status`) reported **`ext_api=2`** on 2026-12-06 at 06:39 UTC. The operator now allows only 2 third-party programs at the same time; the day before it was 4.
2. A connection attempt with the test program (port 8099) showed the pattern exactly: connected, after **10 s** `MSG too_busy=2`, disconnected. This matches the project owner's screenshots (audio briefly present, a few Morse words, then a drop).
3. **Our own background jobs were not involved.** At that time no connection from this computer to DK0TE was open; the scheduled DRM recordings wait until the evening. The fallback receiver was also full (quota 2).
4. **Weaknesses in the program** that made the problem worse:
   - It switched to another receiver only once; after that, DK0TE was retried every 60 s and disconnected again after 10 s.
   - Every brief contact reset the counter (“attempt 1”).
   - The bar gave no reason.
   - A fallback receiver that did not respond blocked the list.

**Fixed (version 1.5.3):**

- When “full”, the program always switches. Full receivers are avoided for 10 minutes.
- Fallback receivers that do not respond and the redirects via `proxy.kiwisdr.com` (did not respond in any test) are skipped.
- The attempt counter is reset only after 30 s of stable connection.
- If no fallback receiver is free, a calm new attempt follows after 60 s instead of an endless loop.
- A connection log with all events and reasons is new.

**Real test at 07:43 local time:** DK0TE disconnected after 10 s (full), the first fallback receiver likewise, the second did not respond, **the third connected and stable**.

**ⓘ Info on every message (requirement 32):** Every connection message now states in an expandable info box:

- the reason,
- the receiver's original message,
- what the program does,
- what you can do.

Test `tools/tests/test_meldungen.py`: all 11 reasons simulated (third-party program quota, all slots, DRM, inactivity, daily limit, refused, maintenance, internet outage, restart, no reason, no response). Checked: header line, info box in the bar and status bar, and the behavior. **Result: passed, 11 of 11.** The connection test (`test_verbindung.py`) was adapted and has also passed.

## NAVTEX: bug found and fixed on a real signal (2026-12-06)

The evening recording of 2026-12-05 (518 kHz, 18:58–19:13 UTC) contained a real NAVTEX signal, but the decoder produced only character salad. **Cause:** Real transmitters send each 7-bit character least significant bit first. The decoder read it the other way round. The synthetic test signals had the same error, which is why it had not been noticed before.

This was determined by trying all variants (bit order × polarity × offset × spacing of the repetition) on the real bit stream. Only one variant produced “ZCZC SE49 / NAVTEX-HAMBURG”.

Further improvements:

- soft decision from both copies of each character,
- calmer clock tracking (the message header was lost at the transition from phasing),
- immediate compensation of bit slips,
- more tolerant header detection,
- protection against false alarms.

The real recording is now a **mandatory case** in the permanent test (`test_rtty_navtex.py`: header “ZCZC S…” with explanation and at least 8 of 10 expected English words). **Result: passed.**

The night recording (2026-12-06, 02:16–02:46 UTC) was cut off after 30 minutes because of DK0TE's inactivity limit. It contains only weak fragments (probably Portpatrick, “WAVEHEIGHT AROUND 0.5 METER … OCCASIONALLY DRIZZLE”). **Limitation:** below about 8 dB of separation in the spectrum, the text remains incomplete.

## Main design “1 · Professional communications receiver”: thorough check (2026-12-06)

The project owner chose no. 1 as their favorite design. The test `tools/tests/test_profi.py` checks it at three window sizes (1366, 1920, 2,560 px) and 13 states of the side panel: Morse with text, all 11 modes with sample content (text lines, images, maps) and the connection warning bar. That makes 39 cases. Checked are:

- the contrast of every visible text line according to WCAG (Web Content Accessibility Guidelines), measured on the screenshot,
- overflow, hidden controls, horizontal scrolling,
- a hover help (tooltip) on every visible control in the side panel and the warning bar,
- the flush alignment of the two output fields.

**Result: passed, 39 of 39, no contrast findings.** Visual inspection of the images revealed two content errors that no measurement detects:

1. With NAVTEX, “WIND SW 5 TO 6” was assembled into “callsign SW5TO (Dodecanese)”. Reassembling torn-apart callsigns only makes sense for Morse. For cleanly separated text (RTTY, NAVTEX, PSK31) it is now switched off.
2. The decoders' own messages (e.g. “No receiver connected”) were sent through the dictionary (“KEIN = German word”), and DRM showed the same error message three times. Messages are no longer translated, and identical errors are shown at most every 30 s.

To run:

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_profi.py; tools/tests/testserver.sh stop
```

![Design 1, NAVTEX after the fix: “SW 5 TO 6” remains a wind report](bilder/en/beleg_profi_navtex.jpg){width=48%}

**Incidentally confirmed in real operation (2026-12-06, 03:30):** While taking the manual screenshots, DK0TE's slots for third-party programs were taken (one slot was used by the running NAVTEX recording). The program switched on its own to a fallback receiver and offered “Back to DK0TE”.

## Start with the port in use (2026-12-05)

Reason: At startup, the project owner got the Python error message “OSError: [Errno 98] address already in use” because an older version was still running. Now the start script and server check beforehand whether the port is free. Tested on port 8099 (the project owner's port 8080 remained untouched):

| Case | Result |
|---|---|
| Weltempfänger running, `server.py` started directly | message “Weltempfänger is already running on port 8099.” (on a German system “läuft bereits”) with hints, exits with code 2, no Python error output |
| Weltempfänger running, start script, answer **n** | “Nothing changed. The running instance is still available at …”, old version keeps running |
| Weltempfänger running, start script, answer **y** (yes; on a German system **j**) | old version (process ID from /api/info) stopped cleanly, port free, new version started |
| Weltempfänger running, `--neu-starten` | like **y**, without asking |
| another program (Python web server) occupies the port | start script: “Port 8099 is used by another program (not by Weltempfänger).”; `server.py`: “Port 8099 is used by another program.”; suggestion `--port 8100`, code 2 |

## Checklist of all designs (automatic check at three window sizes)

Check per design at 1366 × 768, 1920 × 1080 and 2560 × 1,440 pixels, connected to DK0TE, Morse and plain-text panels filled with long text. Checked: **contrast of every visible text** according to WCAG (at least 4.5 : 1, large text 3 : 1; measured against the background actually displayed), overflow/cut-off areas, elements spanning the full window height, hidden controls, horizontal scrolling. In addition, the screenshots were inspected. The list dates from 2026-12-05 and shows the 29 designs of that time with their numbering then; now there are 27 (former nos. 15 and 23 were dropped, and the smartphone design is now at the end).

“✓” = no issues. “K” = number of texts below the contrast threshold, “L” = layout finding.

| Design | 1366 × 768 | 1920 × 1080 | 2560 × 1440 | affected |
|---|---|---|---|---|
| 1 · Professional communications receiver | ✓ | ✓ | ✓ | – |
| 2 · Classic valve world receiver | ✓ | ✓ (fixed, measurement residue see evidence) | ✓ | note “word spaces added” |
| 3 · Military / naval | ✓ | ✓ | ✓ | – |
| 4 · Retro 70s hi-fi | ✓ | ✓ | ✓ | – |
| 5 · Glass / dark modern | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #baender-rundfunk button.taste |
| 6 · Lab instrument | ✓ | ✓ | ✓ | – |
| 7 · Amber display | ✓ | ✓ | ✓ | – |
| 8 · Light / daylight | ✓ | ✓ | ✓ | – |
| 9 · High contrast / accessible | ✓ | ✓ | ✓ | – |
| 10 · Minimalist | ✓ | ✓ | ✓ | – |
| 11 · HUD cockpit | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #baender-rundfunk button.taste |
| 12 · Orbit | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #modi button.taste |
| 13 · Starship bridge | ✓ | ✓ | ✓ | – |
| 14 · Neon cyberpunk | ✓ | ✓ | ✓ | – |
| 15 · Window tiles | ✓ | ✓ | ✓ | – |
| 16 · Touch console | 0 K / 1 L | ✓ | ✓ | #empf-info |
| 17 · White lab of the future | ✓ | ✓ | ✓ | – |
| 18 · Mars station | ✓ (fixed) | ✓ | ✓ | – |
| 19 · Hologram | 1 K / 0 L | 2 K / 0 L | 1 K / 0 L | #baender-rundfunk button.taste |
| 20 · Control rail | ✓ | ✓ | ✓ | – |
| 21 · 1920s crystal/valve radio | 1 K / 0 L | 1 K / 0 L | 1 K / 0 L | #anz-band |
| 22 · 1950s radiogram | 6 K / 0 L | 6 K / 0 L | 6 K / 0 L | #frequenz span.ziffer |
| 23 · 1960s portable radio | ✓ | ✓ | ✓ | – |
| 24 · 1970s shortwave world receiver | ✓ | ✓ | ✓ | – |
| 25 · 1980s scanner with LCD | ✓ | ✓ | ✓ | – |
| 26 · 1990s PC software | 6 K / 0 L | ✓ | ✓ | #frequenz span.ziffer |
| 27 · 2000s skeuomorphic | 6 K / 0 L | 6 K / 0 L | 6 K / 0 L | #frequenz span.ziffer |
| 28 · Smartphone app | ✓ | ✓ | ✓ | – |
| 29 · 19-inch rack equipment | ✓ | ✓ | ✓ | – |

**Two real findings fixed (2026-12-05, second round of checks):**

- **Design 18 · Mars station, “Disconnect” button at 1,366 pixels:** The gradient of the active buttons ended at the bottom in dark orange (#c44a10). Dark text on it gave only 4.1 : 1. The gradient is now lighter (#ff8a45 → #e2601c). Re-measurement: no more findings. This applies to all active buttons in this design.
- **Design 2 · Valve, plain-text panel:** The addition “(word spaces added: …)” took on the page's light text color, even though the panel is cream-colored in this design. That gave about 1.3 : 1, i.e. barely visible. The addition now takes the panel's text color (italic, slightly smaller), in all designs. The automatic measurement still reports 1.3 : 1 for this two-line entry because its measuring field spans the lines. The enlarged crop below shows that the text is now easily readable.

**Assessment of the remaining findings – visual inspection with enlarged crops:** The reports for the frequency digits (designs 22, 26, 27), the currently lit band buttons (5, 11, 19), the round mode button (12) and the band display (21) are measurement errors. There, the measuring method picks up the background from glowing frames, gradients or rounded corners. For the frequency digits, it also rates the deliberately dimmed leading zero (placeholder digit as on real displays) as “illegible”. The crops below were taken at double resolution. All affected texts are easily readable in them. In the touch design (16), the long receiver name is deliberately shortened with “…” at 1,366 pixels.

### Evidence (enlarged crops, double resolution)

![Design 17 · Mars station (no. 18 at the time), 1,366 px: “Disconnect” button after the fix](bilder/en/pruef_18_trennen.jpg){width=30%}

![Design 2 · Valve, 1,920 px: plain-text panel with readable addition “(word spaces added: 73 GM)” after the fix](bilder/en/pruef_02_klartext.jpg){width=45%}

![Design 5 · Glass: active band button “49 m” – easily readable (measurement error at the glowing frame)](bilder/en/pruef_05_band.jpg)

![Design 11 · HUD cockpit: active band button “49 m” – easily readable](bilder/en/pruef_11_band.jpg){width=40%}

![Design 12 · Orbit: round button “AM” – easily readable (measurement error at the gradient)](bilder/en/pruef_12_am.jpg)

![Design 18 · Hologram (no. 19 at the time): active band button “49 m” – easily readable](bilder/en/pruef_19_band.jpg){width=60%}

![Design 20 · 1920s crystal/valve radio (no. 21 at the time): band display “49 m” – easily readable](bilder/en/pruef_21_bandanzeige.jpg)

![Design 21 · Radiogram (no. 22 at the time): frequency digits – easily readable, only the leading zero is deliberately dimmed](bilder/en/pruef_22_frequenz.jpg)

![Design 24 · PC software (no. 26 at the time, 1,366 px): frequency digits – easily readable](bilder/en/pruef_26_frequenz.jpg)

![Design 25 · Skeuomorphic (no. 27 at the time): frequency digits – easily readable](bilder/en/pruef_27_frequenz.jpg)

**Fixed in this round:** Illegible right-hand panel in several designs (now the design's display color, no dimming, no italics, at least 13 pixels), timestamps, “WpM/Hz/dB” labels, clocks and control values in the wood, cream and gray designs, Aqua buttons in the skeuomorphic design, active buttons in 8 designs, text in Mars station and scanner, header in narrow windows (now wraps instead of overlapping), frequency display adapts automatically to the available width, side panel stacked instead of side by side in windows under 1,750 pixels, S-meter without jumping, smartphone design with limited heights.

**Not yet perfect:** With heavy fading and very fast Morse above 40 WpM, the decoder still makes errors. When several stations in the wide filter are equally loud, it follows the loudest; a switch can cost a few characters. The plain-text translation cannot fully guess the decoder's reading errors. They are, however, marked as such instead of as a dictionary gap.

## Version 1.5.1: help texts and “Copy” (2026-12-05)

**Fixed:** (1) The hover help on the “Design” selection field mentioned “ten designs”; the number now comes from the design list (27). (2) The help for the service buttons mentioned “aviation weather”, which does not exist; it now lists the real buttons. (3) “⧉ Copy” reported “Morse text … copied” for other modes too; now e.g. “RTTY text (oldest line first) copied to the clipboard.” or “No RTTY text yet.” If the clipboard is blocked, the visible mode text is selected instead of the hidden Morse column. (4) The help for the Morse column explains invalid tone sequences as dot-dash patterns such as [·−−·−] (the former character ▯ has not been output by the program since version 1.3).

**New test `tools/tests/test_kopieren.py`:** Morse and RTTY operation, each with the clipboard allowed and blocked (4 cases), plus the three help texts. Checked: the message for empty output, the clipboard content in chronological order and, for the fallback path, that the selection lies in the visible output field. Images in `tools/tests/ergebnis_kopieren`. Result: **passed**.

![Copy in RTTY operation with the clipboard blocked: the visible mode text is selected](bilder/en/test_kopieren_rtty.png){width=80%}

**Permanent tests after the change (port 8099):** `test_reihenfolge.py` passed (5 min 38 s). `test_aufnahme.py` passed for the two Morse recordings h_dl1abc.wav and z_echt_7015.wav. A complete run over all recordings in the folder `tools/tests/aufnahmen` now takes over 25 minutes, because since version 1.5 it also contains large recordings of other modes (NAVTEX, weather fax, about 150 MB in total), which the test also sends through the Morse decoder; it was aborted after 25 minutes without an error message. `test_buendig.py` passed (324 cases, 1 min 54 s). This test measures alignment and heights, but not whether the buttons can be clicked – so it does not find the following bug.

**Found along the way (not fixed at the time, not part of the release; fixed since version 1.6.0):** In design 27 “Smartphone app”, at window widths up to about 1,600 pixels, the Morse output field lies over the “Auto”, “Copy” and “Clear” buttons; they are visible but cannot be clicked, and the output field is only about 60 pixels high. At 1366 × 768, this also affects the “Auto” switch in designs 9 and 15. At 1920 × 1080 it does not occur in any design.

## Version 1.6.1: click test for all controls (2026-12-08)

**Reason:** the owner’s approval on 2026-12-08 of the question from 2026-12-05 (“fix the layout bug in design 27 and add a click test”). Re-checking showed: the “buttons covered” bug had already been fixed in version 1.5.8, and since version 1.6.0 `test_aufnahme.py` only sends Morse recordings through the Morse decoder (the recordings of the other signal types are checked by their own tests). So only the extended click test was new.

**`tools/tests/test_klickbar.py` extended:** previously it checked 5 controls of the side panel at 3 window sizes. Now it additionally checks **every visible control** of the interface (buttons, sliders, switches, selection lists, tabs, memories, band and service buttons): each is scrolled to the middle of the window, and `elementFromPoint` must return the element itself at its centre. Five window sizes: phone width 390 × 844, 1366 × 768, 1600 × 900, 1920 × 1080, 2560 × 1440. The side panel is first set to “Morse (CW) with plain text”. This was necessary because the test settings still contained “RTTY” from another test, and then “Auto” and “Hide noise” are hidden on purpose: the old test therefore reported 81 false errors. Problem cases are photographed with a red frame (`tools/tests/ergebnis_klickbar`).

**Bug found (fixed in 1.6.1):** design 27 “Smartphone app” at phone width (390 px): the Morse and plain-text columns stood side by side, each only about 150 px wide; “Clear” lay over “Hide noise”. Below a window width of 560 px the two columns are now stacked (CSS only, `kontrast.css`; all other designs, including design 26 “Rack”, unchanged).

![Design 27 at phone width after the fix: “Copy”, “Clear”, “Plain text” and “Hide noise” can be clicked freely](bilder/en/test_klickbar_handy390.png){width=40%}

**Results (port 8099, version 1.6.1):**

| Test | Scope | Result | Duration |
|---|---|---|---|
| `test_klickbar.py` | 27 designs × 5 sizes = 135 cases, 15,660 element checks | passed | 2 min 1 s |
| `test_buendig.py` | 324 cases | passed | 1 min 54 s |
| `test_reihenfolge.py` | all designs, 3 sizes | passed | 5 min 36 s |
| `test_sprache.py` | 27 designs × 3 sizes, English | passed (in the first run one contrast measurement error for design 9 @ 1366 – 1.0 : 1 at “kHz”, “CW”, “Band”; did not recur in three repetitions, English and German) | 1 min 45 s |
