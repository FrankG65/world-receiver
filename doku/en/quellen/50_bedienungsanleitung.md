# User Manual

Program version 1.6.1, as of 2026-12-08 (1.6.1: design 27 “Smartphone app” fixed at phone width). Version 1.6.0: 2026-12-06. New in version 1.6: interface switchable between German and English (🌐 EN / 🌐 DE), English documentation, Windows package. New in version 1.5: keeping the connection with a warning, “Keep listening”, automatic reconnection and fallback; ten further signal types via the **Decoding** selector; 27 designs. New in 1.4: in the Morse and plain-text panels **every new word appears as a separate line at the very top**, plain text with an English–German dictionary (in English mode the plain text explains in English, see “Plain text (English)”), beacon and NDB identifiers and Morse similarity search, improved contrasts and S-meter. This manual is also available inside the program: key **F1** or the **❓ Manual** button.

All images in this manual show the project owner's favorite design, **“1 · Professional communications receiver”**. In the other designs all controls and functions are the same; only the look and the arrangement differ.

## What the program can do

Weltempfänger (World Receiver) makes you a listener at radio receivers all over the world. It controls publicly accessible **KiwiSDR receivers** over the internet, as if you were turning their knobs yourself. You need no antenna and no radio hardware of your own.

- **Reception range:** 0 to 30 MHz, i.e. VLF, longwave, medium wave and shortwave. Almost all public KiwiSDRs cover exactly this range.
- **What you hear:** international broadcasting from all continents, amateur radio, time signal stations, weather services, medium-wave stations at night and much more.
- **What you see:** a large frequency display, an S-meter for signal strength, a spectrum and a waterfall in which every station appears as a bright stripe, labeled with the station name from the EiBi schedule.
- **Morse decoder with plain text:** Recognizes Morse code automatically, writes the text down in a vertical panel at the edge and explains it next to it in plain language (abbreviations, Q codes, callsigns with country of origin) – in English mode in English (“Plain text (English)”), in German mode in German.
- **Decode ten further signal types:** Via the **Decoding** selector in the side panel, the program reads, besides Morse, radioteletype (RTTY), maritime safety warnings (NAVTEX), keyboard conversations (PSK31), the DCF77 time signal and digital broadcasting (DRM) as text, receives weather charts (weather fax) and amateur radio pictures (SSTV) as images, and shows the digital-mode stations of FT8, FT4, WSPR and the beacons of the NCDXF beacon network on a world map.
- **Keeping the connection:** Warns in good time before the receiver's time limit, reconnects by itself after internet dropouts and falls back to the next free receiver if one is full or blocked.
- **27 designs:** 10 classic designs with the same layout, plus 9 futuristic ones and 8 from various eras in which the arrangement of the controls is also different. All are listed with number and short description in the section “Designs and layouts”.
- **Hover help:** Every control explains itself as soon as the mouse rests on it briefly. Can be switched off.
- **About 840 receivers** are available, on a world map and in a list sorted by distance. The default is DK0TE in Friedrichshafen.

**What the program cannot do (yet):** FM radio, DAB+, airband and other frequencies above 30 MHz. That will come later with dedicated hardware (project step 5). WebSDR and OpenWebRX receivers cannot be controlled. The program does list them, however, and opens them in the browser on request.

## Starting and quitting

**Starting:** Open a terminal and enter:

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

After about two seconds the browser opens with the address **http://localhost:8080**. If not, enter this address in the browser yourself. The terminal window must stay open while you are listening.

**Quitting:** Press **Ctrl + C** in the terminal window. If only the browser window is closed, the program automatically frees the slot at the receiver after 10 seconds, but keeps running in the background.

**Other ways to start:**

- **Start without the browser opening**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --kein-browser
  ```

- **Use a different port (if 8080 is taken)**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8081
  ```

  (then open http://localhost:8081)

- **Quit the running version without asking and restart (e.g. after an update)**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --neu-starten
  ```

- **Open the program with a specific design**

  in the browser http://localhost:8080/?design=roehre (all 27 short names are in the table in the section “Designs and layouts”, e.g. profi, roehre, hud, rack, handy). The design applies only to this window; it is saved only once you choose it in the **Design** selector.

- **Use a different settings file (e.g. to try things out without changing your own memory slots)**

  ```
  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8099 --einstellungen tools/tmp/probe.json --kein-browser
  ```

  (then open http://localhost:8099; the file is created if needed)


**Language of the messages in the terminal:** the start script and the program report in German if the system language is German, otherwise in English. To force it: `cd ~/Weltempfaenger && WELTEMPFAENGER_LANG=en ./weltempfaenger_starten.sh` (or `=de`). The language of the interface is set with the switch 🌐 EN / 🌐 DE in the header bar.

**If the program is already running:** Before starting, the start script checks whether port 8080 is free.

- If Weltempfänger is already running there (e.g. in a forgotten terminal window), this appears:
  “Weltempfänger (World Receiver) is already running on port 8080 (http://localhost:8080). Stop the running instance and restart? (y/n)”.
  With **y** (yes) the old version is shut down cleanly (the slot at the receiver is freed) and the new one is started. With **n** (no) everything stays as it is, and the browser opens the running version.
- If **another program** occupies the port, the script explains this and gives the command for a different port, e.g. `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8081`.

### Viewing the project website and PDF

**Easiest while the program is running:** open **http://localhost:8080/doku** in the browser. The program then serves the project website itself; the PDF is available at http://localhost:8080/doku/Weltempfaenger_Projektdokumentation.pdf. The English version is at **http://localhost:8080/doku/en/** (PDF: http://localhost:8080/doku/en/World_Receiver_Documentation.pdf); each version has a link to the other one at the top right. The browser always fetches the latest version.

**Without the program running:** start the website with its own script:

```
cd ~/Weltempfaenger && ./website_starten.sh
```

The script opens the page **http://localhost:8070** in the default browser by itself and shows in the terminal “Website running: http://localhost:8070/en/ – keep this window open. Stop with Ctrl+C.” (on a system set to English; on a German system the scripts print their messages in German). **Quitting:** press **Ctrl + C** in the terminal window; only “Website stopped.” appears (no error message).

- **Start the website without the browser opening**

  ```
  cd ~/Weltempfaenger && ./website_starten.sh --ohne-browser
  ```

- **Use a different port (if 8070 is taken)**

  ```
  cd ~/Weltempfaenger && ./website_starten.sh --port 8071
  ```

  (then open http://localhost:8071)

- **Replace the running website without asking**

  ```
  cd ~/Weltempfaenger && ./website_starten.sh --neu-starten
  ```


**If the website is already running:** The script recognizes its own website on port 8070 and asks “Stop the running website and restart? (y/n)”. With **n** it stays as it is, and the browser opens it. If another program occupies the port, the script gives the command for a different port.

### What the start script does step by step

The start script `weltempfaenger_starten.sh` takes care of all preparations for you. It works in this order:

1. **Change to the project folder.** The script changes into the folder it is located in by itself. That is why it also works when called with its full path from another folder.
2. **Check the Python environment.** If `tools/venv/bin/python` is missing, the script sets up its own Python environment and installs the packages aiohttp and numpy (once, about 1 minute, internet required). Message: “Python environment missing – setting it up now (once, about 1 minute) ...”. If this fails, it says “Setup failed (is the package python3-venv installed?).” – then usually there is no internet connection or the Ubuntu package `python3-venv` is missing (`cd ~/Weltempfaenger && sudo apt install python3-venv`).
3. **Read options.** Allowed are `--kein-browser`, `--port NUMBER`, `--neu-starten` and `--einstellungen FILE`. An unknown option aborts with “Unknown option: …  (possible: `--kein-browser` [no browser], `--port` NUMBER, `--neu-starten` [restart])”. A port value that is not a number reports “Invalid port: …”.
4. **Check the port.** If the port (normally 8080) is free, it continues with step 6.
5. **Port taken: who is it?** The script queries `http://127.0.0.1:8080/api/info`. If a Weltempfänger answers there, it reports its process number (PID).
   - **Your own Weltempfänger:** Question “Stop the running instance and restart? (y/n)”. With **y** (also Y, or the German j/ja) the old version is shut down cleanly. If it does not respond within 10 seconds, it is killed. The slot at the receiver is freed in the process. With **n** (or any other answer) the old version keeps running, and the browser opens it.
   - **A Weltempfänger that does not belong to your user** (or whose process cannot be found): “It belongs to another user or cannot be stopped automatically. Please stop it with Ctrl+C in its terminal window, or start on another port:” followed by the command. The script then ends.
   - **Without a terminal** (e.g. called from another program that does not allow input): The script cannot ask and answers “n” by itself (“(No input possible – add --neu-starten for an automatic restart.)”). For a restart without asking there is `--neu-starten`.
   - **Foreign program on the port:** Message “Port 8080 is used by another program (not by Weltempfänger).” with the ready-made command for the next port.
6. **Open the browser.** Two seconds after starting, the script opens http://localhost:8080 in the default browser (not with `--kein-browser`).
7. **Start the server.** The server runs in the terminal window until you press **Ctrl + C**.

**Examples to try:**

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

Starts normally. A second call in another terminal shows the question “Stop the running instance and restart? (y/n)”. Answer with **n**: nothing happens, the browser opens the running version.

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port abc
```

shows the message “Invalid port: …” and does not start anything.

A Python error message (“OSError: [Errno 98] address already in use”) no longer appears, not even when `programm/server.py` is called directly.

**On first start** the script sets up the Python environment in `tools/venv` by itself if needed (about 1 minute, internet required). After that it starts within a few seconds.

**Sound:** Browsers only allow sound after you have clicked into the page once or pressed a key. The click on “Connect” usually takes care of that.

## Windows 10 and 11 (Home and Pro)

Weltempfänger is available as a **Windows package** (ZIP file, about 85 MB). It runs on **Windows 10 Home (64-bit)** and later, as well as on Windows 10/11 Pro and Enterprise, and needs **no Python installation**: Python is embedded in the package, as are the decoders for FT8/FT4 (decode_ft8.exe) and WSPR (wsprd.exe), the finished documentation (German and English) and the F1 manual. Operation in the browser is exactly the same as on Linux.

**Installing and starting:**

1. Right-click the file `Weltempfaenger-Windows-1.6.0.zip` → **Extract All…** and unpack it to a place where you have write access, e.g. into “Documents” or onto the desktop. Do not start it directly from inside the ZIP file.
2. In the unpacked folder `Weltempfaenger`, double-click **“Weltempfaenger starten.bat”**. A black window opens (“Weltempfänger (World Receiver) 1.6.0 running: http://localhost:8080 (stop with Ctrl+C)”) – **keep it open** – and after 2 seconds the default browser (e.g. Edge) opens with the program.
3. **Quitting:** press **Ctrl + C** in the black window or close the window.
4. Optional: **“Desktop-Verknuepfung anlegen.bat”** (create desktop shortcut) puts a shortcut “Weltempfaenger” on the desktop. **“Website starten.bat”** (start website) shows the project documentation (like `website_starten.sh`).

![Windows 10 Home (test VM, English): Edge shows Weltempfänger in English with a hover help, the program window behind it](bilder/en/win_vm_desktop.jpg)

![The program window on Windows: “Weltempfänger (World Receiver) 1.6.0 running …” – keep it open, quit with Ctrl + C](bilder/en/win_vm_konsole.jpg)

**Notes on first start:**

| Message | Meaning and what to do |
|---|---|
| “Windows protected your PC” (Microsoft Defender SmartScreen) | Appears for files from the internet that are not signed with a purchased certificate. Click **“More info”** and then **“Run anyway”**. The package contains only the open-source program, the official Python from python.org and the self-built decoders. |
| Windows Firewall asks for network access for “Python” | Normally does not happen, because the program can only be reached on this computer (localhost). If it does: “Allow access” for private networks is enough. |
| “Port 8080 is used by another program” | Start with a different port: in the Command Prompt in the folder, `"Weltempfaenger starten.bat" --port 8081`, then open http://localhost:8081. |

**Options** (as on Linux) are appended to the start file, e.g. in the Command Prompt (cmd) in the package folder: `"Weltempfaenger starten.bat" --kein-browser`, `--port 8081`, `--neu-starten`. The messages in the window are in German if Windows is German, otherwise in English.

**Settings** (location, memories, design …) are stored in the package folder under `programm\daten\einstellungen.json`. If the folder is in a write-protected location (e.g. `C:\Program Files`), the program automatically uses `%APPDATA%\Weltempfaenger`.

**Limitations on Windows:** none. All 11 signal types, Morse with plain text, recording, all 27 designs and both languages work. The documentation cannot be rebuilt on Windows (that requires Linux with pandoc); it comes ready-made in the package.

**Building the Windows package yourself (on Linux):**

```
cd ~/Weltempfaenger && tools/windows_dekoder_bauen.sh && tools/windows_paket_bauen.sh
```

Result: `dist/Weltempfaenger-Windows-<version>.zip`. `tools/windows_dekoder_bauen.sh` builds the decoders with the Windows cross-compiler MinGW-w64 (`sudo apt install mingw-w64`). On GitHub, the workflow `.github/workflows/windows.yml` automatically builds and tests the package on a real GitHub Windows machine after every upload; the finished ZIP is then available for download under “Actions” and can be published as a “Release”.

## First steps in one minute

1. Start the program (see above).
2. Click **⏻ Connect** at the top. The program connects to the receiver used last, the first time to DK0TE Friedrichshafen. The indicator light next to the receiver name turns green.
3. At the bottom, under “Broadcast”, click **31 m**. Many bright stripes appear in the waterfall: these are stations.
4. Click into a bright stripe. The sound of this station can be heard, and below, under “What's on now?”, it says who it probably is.
5. Keep tuning with the large tuning knob, the mouse wheel or the arrow keys.

## The screen at a glance

![The program with all areas (design 1, connected to DK0TE, 49 m band)](bilder/en/anl_gesamt.jpg)

From top to bottom (layout of designs 1–10; in designs 11–27 the areas are in other places, see “Designs and layouts”):

| Area | Contents |
|---|---|
| **Header bar** | Program name, connected receiver with status light, clocks (UTC and local time), buttons for receiver selection, Connect/Disconnect, design, hover help and manual |
| **Front panel** | Frequency display, S-meter, tuning knob with step size, keypad |
| **Control row** | Mode, bandwidth, volume, squelch, AGC, recording |
| **Band buttons** | Broadcast bands, amateur radio bands and special services with one click |
| **Spectrum and waterfall** | Picture of the frequency range with station labels, zoom and contrast controls |
| **Bottom left** | “What's on now?”: stations according to the schedule |
| **Bottom right** | Memory slots M1–M10 |
| **Right side panel** | **Decoding** selector, Morse decoder with the transcribed text and next to it “Plain text (English)” with the explanation (in German mode “Klartext (Deutsch)”); after choosing another signal type, its text, images or world map. At the bottom **⧉ Copy** and **🗑 Clear**. |
| **Status bar** | Messages, errors, warning of disconnection due to inactivity |

**Hover help:** If the mouse pointer rests briefly over a button, control or area, a yellow info box appears. It explains what the element is for and what happens when you click, turn, slide or drag. Switch it off with the **Help** switch at the top right or the **H** key. The setting is saved.

![Example of a hover help on the bandwidth control](bilder/en/anl_tooltip.jpg)

**Hover help step by step:**

1. Move the mouse onto a control and keep it still briefly. The info box appears next to the element.
2. The first line is bold: the name of the element. Below it says what it does and what happens when you click, turn, slide or drag, often with the matching key.
3. Move the mouse away: the box disappears.
4. Switching off: turn off the **Help** switch in the header bar or press the **H** key. Switching back on works the same way. The setting persists after a restart (in the project owner's settings it is currently **off**).

Hover help is available on every element, including things that only appear later: on every signal type and its options (with a detailed explanation of the method), on every memory slot, on the buttons of the notice bar, on the image buttons and on every column of the receiver list. When hovering over the entries in **Choose station …**, broadcast times and notes appear.

## Header bar

| Element | Operation and meaning |
|---|---|
| **Status light** | gray = not connected, flashing yellow = connecting, green = connected, red = error (text in the status bar) |
| **Receiver name** | Name and location of the receiver, number of its slots and time limit for inactivity (e.g. “⏳ 30 min”). Clicking opens the receiver selection. |
| **World time (UTC) / Local time** | All schedules are given in UTC. Central European winter time = UTC + 1, summer time = UTC + 2. |
| **📡 Receivers** | opens the world map and list of all receivers (see section “Choosing a receiver”) |
| **⏻ Connect / Disconnect** | connects to the receiver chosen last, or disconnects. On disconnecting, the slot at the receiver is immediately free for others. |
| **Design** | choose one of 27 designs (list with numbers in the section “Designs and layouts”, pictures in the chapter “Design Selection for the Control Panel”). The choice is applied and saved immediately. Long names appear shortened in the closed button (e.g. “1 · Prof. com. receiver”); the open list always shows the full name. |
| **DE / EN** | language of the interface: **DE** = German, **EN** = English. Switching changes all labels, hover help, messages (including the ⓘ Info), the texts of the signal types and the F1 manual. In English mode the plain-text column is called “Plain text (English)” and explains abbreviations, Q codes, callsigns and countries in English; English plain-language words are then not translated. In English mode numbers appear with a decimal point (7,025.80 kHz); input accepts both comma and point. Received text (Morse, RTTY, NAVTEX …) and station names stay as they are transmitted. The choice is saved in the browser. On first start the language follows the browser's language setting. To open directly: http://localhost:8080/?lang=en or ?lang=de |
| **Help** | switch hover help on and off (key H) |
| **❓ Manual** | open this manual (key F1), close with Esc or ✕ |
| **Notice bar** (appears only when needed, top center) | reports that the receiver is about to disconnect due to inactivity, that a reconnection is in progress, or that the program has fallen back to another receiver. It contains the matching buttons (“I'm still listening”, “▶ Keep listening”, “Now”, “Cancel”, “Back to …”). Details in the section “Staying connected: time limits and automatic reconnection”. |
| **Status bar** (at the very bottom) | on the left the program's latest message (red background for errors), on the right, from 5 minutes before the inactivity limit, the note “⚠ Inactivity disconnect in approx. 4 min – just tune briefly” |

## Front panel: display, S-meter, knob, keypad

![Front panel with frequency display, S-meter, tuning knob and keypad](bilder/en/anl_front.jpg)

### Frequency display

The large number is the set frequency in **kilohertz (kHz)**, with two decimal places (accurate to 10 Hz). Example: “6,070.00 kHz” = 6.07 MHz. Leading zeros are shown faded.

- **Mouse wheel over a digit:** turns exactly this digit up or down. Over the thousands digit the frequency thus changes by 1,000 kHz, over the first decimal place by 0.1 kHz (100 Hz).
- **Click on the upper half of a digit:** digit +1. **Click on the lower half:** digit −1.

Above it are shown: the **band** (e.g. “49 m” or “Ham 40 m” for amateur radio), the **mode**, the **filter width** and the **step** (e.g. “Step 5 kHz”). Below it is the **station** that, according to the schedule, is currently transmitting here (if known).

### S-meter

Shows the signal strength as on a real receiver: **S1** (barely audible) to **S9** (strong), above that in dB (e.g. “S9+20”). Each S unit corresponds to 6 dB. The red area stands for very strong signals. Below it is the measured value in dBm (power at the antenna input of the remote receiver). ![S-meter with active squelch: yellow dot labeled “Squelch S6” and below it the line “Squelch from S6 (−91 dBm)”](bilder/en/anl_smeter_sperre.jpg){width=45%}

**The yellow dot on the scale is the squelch threshold.** It only appears when the “Squelch” control is not all the way left at “off”. Next to the dot it says “Squelch S6” as an explanation, and below the measured value the line **“Squelch from S6 (−91 dBm)”**. If the pointer is to the left of the dot (signal weaker than the threshold), the sound stays muted, and the line changes to **“muted – signal below threshold”**. If the squelch is off, the dot and line are absent; the space for the line remains reserved so that nothing jumps. If the dot is at S6, for example, you only hear signals from about S6 upward. To remove it, slide the “Squelch” control all the way to the left.

### Tuning knob and step size

The large knob works like on a radio:

- **Dragging:** press and hold the mouse button and move in a circle. Clockwise increases the frequency. Every 15° of rotation changes the frequency by one step.
- **Mouse wheel over the knob:** one step per notch.
- **Arrow keys** ← → (or ↓ ↑): one step.

**Horizontal tuning wheel** (since version 1.5.6) directly below the knob. A horizontal knurled wheel, like a thumbwheel on a handheld radio:

![Tuning knob with the horizontal tuning wheel below it and the step selector (design 1)](bilder/en/anl_daumenrad.jpg){width=35%}

- **Drag right/left:** frequency higher/lower, one step per groove (8 pixels).
- **Mouse wheel over the wheel:** one step per notch.
- **Click on the left or right half:** one step lower or higher.
- **Arrow keys** (when the wheel has been clicked): one step, **Page ↑ / Page ↓**: ten steps.

**Knob and wheel always move together.** No matter what you tune with, the knob, the wheel, the keys, the waterfall or the keypad: both turn by the same number of steps (15° per step on the knob, one groove on the wheel). For large jumps, for instance with a band button, they turn at most one revolution. The step size applies to both.

The **step size** (selection field below the knob) determines how much the frequency changes per step:

| Step size | Used for |
|---|---|
| 10 Hz | Fine tuning for Morse code (CW) and SSB |
| 100 Hz | Amateur radio, maritime radio, weather services in SSB |
| 1 kHz | General searching |
| 5 kHz | Shortwave broadcasting (stations are on a 5 kHz raster) |
| 9 kHz | Longwave and medium wave in Europe (9 kHz raster) |
| 10 kHz | CB radio, medium wave in the Americas |
| 100 kHz | Fast sweeping |

The band buttons set the matching step size automatically.

### Keypad

Type in the frequency directly and finish with **kHz** or **MHz**:

- `6` `0` `7` `0` **kHz** → 6,070 kHz
- `9` `.` `6` **MHz** → 9,600 kHz
- `7` `7` `.` `5` **kHz** → 77.5 kHz (DCF77)
- **C** clears the input.

This also works with the **computer keyboard**: type numbers (comma or period for decimals), **Enter** = kHz, **Backspace** deletes the last digit. If a frequency within a known band is entered, the program sets mode and step size accordingly.

## Control row

![Control row with mode, bandwidth, volume, squelch, AGC and recording](bilder/en/anl_bedien.jpg)

### Mode

The mode determines how the radio signal is converted into sound. The wrong mode sounds distorted, squeaky or like “Donald Duck”.

| Mode | Name | When to use | Key |
|---|---|---|---|
| **AM** | Amplitude modulation | Broadcasting on longwave, medium wave and shortwave, time signal WWV | A |
| **SAM** | Synchronous AM | like AM, but less distortion when the signal fluctuates (fading). Good for distant stations. | S |
| **LSB** | Lower sideband | Amateur radio voice below 10 MHz (160, 80, 40 m) | L |
| **USB** | Upper sideband | Amateur radio above 10 MHz, aeronautical and maritime radio, weather services (radioteletype, fax), time signal CHU | U |
| **CW** | Morse telegraphy | Morse code, time signal DCF77. A station sounds as a tone of about 500 Hz. | C |
| **FM** | Narrowband FM | CB radio, 10 m amateur radio repeaters. (Not FM broadcast radio, which needs dedicated hardware.) | F |

### Bandwidth

Slider for the width of the filter. **Wider** sounds fuller and more natural, but lets through more interference from neighboring stations. **Narrower** suppresses interference, but sounds duller. The set value is shown above the slider and in the display. In the waterfall, a bright box shows exactly the range you are hearing.

| Mode | Adjustment range | Default |
|---|---|---|
| AM, SAM | 2–12 kHz | 9.8 kHz |
| LSB, USB | 1.2–4 kHz | 2.7 kHz |
| CW | 100–1,500 Hz | 500 Hz |
| FM | 6–16 kHz | 12 kHz |

The bandwidth is saved separately for each mode.

### Volume and mute

Slider for the volume in the browser (0–100 %). The 🔈 button next to it (or key **M**) mutes and unmutes. The base volume is also controlled by the computer's volume control.

### Squelch

All the way to the left it is at “off”; then sound is always audible. Slid to the right, the sound is muted as long as the signal is **weaker** than the set threshold (value in dBm above the slider, yellow dot in the S-meter). That way, with voice radio you only hear the transmissions and not the noise in between. **Tip:** During a pause without speech, slide the control until the noise just goes quiet.

### AGC (automatic gain control and RF gain)

The **AGC** (automatic gain control) evens out loud and quiet stations and is normally switched on. With AGC switched off, the **RF gain** control becomes active (0–120 dB). It lets you set the gain by hand, e.g. when strong interference pulses make the AGC “clamp down”.

### Recording

**● REC** starts a recording of what you are hearing. **■ STOP** ends it. The file ends up as a WAV in the browser's download folder. The file name contains frequency, mode, date and time, e.g. `Weltempfaenger_6070-00kHz_am_2026-12-04-22-30-00.wav`. Key: **R**.

**Important (§ 5 TDDDG, the German Telecommunications Digital Services Data Protection Act):** Only record what is intended for the general public: broadcasting, amateur radio, weather services, time signals. Messages not intended for the general public may neither be recorded nor passed on. This also applies to reception via internet receivers.

## Band buttons

![Band buttons for broadcasting, amateur radio and special services](bilder/en/anl_baender.jpg)

A click on a band button jumps to the middle of the band, sets mode and step size and zooms the waterfall so that the whole band is visible.

**Broadcast:**

| Button | Range | Note |
|---|---|---|
| LW | 148.5–283.5 kHz | Longwave, now almost empty in Europe |
| MW | 526.5–1,606.5 kHz | Medium wave, during the day only nearby stations, at night stations from all over Europe (DX) |
| 120 m, 90 m, 60 m | 2.3–5.06 MHz | Tropical bands, at night |
| 75 m, 49 m, 41 m | 3.9–7.45 MHz | very busy in the evening and at night |
| 31 m, 25 m | 9.4–12.1 MHz | around the clock, strongest in the evening |
| 22 m, 19 m, 16 m, 15 m, 13 m, 11 m | 13.57–26.1 MHz | during the day, especially at high solar activity |

**Amateur radio:** All buttons set a 100 Hz step size. The mode follows the radio amateurs' convention:

| Button | Range | Mode | What is typical there |
|---|---|---|---|
| 160 m | 1,810–2,000 kHz | LSB | at night, Morse at the bottom, voice at the top; best in winter |
| 80 m | 3,500–3,800 kHz | LSB | German nets in SSB in the evening and at night, Morse 3,500–3,570 kHz |
| 60 m | 5,351.5–5,366.5 kHz | USB | small band, internationally USB even below 10 MHz |
| 40 m | 7,000–7,200 kHz | LSB | Europe around the clock, Morse 7,000–7,040 kHz, FT8 on 7,074 kHz |
| 30 m | 10,100–10,150 kHz | CW | Morse and digital modes only, no voice |
| 20 m | 14,000–14,350 kHz | USB | worldwide during the day, the most important long-distance band |
| 17 m | 18,068–18,168 kHz | USB | during the day |
| 15 m | 21,000–21,450 kHz | USB | during the day with good solar activity |
| 12 m | 24,890–24,990 kHz | USB | during the day, strongly dependent on solar activity |
| 10 m | 28,000–29,700 kHz | USB | during the day, worldwide at high solar activity; FM repeaters at the top (key F) |

Two bands have the same name as a broadcast band (60 m and 15 m). In the program these are two separate buttons in the groups “Broadcast” and “Amateur radio”.

**Services:**

| Button | Frequency | What you can hear |
|---|---|---|
| DCF77 | 77.5 kHz (CW) | German time signal: a short interruption of the tone every second, a pause in second 59 |
| WWV | 10,000 kHz (AM) | Time signal from the USA with a time announcement every minute (English) |
| CHU | 7,850 kHz (USB) | Time signal from Canada, announcements in English and French |
| RWM | 9,996 kHz (USB) | Russian time signal, Morse second pulses |
| Marine WX | 6,180 kHz (AM) | Marine weather report of the DWD (Deutscher Wetterdienst, the German Weather Service) from Pinneberg, in winter 06:00, 12:00, 16:00, 20:00 UTC |
| DWD RTTY | 11,039 kHz (USB) | Marine weather as radioteletype, sounds like fast chirping |
| Weather fax | 7,878.1 kHz (USB) | Weather charts as HF fax, sounds like an even scraping |
| NAVTEX | 516.3 kHz (USB) | Maritime warnings as teletype on 518 kHz |
| CB K9 | 27,065 kHz (AM) | CB radio emergency channel 9 (K = Kanal, channel) |

## Spectrum and waterfall

![Spectrum (top) and waterfall (bottom) with station labels](bilder/en/anl_wasserfall.jpg)

**How to read the picture:** At the very top the **frequency scale**. Broadcast bands have a yellowish background, amateur radio bands a bluish one. Below it the **spectrum**: the curve shows signal strength over frequency; every peak is a station. Below that the **waterfall**: it shows the course over time, the newest line is at the top. A broadcast station is an even bright stripe, Morse code appears as dashed lines, voice radio as short blotches, radioteletype as two thin parallel lines.

**Markers:** The **red line** is the set frequency. The **bright box** is the range you are currently hearing (bandwidth). The yellow **station labels** show who, according to the EiBi schedule, is currently transmitting on this frequency. They appear as soon as the view is narrower than about 2 MHz and can be switched off with the **Stations** switch.

**Mouse operation:**

| Action | Effect |
|---|---|
| **Click** | tune to this frequency. In AM and SAM it is rounded to the raster of the step size (e.g. 5 kHz on shortwave, 9 kHz on medium wave) so that you land exactly on the station. |
| **Double-click on a signal** | zoom in (3 levels) and **tune exactly to the signal**: the program looks for the strongest peak next to the mouse pointer. In CW and AM it tunes to the center, in LSB/USB so that a Morse carrier is heard at about 700 Hz. |
| **Mouse wheel** | **zoom in or out**, the spot under the mouse stays put (since version 1.5.4; before that Ctrl + mouse wheel) |
| **Shift + mouse wheel** | change frequency in increments of the step size |
| **Ctrl + mouse wheel** | fine tuning in 10 Hz steps |
| **Drag** (hold the mouse button and move sideways) | pan the view |
| **Shift + drag** | draw a range. On release, exactly this range is shown filling the screen. |
| **Drag the red tuning line** | fine tuning (mouse pointer becomes ↔). The raster adapts to the zoom level: 10 Hz at a few kHz width, 50 Hz, 100 Hz, 1 kHz with a wide display. |
| Mouse over the picture | Crosshair line with the frequency under the mouse pointer |

**How to position the crosshair precisely:** Zoom in with the mouse wheel over the signal until the trace is wide enough. Then either double-click on the signal or drag the red line onto it with the mouse. Finally, fine-adjust in 10 Hz steps with Ctrl + mouse wheel.

![Zoomed in on 40 m (zoom 8, 117 kHz wide): individual Morse signals as traces](bilder/en/anl_wf_zoom8.jpg)

![Highest zoom level of the receiver (here 11, 14.6 kHz wide) with scale on a 200 Hz raster; the contrast is adjusted automatically](bilder/en/anl_wf_zoommax.jpg)

**Many stations in a small space:** If not all station labels fit into the four lines, the right side says “+12 more – zoom in to show individually (mouse wheel)”. When zooming in, they appear individually.

**Buttons and controls above it:**

| Element | Effect |
|---|---|
| **－ / ＋** | view twice as wide or half as wide (keys − and +) |
| **0–30 MHz** | entire reception range |
| **Band** | zoom to fit the current band |
| Range indicator | from–to frequency, width of the view and **zoom level** (e.g. “zoom 11/11”). The highest level depends on the receiver: DK0TE reaches 11 (14.6 kHz wide), others up to 14 (1.8 kHz wide). At fine zoom the scale shows ticks down to 10 Hz. |
| **Floor** | Contrast: below this strength the picture stays dark. To the right = noise disappears, but so do weak signals. **After every zoom change the program sets floor and ceiling appropriately by itself**; at high zoom the noise lies much lower, and without adjustment the picture would stay black. Afterwards you can readjust by hand. |
| **Ceiling** | Contrast: from this strength on, the brightest color appears. To the left = weak signals become brighter. |
| **Speed** | how fast the waterfall runs (1–4). Slower spares the receiver's internet connection. |
| **Stations** | station labels on/off |

If the set frequency runs out of the visible view, the view follows automatically.

## What's on now?

![“What's on now?” at the bottom left, memory slots on the right](bilder/en/anl_unten.jpg)

The list shows what is being broadcast at the moment according to the **EiBi schedule**. EiBi is a freely available, regularly updated list of all shortwave stations. The program loads it automatically (at most once a week) and filters by time of day, weekday and validity date.

- Tab **On frequency:** stations within ±5 kHz of the setting.
- Tab **In band:** all stations currently transmitting in the current band. Good for seeing what there is to discover.
- Per line: frequency, broadcast time in UTC, station name, language, country, target area.
- **Click on a line:** tune exactly to this frequency.

**Note:** Schedules change, and many stations are not in the list (amateur radio, weather services, short-notice broadcasts). What can actually be heard may differ. If the list says “Jammer” or “Firedrake”, these are jamming transmitters intended to make other programs inaudible.

## Memories

Ten memory slots **M1–M10** work like the station presets of a radio. From the factory they are filled with examples (time signals, DWD marine weather, amateur radio, medium wave).

| Action | Effect |
|---|---|
| **Click on a slot** | set the stored frequency and mode |
| **Shift + click** or **✎** | save the current setting to this slot. A window opens for the name (suggestion: station from “What's on now?”). Enter or “Save” confirms. |
| **🗑** | clear the slot |

The memory slots persist after a restart (file `programm/daten/einstellungen.json`).

**Factory presets** (can be overwritten at any time):

| Memory | Name | Frequency | Mode |
|---|---|---|---|
| M1 | DCF77 time signal (Mainflingen) | 77.5 kHz | CW |
| M2 | WWV time signal (USA) | 10,000 kHz | AM |
| M3 | CHU time signal (Canada) | 7,850 kHz | USB |
| M4 | DWD marine weather (voice) | 6,180 kHz | AM |
| M5 | DWD marine weather RTTY (DDH) | 11,039 kHz | USB |
| M6 | DWD weather fax (DDK3) | 7,878.1 kHz | USB |
| M7 | Shortwave 49 m band | 6,070 kHz | AM |
| M8 | Amateur radio 40 m (LSB) | 7,150 kHz | LSB |
| M9 | Amateur radio 20 m (USB) | 14,200 kHz | USB |
| M10 | Medium wave at night (DX) | 1,440 kHz | AM |

**Step by step: saving a station**

1. Tune to the station, e.g. 6,070 kHz AM.
2. Hold down the **Shift key** and click on a memory slot (or on **✎** next to it). A click on an **empty** slot opens the window even without the Shift key.
3. The window shows as the name the station from “What's on now?” or, if none is known, frequency and mode (e.g. “6,070.00 kHz AM”). Below it: “Will be saved: 6,070.00 kHz, AM.” Change the name if needed (at most 40 characters).
4. **Enter** or **Save**. The status bar reports “Saved to M7.”

**Good to know:** Frequency and mode are saved, not the bandwidth. When recalling, the program sets the step size matching the band and zooms the waterfall so that the surroundings of the station are clearly visible. The memory slot whose frequency and mode are currently set gets a glowing frame. Esc or ✕ closes the window without saving.

## Morse decoder

![Morse decoder (left) and plain text (right) with a real recording from DK0TE (40 m, CW): each word is a line, the newest is at the very top. The callsign HA8SIS arrived in two parts and was joined afterwards.](bilder/en/anl_morse.jpg){width=55%}

The vertical bar at the edge translates Morse code into text automatically. You do not need to switch anything on: as soon as the program recognizes Morse code, the text appears.

| Element | Meaning |
|---|---|
| **Status light** | green “Morse detected” = text is being transcribed. Yellow “searching for Morse …” = a signal is present but not (yet) recognized as Morse. Gray = no usable signal, not connected, mode FM or decoder off. |
| **WpM** | Morse speed in words per minute (only shown when Morse is detected). 12 WpM is leisurely, 25 WpM brisk, above 35 WpM very fast. |
| **Hz** | Pitch of the detected Morse tone in the speaker. In AM/SAM this shows “AM”, because there the signal strength is evaluated instead of the tone. |
| **dB** | Signal-to-noise ratio. From about 10 dB readily decodable, from 20 dB very reliable. |
| **Text field** | The decoded text. **Each recognized word is on its own line, the newest always at the VERY TOP.** The top line has a colored background and a blinking cursor ▌ as long as the word is still forming. Once it is complete (word gap), it stays as a finished line, and the next word appears above it. Above each word the time (UTC) and the frequency in kHz are shown in small print. A bold line with ▲ (e.g. “▲ 01:25:47 UTC · 7,040.00 kHz · CW”) marks the **start of a section**: the words above it belong to it. A new section begins as soon as you change frequency or mode, and after a transmission pause of more than 4 seconds (usually the other station is then transmitting). The panel stays at the top as long as you do not scroll down yourself. If you scroll down, the **“▲ new messages”** button appears at the top: a click jumps back to the top. Characters in angle brackets are procedural signs, e.g. `<SK>` = end of contact. A tone sequence that does not form a valid character appears as a dot-dash pattern, e.g. “[·−−·−]”. |
| **Auto** | On = the decoder always runs along (recommended). Off = no decoding. The setting is saved. |
| **⧉ Copy** (next to 🗑 Clear) | copies the whole text to the clipboard, e.g. for a logbook. When copied, the text is in **chronological order (oldest line first)**, with a header line per section containing time and frequency, followed by the words. That way it can be read normally from top to bottom. |
| **🗑 Clear** | empties the panel |

**How the detection works:** In the modes **CW, LSB and USB** the program looks in the audio for a constant pitch between 250 and 1,500 Hz and measures when it is switched on and off. In **AM and SAM** it evaluates the signal strength instead. This makes it possible to read slow identifiers of beacons (NDBs) that key a carrier on and off. The speed adjusts automatically (tested from 8 to 40 WpM). Text only appears when the characters clearly look like Morse: two clearly separate lengths for dot and dash (roughly 1 : 3) and matching gaps. That way, no nonsense appears with speech, noise or data signals. In FM there is no decoding.

**Tips for the best detection (since version 1.5.8):**

- The decoder applies its **own narrow filter** (about 75 Hz around each Morse tone) and tracks up to **four stations separately**, even when you listen in LSB/USB with 2.7 kHz. Output is always **one** station. It switches only when that one has been silent for 0.9 s and another is transmitting (alternating traffic) or when a clearly stronger one comes in persistently.
- The text appears **word by word**, about half a second after each word. Uncertain words (too weak, irregular, only “E E T I”) are held back instead of being shown as garbled characters.
- With very many equally strong stations (contests on weekends), the **CW** button with a narrow filter still helps, or a double-click in the waterfall exactly on the desired trace.
- Leave the squelch “off”, otherwise quiet characters will be missing.
- Very weak stations with strong fading remain difficult; then better choose a closer receiver.

**Limits:** Like every automatic decoder, it does not read flawlessly with weak, fluctuating or irregularly hand-sent characters. Word gaps are sometimes swallowed (e.g. “73GD” instead of “73 GD”). If two Morse stations interfere on almost the same frequency, garbled characters result. Then reduce the bandwidth or tune more precisely to one of the two.

**Rules:** The prohibition on interception under § 5 TDDDG also applies to decoded content. Permitted are amateur radio, beacons, time signals and identifiers of broadcast stations and NDBs. Transcribed text from messages not intended for the general public may neither be stored nor passed on.

## Plain text (English)

![Morse decoder (left) and plain text (right): sections (line with ▲), newest line at the top. Word and explanation are each at the same height.](bilder/en/anl_klartext.jpg){width=55%}

Morse radio traffic consists almost entirely of abbreviations. The **Plain text (English)** panel next to the Morse decoder explains the transcribed text word by word in English: abbreviations, Q codes, callsigns with country, reports, numbers and so on. English plain-language words are **not** translated (they are recognized as known English words; radio jargon gets a short explanation), German words get a short English meaning or “German word”. In German mode (switch **DE / EN** in the header bar) the panel is called “Klartext (Deutsch)” and translates everything into German. **Each Morse line has exactly one plain-text line**: same time, same order, same height. If the two panels are side by side, word and translation lie exactly on one line and scroll together. Here too **the newest word is at the very top**. While a word is still forming, the plain-text line shows “…”.

| What | Example | Plain text (English mode) |
|---|---|---|
| Abbreviations (over 460, from 12 sources) | CQ, DE, K, 73, TU, FB, OM, PSE, UR, ES | general call to all stations, this is / from, over (go ahead), best regards, thank you, fine business (excellent), old man (fellow operator), please, your / you are, and |
| Q codes (60) | QTH, QRZ?, QSB, QRM, QSL, QRP | My location is …, Who is calling me?, Your signals are fading, I am being interfered with, I acknowledge receipt / confirmation card, I am running low power. With “?” as a question, without as a statement. |
| Callsigns with origin (4,862 prefixes from cty.dat) | OH3YR, RW7K, R9ABC, DL1ABC/P, EA8/DK0TE | radio amateur from Finland, from Russia, from Russia (Asian part), from Germany (portable), from the Canary Islands |
| Reports | 599, 579, 5NN | Readability (1–5), strength (1–9), tone (1–9), e.g. “report 599: perfectly readable, very strong, pure tone”. In reports N stands for 9, T for 0. |
| Numbers, power, locator | 1430, 100W, JO51 | “number 1430 (possibly time 14:30 UTC)”, “100 watts output power”, “locator (Maidenhead grid square)” |
| Run-together words | 73GDDXESGL | split into 73 GD DX ES GL, with the note “(word spaces added: 73 GD DX ES GL)” |
| **Identifiers on this frequency** (new) | FHA on 473 kHz, 4U1UN on 14,100 kHz, OK0EU | radio beacon (NDB) Friedrichshafen, Germany, 473 kHz, approx. … km away · beacon of the worldwide NCDXF beacon network · identifier of “…” (per EiBi schedule) |
| **English words** (new, over 15,000) | WEATHER, SUNNY, ANTENNA, HOPE | not translated: the word itself (“weather”, “sunny”, “antenna”, “hope”), radio jargon with a short explanation (e.g. RIG = “radio (transceiver)”). In German mode: englisch „weather“ = Wetter, sonnig, Antenne, hoffe(n) |
| **German words** (new, 15,000 most frequent) | GUTE NACHT | “German: good”, “German: night”; less common German words only “German word” (umlauts are sent in Morse as AE, OE, UE). In German mode: deutsches Wort „gute“, „nacht“ |
| **Morse similarity** (new) | a word with shifted character boundaries | “perhaps ‘TNX’ (same dot-dash sequence, character boundaries shifted): thanks” |

**Display:** The original word is in bold on the left, followed by the explanation. Callsigns and identifiers have a bar at the edge. If a callsign is joined afterwards (e.g. “U A 4 A N V” arrived as six separate words), the explanation is in the line of the first part, and the remaining lines show “↳ part of UA4ANV”. The lines are replaced in place; the order stays the same.

Words that are not in the dictionary are classified instead of merely marked:

| Classification | Display | Example |
|---|---|---|
| Callsign | “radio amateur from …” (country from the complete prefix list cty.dat) | UA4ANV = Russia (European part) |
| Split-up callsign | is joined again | “U A 4 A N V” → UA4ANV |
| Run-together words | are split | 73GDDXESGL → 73 GD DX ES GL |
| First name or place name | “first name (e.g. the operator's)”, “place name or plain-language word” | PETER, BERLIN |
| English or German word | English word: the word itself (not translated); German word: “German: …” or “German word” (in German mode: translation from the dictionary) | NICE = “nice” (German mode: schön, nett) |
| Similar known word | “perhaps …” with reasoning, in italics | |
| Pronounceable unknown word | “unknown word – probably a name, place or reading error”, dotted underline | |
| Decoder reading error | struck through, “probably a reading error” | HALFSQ |
| Invalid tone sequence | “invalid sequence … – probably interference; perhaps meant: …” | [·−−·−] → J, P, Q, 1 |
| Interference | “illegible / interference” | E E E |

**DX cluster comparison:** Above the plain-text list it shows which callsigns, according to the public DX cluster (HamQTH), were reported in the last few minutes within ±1.5 kHz of your frequency, e.g. “DX cluster: UA4ANV (Russia) 7,025.8 kHz, 00:35 UTC”. If a decoded fragment matches one of these callsigns except for one character, it says “probably UA4ANV – … (per DX cluster spot)”. The list is queried at most once per minute. No data about you is transmitted.

**Why do unknown words still remain?** The dictionaries explain everything that was actually sent: abbreviations, Q codes, callsigns, identifiers, English and German words. What remains after that is almost always **reading errors of the decoder**, i.e. characters that were never sent like that (e.g. “HALFSQ”). There can be no translation for these. The similarity search only suggests a word when the match is unambiguous. Example from a recording by the project owner on 2026-12-05 (7,005 kHz, LSB, 2.7 kHz wide, several stations at once): 197 entries. Of these, 111 were translated (abbreviations, Q codes, callsigns, reports, numbers, English and German words), 15 recognized as part of a joined callsign, 25 as interference, 3 interpreted with “perhaps”, 6 classified as unknown words and 37 as reading errors. Previously 58 % said “not in dictionary”; this message no longer exists. The remedy is clean reception: the **CW** button (narrow filter) and tuning exactly to one station.

**Where do the explanations come from?**

| Source | Contents | License |
|---|---|---|
| Own CW dictionary from 12 sources | 461 abbreviations, 60 Q codes, 32 procedural signs | own compilation |
| cty.dat (country-files.com) | 4,862 callsign prefixes and 2,784 individual callsigns with country | free to use |
| Ding dictionary of TU Chemnitz | English–German, of which the 15,757 most frequent English words | GPL 2 or later |
| FrequencyWords (Hermit Dave) | Frequency lists English and German (which words are common) | CC-BY-SA 4.0 |
| OurAirports navaids.csv | 6,746 NDBs worldwide with identifier, frequency, location | public domain |
| NCDXF beacon network | 18 beacons on 14,100, 18,110, 21,150, 24,930, 28,200 kHz | – |
| EiBi schedule | Identifiers of stations on the set frequency | free to use |
| HamQTH DX cluster | Currently reported callsigns on the frequency | public |

The dictionaries are stored in the program folder and work offline. To rebuild them (e.g. after an update of the sources in `programm/daten/quellen`):

```
cd ~/Weltempfaenger && tools/venv/bin/python tools/daten_bauen.py
```

**Switches:** “Plain text” shows or hides the panel. If it is off, the area at the edge becomes narrower. “Hide noise” hides words consisting only of garbled characters in **both** panels (so that the lines match each other). They are still included when copying. Both settings are saved.

**Privacy:** The plain-text explanation works entirely offline with the dictionaries in the program folder. No transcribed text is sent to the internet. Only the set frequency leaves the interface: it goes to the Weltempfänger server on your own computer (to look up identifiers) and, in amateur radio, to the public DX cluster.

**Reverse Beacon Network (RBN):** The RBN is not used. It requires a callsign of your own, and the project owner does not have one (as of 2026-12-05). The comparison is therefore done via the public DX cluster of HamQTH.

## Decoding further signal types (RTTY, NAVTEX, weather fax, SSTV, PSK31, FT8, FT4, WSPR, DCF77, NCDXF beacons, DRM)

Since version 1.5, Weltempfänger decodes ten further signal types in addition to Morse. Under § 5 TDDDG (German Telecommunications Digital Services Data Protection Act) all of them are considered unproblematic, because they are intended for the general public or for radio amateurs. Aircraft and ship data links (HFDL, ACARS, ALE, DSC) are deliberately not included.

**Operation, the same for all signal types:**

1. At the top of the side panel, open the **Decoding** list (it initially shows “Morse (CW) with plain text”) and choose a signal type. The panel is now named after the signal type.
2. Below it, **“Choose station …”** appears: the station list for this signal type with frequencies. One click sets **frequency, mode and filter** to match. Hovering over an entry shows broadcast times and notes. “(unverified)” means: reference value, not reliably verified. If in doubt, check the waterfall.
3. Depending on the signal type there are small **options**, e.g. baud or shift for RTTY. “Auto” almost always detects everything by itself. The options are saved.
4. The status light and three readings show whether a signal has been detected. Green means: it is being read.
5. The output:
   - **Text signal types** (RTTY, NAVTEX, PSK31, DCF77, DRM): each line is shown separately in the left column, **the newest at the very top**, the line in progress with the cursor ▌. To the right, at the same height, is the **explanation** – in English mode in English (“Explanation (English)”), in German mode in German: abbreviations, callsigns with country, and for NAVTEX the type of message. English plain-language words are only translated in German mode.
   - **Image signal types** (weather fax, SSTV): the images build up line by line on the right, the newest image at the top. **⤢ Large** shows an image at full size, **💾 Save** stores it as a PNG file in the Downloads folder.
   - **Map signal types** (FT8, FT4, WSPR, NCDXF beacons): on the left is the list of stations heard (newest at the top, with explanation), on the right a **world map**. The color shows the signal strength; the dots from the latest decoding cycle are larger. **⤢ Large** opens the map full-screen.
6. **⧉ Copy** copies the text lines in chronological order. **🗑 Clear** empties the display. To go back to the Morse decoder, use “Decoding → Morse (CW) with plain text”.

The **Decoding** selection is saved. It is set again at the next start.

| Signal type | What you get | Where decoding runs | Tested with |
|---|---|---|---|
| RTTY | Teleprinter text, e.g. marine weather from the DWD (German Weather Service) | in the browser | real DWD recordings on 7,646 and 10,100.8 kHz, almost error-free |
| NAVTEX | Navigational warnings and weather as text, header explained in plain language | in the browser | a real evening broadcast from Pinneberg (German Bight marine weather report readable) |
| Weather fax | Weather charts as images | in the browser | see chapter “Tests and checklist” |
| SSTV | Color images from radio amateurs | in the browser | see chapter “Tests and checklist” |
| PSK31 | Keyboard conversations between radio amateurs | in the browser | a real conversation on 14,070 kHz |
| FT8 / FT4 | Station list + world map | in the program server (ft8_lib) | a real FT8 minute: 60 stations |
| WSPR | Beacon list + world map | in the program server (wsprd) | a real recording: 10 beacons |
| DCF77 | Time, date, deviation of the PC clock | in the browser | a real recording on 77.5 kHz |
| NCDXF beacons | which of the 18 beacons can currently be heard, map | in the browser | a real recording on 14,100 kHz |
| DRM | digital broadcasting: audio, station name, text | in the receiver (KiwiSDR) | start and status live; audio in the evening |

### How to receive the DWD marine weather report (RTTY)

![RTTY live: the German Weather Service (DDK2) on 4,583 kHz in the evening, text on the left (newest line at the top), explanation on the right](bilder/en/anl_rtty.jpg){width=50%}

1. Connect, e.g. to DK0TE.
2. **Decoding → RTTY (radioteletype)**.
3. **Choose station → DWD Pinneberg (DDH7) · 7,646 kHz**. The program sets USB and 7,645.0 kHz; the two tones are then at about 775 and 1,225 Hz. During the day **DDK9 · 10,100.8 kHz** also works, at night **DDK2 · 4,583 kHz**.
4. Leave the options on **Auto**. After about 5 seconds the panel shows “50 Bd · 450 Hz” and the text, e.g. “TAURUS-W (35.7N 30.0E) SST: 20 C … SA 5. 12Z: E 3-4 1 M”. SST is the sea surface temperature, “E 3-4” means wind from the east at force 3–4 Beaufort, “1 M” a wave height of 1 meter.
5. Radio amateurs usually send RTTY at 45.45 Bd and 170 Hz, e.g. **Amateur radio 20 m (14080–14090 kHz) · 14,080 kHz**, especially during contests on weekends.

### How to receive NAVTEX (warnings for shipping)

1. **Decoding → NAVTEX (maritime warnings)**.
2. Choose station: **Pinneberg (Germany) – ID S · 518 kHz** (English) or **Pinneberg (Germany) – ID L · 490 kHz** (German). Each station has fixed 10-minute windows every 4 hours. Pinneberg S transmits from 03:00, 07:00, 11:00, 15:00, 19:00 and 23:00 UTC, Pinneberg L from 01:50, 05:50, 09:50, 13:50, 17:50 and 21:50 UTC. The times are shown in the note of each entry.
3. Each message starts with “ZCZC SA12”. The right side then shows e.g. “Station S (Pinneberg) · navigational warning · no. 12”. It ends with “NNNN”. **During the day, usually nothing at all comes through on 518 and 490 kHz in southern Germany**, not even Pinneberg. In the evening it works: on 2026-12-05 at 19:00 UTC the marine weather report for the German Bight was clearly readable (“WEATHERFORECAST FOR GERMAN BIGHT … WIND: SOUTH 3 TO 4 …”).

### How to receive weather charts (weather fax)

1. **Decoding → Weather fax (HF fax)**.
2. Choose station: **DWD Pinneberg (DDK3) · 7,880 kHz** during the day, **DDH3 · 3,855 kHz** at night, **DDK6 · 13,882.5 kHz** around midday. The program tunes 1.9 kHz lower in USB; black is then at 1,500 Hz, white at 2,300 Hz.
3. A chart begins with a start tone and a phasing signal. The program detects both and then automatically starts a new image. At 120 lines per minute a chart takes about 10–20 minutes. If you tune in mid-transmission, choose **Start: start now**.
4. If the image runs at a slant, **Slant correction: automatic** compensates for it. Otherwise adjust by hand using the ppm values.
5. Save finished charts with **💾 Save**.

### How to receive SSTV images from radio amateurs

1. **Decoding → SSTV (image radio)**, **Choose station → SSTV 20 m (main frequency) · 14,230 kHz**. On weekends there is most activity there during the day.
2. At the start of each image there is a short identifier (VIS). From it the program recognizes the mode (e.g. Scottie 1, Martin 1, PD 120) and builds the image line by line. Depending on the mode, an image takes 36 seconds to 4 minutes.

### How to follow PSK31 conversations

1. **Decoding → PSK31 (keyboard chat)**, **Choose station → PSK31 20 m · 14,070 kHz**.
2. In the waterfall you can see several narrow traces. With **Signals: strongest only** only one signal is read. With **several at once** each line is preceded by the tone pitch, e.g. “[1503 Hz] QTH: GARWOLIN”.
3. The explanations are on the right, e.g. QTH = my location is …, BTU = back to you, PSE = please, KN = go ahead (please reply).

### How to see who is currently on FT8 (world map)

![FT8 live on 14,074 kHz: stations with explanation on the left, world map on the right](bilder/en/anl_ft8.jpg){width=50%}

1. **Decoding → FT8 (digital mode, world map)**, **Choose station → 20 m FT8 · 14,074 kHz** (during the day) or **40 m FT8 · 7,074 kHz** (in the evening).
2. FT8 transmits in time slots of 15 seconds. The “to slot” reading counts down to the next decoding cycle. After that, all decoded stations appear at once: on the left as a list, e.g. “−12 dB · +1.2 kHz · CQ DL1ABC JN48” with the explanation “General call (CQ) from DL1ABC (Germany), locator JN48 (approx. 310 km). Anyone who wants to reply calls back.”, on the right as dots on the map.
3. **FT4** works the same way with 7.5-second slots, e.g. on 14,080 kHz.
4. **The PC clock must be accurate to about 1 second.** On Ubuntu this is normally ensured by automatic time (NTP).

### How to see propagation with WSPR

1. **Decoding → WSPR (beacons, world map)**, **Choose station → 20 m WSPR · 14,095.6 kHz**.
2. Decoding takes place every 2 minutes, each time at the even minute plus just under 2 minutes. Each beacon reports its callsign, locator and transmit power (e.g. 37 dBm = 5 W). The map shows where the band currently reaches.

### How to get the time from DCF77

1. **Decoding → Time signal DCF77**, **Choose station → DCF77 Mainflingen · 77.5 kHz**. The program sets 76.5 kHz USB; the carrier can then be heard as a 1,000 Hz tone with a short dip every second.
2. After 1–2 minutes (a full minute must have been received once), e.g. “DCF77: Saturday, 05.12.2026, 12:29 CET – PC clock offset: −0.2 s” appears. The deviation includes the transit time over the internet and is therefore only accurate to a few tenths of a second.

### How to see which parts of the world are currently reachable (NCDXF beacons)

1. **Decoding → NCDXF beacon network (propagation)**, choose a band, e.g. **14,100 kHz**.
2. 18 beacons on all continents take turns transmitting for 10 seconds each: first the callsign, then four dashes at 100 W, 10 W, 1 W and 0.1 W. The status shows who is transmitting now and who comes next. After each window, the list shows e.g. “OH2B Finland: heard, 23 dB, down to 0.1 W”. On the map the beacon is then colored; beacons not heard stay gray. After 3 minutes you have a complete picture of the band.

### How to listen to digital shortwave broadcasting (DRM)

1. **Decoding → DRM (digital shortwave radio)**. The station list contains e.g. **Radio Romania Int. (German) · 6,110 kHz** (19–20 UTC) and **Radio France Internationale · 9,565 kHz** (22–23 UTC). DRM stations usually transmit only at certain times, most likely in the evening.
2. After you choose one, the program starts the DRM decoder **in the receiver** (KiwiSDR with the DRM extension, e.g. DK0TE). The audio arrives already decoded. On the left you see the station name, bit rate, text messages and the reception quality (SNR, “Quality %”). For audio, DRM needs about 12–15 dB.
3. **Consideration:** only one person per receiver can use DRM at a time, and while DRM is running the receiver accepts fewer additional listeners. The program therefore ends DRM **automatically after 15 minutes**. To keep listening, choose the station again.

### The side panel in signal-type mode

As soon as something other than “Morse (CW) with plain text” is selected under **Decoding**, the side panel changes:

| Area | Morse mode | Signal-type mode |
|---|---|---|
| Title of the left column | “Morse decoder” | Name of the signal type, e.g. “RTTY (radioteletype)” |
| Title of the right column | “Plain text (English)” (German mode: “Klartext (Deutsch)”) | “Explanation (English)” (German mode: “Erklärung (Deutsch)”) for text signal types, “Images” for weather fax and SSTV, “Map” for FT8, FT4, WSPR and NCDXF beacons |
| below the selection | nothing | **Choose station …** list and the **options** of the signal type |
| three readings | WpM, Hz, dB | depending on the signal type (table below) |
| switches at the bottom | Auto, Plain text, Hide noise | hidden (they only apply to Morse); **⧉ Copy** and **🗑 Clear** remain |
| DX cluster line | visible | hidden |

The Morse decoder is idle while another signal type is selected. To go back, use **Decoding → Morse (CW) with plain text**. Choosing the signal type does not yet change anything about reception. Only an entry from **Choose station …** sets frequency, mode and filter width. The status bar then reports e.g. “RTTY (radioteletype): DWD Pinneberg (DDH7), 7,646.0 kHz tuned (USB, dial frequency 7,645.00 kHz). Schedule: around the clock (unverified)”.

**Nominal frequency and tuning frequency:** for text and image signal types, the frequency set (tuning frequency) is intentionally somewhat below the transmit frequency (nominal frequency). Only this way do the tones of the signal lie in the middle of the audible range, where the decoder expects them. An example: the weather fax station DDK3 transmits on 7,880 kHz, the program sets 7,878.1 kHz USB. White is then at 2,300 Hz, black at 1,500 Hz. Retuning by hand shifts these tones.

**Copy and clear:**

- **⧉ Copy** puts all text lines of the left column on the clipboard, in chronological order (oldest first). The status bar confirms this with the name of the signal type, e.g. “RTTY text (oldest line first) copied to the clipboard.”; if there is nothing yet, it says “No RTTY text yet.” If the browser does not allow access to the clipboard, the program instead selects the visible text of the signal-type column and reports “Text is selected – copy with Ctrl+C.” With Ctrl + V the lines can be pasted into a text editor or a logbook. For image signal types the copy contains the message lines (e.g. “Weather chart complete (14:20 UTC, 1809 × 1200 pixels, 10:00 min)” or “SSTV image Martin 1 received …”), not the images; the images are saved with **💾 Save**.
- **🗑 Clear** clears the text lines, images and map dots of the current signal type. The settings are kept.
- If you scroll down in a column, **▲ new messages** appears at the top. One click jumps back up to the newest entries in both columns.

**Buttons on images (weather fax, SSTV):** below each image there are three buttons:

| Button | Effect |
|---|---|
| **⤢ Large** | shows the image full-screen in its own window. Close with ✕ or Esc. |
| **💾 Save** | stores the image as a PNG file in the Downloads folder, file name e.g. `weltempfaenger_fax_2026-12-05-14-20-00.png` |
| **⟳ Rotate** | rotates the image 90° clockwise. The DWD transmits many charts in portrait orientation; after one rotation the labels read correctly. The rotation also applies to “Large” and “Save”. |

**Map (FT8, FT4, WSPR, NCDXF):** the world map shows each station heard as a dot. Clicking a dot shows the callsign, country and signal strength. The mouse wheel zooms, dragging pans. **⤢ Large** opens the map full-screen. Without an internet connection to the map service it shows “Map not available (no connection to the map service).”; the list on the left still works.

### Reference: all signal types in detail

The following tables contain **all** entries of the station lists, options and readings as they appear in the program. All times in UTC. “(unverified)” = reference value, not reliably verified.

#### RTTY (radioteletype)

Two tones (“mark” and “space”) alternate in time with the characters. Sounds like fast, even chirping. Output: continuous text, with the explanation on the right (in English mode in English). Runs in the browser.

| Reading | Meaning |
|---|---|
| Bd | detected speed in baud (45.45, 50 or 75) |
| Shift Hz | measured spacing between the two tones |
| dB | signal-to-noise ratio |

| Option | Values | Purpose |
|---|---|---|
| Baud | Auto, 45.45, 50, 75 | 45.45 = amateur radio, 50 = DWD, 75 = rare. Auto tries all of them simultaneously. |
| Shift | Auto, 85, 170, 425, 450, 850 Hz | 170 Hz = amateur radio, 450 Hz = DWD shortwave, 85 Hz = DWD longwave |
| Polarity | Auto, normal, reversed | which tone means “1”. Switch over if you get garbled characters despite good tones. |
| Space→Ltrs | off, on | USOS (unshift on space): after a space, switch back to letters. “on” if digits appear instead of letters in callsigns. “off” for the DWD. |

| Station | Nominal frequency | Tuning frequency (USB) | Note |
|---|---|---|---|
| DWD Pinneberg (DDK9) | 10,100.8 kHz | 10,099.8 kHz | 50 Bd, 450 Hz, around the clock (unverified) |
| DWD Pinneberg (DDH7) | 7,646 kHz | 7,645.0 kHz | 50 Bd, 450 Hz, around the clock (unverified), **best example** |
| DWD Pinneberg (DDK2) | 4,583 kHz | 4,582.0 kHz | 50 Bd, 450 Hz, at night (unverified) |
| DWD Pinneberg (DDH47) | 147.3 kHz | 146.3 kHz | longwave, 50 Bd, 85 Hz (unverified) |
| DWD Pinneberg (DDH9) | 11,039 kHz | 11,038.0 kHz | 50 Bd, 450 Hz (unverified) |
| DWD Pinneberg (DDH8) | 14,467.3 kHz | 14,466.3 kHz | 50 Bd, 450 Hz (unverified) |
| Amateur radio 20 m | 14,080 and 14,085 kHz | same | 45.45 Bd, 170 Hz, during the day, contests on weekends |
| Amateur radio 40 m | 7,040 kHz | same | evenings and at night |
| Amateur radio 80 m | 3,580 kHz | same | evenings and at night |

**Limitations:** text only appears once the character timing has been reliably detected; with noise the display stays empty. There are only capital letters, because RTTY has no lowercase letters.

#### NAVTEX (maritime warnings)

Teleprinter at 100 baud and 170 Hz shift (SITOR-B). Each character is sent twice so that short interference costs nothing. Unreadable characters appear as “_”. Runs in the browser. No options.

| Reading | Meaning |
|---|---|
| Bd | speed (100) |
| Shift Hz | tone spacing (170) |
| dB | signal-to-noise ratio |

**Structure of a message:** “ZCZC” + four characters (B1 = station identification letter, B2 = type of message, B3B4 = serial number) … text … “NNNN”. The right column explains the header, e.g. “Station S (Pinneberg) · navigational warning · no. 12”.

| B2 | Type of message |
|---|---|
| A | Navigational warning |
| B | Meteorological warning (gale/strong wind warning) |
| C | Ice report |
| D | Search and rescue information, piracy warning (always displayed) |
| E | Weather forecast (marine weather report) |
| F | Pilot service message |
| G | AIS message (formerly Decca) |
| H | LORAN message |
| J | Satellite navigation (GNSS/GPS) |
| K | Other electronic navigational aids |
| L | Navigational warning (supplement to A, e.g. drilling rigs) |
| T | Test message (unverified) |
| V, W, X, Y | Special services (defined nationally) |
| Z | No messages on hand (QRU) |

**Station list** (tuning frequency in each case 1.7 kHz lower in USB, i.e. 516.3 kHz or 488.3 kHz). Each station has fixed 10-minute windows: identification letter A starts at 00:00, B at 00:10 … X at 03:50 UTC, then repeated every 4 hours.

| ID | Station | Frequency | Area and language | Transmission windows (UTC, 10 minutes each) |
|---|---|---|---|---|
| S | Pinneberg (Germany) | 518 kHz | German Bight, North Sea – English | 03:00, 07:00, 11:00, 15:00, 19:00, 23:00 |
| L | Pinneberg (Germany) | 490 kHz | German Bight, North Sea and Baltic Sea – German | 01:50, 05:50, 09:50, 13:50, 17:50, 21:50 |
| E | Niton (England) | 518 kHz | English Channel, English (unverified) | 00:40, 04:40, 08:40, 12:40, 16:40, 20:40 |
| K | Niton (England) | 518 kHz | English Channel south/French coast, English (unverified) | 01:40, 05:40, 09:40, 13:40, 17:40, 21:40 |
| I | Niton (England) | 490 kHz | English Channel, additional service (weather/inshore), English (unverified) | 01:20, 05:20, 09:20, 13:20, 17:20, 21:20 |
| G | Cullercoats (England) | 518 kHz | North Sea west, English (unverified) | 01:00, 05:00, 09:00, 13:00, 17:00, 21:00 |
| U | Cullercoats (England) | 490 kHz | North Sea west, additional service, English (unverified) | 03:20, 07:20, 11:20, 15:20, 19:20, 23:20 |
| O | Portpatrick (Scotland) | 518 kHz | Irish Sea, western Scotland, English (unverified) | 02:20, 06:20, 10:20, 14:20, 18:20, 22:20 |
| C | Portpatrick (Scotland) | 490 kHz | Irish Sea, additional service, English (unverified) | 00:20, 04:20, 08:20, 12:20, 16:20, 20:20 |
| P | Den Helder (Netherlands) | 518 kHz | Dutch coast, English (unverified) | 02:30, 06:30, 10:30, 14:30, 18:30, 22:30 |
| M | Oostende (Belgium) | 518 kHz | Belgian coast, southern North Sea, English (unverified) | 02:00, 06:00, 10:00, 14:00, 18:00, 22:00 |
| T | Oostende (Belgium) | 518 kHz | Belgian coast, additional broadcasts, English (unverified) | 03:10, 07:10, 11:10, 15:10, 19:10, 23:10 |
| Q | Malin Head (Ireland) | 518 kHz | Northern Ireland/Irish north coast, English (unverified) | 02:40, 06:40, 10:40, 14:40, 18:40, 22:40 |
| W | Valentia (Ireland) | 518 kHz | Irish south/west coast, English (unverified) | 03:40, 07:40, 11:40, 15:40, 19:40, 23:40 |
| A | Corsen (France) | 518 kHz | Brittany, Bay of Biscay, English (unverified) | 00:00, 04:00, 08:00, 12:00, 16:00, 20:00 |
| E | Corsen (France) | 490 kHz | Brittany, French (unverified) | 00:40, 04:40, 08:40, 12:40, 16:40, 20:40 |
| L | Rogaland (Norway) | 518 kHz | Southern Norway, English (unverified) | 01:50, 05:50, 09:50, 13:50, 17:50, 21:50 |
| N | Ørlandet (Norway) | 518 kHz | Central Norway, English (unverified) | 02:10, 06:10, 10:10, 14:10, 18:10, 22:10 |
| B | Bodø (Norway) | 518 kHz | Northern Norway, English (unverified) | 00:10, 04:10, 08:10, 12:10, 16:10, 20:10 |
| V | Vardø (Norway) | 518 kHz | Barents Sea, English (unverified) | 03:30, 07:30, 11:30, 15:30, 19:30, 23:30 |
| J | Gislövshammar (Sweden) | 518 kHz | Southern Baltic Sea, English (unverified) | 01:30, 05:30, 09:30, 13:30, 17:30, 21:30 |
| I | Grimeton (Sweden) | 518 kHz | Kattegat, Skagerrak, English (unverified) | 01:20, 05:20, 09:20, 13:20, 17:20, 21:20 |
| H | Bjuröklubb (Sweden) | 518 kHz | Gulf of Bothnia, English (unverified) | 01:10, 05:10, 09:10, 13:10, 17:10, 21:10 |
| U | Tallinn (Estonia) | 518 kHz | Gulf of Finland, English (unverified) | 03:20, 07:20, 11:20, 15:20, 19:20, 23:20 |
| R | Reykjavík (Iceland) | 518 kHz | Iceland, English (unverified) | 02:50, 06:50, 10:50, 14:50, 18:50, 22:50 |
| D | A Coruña (Spain) | 518 kHz | Northwestern Spain, English (unverified) | 00:30, 04:30, 08:30, 12:30, 16:30, 20:30 |

#### Weather fax (HF fax)

Weather charts as a sequence of tones: 1,500 Hz = black, 2,300 Hz = white, usually 120 lines per minute (2 lines per second). Sounds like an even scraping. Before each chart comes a start tone (rasping) and a phasing signal, then the chart (10–20 minutes), and at the end a stop tone. Runs in the browser.

| Reading | Meaning |
|---|---|
| L/min | lines per minute (usually 120) |
| Hz | measured average tone pitch |
| dB | signal-to-noise ratio |

| Option | Values | Purpose |
|---|---|---|
| Start | automatic (start tone/phasing), start now | automatic: a new image only after a start tone or phasing, so that no images are created from noise. “start now”: when you tune in in the middle of a chart (the left edge will then lie somewhere within the image). |
| Lines/min | 120, 60, 90, 240, automatic | almost all services and the DWD: 120. “automatic” measures the value from the phasing. |
| IOC | 576, 288 | resolution (index of cooperation). Usually 576 (1,809 pixels wide). The start tone reveals the value (300 Hz = 576, 675 Hz = 288) and switches over. |
| Width | full width, 1,200 pixels, 900 pixels | smaller images need less memory; fine print becomes blurrier |
| Slant correction | automatic (phasing), −200 … +200 ppm | compensates for the clock deviation of the receiver. If the chart slants toward the bottom right or bottom left, try a fixed value. |
| Line start | as phasing, +¼, +½, +¾ line | shifts the left edge if a chart appears “cut” sideways. Applies from the next chart. |

| Station | Nominal frequency | Tuning frequency (USB) | Note |
|---|---|---|---|
| DWD Pinneberg (DDH3) | 3,855 kHz | 3,853.1 kHz | North Sea/Baltic Sea/Atlantic, best at night |
| DWD Pinneberg (DDK3) | 7,880 kHz | 7,878.1 kHz | good during the day, **best example** |
| DWD Pinneberg (DDK6) | 13,882.5 kHz | 13,880.6 kHz | during the day |
| Northwood GYA (unverified) | 2,618.5 / 4,610 / 8,040 / 11,086.5 kHz | 1.9 kHz lower in each case | British Navy, Atlantic charts |
| Athens SVJ4 (unverified) | 4,481 / 8,105 kHz | 1.9 kHz lower in each case | Greek weather service, Mediterranean |
| Murmansk RBW41 (unverified) | 6,445.5 kHz | 6,443.6 kHz | Russian weather service, Norwegian Sea/Arctic |

**Messages in the left column:** “Weather fax: start tone detected (IOC 576) – waiting for phasing”, “Weather fax reception starts: 120 lines/min, IOC 576, 1,809 pixels wide – started by …”, “Weather chart complete (… UTC, … pixels, … min)”.

#### SSTV (slow-scan television of radio amateurs)

Still images (often photos with callsigns) as a sequence of tones: 1,500 Hz black to 2,300 Hz white, short 1,200 Hz pulses at the start of each line. Before each image comes the VIS code (a short warble) that reveals the mode. Runs in the browser.

| Reading | Meaning |
|---|---|
| Mode | detected mode, e.g. “S1” (Scottie 1) |
| Hz | measured tone pitch |
| dB | signal-to-noise ratio |

| Option | Values | Purpose |
|---|---|---|
| Start | automatic (VIS), start now | automatic: image only after a reliably detected VIS code. “start now”: when you tune in in the middle of an image. |
| Mode | automatic, Martin 1, Martin 2, Scottie 1, Scottie 2, Scottie DX, Robot 36, Robot 72, PD 50, PD 90, PD 120, PD 160, PD 180, PD 240 | only relevant with “start now”. If set to “automatic”, the program measures the line timing for a few seconds; if it finds none, after 30 s it reports “SSTV: no line sync found – please choose the mode manually”. |
| Slant correction | automatic, off | straightens slanted images (what has been received so far is redrawn) |

| Station | Frequency (USB) | Note |
|---|---|---|
| SSTV 20 m (main frequency) | 14,230 kHz | most used worldwide, during the day, most activity on weekends, **best example** |
| SSTV 20 m (alternative) | 14,233 kHz | next to 14,230 |
| SSTV 15 m | 21,340 kHz | with good propagation |
| SSTV 10 m | 28,680 kHz | only when the 10 m band is open |
| SSTV 40 m | 7,171 kHz | Europe, evenings |
| SSTV 80 m | 3,730 kHz | Germany and neighboring countries, evenings |

**Limitation:** SSTV images from the International Space Station ISS come on 145.800 MHz FM. That is outside 0–30 MHz and cannot be received with internet KiwiSDRs.

#### PSK31 (keyboard radio)

A narrow tone only 31 Hz wide whose oscillation either continues or flips (phase reversal) 31.25 times per second. Radio amateurs use it to type text in real time. In the waterfall: fine vertical double traces. Runs in the browser.

| Reading | Meaning |
|---|---|
| Tone Hz | tone pitch of the signal being read |
| SNR dB | signal-to-noise ratio |
| Quality % | how cleanly the phase reversals are exactly 180°; the higher, the more reliable the detection |

| Option | Values | Purpose |
|---|---|---|
| Tone frequency | Automatic / 500 / 700 / 800 / 1,000 / 1,200 / 1,500 / 2,000 Hz | Automatic: the strongest signal. Fixed value: only the signal at this pitch (±40 Hz), handy when several operators are active. |
| Signals | strongest only, several at once | “several”: up to six signals in parallel; each line begins with the tone pitch, e.g. “[1250 Hz]” |

| Station | Frequency (USB) | Note |
|---|---|---|
| PSK31 20 m | 14,070 kHz | most used, worldwide during the day, **best example** |
| PSK31 40 m | 7,040 kHz | evenings and at night, Europe |
| PSK31 80 m | 3,580 kHz | evenings and at night, Germany and neighboring countries |
| PSK31 30 m | 10,142 kHz | day and night |
| PSK31 15 m | 21,070 kHz | during the day in good conditions |
| PSK31 10 m | 28,120 kHz | during the day, only in good conditions |

#### Time signal DCF77

Longwave time signal station near Frankfurt (77.5 kHz, 50 kW), which radio-controlled clocks set themselves by. Every second the carrier briefly drops in level (0.1 s = bit 0, 0.2 s = bit 1), except in second 59 (minute marker). Runs in the browser. No options. Only entry in the station list: **DCF77 Mainflingen · 77.5 kHz**, tuning frequency 76.5 kHz USB (the carrier then sounds like a 1,000 Hz tone).

| Reading | Meaning |
|---|---|
| Tone Hz | tone pitch of the carrier (should be 1,000) |
| Drop % | how strongly the carrier drops each second |
| Second | current second of the DCF77 minute (0–58) |

After 1–2 minutes the date, time, time zone (CET/CEST) and the deviation of the PC clock appear. The deviation includes the transit time via the receiver and the internet (usually a few tenths of a second). Best at night or with a receiver in Central Europe.

#### DRM (digital shortwave radio)

Digital broadcasting: in the waterfall a sharply bounded “block” about 10 kHz wide. **Decoding takes place in the KiwiSDR itself**, not on your computer. DRM therefore only works with receivers that have the DRM extension (e.g. DK0TE). The AM mode with a ±5 kHz filter is set automatically.

| Reading | Meaning |
|---|---|
| SNR dB | signal-to-noise ratio. Audio from about 12–15 dB. |
| kbit/s | data rate of the audio |
| Quality % | reception quality according to the KiwiSDR's DRM decoder; from 70 % the status light turns green |

| Option | Values | Purpose |
|---|---|---|
| Program | 1, 2, 3, 4 | a DRM station can carry up to four programs; usually there is only 1 |
| Test recording | off, Kuwait, Delhi | plays a DRM recording built into the KiwiSDR (Kuwait 15,110 kHz, All India Radio 828 kHz) so you can try out DRM without a station on air. Not every operator has installed it. Set back to “off” afterwards. |

| Station | Frequency | Broadcast time (UTC) |
|---|---|---|
| Radio Romania Int. (German) | 6,110 kHz | daily 19:00–20:00 |
| Radio Romania Int. (English) | 9,570 kHz | daily 18:00–19:00 |
| Radio Romania Int. (French) | 9,720 kHz | daily 17:00–18:00 |
| Radio Romania Int. (Italian) | 5,955 kHz | daily 19:00–19:30 |
| Radio France Internationale | 9,565 kHz | daily 22:00–23:00 |
| Radio France Internationale (East Africa) | 13,740 kHz | daily 22:00–23:00 |
| Music 4 Joy (Nauen) | 7,225 / 9,810 / 13,650 kHz | Tue and Thu 18:30–19:30 / 20:00–21:00 / 13:00–14:00 |
| Sender Waldheim / Radio SE-TA2 | 6,195 kHz | irregular, mostly 09:00–14:00 (unverified) |
| funklust (Erlangen) | 15,785 kHz | around the clock according to EiBi, very weak (unverified) |
| Trans World Radio (Uzbekistan) | 12,105 kHz | Sat 12:00–13:00, only via receivers in the east |

**Possible messages at start:** “Receiver's DRM decoder started.” – “The receiver is currently too busy to decode DRM as well (computing power).” – “This receiver cannot decode DRM in its current configuration (sample rate).” – “The operator has disabled DRM on this receiver.” In the last three cases, choose a different receiver. After **15 minutes** the program ends DRM by itself out of consideration (“DRM stopped automatically after 15 minutes”).

#### FT8 and FT4 (digital modes with world map)

Radio amateurs send short, rigidly structured messages (callsign, locator, signal report) in step with the clock: FT8 in 15-second slots (:00, :15, :30, :45), FT4 in 7.5-second slots. Decoding runs in the **program server** using the free decoder ft8_lib (`tools/ft8/decode_ft8`). No options.

| Reading | Meaning |
|---|---|
| Stations | number of stations decoded in the last slot |
| to slot | seconds until the next decoding cycle |
| dB best | best signal-to-noise ratio in the last slot |

**Colors on the map:** green = 0 dB and better, yellow = −1 to −10 dB, orange = −11 to −18 dB, red = weaker than −18 dB. The dots from the last slot are larger.

| FT8 | Frequency (USB) | Time |
|---|---|---|
| 160 m | 1,840 kHz | evenings and at night, winter |
| 80 m | 3,573 kHz | evenings and at night |
| 40 m | 7,074 kHz | around the clock, **best example in the evening** |
| 30 m | 10,136 kHz | around the clock |
| 20 m | 14,074 kHz | during the day, busiest band, **best example during the day** |
| 17 m | 18,100 kHz | during the day |
| 15 m | 21,074 kHz | during the day |
| 12 m | 24,915 kHz | during the day |
| 10 m | 28,074 kHz | during the day |

| FT4 | Frequency (USB) | Time |
|---|---|---|
| 80 m (unverified) | 3,575 kHz | evenings and at night |
| 40 m | 7,047.5 kHz | evenings |
| 30 m | 10,140 kHz | during the day, little activity |
| 20 m | 14,080 kHz | during the day, most activity |
| 17 m | 18,104 kHz | during the day |
| 15 m | 21,140 kHz | during the day |
| 12 m (unverified) | 24,919 kHz | rare |
| 10 m | 28,180 kHz | during the day |

**Important:** the PC clock must be accurate to about one second (Ubuntu: automatic time/NTP on). Otherwise no stations, or only a few, are decoded.

#### WSPR (beacons with world map)

Small beacons transmit their callsign, locator and power at low power (often 0.2–5 W). A transmission lasts just under 2 minutes and starts at the even minute. Decoding takes place in the program server with wsprd (`tools/wspr/wsprd`), each time shortly after the end of the 2-minute slot. Readings as for FT8. The power is converted (e.g. 37 dBm = 5 W, 23 dBm = 0.2 W).

| Band | Tuning frequency (USB) | Beacons are at | Time |
|---|---|---|---|
| 2200 m (unverified) | 136.0 kHz | 137.4–137.6 kHz | at night |
| 630 m | 474.2 kHz | 475.6–475.8 kHz | at night |
| 160 m | 1,836.6 kHz | 1,838.0–1,838.2 kHz | at night |
| 80 m | 3,568.6 kHz | 3,570.0–3,570.2 kHz | evenings and at night |
| 40 m | 7,038.6 kHz | 7,040.0–7,040.2 kHz | around the clock |
| 30 m | 10,138.7 kHz | 10,140.1–10,140.3 kHz | around the clock, very popular |
| 20 m | 14,095.6 kHz | 14,097.0–14,097.2 kHz | during the day, **best example** |
| 17 m | 18,104.6 kHz | 18,106.0–18,106.2 kHz | during the day |
| 15 m | 21,094.6 kHz | 21,096.0–21,096.2 kHz | during the day |
| 12 m (unverified) | 24,924.6 kHz | 24,926.0–24,926.2 kHz | during the day |
| 10 m | 28,124.6 kHz | 28,126.0–28,126.2 kHz | during the day |

#### NCDXF beacon network (propagation)

18 beacons on all continents take turns transmitting for 10 seconds each on five frequencies, following a fixed 3-minute schedule based on UTC: callsign in Morse, then four long tones at 100 W, 10 W, 1 W and 0.1 W. From the schedule the program knows which beacon is currently on, measures the signal-to-noise ratio (in approx. 40 Hz bandwidth) and counts the audible dashes. Runs in the browser. No options.

| Reading | Meaning |
|---|---|
| SNR dB | signal-to-noise ratio of the current beacon |
| Dashes | how many of the four power levels were audible |
| Left s | seconds until the next beacon |

| Entry | Frequency | Tuning frequency (USB) |
|---|---|---|
| NCDXF beacons 20 m | 14,100 kHz | 14,099.3 kHz |
| NCDXF beacons 17 m | 18,110 kHz | 18,109.3 kHz |
| NCDXF beacons 15 m | 21,150 kHz | 21,149.3 kHz |
| NCDXF beacons 12 m | 24,930 kHz | 24,929.3 kHz |
| NCDXF beacons 10 m | 28,200 kHz | 28,199.3 kHz |

**Map colors:** dark green = 30 dB and more, green = 20–29 dB, light green = 10–19 dB, orange = 3–9 dB, red = below 3 dB, gray = not heard, light gray = not yet measured; the larger dot is currently transmitting. The PC clock should be accurate to 1–2 s, otherwise beacons are assigned incorrectly.

### Troubleshooting the signal types

| Problem | Cause and remedy |
|---|---|
| Light stays gray, nothing appears | No station chosen yet, or not connected. Connect first, then use **Choose station …**. Many stations only transmit at certain times (note when hovering over the entry). Check in the waterfall whether there is any signal on the frequency at all. |
| Light yellow, but no text | Signal too weak or disturbed. Choose a receiver closer to the station, e.g. for NAVTEX one on the North Sea or Baltic coast. |
| RTTY: garbled characters | Set “Polarity” to “reversed”; for radio amateurs set “Space→Ltrs” to “on”. |
| NAVTEX: only “_” | Outside the station's 10-minute window, or signal too weak. During the day distant stations often don't come through. |
| Weather fax: image slanted | Slant correction “automatic” needs the phasing at the start of the chart. Otherwise choose a fixed ppm value and compare with the next chart. |
| Weather fax/SSTV: image shifted sideways | Tuned in mid-transmission. Wait for the next chart or image; for fax, adjust “Line start” if necessary. |
| SSTV: “no line sync found” | With “Start: start now” without a VIS code: choose the mode by hand, usually Scottie 1 or Martin 1. |
| FT8/FT4/WSPR: no stations | Check the PC clock: `cd ~/Weltempfaenger && timedatectl` must show “System clock synchronized: yes”. If the decoder is missing (message in the terminal), rebuild it: `cd ~/Weltempfaenger && tools/digimodi_bauen.sh` |
| DRM: no audio | SNR below 12 dB, or the station is not transmitting right now (check the times). Use “Test recording: Kuwait” to check whether DRM works on this receiver at all. |
| DCF77: still no time after 3 minutes | Weak signal (during the day and far from Frankfurt). Choose a receiver in Central Europe. |
| NCDXF: beacons assigned incorrectly | The PC clock is wrong. Turn on time synchronization. |

## Drop-down lists

The drop-down lists (Design, Step size, Waterfall speed, Decoding, Choose station … and all options of the signal types) are styled to match the current design: background, font, highlight on hover, group headings and scroll bars fit the design. Operation: click, then choose an entry. With keyboard focus on the list, the arrow keys ↑ ↓ also work; Enter opens and closes, Esc closes.

## Glowing frame: what is currently active

Whatever is currently active gets a **glowing frame** in the accent color of the selected design:

- the **band button** whose range contains the tuned frequency (e.g. “40 m” at 7,025 kHz). If the frequency leaves the band, the frame goes out or jumps to the new band.
- the **service button** (e.g. “DCF77”) when exactly its frequency and mode are set
- the selected **mode**
- the **memory slot** whose frequency and mode are currently set
- the **most recently used control group** (e.g. bandwidth, volume, squelch, keypad, tuning knob, waterfall controls)

If the frequency is not in any band (e.g. 8,000 kHz), no band button lights up.

## Designs and layouts

At the top right, the **Design** selection box offers **27 designs** in three groups. In the list the groups are called “Classic (same layout)”, “Futuristic (own layout)” and “Through the eras (own layout)”. The choice is applied immediately and saved. Hovering over an entry shows its short description.

| No. | Name | Short name for `?design=` | Group | Short description |
|---|---|---|---|---|
| 1 | Professional communications receiver | `profi` | Classic | Black-gray unit with a green-turquoise display, like a modern shortwave communications receiver. Default for new settings. **Currently saved in the project owner's settings.** |
| 2 | Classic valve world receiver | `roehre` | Classic | Wooden cabinet, cream-colored dial and warmly glowing display like a 1950s valve (tube) radio. |
| 3 | Military / naval | `marine` | Classic | Olive gray, stencil lettering, orange display – rugged like radio-room equipment. |
| 4 | Retro 70s hi-fi | `hifi70` | Classic | Brushed aluminum, blue backlit dial, black knobs like a '70s tuner. |
| 5 | Glass / dark modern | `glas` | Classic | Dark, semi-transparent glass surfaces with neon colors – like a modern app. |
| 6 | Lab instrument | `labor` | Classic | Light-gray instrument housing with blue accents and LCD like a spectrum analyzer. |
| 7 | Amber display | `amber` | Classic | Black with an amber monochrome display like an old computer monitor. |
| 8 | Light / daylight | `hell` | Classic | Bright, friendly interface, good in daylight and bright rooms. |
| 9 | High contrast / accessible | `kontrast` | Classic | Black and yellow, large font, thick frames – especially easy to read. |
| 10 | Minimalist | `minimal` | Classic | Calm and flat, little decoration, only the essentials. |
| 11 | HUD cockpit | `hud` | Futuristic | Waterfall as the large main image in the center, bands in a bar on the left, display and knob on the right, controls as a bar at the bottom. Turquoise lines with corner marks like a head-up display. |
| 12 | Orbit | `orbit` | Futuristic | Wide frequency capsule at the top, below it a large round tuning knob between a round signal meter and the keypad, round mode buttons. Everything in circular shapes, waterfall below. |
| 13 | Starship bridge | `bruecke` | Futuristic | Wide frequency strip across the full width at the top, control desk on the left, main screen in the center. Beveled corners, orange and violet. |
| 14 | Neon cyberpunk | `cyber` | Futuristic | Slanted neon panels in magenta and yellow, large waterfall on the left, all controls stacked on the right. |
| 15 | Touch console | `touch` | Futuristic | Large, finger-friendly tiles like on a control tablet, waterfall at the top, bands as a bar at the bottom. |
| 16 | White lab of the future | `quanten` | Futuristic | Brilliant white with a soft glow, waterfall across the full width at the top, a flat console below. |
| 17 | Mars station | `mars` | Futuristic | Rust red and sand, hexagon pattern, split in two: the unit in a 2×2 grid on the left, the waterfall on the right. |
| 18 | Hologram | `holo` | Futuristic | Translucent blue with light lines, control panels tilted slightly backwards and floating freely around the waterfall. |
| 19 | Control rail | `schiene` | Futuristic | All controls in a narrow vertical rail on the left, next to it on the right a very tall waterfall. |
| 20 | 1920s crystal/valve radio | `detektor` | Eras | Black hard-rubber front panel on a wooden board, brass knobs, large dial wheel on the left, display in a small window. |
| 21 | 1950s radiogram | `truhe` | Eras | Walnut, wide glass dial with gold lettering at the top, large green-glowing magic eye with a dark-backed, easily readable pointer scale, modes as piano keys. |
| 22 | 1970s shortwave world receiver | `welt70` | Eras | Black and silver, long row of band switches at the top, analog meter and large dial. |
| 23 | 1980s scanner with LCD | `scanner` | Eras | Gray plastic housing, greenish-gray liquid crystal display, large rubber keypad on the right. |
| 24 | 1990s PC software | `pc90` | Eras | Gray windows with beveled edges and blue title bars, everything in separate program windows. |
| 25 | 2000s skeuomorphic | `skeuo` | Eras | Brushed metal, shiny glass buttons and leather – software that imitates real objects. |
| 26 | 19-inch rack equipment | `rack` | Eras | Individual modules stacked like in an equipment rack, with handles and screws. |
| 27 | Smartphone app | `handy` | Eras | Narrow portrait view like on a mobile phone, large display at the top, controls below. Is the last design at the very end of the list. |

**How to change the design, step by step:**

1. Click the **Design** selection box at the top right. A list opens in the style of the current design.
2. Choose an entry with the mouse or the arrow keys ↑ ↓, confirm with a click or Enter.
3. The interface changes immediately, including the waterfall colors. Connection, frequency and audio continue undisturbed.
4. To try a design without saving: open the address with `?design=` and the short name in the browser, e.g. http://localhost:8080/?design=hud. This only applies as long as this address is open.

**Removed designs:** anyone who previously had “Window tiles”, “1960s portable radio” or “Flat/Material” saved automatically gets a similar one: Amber display (7), 1950s radiogram (21) or Light / daylight (8) respectively.

**Mobile design (27):** it shows everything in a narrow column, one below the other, like on a smartphone.

**Themed drop-down lists:** all drop-down lists in the program (Design, Step size, Waterfall speed, Decoding, Choose station … and the options of the signal types) are drawn in the style of the current design, see the section “Drop-down lists”.

| Group | Numbers | Special feature |
|---|---|---|
| Classic | 1–10 | Same layout (front panel, control row, band buttons, waterfall, stations and memory at the bottom, Morse on the right); only colors, fonts and materials change. |
| Futuristic | 11–19 | Own layout, e.g. waterfall in the center with the band bar on the left (11), a huge round knob in the center (12), everything in a narrow rail on the left (19). |
| Through the eras | 20–27 | Own layout based on models from 1920 to today, e.g. large dial wheel on the left (20), piano keys for the mode (21), row of band switches at the very top (22), program windows like in the 1990s (24), rack modules (26), mobile portrait format (27, at the very end of the list). |

In all 27 designs **all controls and functions are the same**, including the hover help. Only the appearance and position change. If you can't find a control: move the mouse over the areas; the hover help names every area. Images of all designs are in the chapter “Design Selection for the Control Panel”. In narrow windows (less than approx. 1,250 pixels wide) all designs arrange the controls one below the other.

## Choosing a receiver

Button **📡 Receivers** or click on the receiver name in the header bar.

![Receiver selection with world map and list, sorted by distance](bilder/en/anl_empfaenger.jpg)

**World map (left):** each dot is a receiver. **Green** = at least two slots free, **orange** = only one slot left, **red** = full. The **blue dot** is your location. The mouse wheel zooms, dragging pans. Clicking a dot shows the name, location, distance, occupancy, antenna and the **Connect** button.

**List (right):** all receivers with name, location, frequency range, antenna, time limit (⏳), distance in km, slots (used/available) and SNR (reception quality: the higher, the less noise). Clicking a heading sorts; clicking again reverses the order. Clicking a row shows the receiver on the map. **Connect** connects immediately.

**Filters (top):**

| Filter | Effect |
|---|---|
| Search | by name, location, country, callsign or antenna, e.g. “Switzerland”, “DK0TE”, “Japan”, “Loop” |
| up to … km | only receivers up to this distance (far right = all) |
| only with free slots | hides full receivers (default) |
| no time limit | only receivers without an announced time limit |
| ★ favorites only | only your favorite receivers |

**Favorites:** clicking the star ★ in the first column marks a receiver as a favorite (yellow star). DK0TE is preset.

**“WebSDR / OpenWebRX” tab:** a list of further receivers that cannot be controlled by the program, e.g. the WebSDR of the University of Twente (0–29 MHz) or the map of all OpenWebRX receivers (which also includes FM broadcast and airband). A click opens them in a new browser window, where their own controls apply.

![Tab with WebSDR and OpenWebRX receivers](bilder/en/anl_links.jpg)

**“My location” tab:** name and coordinates of your location (latitude and longitude in decimal degrees, e.g. 51.16 and 10.45). The distances are calculated from these. The location is only stored on your computer. You can find the coordinates of your home town e.g. on openstreetmap.org: right-click on the location, then “Show address”.

**Which receiver should I use?** For stations from Europe, a receiver in Central Europe is ideal (e.g. DK0TE). For distant stations, a receiver close to the station is worthwhile: to hear Asia, e.g. a receiver in Japan or Australia. Medium wave stations from the Americas are best heard at night via receivers on the coast of North America. A receiver with high SNR and a good antenna (e.g. “Loop”, “Wellbrook”, “Dipole”) has less noise.

## Staying connected: time limits and automatic reconnection

![Warning bar shortly before the inactivity disconnect, with the “I'm still listening” button](bilder/en/anl_warnung.jpg)

The internet receivers belong to private individuals, clubs or universities. So that a forgotten browser window does not occupy a slot for hours, many receivers disconnect after an **inactivity limit**: if nothing is operated for a certain time, they disconnect. **For DK0TE (Friedrichshafen) this is 30 minutes.** That was the cause of the disconnections “after a while”. Each receiver's value is shown in the header bar next to its name (⏳ 30 min).

This is how the program deals with it (since version 1.5):

| Situation | What happens | What you can do |
|---|---|---|
| You operate the program (click, key, mouse wheel) | This counts as activity. The receiver itself only counts a change of frequency, mode or zoom as activity. After your input the program therefore shifts the frequency by 10 Hz for a few milliseconds and immediately back (inaudible, at most once per minute), and the 30 minutes start over. | nothing |
| 2 minutes before the limit | A notice bar appears at the top: “⚠ The receiver will disconnect in 119 s because nothing has been operated for 28 minutes.” | Click **I'm still listening** (or operate anything). The period starts over. |
| The limit has expired | The receiver disconnects. The bar shows “Disconnected: 30 minutes without activity (receiver's rule)”. | Click **▶ Keep listening**: the program reconnects immediately, with the same frequency, mode and bandwidth. |
| Brief internet dropout, receiver restarted, program restarted | **Automatic reconnection.** The bar shows e.g. “Disconnected – Internet connection dropped. Reconnecting in 5 s (attempt 2) …” with the reason and ⓘ Info. Waiting times 2, 5, 10, 20, 30 s, then every minute until it works. Frequency, mode and bandwidth are kept. | Wait, or **Now** (immediately) or **Cancel** |
| Receiver fully occupied, or its quota for third-party programs is exhausted (see below) | The program automatically switches to the **nearest free receiver** that covers the frequency and allows programs like this one. If that one refuses, the next one is tried (up to five). | **Back to DK0TE** tries the old receiver again. |
| Receiver's daily limit reached (some allow e.g. 60 minutes per day and IP address) | no pointless reconnecting, but switching to another receiver; the blocked one is skipped for the rest of the session | again tomorrow, or choose another receiver |
| Receiver under maintenance | new attempt every 2 minutes | wait or choose another receiver |
| Password required / rejected | no automatic attempt | choose another receiver |

**ⓘ Info for every message (since version 1.5.3):** every connection message in the notice bar and in the status bar at the bottom has an **ⓘ Info** button. It expands four items: **Reason:** in plain language, **Receiver message:** in the original (e.g. “MSG too_busy=2”), **The program:** what it is doing now, and **You can:** what you can do. The program reads the reason from the receiver's messages and disconnect codes; it does not guess. If the receiver reports no reason, it honestly says “No reason given”.

![Notice bar with ⓘ Info expanded: DK0TE allows only 2 programs like this one at the same time](bilder/en/anl_meldung_info.jpg)

| Message (header) | Reason | What the program does | What you can do |
|---|---|---|---|
| “DK0TE is full for programs like this one” | The receiver allows only a few third-party programs at the same time (DK0TE on 2026-12-06: 2) and these slots are taken. It checks this 10 s after connecting, which is why the audio plays briefly and then stops. | switches to the nearest free receiver and does not retry the full one by itself for 10 minutes | keep listening, or later “Back to …” |
| “… is fully occupied” | all slots taken | switches | as above |
| “… is reserved for DRM” | DRM reception is running; the receiver accepts hardly any further listeners | switches | try again later |
| “Disconnected: 30 minutes without activity” | operator's inactivity limit | deliberately does not reconnect by itself | “▶ Keep listening”; as a precaution “I'm still listening” |
| “Receiver's daily limit reached” | e.g. 60 minutes per day and IP address | switches and skips the receiver for today | use another receiver |
| “No access to …” | password required, address blocked, receiver being administered or similar (code in the info) | no automatic attempt | “📡 Choose another receiver” |
| “Disconnected – Receiver under maintenance” | operator has switched it off or is updating it | new attempt every 2 minutes | wait or switch |
| “Disconnected – Internet connection dropped” | connection dropped without a proper close (code 1006), usually an internet dropout | reconnects after 2, 5, 10 … s | wait; if frequent, check internet/Wi-Fi |
| “Disconnected – Receiver restarted” | receiver is shutting down or restarting (code 1001) | reconnects | wait 1–2 minutes |
| “Disconnected – … is not responding” | receiver off, overloaded or unreachable | reconnects or switches | wait or switch |
| “Disconnected – closed by the receiver (no reason given)” | The receiver disconnected properly but gave no reason | reconnects | if frequent, choose another receiver |
| “No free fallback receiver found” | all nearby receivers full or blocked | new attempt with the original one in 60 s | wait |
| “Connection to the World Receiver program lost” | The program in the terminal is no longer running | tries every 3 s to reach it again | check the terminal, restart |

**Connection log:** all connections and disconnections are recorded with time, receiver and reason in `programm/daten/verbindung.log`. In the browser they can be viewed at http://localhost:8080/api/verbindungslog. This makes it possible to trace later exactly why a connection dropped.

**Third-party programs: what are they?** A KiwiSDR distinguishes between listeners via its own web page and “third-party programs”, i.e. all other programs that connect, including Weltempfänger. The operator decides how many third-party programs may listen at the same time. For DK0TE it was still 4 on 2026-12-05, but only 2 on 2026-12-06 (the operator can change this at any time), for other receivers often 2 or 3. **161 receivers in the list do not allow any at all.** They are marked in the receiver list with “⛔ does not allow third-party programs”, and their button is labeled “blocked”. The receiver checks this 10 seconds after connecting. If all slots for third-party programs are taken, it disconnects with the message “The receiver only allows 2 third-party programs at a time …” (the number depends on the receiver), and the program switches to another receiver. This limit is respected, not circumvented.

**Why not simply reconnect silently in the background?** The inactivity limit is a rule set by the operator. Secret, endless reconnecting would circumvent it. That's why one click is enough if you really are listening, and the program reminds you in good time.

### The two warning levels before the inactivity limit

The program knows the receiver's limit (it is communicated when connecting and shown in the header bar as “⏳ 30 min”) and counts along itself:

| Time remaining | Display | Where |
|---|---|---|
| less than 5 minutes | “⚠ Inactivity disconnect in approx. 4 min – just tune briefly” | on the right of the status bar at the very bottom |
| less than 2 minutes | “⚠ The receiver will disconnect in 119 s because nothing has been operated for 28 minutes.” with the **I'm still listening** button, the seconds count down | notice bar at the top center |

**What counts as activity:** every click, every key press and every mouse wheel movement in the program window. The program reports this to the receiver at most once per minute by inaudibly shifting the frequency by 10 Hz for a moment and back. So a click anywhere in the window, e.g. on an empty area, is enough. Mouse movements without a click do not count.

**Step by step: listening to a long broadcast without interruption**

1. Connect and tune to the station.
2. While listening, click into the window about every 25 minutes. Or wait until the warning appears at the bottom right, and then click.
3. If the notice bar appears at the top, click **I'm still listening**. The bar disappears, the period starts over.
4. If you missed it: the bar shows “Disconnected: 30 minutes without activity (receiver's rule)”. Click **▶ Keep listening**. After a few seconds the audio plays again, with the same frequency, mode and bandwidth.

**A receiver without a time limit** (no ⏳ is shown in the header bar) shows no warnings. Some receivers also only allow a certain listening time per day. In that case, when connecting, the status bar shows e.g. “Note: this receiver allows 60 minutes of listening per day.”

### Blocked receivers (⛔) and switching receivers step by step

In the receiver list, receivers that do not allow third-party programs are marked like this: the name column shows “⛔ does not allow third-party programs (usable only via its own web page)”, the button on the right is labeled **blocked** and cannot be clicked. For all others, it shows how many slots are free for programs like this one, e.g. “for programs like this one: 4 slots”. Blocked receivers are hidden by the “only with free slots” filter and are never chosen when switching automatically. If you still want to use a blocked receiver, open its web page directly in the browser (where its own controls apply).

This is how switching works:

1. The receiver reports “full” (all slots or all third-party program slots taken, or currently reserved for DRM), or its daily limit has been reached.
2. The program loads the receiver list and looks for the five nearest receivers that are free, cover the tuned frequency and allow third-party programs.
3. The status bar reports “DK0TE … is not accepting more programs like this one – switching to … (… km).”. The notice bar shows the fallback receiver and the **Back to DK0TE** button.
4. If that one refuses too, the next of the five is tried. If all are exhausted, the program retries the original receiver at intervals.
5. A receiver whose daily limit has been reached is not tried again until the page is reloaded.

**Two browser windows:** only one window may be connected at a time. If you open the program a second time, the new window takes over the connection. The old one shows “This window is disconnected because World Receiver was opened in another browser window. To keep listening here, reload the page (F5).” It deliberately does not reconnect by itself, so that the two windows don't keep kicking each other out.

## Keyboard shortcuts

| Key | Effect |
|---|---|
| 0–9, comma/period, Enter | type in a frequency, Enter = kHz |
| Backspace | delete the last digit of the input |
| ← → or ↓ ↑ | one step down/up |
| + / − | zoom the waterfall in/out |
| A, S, L, U, C, F | mode AM, SAM, LSB, USB, CW, FM |
| M | mute / unmute |
| R | start/stop recording |
| H | hover help on/off |
| F1 | user manual |
| Esc | close dialog, close large image/map view, leave text field |

**When the keys work:** the shortcuts work as long as no text field (e.g. the search in the receiver selection), no drop-down list and no dialog has keyboard focus. In a text field you type normally; **Esc** leaves the field, after which the shortcuts work again. The shortcuts apply to both upper and lower case letters (A and a). The digits 0–9 on both the main keyboard and the numeric keypad work.

## Step-by-step examples

### Example 1: German-language broadcasts on shortwave

Even in 2026, some stations broadcast in German to Europe, e.g. according to EiBi (season B26): **Radio Romania International** at 19:00–20:00 UTC on 6,180 kHz, **Radio Taiwan International** at 19:00–19:30 UTC on 5,900 kHz, **Europa24** during the day on 6,150 kHz, **Radio Gloria** (Switzerland) on 6,140 kHz.

1. Connect to DK0TE (⏻ Connect).
2. Press the **49 m** button.
3. Enter `6` `1` `5` `0` **kHz** on the keypad.
4. Under “What's on now?” you can see whether Europa24 is broadcasting right now. If the audio is distorted, try **SAM**.
5. Use the **In band** tab to see what else is currently on in the 49 m band, and click a row.

### Example 2: Listening to the DCF77 time signal

1. Press the **DCF77** button. This sets 77.5 kHz, CW, 10 Hz steps.
2. You hear a continuous tone that briefly drops out every second (0.1 s = bit 0, 0.2 s = bit 1). In the 59th second the dropout is missing: after that, the new minute begins.
3. In the waterfall the station is a bright vertical line at 77.5 kHz.

### Example 3: Listening in on radio amateurs in the 40 m band

1. Press the **40 m** button (7,000–7,200 kHz, LSB, 100 Hz).
2. Look in the waterfall for patches that come and go: these are voice contacts.
3. Click with the mouse just to the **right** of the patch (in LSB the speech lies below the tuned frequency) and fine-tune until the voice sounds natural: over the waterfall with **Shift + mouse wheel** in the step size (e.g. 100 Hz) or with **Ctrl + mouse wheel** in 10 Hz steps. The mouse wheel alone zooms in the waterfall.
4. If the voice sounds too high or too low (“Mickey Mouse” or “grumbling bear”), tune more finely in 10 Hz steps.
5. For Morse code in the lower part of the band (7,000–7,040 kHz), choose **CW** and set the bandwidth to approx. 500 Hz.

### Example 4: Listening to the DWD marine weather report

1. Press the **Marine WX** button (6,180 kHz, AM).
2. In winter the report comes at 06:00, 12:00, 16:00 and 20:00 UTC (07:00, 13:00, 17:00 and 21:00 German time) for approx. 30 minutes each.
3. Outside these times, e.g. Radio Romania International broadcasts here. “What's on now?” shows it.

### Example 5: Medium wave from all over Europe at night (DX)

1. After nightfall, press the **MW** button (AM, 9 kHz steps).
2. Turn the knob through the band. At night medium waves travel up to 2,000 km via the ionosphere.
3. For stations from the Americas, choose a receiver on the east coast of the USA or in Canada (📡 Receivers, search “Canada” or “Maine”). There the American stations can be heard on the 10 kHz raster. Set the step size to 10 kHz.

### Example 6: Listening via a receiver on the other side of the world

1. Open **📡 Receivers**, leave the “only with free slots” checkbox ticked.
2. Type “Japan” or “Australia” in the search, or zoom to East Asia on the map.
3. Choose a receiver with free slots and good SNR, **Connect**.
4. Button **31 m** or **25 m**. Now the Asian stations that are barely audible in Europe come in strongly.
5. Mind the time: it is daytime there when it is night here.

### Example 7: Recording a broadcast

1. Tune to the station (only permitted content, see the section “Recording”).
2. Press **● REC**. The button flashes red, and the elapsed time runs next to it.
3. Press **■ STOP**. The WAV file is in the Downloads folder and can be played with any audio program.

### Example 8: Automatically reading Morse code in the 40 m band

This example comes from the live test on 2026-12-04 at 23:37 UTC (00:37 German time). The project owner confirmed it in person shortly afterwards: on 7,025.12 kHz in LSB with a 2.7 kHz filter, the Morse decoder showed, among other things, “DE OH3YR” and “CQ RW7K”; the plain-text panel turns these into “this is / from · radio amateur from Finland” and “general call to all stations · radio amateur from Russia” (in English mode; in German mode the column explains in German). The program also detected an amateur radio contact at 13 WpM on 7,025.85 kHz and transcribed “…GN 73 GD DX ES GL…”. That is operator shorthand for “Good night, best regards, good DX and good luck”.

![Morse reception in design no. 1: a real recording from DK0TE (40 m, 7,015 kHz, CW) in the Morse decoder, plain-text column on the right. The image is a recording from 2026-12-05 on 7,015 kHz; the table describes the live test of 2026-12-04/05.](bilder/en/anl_morse_live.jpg)

| Setting | Value in the test |
|---|---|
| Receiver | DK0TE, DHBW Friedrichshafen (KiwiSDR, 0–30 MHz) |
| Band button | **40 m** (amateur radio) |
| Frequency range to search | 7,000–7,040 kHz (the Morse part of the 40 m band) |
| Mode | **CW** (key C) |
| Bandwidth | **500 Hz** (default for CW, passband 250–750 Hz) |
| Step size | 10 Hz |
| AGC | **AGC on** |
| Morse decoder | **Auto on** |
| Tuned frequency | 7,025.35 kHz, i.e. 0.5 kHz below the station on 7,025.85 kHz. This makes the Morse tone sound at about 500 Hz. |
| Result | “Morse detected”, 13 WpM, tone 517 Hz, signal-to-noise ratio 30 dB |
| Project owner's variant (confirmed) | 7,025.12 kHz, mode **LSB**, filter **2.7 kHz**. In the wider filter several Morse stations are audible at the same time. The decoder picks the strongest tone by itself. |

Here's how to proceed:

1. Connect (⏻ Connect, e.g. DK0TE or another receiver).
2. Press the **40 m** button, then choose the **CW** mode.
3. Zoom the waterfall to the Morse part: press **＋** several times until approx. 7,000–7,040 kHz is visible (width around 40 kHz).
4. **Recognizing CW signals:** Morse stations are **thin vertical lines that are repeatedly briefly interrupted** (dashed). Continuous lines are carriers or beacons without keying. Wide bands or several parallel lines are data signals (e.g. FT8, RTTY). These cannot be read as Morse.
5. **Click just to the left of a dashed line**, about 0.5 kHz below it. In CW the audible tone lies above the tuned frequency. Bring the tone to a pleasant pitch of 500–700 Hz with **Ctrl + mouse wheel** over the waterfall in 10 Hz steps. Easier: zoom in with the mouse wheel and **double-click on the line**; the program then tunes precisely by itself. The bright box in the waterfall must lie over the line.
6. After a few seconds the light in the Morse decoder turns green and the text appears. WpM and Hz show speed and pitch. Next to it, the plain-text panel explains the abbreviations and, for callsigns, names the country of origin. Typical sequence of a contact: “CQ CQ DE OH3YR K” (call) – “OH3YR DE DL1ABC K” (answer) – report, name, location (5NN, NAME, QTH) – “TU 73 <SK>” (thanks, regards, end).
7. If no text appears: perhaps the station is not sending right now, or the signal is too weak (dB below 10). Then try the next dashed line. Morse contacts consist of pauses and overs. Often it continues after a few seconds.

**Best times:** the 40 m band is busiest in the evening and at night (from about sunset until morning); during the day it tends to have stations from Germany and neighboring countries. On weekends there are often radio contests, and then the Morse part is full of fast stations (often 25–35 WpM). Other Morse ranges: 3,500–3,570 kHz (80 m, at night), 10,100–10,130 kHz (30 m, almost only Morse and data), 14,000–14,070 kHz (20 m, during the day).

**If there are reading errors:**

- Set the bandwidth **narrower** (200–300 Hz) if a neighboring station interferes.
- **Tune more precisely** so that only one Morse tone can be heard.
- Many dot-dash patterns like [·−−·−] or meaningless letters mean: signal too weak, strongly fluctuating (fading) or keyed irregularly by hand. Then choose a receiver closer to the station or with less noise.
- At very high speeds (over 40 WpM) detection may fail.
- With LSB or USB and a 2.7 kHz filter (as in the project owner's variant) you hear several stations. If the text gets jumbled, switch to CW with 500 Hz and tune precisely to one station.

## Rules and fair use

- **Ban on eavesdropping (§ 5 TDDDG):** listening is permitted for broadcasting, amateur radio, time signals and weather services intended for the general public. Messages that are not intended for the general public (e.g. radio traffic of public authorities, aviation or maritime radio between specific parties) must not be listened to, recorded or passed on. This also applies to reception via internet receivers. Violations are a criminal offense (§ 27 TDDDG).
- **The receivers belong to fellow radio enthusiasts** who provide them free of charge. Therefore:
  - The program always uses **only one connection** at a time. If it is opened in a second browser window, it disconnects the first.
  - It identifies itself to the receiver with the name **“Weltempfaenger”**.
  - When the browser window is closed, the slot is released after 10 seconds.
  - Operators' **time limits** are respected: many receivers disconnect after a certain time without activity (usually 30 minutes) or limit the listening time per day. The program shows the limit in the header bar, warns 5 minutes beforehand in the status bar and 2 minutes beforehand with the notice bar (“I'm still listening”). Every click in the program window resets the timer.
  - Please press **⏻ Disconnect** after listening so that the slot becomes free.
- The receiver directory is reloaded at most every 6 hours, the broadcast schedule at most once a week.

## Troubleshooting

| Problem | Cause and solution |
|---|---|
| **No audio** | 1. Light green? Otherwise connect first. 2. Click once into the page (browsers only enable audio after a user action). 3. Check the volume control and 🔈 (muted?). 4. Squelch all the way to the left (“off”). 5. Check the computer's volume. 6. Is there a station on the frequency at all? Click on a bright stripe in the waterfall. |
| **Audio distorted or squeaky** | Wrong mode: broadcasting = AM, amateur radio below 10 MHz = LSB, above = USB. In SSB, fine-tune with small steps (100 Hz, 10 Hz). |
| **Audio stutters or drops out** | Internet connection to the receiver overloaded. Set the waterfall speed to 1 or choose another receiver, preferably nearby. |
| **“The receiver is fully occupied (all slots taken).”** | All slots are taken. Choose another receiver or try again later. |
| **“The receiver ended the connection (e.g. time limit, inactivity or restart).” / bar “Disconnected: 30 minutes without activity”** | The receiver's inactivity limit (DK0TE: 30 min). Click **▶ Keep listening**. To prevent it from getting that far: click “I'm still listening” on the warning bar. In the case of internet dropouts the program reconnects by itself, see “Staying connected: time limits and automatic reconnection”. With daily limits, only again the next day. |
| **“No connection to …” / “is not responding”** | The receiver is offline or overloaded. Choose another receiver. |
| **“requires a password”** | This receiver is not publicly usable. Choose another. |
| **“Connection to the World Receiver program lost”** | The program in the terminal is no longer running. Restart it: `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh` |
| **Browser shows “Site can't be reached”** | Program not started, or a different port. Start it (see above) and open http://localhost:8080. |
| **At start: “Weltempfänger (World Receiver) is already running on port 8080”** | An older version is still running, often in a forgotten terminal window. Answer the question “Stop the running instance and restart? (y/n)” with **y** (yes). Without a prompt: `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --neu-starten` |
| **At start: “Port 8080 is used by another program”** | Another program is using the port. Start on a different port: `cd ~/Weltempfaenger && ./weltempfaenger_starten.sh --port 8081`, then open http://localhost:8081. |
| **“The program was opened in another browser window. This window is now disconnected.”** | The program was opened a second time. Only one window may be active. Use the newest window. |
| **Map stays gray** | No connection to the OpenStreetMap map service. The list on the right still works. |
| **“What's on now?” stays empty** | Either nobody is broadcasting according to the schedule right now (look at the waterfall anyway), or the broadcast schedule could not be loaded (check the internet). |
| **Waterfall only black or only bright** | Adjust the contrast: if the picture is only black, move “Floor” and “Ceiling” to the left; if it is too bright, move both to the right, until stations appear as bright stripes. |
| **Dragging a control selects text** | Fixed since version 1.5.7: selecting is now only possible in the text columns (Morse, plain text, signal types), in input fields and dialogs. If something is selected anyway: click anywhere in the interface. |
| **Hover help gets in the way** | Turn off the “Help” switch at the top right, or press H. |
| **After an update something still looks “old”** (colors, bars) | The browser has cached old program files. Press **Ctrl + F5** once. Since version 1.4 this no longer happens: every program version has its own file name identifiers, and the server forbids caching. |
| **“blocked” button in the receiver list** | The operator does not allow third-party programs (⛔). Choose another receiver, see “Blocked receivers (⛔) and switching receivers step by step”. |
| **“… is currently full for programs like this one. Fallback receiver: …”** | All slots for third-party programs are taken. The program has switched by itself. Try again later with “Back to …”. |
| **“Disconnected – … Reconnecting in … s”** | Internet dropout or receiver restart. Wait, “Now” for immediately, “Cancel” to stop. |
| **“The receiver is currently out of service (maintenance or update).”** | The program retries every 2 minutes. Or choose another receiver. |
| **“Copy”, “Clear” or “Auto” cannot be clicked, the Morse output field is hardly visible** | This display bug (up to version 1.5.8 in design 27 “Smartphone app” in windows up to about 1,600 pixels wide, and for “Auto” in designs 9 and 15 at 1366 × 768) has been fixed since version 1.6.0; at phone width (below 560 pixels) “Clear” also lay over “Hide noise” in design 27, fixed in 1.6.1. This is checked by `tools/tests/test_klickbar.py` for every control in all designs and five window sizes. If it still appears at an unusual window size: enlarge the window or choose another design. |
| **Signal type shows nothing** | see the section “Troubleshooting the signal types” |
| **Morse panel shows lots of garbled characters** | A wide filter (LSB/USB) lets several stations through. Press the **CW** button and tune precisely to one station. |

## Technical notes

| Topic | Details |
|---|---|
| Architecture | Small server in Python (aiohttp) on your computer. The interface runs in the browser and only talks to this server. The server connects to the internet receiver. |
| Address | http://localhost:8080, only reachable from your own computer (bound to 127.0.0.1) |
| Program files (server) | `programm/server.py` (server, settings, interfaces), `programm/kiwi.py` (KiwiSDR connection, reasons for disconnections), `programm/verzeichnis.py` (receiver list, broadcast schedule, identifiers), `programm/digimodi.py` (FT8, FT4, WSPR via ft8_lib and wsprd), `programm/drm.py` (controlling the DRM decoder in the KiwiSDR) |
| Program files (interface) | `programm/web/index.html`, `app.js` (main program), `wasserfall.js`, `empfaenger.js` (receiver selection), `morse.js`, `klartext.js` and `woerterbuch.js` (Morse and plain text), `funkarten.js` and `dek_*.js` (one file per signal type: rtty, navtex, fax, sstv, psk31, ft8, dcf77, ncdxf, drm), `designs.js`, `auswahl.js` (drop-down lists in design style), `sprache.js`, `klartext_en.js` and `lang/` (English interface), `style.css`, `designs_zukunft.css`, `designs_epochen.css`, `kontrast.css`, `anleitung.html` and `anleitung_en.html` (this manual in German/English, generated by `doku/build.sh`) |
| Server interfaces | `/api/empfaenger`, `/api/eibi`, `/api/einstellungen`, `/api/websdr`, `/api/praefixe`, `/api/spots`, `/api/kennungen`, `/api/verbindungslog` (connection log), `/api/info` (program name, version, process ID; used by the start script) and `/ws` (audio, waterfall, commands) |
| Settings | `programm/daten/einstellungen.json`: location, hover help, Morse “Auto”, plain text on/off, “Hide noise”, selected signal type (“Decoding”), options of each signal type, design, volume, favorites, last receiver, last frequency and mode, memory slots |
| External decoders | `tools/ft8/decode_ft8` (ft8_lib, MIT license) and `tools/wspr/wsprd` (WSJT-X, GPL 3). Rebuild: `cd ~/Weltempfaenger && tools/digimodi_bauen.sh` |
| Cache | `programm/daten/cache/`: receiver directory, EiBi broadcast schedule and cty.dat (callsign prefixes) |
| Python environment | `tools/venv/` with aiohttp and numpy. Set up by the start script when needed. |
| Data sources | Receiver directory: rx.linkfanel.net (from kiwisdr.com). Broadcast schedule: eibispace.de. Map: OpenStreetMap. |
| Audio format | 16-bit, mono, approx. 12,000 samples per second, uncompressed from the receiver |
| Reset all settings | Quit the program, then `cd ~/Weltempfaenger && rm programm/daten/einstellungen.json` and restart |
