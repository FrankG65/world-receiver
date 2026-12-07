#!/usr/bin/env python3
"""Prüft den Weltempfänger, der in der Windows-Test-VM läuft (über Port 18080), mit Playwright vom Linux-Rechner aus.
Der Server (eingebettetes Python, Dekoder .exe) läuft dabei wirklich unter Windows; geprüft werden Oberfläche DE/EN,
Empfang über einen KiwiSDR (Verbindung aus der VM heraus), FT8-Dekodierung mit decode_ft8.exe, Doku/PDF.
Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/windows_vm/vm_test.py  (Bilder nach doku/bilder/win_*.jpg)
"""
import asyncio, json, os, sys, urllib.request
from playwright.async_api import async_playwright
URL = "http://localhost:18080"
SPRACHE = os.environ.get("TEST_SPRACHE", "de")
import datetime
TAG = 7 <= datetime.datetime.now(datetime.timezone.utc).hour < 16   # nachts sind 20 m leer: dann 40 m
FT8_KHZ, WSPR_KHZ = (14074, 14095.6) if TAG else (7074, 7038.6)
B = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "doku", "bilder", *(["en"] if SPRACHE == "en" else []))
erg = []
def pruef(name, ok, info=""):
    erg.append((name, ok, info)); print(("OK    " if ok else "FEHLER") + f" {name} {info}", flush=True)

async def main():
    info = json.loads(urllib.request.urlopen(URL + "/api/info", timeout=5).read())
    pruef("Programm antwortet aus der VM", "passband" in info, f"Version {info.get('version')}")
    for u in ["/doku/", "/doku/en/", "/doku/Weltempfaenger_Projektdokumentation.pdf", "/doku/en/World_Receiver_Documentation.pdf", "/anleitung_en.html"]:
        with urllib.request.urlopen(URL + u, timeout=30) as r: pruef(f"Seite {u}", r.status == 200, f"{len(r.read()) // 1024} KB")
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1680, "height": 1050})
        fe = []; pg.on("pageerror", lambda e: fe.append(str(e)))
        await pg.goto(URL + f"/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(3000)
        erwartet = {"de": ("⏻ Verbinden", "⏻ Connect", "en"), "en": ("⏻ Connect", "⏻ Verbinden", "de")}[SPRACHE]
        pruef("Oberfläche " + SPRACHE, await pg.inner_text("#btn-verbinden") == erwartet[0])
        await pg.click(f"[data-sprache-wahl={erwartet[2]}]"); await pg.wait_for_timeout(800)
        pruef("Sprache umschalten", await pg.inner_text("#btn-verbinden") == erwartet[1])
        await pg.click(f"[data-sprache-wahl={SPRACHE}]"); await pg.wait_for_timeout(800)
        await pg.evaluate("app.verbinden({host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8})")
        for _ in range(30):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("app.verbunden"): break
        await pg.wait_for_timeout(6000)
        sm = await pg.inner_text("#smeter-text")
        pruef("Empfang über DK0TE (Verbindung aus Windows)", await pg.evaluate("app.verbunden") and "dBm" in sm, sm)
        await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'ft8'; s.dispatchEvent(new Event('change')); }")
        i = await pg.evaluate("app.funk.stationen.findIndex(s => Math.abs(s.khz - " + str(FT8_KHZ) + ") < 0.6)")
        await pg.evaluate(f"() => {{ const s = document.getElementById('funk-sender'); s.value = '{max(i, 0)}'; s.dispatchEvent(new Event('change')); }}")
        n = 0
        for _ in range(75):
            await pg.wait_for_timeout(1000)
            n = await pg.evaluate("document.querySelectorAll('#funk-text .m-zeile').length")
            if n >= 3: break
        pruef("FT8-Dekodierung mit decode_ft8.exe unter Windows", n >= 3, f"{n} Zeilen")
        await pg.mouse.move(5, 1045)
        await pg.screenshot(path=os.path.join(B, "win_ft8_aus_vm.jpg"), type="jpeg", quality=80)
        # WSPR (2-Minuten-Takt, wsprd.exe): bis zu 5 Minuten warten
        await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'wspr'; s.dispatchEvent(new Event('change')); }")
        i = await pg.evaluate("app.funk.stationen.findIndex(s => Math.abs(s.khz - " + str(WSPR_KHZ) + ") < 0.6)")
        await pg.evaluate(f"() => {{ const s = document.getElementById('funk-sender'); s.value = '{max(i, 0)}'; s.dispatchEvent(new Event('change')); }}")
        n = 0
        for _ in range(300):
            await pg.wait_for_timeout(1000)
            n = await pg.evaluate("document.querySelectorAll('#funk-text .m-zeile').length")
            if n >= 1: break
        st = await pg.inner_text("#morse-status")
        pruef("WSPR-Dekodierung mit wsprd.exe unter Windows", n >= 1, f"{n} Baken, Status: {st}")
        await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1500)
        pruef("keine Seitenfehler", not fe, str(fe[:2]))
        await b.close()
    print("ERGEBNIS:", "BESTANDEN" if all(e[1] for e in erg) else f"{sum(not e[1] for e in erg)} Fehler")

asyncio.run(main())
