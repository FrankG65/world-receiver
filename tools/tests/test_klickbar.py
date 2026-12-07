#!/usr/bin/env python3
"""Dauertest (06.12.2026): Die Bedienelemente unter den Ausgabefeldern („Auto“, „Kopieren“, „Löschen“, „Klartext“, „Störungen aus“)
müssen in allen 27 Designs und 3 Fenstergrößen sichtbar und anklickbar sein – kein anderes Element darf darüber liegen.
(Anlass: in Design 27 „Smartphone-App“ und bei 1366 × 768 in Design 9 und 15 lag das Ausgabefeld über den Knöpfen.)
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_klickbar.py; tools/tests/testserver.sh stop
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = os.environ.get("TEST_SPRACHE", "de")
PRUEF = """(ids) => ids.map(id => { const e = document.getElementById(id); if (!e) return id + ': fehlt';
  const t = e.closest('label') || e; t.scrollIntoView({block: 'center'}); const b = t.getBoundingClientRect();
  if (b.width < 4 || b.height < 4) return id + ': unsichtbar';
  const x = document.elementFromPoint(b.left + Math.min(b.width / 2, 12), b.top + b.height / 2);
  return x && (t.contains(x) || x.contains(t)) ? null : id + ': verdeckt von ' + (x ? (x.id || x.className || x.tagName) : '-'); }).filter(Boolean)"""

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page()
        await pg.goto(f"http://localhost:8099/?lang={SPRACHE}"); await pg.wait_for_timeout(1500)
        ids = await pg.evaluate("DESIGNS.map(d => d.id)")
        elemente = await pg.evaluate("['morse-auto','morse-kopieren','morse-loeschen', ...[...document.querySelectorAll('#morse .fuss-klartext input, #morse .fuss-stoer input')].map(e => e.id).filter(Boolean)]")
        for (w, h) in [(1366, 768), (1920, 1080), (2560, 1440)]:
            await pg.set_viewport_size({"width": w, "height": h})
            for d in ids:
                await pg.goto(f"http://localhost:8099/?design={d}&lang={SPRACHE}"); await pg.wait_for_timeout(700)
                r = await pg.evaluate(PRUEF, elemente)
                if r: fehler.append(f"{d}@{w}: {r}"); print(f"{d}@{w}: {r}", flush=True)
        await b.close()
    print(f"{len(ids) * 3} Fälle, Elemente: {elemente}")
    print("ERGEBNIS:", "BESTANDEN" if not fehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler else 0)

asyncio.run(main())
