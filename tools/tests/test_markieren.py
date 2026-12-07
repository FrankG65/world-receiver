#!/usr/bin/env python3
"""Dauertest (Hinweis des Auftraggebers 06.12.2026, 08:32): Ziehen an Bedienelementen darf keinen Text auf der Seite markieren.
Geprüft in allen Designs (1920 px): Abstimmrad, Drehknopf, Wasserfall (Ziehen, Umschalt-Ziehen, Abstimmstrich),
Schieberegler (Lautstärke, Bandbreite, Rauschsperre, Wasserfall-Boden) – auch wenn die Maus dabei weit über die Seite
fährt. Gegenprobe: Text in der Morse-Spalte lässt sich weiterhin markieren (zum Kopieren).
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_markieren.py; tools/tests/testserver.sh stop
"""
import asyncio, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch

async def ziehen(pg, sel, shift=False, kreis=False):
    if sel != "#strich":
        b = await pg.locator(sel).first.bounding_box()
        if not b: return "fehlt"
        x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    else:
        x = await pg.evaluate("(() => { const r = document.getElementById('spektrum').getBoundingClientRect(); return r.left + app.wf.fx(app.st.freq) / app.wf.dpr; })()")
        y = (await pg.locator("#spektrum").bounding_box())["y"] + 30
    await pg.evaluate("getSelection().removeAllRanges()")
    if shift: await pg.keyboard.down("Shift")
    await pg.mouse.move(x, y); await pg.mouse.down()
    for i in range(1, 25):   # weit über die Seite, auch über Beschriftungen
        await pg.mouse.move(x + i * 25, y + i * 18 * (1 if not kreis else (-1) ** i))
    await pg.mouse.up()
    if shift: await pg.keyboard.up("Shift")
    return (await pg.evaluate("String(getSelection())")).strip()

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        await pg.goto(f"http://localhost:8099/?lang={SPRACHE}"); await pg.wait_for_timeout(1500)
        ids = await pg.evaluate("DESIGNS.map(d => d.id)")
        await pg.evaluate("() => { for (const z of 'CQ CQ DE DL1ABC K ') app._morseText(z, {}); }")
        for nr, d in enumerate(ids, 1):
            await pg.select_option("#design-wahl", d); await pg.mouse.move(2, 2); await pg.wait_for_timeout(250)
            for sel, shift, kreis in [("#daumenrad", False, False), ("#drehknopf", False, True), ("#wf-flaeche", False, False), ("#wf-flaeche", True, False),
                                      ("#strich", False, False), ("#lautstaerke", False, False), ("#bandbreite", False, False), ("#rauschsperre", False, False), ("#wf-min", False, False)]:
                m = await ziehen(pg, sel, shift, kreis)
                if m and m != "fehlt": fehler.append(f"{nr:02d} {d}: Ziehen an {sel}{' (Umschalt)' if shift else ''} markiert „{m[:40]}“")
                await pg.keyboard.press("Escape")
            # Gegenprobe: Morse-Text markierbar
            # Gegenprobe wie beim Kopieren: mit gedrückter Maus über zwei Wortzeilen der Morse-Spalte ziehen
            z = pg.locator("#morse-text .m-wort")
            if await z.count() >= 2:
                await z.nth(1).scroll_into_view_if_needed()
                a = await z.nth(1).bounding_box(); e_ = await z.nth(0).bounding_box()
                await pg.evaluate("getSelection().removeAllRanges()")
                await pg.mouse.move(a["x"] + a["width"] + 2, a["y"] + a["height"] / 2); await pg.mouse.down()
                await pg.mouse.move(e_["x"] - 1, e_["y"] + 2, steps=6); await pg.mouse.up()
                if not (await pg.evaluate("String(getSelection())")).replace("\n", "").strip(): fehler.append(f"{nr:02d} {d}: Morse-Text nicht mehr markierbar")
            await pg.evaluate("() => { app.tune(6070, true); getSelection().removeAllRanges(); }")
            print(f"{nr:02d} {d}: {'OK' if not any(f.startswith(f'{nr:02d} ') for f in fehler) else 'FEHLER'}", flush=True)
        await b.close()
    for f in fehler[:30]: print("  ", f)
    print("ERGEBNIS:", "BESTANDEN" if not fehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler else 0)

asyncio.run(main())
