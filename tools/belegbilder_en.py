#!/usr/bin/env python3
"""Nimmt die Testbelege des Kapitels „Tests“ für die englische Doku mit englischer Oberfläche neu auf (doku/bilder/en/).
Gleiche Situation wie die deutschen Belege; Designs mit heutiger Nummerierung (Mars 17, Holo 18, Detektor 20, Truhe 21,
PC-90er 24, Skeuo 25). Teil 1 ohne Empfänger, Teil 2 mit EINER Verbindung zu DK0TE (ca. 7 min: FT8, RTTY, PSK31, DCF77,
Bereich aufziehen im Wasserfall, „Disconnect“-Taste im Design Mars). Abends auf 40 m (FT8 7074, PSK31 7040), tagsüber auf 20 m.
Mit TEST_SPRACHE=de entstehen dieselben Belege mit deutscher Oberfläche in doku/bilder/. Braucht den Testserver auf Port 8099. Aufruf:
  cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/belegbilder_en.py [--ohne-empfang | --nur-empfang]; tools/tests/testserver.sh stop
"""
import ast, asyncio, datetime, os, re, sys
from playwright.async_api import async_playwright
BASIS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRACHE = os.environ.get("TEST_SPRACHE", "en")   # TEST_SPRACHE=de: dieselben Belege mit deutscher Oberfläche nach doku/bilder/
B = os.path.join(BASIS, "doku", "bilder", *(["en"] if SPRACHE == "en" else [])); os.makedirs(B, exist_ok=True)
URL = f"http://localhost:8099/?lang={SPRACHE}"
DK0TE = "{host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8}"
QSO = """() => { app._morseNeu(); app._morseLetztes = performance.now();
  for (const t of ['CQ CQ DX DE UA4ANV UA4ANV DX K', 'UA4ANV DE OH3YR 5NN TU QRZ? 73GM OM TNX FER CALL UR RST 579 HR QTH BERLIN NAME PETER HW? AR KN']) {   // „73GM“ ohne Wortabstand wie im Original-Beleg
    app._morseLetztes -= 5000; for (const z of t) app._morseText(z, {}); app._morseText(' ', {}); } }"""
NAVTEX = re.search(r'"navtex": "(.*?)",\n', open(os.path.join(BASIS, "tools", "tests", "test_profi.py"), encoding="utf-8").read()).group(1)
NAVTEX = ast.literal_eval('"' + NAVTEX + '"')   # Python-Zeichenkette auswerten (unicode_escape zerlegt Umlaute/„·“ zu Zeichensalat)
if SPRACHE == "en": NAVTEX = NAVTEX.replace("Sender S (Pinneberg) · Navigationswarnung · Nr. 12", "Station S (Pinneberg) · Navigational warning · No. 12")
TAG = 7 <= datetime.datetime.utcnow().hour < 16
FT8_KHZ, PSK_KHZ = (14074, 14070) if TAG else (7074, 7040)


async def seite(b, design, w, h):
    pg = await b.new_page(viewport={"width": w, "height": h})
    await pg.goto(f"{URL}&design={design}"); await pg.wait_for_timeout(1800)
    await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); app.tune(6050, true); }")
    await pg.mouse.move(2, h - 2); await pg.wait_for_timeout(500)
    return pg


async def element(pg, sel, name):
    await pg.locator(sel).first.screenshot(path=os.path.join(B, name), type="jpeg", quality=85)
    print("aufgenommen:", name, flush=True)


async def funkart(pg, fid, khz, sek):
    await pg.evaluate(f"() => {{ const s = document.getElementById('auswertung-wahl'); s.value = '{fid}'; s.dispatchEvent(new Event('change')); }}")
    i = await pg.evaluate(f"() => app.funk.stationen.findIndex(s => Math.abs(s.khz - {khz}) < 0.6)")
    await pg.evaluate(f"() => {{ const s = document.getElementById('funk-sender'); s.value = '{max(i, 0)}'; s.dispatchEvent(new Event('change')); }}")
    await pg.mouse.move(5, 1075); await pg.wait_for_timeout(sek * 1000)


async def teil1(b):
    pg = await seite(b, "roehre", 1920, 1080)   # Klartext-Spalte mit „(word spaces added: 73 GM)“, ganze Liste
    await pg.evaluate(QSO); await pg.wait_for_timeout(600)
    await pg.evaluate("""() => { const m = document.getElementById('morse'); m.style.maxHeight = 'none'; m.style.height = 'auto';
        for (const id of ['klartext-text', 'morse-text']) { const k = document.getElementById(id); k.style.maxHeight = 'none'; k.style.height = 'auto'; k.style.flex = 'none'; k.style.overflow = 'visible'; } }""")
    await pg.wait_for_timeout(500); await element(pg, "#klartext-text", "pruef_02_klartext.jpg"); await pg.close()
    for design, sel, name, w in [("glas", "#g-rundfunk", "pruef_05_band.jpg", 1920), ("hud", "#g-rundfunk", "pruef_11_band.jpg", 1920),
                                 ("orbit", "#modi", "pruef_12_am.jpg", 1920), ("holo", "#g-rundfunk", "pruef_19_band.jpg", 1920),
                                 ("detektor", "#anzeige", "pruef_21_bandanzeige.jpg", 1920), ("truhe", "#anzeige", "pruef_22_frequenz.jpg", 1920),
                                 ("pc90", "#anzeige", "pruef_26_frequenz.jpg", 1366), ("skeuo", "#anzeige", "pruef_27_frequenz.jpg", 1920)]:
        pg = await seite(b, design, w, 1080 if w > 1400 else 768)
        await element(pg, sel, name); await pg.close()
    pg = await seite(b, "rack", 1920, 1080)   # beide Felder bündig, Copy und Clear nebeneinander
    await pg.evaluate("() => { app._morseNeu(); for (let i = 0; i < 4; i++) for (const z of 'CQ CQ DE DL1ABC DL1ABC K ') app._morseText(z, {}); }")
    await pg.wait_for_timeout(500); await element(pg, "#morse", "beleg_buendig_rack.jpg"); await pg.close()
    pg = await seite(b, "profi", 1920, 1080)   # NAVTEX nach der Korrektur
    await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'navtex'; s.dispatchEvent(new Event('change')); }")
    await pg.evaluate(NAVTEX); await pg.wait_for_timeout(600); await element(pg, "#morse", "beleg_profi_navtex.jpg"); await pg.close()


async def teil2(b):
    pg = await b.new_page(viewport={"width": 1920, "height": 1080})
    await pg.goto(f"{URL}&design=profi"); await pg.wait_for_timeout(2000)
    await pg.evaluate(f"app.verbinden({DK0TE})")
    for _ in range(30):
        await pg.wait_for_timeout(1000)
        if await pg.evaluate("app.verbunden"): break
    await pg.wait_for_timeout(5000)
    await funkart(pg, "ft8", FT8_KHZ, 48); await element(pg, "#morse", "beleg_live_ft8.jpg")
    await funkart(pg, "rtty", 7646 if TAG else 10100.8, 100); await element(pg, "#morse", "beleg_live_rtty.jpg")
    await funkart(pg, "psk31", PSK_KHZ, 75); await element(pg, "#morse", "beleg_live_psk31.jpg")
    await funkart(pg, "dcf77", 77.5, 150); await element(pg, "#morse", "beleg_live_dcf77.jpg")
    await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); app.modus('cw'); app.tune(7025, true); app.ansicht(6, 7025); }")
    await pg.wait_for_timeout(4000)
    box = await pg.locator("#wf-flaeche").bounding_box(); my = box["y"] + box["height"] * 0.4
    a, e = box["x"] + box["width"] * 0.45, box["x"] + box["width"] * 0.55
    await pg.keyboard.down("Shift"); await pg.mouse.move(a, my); await pg.mouse.down(); await pg.mouse.move((a + e) / 2, my); await pg.mouse.move(e, my); await pg.mouse.up(); await pg.keyboard.up("Shift")
    await pg.mouse.move(5, 1075); await pg.wait_for_timeout(4000)
    await pg.screenshot(path=os.path.join(B, "beleg_wf_bereich.jpg"), type="jpeg", quality=82, clip={"x": box["x"] - 10, "y": box["y"] - 50, "width": box["width"] + 20, "height": 360})
    print("aufgenommen: beleg_wf_bereich.jpg", flush=True)
    await pg.set_viewport_size({"width": 1366, "height": 768}); await pg.select_option("#design-wahl", "mars"); await pg.mouse.move(2, 760); await pg.wait_for_timeout(1500)
    await element(pg, "#btn-verbinden", "pruef_18_trennen.jpg")
    await pg.select_option("#design-wahl", "profi")
    await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1500)
    print(f"Live-Frequenzen: FT8 {FT8_KHZ} kHz, PSK31 {PSK_KHZ} kHz")


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        if "--nur-empfang" not in sys.argv: await teil1(b)
        if "--ohne-empfang" not in sys.argv: await teil2(b)
        await b.close()

if __name__ == "__main__":
    asyncio.run(main())
