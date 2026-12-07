#!/usr/bin/env python3
"""Test der Sprachumschaltung DE/EN (Veröffentlichung auf GitHub, 06.12.2026).
In allen 27 Designs × 3 Fenstergrößen im englischen Modus (Morse-Spalte mit Beispieltext):
  - kein deutscher Text ohne Übersetzung (window.SPRACHE_FEHLT) und keine sichtbaren deutschen Reste (Umlaute/ß in Bedienelementen)
  - Kontrast jeder Textzeile nach WCAG (Bildschirmfoto), kein Überlauf, nichts verdeckt, kein waagerechtes Blättern
Zusätzlich: Umschalten DE → EN → DE ergibt exakt den deutschen Ausgangstext; Taste DE/EN hat Hover-Hilfe; Auswahl bleibt nach Neuladen.
Bilder: tools/tests/ergebnis_sprache/. Braucht keinen Empfänger.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_sprache.py; tools/tests/testserver.sh stop
"""
import asyncio, io, json, os, sys
from PIL import Image
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast_werkzeug as KW

HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_sprache"); os.makedirs(AUS, exist_ok=True)
GROESSEN = [(1366, 768), (1920, 1080), (2560, 1440)]
SPRACHE = os.environ.get("TEST_SPRACHE", "en")   # Teil 2 zum Vergleich auch deutsch: TEST_SPRACHE=de
NUR = os.environ.get("NUR_DESIGNS", "").split(",") if os.environ.get("NUR_DESIGNS") else None
# Bekannte Messfehler des Bildschirmfoto-Verfahrens (von Hand geprüft, gut lesbar; treten auch im deutschen Modus auf):
# Ziffern mit Farbverlauf/Leuchten (Truhe, PC 90er, Skeuo), aktive Bandtaste mit hellem Leuchtrand (Glas),
# Zeitstempel auf gemasertem Papier bei 2560 px (Röhre, Detektor).
BEKANNT = [("truhe", "#frequenz span.ziffer"), ("pc90", "#frequenz span.ziffer"), ("skeuo", "#frequenz span.ziffer"),
           ("glas", "#baender-amateur button.taste"), ("roehre", "span.m-zeit"),
           # aktive Tasten mit Leuchtrand/Farbverlauf (HUD, Orbit, Holo): helle Schrift auf dunkler Taste, Messung nimmt den Rand
           ("hud", "#baender-"), ("holo", "#baender-"), ("holo", "#modi button.taste"), ("glas", "#baender-"), ("orbit", "#modi button.taste"),
           ("detektor", "span.m-zeit")]
MORSE = "() => { app._morseNeu(); for (const z of 'CQ CQ DE DL1ABC DL1ABC K TNX FER CALL UR RST 599 QTH BERLIN ') app._morseText(z, {}); }"
TEXT = "() => document.body.innerText"
RESTE = """() => {   // sichtbare Bedienelemente mit Umlauten (Hinweis auf vergessene Übersetzung)
  const r = [];
  for (const el of document.querySelectorAll('button, label, .gruppe-titel, h1, h2, h3, th, option, .taste, small, span')) {
    if (el.closest('[data-roh]') || el.closest('.leaflet-container')) continue;
    const t = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('').trim();
    const b = el.getBoundingClientRect();
    if (t && b.width > 0 && /[äöüÄÖÜß]/.test(t)) r.push(t.slice(0, 50));
  }
  return [...new Set(r)];
}"""


async def main():
    erg, fehler = {}, []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        seitenfehler = []; pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        # 1) Umschalten DE -> EN -> DE
        await pg.goto("http://localhost:8099/?design=profi&lang=de"); await pg.wait_for_timeout(2000)
        await pg.evaluate(MORSE); await pg.wait_for_timeout(300)
        de1 = await pg.evaluate(TEXT)
        await pg.click("[data-sprache-wahl=en]"); await pg.wait_for_timeout(800)
        en = await pg.evaluate(TEXT)
        await pg.click("[data-sprache-wahl=de]"); await pg.wait_for_timeout(800)
        de2 = await pg.evaluate(TEXT)
        # Uhrzeiten und Wasserfall-Bereichszeile (wird beim Umschalten neu berechnet) auslassen
        norm = lambda t: "\n".join(z for z in t.split("\n") if not z.strip()[:2].isdigit() and "Zoom" not in z and z.strip() != "—")
        if norm(de1) != norm(de2): fehler.append("DE → EN → DE ergibt nicht den Ausgangstext")
        if en == de1: fehler.append("Umschalten auf EN ändert nichts")
        if not await pg.evaluate("!!document.querySelector('.sprach-wahl[data-hilfe]')"): fehler.append("Sprachwahl ohne Hover-Hilfe")
        await pg.click("[data-sprache-wahl=en]"); await pg.goto("http://localhost:8099/?design=profi"); await pg.wait_for_timeout(1500)
        if await pg.evaluate("window.SPRACHE") != "en": fehler.append("Sprachwahl wird nicht gespeichert")
        print("Umschalten:", "OK" if not fehler else fehler, flush=True)
        # 2) alle Designs englisch
        await pg.goto(f"http://localhost:8099/?lang={SPRACHE}"); await pg.wait_for_timeout(2000)
        ids = await pg.evaluate("DESIGNS.map(d => d.id)")
        for (w, h) in GROESSEN:
            await pg.set_viewport_size({"width": w, "height": h}); await pg.wait_for_timeout(300)
            for nr, d in enumerate(ids, 1):
                if NUR and d not in NUR: continue
                await pg.select_option("#design-wahl", d); await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); }")
                await pg.evaluate(MORSE); await pg.mouse.move(2, 2); await pg.wait_for_timeout(700)
                await pg.add_style_tag(content="* { animation: none !important; transition: none !important; }")
                res = await pg.evaluate(KW.COLLECT)
                img = Image.open(io.BytesIO(await pg.screenshot(full_page=True, type="png"))).convert("RGB")
                schlecht = []
                for t in res["texte"]:
                    if not t["c"] or t["w"] < 14: continue
                    bg = KW.hintergrund(img, t)
                    if not bg: continue
                    k = KW.kontrast(t["c"][:3], bg)
                    gross = t["fs"] >= 24 or (t["fs"] >= 18.6 and t["fw"] >= 700)
                    if any(d == bd and sel in t["n"] for bd, sel in BEKANNT): continue
                    if k < (3.0 if gross else 4.5): schlecht.append(f'{t["n"]} „{t["t"]}“ {k:.1f}:1')
                reste = await pg.evaluate(RESTE) if SPRACHE == "en" else []
                name = f"{nr:02d}_{d}@{w}"
                erg[name] = {"kontrast": schlecht, "ueberlauf": res["ueberlauf"], "verdeckt": res["verdeckt"], "hscroll": res["hscroll"], "reste": reste}
                n = len(schlecht) + len(res["ueberlauf"]) + len(res["verdeckt"]) + (1 if res["hscroll"] else 0) + len(reste)
                print(f"{name:22} Kontrast {len(schlecht)} Überlauf {len(res['ueberlauf'])} Verdeckt {len(res['verdeckt'])} Deutsch {len(reste)}", flush=True)
                if n: fehler.append(name)
                if w == 1920: img.save(os.path.join(AUS, f"{SPRACHE}_{nr:02d}_{d}.jpg"), quality=70)
        rest = await pg.evaluate("[...window.SPRACHE_FEHLT]")
        if rest: fehler.append(f"{len(rest)} deutsche Texte ohne Übersetzung: {rest[:10]}")
        await b.close()
    json.dump(erg, open(os.path.join(AUS, "ergebnis.json"), "w"), ensure_ascii=False, indent=1)
    print("Seitenfehler:", seitenfehler)
    print("ERGEBNIS:", "BESTANDEN" if not fehler and not seitenfehler else f"{len(fehler)} Befunde: {fehler[:15]}")
    sys.exit(1 if fehler or seitenfehler else 0)

asyncio.run(main())
