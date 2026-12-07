#!/usr/bin/env python3
"""Live-Test der Zoom- und Abstimmfunktionen in Spektrum/Wasserfall (Wunsch des Auftraggebers 06.12.2026, 07:58).
Prüft mit echter Empfängerverbindung (eine Verbindung, ca. 1 min; weicht bei vollem DK0TE selbst aus):
  Mausrad hinein/heraus um die Mausposition · Umschalt+Mausrad = Schritt · Strg+Mausrad = 10 Hz ·
  Umschalt+Ziehen = Bereich aufziehen und zoomen · Doppelklick = einzoomen und auf Signal abstimmen ·
  Abstimmstrich ziehen = fein abstimmen · Anzeige der Zoomstufe · höchste Zoomstufe mit feiner Skala.
Bilder: tools/tests/ergebnis_wasserfall/. Aufruf:
  cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_wasserfall.py; tools/tests/testserver.sh stop
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_wasserfall"); os.makedirs(AUS, exist_ok=True)

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1680, "height": 1050})
        seitenfehler = []; pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(2000)
        await pg.evaluate("app.verbinden({host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8})")
        for _ in range(60):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("app.verbunden && performance.now() - (app._vs || (app._vs = performance.now())) > 12000"): break
        print("Empfänger:", await pg.evaluate("app.empf && app.empf.name"), flush=True)
        await pg.evaluate("() => { app.modus('cw'); app.tune(7025, true); app.ansicht(6, 7025); }"); await pg.wait_for_timeout(3000)
        box = await pg.locator("#wf-flaeche").bounding_box()
        mx, my = box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.4
        zust = "() => ({ zoom: app.wf.zoom, span: app.wf.span, start: app.wf.start, freq: app.st.freq, text: document.getElementById('wf-bereich').textContent })"
        z0 = await pg.evaluate(zust); print("Start", z0, "verbunden:", await pg.evaluate("[app.verbunden, app.empf && app.empf.name]"), flush=True)
        # 1) Mausrad hinein
        await pg.mouse.move(mx, my); await pg.mouse.wheel(0, -100); await pg.wait_for_timeout(2500)
        z1 = await pg.evaluate(zust); print("Rad hinein", z1, flush=True)
        if z1["zoom"] != z0["zoom"] + 1: fehler.append(f"Mausrad hinein: Zoom {z0['zoom']} -> {z1['zoom']}")
        if "Zoom" not in z1["text"]: fehler.append("Zoomstufe wird nicht angezeigt")
        # 2) Mausrad heraus
        await pg.wait_for_timeout(300); await pg.mouse.wheel(0, 100); await pg.wait_for_timeout(2500)
        z2 = await pg.evaluate(zust)
        if z2["zoom"] != z0["zoom"]: fehler.append(f"Mausrad heraus: Zoom {z1['zoom']} -> {z2['zoom']}")
        # 3) Umschalt + Mausrad = Schritt, Strg + Mausrad = 10 Hz
        f = z2["freq"]; step = await pg.evaluate("app.st.step")
        await pg.keyboard.down("Shift"); await pg.mouse.wheel(0, -100); await pg.keyboard.up("Shift"); await pg.wait_for_timeout(500)
        f2 = await pg.evaluate("app.st.freq")
        if abs(f2 - (f + step)) > 1e-6: fehler.append(f"Umschalt+Rad: {f} -> {f2} (Schritt {step})")
        await pg.keyboard.down("Control"); await pg.mouse.wheel(0, -100); await pg.keyboard.up("Control"); await pg.wait_for_timeout(500)
        f3 = await pg.evaluate("app.st.freq")
        if abs(f3 - (f2 + 0.01)) > 1e-6: fehler.append(f"Strg+Rad: {f2} -> {f3} (soll +0,01)")
        # 4) Umschalt + Ziehen = Bereich aufziehen
        a, e = box["x"] + box["width"] * 0.45, box["x"] + box["width"] * 0.55
        await pg.keyboard.down("Shift"); await pg.mouse.move(a, my); await pg.mouse.down(); await pg.mouse.move((a + e) / 2, my); await pg.mouse.move(e, my); await pg.mouse.up(); await pg.keyboard.up("Shift")
        await pg.wait_for_timeout(2500)
        z4 = await pg.evaluate(zust); print("Bereich", z4, flush=True)
        if not (z4["zoom"] >= z2["zoom"] + 3): fehler.append(f"Bereich aufziehen: Zoom {z2['zoom']} -> {z4['zoom']}")
        await pg.screenshot(path=os.path.join(AUS, "bereich_gezoomt.jpg"), type="jpeg", quality=82, clip={"x": box["x"] - 10, "y": box["y"] - 50, "width": box["width"] + 20, "height": 360})
        # 5) Doppelklick = einzoomen + abstimmen
        await pg.mouse.dblclick(box["x"] + box["width"] * 0.3, my); await pg.wait_for_timeout(2500)
        z5 = await pg.evaluate(zust); print("Doppelklick", z5, flush=True)
        if not (z5["zoom"] > z4["zoom"] or z4["zoom"] >= 14): fehler.append(f"Doppelklick zoomt nicht ({z4['zoom']} -> {z5['zoom']})")
        if abs(z5["freq"] - z4["freq"]) < 1e-6: fehler.append("Doppelklick stimmt nicht ab")
        # 6) Abstimmstrich ziehen
        fx = await pg.evaluate("app.wf.fx(app.st.freq) / app.wf.dpr")
        sb = await pg.locator("#spektrum").bounding_box()
        await pg.mouse.move(sb["x"] + fx, my); await pg.mouse.down(); await pg.mouse.move(sb["x"] + fx + 20, my); await pg.mouse.move(sb["x"] + fx + 40, my); await pg.mouse.up()
        await pg.wait_for_timeout(800)
        z6 = await pg.evaluate(zust); print("Strich gezogen", z6, flush=True)
        if not (z6["freq"] > z5["freq"]): fehler.append(f"Abstimmstrich ziehen: {z5['freq']} -> {z6['freq']}")
        if abs(z6["start"] - z5["start"]) > 1: fehler.append("Abstimmstrich ziehen hat den Ausschnitt verschoben")
        # 7) höchste Zoomstufe
        await pg.evaluate("app.ansicht(14, app.st.freq)"); await pg.wait_for_timeout(3000)
        await pg.evaluate("app.ansicht(app.wf.zoomMax, app.st.freq)"); await pg.wait_for_timeout(2000)
        z7 = await pg.evaluate(zust); zm = await pg.evaluate("app.wf.zoomMax"); print("Höchste Stufe", z7, "zoomMax", zm, flush=True)
        if z7["zoom"] != zm: fehler.append(f"höchste Zoomstufe {zm} nicht erreicht ({z7['zoom']})")
        if f"Zoom {zm}/{zm}" not in z7["text"]: fehler.append("Anzeige der höchsten Zoomstufe fehlt")
        if z7["span"] > 16000: fehler.append(f"höchste Zoomstufe zeigt {z7['span']:.0f} Hz")
        await pg.screenshot(path=os.path.join(AUS, "zoom_14.jpg"), type="jpeg", quality=82, clip={"x": box["x"] - 10, "y": box["y"] - 50, "width": box["width"] + 20, "height": 360})
        await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1500)
        await b.close()
    for f in fehler: print("  ", f)
    print("Seitenfehler:", seitenfehler)
    print("ERGEBNIS:", "BESTANDEN" if not fehler and not seitenfehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler or seitenfehler else 0)

asyncio.run(main())
