# Plan: Internet Reception Program (Stage 1a)

As of: 2026-12-04. **Status: approved by the project owner on 2026-12-04 and implemented (version 1.0).** Steps 1, 2 and 4 are complete. Step 3 has been implemented with ten designs and is waiting for the project owner's choice of design (at that time; chosen on 2026-12-06: no. 1). Today there are 27 designs (chapter “Design Selection for the Control Panel”). Addition from the project owner: ten design variants to choose from.

## The Project Owner's Decision of 2026-12-04

- **First only reception via the internet.** The project owner's own hardware will come later. Then the “Recommended” package (approx. €600) will be procured: SDRplay RSPdx-R2, loop with LZ1AQ amplifier and self-built ring, compact discone 25 MHz–2 GHz below the parapet, balcony mount. The program will then be extended to support this hardware.
- **MUST requirements for the program:**
  1. Attractive, clear interface in the style of a professional world receiver.
  2. Very detailed user manual.
  3. Hover help (tooltips): when the mouse is over a button or area, an info appears explaining how to operate it and what happens when pressing, turning or sliding. The help can be switched off.

## Basic Idea and Technology

The program is a **web app**: a small server runs on the project owner's computer, and the interface opens in the browser at **http://localhost:8080**. The server connects to public internet receivers, fetches audio and waterfall and passes them on to the browser. This way, the project owner's own hardware can later be integrated via the same server without changing the operation.

| Component | Tool | Location |
|---|---|---|
| Server | Python 3 with aiohttp (web server and WebSocket) | `programm/` in the project folder |
| Python environment | dedicated virtual environment, independent of system programs | `tools/venv/` |
| Interface | HTML, CSS, JavaScript in the browser, audio via the Web Audio API | `programm/web/` |
| Start | Start script `weltempfaenger_starten.sh` | Project folder |

All tools are located in the project folder; nothing is installed system-wide. A first check on 2026-12-04 showed: the DK0TE receiver in Friedrichshafen is reachable, has 8 slots and allows up to 4 connections from programs outside the browser (`ext_api=4`; at that time – today DK0TE allows only 2).

## Plan in Four Steps

### Step 1: Basic Framework and Receiver Directory

- Local server, start script, all tools in the project folder.
- World map and list of the public KiwiSDR receivers (approx. 840), filterable by distance from the project owner's location, frequency range and free slots. Display of name, location, antenna, occupancy and time limits.
- Preset favorite: DK0TE Friedrichshafen.
- WebSDR and OpenWebRX receivers as a directory with links. They open in a separate browser window because they have no open interface.

### Step 2: Receiving Section

- Connection to the KiwiSDR modeled on the official client kiwiclient ([github.com/jks-prv/kiwiclient](https://github.com/jks-prv/kiwiclient)).
- Audio in the browser. Modes AM, SSB (USB/LSB), CW and FM.
- Bandwidth, volume, squelch, AGC, S-meter.
- Frequency selection via keypad, tuning knob, mouse wheel and click in the waterfall.
- Band buttons (LW, MW, shortwave meter bands, amateur radio bands, time signals), memory slots.
- “What's on now?”: display of the stations that, according to the EiBi schedule, are currently transmitting on the set frequency.
- WAV recording (only for permitted content, see Limitations), clock with UTC and local time.

### Step 3: Professional-Style Interface

- Dark device panel like a high-quality world receiver: large, glowing frequency display, tuning knob, rows of buttons, analog S-meter, spectrum and waterfall.
- Hover help on every control, can be switched off at any time with a switch. The setting is saved.

### Step 4: User Manual

- Very detailed user manual in the PDF, on the website and directly in the program (F1 key).
- With screenshots, step-by-step examples (e.g. “Listening to Deutsche Welle”, “Amateur radio in the 40 m band”, “Time signals”) and troubleshooting (no sound, receiver full, time limit, no connection).

## Expansion Options: Further Kinds of Radio Traffic (Project Owner's Question of 2026-12-05)

**Question:** “What other kinds of communication can be received, decoded and displayed with it?”

The internet receivers (KiwiSDR) cover 0–30 MHz. **Listening** to everything transmitted in AM, SSB or CW is already possible there today. So far only Morse is decoded and displayed as text (as of 2026-12-05; since version 1.5 all the kinds listed below are decoded as well). According to the research (chapter “Research 1: What the Weltempfänger Can Still Hear in 2026”), the following services are **permitted** (broadcasting, amateur radio, weather, time, beacons) and could be added:

| Kind | What you see | Example frequencies | Effort | Benefit |
|---|---|---|---|---|
| **Weather fax (HF fax)** | Weather charts as an image, line by line | DWD (Deutscher Wetterdienst, German Weather Service) Pinneberg 3,855, 7,880, 13,882.5 kHz (RW = reference value, not re-verified) | medium | high, very illustrative |
| **RTTY / radioteletype** | Text, e.g. DWD marine weather reports; amateur radio RTTY | DWD 147.3 / 4,583 / 7,646 / 10,100.8 / 11,039 / 14,467.3 kHz, 50 baud (RW); amateurs 45.45 baud | medium | high |
| **NAVTEX** | Navigational warnings and weather for shipping as text | 518 kHz (international), 490 kHz (national) | medium | medium |
| **FT8 / FT4** | List and **world map** of radio amateurs currently transmitting, with callsign, country, locator | 7,074, 10,136, 14,074, 21,074 kHz … | high (own decoder) or integration of the ready-made KiwiSDR extension | very high: shows live where the band is currently “open” |
| **WSPR** | Map of weak beacons worldwide, propagation conditions | 7,038.6, 14,095.6 kHz … | same as FT8 | high |
| **PSK31** | Text from radio amateurs (keyboard-to-keyboard radio) | 7,040, 14,070 kHz | medium | medium |
| **SSTV** | Images sent by radio amateurs | 14,230 kHz | medium | medium, entertaining |
| **DRM** | Digital shortwave broadcasting with audio and text | e.g. 9,565 kHz (RFI), 6,195 kHz (Waldheim, occasional broadcasts) | high | low (few stations) |
| **Time signals** | Time and date from DCF77, comparison with the PC clock | 77.5 kHz | low | low, but nice to see |
| **Radio beacons (NDB) / amateur beacons** | Identifier, location and distance (already in the plain-text panel); NCDXF beacon map (who is currently audible) | 255–526 kHz, 14,100 kHz … | low | medium |

**Not intended (legal gray area or prohibited under § 5 TDDDG – German Telecommunications Digital Services Data Protection Act):** HFDL and ACARS data links from aircraft, ALE, DSC selective calls and addressed maritime radio, military and government radio.

**Only with the project owner's own hardware (Stage 1, own hardware, “Recommended” package) above 30 MHz:** FM broadcasting with RDS, DAB+, aircraft positions (ADS-B) and ship positions (AIS) on a map, weather satellite images (Meteor-M), radiosondes, APRS and the amateur radio satellite QO-100.

**Recommendation:** first **weather fax** and **RTTY/DWD marine weather** (visible results, own decoders in the program, fits the existing panels), then **FT8/WSPR with world map**. The project owner decides what is implemented. (Decided on 2026-12-05: all unobjectionable kinds of radio traffic, see requirement 27 in the chapter “Project Overview”.)

## Limitations

- **WebSDR and OpenWebRX** only as a directory with links, because there is no open interface or automated use is not permitted.
- **KiwiSDR slots and time limits** are displayed and respected. The program logs on to the receiver with the name “Weltempfaenger”, does not occupy a slot permanently in the background and disconnects on inactivity.
- **No prohibited decoders.** The rules of § 5 TDDDG apply, also for internet receivers: listening to broadcasting, amateur radio, weather and time signal services is permitted. Messages that are not intended for the general public must not be recorded or passed on.
- **Coverage of the internet part:** almost all public KiwiSDRs only cover 0–30 MHz (longwave, medium wave and shortwave). FM broadcast, DAB+ and higher frequencies will come with the project owner's own hardware.

## Commands

```
cd ~/Weltempfaenger
./weltempfaenger_starten.sh
```

Then open http://localhost:8080 in the browser.
