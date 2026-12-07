#!/usr/bin/env python3
"""Baut aus den heruntergeladenen Quellen (programm/daten/quellen) kompakte Nachschlagedaten für die Klartext-Leiste.

Quellen (alle frei verfügbar, siehe Bedienungsanleitung „Woher kommen die Übersetzungen?“):
  de-en.txt.gz  Ding-Wörterbuch Deutsch–Englisch der TU Chemnitz (GPL 2+), https://dict.tu-chemnitz.de/
  en_50k.txt    Häufigkeitsliste englischer Wörter (FrequencyWords, Hermit Dave, CC-BY-SA 4.0)
  de_50k.txt    Häufigkeitsliste deutscher Wörter (FrequencyWords, Hermit Dave, CC-BY-SA 4.0)
  navaids.csv   Funkfeuer weltweit (OurAirports, gemeinfrei), daraus alle NDB mit Kennung und Frequenz

Ergebnis:
  programm/web/daten/en_de.json     {"WEATHER": "Wetter; Witterung", ...}  (häufigste 20 000 englische Wörter)
  programm/web/daten/de_woerter.json {"GUTE": "gute", ...}               (häufigste 15 000 deutsche Wörter, ä->AE usw.)
  programm/daten/ndb.json            [[kennung, name, kHz, land, breite, länge], ...]

Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/daten_bauen.py
"""
import csv, gzip, json, os, re

BASIS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = os.path.join(BASIS, "programm", "daten", "quellen")
WEB = os.path.join(BASIS, "programm", "web", "daten")
os.makedirs(WEB, exist_ok=True)


def sauber(s):
    s = re.sub(r"\{[^}]*\}|\[[^\]]*\]|\([^)]*\)|/[^/]*/|<[^>]*>", "", s)
    s = re.split(r"[(\[{…]", s)[0]          # nicht geschlossene Klammern und Auslassungen abschneiden
    return re.sub(r"\s+", " ", s).strip(" ;,.")


def falten(w):
    return (w.upper().replace("Ä", "AE").replace("Ö", "OE").replace("Ü", "UE").replace("ß", "SS"))


def liste(datei, n):
    out = []
    with open(os.path.join(Q, datei), encoding="utf-8") as f:
        for z in f:
            w = z.split(" ")[0].strip()
            if w.isalpha():
                out.append(w)
            if len(out) >= n:
                break
    return out


# ---------------------------------------------------------------- Englisch -> Deutsch
en_haeufig = liste("en_50k.txt", 20000)
de_rang = {w.lower(): i for i, w in enumerate(liste("de_50k.txt", 50000))}
en_rang = {w.upper(): i for i, w in enumerate(en_haeufig)}
kand = {}   # EN -> [(punkte, deutsch)]
with gzip.open(os.path.join(Q, "de-en.txt.gz"), "rt", encoding="utf-8") as f:
    for z in f:
        if z.startswith("#") or " :: " not in z:
            continue
        de_teil, en_teil = z.rstrip("\n").split(" :: ", 1)
        de_l, en_l = de_teil.split(" | "), en_teil.split(" | ")
        for k, (de, en) in enumerate(zip(de_l, en_l)):
            de_w = sauber(de.split(";")[0])
            if not de_w or len(de_w) > 40:
                continue
            syn = [sauber(s) for s in en.split(";")]
            for pos, s in enumerate(syn):
                s = re.sub(r"^to ", "", s)
                if not re.fullmatch(r"[A-Za-z]+", s):
                    continue
                key = s.upper()
                if key not in en_rang:
                    continue
                # bevorzugt: Wort steht vorn, wenige Synonyme, Hauptwort des Eintrags, häufiges deutsches Wort
                dr = min(de_rang.get(w.lower(), 60000) for w in de_w.split(" ")) if " " not in de_w else 60000
                punkte = pos * 2 + len(syn) * 0.5 + k * 2 + dr / 4000
                kand.setdefault(key, []).append((punkte, de_w))
en_de = {}
for key, l in kand.items():
    l.sort()
    gesehen = []
    for _, d in l:
        if d.lower() not in [g.lower() for g in gesehen]:
            gesehen.append(d)
        if len(gesehen) >= 3:
            break
    en_de[key] = "; ".join(gesehen)
# nach Häufigkeit sortiert speichern (die Reihenfolge nutzt die Morse-Ähnlichkeitssuche)
en_de = dict(sorted(en_de.items(), key=lambda kv: en_rang[kv[0]]))
with open(os.path.join(WEB, "en_de.json"), "w", encoding="utf-8") as f:
    json.dump(en_de, f, ensure_ascii=False, separators=(",", ":"))
print("Englisch -> Deutsch:", len(en_de), "Wörter")

# ---------------------------------------------------------------- deutsche Wörter (für deutsch gefunkte Texte)
de_w = {}
for w in liste("de_50k.txt", 15000):
    k = falten(w)
    if len(k) >= 2 and k not in de_w:
        de_w[k] = w
with open(os.path.join(WEB, "de_woerter.json"), "w", encoding="utf-8") as f:
    json.dump(de_w, f, ensure_ascii=False, separators=(",", ":"))
print("Deutsche Wörter:", len(de_w))

# ---------------------------------------------------------------- Funkfeuer (NDB)
ndb = []
with open(os.path.join(Q, "navaids.csv"), encoding="utf-8") as f:
    for r in csv.DictReader(f):
        if r["type"] not in ("NDB", "NDB-DME") or not r["frequency_khz"] or not r["ident"]:
            continue
        try:
            ndb.append([r["ident"].upper(), r["name"], float(r["frequency_khz"]), r["iso_country"],
                        round(float(r["latitude_deg"]), 3), round(float(r["longitude_deg"]), 3)])
        except ValueError:
            pass
with open(os.path.join(BASIS, "programm", "daten", "ndb.json"), "w", encoding="utf-8") as f:
    json.dump(ndb, f, ensure_ascii=False, separators=(",", ":"))
print("Funkfeuer (NDB):", len(ndb))
