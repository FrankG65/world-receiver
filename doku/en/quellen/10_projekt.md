# Project Overview

## Goal

The **Weltempfänger (World Receiver)** is meant to receive a large range of broadcast and other radio frequencies and make them audible or visible. It is based on a software-defined radio (SDR) on an Ubuntu computer with a local web interface (the program now also runs under Windows 10 and 11).

All technical terms and abbreviations are explained in the chapter **“Glossary: Technical Terms and Abbreviations”** at the end of the documentation.

## Requirements from the Project Owner (2026-12-04)

1. All necessary files, tools and programs are located in the directory `~/Weltempfaenger`. Access is via Claude Remote Control.
2. There is a PDF file that is always up to date. It contains everything that has been researched, tested and developed, the project owner's requirements, all commands a user needs to know to start and operate the programs and websites, as well as the time periods and tokens of every task.
3. The same content is available on a local website, which is likewise always up to date.
4. The project starts from scratch. Claude gathers all information by itself.
5. There is neither a deadline nor a budget. The choice of tools is up to Claude. No other people are involved.
6. Every command in the documentation includes the `cd` command into the project folder.
7. Technical terms and abbreviations (e.g. DX bands, SDR) are always explained, collected in the chapter “Glossary: Technical Terms and Abbreviations” at the end of the documentation.
8. **Step 1:** Find out which frequencies are used for transmitting, what is transmitted there and by whom. After that, the project owner decides which ranges the Weltempfänger should receive and make audible.
9. Stage 1: PC program that displays all possible frequencies and makes them audible; also reception via internet receivers. Location in Germany; antennas indoors without restriction, on a balcony with limited space (e.g. behind a parapet).
10. Decision of 2026-12-04: First only the program for reception via the internet; hardware later (then the “Recommended” package).
11. MUST for the program: professional world-receiver look, very detailed user manual, hover help (tooltips) on every control that can be switched off (what happens when pressing, turning, sliding).
12. 10 design variants of the interface to choose from (2026-12-04).
13. Morse decoder: detected Morse code (of any kind) is translated automatically and shown at the edge in a vertical panel (2026-12-05).
14. Keep all previous designs, plus 10 futuristic ones and 10 as a cross-section of all eras, each also with its own arrangement of the controls (2026-12-05).
15. The active or most recently used button (bands, services, mode, memory slot, slider) gets a glowing frame in the style of the design (2026-12-05).
16. The live Morse example from the test goes into the user manual as a step-by-step example (2026-12-05).
17. Second vertical panel “Plain text (German)” next to the Morse decoder (today “Klartext (Deutsch)” in German mode, “Plain text (English)” in English mode, where it explains in English): translates abbreviations, Q codes, reports, callsigns with country of origin; offline, without passing on the content (2026-12-05).
18. Drop-down lists (design, step, speed) in the style of the respective design instead of bright system lists (2026-12-05).
19. Resolve “Not in dictionary” more precisely (internet sources), newest messages at the top in both panels, improve designs 22 and 27, remove no. 28 (numbers at that time; today no. 21 “1950s radiogram” and no. 25 “2000s skeuomorphic”, no. 28 was “Flat/Material”), shorten the smartphone window, thorough error check of all designs (2026-12-05).
20. Right panel easy to read in all designs (contrast), S-meter must not jump, keep the large magic eye in design 22 (today no. 21), check the proven decoder, use live spots for comparison (2026-12-05).
21. **Every new line or detection appears ABOVE the previous one, in BOTH columns (Morse and plain text).** Not only new sections, but every single word; text must never keep growing downwards. Every Morse line has a matching plain-text line with the same time and order (2026-12-05, 02:05).
22. Contrast in the right column and below the tuning knob (design 21), right column in designs 23 and 26, the S-meter scale in design 28 must not jump when the dBm value changes, the large green eye in design 22 stays with an easily readable scale (2026-12-05, 01:32; numbers at that time: 21 → today 20, 22 → 21, 26 → 24, 28 → 27; no. 23 “Portable radio” was removed later).
23. Search for and use translations, identifiers and lists on the internet so that as little as possible remains untranslated (2026-12-05, 01:32).
24. The project owner has **no amateur radio callsign**. The Reverse Beacon Network (RBN) is therefore not used; comparison stays with the public DX cluster (2026-12-05, 02:05).
25. Fix connection drops to the receiver: no need to reconnect constantly (2026-12-05, 11:57).
26. Remove designs 15 “Window tiles” and 23 “1960s portable radio”, move the smartphone app to the last position (2026-12-05, 11:57). Since then 27 designs.
27. Decode and display all other unobjectionable kinds of radio traffic: weather fax, RTTY, NAVTEX, FT8/FT4, WSPR, SSTV, DRM, DCF77 time signal, NCDXF beacons, plus PSK31. Not: HFDL, ACARS, ALE, DSC (2026-12-05, 11:57).
28. The output fields of the two columns at the edge start at the same height; “Copy” and “Clear” are side by side at the same height, in all designs and window sizes (2026-12-05, 13:53).
29. Footer as a grid: “Auto” and “Plain text” at the same height; “Copy” left-aligned below “Auto”; “Hide noise” left-aligned below “Plain text” and level with the buttons; labels of “Copy” and “Clear” at the same height (2026-12-05, 14:28).
30. “Clear” right-aligned with the output field of the Morse column, “Copy” left-aligned below it (2026-12-05, 17:22).
31. **Favorite design = no. 1 “Professional communications receiver”** (2026-12-06, 03:24). Default setting, basis of the manual screenshots, tested especially thoroughly; all other designs remain selectable.
32. Every status and error message gets an ⓘ info note that makes the reason clear (reason, original message from the receiver, what the program does, what you can do) (2026-12-06, 07:42).
33. Zooming in the spectrum and waterfall to place the crosshair precisely (2026-12-06, 07:58).
34. Explain the meaning of indicators directly in the display, e.g. yellow dot in the S-meter = squelch threshold (2026-12-06, 08:13).
35. Horizontal tuning wheel directly below the tuning knob; both move in sync, the step size applies to both (2026-12-06, 08:16).
36. Improve Morse detection so that “illegible / interference” and “probably a reading error” occur as rarely as possible, without inventing translations (2026-12-06, 07:47).
37. Publication on GitHub (2026-12-06, 12:04): a separate publication folder without personal data (name, paths, place of residence, details of the house, settings, logs, recordings); the project owner uploads it personally with GitHub Desktop. English version in its own subdirectory (`doku/en/`), language switch DE/EN in the interface. **Every future change to the interface or the documentation is also carried over into English.**
38. License: GNU GPL 3.0 (the project owner's decision, 2026-12-06).
39. Windows version for Windows 10 Home and later, without a Python installation, tested in a real Windows environment; long design names shortened in the button (2026-12-06, 16:07). No test windows on the project owner's screen (tests without windows).
40. Publish no errors: before every publication, check the PDFs and websites for errors of all kinds (visual check, spelling DE/EN, content, links, personal data); `tools/pdf_pruefen.py` must report “no findings” (2026-12-06, 19:38).

## Project Plan

| No. | Step | Status |
|---|---|---|
| 1 | Research: frequencies, content, operators, legal situation, hardware | **done** (2026-12-04) |
| 2 | The project owner selects the ranges (selection list in the chapter “Research 1: What the Weltempfänger Can Still Hear in 2026”) | **done:** The project owner wants Stage 1 = all frequencies (2026-12-04) |
| 3 | Specify and procure hardware and antennas | **postponed**, later the “Recommended” package (approx. €600) |
| 4 | Internet reception program (Stage 1a) | **Program is running** (version 1.0, 2026-12-04). Steps 1–4 complete. Version 1.5 (2026-12-05): **11 additional modes of radio traffic** (RTTY, NAVTEX, weather fax, SSTV, PSK31, FT8, FT4, WSPR, DCF77, NCDXF beacons, DRM), keeping the connection (warning, keep listening, reconnect, fallback); Morse decoder with plain text (**every new word as a line at the very top**, English-German dictionary, beacon identifiers), DX cluster comparison, glowing frames, drop-down lists in design style, **27 designs**, all tested (chapter “Tests and checklist”, permanent test suite in `tools/tests`), favorite design no. 1 chosen (2026-12-06). **Version 1.6.0 (2026-12-06): interface switchable between German and English, English documentation, ready for publication on GitHub** (section “Publication on GitHub”), Windows version for Windows 10 Home and later |
| 5 | Extend the program with own hardware | open |

## Commands for Users

All commands are entered in a terminal. Every command starts by changing into the project folder, so it is clear where it is executed.

**Start the project website** (local, port 8070; the browser opens by itself). Quit with Ctrl+C:

```
cd ~/Weltempfaenger && ./website_starten.sh
```

Options: `--ohne-browser` (without browser), `--port 8071`, `--neu-starten` (replace a running website without asking), e.g. `cd ~/Weltempfaenger && ./website_starten.sh --ohne-browser`.

**Website via the running program:** open `http://localhost:8080/doku` in the browser (PDF: `http://localhost:8080/doku/Weltempfaenger_Projektdokumentation.pdf`), English `http://localhost:8080/doku/en/`.

**Create or update the publication folder for GitHub** (cleaned, checked, local Git state; uploads nothing):

```
cd ~/Weltempfaenger && ./veroeffentlichung_erstellen.sh
```

**Open the English interface directly:** `http://localhost:8080/?lang=en` (German: `?lang=de`). **Terminal messages in English:** `cd ~/Weltempfaenger && WELTEMPFAENGER_LANG=en ./weltempfaenger_starten.sh`

**Build the Windows package** (result `dist/Weltempfaenger-Windows-<version>.zip`; the decoders need `sudo apt install mingw-w64`):

```
cd ~/Weltempfaenger && ./veroeffentlichung_erstellen.sh && tools/windows_dekoder_bauen.sh && tools/windows_paket_bauen.sh
```

**Start the Windows test VM** (without a window; first provide the package as `tools/windows_vm/test.iso`, see chapter “Tests and checklist”) **and check it from outside:**

```
cd ~/Weltempfaenger && tools/windows_vm/vm_starten.sh &
cd ~/Weltempfaenger && tools/venv/bin/python tools/windows_vm/vm_test.py
```

**Click test: can every visible control be clicked?** (all 27 designs × 5 window sizes incl. phone width, about 5 min; images of problem cases in `tools/tests/ergebnis_klickbar`):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_klickbar.py; tools/tests/testserver.sh stop
```

**Language test (27 designs × 3 sizes, English):**

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_sprache.py; tools/tests/testserver.sh stop
```

All other tests run in German; in English with `TEST_SPRACHE=en` placed in front, e.g. `cd ~/Weltempfaenger && TEST_SPRACHE=en tools/venv/bin/python tools/tests/test_profi.py`.

**View the website without a server:**

```
cd ~/Weltempfaenger
xdg-open doku/website/index.html
```

**Open the PDF:**

```
cd ~/Weltempfaenger
xdg-open doku/en/World_Receiver_Documentation.pdf
```

**Regenerate PDF and website** (uses pandoc from `tools/` and Google Chrome):

```
cd ~/Weltempfaenger
./doku/build.sh
```

**Start the Weltempfänger program** (internet reception, opens the browser at http://localhost:8080). Quit with Ctrl+C in the terminal:

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh
```

**Start the Weltempfänger program without opening the browser** (then open http://localhost:8080 yourself):

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh --kein-browser
```

**Stop the running version and restart without asking** (e.g. after an update; without this option the start script asks “Stop the running instance and restart? (y/n)” if the Weltempfänger is already running):

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh --neu-starten
```

**Start the Weltempfänger program on a different port** (if 8080 is used by another program, then http://localhost:8081):

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh --port 8081
```

**Automated tests** (run on port 8099 and do not interfere with the normal program; results and images in `tools/tests/ergebnis_reihenfolge`). Order “newest line at the top” in all 27 designs and 3 window sizes, followed by a real recording through the whole chain:

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_reihenfolge.py && tools/venv/bin/python tools/tests/test_aufnahme.py && tools/venv/bin/python tools/tests/test_buendig.py; tools/tests/testserver.sh stop
```

**Test of “Copy” and help texts** (Morse and RTTY, with and without clipboard, approx. 30 s; images in `tools/tests/ergebnis_kopieren`):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_kopieren.py; tools/tests/testserver.sh stop
```

**Short live test on the DK0TE receiver** (approx. 2 minutes, then disconnects; frequency and mode selectable, further frequencies are scanned in turn):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/live_kurztest.py 7010 cw 7020 7030; tools/tests/testserver.sh stop
```

**Tests of the signal types** (synthetic signals and real recordings, without internet):

```
cd ~/Weltempfaenger && for t in test_rtty_navtex test_fax_sstv test_psk_dcf_ncdxf test_digimodi test_drm; do tools/venv/bin/python tools/tests/$t.py | tail -1; done
```

**Live test of all signal types in the program** (one receiver connection, approx. 15 min; images in `tools/tests/ergebnis_funkarten`):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/live_funkarten.py kiwisdr.inf.dhbw-ravensburg.de 8073; tools/tests/testserver.sh stop
```

**Connection test** (short, approx. 1 min; with `--lang` approx. 70 min at the real 30-minute limit):

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_verbindung.py; tools/tests/testserver.sh stop
```

**Rebuild the FT8/FT4/WSPR decoders** (ft8_lib, wsprd, FFTW in the `tools/` folder, approx. 15 s):

```
cd ~/Weltempfaenger && tools/digimodi_bauen.sh
```

**Test recording from a KiwiSDR** (example: 3 min of DWD radioteletype; DWD = Deutscher Wetterdienst, the German Weather Service):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/kiwi_aufnahme.py --khz 7645.0 --modus usb --sek 180 \
    --datei tools/tests/aufnahmen/rtty.wav
```

**Recapture design images and overview panels:**

```
cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/design_bilder.py; tools/tests/testserver.sh stop
```

**Rebuild the documentation** (website, PDF and F1 manual; happens after every change):

```
cd ~/Weltempfaenger && ./doku/build.sh
```

**Check whether PDF, website and F1 manual are up to date** (program version included, newer than every changed file; runs before every report to the project owner):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/doku_pruefen.py
```

**Rebuild the dictionaries for the plain-text panel** (from the sources in `programm/daten/quellen`):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/daten_bauen.py
```

All details on operation are in the chapter “User Manual” and in the program under F1.

## Publication on GitHub

The folder **`github/Weltempfaenger/`** contains the version ready for publication. It is regenerated from the working copy at any time; personal details are replaced automatically (first name → “the project owner”, own paths → `~/Weltempfaenger`, place of residence and details of the house removed), and the following are never copied: settings, connection logs, recordings, test results, built tools and the Python environment. The script then checks all files and the PDF for any remaining personal data and aborts if it finds anything. Finally it creates a local Git commit (author “Weltempfaenger-Projekt”, no real e-mail address). Nothing is uploaded.

```
cd ~/Weltempfaenger && ./veroeffentlichung_erstellen.sh
```

**Uploading with GitHub Desktop (step by step):**

1. Create or update the publication folder (command above). At the end it must say “PRÜFUNG: keine persönlichen Daten gefunden” (CHECK: no personal data found).
2. Open GitHub Desktop → menu **File → Add Local Repository…** → choose the folder `~/Weltempfaenger/github/Weltempfaenger` → **Add Repository**.
3. Click **Publish repository** at the top. Name: `Weltempfaenger`, description e.g. “Weltempfänger – KiwiSDR world receiver with Morse and digital mode decoders (DE/EN)”. Tick **Keep this code private** if the repository should at first be visible only to you; without the tick it is public. The preselected account is the GitHub account that GitHub Desktop is signed in with.
4. Click **Publish repository** in the dialog. Done – the start page on GitHub shows README.md (English) with a link to the German version.
5. Later updates: run the command above again (it creates a new Git commit), then click **Push origin** in GitHub Desktop.

**Note on the author of the Git commits:** the publication script uses the owner’s GitHub account with its private noreply address as author (from the local file `tools/git_autor.txt`, which is not published), so the commits appear in the GitHub profile without showing the real e-mail address; without this file it uses the neutral author “Weltempfaenger-Projekt”. Each commit also names Claude as co-author (“Co-Authored-By: Claude”), so that GitHub shows the AI’s contribution on the commit and in the “Contributors” list. Anyone who commits changes in GitHub Desktop in the future gets their own GitHub name; for this, GitHub Desktop offers a private noreply address (Settings → Git) so that the real e-mail address does not become public.

**Contents of the repository:** README.md (English), README.de.md, LICENSE (GPL-3.0), THIRD_PARTY_NOTICES.md (third-party components and their licenses), setup.sh (setup on Ubuntu/Debian: Python environment, optionally the FT8/WSPR decoders, pandoc, test tools), requirements.txt, .gitignore, program, start scripts, tools and tests (without recordings), documentation in German (`doku/quellen`, website, PDF) and English (`doku/en/quellen`, `doku/website/en`, `doku/en/World_Receiver_Documentation.pdf`), images.

## Work Log: Duration and Tokens per Step

Times in UTC (German time = UTC + 1 hour). Tokens of the research and report steps are measured. Claude cannot read the tokens of project management (conversation, planning, creating PDF and website) directly. They are estimated and marked “approx.”.

| Date | Task | Period (UTC) | Duration | Tokens |
|---|---|---|---|---|
| [2026-12-04]{.datum} | Project start, follow-up questions to the project owner, recording the requirements | 20:37–20:52 | approx. 15 min (incl. waiting for reply) | approx. 15,000 (estimated) |
| [2026-12-04]{.datum} | Research: VLF, longwave, medium wave | 20:52–20:58 | 5 min 12 s | 79,213 |
| [2026-12-04]{.datum} | Research: shortwave | 20:52–20:57 | 4 min 22 s | 80,463 |
| [2026-12-04]{.datum} | Research: VHF/UHF (30 MHz–1 GHz) | 20:52–20:57 | 4 min 15 s | 82,296 |
| [2026-12-04]{.datum} | Research: above 1 GHz and satellites | 20:52–20:57 | 4 min 44 s | 75,846 |
| [2026-12-04]{.datum} | Research: law, SDR hardware and software | 20:52–20:58 | 5 min 9 s | 83,930 |
| [2026-12-04]{.datum} | Merge the research into a report | 20:58–21:03 | 4 min 30 s | 148,661 |
| [2026-12-04]{.datum} | Create PDF, website, start scripts and place them on the project owner's computer (incl. pandoc installation) | 21:04–21:17 | approx. 13 min | approx. 40,000 (estimated) |
| [2026-12-04]{.datum} | Docs: add `cd` command to the commands | 21:23–21:30 | approx. 7 min | approx. 8,000 (estimated) |
| [2026-12-04]{.datum} | Create glossary with all technical terms | 21:33–21:45 | approx. 12 min | approx. 25,000 (estimated) |
| [2026-12-04]{.datum} | Research 2a: antennas for apartment and balcony | 21:53–21:57 | 3 min 59 s | 102,324 |
| [2026-12-04]{.datum} | Research 2b: SDR receivers, prices, software, PC | 21:53–21:56 | 2 min 36 s | 80,112 |
| [2026-12-04]{.datum} | Research 2c: reception via the internet | 21:53–21:56 | 3 min 15 s | 76,515 |
| [2026-12-04]{.datum} | Hardware advice for Stage 1: write chapter, check against research, glossary, build | 21:52–22:05 | approx. 13 min | approx. 45,000 (estimated) |
| [2026-12-04]{.datum} | Planning the internet reception program | 22:11–22:20 | approx. 9 min | approx. 20,000 (estimated) |
| [2026-12-04]{.datum} | Internet program steps 1+2: server, KiwiSDR connection, receiver directory, EiBi schedule, tests on DK0TE | 22:16–22:23 | approx. 7 min | approx. 45,000 (estimated) |
| [2026-12-04]{.datum} | Internet program step 3: interface, 10 designs, hover help, browser tests | 22:23–22:31 | approx. 8 min | approx. 60,000 (estimated) |
| [2026-12-04]{.datum} | Screenshots, chapter “Design Selection for the Control Panel”, user manual, docs | 22:31–22:40 | approx. 9 min | approx. 50,000 (estimated) |
| [2026-12-04/05]{.datum} | Morse decoder: build, tests with synthetic signals (8 texts, 40 false-alarm attempts), live tests on DK0TE, connection path /ws/kiwi | 22:56–23:28 | approx. 32 min | approx. 120,000 (estimated) |
| [2026-12-04]{.datum} | Layout system, designs 11–30 (at that time 30 designs; now 27), screenshots, touch-ups | 23:28–23:36 | approx. 8 min | approx. 80,000 (estimated) |
| [2026-12-04]{.datum} | Glowing frames for active buttons, live Morse example recorded | 23:34–23:39 | approx. 5 min | approx. 30,000 (estimated) |
| [2026-12-04]{.datum} | Docs: manual (Morse, example 8, glowing frames, arrangements), design chapter 11–30 (at that time 30 designs; now 27), glossary, build | 23:39–23:50 | approx. 11 min | approx. 40,000 (estimated) |
| [2026-12-04]{.datum} | Plain-text panel (dictionary, Q codes, callsign prefixes, splitting), custom drop-down lists, tests, new images of all 30 designs (now 27), usability test | 23:41–23:53 | approx. 12 min | approx. 90,000 (estimated) |
| [2026-12-04]{.datum} | Docs: plain text, drop-down lists, example 8 with the project owner's settings, glossary, build | 23:53–23:58 | approx. 5 min | approx. 25,000 (estimated) |
| [2026-12-05]{.datum} | Research: CW dictionary (12 sources, 461 abbreviations, 60 Q codes) | 00:08–00:12 | 3 min 52 s | 163,596 |
| [2026-12-05]{.datum} | Corrections after the project owner's review: decoder (word gaps), plain text (prefixes cty.dat, classification, joining), newest at the top, designs 22/27/28 (numbers at that time; 22 and 27 are now nos. 21 and 25, no. 28 “Flat/Material” removed), automated check (WCAG, layout) in 3 sizes | 00:08–00:33 | approx. 25 min | approx. 150,000 (estimated) |
| [2026-12-05]{.datum} | Quality round: ggmorse translated and compared, DX cluster spots, reading-error classification, S-meter jump test, contrast of all designs, checklist, docs | 00:33–00:58 | approx. 25 min | approx. 160,000 (estimated) |
| [2026-12-05]{.datum} | Checklist reworked: Mars “Disconnect” button and plain-text note in design 2 fixed, 10 enlarged evidence images, re-measurement of all designs, docs | 01:58–02:10 | approx. 12 min | approx. 60,000 (estimated) |
| [2026-12-05]{.datum} | Project owner's review 01:32 and requirement 02:05: every line at the top in both columns (rework, lines at the same height), permanent test suite (order: 87 cases, recording, live), cache cause fixed, designs 21/22/23/26/28 (numbers at that time: now 20/21/–/24/27, no. 23 removed later), Ding dictionary, radio beacons (NDB) and amateur beacons, Morse similarity, contrast check, docs | 02:10–02:31 | approx. 21 min | approx. 420,000 (estimated) |
| [2026-12-05]{.datum} | Start with port in use: check and prompt in the start script, German message in the server instead of a Python error, tests on port 8099, docs | 08:16–08:21 | approx. 12 min (with preparation) | approx. 45,000 (estimated) |
| [2026-12-05]{.datum} | Project owner's question: further receivable and decodable kinds of communication (overview with recommendation) | 10:44–10:45 | approx. 5 min (with preparation) | approx. 15,000 (estimated) |
| [2026-12-05]{.datum} | Connection drops (causes in the KiwiSDR source code, warning, keep listening, reconnect, fallback, quota for third-party programs, daily limit, 3 long tests), designs 15/23 removed and recaptured, 10 signal types (FT8/FT4 counted as one; now 11) (5 parallel subtasks: RTTY/NAVTEX, fax/SSTV, PSK31/DCF77/NCDXF, FT8/FT4/WSPR, DRM), “Decoding” control panel, test recordings, live tests, docs | 11:57–13:37 | approx. 1 h 40 min | approx. 1,300,000 (estimated; of which subtasks 1,040,000) |
| [2026-12-05]{.datum} | Long test 3 (passed), columns aligned and footer grid based on the project owner's images, continuous test “aligned” (324 cases), new images, docs | 13:37–14:33 | approx. 56 min | approx. 180,000 (estimated) |
| [2026-12-05]{.datum} | NAVTEX recordings 490/518 kHz evaluated, “Clear” right-aligned, continuous test extended, images, docs | 17:22–17:25 | approx. 5 min | approx. 40,000 (estimated) |
| [2026-12-05]{.datum} | User manual fully checked against the program code: start script step by step, header bar/notice bar/status bar, all amateur radio bands, factory assignment of the memory slots, side panel in signal-type mode (Copy, Clear, Large, Save, Rotate), reference of all 10 signal types (now counted as 11) with station lists, options and measured values, troubleshooting signal types, list of all 27 designs with short names, two warning levels, blocked receivers and fallback, keyboard rules, technical notes; 29 new glossary terms; build and check of PDF and website | 19:11–19:21 | approx. 10 min | approx. 260,000 (estimated) |
| [2026-12-05]{.datum} | Program 1.5.1 after the project owner's approval (19:49): design help with count from the design list, services help without “aviation weather”, “Copy” in signal-type mode (message with signal type, fallback marks visible text), Morse help with dot-dash pattern; new cache identifiers; new test test_kopieren.py; continuous tests (order, recording, aligned) on port 8099; layout error found in design 27; manual, tests, build | 19:49–21:08 | approx. 1 h 19 min (of which approx. 45 min test runtime) | approx. 200,000 (estimated) |
| [2026-12-06]{.datum} | Status reported, evening NAVTEX recording evaluated (signal present, decoder faulty → fix commissioned), night recording, DRM schedule as background task; favorite design no. 1: default, check in 39 states (test_profi.py), 2 content errors fixed, new manual images, docs | 03:15–03:47 | approx. 35 min | approx. 160,000 (estimated) |
| [2026-12-06]{.datum} | NAVTEX decoder fixed on a real evening recording (bit order, soft decision, clock tracking; subtask), mandatory case in the continuous test, docs | 03:50–03:51 | approx. 35 min (subtask in parallel) | approx. 330,000 (of which subtask 311,000) |
| [2026-12-06]{.datum} | Connection drops: cause determined (DK0TE ext_api=2, too_busy after 10 s), fallback logic improved, connection log, ⓘ info on all messages (11 reasons), tests, docs | 07:39–07:50 | approx. 30 min (with preparation) | approx. 160,000 (estimated) |
| [2026-12-06]{.datum} | Zooming in the waterfall (mouse wheel, drag a range, double-click, drag the line, zoom level, auto contrast), live test, docs; CW measurement corpus recorded | 07:58–08:06 | approx. 40 min (with preparation) | approx. 140,000 (estimated) |
| [2026-12-06]{.datum} | Morse measurement corpus and baseline measurement, improvement commissioned (subtask); yellow dot explained: label and line in the S-meter, test 81 cases, docs | 08:06–08:19 | approx. 20 min (subtask in parallel) | approx. 90,000 (estimated) |
| [2026-12-06]{.datum} | Horizontal tuning wheel (in sync with the knob), test of synchronization + 27 designs × 3 sizes, layout check, docs | 08:19–08:23 | approx. 20 min (with preparation) | approx. 90,000 (estimated) |
| [2026-12-06]{.datum} | Dragging no longer selects text (wheel, knob, waterfall, sliders; page-wide rule), continuous test 27 designs, docs | 08:32–08:43 | approx. 15 min (with preparation) | approx. 60,000 (estimated) |
| [2026-12-06]{.datum} | Morse detection improved (subtask: narrow filter per tone, tracks, quality measure, plain-text context; 2 more recordings), re-measurement, test speed-up, docs | 08:08–11:19 | approx. 3 h 10 min (subtask in parallel) | approx. 380,000 (of which subtask 317,000) |
| [2026-12-06]{.datum} | Ensured PDF/website are current: program version and build time at the top, website server without cache, check script doku_pruefen.py | 11:23–11:24 | approx. 10 min (with preparation) | approx. 40,000 (estimated) |
| [2026-12-06]{.datum} | website_starten.sh reworked (project owner's Ctrl+C report): Ctrl+C without traceback, browser opens by itself, prompt when port is in use, no error messages on aborted page loads; program serves the docs under /doku; tests on ports 8071/8072/8099, docs | 11:30–11:58 | approx. 30 min | approx. 120,000 (estimated) |
| [2026-12-06]{.datum} | GitHub publication (the project owner's request at 12:04): language switch DE/EN with translation layer (sprache.js, 1,349 texts, 179 patterns), English plain-text mode, English documentation (8 chapters, 6 subtasks + alignment), cleanup and publication script with check (name, paths, place of residence, coordinates, syntax), README EN/DE, LICENSE GPL-3.0, third-party licenses, setup.sh, .gitignore, bilingual start scripts, neutral location; new images DE/EN (27 designs, 2 × 21 manual images); tests: language test 27 × 3, all 13 German continuous tests, fresh clone (setup, start, reception DK0TE, DE/EN, documentation build); version 1.6.0 | 12:04–13:35 | approx. 1 h 31 min (of which subtasks in parallel) | approx. 2,120,000 (of which subtasks approx. 1,670,000) |
| [2026-12-06]{.datum} | Design short names in the button (measurement 27 × 3 × 2, continuous test); Windows version: analysis, start program starten.py, Windows adaptations (port, decoders, encoding, write permissions), Windows package with embedded Python, decoders via MinGW, Windows 10 Home VM (unattended installation, test from outside: reception, FT8, WSPR, documentation), GitHub Actions workflow, documentation DE/EN | 16:07–16:45 | approx. 40 min | approx. 420,000 (estimated) |
| [2026-12-06]{.datum} | Checking the documentation before publication: check script pdf_pruefen.py (hunspell, links, layout, personal data), PDF with page numbers, print layout (images, tables, code), visual check of every page in two passes, proofreading DE/EN in 8 subtasks (about 400 corrections, glossary +73 entries), 2 dead links replaced, program bug “buttons covered” fixed (test_klickbar.py), new manual images, DRM live results added | 19:38–20:40 | approx. 1 h (subtasks in parallel) | approx. 2,100,000 (of which subtasks approx. 1,850,000) |
| [2026-12-06]{.datum} | English images, image language check, final PDF check before uploading in two rounds (4 page checkers each, corrections DE/EN, images retaken, line-break rules) | 21:47–23:05 | approx. 1 h 18 min (subtasks in parallel) | approx. 3,250,000 (estimated; of which subtasks approx. 2,800,000) |
| [2026-12-06]{.datum} | Publication folder: fallback receivers and house details worded neutrally, block list extended, test image retaken | 23:05–23:20 | approx. 15 min | approx. 150,000 (estimated) |
| [2026-12-07]{.datum} | Work log completed, summary by phase | 03:58–04:15 | approx. 17 min | approx. 80,000 (estimated) |
| [2026-12-08]{.datum} | Version 1.6.1 after the owner’s approval (04:31): state checked (layout bug fixed since 1.5.8, recording test since 1.6.0), click test extended to all controls and 5 window sizes, design 27 fixed at phone width, permanent tests, documentation DE/EN, build | 04:31–05:00 | approx. 29 min | approx. 150,000 (estimated) |
| | **Total** | 20:37–05:00 (with breaks, over five days) | approx. 21 h 53 min | **approx. 14,336,000** |

The five research tasks of step 1 and the three research tasks 2a–2c each ran in parallel, which is why the sum of the individual durations is greater than the time period.

**Summary by phase** (sum of the individual durations; subtasks running in parallel count separately):

| Phase | Steps | Duration | Tokens |
|---|---|---|---|
| Project start and frequency research | 7 | approx. 43 min | approx. 565,000 |
| Documentation: PDF, website, glossary | 3 | approx. 32 min | approx. 73,000 |
| Hardware advice stage 1 | 4 | approx. 23 min | approx. 304,000 |
| Program 1.0: planning, server, interface, designs | 7 | approx. 57 min | approx. 325,000 |
| Morse decoder and plain text (1.1–1.3) | 8 | approx. 2 h 16 min | approx. 1,189,000 |
| Modes and decoders (1.4–1.5) | 6 | approx. 6 h 25 min | approx. 2,300,000 |
| Operation, connections, stability (1.4–1.5) | 11 | approx. 5 h 7 min | approx. 1,310,000 |
| GitHub publication with English version (1.6) | 1 | approx. 1 h 31 min | approx. 2,120,000 |
| Windows version (1.6) | 1 | approx. 40 min | approx. 420,000 |
| Checks before publication, English images, work log | 4 | approx. 2 h 50 min | approx. 5,580,000 |
| Follow-up after publication (1.6.1) | 1 | approx. 29 min | approx. 150,000 |
| **Total** | 53 | **approx. 21 h 53 min** | **approx. 14,336,000** |

## Documentation Change History

| Version | Date | Change |
|---|---|---|
| 1 | [2026-12-04]{.datum} | First version: requirements, project plan, Research 1 (frequency allocation), work log |
| 2 | [2026-12-04]{.datum} | Commands: every command with `cd` into the project folder (project owner's request); pandoc is located in `tools/` |
| 3 | [2026-12-04]{.datum} | New chapter “Glossary: Technical Terms and Abbreviations” with all technical terms and abbreviations (project owner's request) |
| 4 | [2026-12-04]{.datum} | New chapter “Hardware Proposal for Stage 1” (antennas, receivers, packages with costs, interference, internet reception, software); project plan and requirements updated |
| 5 | [2026-12-04]{.datum} | New chapter “Plan: Internet Reception Program (Stage 1a)”; project plan and requirements (MUST requirements) updated |
| 6 | [2026-12-04]{.datum} | Weltempfänger program 1.0 (internet reception); new chapters “Design Selection for the Control Panel” and “User Manual” with images; commands for starting the program; project plan updated |
| 7 | [2026-12-05]{.datum} | Program 1.1: Morse decoder, glowing frames, designs 11–30 with their own arrangement (at that time 30 designs; now 27); manual extended with Morse decoder, example 8 (live Morse 40 m), glowing frames and arrangements; design chapter extended with nos. 11–30; glossary extended |
| 8 | [2026-12-05]{.datum} | Program 1.2: plain-text panel (German) next to the Morse decoder, custom drop-down lists in design style, error in design 26 (now no. 24) fixed; all 30 designs (now 27) recaptured and tested for usability; manual extended with plain text, drop-down lists and the project owner's Morse settings; glossary extended |
| 9 | [2026-12-05]{.datum} | Program 1.3: newest messages at the top, adaptive word gaps, invalid tone sequences as dot-dash patterns, plain text with cty.dat prefixes, extended dictionary, reading-error classification and DX cluster comparison; design 28 removed (at that time 29 designs; now 27), designs 22/27/28 reworked (numbers at that time; 22 and 27 are now nos. 21 and 25), contrast of all designs, S-meter without jumping; new chapter “Tests and checklist” |
| 10 | [2026-12-05]{.datum} | Checklist: two real contrast errors fixed (design 18, now no. 17, active buttons, plain-text note “word gaps added”), measurement errors documented with 10 enlarged crops |
| 11 | [2026-12-05]{.datum} | Program 1.4: every new word as its own line at the very top in the Morse and plain-text columns (requirement 21), lines at the same height, “▲ new messages”, copying in chronological order; plain text with Ding dictionary, radio beacon (NDB)/amateur beacon identifiers and Morse similarity; no more browser cache; designs 21, 23, 26, 28 (numbers at that time: now 20, –, 24, 27; no. 23 removed later) and header bar message improved; requirements 21–24 (incl. no callsign, hence no RBN); test suite in tools/tests; manual, tests, glossary |
| 12 | [2026-12-05]{.datum} | Start script checks for a port in use: asks “Stop the running instance and restart? (y/n)” (on a German system “Laufende Version beenden und neu starten? (j/n)”), option `--neu-starten`, hint about `--port` if another program is using it; server without Python error output; manual (starting, troubleshooting), commands, tests |
| 13 | [2026-12-05]{.datum} | New section “Expansion options: further kinds of radio traffic” in the plan chapter (weather fax, RTTY, NAVTEX, FT8/WSPR, PSK31, SSTV, DRM, time signals) |
| 14 | [2026-12-05]{.datum} | Program 1.5: keeping the connection (warning before the 30-minute limit, “I'm still listening”, “Keep listening”, automatic reconnect, fallback, daily limit, quota for third-party programs); designs 15 and 23 removed, smartphone moved to the end (27 designs, new images); 10 new signal types (FT8/FT4 counted as one; now 11) with the “Decoding” control panel, station lists, image and map display; manual, tests (with evidence images), glossary, requirements 25–27 |
| 15 | [2026-12-05]{.datum} | Side columns aligned at top and bottom, footer grid (Auto/Plain text, Copy/Clear/Hide noise), continuous test “aligned”; long connection test passed; new design and manual images |
| 16 | [2026-12-05]{.datum} | “Clear” right-aligned with the Morse output field (requirement 30), NAVTEX results 490/518 kHz, new images |
| 17 | [2026-12-05]{.datum} | User manual adapted to the actual feature set of program version 1.5: new sections “What the start script does step by step”, “The side panel in signal-type mode”, “Reference: all signal types in detail” (RTTY, NAVTEX with all 25 stations and transmission windows, weather fax, SSTV, PSK31, DCF77, DRM, FT8/FT4, WSPR, NCDXF), “Troubleshooting the signal types”, “The two warning levels before the inactivity limit”, “Blocked receivers (⛔) and fallback step by step”, hover help step by step, table of all 27 designs with number, short name and description; outdated information corrected (ten or 29 designs, warning time, design short names, program files, settings); amateur radio bands, factory assignment of the memory slots, troubleshooting and technical notes added; 29 new glossary terms |
| 18 | [2026-12-05]{.datum} | Program 1.5.1: help texts (design count, services, invalid Morse tone sequences) and “Copy” in signal-type mode corrected; new test test_kopieren.py; manual (copying, troubleshooting with layout error in design 27), chapter “Tests and checklist”, commands |
| 19 | [2026-12-06]{.datum} | Favorite design no. 1 (requirement 31): default, all manual images retaken in design 1, check in 39 states, corrections (do not join NAVTEX text into callsigns, do not translate decoder messages); NAVTEX and DRM status |
| 20 | [2026-12-06]{.datum} | Program 1.5.2: NAVTEX decoder fixed (bit order LSB first, among others), real marine weather report from Pinneberg as a mandatory test; manual (NAVTEX daytime/evening), tests, glossary |
| 21 | [2026-12-06]{.datum} | Program 1.5.3: connection drops (quota for third-party programs DK0TE = 2) – fallback improved, connection log, ⓘ info on all messages (requirement 32), troubleshooting with a list of all messages, tests |
| 22 | [2026-12-06]{.datum} | Program 1.5.4: zooming in the waterfall (mouse wheel, Shift/Ctrl tuning, drag a range, double-click, drag the tuning line, zoom level, automatic contrast), manual with images, test, glossary |
| 23 | [2026-12-06]{.datum} | Program 1.5.5: S-meter explains the squelch directly (label at the dot, line below); manual with image, test |
| 24 | [2026-12-06]{.datum} | Program 1.5.6: horizontal tuning wheel below the tuning knob, in sync with the knob (all tuning methods), manual with image, glossary, test |
| 25 | [2026-12-06]{.datum} | Program 1.5.7: dragging on controls no longer selects text (text columns remain selectable), continuous test |
| 26 | [2026-12-06]{.datum} | Program 1.5.8: new Morse detection (narrow filter per tone, up to 4 tracks, word-by-word output with quality measure, plain-text context for callsigns and contests); before/after measurement, manual (tips), glossary |
| 27 | [2026-12-06]{.datum} | Website and PDF show build time and program version at the top; website_starten.sh serves without browser cache; new check script tools/doku_pruefen.py (requirement 2 secured) |
| 28 | [2026-12-06]{.datum} | Website start: new section “Viewing the project website and PDF” in the manual (Ctrl+C, `--ohne-browser`, `--port`, `--neu-starten`, http://localhost:8080/doku); commands, tests, log |
| 29 | [2026-12-06]{.datum} | Version 1.6.0: requirements 37/38, section “Publication on GitHub”, commands (publication, `?lang=en`, language test), English version of all chapters in `doku/en/quellen` (website `doku/website/en`, PDF `doku/en/World_Receiver_Documentation.pdf`, F1 in English); manual: language switch, /doku/en; tests; glossary (Git, GitHub, GPL-3.0, repository, commit, language switch, THIRD_PARTY_NOTICES) |
| 30 | [2026-12-06]{.datum} | Chapter “Windows 10 and 11 (Home and Pro)” in the manual, Windows tests with evidence images from the VM, design short names, requirement 39, commands (Windows package, VM test), glossary (batch file, cross-compiler, embedded Python, SmartScreen, VM/QEMU/KVM, Wine) |
| 31 | [2026-12-06]{.datum} | Full review before publication: all chapters proofread (DE/EN), outdated statements explained with “at that time/now”, cross-references to exact chapter names, glossary extended and sorted, PDF with page numbers and new print layout, new manual images, section “Checking the documentation before publication” in the tests, DRM results, requirement 40 |
| 32 | [2026-12-06]{.datum} | All images of the English documentation with the English interface: Windows images with English Windows, 19 test evidence images recreated (tools/belegbilder_en.py); image language check without exceptions via OCR in pdf_pruefen.py; addendum in the chapter “Tests and checklist” |
| 33 | [2026-12-06]{.datum} | Final overall check: spelling, assignments, line breaks (non-breaking spaces between number and unit, table rows), distances from the place of residence removed, chapter Hardware in EN, bookmarks/tags in the PDF, glossaries DE/EN identical |
| 34 | [2026-12-07]{.datum} | Work log completed (up to 2026-12-07) and renamed “Work Log: Duration and Tokens per Step”, new summary by phase |
| 35 | [2026-12-07]{.datum} | Publication: Git author is the owner’s GitHub account (private noreply address), Claude as co-author in every commit, “Contributors” section in the README |
| 36 | [2026-12-08]{.datum} | Program 1.6.1: click test for all controls at 5 window sizes (Tests chapter, commands), design 27 fixed at phone width, glossary “elementFromPoint”, manual (version, troubleshooting) |
