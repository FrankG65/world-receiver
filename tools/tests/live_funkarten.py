#!/usr/bin/env python3
"""Live-Test aller Funkarten im fertigen Programm (Testserver Port 8099, EINE Empfängerverbindung).
Wählt nacheinander jede Funkart und einen Sender aus der Schnellwahl, hört eine Weile zu und hält fest,
was angezeigt wird (Zeilen, Status, Bilder, Kartenpunkte). Bildschirmfotos nach tools/tests/ergebnis_funkarten/.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/live_funkarten.py [host port]; tools/tests/testserver.sh stop
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_funkarten"); os.makedirs(AUS, exist_ok=True)
HOST = sys.argv[1] if len(sys.argv) > 2 else "kiwisdr.inf.dhbw-ravensburg.de"; PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8073
# (Funkart, Teil des Sendernamens bzw. Frequenz, Sekunden)
PLAN = [("ft8", "14.074", 50), ("rtty", "7.646", 45), ("psk31", "14.070", 75), ("ncdxf", "14.100", 70),
        ("dcf77", "77,5", 140), ("wspr", "14.095", 280), ("sstv", "14.230", 300), ("fax", "7.880", 90), ("ft4", "14.080", 40)]
# nur bestimmte Funkarten testen: Umgebungsvariable NUR="wspr,sstv"
if os.environ.get("NUR"): PLAN = [x for x in PLAN if x[0] in os.environ["NUR"].split(",")]
KURZ = HOST.split(".")[0]

ZUSTAND = """() => ({ status: document.getElementById('morse-status').textContent,
  werte: ['morse-wpm','morse-ton','morse-snr'].map(i => document.getElementById(i).textContent),
  zeilen: document.querySelectorAll('#funk-text .m-zeile').length,
  oben: [...document.querySelectorAll('#funk-text .m-zeile')].slice(0, 4).map(z => z.innerText.replace(/\\s+/g, ' ').slice(0, 110)),
  erkl: [...document.querySelectorAll('#funk-klartext .kt-zeile')].slice(0, 2).map(z => z.innerText.replace(/\\s+/g, ' ').slice(0, 110)),
  bilder: document.querySelectorAll('#funk-ansicht figure').length,
  punkte: (app._funkPunkte || []).length,
  reihenfolge_ok: (() => { const n = [...document.querySelectorAll('#funk-text .m-zeile')].map(z => +z.dataset.n); return n.every((x, i) => i === 0 || x < n[i - 1]); })() })"""

async def main():
    erg = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        fehler = []; pg.on("pageerror", lambda e: fehler.append(str(e)))
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await asyncio.sleep(2.5)
        await pg.evaluate(f"app.verbinden({{host:'{HOST}', port:{PORT}, name:'{HOST}', users_max:8}})")
        for _ in range(30):
            if await pg.evaluate("app.verbunden"): break
            await asyncio.sleep(1)
        print("verbunden:", await pg.evaluate("app.verbunden"), flush=True)
        for fid, sender, sek in PLAN:
            await pg.evaluate(f"() => {{ const s = document.getElementById('auswertung-wahl'); s.value = '{fid}'; s.dispatchEvent(new Event('change')); }}")
            idx = await pg.evaluate(f"() => app.funk.stationen.findIndex(s => (s.name + ' ' + fmtKhz(s.khz, s.khz % 1 ? 1 : 0)).includes('{sender}'))")
            if idx < 0: idx = 0
            await pg.evaluate(f"() => {{ const s = document.getElementById('funk-sender'); s.value = '{idx}'; s.dispatchEvent(new Event('change')); }}")
            if fid == "fax":   # mitten in eine Sendung: sofort beginnen
                await pg.evaluate("() => { const s = document.getElementById('funk-opt-start'); if (s) { s.value = 'sofort'; s.dispatchEvent(new Event('change')); } }")
            t0 = time.time()
            while time.time() - t0 < sek:
                await asyncio.sleep(5)
                if not await pg.evaluate("app.verbunden"):
                    print("  ! nicht verbunden", await pg.evaluate("document.getElementById('status-text').textContent"), flush=True)
            z = await pg.evaluate(ZUSTAND)
            z["frequenz"] = await pg.evaluate("app.st.freq"); z["modus"] = await pg.evaluate("app.st.mode")
            erg[fid] = z
            print(fid, json.dumps(z, ensure_ascii=False)[:600], flush=True)
            await pg.locator("#morse").screenshot(path=os.path.join(AUS, f"live_{fid}_{KURZ}.jpg"), type="jpeg", quality=85)
        await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); app.trennen(); }")
        await asyncio.sleep(2); await b.close()
    erg["_seitenfehler"] = fehler
    json.dump(erg, open(os.path.join(AUS, f"live_ergebnis_{KURZ}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Seitenfehler:", fehler)

asyncio.run(main())
