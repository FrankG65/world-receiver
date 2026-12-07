#!/usr/bin/env python3
"""Nimmt das RTTY-Bild der Anleitung (anl_rtty.jpg) live auf, deutsch und englisch in EINER Verbindung zu DK0TE:
DWD Pinneberg, abends/nachts DDK2 auf 4583 kHz, tagsüber DDH7 auf 7646 kHz (ca. 5 min). Braucht den Testserver auf Port 8099.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/rtty_bild.py; tools/tests/testserver.sh stop
"""
import asyncio, datetime, os
from playwright.async_api import async_playwright
BASIS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DK0TE = "{host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8}"
KHZ = 7646 if 7 <= datetime.datetime.now(datetime.timezone.utc).hour < 16 else 4583


async def rtty(pg, sek):
    await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'rtty'; s.dispatchEvent(new Event('change')); }")
    i = await pg.evaluate(f"() => app.funk.stationen.findIndex(s => Math.abs(s.khz - {KHZ}) < 0.6)")
    await pg.evaluate(f"() => {{ const s = document.getElementById('funk-sender'); s.value = '{max(i, 0)}'; s.dispatchEvent(new Event('change')); }}")
    await pg.mouse.move(5, 1075); await pg.wait_for_timeout(sek * 1000)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        await pg.goto("http://localhost:8099/?design=profi&lang=de"); await pg.wait_for_timeout(2000)
        await pg.evaluate(f"app.verbinden({DK0TE})")
        for _ in range(30):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("app.verbunden"): break
        await rtty(pg, 110)
        await pg.locator("#morse").screenshot(path=os.path.join(BASIS, "doku", "bilder", "anl_rtty.jpg"), type="jpeg", quality=85)
        print("aufgenommen: anl_rtty.jpg (de)", flush=True)
        await pg.click("#sprach-wahl"); await pg.wait_for_timeout(2500)   # Sprache umschalten, Verbindung bleibt
        await pg.evaluate("() => { const b = document.getElementById('morse-loeschen'); if (b) b.click(); }")
        await rtty(pg, 110)
        await pg.locator("#morse").screenshot(path=os.path.join(BASIS, "doku", "bilder", "en", "anl_rtty.jpg"), type="jpeg", quality=85)
        print("aufgenommen: anl_rtty.jpg (en)", flush=True)
        await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1500); await b.close()
    print(f"RTTY-Frequenz: {KHZ} kHz")

asyncio.run(main())
