#!/usr/bin/env python3
"""Test „⧉ Kopieren“ (Programmversion 1.5.1): Morse- und RTTY-Betrieb, jeweils mit und ohne Zwischenablage.

Prüft:
  1. Leere Ausgabe: Meldung „Noch kein Morsetext vorhanden.“ bzw. „Noch kein RTTY-Text vorhanden.“
  2. Mit Zwischenablage: Inhalt chronologisch (älteste Zeile zuerst), Meldung nennt die Art
     („Morsetext …“ bzw. „RTTY-Text … in die Zwischenablage kopiert.“).
  3. Ohne Zwischenablage (writeText wirft einen Fehler): Der SICHTBARE Text wird markiert –
     im Morse-Betrieb die Morse-Spalte, im RTTY-Betrieb die Funkart-Spalte (nicht die ausgeblendete Morse-Spalte).
  4. Hover-Hilfen: Design nennt die Anzahl der Designs, Dienste ohne „Flugwetter“, Morse-Spalte mit [·−−·−].
Bilder: tools/tests/ergebnis_kopieren/*.png. Braucht keinen Empfänger.

Aufruf:
  cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_kopieren.py; tools/tests/testserver.sh stop
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch

HIER = os.path.dirname(os.path.abspath(__file__))
AUS = os.path.join(HIER, "ergebnis_kopieren")
URL = f"http://localhost:8099/?design=profi&lang={SPRACHE}"   # festes Design (die Testeinstellungen können ein beliebiges enthalten)

KEINE_ABLAGE = """
  Object.defineProperty(navigator, 'clipboard', { configurable: true, get: () => ({
    writeText: () => Promise.reject(new Error('gesperrt')), readText: () => Promise.reject(new Error('gesperrt')) }) });
"""

async def fall(browser, ablage, betrieb, fehler):
    ctx = await browser.new_context(viewport={"width": 1600, "height": 950},
                                    permissions=["clipboard-read", "clipboard-write"] if ablage else [])
    if not ablage:
        await ctx.add_init_script(KEINE_ABLAGE)
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: fehler.append(f"{betrieb}/{ablage}: Seitenfehler {e}"))
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    name = f"{betrieb}_{'mit' if ablage else 'ohne'}_ablage"
    art = "Morsetext" if betrieb == "morse" else "RTTY-Text"
    if betrieb == "morse":
        await pg.evaluate("() => { app._funkWechsel('morse'); document.getElementById('morse-loeschen').click(); }")
    else:
        await pg.evaluate("() => { app._funkWechsel('rtty'); document.getElementById('morse-loeschen').click(); }")
    # 1. leer
    await pg.click("#morse-kopieren"); await pg.wait_for_timeout(200)
    m = await pg.inner_text("#status-text")
    if m != f"Noch kein {art} vorhanden.":
        fehler.append(f"{name}: leere Meldung falsch: {m!r}")
    # Text einspeisen
    if betrieb == "morse":
        await pg.evaluate("() => { app._morseNeu(); for (const z of 'CQ DE DL1ABC K ') app._morseText(z, {}); }")
        erwartet_erste, sichtbar = "CQ", "morse-text"
    else:
        await pg.evaluate("() => { const a = app._funkAusgabe(); a.zeichen('ERSTE ZEILE RYRY\\n'); a.zeichen('ZWEITE ZEILE DE DDH7\\n'); }")
        erwartet_erste, sichtbar = "ERSTE ZEILE", "funk-text"
    await pg.wait_for_timeout(300)
    await pg.click("#morse-kopieren"); await pg.wait_for_timeout(300)
    m = await pg.inner_text("#status-text")
    if ablage:
        if m != f"{art} (älteste Zeile zuerst) in die Zwischenablage kopiert.":
            fehler.append(f"{name}: Meldung falsch: {m!r}")
        inhalt = await pg.evaluate("navigator.clipboard.readText()")
        zeilen = [z for z in inhalt.split("\n") if z.strip()]
        if not zeilen or erwartet_erste not in inhalt.split("\n")[0 if betrieb == "rtty" else 1]:
            fehler.append(f"{name}: Zwischenablage nicht chronologisch: {inhalt[:120]!r}")
        if betrieb == "rtty" and inhalt.find("ERSTE") > inhalt.find("ZWEITE"):
            fehler.append(f"{name}: Reihenfolge falsch")
    else:
        if m != "Text ist markiert – mit Strg+C kopieren.":
            fehler.append(f"{name}: Ersatz-Meldung falsch: {m!r}")
        markiert = await pg.evaluate(f"""() => {{ const s = getSelection(); if (!s.rangeCount) return '';
            const r = s.getRangeAt(0); const box = document.getElementById('{sichtbar}');
            return (box.contains(r.commonAncestorContainer) || r.commonAncestorContainer === box) && box.offsetParent !== null ? s.toString() : 'FALSCHE STELLE: ' + s.toString(); }}""")
        if not markiert or markiert.startswith("FALSCHE") or erwartet_erste.split()[0] not in markiert:
            fehler.append(f"{name}: Markierung falsch: {markiert[:120]!r}")
    await pg.screenshot(path=os.path.join(AUS, name + ".png"))
    # Zustand der Testeinstellungen zurücksetzen
    await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); }")
    await pg.wait_for_timeout(300)
    await ctx.close()
    return name

async def hilfen(browser, fehler):
    ctx = await browser.new_context(viewport={"width": 1600, "height": 950})
    pg = await ctx.new_page()
    await pg.goto(URL); await pg.wait_for_timeout(1500)
    n = await pg.evaluate("DESIGNS.length")
    d = await pg.get_attribute("#design-wahl", "data-hilfe")
    if f"eine von {n} Gestaltungen" not in (d or "") or "zehn" in d:
        fehler.append(f"Design-Hilfe falsch: {d!r}")
    g = await pg.get_attribute("#g-dienste", "data-hilfe")
    if "Flugwetter" in g:
        fehler.append("Dienste-Hilfe nennt noch Flugwetter")
    namen = await pg.evaluate("DIENSTE.map(x => x.name)")
    for x in ["DCF77", "WWV", "CHU", "RWM", "Seewetter", "Wetterfax", "NAVTEX"]:
        if x in namen and x not in g:
            fehler.append(f"Dienste-Hilfe ohne {x}")
    mt = await pg.get_attribute("#morse-text", "data-hilfe")
    if "[·−−·−]" not in mt:
        fehler.append("Morse-Hilfe ohne Punkt-Strich-Muster")
    print(f"Designs: {n}; Design-Hilfe: {d.split('|')[1][:60]}…")
    await ctx.close()

async def main():
    os.makedirs(AUS, exist_ok=True)
    fehler = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
        await hilfen(browser, fehler)
        for betrieb in ("morse", "rtty"):
            for ablage in (True, False):
                print("Fall:", await fall(browser, ablage, betrieb, fehler))
        await browser.close()
    if fehler:
        print("\n".join(fehler)); print(f"ERGEBNIS: {len(fehler)} Fehler"); sys.exit(1)
    print("ERGEBNIS: bestanden (4 Kopierfälle, Hover-Hilfen geprüft)")

asyncio.run(main())
