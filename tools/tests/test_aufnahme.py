#!/usr/bin/env python3
"""Ende-zu-Ende-Test mit echten bzw. künstlichen Aufnahmen: Ton -> Morse-Dekoder -> beide Spalten.
Prüft nach jedem Stück Ton, dass die neueste Zeile in beiden Spalten oben steht und die Reihenfolge streng absteigend ist.
Aufnahmen: tools/tests/aufnahmen/z_echt_7015.wav (DK0TE, 7015 kHz, CW, Dez. 2026), h_dl1abc.wav (künstlich, bekannter Text).
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_aufnahme.py; tools/tests/testserver.sh stop
"""
import asyncio, base64, glob, os, sys, wave
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__))

# Aufnahme nur einmal in den Browser laden (vorher bei jedem 2-s-Stück neu – bei langen Aufnahmen viel zu langsam)
LADEN = r"""(b64) => {
  const bin = atob(b64); const n = bin.length >> 1; const f = new Float32Array(n);
  for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2*i) | (bin.charCodeAt(2*i+1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; }
  window._ton = f; return n;
}"""
EINSPEISEN = r"""([_, rate, ab, bis]) => {
  const f = window._ton, n = f.length;
  for (let i = ab; i + 512 <= Math.min(n, bis); i += 512) app.morse.audio(f.subarray(i, i + 512), rate);
  return n;
}"""
PRUEF = """() => {
  const f = [];
  for (const [id, sel] of [['morse-text', '.m-zeile, .m-trenn'], ['klartext-text', '.kt-zeile, .m-trenn']]) {
    const z = [...document.getElementById(id).querySelectorAll(sel)].filter(e => !e.classList.contains('versteckt'));
    const n = z.map(e => +e.dataset.n), t = z.map(e => e.getBoundingClientRect().top);
    for (let i = 1; i < n.length; i++) { if (!(n[i] < n[i-1])) f.push(id + ' DOM'); if (!(t[i] > t[i-1])) f.push(id + ' Bildschirm'); }
    if (n.length && n[0] !== app._zeilenNr) f.push(id + ': oberste Zeile ist nicht die neueste');
  }
  return [...new Set(f)];
}"""

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(2500)
        # Morse-Aufnahmen: die beiden ursprünglichen und der CW-Messkorpus (andere Funkarten liegen ebenfalls in aufnahmen/)
        dateien = [os.path.join(HIER, "aufnahmen", n) for n in ("h_dl1abc.wav", "z_echt_7015.wav")] + sorted(glob.glob(os.path.join(HIER, "aufnahmen", "cw", "*.wav")))
        for fn in dateien:
            with wave.open(fn) as w:
                rate, roh = w.getframerate(), w.readframes(w.getnframes())
            b64 = base64.b64encode(roh).decode()
            await pg.evaluate(LADEN, b64)
            await pg.evaluate("() => { document.getElementById('morse-loeschen').click(); app.morse.an = true; app._morseNeu(); app.verbunden = true; app.st.mode = 'cw'; }")
            n = len(roh) // 2; schritt = rate * 2
            for ab in range(0, n, schritt):
                await pg.evaluate(EINSPEISEN, [0, rate, ab, ab + schritt])
                await pg.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
                fehler += [f"{os.path.basename(fn)} @{ab/rate:.0f}s: {x}" for x in await pg.evaluate(PRUEF)]
            text = await pg.evaluate("app._morseChronologisch()")
            zeilen = await pg.evaluate("document.querySelectorAll('#morse-text .m-zeile').length")
            print(os.path.basename(fn), f"{zeilen} Wortzeilen:", text.replace("\n", " | ")[:300], flush=True)
            await pg.locator("#morse").screenshot(path=os.path.join(HIER, "ergebnis_reihenfolge", "aufnahme_" + os.path.basename(fn)[:-4] + ".jpg"), type="jpeg", quality=85)
        await b.close()
    print("Fehler:", fehler[:5])
    print("ERGEBNIS:", "BESTANDEN" if not fehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler else 0)

asyncio.run(main())
