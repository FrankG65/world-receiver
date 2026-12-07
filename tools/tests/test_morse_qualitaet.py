#!/usr/bin/env python3
"""Messung der Morse-Erkennung (Auftrag des Auftraggebers 06.12.2026: weniger „unleserlich / Störung“, „vermutlich Lesefehler“).

1) Künstliche Aufnahmen mit bekanntem Text (tools/tests/aufnahmen/morse_kuenstlich/, soll.json):
   Zeichenfehlerrate (CER) gegen den Solltext. Rauschen ohne Morse darf keinen Text erzeugen.
2) Echte Aufnahmen (tools/tests/aufnahmen/cw/*.wav und z_echt_7015.wav, breites Filter wie beim Hören in USB/LSB):
   Anteile der Klartext-Einordnung je Wort: übersetzt (Abkürzung, Q-Gruppe, Rufzeichen, Zahl, Wort, Kennung),
   vermutet, unbekanntes Wort, Lesefehler, Störung.
3) Echte Aufnahmen OHNE Morse (WSPR, FT8, RTTY, PSK31, SSTV): hier darf KEIN Text entstehen (Fehlalarm-Test).
Neue künstliche Fälle (mehrere Signale, Träger, Handtastung, Schwund) erzeugt tools/tests/morse_kuenstlich_bauen.py.
Ergebnis als Tabelle und tools/tests/ergebnis_morse/messung_<name>.json (Name = 1. Argument, z. B. vorher/nachher).
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_morse_qualitaet.py nachher; tools/tests/testserver.sh stop
Vergleich mit einem anderen Stand: Umgebungsvariablen MORSE_JS bzw. KLARTEXT_JS = Pfad zu einer anderen morse.js/klartext.js
(z. B. MORSE_JS=tools/tests/ergebnis_morse/morse_vorher.js) – der Browser bekommt dann diese Datei statt der aktuellen.
"""
import asyncio, base64, glob, json, os, sys, wave
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HIER, "aufnahmen")
AUS = os.path.join(HIER, "ergebnis_morse"); os.makedirs(AUS, exist_ok=True)
NAME = sys.argv[1] if len(sys.argv) > 1 else "messung"

DEKODIEREN = r"""async ([b64, rate]) => {
  const bin = atob(b64); const n = bin.length >> 1; const f = new Float32Array(n);
  for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2*i) | (bin.charCodeAt(2*i+1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; }
  let text = ""; const d = new MorseDekoder({ onText: z => text += z, onStatus: () => {} });
  d.an = true;
  for (let i = 0; i + 512 <= n; i += 512) d.audio(f.subarray(i, i + 512), rate);
  const woerter = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const erg = woerter.length ? klartextJeWort(woerter) : [];
  const zaehl = { uebersetzt: 0, vermutet: 0, wort: 0, lesefehler: 0, stoer: 0, teil: 0 };
  for (const r of erg) {
    if (r.teilVon) { zaehl.teil++; continue; }
    for (const e of r.eintraege) {
      const a = ["abk", "q", "ruf", "zahl", "kennung", "uebersetzt"].includes(e.art) ? "uebersetzt" : e.art;
      zaehl[a] = (zaehl[a] || 0) + 1;
    }
  }
  return { text, zaehl };
}"""

def cer(soll, ist):
    a, b = soll.replace(" ", ""), ist.replace(" ", "")
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[len(b)] / max(1, len(a))

def lesen(fn):
    with wave.open(fn) as w:
        return w.getframerate(), w.readframes(w.getnframes())

async def main():
    soll = json.load(open(os.path.join(A, "morse_kuenstlich", "soll.json")))
    ergebnis = {"kuenstlich": {}, "echt": {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page()
        for var, muster in (("MORSE_JS", "**/morse.js*"), ("KLARTEXT_JS", "**/klartext.js*")):
            if os.environ.get(var):
                def liefernMit(inhalt):   # eigene Funktion je Datei (Playwright übergibt dem Handler route und request)
                    async def liefern(route):
                        await route.fulfill(body=inhalt, headers={"content-type": "application/javascript; charset=utf-8"})
                    return liefern
                await pg.route(muster, liefernMit(open(os.environ[var], encoding="utf-8").read()))
                print(f"{var} = {os.environ[var]}")
        await pg.goto(f"http://localhost:8099/?lang={SPRACHE}"); await pg.wait_for_function("window.EN_DE !== undefined", timeout=15000)
        print(f"{'künstlich':28s} {'CER':>6s}  Text")
        for fn in sorted(glob.glob(os.path.join(A, "morse_kuenstlich", "*.wav"))):
            k = os.path.basename(fn)[:-4]; rate, roh = lesen(fn)
            r = await pg.evaluate(DEKODIEREN, [base64.b64encode(roh).decode(), rate])
            ist = r["text"].strip()
            c = cer(soll[k], ist) if k in soll else None
            ergebnis["kuenstlich"][k] = {"cer": c, "text": ist}
            if k in soll and not soll[k]:   # Solltext leer: Anzahl falscher Zeichen statt Fehlerrate
                print(f"{k:28s} {len(ist.replace(' ', '')):4d} Z.  {ist[:70]}", flush=True)
            else:
                print(f"{k:28s} {c*100 if c is not None else 0:5.1f}%  {ist[:70]}", flush=True)
        print(f"\n{'echt':28s} {'Wörter':>6s} {'übers.':>7s} {'verm.':>6s} {'unbek.':>6s} {'Lesef.':>6s} {'Störg.':>6s}")
        dateien = sorted(glob.glob(os.path.join(A, "cw", "*.wav"))) + [os.path.join(A, "z_echt_7015.wav")]
        summe = {}
        for fn in dateien:
            if not os.path.exists(fn): continue
            k = os.path.basename(fn)[:-4]; rate, roh = lesen(fn)
            r = await pg.evaluate(DEKODIEREN, [base64.b64encode(roh).decode(), rate])
            z = r["zaehl"]; n = sum(z.values()) or 1
            for a, v in z.items(): summe[a] = summe.get(a, 0) + v
            ergebnis["echt"][k] = {"zaehl": z, "text": r["text"][:3000]}
            pc = lambda a: 100 * z.get(a, 0) / n
            print(f"{k:28s} {n:6d} {pc('uebersetzt') + pc('teil'):6.0f}% {pc('vermutet'):5.0f}% {pc('wort'):5.0f}% {pc('lesefehler'):5.0f}% {pc('stoer'):5.0f}%", flush=True)
        n = sum(summe.values()) or 1
        pc = lambda a: 100 * summe.get(a, 0) / n
        print(f"{'SUMME':28s} {n:6d} {pc('uebersetzt') + pc('teil'):6.0f}% {pc('vermutet'):5.0f}% {pc('wort'):5.0f}% {pc('lesefehler'):5.0f}% {pc('stoer'):5.0f}%")
        print(f"{'(Anzahl Einträge)':28s} {n:6d} {summe.get('uebersetzt', 0) + summe.get('teil', 0):7d} {summe.get('vermutet', 0):6d} {summe.get('wort', 0):6d} {summe.get('lesefehler', 0):6d} {summe.get('stoer', 0):6d}")
        ergebnis["summe"] = summe
        # Fehlalarm-Test: echte Aufnahmen ohne Morse
        print(f"\n{'kein Morse (Fehlalarm)':28s} {'Zeichen':>7s}  Text")
        ergebnis["kein_morse"] = {}
        for k in ["wspr_14095", "ft8_14074", "rtty_dwd_7646", "psk31_14070", "sstv_14230"]:
            fn = os.path.join(A, k + ".wav")
            if not os.path.exists(fn): continue
            rate, roh = lesen(fn)
            r = await pg.evaluate(DEKODIEREN, [base64.b64encode(roh).decode(), rate])
            ist = r["text"].strip()
            ergebnis["kein_morse"][k] = {"zeichen": len(ist.replace(" ", "")), "text": ist[:500]}
            print(f"{k:28s} {len(ist.replace(' ', '')):7d}  {ist[:70]}", flush=True)
        await b.close()
    json.dump(ergebnis, open(os.path.join(AUS, f"messung_{NAME}.json"), "w"), ensure_ascii=False, indent=1)

asyncio.run(main())
