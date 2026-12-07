# Weltempfänger (World Receiver)

**Listen to longwave, medium wave and shortwave from all over the world – in your browser, through public internet receivers (KiwiSDR) – and let the program decode Morse code, RTTY, NAVTEX, weather fax, SSTV, PSK31, FT8/FT4, WSPR, DCF77, NCDXF beacons and DRM.**

[Deutsche Fassung → README.de.md](README.de.md)

![Weltempfänger in design no. 1 “Professional communications receiver”](doku/bilder/en/anl_gesamt.jpg)

## What it does

- **About 840 public KiwiSDR receivers** on a world map and in a list, sorted by distance from your location; favourites, free-slot display, automatic fallback receiver when a receiver is full or disconnects.
- **Receiver front panel** with frequency display, S-meter, tuning knob and horizontal tuning wheel, keypad, bands, modes (AM, SAM, LSB, USB, CW, NBFM), bandwidth, squelch, AGC/RF gain, recording, 10 memory channels.
- **Spectrum and waterfall** with zoom (mouse wheel, drag a range, double-click to tune onto a signal), station names from the EiBi schedule and “on air now”.
- **Morse decoder** with plain-text column: abbreviations, Q codes, callsigns with country, signal reports, locators – explained in English or German.
- **10 further digital modes**: RTTY (DWD weather), NAVTEX, weather fax (DWD), SSTV, PSK31, FT8/FT4 and WSPR (with world map), DCF77 time signal, NCDXF/IARU beacons, DRM (via the receiver's DRM extension).
- **27 designs** from 1930s tube radio to sci-fi HUD; **German/English switch** in the header (DE | EN).
- **Hover help** on every control and a detailed manual (key F1).

## Requirements

- Linux (tested on Ubuntu 24.04 and newer), Python 3.10+, a current browser (Chrome/Chromium or Firefox), internet access.
- Optional: gcc, make, git (FT8/FT4 and WSPR decoders), Chromium/Chrome (documentation PDF).

## Installation

```
git clone https://github.com/FrankG65/World-Receiver.git ~/Weltempfaenger
cd ~/Weltempfaenger && ./setup.sh --digimodes
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

The browser opens **http://localhost:8080**. Click **📡 Receivers** to choose a receiver or **⏻ Connect** to use the default one. Stop the program with **Ctrl+C** in the terminal.

`setup.sh` options: `--digimodes` (build FT8/FT4 and WSPR decoders), `--docs` (pandoc for building the documentation), `--dev` (test tools), `--all`. Missing system packages are listed with the matching `sudo apt install …` command; the script itself never uses sudo and installs everything inside the project folder.

Start options of `weltempfaenger_starten.sh` (the option names are German): `--kein-browser` (do not open a browser), `--port 8081` (other port), `--neu-starten` (restart a running instance without asking). Terminal messages follow the system language; force English with `WELTEMPFAENGER_LANG=en ./weltempfaenger_starten.sh`.

**Your location:** the program starts with the centre of Germany as location. Set your own in **📡 Receivers → My location** so distances and the receiver list are correct. Settings are stored only on your computer (`programm/daten/einstellungen.json`).

## Documentation

- English: [doku/website/en/index.html](doku/website/en/index.html) · PDF [doku/en/World_Receiver_Documentation.pdf](doku/en/World_Receiver_Documentation.pdf) · sources in `doku/en/quellen/`
- German: [doku/website/index.html](doku/website/index.html) · PDF [doku/Weltempfaenger_Projektdokumentation.pdf](doku/Weltempfaenger_Projektdokumentation.pdf) · sources in `doku/quellen/`
- While the program runs: **http://localhost:8080/doku/en/** (English) and **http://localhost:8080/doku/** (German); manual inside the program with **F1**.
- Rebuild website, PDF and manual: `cd ~/Weltempfaenger && ./doku/build.sh` (needs `./setup.sh --docs`).

The documentation contains the complete project history: requirements, research, plans, all tests with results, and a work log with time and token usage – the project was developed with the AI assistant Claude (Anthropic).

## Fair use and legal note

- The KiwiSDR receivers are run by private persons, clubs and universities and are free to use. Please respect their rules: only one connection at a time, no permanent connections, honour time limits and limits for non-browser clients. The program does this automatically (it warns before an inactivity disconnect, never circumvents limits, and releases the slot when the browser window is closed).
- Only receive **public broadcasts**. In Germany, § 5 TDDDG forbids listening to radio communications that are not intended for the public and passing on their content; similar laws exist elsewhere. You are responsible for complying with the law in your country.
- Morse code and digital modes are decoded locally in your browser or on your computer; nothing is sent to translation or other online services.

## Tests

`cd ~/Weltempfaenger && ./setup.sh --dev`, then e.g.
`cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_profi.py; tools/tests/testserver.sh stop`.
The test server runs on port 8099 with its own settings file. Tests that need off-air recordings expect them in `tools/tests/aufnahmen/` (not part of the repository; `tools/tests/aufnahmen_holen.sh` records them from a KiwiSDR). The source code, comments and test names are in German.

## Contributors

- [FrankG65](https://github.com/FrankG65) – idea, requirements, testing
- Claude (Anthropic) – research, programming, documentation

## License

**GNU General Public License v3.0** – see [LICENSE](LICENSE). Third-party components, data and their licenses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
