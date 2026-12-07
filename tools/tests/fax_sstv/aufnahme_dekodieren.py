#!/usr/bin/env python3
# Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/fax_sstv/aufnahme_dekodieren.py DATEI.wav fax|sstv [option=wert ...] [--rate=12000]
"""Dekodiert eine WAV-Aufnahme mit dek_fax.js bzw. dek_sstv.js im Browser und speichert die Bilder als JPG
neben diesem Skript (echt_<name>_<n>.jpg). Gibt Meldungen und einen Teil der Statusanzeigen aus."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from werkzeug import Browser, wav_lesen, HIER  # noqa: E402

datei, funkart = sys.argv[1], sys.argv[2]
opt = dict(a.split("=", 1) for a in sys.argv[3:] if "=" in a and not a.startswith("--"))
rate = next((float(a.split("=")[1]) for a in sys.argv if a.startswith("--rate=")), None)
x, fs = wav_lesen(datei)
rate = rate or fs
print(f"{datei}: {len(x) / fs:.0f} s, Datei-Rate {fs} Hz, an Dekoder gemeldet {rate} Hz, Optionen {opt}")
b = Browser()
e = b.lauf(funkart, x, rate=rate, optionen=opt, stoppen=True)
b.schliessen()
for z in e["zeilen"]:
    print(f"  {z[0]:7.1f} s  {z[1]}")
for s in e["status"][::max(1, len(e["status"]) // 25)]:
    print(f"  [{s[0]:6.1f} s] {'ERKANNT' if s[1] else '       '} {s[2]}  ({s[3]})")
name = os.path.splitext(os.path.basename(datei))[0]
for j, im in enumerate(e["bilder"]):
    ziel = os.path.join(HIER, f"echt_{name}_{j + 1}.jpg")
    im.save(ziel, quality=88)
    print(f"  Bild {j + 1}: {im.size} -> {ziel}")
if not e["bilder"]:
    print("  kein Bild")
print("  JS-Fehler:", e["fehler"] or "keine", f"| Rechenzeit {e['rechenzeit']:.0f} ms, längster Block {e['maxBlock']:.1f} ms")
