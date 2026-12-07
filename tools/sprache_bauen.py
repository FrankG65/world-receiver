#!/usr/bin/env python3
"""Baut das englische Wörterbuch der Oberfläche: programm/web/lang/en_*.json → programm/web/lang/en.js
Jede JSON-Datei: {"texte": {"deutscher Text": "English text"}, "muster": [["^regulärer Ausdruck$", "Ersetzung mit $1 oder {1}"]]}
Doppelte Schlüssel mit verschiedener Übersetzung werden gemeldet. Läuft auch in doku/build.sh.
Aufruf: cd ~/Weltempfaenger && python3 tools/sprache_bauen.py
"""
import glob, json, os, re, sys
WEB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "programm", "web", "lang")
texte, muster, konflikte = {}, [], 0
for fn in sorted(glob.glob(os.path.join(WEB, "en_*.json"))):
    try:
        d = json.load(open(fn, encoding="utf-8"))
    except json.JSONDecodeError as e:
        print(f"FEHLER in {os.path.basename(fn)}: {e}"); sys.exit(1)
    for k, v in d.get("texte", {}).items():
        k = k.strip()
        if k in texte and texte[k] != v:
            konflikte += 1
            if "-v" in sys.argv: print(f"  doppelt ({os.path.basename(fn)}): {k[:60]!r}: {texte[k][:40]!r} / {v[:40]!r}")
        texte.setdefault(k, v)
    for m in d.get("muster", []):
        try: re.compile(m[0].replace("(?<", "(?P<") if False else m[0])
        except re.error as e: print(f"  Muster fehlerhaft ({os.path.basename(fn)}): {m[0]} – {e}")
        muster.append(m)
# längere (genauere) Muster zuerst
muster.sort(key=lambda m: -len(m[0]))
with open(os.path.join(WEB, "en.js"), "w", encoding="utf-8") as f:
    f.write("// Automatisch gebaut von tools/sprache_bauen.py aus lang/en_*.json – nicht von Hand ändern.\n")
    f.write("window.SPRACHE_EN = ")
    json.dump({"texte": texte, "muster": muster}, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print(f"lang/en.js: {len(texte)} Texte, {len(muster)} Muster" + (f", {konflikte} doppelte Schlüssel mit abweichender Übersetzung (-v zeigt sie)" if konflikte else ""))
