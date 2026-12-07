#!/usr/bin/env python3
"""Dauertest (Wunsch des Auftraggebers 06.12.2026, 16:07): Der Name des gewählten Designs muss in den Auswahlknopf der Kopfleiste
passen – deutsch und englisch, alle 27 Designs, 3 Fenstergrößen. Zu lange Namen bekommen in designs.js einen Kurznamen (kurz / kurz_en).
Prüft außerdem, dass Umschalten auf Englisch im Knopf „1 · Prof. com. receiver“ zeigt.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_designknopf.py; tools/tests/testserver.sh stop
"""
import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page()
        erg = []
        for l in ["de", "en"]:
            await pg.goto(f"http://localhost:8099/?lang={l}"); await pg.wait_for_timeout(2000)
            ids = await pg.evaluate("DESIGNS.map(d => d.id)")
            for (w, h) in [(1366, 768), (1920, 1080), (2560, 1440)]:
                await pg.set_viewport_size({"width": w, "height": h})
                for d in ids:
                    await pg.select_option("#design-wahl", d); await pg.wait_for_timeout(150)
                    r = await pg.evaluate("""() => { const k = document.querySelector('#design-wahl').closest('.auswahl') ? document.querySelector('#design-wahl').closest('.auswahl').querySelector('.auswahl-knopf') : null;
                        const h = document.querySelector('#design-wahl').parentElement.querySelector('.auswahl-knopf') || k;
                        return h ? [h.textContent, h.scrollWidth, h.clientWidth] : null; }""")
                    if r and r[1] > r[2] + 1: erg.append((l, w, d, r[0], r[1], r[2]))
        await pg.goto("http://localhost:8099/?design=profi&lang=de"); await pg.wait_for_timeout(1500)
        await pg.click("[data-sprache-wahl=en]"); await pg.wait_for_timeout(600)
        t = await pg.evaluate("document.querySelector('#design-wahl').parentElement.querySelector('.auswahl-knopf').textContent")
        if t != "1 · Prof. com. receiver": erg.append(("en", "Umschalten", "profi", t, 0, 0))
        await pg.click("[data-sprache-wahl=de]"); await pg.wait_for_timeout(600)
        for e in erg: print("abgeschnitten/falsch:", e)
        print("ERGEBNIS:", "BESTANDEN" if not erg else f"{len(erg)} Fehler")
        sys.exit(1 if erg else 0)
        await b.close()
asyncio.run(main())
