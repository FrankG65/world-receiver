#!/usr/bin/env python3
"""Prüft, ob PDF, Website und F1-Anleitung auf dem neuesten Stand sind (Vorgabe des Auftraggebers: immer aktuell).
  1. Programmversion (programm/server.py) steht in Website, PDF und F1-Anleitung.
  2. Website, PDF und F1-Anleitung sind jünger als jede geänderte Programm- oder Doku-Quelldatei.
Ende mit „AKTUELL“ oder einer Liste, was veraltet ist (dann: ./doku/build.sh).
Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/doku_pruefen.py
"""
import glob, os, re, subprocess, sys
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
version = re.search(r'^VERSION = "([^"]+)"', open(os.path.join(B, "programm", "server.py"), encoding="utf-8").read(), re.M).group(1)
ziele = {"Website": os.path.join(B, "doku", "website", "index.html"), "PDF": os.path.join(B, "doku", "Weltempfaenger_Projektdokumentation.pdf"),
         "F1-Anleitung": os.path.join(B, "programm", "web", "anleitung.html")}
quellen = [f for muster in ("programm/*.py", "programm/web/*.js", "programm/web/*.css", "programm/web/index.html", "doku/quellen/*.md", "doku/bilder/*", "doku/build.sh")
           for f in glob.glob(os.path.join(B, muster))]
juengste = max(quellen, key=os.path.getmtime)
probleme = []
for name, f in ziele.items():
    if not os.path.exists(f): probleme.append(f"{name} fehlt"); continue
    if os.path.getmtime(f) + 1 < os.path.getmtime(juengste):
        probleme.append(f"{name} ist älter als {os.path.relpath(juengste, B)}")
    text = subprocess.run(["pdftotext", f, "-"], capture_output=True, text=True).stdout if f.endswith(".pdf") else open(f, encoding="utf-8").read()
    if f"Programmversion {version}" not in text and name != "F1-Anleitung":
        probleme.append(f"{name} nennt nicht die Programmversion {version}")
    if name == "F1-Anleitung" and f"Programmversion {version}" not in text:
        probleme.append(f"F1-Anleitung nennt nicht die Programmversion {version}")
print(f"Programmversion {version}; jüngste Quelldatei: {os.path.relpath(juengste, B)}")
for p in probleme: print("  VERALTET:", p)
print("ERGEBNIS:", "AKTUELL" if not probleme else "VERALTET – bitte ./doku/build.sh ausführen")
sys.exit(1 if probleme else 0)
