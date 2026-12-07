#!/usr/bin/env python3
# Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/test_fax_sstv.py [--schnell]
"""Dauerhafter Test der Bild-Dekoder Wetterfax (dek_fax.js) und SSTV (dek_sstv.js).

Erzeugt künstliche Signale (Testbilder mit Rauschen und Abtastraten-Abweichung), lässt die Dekoder in Chrome
(Playwright, Testseite tools/tests/fax_sstv/testseite.html) laufen und vergleicht die Ergebnisbilder mit den
Vorlagen (Korrelation, PSNR, Schräglauf). Dazu Fehlalarm-Tests (Rauschen, Sprache, fremde Signale).
Liegen echte Aufnahmen in tools/tests/aufnahmen/ (fax_dwd_7880.wav, sstv_14230.wav), werden sie ebenfalls
dekodiert und die Bilder als JPG in tools/tests/fax_sstv/ abgelegt (ohne Bewertung, nur zur Ansicht).
Endet mit „ERGEBNIS: BESTANDEN“ oder einer Fehlerliste.
"""
import os, sys, time
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, "fax_sstv"))
from werkzeug import (Browser, wetterkarte, fax_signal, sstv_signal, SSTV_MODI, SSTV_NAMEN, testfoto, sprache,
                      rauschen, vergleich, schraege, wav_lesen)  # noqa: E402

AUSGABE = os.path.join(HIER, "fax_sstv")
SCHNELL = "--schnell" in sys.argv
fehler = []


def pruefe(bed, text):
    print(("  ok    " if bed else "  FEHLER ") + text)
    if not bed:
        fehler.append(text)


def vergleich_versetzt(dek, orig, max_dy=None):
    """Für von Hand gestartete Bilder: beste senkrechte Verschiebung suchen (Bild beginnt mitten in der Vorlage)."""
    from PIL import Image
    o = np.asarray(orig, dtype=np.float64)
    if o.max() <= 1:
        o = o * 255
    if o.ndim == 3:
        o = o.mean(2)
    d = np.asarray(dek.convert("L").resize((o.shape[1], dek.height), Image.BILINEAR), dtype=np.float64)
    best = (-1, 0, 0)
    for dy in range(0, o.shape[0] - 20):
        n = min(d.shape[0], o.shape[0] - dy) - 5
        if n < 20:
            break
        a = d[:n] - d[:n].mean(); b = o[dy:dy + n] - o[dy:dy + n].mean()
        # zusätzlich zyklische waagerechte Verschiebung (Fax ohne Phasing)
        A = np.fft.rfft(a, axis=1); Bf = np.fft.rfft(b, axis=1)
        kk = np.fft.irfft((A * np.conj(Bf)).sum(0), o.shape[1])
        dx = int(np.argmax(kk))
        k = kk[dx] / np.sqrt((a * a).sum() * (b * b).sum() + 1e-9)
        if k > best[0]:
            best = (float(k), dy, dx)
    return best


def zeilen_mit(e, wort):
    return [z[1] for z in e["zeilen"] if wort in z[1]]


def tempo(e, name):
    faktor = e["sekunden"] * 1000 / max(1, e["rechenzeit"])
    pruefe(faktor > 20, f"{name}: Rechenzeit {e['rechenzeit']:.0f} ms für {e['sekunden']:.0f} s Ton ({faktor:.0f}× schneller als Echtzeit)")
    pruefe(e["maxBlock"] < 30, f"{name}: längste Rechenzeit je 512er-Block {e['maxBlock']:.1f} ms (< 30 ms, kein Ruckeln)")
    pruefe(e["statusZuOft"] == 0, f"{name}: Status höchstens 4×/s ({e['statusAnz']} Meldungen)")
    pruefe(not e["fehler"], f"{name}: keine JavaScript-Fehler {e['fehler'][:2]}")


# ====================================================================== Wetterfax
def test_fax(b):
    print("\n== Wetterfax ==")
    karte = wetterkarte(hoehe=300 if not SCHNELL else 120)

    # 1) Normalfall: Startton, Phasing (weißer Strich), +50 ppm, 12 dB
    e = b.lauf("fax", fax_signal(karte, ppm=50, snr_db=12))
    tempo(e, "Fax Normalfall")
    pruefe(len(e["bilder"]) == 1, f"Fax Normalfall: genau ein Bild ({len(e['bilder'])})")
    pruefe(any("Startton erkannt (IOC 576)" in z for z in zeilen_mit(e, "Startton")), "Fax: Startton erkannt")
    start = zeilen_mit(e, "Empfang beginnt")
    ppm = None
    if start and "ppm aus dem Phasing" in start[0]:
        ppm = int(start[0].split("Schrägkorrektur ")[1].split(" ppm")[0].replace("+", ""))
    pruefe(ppm is not None and abs(ppm - 50) <= 5, f"Fax: Abtastraten-Abweichung aus Phasing gemessen: {ppm} ppm (soll 50)")
    pruefe(bool(zeilen_mit(e, "Wetterkarte fertig")), "Fax: Meldung „Wetterkarte fertig“ nach Stoppton")
    if e["bilder"]:
        im = e["bilder"][0]
        im.convert("L").save(os.path.join(AUSGABE, "kuenstlich_fax.jpg"), quality=85)
        k, p = vergleich(im, karte[:im.height])
        o, u = schraege(im, karte)
        pruefe(abs(im.height - karte.shape[0]) <= 2, f"Fax: Bildhöhe {im.height} (soll {karte.shape[0]})")
        pruefe(im.width == 1809, f"Fax: Bildbreite {im.width} (soll 1809)")
        pruefe(k > 0.9, f"Fax: Korrelation {k:.3f} (> 0,9), PSNR {p:.1f} dB")
        pruefe(abs(o) <= 2 and abs(u) <= 2, f"Fax: Ausrichtung oben {o} px, unten {u} px (Schräglauf korrigiert)")

    # 2) −60 ppm, schwarzer Strich im Phasing, nur 8 dB
    e = b.lauf("fax", fax_signal(karte, ppm=-60, snr_db=8, strich_weiss=False, seed=2))
    if e["bilder"]:
        im = e["bilder"][0]; k, p = vergleich(im, karte[:im.height]); o, u = schraege(im, karte)
        pruefe(k > 0.85 and abs(o - u) <= 2, f"Fax −60 ppm, 8 dB, dunkler Strich: Korrelation {k:.3f}, PSNR {p:.1f} dB, Schräglauf {u - o} px")
    else:
        pruefe(False, "Fax −60 ppm, 8 dB: kein Bild")

    # 3) IOC 288 (Startton 675 Hz) -> halbe Breite automatisch
    e = b.lauf("fax", fax_signal(karte[:120, ::2], ioc=288, ppm=-20, snr_db=15))
    pruefe(len(e["bilder"]) == 1 and e["bilder"][0].width == 904, f"Fax IOC 288 automatisch: Breite {[i.width for i in e['bilder']]} (soll 904)")
    if e["bilder"]:
        k, _ = vergleich(e["bilder"][0], karte[:e["bilder"][0].height, ::2])
        pruefe(k > 0.9, f"Fax IOC 288: Korrelation {k:.3f}")

    # 4) verkleinerte Breite und 60 Zeilen/min automatisch erkannt
    e = b.lauf("fax", fax_signal(karte[:60], lpm=60, ppm=30, snr_db=15), optionen={"lpm": "auto", "breite": "1200"})
    pruefe(len(e["bilder"]) == 1 and e["bilder"][0].width == 1200 and bool(zeilen_mit(e, "60 Zeilen/min")),
           f"Fax 60 Z/min automatisch, Breite 1200: {[i.size for i in e['bilder']]}")

    # 5) mitten in die Karte geschaltet: automatisch -> kein Bild; „sofort beginnen“ mit eingestellter Korrektur -> Bild
    x = fax_signal(karte, ppm=-50, snr_db=15)[int(55 * 12000):]
    e = b.lauf("fax", x)
    pruefe(len(e["bilder"]) == 0, f"Fax mitten hinein, automatisch: kein Bild ({len(e['bilder'])})")
    e = b.lauf("fax", x, optionen={"start": "sofort", "abgleich": "-50"})
    if e["bilder"]:
        im = e["bilder"][0]
        k, dy, dx = vergleich_versetzt(im, karte)
        pruefe(k > 0.85, f"Fax „sofort beginnen“ (−50 ppm eingestellt): Korrelation {k:.3f} bei Versatz {dy} Zeilen / {dx} px")
    else:
        pruefe(False, "Fax „sofort beginnen“: kein Bild")

    # 5b) „sofort beginnen“ mit automatischer Schrägkorrektur aus dem Bildinhalt (KiwiSDR typisch −82 ppm)
    if not SCHNELL:
        x = fax_signal(wetterkarte(hoehe=400), ppm=-82, snr_db=12)[int(50 * 12000):]
        e = b.lauf("fax", x, optionen={"start": "sofort"})
        if e["bilder"]:
            im = e["bilder"][0]
            k, dy, dx = vergleich_versetzt(im, wetterkarte(hoehe=400))
            o = np.asarray(im.convert("L"), float)
            ref = np.roll(wetterkarte(hoehe=400)[dy:dy + im.height], dx, axis=1) * 255
            from werkzeug import versatz
            vo, vu = versatz(o[5:35], ref[5:35], 100), versatz(o[-35:-5], ref[-35:-5], 100)
            msg = zeilen_mit(e, "Wetterkarte fertig")
            pruefe(k > 0.85 and abs(vo - vu) <= 2 and bool(msg) and "aus dem Bild" in msg[0],
                   f"Fax „sofort“ −82 ppm, Schräge aus dem Bildinhalt: Korrelation {k:.3f}, Schräglauf {vu - vo} px – {msg[:1]}")
        else:
            pruefe(False, "Fax „sofort“ mit Bild-Schrägkorrektur: kein Bild")

    # 6) Fehlalarm: Rauschen, Sprache, SSTV-Signal
    for name, sig in (("Rauschen", rauschen(120)), ("Sprache", sprache(90)),
                      ("SSTV-Signal", sstv_signal("S1", testfoto(320, 256), snr_db=20))):
        e = b.lauf("fax", sig)
        pruefe(len(e["bilder"]) == 0, f"Fax Fehlalarm {name}: kein Bild ({len(e['bilder'])})")


# ====================================================================== SSTV
def test_sstv(b):
    print("\n== SSTV ==")
    modi = ["M1", "M2", "S1", "S2", "SDX", "R36", "R72", "PD90", "PD120", "PD180"]
    if SCHNELL:
        modi = ["M1", "S1", "R36", "PD120"]
    grenze = {"R36": 0.8, "M2": 0.85, "S2": 0.85, "R72": 0.85, "PD90": 0.85, "PD120": 0.8, "PD180": 0.85}
    ppms = [-120, 80, -50, 50, -80, 120, -30, 100, -100, 60]
    kacheln = []
    for i, m in enumerate(modi):
        code, M = SSTV_MODI[m]
        foto = testfoto(M["W"], M["H"])
        ppm = ppms[i % len(ppms)]
        e = b.lauf("sstv", sstv_signal(m, foto, ppm=ppm, snr_db=20, seed=10 + i))
        if i == 0:
            tempo(e, "SSTV " + m)
        name = SSTV_NAMEN[m]
        ok = len(e["bilder"]) == 1 and bool(zeilen_mit(e, f"SSTV-Bild {name} empfangen"))
        pruefe(ok, f"SSTV {name}: VIS erkannt, ein Bild, Meldung ({len(e['bilder'])} Bilder; {[z[1] for z in e['zeilen']][-1:]})")
        if e["bilder"]:
            im = e["bilder"][0]
            k, p = vergleich(im, foto)
            o, u = schraege(im, foto)
            pruefe(k > grenze.get(m, 0.9) and abs(o - u) <= 1 and im.size == (M["W"], M["H"]),
                   f"SSTV {name} ({ppm:+d} ppm, 20 dB): Korrelation {k:.3f}, PSNR {p:.1f} dB, Schräglauf {u - o} px, Größe {im.size}")
            kacheln.append(im.resize((320, 256)))
    if kacheln:
        from PIL import Image
        sp = 5
        g = Image.new("RGB", (320 * sp, 256 * ((len(kacheln) + sp - 1) // sp)))
        for j, im in enumerate(kacheln):
            g.paste(im, (320 * (j % sp), 256 * (j // sp)))
        g.save(os.path.join(AUSGABE, "kuenstlich_sstv_alle.jpg"), quality=85)

    # schwaches Signal (10 dB): Bild muss trotzdem kommen und erkennbar sein
    foto = testfoto(320, 256)
    e = b.lauf("sstv", sstv_signal("M1", foto, ppm=-40, snr_db=10, seed=3))
    k = vergleich(e["bilder"][0], foto)[0] if e["bilder"] else 0
    pruefe(len(e["bilder"]) == 1 and k > 0.6, f"SSTV Martin 1 bei 10 dB: Korrelation {k:.3f}")

    # „sofort beginnen“ mitten im Bild, Verfahren aus dem Zeilentakt
    x = sstv_signal("S1", foto, ppm=-70, snr_db=20)[int(30 * 12000):]
    e = b.lauf("sstv", x)
    pruefe(len(e["bilder"]) == 0, f"SSTV mitten hinein, automatisch: kein Bild ({len(e['bilder'])})")
    e = b.lauf("sstv", x, optionen={"start": "sofort"})
    if e["bilder"]:
        k, dy, dx = vergleich_versetzt(e["bilder"][0], foto)
        pruefe(k > 0.85 and "Scottie 1" in e["titel"][0] and dx in (0, 1, 319),
               f"SSTV „sofort beginnen“: {e['titel'][0]}, Korrelation {k:.3f} (Versatz {dy} Zeilen, {dx} px)")
    else:
        pruefe(False, "SSTV „sofort beginnen“: kein Bild")

    # zwei Bilder nacheinander
    f2 = testfoto(320, 240)
    x = np.concatenate([sstv_signal("R36", f2, snr_db=20, seed=4), sstv_signal("M2", foto, snr_db=20, seed=5)])
    e = b.lauf("sstv", x)
    pruefe([t.split(" ")[1] + " " + t.split(" ")[2] for t in e["titel"]] == ["Robot 36", "Martin 2"],
           f"SSTV zwei Bilder nacheinander: {e['titel']}")

    # Fehlalarm
    for name, sig in (("Rauschen", rauschen(150)), ("Sprache", sprache(120)),
                      ("Wetterfax", fax_signal(wetterkarte(hoehe=200)[:60], snr_db=15))):
        e = b.lauf("sstv", sig)
        pruefe(len(e["bilder"]) == 0, f"SSTV Fehlalarm {name}: kein Bild ({len(e['bilder'])})")


# ====================================================================== echte Aufnahmen
def echte_aufnahmen(b):
    """Echte Aufnahmen dekodieren: automatisch und (Fax) zusätzlich mit „sofort beginnen“, da man oft mitten in
    eine Karte schaltet. Bilder: tools/tests/fax_sstv/echt_<datei>_<auto|sofort>_<n>.jpg"""
    ordner = os.path.join(HIER, "aufnahmen")
    for datei, funkart in (("fax_dwd_7880.wav", "fax"), ("sstv_14230.wav", "sstv")):
        pfad = os.path.join(ordner, datei)
        if not os.path.exists(pfad) or os.path.getsize(pfad) < 100000:
            print(f"\n(echte Aufnahme {datei} fehlt – übersprungen)")
            continue
        x, fs = wav_lesen(pfad)
        rate = fs
        txt = pfad + ".txt"
        if os.path.exists(txt):   # genaue Abtastrate aus der Begleitdatei (wie sie der Server meldet)
            for z in open(txt, encoding="utf-8"):
                if "Abtastrate" in z:
                    rate = float(z.split("Abtastrate")[1].strip())
        laeufe = [("auto", {})] + ([("sofort", {"start": "sofort"})] if funkart == "fax" else [])
        for art, opt in laeufe:
            print(f"\n== echte Aufnahme {datei} ({len(x) / fs:.0f} s, Rate {rate} Hz), Start {art} ==")
            e = b.lauf(funkart, x, rate=rate, optionen=opt, stoppen=True)
            for z in e["zeilen"]:
                print(f"   {z[0]:7.1f} s  {z[1]}")
            for j, im in enumerate(e["bilder"]):
                ziel = os.path.join(AUSGABE, f"echt_{datei[:-4]}_{art}_{j + 1}.jpg")
                im.save(ziel, quality=88)
                print(f"   Bild {j + 1}: {im.size} -> {ziel}")
            if not e["bilder"]:
                print("   kein Bild erkannt")
            pruefe(not e["fehler"], f"echte Aufnahme {datei} ({art}): keine JavaScript-Fehler")
            pruefe(e["maxBlock"] < 30, f"echte Aufnahme {datei} ({art}): längster Block {e['maxBlock']:.1f} ms")


def fehlalarm_echt(b):
    """Andere echte Aufnahmen (RTTY, FT8, PSK31, WSPR, Morse …) dürfen kein Bild erzeugen."""
    import glob
    dateien = [p for p in sorted(glob.glob(os.path.join(HIER, "aufnahmen", "*.wav")))
               if not os.path.basename(p).startswith(("fax_", "sstv_")) and os.path.getsize(p) > 100000]
    if not dateien:
        return
    print("\n== Fehlalarm mit anderen echten Aufnahmen ==")
    for p in dateien:
        x, fs = wav_lesen(p)
        for fa in ("fax", "sstv"):
            e = b.lauf(fa, x, rate=fs)
            pruefe(len(e["bilder"]) == 0, f"{fa}: {os.path.basename(p)} ({len(x) / fs:.0f} s) erzeugt kein Bild ({len(e['bilder'])})")


def main():
    t0 = time.time()
    b = Browser()
    try:
        test_fax(b)
        test_sstv(b)
        if "--ohne-echt" not in sys.argv:
            fehlalarm_echt(b)
            echte_aufnahmen(b)
    finally:
        b.schliessen()
    print(f"\nDauer {time.time() - t0:.0f} s")
    if fehler:
        print("ERGEBNIS: FEHLER")
        for f in fehler:
            print("  - " + f)
        sys.exit(1)
    print("ERGEBNIS: BESTANDEN")


if __name__ == "__main__":
    main()
