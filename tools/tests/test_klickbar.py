#!/usr/bin/env python3
"""Dauertest „anklickbar“ (06.12.2026, erweitert 08.12.2026).

Teil A – Fußzeile der Randleiste: „Auto“, „Kopieren“, „Löschen“, „Klartext“, „Störungen aus“ müssen sichtbar und anklickbar sein.
  (Anlass: in Design 27 „Smartphone-App“ und bei 1366 × 768 in Design 9 und 15 lag das Ausgabefeld über den Knöpfen; behoben in 1.5.8.)
Teil B – ALLE sichtbaren Bedienelemente der Oberfläche (Knöpfe, Schieberegler, Schalter, Auswahllisten, Speicherplätze, Bandtasten …):
  Jedes wird in die Mitte des Fensters gerollt und per elementFromPoint geprüft, ob an seiner Mitte wirklich es selbst liegt.
Prüfung in allen Designs und fünf Fenstergrößen (Handy 390 × 844, 1366 × 768, 1600 × 900, 1920 × 1080, 2560 × 1440).
Die Randleiste wird vorher auf „Morse (CW) mit Klartext“ gestellt (die Testeinstellungen können von einem anderen Test
noch eine andere Funkart enthalten – dann sind „Auto“ und „Störungen aus“ absichtlich ausgeblendet).
Bilder der Problemfälle (mit rotem Rahmen um das verdeckte Element): tools/tests/ergebnis_klickbar/
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_klickbar.py; tools/tests/testserver.sh stop
Optional: Design-Kennungen als Argumente, z. B. ... test_klickbar.py handy rack
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = os.environ.get("TEST_SPRACHE", "de")
HIER = os.path.dirname(os.path.abspath(__file__))
AUS = os.path.join(HIER, "ergebnis_klickbar")
GROESSEN = [(390, 844), (1366, 768), (1600, 900), (1920, 1080), (2560, 1440)]
NUR = sys.argv[1:]

MORSE = """() => { if (app.funk) { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); } }"""

# Teil A: feste Liste
PRUEF_A = """(ids) => ids.map(id => { const e = document.getElementById(id); if (!e) return id + ': fehlt';
  const t = e.closest('label') || e; t.scrollIntoView({block: 'center'}); const b = t.getBoundingClientRect();
  if (b.width < 4 || b.height < 4) return id + ': unsichtbar';
  const x = document.elementFromPoint(b.left + Math.min(b.width / 2, 12), b.top + b.height / 2);
  return x && (t.contains(x) || x.contains(t)) ? null : id + ': verdeckt von ' + (x ? (x.id || x.className || x.tagName) : '-'); }).filter(Boolean)"""

# Teil B: alle sichtbaren Bedienelemente außerhalb der (geschlossenen) Dialoge
PRUEF_B = """() => {
  const sel = 'button, input[type=range], label.schalter, .auswahl-knopf, .tab, #frequenz, #knopf';
  const name = e => e.id || (e.getAttribute('data-hilfe') || '').split('|')[0] || (e.textContent || '').trim().slice(0, 20) || e.className;
  const fehler = [];
  const alle = [...document.querySelectorAll(sel)].filter(e => !e.closest('.dialog, .tooltip, .auswahl-liste, .versteckt'));
  for (const e of alle) {
    if (e.matches('label.schalter input, .auswahl-nativ')) continue;
    if (e.closest('label.schalter') && e !== e.closest('label.schalter')) continue;
    const st = getComputedStyle(e);
    if (st.visibility === 'hidden' || st.display === 'none' || e.offsetParent === null && st.position !== 'fixed') continue;
    let b = e.getBoundingClientRect();
    if (b.width < 4 || b.height < 4) continue;           // absichtlich unsichtbar
    e.scrollIntoView({block: 'center', inline: 'center'});
    b = e.getBoundingClientRect();
    const px = b.left + b.width / 2, py = b.top + b.height / 2;
    if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) { fehler.push({n: name(e), w: 'außerhalb des Fensters'}); continue; }
    const x = document.elementFromPoint(px, py);
    if (!(x && (e.contains(x) || x.contains(e) || (e.tagName === 'LABEL' && e.control === x)))) {
      e.setAttribute('data-test-verdeckt', '1');
      fehler.push({n: name(e), w: 'verdeckt von ' + (x ? (x.id || String(x.className) || x.tagName) : '-')});
    }
  }
  return {anzahl: alle.length, fehler};
}"""

async def main():
    os.makedirs(AUS, exist_ok=True)
    for f in os.listdir(AUS):
        if f.endswith(".png"): os.remove(os.path.join(AUS, f))
    fehler, faelle, gesamt = [], 0, 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page()
        seitenfehler = []
        pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        await pg.goto(f"http://localhost:8099/?lang={SPRACHE}"); await pg.wait_for_timeout(1500)
        await pg.evaluate(MORSE); await pg.wait_for_timeout(300)
        ids = [d for d in await pg.evaluate("DESIGNS.map(d => d.id)") if not NUR or d in NUR]
        elemente = await pg.evaluate("['morse-auto','morse-kopieren','morse-loeschen', ...[...document.querySelectorAll('#morse .fuss-klartext input, #morse .fuss-stoer input')].map(e => e.id).filter(Boolean)]")
        for (w, h) in GROESSEN:
            await pg.set_viewport_size({"width": w, "height": h})
            for d in ids:
                await pg.goto(f"http://localhost:8099/?design={d}&lang={SPRACHE}"); await pg.wait_for_timeout(700)
                await pg.evaluate(MORSE); await pg.wait_for_timeout(150)
                faelle += 1
                ra = await pg.evaluate(PRUEF_A, elemente)
                rb = await pg.evaluate(PRUEF_B)
                gesamt += rb["anzahl"]
                probleme = ra + [f"{x['n']}: {x['w']}" for x in rb["fehler"]]
                if probleme:
                    fehler.append(f"{d}@{w}x{h}: {probleme}"); print(f"{d}@{w}x{h}: {probleme}", flush=True)
                    await pg.evaluate("() => { document.querySelectorAll('[data-test-verdeckt]').forEach(e => e.style.outline = '3px solid red'); const e = document.querySelector('[data-test-verdeckt]'); if (e) e.scrollIntoView({block: 'center'}); }")
                    await pg.screenshot(path=os.path.join(AUS, f"{d}_{w}x{h}.png"))
        await b.close()
    print(f"{faelle} Fälle (Designs × Fenstergrößen), {gesamt} Elementprüfungen, Fußzeilen-Elemente: {elemente}")
    print("Seitenfehler:", seitenfehler[:3])
    print("ERGEBNIS:", "BESTANDEN" if not fehler and not seitenfehler else f"{len(fehler)} Fälle mit Fehlern")
    sys.exit(1 if fehler or seitenfehler else 0)

asyncio.run(main())
