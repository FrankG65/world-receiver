#!/usr/bin/env python3
"""Dauertest (Vorgabe des Auftraggebers 05.12.2026): In allen Designs und drei Fenstergrößen
  1. beginnen (und enden) die Ausgabefelder der beiden Spalten am Rand auf genau gleicher Höhe (Abstand der Oberkanten 0 px),
     wenn sie nebeneinander stehen – leer, mit Text, im Morse-, Text- und Karten-Modus;
  2. stehen die Knöpfe „Kopieren“ und „Löschen“ auf gleicher Höhe (gleiche Oberkante) nebeneinander;
  3. Fußzeilen (Wunsch des Auftraggebers 14:28, je ±1 px): Kopieren linksbündig unter dem Haken „Auto“; „Klartext“ auf
     gleicher Mittellinie wie „Auto“; „Störungen aus“ linksbündig unter „Klartext“ und mittig zu den Knöpfen;
     Beschriftungen „Kopieren“ und „Löschen“ auf gleicher Grundlinie.
Braucht keinen Empfänger. Bilder der Randleiste (1920 px) nach tools/tests/ergebnis_buendig/.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_buendig.py; tools/tests/testserver.sh stop
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_buendig"); os.makedirs(AUS, exist_ok=True)
GROESSEN = [(1366, 768), (1920, 1080), (2560, 1440)]
NUR = sys.argv[1:]

MESSEN = """(paar) => {
  const [a, b] = paar.map(id => document.getElementById(id));
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const sichtbar = ra.width > 0 && rb.width > 0;
  const neben = sichtbar && (ra.right <= rb.left + 4 || rb.right <= ra.left + 4) && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 40;
  const k = document.getElementById('morse-kopieren').getBoundingClientRect(), l = document.getElementById('morse-loeschen').getBoundingClientRect();
  const r = sel => { const e = document.querySelector(sel); const x = e ? e.getBoundingClientRect() : null; return x && x.width > 0 ? x : null; };
  const auto = r('#morse-auto'), kt = r('#klartext-an'), st = r('#klartext-filter'), txK = r('#morse-kopieren .tx'), txL = r('#morse-loeschen .tx');
  const mitte = x => x.top + x.height / 2;
  const fuss = {};
  if (auto && k.width) fuss.links_kopieren_auto = Math.abs(k.left - auto.left);
  if (auto && kt && neben) fuss.mitte_auto_klartext = Math.abs(mitte(auto) - mitte(kt));
  if (kt && st) fuss.links_klartext_stoer = Math.abs(kt.left - st.left);
  if (st && k.width && neben) fuss.mitte_stoer_knoepfe = Math.abs(mitte(st) - mitte(k));
  if (txK && txL) fuss.text_kopieren_loeschen = Math.abs(txK.bottom - txL.bottom);
  // Löschen rechtsbündig mit dem Ausgabefeld der Morse- bzw. Funkart-Spalte (Wunsch des Auftraggebers 05.12.2026, 17:22)
  const feld = r('#morse-text') || r('#funk-text');
  if (feld && l.width) fuss.rechts_loeschen_feld = Math.abs(l.right - feld.right);
  return { neben, oben: Math.abs(ra.top - rb.top), unten: Math.abs(ra.bottom - rb.bottom), knoepfe: Math.abs(k.top - l.top), knopfSichtbar: k.width > 0 && l.width > 0, fuss };
}"""

async def main():
    fehler, faelle = [], 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        seitenfehler = []; pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        await pg.goto(f"http://localhost:8099/?lang={SPRACHE}"); await pg.wait_for_timeout(1500)
        ids = await pg.evaluate("DESIGNS.map(d => d.id)")
        for nr, d in enumerate(ids, 1):
            if NUR and d not in NUR: continue
            for (w, h) in GROESSEN:
                await pg.set_viewport_size({"width": w, "height": h})
                await pg.select_option("#design-wahl", d); await pg.mouse.move(2, 2); await pg.wait_for_timeout(250)
                for modus, paar, text in [("morse", ["morse-text", "klartext-text"], False), ("morse", ["morse-text", "klartext-text"], True),
                                          ("rtty", ["funk-text", "funk-klartext"], True), ("ft8", ["funk-text", "funk-ansicht"], False)]:
                    await pg.evaluate(f"() => {{ const s = document.getElementById('auswertung-wahl'); s.value = '{modus}'; s.dispatchEvent(new Event('change')); }}")
                    if text and modus == "morse":
                        await pg.evaluate("() => { for (const z of 'CQ CQ DE DL1ABC K ') app._morseText(z, {}); }")
                    if text and modus == "rtty":
                        await pg.evaluate("() => app._funkAusgabe().zeichen('CQ CQ DE DDK2 DDH7 DDK9\\nFREQUENCIES 4583 KHZ\\n')")
                    await pg.wait_for_timeout(250)
                    m = await pg.evaluate(MESSEN, paar)
                    faelle += 1
                    name = f"{nr:02d} {d} {w} {modus}{' mit Text' if text else ''}"
                    if m["neben"] and m["oben"] > 0.5: fehler.append(f"{name}: Oberkanten {m['oben']:.1f} px auseinander")
                    if m["neben"] and m["unten"] > 1.5: fehler.append(f"{name}: Unterkanten {m['unten']:.1f} px auseinander")
                    for k_, v_ in m["fuss"].items():
                        if v_ > 1.0: fehler.append(f"{name}: Fußzeile {k_} {v_:.1f} px")
                    if m["knopfSichtbar"] and m["knoepfe"] > 0.5: fehler.append(f"{name}: Kopieren/Löschen {m['knoepfe']:.1f} px versetzt")
                if w == 1920:
                    await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); }")
                    await pg.wait_for_timeout(200)
                    await pg.locator("#morse").screenshot(path=os.path.join(AUS, f"{nr:02d}_{d}.jpg"), type="jpeg", quality=80)
            print(f"{nr:02d} {d}: {'OK' if not any(f.startswith(f'{nr:02d} ') for f in fehler) else 'FEHLER'}", flush=True)
        await b.close()
    for f in fehler[:40]: print("  ", f)
    print(f"{faelle} Fälle geprüft, Seitenfehler: {seitenfehler}")
    print("ERGEBNIS:", "BESTANDEN" if not fehler and not seitenfehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler or seitenfehler else 0)

asyncio.run(main())
