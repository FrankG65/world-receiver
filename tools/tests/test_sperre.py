#!/usr/bin/env python3
"""Test (Wunsch des Auftraggebers 06.12.2026, 08:13): Erklärung der Rauschsperre direkt im S-Meter.
In allen Designs × 3 Fenstergrößen bei aktiver Rauschsperre: Zeile „Rauschsperre ab S… (… dBm)“ sichtbar, lesbar
(Kontrast am Bildschirmfoto ≥ 4,5 : 1), nicht abgeschnitten, nicht überlappend; das S-Meter (Skala) verschiebt sich
beim Ein-/Ausschalten der Sperre nicht. Bilder: tools/tests/ergebnis_sperre/.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_sperre.py; tools/tests/testserver.sh stop
"""
import asyncio, io, os, sys
from PIL import Image
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast_werkzeug as KW
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_sperre"); os.makedirs(AUS, exist_ok=True)

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        await pg.goto(f"http://localhost:8099/?lang={SPRACHE}"); await pg.wait_for_timeout(1500)
        ids = await pg.evaluate("DESIGNS.map(d => d.id)")
        await pg.evaluate("() => { app.verbunden = true; app.rssi = -77; app.rssiAnz = -77; }")
        for (w, h) in [(1366, 768), (1920, 1080), (2560, 1440)]:
            await pg.set_viewport_size({"width": w, "height": h})
            for nr, d in enumerate(ids, 1):
                await pg.select_option("#design-wahl", d); await pg.mouse.move(2, 2)
                await pg.evaluate("() => { const r = document.getElementById('rauschsperre'); r.value = 0; r.dispatchEvent(new Event('input')); }")
                await pg.wait_for_timeout(700)
                vorher = await pg.evaluate("(() => { const r = document.getElementById('smeter').getBoundingClientRect(); return [r.left, r.top, r.width]; })()")
                await pg.evaluate("() => { const r = document.getElementById('rauschsperre'); r.value = 24; r.dispatchEvent(new Event('input')); }")
                await pg.wait_for_timeout(350)
                m = await pg.evaluate("""(() => { const s = document.getElementById('smeter-sperre'), r = s.getBoundingClientRect(), blk = document.getElementById('smeter-block').getBoundingClientRect();
                  const c = document.getElementById('smeter').getBoundingClientRect(), t = document.getElementById('smeter-text').getBoundingClientRect();
                  const st = getComputedStyle(s); const m = st.color.match(/\\d+/g).map(Number);
                  return { text: s.textContent, x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, farbe: m, fs: parseFloat(st.fontSize),
                           abgeschnitten: s.scrollWidth > s.clientWidth + 2 || r.right > blk.right + 1 || r.left < blk.left - 1 || r.bottom > blk.bottom + 1,
                           // Überlappung ohne 3D-Drehung (Design Hologramm) aus der Layout-Lage bestimmen
                           ueberlappt: s.offsetTop < document.getElementById('smeter-text').offsetTop + document.getElementById('smeter-text').offsetHeight - 1 && s.offsetLeft < document.getElementById('smeter-text').offsetLeft + document.getElementById('smeter-text').offsetWidth,
                           eigenBg: (st.backgroundColor.match(/[\d.]+/g) || []).map(Number), canvas: [c.left, c.top, c.width] }; })()""")
                name = f"{nr:02d} {d} {w}"
                if not m["text"].startswith("Rauschsperre ab S"): fehler.append(f"{name}: Text fehlt ({m['text']!r})")
                if m["abgeschnitten"]: fehler.append(f"{name}: Zeile abgeschnitten/außerhalb")
                if m["ueberlappt"]: fehler.append(f"{name}: Zeile überlappt den Messwert")
                if any(abs(a - b_) > 0.6 for a, b_ in zip(vorher, m["canvas"])): fehler.append(f"{name}: S-Meter springt {vorher} -> {m['canvas']}")
                png = await pg.screenshot(full_page=True, type="png"); img = Image.open(io.BytesIO(png)).convert("RGB")
                t = {"x": m["x"], "y": m["y"], "w": m["w"], "h": m["h"], "innen": None}
                eb = m["eigenBg"]
                bg = tuple(eb[:3]) if len(eb) >= 3 and (len(eb) < 4 or eb[3] > 0.6) else KW.hintergrund(img, t)
                if bg:
                    k = KW.kontrast(tuple(m["farbe"][:3]), bg)
                    if k < 4.5: fehler.append(f"{name}: Kontrast {k:.1f}:1")
                if w == 1920:
                    await pg.locator("#smeter-block").screenshot(path=os.path.join(AUS, f"{nr:02d}_{d}.jpg"), type="jpeg", quality=82)
            print(w, "geprüft", flush=True)
        await b.close()
    for f in fehler: print("  ", f)
    print("ERGEBNIS:", "BESTANDEN" if not fehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler else 0)

asyncio.run(main())
