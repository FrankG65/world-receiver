#!/usr/bin/env python3
"""Dekodiert eine WAV-Datei mit dem RTTY- oder NAVTEX-Dekoder des Programms (im Browser) und gibt Text und Zeilen aus.
Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/rtty_navtex/datei_dekodieren.py navtex tools/tests/aufnahmen/navtex_490_pinneberg.wav 488.3
"""
import base64, sys, wave, pathlib, numpy as np
from playwright.sync_api import sync_playwright
dek, datei, khz = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 516.3
with wave.open(datei) as w:
    rate, x = w.getframerate(), np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
seite = pathlib.Path(__file__).with_name("testseite.html")
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg = br.new_page(); pg.goto(seite.as_uri())
    pg.wait_for_function("typeof dekodiere === 'function'")
    b64 = base64.b64encode((x * 32767).astype("<i2").tobytes()).decode()
    e = pg.evaluate("([d, b, r, o, k]) => dekodiere(d, b, r, o, k)", [dek, b64, rate, {}, khz])
    br.close()
print("TEXT:\n" + e["text"][:4000])
print("ZEILEN:", e.get("zeilen"))
