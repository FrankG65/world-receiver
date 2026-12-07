#!/usr/bin/env python3
"""Test des waagerechten Abstimmrads (Wunsch des Auftraggebers 06.12.2026, 08:16):
  1. Synchronität: Rad ziehen, Mausrad am Rad, Klick links/rechts, Pfeiltasten am Rad, Drehknopf ziehen,
     Abstimmen über Wasserfall/Tasten – Frequenz ändert sich um n·Schritt, Knopf dreht n·15°, Rad läuft n Rillen;
     Schrittweite gilt für beide.
  2. Lage: in allen Designs × 3 Fenstergrößen sichtbar, direkt unter dem Knopf, nicht überlappend
     (Knopf, Schrittwahl), innerhalb des Knopfbereichs; Hover-Hilfe vorhanden.
Bilder: tools/tests/ergebnis_daumenrad/. Aufruf:
  cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_daumenrad.py; tools/tests/testserver.sh stop
"""
import asyncio, os, re, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_daumenrad"); os.makedirs(AUS, exist_ok=True)
ZUST = """() => { const m = (document.querySelector('#drehknopf .knopf-griff').style.transform.match(/-?[\\d.]+/) || [0])[0];
  return { f: app.st.freq, step: app.st.step, knopf: +m, rad: app._radWeg }; }"""

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        seitenfehler = []; pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => { app.tune(7000, true); const s = document.getElementById('schritt'); s.value = '1'; s.dispatchEvent(new Event('change')); }")
        await pg.wait_for_timeout(200)
        async def pruefe(name, aktion, n_soll):
            a = await pg.evaluate(ZUST); await aktion(); await pg.wait_for_timeout(250); e = await pg.evaluate(ZUST)
            n = round((e["f"] - a["f"]) / a["step"], 3)
            ok = abs(n - n_soll) < 1e-6 and abs((e["knopf"] - a["knopf"]) - n * 15) < 0.01 and abs((e["rad"] - a["rad"]) - n * 8) < 0.01
            print(f"{name:28s} Schritte {n:+.0f} (soll {n_soll:+d})  Knopf {e['knopf'] - a['knopf']:+.0f}°  Rad {e['rad'] - a['rad']:+.0f} px  {'OK' if ok else 'FEHLER'}", flush=True)
            if not ok: fehler.append(f"{name}: n={n}, Knopf {e['knopf'] - a['knopf']}, Rad {e['rad'] - a['rad']}")
        rb = await pg.locator("#daumenrad").bounding_box(); kb = await pg.locator("#drehknopf").bounding_box()
        cy = rb["y"] + rb["height"] / 2
        async def rad_ziehen():
            await pg.mouse.move(rb["x"] + 20, cy); await pg.mouse.down()
            for i in range(1, 9): await pg.mouse.move(rb["x"] + 20 + i * 5, cy)
            await pg.mouse.up()
        await pruefe("Rad nach rechts ziehen (40 px)", rad_ziehen, 5)
        # beim Ziehen darf kein Text markiert werden (Hinweis des Auftraggebers 06.12.2026, 08:32)
        async def weit_ziehen():
            await pg.mouse.move(rb["x"] + 10, cy); await pg.mouse.down()
            for i in range(1, 30): await pg.mouse.move(rb["x"] + 10 + i * 12, cy + (i % 5) * 8)
            await pg.mouse.up()
        await weit_ziehen()
        markiert = await pg.evaluate("String(getSelection())")
        if markiert.strip(): fehler.append(f"Beim Ziehen am Rad wurde Text markiert: {markiert[:60]!r}")
        print("Markierung nach Ziehen am Rad:", repr(markiert[:40]), flush=True)
        async def rad_links(): await pg.mouse.click(rb["x"] + 15, cy)
        await pruefe("Klick linke Radhälfte", rad_links, -1)
        async def rad_rechts(): await pg.mouse.click(rb["x"] + rb["width"] - 15, cy)
        await pruefe("Klick rechte Radhälfte", rad_rechts, 1)
        async def rad_maus(): await pg.mouse.move(rb["x"] + rb["width"] / 2, cy); await pg.mouse.wheel(0, -100)
        await pruefe("Mausrad am Rad", rad_maus, 1)
        async def rad_taste(): await pg.focus("#daumenrad"); await pg.keyboard.press("PageUp")
        await pruefe("Bild ↑ am Rad", rad_taste, 10)
        async def knopf_maus(): await pg.mouse.move(kb["x"] + kb["width"] / 2, kb["y"] + kb["height"] / 2); await pg.mouse.wheel(0, 100)
        await pruefe("Mausrad am Drehknopf", knopf_maus, -1)
        async def knopf_ziehen():
            cx, cyk, r = kb["x"] + kb["width"] / 2, kb["y"] + kb["height"] / 2, kb["width"] * 0.35
            import math
            await pg.mouse.move(cx, cyk - r); await pg.mouse.down()
            for i in range(1, 15): a = math.radians(-90 + i * 4.5); await pg.mouse.move(cx + r * math.cos(a), cyk + r * math.sin(a))
            await pg.mouse.up()
        await pruefe("Drehknopf 63° ziehen", knopf_ziehen, 4)
        async def tastatur(): await pg.focus("body"); await pg.evaluate("document.activeElement.blur()"); await pg.keyboard.press("ArrowRight")
        await pruefe("Pfeiltaste (ganzes Fenster)", tastatur, 1)
        async def wasserfall(): await pg.evaluate("app.tune(app.st.freq + 3, true)")
        await pruefe("Abstimmen von außen (+3 kHz)", wasserfall, 3)
        await pg.evaluate("() => { const s = document.getElementById('schritt'); s.value = '5'; s.dispatchEvent(new Event('change')); }")
        await pruefe("Schrittweite 5 kHz, Klick rechts", rad_rechts, 1)
        # Lage in allen Designs
        ids = await pg.evaluate("DESIGNS.map(d => d.id)")
        for (w, h) in [(1366, 768), (1920, 1080), (2560, 1440)]:
            await pg.set_viewport_size({"width": w, "height": h})
            for nr, d in enumerate(ids, 1):
                await pg.select_option("#design-wahl", d); await pg.mouse.move(2, 2); await pg.wait_for_timeout(200)
                m = await pg.evaluate("""() => { const R = id => document.querySelector(id).getBoundingClientRect();
                  const r = R('#daumenrad'), k = R('#drehknopf'), s = R('#knopf-block .schritt-wahl'), b = R('#knopf-block');
                  const ue = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
                  return { sicht: r.width > 40 && r.height > 15, // Lage ohne Drehung/Schrägstellung (Designs Cyberpunk, Hologramm) aus dem Layout bestimmen
                           unter: (() => { const rd = document.getElementById('daumenrad'), kn = document.getElementById('drehknopf');
                             return rd.offsetTop >= kn.offsetTop + kn.offsetHeight - 1 && Math.abs((rd.offsetLeft + rd.offsetWidth / 2) - (kn.offsetLeft + kn.offsetWidth / 2)) < 3; })(),
                           ueKnopf: ue(r, k), ueSchritt: ue(r, s), drin: r.left >= b.left - 1 && r.right <= b.right + 1 && r.top >= b.top - 1 && r.bottom <= b.bottom + 1,
                           hilfe: !!document.getElementById('daumenrad').closest('[data-hilfe]') }; }""")
                name = f"{nr:02d} {d} {w}"
                for k_, txt in [("sicht", "nicht sichtbar"), ("unter", "nicht direkt unter dem Knopf"), ("drin", "ragt aus dem Knopfbereich"), ("hilfe", "ohne Hover-Hilfe")]:
                    if not m[k_]: fehler.append(f"{name}: {txt}")
                if m["ueKnopf"] or m["ueSchritt"]: fehler.append(f"{name}: überlappt {'Knopf' if m['ueKnopf'] else 'Schrittwahl'}")
                if w == 1920: await pg.locator("#knopf-block").screenshot(path=os.path.join(AUS, f"{nr:02d}_{d}.jpg"), type="jpeg", quality=82)
        await b.close()
    for f in fehler: print("  ", f)
    print("Seitenfehler:", seitenfehler)
    print("ERGEBNIS:", "BESTANDEN" if not fehler and not seitenfehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler or seitenfehler else 0)

asyncio.run(main())
