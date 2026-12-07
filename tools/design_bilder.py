#!/usr/bin/env python3
"""Nimmt von jedem Design ein Bildschirmfoto auf (verbunden mit DK0TE, 49-m-Band, Beispieltext in der Morse-Leiste)
und baut daraus die drei Übersichtstafeln für das Kapitel „Design-Auswahl“.
Braucht den Testserver auf Port 8099. Es wird genau eine Empfängerverbindung aufgebaut und am Ende getrennt.

Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/design_bilder.py; tools/tests/testserver.sh stop
Optional: Design-Kennungen als Argumente, dann nur diese (ohne Übersichtstafeln).
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch

BASIS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BILDER = os.path.join(BASIS, "doku", "bilder", *(["en"] if SPRACHE == "en" else []))   # TEST_SPRACHE=en: englische Oberfläche nach bilder/en
os.makedirs(BILDER, exist_ok=True)
NUR = sys.argv[1:]


async def aufnehmen():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1680, "height": 1050})
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(1500)
        designs = await pg.evaluate("DESIGNS.map(d => [d.id, typeof tr === 'function' ? tr(d.name) : d.name])")
        await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); }")
        await pg.evaluate("app.verbinden({host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8})")
        await pg.wait_for_timeout(9000)
        await pg.evaluate("[...document.querySelectorAll('#baender-rundfunk .taste')].find(b => b.textContent === '49 m').click()")
        await pg.evaluate("""() => { app._morseNeu(); app._morseLetztes = performance.now();
            for (const t of ['CQ CQ DX DE UA4ANV UA4ANV DX K', 'UA4ANV DE OH3YR 5NN TU QRZ? 73', 'GM OM TNX FER CALL UR RST 579 HR QTH BERLIN NAME PETER HW? AR KN']) {
              app._morseLetztes -= 5000; for (const z of t) app._morseText(z, {}); app._morseText(' ', {}); }
            app._morseStatus({erkannt: true, wpm: 18, ton: 600, abstand: 24, quelle: 'Ton'}); }""")
        await pg.mouse.move(2, 1045); await pg.wait_for_timeout(20000)
        dateien = []
        for i, (d, name) in enumerate(designs, 1):
            if NUR and d not in NUR: continue
            await pg.select_option("#design-wahl", d)
            await pg.mouse.move(2, 1045); await pg.wait_for_timeout(1300)
            f = os.path.join(BILDER, f"design_{i:02d}_{d}.jpg")
            await pg.screenshot(path=f, type="jpeg", quality=76, full_page=True)
            dateien.append((i, name, f))
            print("aufgenommen:", os.path.basename(f), flush=True)
        await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1000)
        await b.close()
        return dateien


def tafel(eintraege, ziel, spalten=5):
    breite, hoehe = 400, 250
    zeilen = (len(eintraege) + spalten - 1) // spalten
    t = Image.new("RGB", (spalten * (breite + 10) + 10, zeilen * (hoehe + 34) + 10), (30, 30, 34))
    g = ImageDraw.Draw(t)
    try:
        schrift = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    except OSError:
        schrift = ImageFont.load_default()
    for k, (i, name, f) in enumerate(eintraege):
        im = Image.open(f).convert("RGB")
        im = im.crop((0, 0, im.width, int(im.width * hoehe / breite)))
        im.thumbnail((breite, hoehe))
        x, y = 10 + (k % spalten) * (breite + 10), 10 + (k // spalten) * (hoehe + 34)
        t.paste(im, (x, y))
        g.text((x, y + hoehe + 6), name, fill=(235, 235, 235), font=schrift)
    t.save(ziel, quality=82)
    print("Tafel:", os.path.basename(ziel))


def main():
    dateien = asyncio.run(aufnehmen())
    if NUR:
        return
    tafel([d for d in dateien if d[0] <= 10], os.path.join(BILDER, "designs_uebersicht.jpg"))
    tafel([d for d in dateien if 11 <= d[0] <= 19], os.path.join(BILDER, "designs_uebersicht_zukunft.jpg"))
    tafel([d for d in dateien if d[0] >= 20], os.path.join(BILDER, "designs_uebersicht_epochen.jpg"), spalten=4)


main()
