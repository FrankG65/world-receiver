#!/usr/bin/env python3
"""Gründliche Prüfung des Hauptdesigns Nr. 1 „Profi-Kommunikationsempfänger“ (Lieblingsdesign des Auftraggebers, 06.12.2026)
in drei Fenstergrößen und allen Zuständen der Randleiste:
  Morse mit Text, alle 11 Funkarten mit Beispielinhalt (Textzeilen, Bilder, Karten), Verbindungs-Warnleiste.
Geprüft wird je Zustand:
  - Kontrast jeder sichtbaren Textzeile nach WCAG (gemessen am Bildschirmfoto; 4,5 : 1, große Schrift 3 : 1)
  - Überlauf, verdeckte Bedienelemente, waagerechtes Blättern
  - Hover-Hilfe an jedem sichtbaren Bedienelement der Randleiste und der Warnleiste
  - Bündigkeit der beiden Ausgabefelder (Oberkante 0 px)
Bilder: tools/tests/ergebnis_profi/. Braucht keinen Empfänger.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_profi.py; tools/tests/testserver.sh stop
Englische Oberfläche: TEST_SPRACHE=en vor den Aufruf setzen (prüft zusätzlich, dass kein deutscher Text unübersetzt bleibt).
"""
import asyncio, io, json, os, sys
from PIL import Image
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast_werkzeug as KW
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch

HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_profi"); os.makedirs(AUS, exist_ok=True)
GROESSEN = [(1366, 768), (1920, 1080), (2560, 1440)]

FUELLEN = {
    "morse": "() => { app._morseNeu(); for (const z of 'CQ CQ DE DL1ABC DL1ABC K ') app._morseText(z, {}); }",
    "rtty": "() => { const a = app._funkAusgabe(); a.status({erkannt: true, text: 'RTTY erkannt: 50 Bd, Shift 450 Hz', werte: ['50','450','29']}); a.zeichen('CQ CQ CQ DE DDK2 DDH7 DDK9\\nFREQUENCIES 4583 KHZ 7646 KHZ 10100.8 KHZ\\nTAURUS-W (35.7N 30.0E) SST: 20 C\\n'); }",
    "navtex": "() => { const a = app._funkAusgabe(); a.zeile('ZCZC SA12', {art: 'info', klartext: 'Sender S (Pinneberg) · Navigationswarnung · Nr. 12'}); a.zeichen('GERMAN BIGHT WEATHER FORECAST\\nWIND SW 5 TO 6\\n'); }",
    "psk31": "() => { const a = app._funkAusgabe(); a.zeichen('RSQ : 599 599\\nHi OM fine copy! QTH : GARWOLIN\\n'); }",
    "dcf77": "() => { const a = app._funkAusgabe(); a.zeile('DCF77: Sonntag, 06.12.2026, 03:30 MEZ – Abweichung der PC-Uhr: +0,1 s', {art: 'info', klartext: 'Gesendete Zeit (gesetzliche Zeit in Deutschland).'}); }",
    "drm": "() => { const a = app._funkAusgabe(); a.status({erkannt: true, text: 'RRI · gut', werte: ['18.5','16.0','92']}); a.zeile('Radio Romania Int. · xHE-AAC 16 kbit/s', {art: 'info', klartext: 'Sendername und Tonformat'}); }",
    "fax": "() => { const a = app._funkAusgabe(); const c = document.createElement('canvas'); c.width = 1809; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0,0,1809,400); g.strokeStyle = '#000'; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(i*45,0); g.lineTo(i*45+200,400); g.stroke(); } a.bild(c, 'Wetterkarte 03:30 UTC'); a.zeile('Wetterfax-Empfang beginnt: 120 Zeilen/min, IOC 576', {art: 'info'}); }",
    "sstv": "() => { const a = app._funkAusgabe(); const c = document.createElement('canvas'); c.width = 320; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0,0,320,256); gr.addColorStop(0,'#c33'); gr.addColorStop(1,'#33c'); g.fillStyle = gr; g.fillRect(0,0,320,256); a.bild(c, 'SSTV Scottie 1'); a.zeile('SSTV-Bild Scottie 1 empfangen', {art: 'info'}); }",
    "ft8": "() => { const a = app._funkAusgabe(); a.zeile('03:30:15 −12 dB +1,2 kHz CQ DL1ABC JN48', {art: 'ruf', klartext: 'Allgemeiner Anruf von DL1ABC (Deutschland), Locator JN48, ca. 310 km'}); a.karte([{lat: 48.5, lon: 9, text: 'DL1ABC', farbe: '#2ecc40', gross: true}, {lat: 40.4, lon: -3.7, text: 'EA4XYZ', farbe: '#ff851b'}]); }",
    "ft4": "() => { const a = app._funkAusgabe(); a.zeile('03:30:15 +4 dB +1,1 kHz DH2UAI G8CZW IO83', {art: 'ruf', klartext: 'G8CZW (England) antwortet DH2UAI, Locator IO83'}); a.karte([{lat: 53.5, lon: -2, text: 'G8CZW', farbe: '#2ecc40'}]); }",
    "wspr": "() => { const a = app._funkAusgabe(); a.zeile('03:30 −7 dB 14097,13 kHz SM7WDL JO76 23', {art: 'ruf', klartext: 'Bake SM7WDL (Schweden), 0,2 W'}); a.karte([{lat: 56.5, lon: 13.5, text: 'SM7WDL', farbe: '#2ecc40'}]); }",
    "ncdxf": "() => { const a = app._funkAusgabe(); a.zeile('14100 kHz · 03:30:10 · OH2B Finnland: gehört, 23 dB, bis 0,1 W', {art: 'ruf', klartext: 'Die Bake in Finnland war gut zu hören.'}); a.karte([{lat: 60.3, lon: 24.4, text: 'OH2B', farbe: '#2ecc40'}]); }",
}

HILFE = """() => {
  const fehlend = [];
  const sichtbar = el => { const r = el.getBoundingClientRect(); const st = getComputedStyle(el); return r.width > 2 && r.height > 2 && st.visibility !== 'hidden' && st.display !== 'none'; };
  for (const el of document.querySelectorAll('#morse button, #morse .auswahl-knopf, #morse label, #morse input, #verbindungs-hinweis button')) {
    if (!sichtbar(el) || el.closest('.leaflet-container')) continue;
    if (!el.closest('[data-hilfe]')) fehlend.push((el.id || el.className || el.tagName) + ' „' + (el.textContent || '').trim().slice(0, 20) + '“');
  }
  const a = document.querySelector('#morse-text:not(.versteckt)') || document.getElementById('funk-text');
  const b = [...document.querySelectorAll('#klartext-text, #funk-klartext, #funk-ansicht')].find(x => x.getBoundingClientRect().width > 0 && !x.classList.contains('versteckt'));
  let oben = 0;
  if (a && b) {   // nur wenn die Felder nebeneinander stehen (bei schmalen Fenstern stehen sie untereinander)
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const neben = (ra.right <= rb.left + 4 || rb.right <= ra.left + 4) && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 40;
    if (neben) oben = Math.abs(ra.top - rb.top);
  }
  return { fehlend, oben };
}"""

async def main():
    erg, fehler = {}, []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        seitenfehler = []; pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(2000)
        for (w, h) in GROESSEN:
            await pg.set_viewport_size({"width": w, "height": h}); await pg.wait_for_timeout(300)
            for zustand, js in list(FUELLEN.items()) + [("warnleiste", None)]:
                modus = "morse" if zustand == "warnleiste" else zustand
                await pg.evaluate(f"() => {{ const s = document.getElementById('auswertung-wahl'); s.value = '{modus}'; s.dispatchEvent(new Event('change')); }}")
                await pg.evaluate("() => app._hinweis(null)")
                if js: await pg.evaluate(js)
                if zustand == "warnleiste":
                    await pg.evaluate("() => app._hinweis('⚠ Der Empfänger trennt in 95 s, weil seit 28 Minuten nichts bedient wurde.', [['Ich höre noch zu', () => {}, 'Ich höre noch zu|Meldet dem Empfänger, dass du noch da bist.']])")
                await pg.mouse.move(2, 2); await pg.wait_for_timeout(900)
                await pg.add_style_tag(content="* { animation: none !important; transition: none !important; }")
                res = await pg.evaluate(KW.COLLECT)
                png = await pg.screenshot(full_page=True, type="png")
                img = Image.open(io.BytesIO(png)).convert("RGB")
                schlecht = []
                for t in res["texte"]:
                    if not t["c"] or t["w"] < 14: continue
                    bg = KW.hintergrund(img, t)
                    if not bg: continue
                    k = KW.kontrast(t["c"][:3], bg)
                    gross = t["fs"] >= 24 or (t["fs"] >= 18.6 and t["fw"] >= 700)
                    if k < (3.0 if gross else 4.5): schlecht.append(f'{t["n"]} „{t["t"]}“ {k:.1f}:1')
                hl = await pg.evaluate(HILFE)
                name = f"{zustand}@{w}"
                erg[name] = {"kontrast": schlecht, "ueberlauf": res["ueberlauf"], "verdeckt": res["verdeckt"], "hscroll": res["hscroll"], "ohne_hilfe": hl["fehlend"], "oben_px": hl["oben"]}
                n = len(schlecht) + len(res["ueberlauf"]) + len(res["verdeckt"]) + len(hl["fehlend"]) + (1 if res["hscroll"] else 0) + (1 if hl["oben"] > 0.5 else 0)
                print(f"{name:18} Kontrast {len(schlecht)} Überlauf {len(res['ueberlauf'])} Verdeckt {len(res['verdeckt'])} ohne Hilfe {len(hl['fehlend'])} bündig {hl['oben']:.1f}px", flush=True)
                if n: fehler.append(name)
                if w == 1920:
                    await pg.locator("#morse").screenshot(path=os.path.join(AUS, f"profi_{zustand}.jpg"), type="jpeg", quality=82)
                    if zustand in ("morse", "warnleiste"): img.save(os.path.join(AUS, f"profi_ganz_{zustand}.jpg"), quality=78)
        if SPRACHE == "en":   # englischer Modus: kein deutscher Text ohne Übersetzung
            rest = await pg.evaluate("[...window.SPRACHE_FEHLT]")
            print("Deutsch ohne Übersetzung:", rest[:20])
            if rest: fehler.append(f"{len(rest)} deutsche Texte ohne Übersetzung")
        await b.close()
    json.dump(erg, open(os.path.join(AUS, "ergebnis.json"), "w"), ensure_ascii=False, indent=1)
    print("Seitenfehler:", seitenfehler)
    print("ERGEBNIS:", "BESTANDEN" if not fehler and not seitenfehler else f"{len(fehler)} Zustände mit Befund: {fehler}")
    sys.exit(1 if fehler or seitenfehler else 0)

asyncio.run(main())
