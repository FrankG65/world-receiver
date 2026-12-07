#!/usr/bin/env python3
"""Pflichttest: Jede neue Erkennung steht OBERHALB der vorherigen – in der Morse- UND der Klartext-Spalte.

Speist Wort für Wort (Zeichen für Zeichen) eine Folge von über 40 Wörtern mit Sendepause und
Frequenzwechsel ein und prüft nach JEDEM Zeichen und JEDEM Wort in allen Designs und drei Fenstergrößen:
  1. Das neueste Element ist in beiden Spalten das oberste (DOM und Bildschirmposition).
  2. Die Reihenfolge ist streng absteigend nach Entstehung (Zeilennummer) – im DOM und auf dem Bildschirm.
  3. Zu jeder Morsezeile gibt es die Klartext-Zeile mit derselben Nummer; stehen die Spalten
     nebeneinander, liegen beide auf gleicher Höhe.
  4. Die Spalten bleiben oben (scrollTop 0), solange der Nutzer nicht blättert.
  5. Nachträgliche Korrektur „U A 4 A N V“ -> UA4ANV ersetzt die Zeilen an Ort und Stelle.
  6. Kopieren liefert chronologischen Text (älteste zuerst).
Braucht keinen Empfänger (keine Internetverbindung zum KiwiSDR).

Aufruf:
  cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_reihenfolge.py; tools/tests/testserver.sh stop
Optional: Design-Kennungen als Argumente, z. B. ... test_reihenfolge.py truhe handy
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch

HIER = os.path.dirname(os.path.abspath(__file__))
AUS = os.path.join(HIER, "ergebnis_reihenfolge")
URL = f"http://localhost:8099/?lang={SPRACHE}"
GROESSEN = [(1366, 768), (1920, 1080), (2560, 1440)]
NUR = sys.argv[1:]

# (Wörter, Ereignis davor): None, "pause" (> 4 s Sendepause) oder ("freq", kHz, Betriebsart)
FOLGE = [
    ("CQ CQ DX DE U A 4 A N V UA4ANV K", None),
    ("UA4ANV DE OH3YR GM TNX FER CALL UR RST 579 579 HR QTH BERLIN", "pause"),
    ("NAME PETER HW? AR KN", None),
    ("CQ TEST DL1ABC 5NN TU 73GM <SK> EEEE", ("freq", 7012.5, "cw")),
]

# warten, bis der Browser zweimal neu gezeichnet hat (Zeilenhöhen werden im nächsten Bild angeglichen)
RAF = "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"

PRUEFEN = r"""(erwartet) => {
  const fehler = [];
  const sichtbar = el => !el.classList.contains('versteckt') && el.offsetParent !== null;
  const spalten = {};
  for (const [id, sel] of [['morse-text', '.m-zeile, .m-trenn'], ['klartext-text', '.kt-zeile, .m-trenn']]) {
    const box = document.getElementById(id);
    const zeilen = [...box.querySelectorAll(sel)].filter(sichtbar);
    spalten[id] = { box, zeilen };
    if (box.offsetParent === null) continue;   // Spalte ausgeblendet
    if (box.scrollTop > 1) fehler.push(id + ': nicht oben (scrollTop ' + box.scrollTop + ')');
    const n = zeilen.map(z => +z.dataset.n);
    for (let i = 1; i < n.length; i++) if (!(n[i] < n[i - 1])) { fehler.push(id + ': DOM-Reihenfolge falsch bei ' + n[i - 1] + ' -> ' + n[i]); break; }
    const tops = zeilen.map(z => z.getBoundingClientRect().top);
    for (let i = 1; i < tops.length; i++) if (!(tops[i] > tops[i - 1])) { fehler.push(id + ': Bildschirm-Reihenfolge falsch bei Zeile ' + n[i]); break; }
    if (n.length && n[0] !== erwartet.n) fehler.push(id + ': oberste Zeile ' + n[0] + ' statt ' + erwartet.n);
    // die oberste Zeile muss im sichtbaren Bereich der Spalte liegen
    if (zeilen.length) {
      const b = box.getBoundingClientRect(), z = zeilen[0].getBoundingClientRect();
      if (z.top < b.top - 1 || z.top > b.top + 60) fehler.push(id + ': oberste Zeile nicht sichtbar oben (Abstand ' + Math.round(z.top - b.top) + ' px)');
    }
  }
  const m = spalten['morse-text'].zeilen.filter(z => z.classList.contains('m-zeile'));
  if (!m.length || m[0].querySelector('.m-wort').textContent !== erwartet.wort) fehler.push('Morse: oberstes Wort „' + (m[0] && m[0].querySelector('.m-wort').textContent) + '“ statt „' + erwartet.wort + '“');
  if (erwartet.live !== m[0]?.classList.contains('m-live')) fehler.push('Morse: Live-Markierung falsch');
  const k = spalten['klartext-text'];
  if (k.box.offsetParent !== null) {
    const kn = new Set(k.zeilen.map(z => z.dataset.n));
    for (const z of m) if (!kn.has(z.dataset.n)) { fehler.push('Klartext-Zeile zu Morsezeile ' + z.dataset.n + ' fehlt'); break; }
    const a = document.getElementById('morse-text').getBoundingClientRect(), b = k.box.getBoundingClientRect();
    if ((a.right <= b.left + 4 || b.right <= a.left + 4) && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 40) {
      const kk = Object.fromEntries(k.zeilen.map(z => [z.dataset.n, z]));
      for (const z of m.slice(0, 25)) { const g = kk[z.dataset.n]; if (g && Math.abs(g.getBoundingClientRect().top - z.getBoundingClientRect().top) > 1.5) { fehler.push('Zeile ' + z.dataset.n + ' nicht auf gleicher Höhe (' + Math.round(z.getBoundingClientRect().top) + '/' + Math.round(g.getBoundingClientRect().top) + ')'); break; } }
    }
  }
  return fehler;
}"""


async def einspeisen(pg, pruefe_jedes_zeichen):
    """Speist die Folge ein und prüft. Liefert Fehlerliste."""
    fehler = []
    await pg.evaluate("() => { document.getElementById('morse-loeschen').click(); app._morseNeu(); app._morseLetztes = performance.now(); }")
    for woerter, ereignis in FOLGE:
        if ereignis == "pause":
            await pg.evaluate("() => { app._morseLetztes -= 5000; }")
        elif ereignis:
            _, khz, modus = ereignis
            await pg.evaluate(f"() => {{ app.st.freq = {khz}; app.st.mode = '{modus}'; app._morseNeu(); }}")
        for wort in woerter.split(" "):
            zeichen = [wort] if wort.startswith("<") else list(wort)
            for i, z in enumerate(zeichen):
                await pg.evaluate("z => app._morseText(z, {})", z)
                if pruefe_jedes_zeichen or i == len(zeichen) - 1:
                    await pg.evaluate(RAF)
                    n = await pg.evaluate("app._zeilenNr")
                    f = await pg.evaluate(PRUEFEN, {"n": n, "wort": "".join(zeichen[:i + 1]), "live": True})
                    fehler += [f"„{wort}“ Zeichen {i + 1} (live): {x}" for x in f]
            await pg.evaluate("app._morseText(' ', {})")
            await pg.evaluate(RAF)
            n = await pg.evaluate("app._zeilenNr")
            f = await pg.evaluate(PRUEFEN, {"n": n, "wort": wort, "live": False})
            fehler += [f"„{wort}“ fertig: {x}" for x in f]
    # Korrektur an Ort und Stelle: U A 4 A N V
    teil = await pg.evaluate("""() => [...document.querySelectorAll('#klartext-text .kt-zeile')].map(z => z.innerText.replace(/\\s+/g, ' ').trim())""")
    if not any("UA4ANV" in t and "Russland" in t for t in teil): fehler.append("Rufzeichen UA4ANV wurde nicht zusammengesetzt/übersetzt")
    if sum("gehört zu UA4ANV" in t for t in teil) < 5: fehler.append("Teilzeilen „↳ gehört zu UA4ANV“ fehlen")
    kopie = await pg.evaluate("app._morseChronologisch()")
    if not kopie.startswith(await pg.evaluate("app._abschnitte[0].kopf")) or "CQ CQ DX DE" not in kopie.split("\n")[1]:
        fehler.append("Kopieren ist nicht chronologisch")
    return fehler


async def main():
    os.makedirs(AUS, exist_ok=True)
    ergebnis = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        seitenfehler = []
        pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        ids = await pg.evaluate("DESIGNS.map(d => d.id)")
        erstes = True
        for nr, d in enumerate(ids, 1):
            if NUR and d not in NUR: continue
            for (w, h) in GROESSEN:
                await pg.set_viewport_size({"width": w, "height": h})
                await pg.select_option("#design-wahl", d); await pg.mouse.move(2, 2); await pg.wait_for_timeout(400)
                # beim ersten Durchlauf jedes einzelne Zeichen prüfen, sonst jedes Wort
                f = await einspeisen(pg, erstes or w == 1366)
                erstes = False
                # Blättern: Hinweis „▲ neue Meldungen“ muss erscheinen
                hinweis = await pg.evaluate("""async () => { const b = document.getElementById('morse-text'); b.scrollTop = 200; await new Promise(r => setTimeout(r, 50));
                    if (b.scrollTop < 30) return true;   // zu wenig Inhalt zum Blättern
                    app._morseText('X', {}); app._morseText(' ', {}); await new Promise(r => setTimeout(r, 50));
                    const ok = !b.querySelector('.neu-hinweis').classList.contains('versteckt');
                    b.querySelector('.neu-hinweis').click(); await new Promise(r => setTimeout(r, 50));
                    return ok && b.scrollTop === 0; }""")
                if not hinweis: f.append("Hinweis „▲ neue Meldungen“ fehlt oder springt nicht zurück")
                ergebnis[f"{d}@{w}"] = f
                print(f"{nr:2d} {d:10s} {w:5d}: {'OK' if not f else str(len(f)) + ' Fehler – ' + f[0]}", flush=True)
                if w == 1920:
                    await pg.evaluate("() => { document.getElementById('morse-text').scrollTop = 0; document.getElementById('klartext-text').scrollTop = 0; }")
                    await pg.wait_for_timeout(100)
                    await pg.locator("#morse").screenshot(path=os.path.join(AUS, f"{nr:02d}_{d}.jpg"), type="jpeg", quality=80)
        await b.close()
    ergebnis["_seitenfehler"] = seitenfehler
    with open(os.path.join(AUS, "ergebnis.json"), "w", encoding="utf-8") as fp:
        json.dump(ergebnis, fp, ensure_ascii=False, indent=1)
    gesamt = sum(len(v) for k, v in ergebnis.items() if not k.startswith("_"))
    print(f"Seitenfehler: {seitenfehler}")
    print("ERGEBNIS:", "BESTANDEN" if gesamt == 0 and not seitenfehler else f"{gesamt} Fehler")
    sys.exit(0 if gesamt == 0 and not seitenfehler else 1)


asyncio.run(main())
