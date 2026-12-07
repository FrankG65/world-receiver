#!/usr/bin/env python3
"""Kurzer Live-Test am echten Empfänger (DK0TE, Friedrichshafen) über den Testserver Port 8099.
Stellt eine Morsefrequenz ein, hört ca. 90 s zu und prüft die Reihenfolge in beiden Spalten
(neueste Zeile oben, streng absteigend, Klartext-Zeile zu jeder Morsezeile). Danach wird getrennt (Fair Use).
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/live_kurztest.py 473 usb; tools/tests/testserver.sh stop
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
KHZ = float(sys.argv[1]) if len(sys.argv) > 1 else 473
MODUS = sys.argv[2] if len(sys.argv) > 2 else "usb"   # Funkfeuer: USB, Ton der Kennung bei ca. 1020 Hz
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ergebnis_reihenfolge")

PRUEF = """() => {
  const f = [];
  for (const [id, sel] of [['morse-text', '.m-zeile, .m-trenn'], ['klartext-text', '.kt-zeile, .m-trenn']]) {
    const z = [...document.getElementById(id).querySelectorAll(sel)].filter(e => !e.classList.contains('versteckt'));
    const n = z.map(e => +e.dataset.n), t = z.map(e => e.getBoundingClientRect().top);
    for (let i = 1; i < n.length; i++) { if (!(n[i] < n[i-1])) f.push(id + ' DOM'); if (!(t[i] > t[i-1])) f.push(id + ' Bildschirm'); }
    if (n.length && n[0] !== app._zeilenNr) f.push(id + ': oberste Zeile ist nicht die neueste');
  }
  return { fehler: [...new Set(f)], zeilen: document.querySelectorAll('#morse-text .m-zeile').length };
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(2000)
        await pg.evaluate("app.verbinden({host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8})")
        await pg.wait_for_timeout(9000)
        await pg.evaluate(f"() => {{ app.modus('{MODUS}'); app.tune({KHZ}, true); }}")
        # optional: weitere Frequenzen absuchen, bis Morse erkannt wird (je 20 s)
        for f in [float(x) for x in sys.argv[3:]]:
            await pg.wait_for_timeout(20000)
            if await pg.evaluate("document.querySelectorAll('#morse-text .m-zeile').length") > 2: break
            print("nichts lesbar, weiter auf", f, "kHz", flush=True)
            await pg.evaluate(f"app.tune({f}, true)")
        fehler, proben = [], 0
        for _ in range(18):
            await pg.wait_for_timeout(5000)
            r = await pg.evaluate(PRUEF); proben += 1
            fehler += r["fehler"]
            st = await pg.evaluate("[app.verbunden, document.getElementById('morse-status').textContent, document.getElementById('morse-ton').textContent]")
            print(f"nach {proben*5:3d} s: {r['zeilen']} Wortzeilen, Status {st}, Fehler: {r['fehler'] or 'keine'}", flush=True)
        await pg.locator("#morse").screenshot(path=os.path.join(AUS, "live_dk0te.jpg"), type="jpeg", quality=85)
        kt = await pg.evaluate("[...document.querySelectorAll('#klartext-text .kt-zeile')].slice(0, 8).map(z => z.innerText.replace(/\\s+/g, ' '))")
        print('Klartext oben:', kt)
        txt = await pg.evaluate("app._morseChronologisch()")
        print("Mitschrift (chronologisch):", txt[:600])
        await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1500)
        await b.close()
    print("LIVE-ERGEBNIS:", "BESTANDEN" if not fehler else f"{len(fehler)} Fehler")

asyncio.run(main())
