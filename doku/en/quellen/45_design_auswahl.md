# Design Selection for the Control Panel

As of: 2026-12-06. **Status: 27 designs built in.** Removed at the project owner's request: “Flat/Material” (formerly no. 28), “Window tiles” (formerly no. 15) and “1960s portable radio” (formerly no. 23); the smartphone app is now in last place (no. 27). Anyone who had saved one of the removed designs automatically gets a similar one (Flat/Material → Light/daylight, tiles → Amber display, portable radio → 1950s radiogram). **The project owner's choice (2026-12-06): the favorite design is no. 1 “Professional communications receiver”.** It is the main design of the Weltempfänger (World Receiver): default at startup, basis of all images in the user manual and tested especially thoroughly (all signal types, three window sizes, contrast of every line, hover help, alignment). All other 26 designs remain selectable.

The project owner wanted design variants of the interface to choose from: first ten (nos. 1–10), then on 2026-12-05 an additional ten futuristic ones (today nos. 11–19) and ten as a cross-section through the device designs of all eras (today nos. 20–27 after three designs were removed on 2026-12-05). For 11–27, not only the look changes but also the **arrangement of the controls**. Technically, the interface is split into individual fields for this (frequency display, S-meter, tuning knob, keypad, mode, bandwidth, volume, squelch, AGC, recording, broadcast bands, amateur radio bands, services, waterfall, “What's on now?”, memories, Morse decoder), which each design places freely in its own grid (CSS Grid). The functions exist only once. All 27 designs are fully usable, with hover help, glowing frames and the Morse panel at the edge.

**How to try out the designs yourself:** start the program (see user manual) and choose a variant in the “Design” drop-down field at the top right. The switch is immediate, and the choice is saved.

```
cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
```

**Decision:** the project owner chose no. 1 on 2026-12-06. I am happy to incorporate change requests for it (e.g. colors, font size).

All images were captured with the program on 2026-12-06, connected to the DK0TE receiver in Friedrichshafen, tuned to the 49 m broadcast band. The Morse panel contains a sample text for illustration.

![All ten designs at a glance (top 1–5, bottom 6–10)](bilder/en/designs_uebersicht.jpg)

## Designs 1–10: Classic (Same Layout)

### 1 · Professional communications receiver
Black-and-gray device with a green-turquoise, slightly glowing display, like a modern shortwave communications receiver. Waterfall in the classic SDR colors (blue, turquoise, yellow, red). **★ The project owner's favorite design and the default.**

![Design 1 · Professional communications receiver](bilder/en/design_01_profi.jpg)

### 2 · Classic valve world receiver {.neue-seite}
Wood-look cabinet, cream-colored dial with dark serif lettering, warmly glowing display and round beige buttons like a 1950s valve (tube) radio. Waterfall in amber and orange tones.

![Design 2 · Classic valve world receiver](bilder/en/design_02_roehre.jpg)

### 3 · Military / naval {.neue-seite}
Olive-gray housing, stencil lettering, angular black buttons and an orange glowing display, rugged like a device in a radio room. Waterfall in olive and orange.

![Design 3 · Military / naval](bilder/en/design_03_marine.jpg)

### 4 · Retro 70s hi-fi {.neue-seite}
Brushed aluminum, blue backlit display, black buttons and a silver tuning knob like a 1970s tuner. Waterfall in shades of blue.

![Design 4 · Retro 70s hi-fi](bilder/en/design_04_hifi70.jpg)

### 5 · Glass / dark modern {.neue-seite}
Semi-transparent, blurred glass panels on a dark gradient, neon colors turquoise and violet, a round ring of light as the tuning knob. Looks like a modern app.

![Design 5 · Glass / dark modern](bilder/en/design_05_glas.jpg)

### 6 · Lab instrument {.neue-seite}
Light gray instrument housing, greenish LCD with dark lettering, blue accents, sober lettering like a spectrum analyzer.

![Design 6 · Lab instrument](bilder/en/design_06_labor.jpg)

### 7 · Amber display {.neue-seite}
All black with an amber monochrome display and large screen font like an old computer monitor. Very atmospheric in a darkened room.

![Design 7 · Amber display](bilder/en/design_07_amber.jpg)

### 8 · Light / daylight {.neue-seite}
White surfaces, blue accents, soft shadows. Easy to read in daylight and in bright rooms. The waterfall is light with blue and red signals.

![Design 8 · Light / daylight](bilder/en/design_08_hell.jpg)

### 9 · High contrast / accessible {.neue-seite}
Black and yellow with white lettering, a particularly legible font (Atkinson Hyperlegible), larger letters, thick frames and clear highlighting of the element currently in use. For poor eyesight or a long distance from the screen.

![Design 9 · High contrast / accessible](bilder/en/design_09_kontrast.jpg)

### 10 · Minimalist {.neue-seite}
Calm and flat, without frames or decoration, thin lettering, only the essentials. Waterfall in shades of gray.

![Design 10 · Minimalist](bilder/en/design_10_minimal.jpg)

## Designs 11–19: Futuristic (Own Layout)

![Overview of designs 11–19](bilder/en/designs_uebersicht_zukunft.jpg)

### 11 · HUD cockpit {.neue-seite}
Waterfall as the large main image in the middle, bands in a bar on the left, display and knob on the right, controls as a bar at the bottom. Turquoise lines with corner marks like a head-up display.

![Design 11 · HUD cockpit](bilder/en/design_11_hud.jpg)

### 12 · Orbit {.neue-seite}
Wide frequency capsule at the top, below it a large round tuning knob between a round signal display and the keypad, round mode buttons. Everything in circular shapes, waterfall below.

![Design 12 · Orbit](bilder/en/design_12_orbit.jpg)

### 13 · Starship bridge {.neue-seite}
Wide frequency band at the top across the full width, control desk on the left, main screen in the middle. Beveled corners, orange and violet.

![Design 13 · Starship bridge](bilder/en/design_13_bruecke.jpg)

### 14 · Neon cyberpunk {.neue-seite}
Slanted neon panels in magenta and yellow, large waterfall on the left, all controls stacked on the right.

![Design 14 · Neon cyberpunk](bilder/en/design_14_cyber.jpg)

### 15 · Touch console {.neue-seite}
Large, finger-friendly tiles as on a control tablet, waterfall at the top, bands as a bar at the bottom.

![Design 15 · Touch console](bilder/en/design_15_touch.jpg)

### 16 · White lab of the future {.neue-seite}
Brilliant white with a soft glow, waterfall at the top across the full width, a flat console below.

![Design 16 · White lab of the future](bilder/en/design_16_quanten.jpg)

### 17 · Mars station {.neue-seite}
Rust red and sand, hexagon pattern, split in two: on the left the device in a 2×2 grid, on the right the waterfall.

![Design 17 · Mars station](bilder/en/design_17_mars.jpg)

### 18 · Hologram {.neue-seite}
Translucent blue with light lines, control panels tilted slightly backwards and floating freely around the waterfall.

![Design 18 · Hologram](bilder/en/design_18_holo.jpg)

### 19 · Control rail {.neue-seite}
All controls in a narrow vertical rail on the left, with a very tall waterfall to its right.

![Design 19 · Control rail](bilder/en/design_19_schiene.jpg)

## Designs 20–27: Through the Eras (Own Layout)

![Overview of designs 20–27](bilder/en/designs_uebersicht_epochen.jpg)

### 20 · 1920s crystal/valve radio {.neue-seite}
Black hard-rubber front panel on a wooden board, brass knobs, large dial wheel on the left, display in a small window.

![Design 20 · 1920s crystal/valve radio](bilder/en/design_20_detektor.jpg)

### 21 · 1950s radiogram {.neue-seite}
Walnut, wide glass dial with gold lettering at the top, large green glowing magic eye as the signal display with a dark-backed, easily readable pointer scale, modes as piano keys.

![Design 21 · 1950s radiogram](bilder/en/design_21_truhe.jpg)

### 22 · 1970s shortwave world receiver {.neue-seite}
Black and silver, a long row of band switches at the top, analog meter and large dial.

![Design 22 · 1970s shortwave world receiver](bilder/en/design_22_welt70.jpg)

### 23 · 1980s scanner with LCD {.neue-seite}
Gray plastic housing, greenish-gray liquid crystal display, large rubber keypad on the right.

![Design 23 · 1980s scanner with LCD](bilder/en/design_23_scanner.jpg)

### 24 · 1990s PC software {.neue-seite}
Gray windows with raised 3D borders and blue title bars, everything in separate program windows.

![Design 24 · 1990s PC software](bilder/en/design_24_pc90.jpg)

### 25 · 2000s skeuomorphic {.neue-seite}
Brushed metal, shiny glass buttons and leather – software that imitates real objects.

![Design 25 · 2000s skeuomorphic](bilder/en/design_25_skeuo.jpg)

### 26 · 19-inch rack equipment {.neue-seite}
Individual modules stacked on top of each other as in an equipment rack, with handles and screws.

![Design 26 · 19-inch rack equipment](bilder/en/design_26_rack.jpg)

### 27 · Smartphone app {.neue-seite}
Narrow portrait view as on a mobile phone: frequency at the top, below it S-meter and knob, controls, waterfall, then the Morse and plain-text panels with a fixed height (scrolling within the panels), bands and lists.

![Design 27 · Smartphone app](bilder/en/design_27_handy.jpg){width=50%}
