#!/usr/bin/env python3
"""Dauerhafter Test der Auswertungen PSK31, Zeitzeichen DCF77 und NCDXF-Bakennetz (programm/web/dek_*.js).

Aufruf:
  cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/test_psk_dcf_ncdxf.py

Ablauf: Python erzeugt künstliche Signale (mit Rauschen, Frequenzversatz, Schwund), eine Testseite
(tools/tests/psk_dcf_ncdxf/testseite.html, file://) spielt sie in Chrome in die Dekoder und sammelt die Ausgaben.
Dazu Fehlalarm-Tests (nur Rauschen, Dauerträger, fremde Funkarten) und – falls vorhanden – echte Aufnahmen aus
tools/tests/aufnahmen/. Am Ende steht „ERGEBNIS: BESTANDEN“ oder die Liste der Fehler.
"""
import sys, re, difflib, datetime as dt
from pathlib import Path
import numpy as np

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER / "psk_dcf_ncdxf"))
import signale as S          # noqa: E402
import lauf as L             # noqa: E402

AUFN = HIER / "aufnahmen"
RATE_K = 11999.018           # Abtastrate wie beim KiwiSDR
fehler = []


def pruefe(bed, text):
    print(("  ok    " if bed else "  FEHLER ") + text)
    if not bed: fehler.append(text)


def ms(t: dt.datetime):
    return t.replace(tzinfo=dt.timezone.utc).timestamp() * 1000


def aufnahme(name):
    p = AUFN / name
    if not p.exists() or p.stat().st_size < 100000 or not (AUFN / (name + ".txt")).exists(): return None
    txt = (AUFN / (name + ".txt")).read_text()
    m = re.search(r"Dauer ([\d.]+) s", txt)
    if m and float(m.group(1)) < 10: return None
    x, _ = L.wav_lesen(p)
    rate = float(re.search(r"Abtastrate ([\d.]+)", txt).group(1))
    st = dt.datetime.strptime(re.search(r"Start UTC ([\d-]+ [\d:]+)", txt).group(1), "%Y-%m-%d %H:%M:%S")
    return x, rate, st, txt


def statusrate(r, dauer, name):
    pruefe(r["statusAnzahl"] <= dauer * 4 + 6, f"{name}: Status höchstens 4×/s ({r['statusAnzahl']} Meldungen in {dauer:.0f} s)")


# ====================================================================== PSK31
def test_psk(b):
    print("\n== PSK31")
    rng = np.random.default_rng(11)
    txt = "CQ CQ CQ de DL1ABC DL1ABC pse k\nHallo, dies ist ein Test von PSK31 mit 73 und 1234567890.\n"
    sig = S.psk31(txt, 1503.7, RATE_K, amp=0.2, drift=0.03, rng=rng)
    x = sig + rng.normal(0, S.sigma_fuer_snr(0.2 ** 2 / 2, -8, RATE_K), len(sig))
    r = b.lauf(id="psk31", b64=S.b64(x), rate=RATE_K, startMs=0, khz=14070, modus="usb")
    q = difflib.SequenceMatcher(None, txt, r["zeichen"]).ratio()
    print("    gelesen:", repr(r["zeichen"][:90]))
    pruefe(q >= 0.95, f"PSK31 −8 dB (2,5 kHz), 1503,7 Hz + Drift: Text zu {q:.0%} richtig (≥ 95 %)")
    pruefe(any(s["erkannt"] and abs(float(s["werte"][0]) - 1505) < 8 for s in r["status"]), "PSK31: Status zeigt Signal bei ≈ 1505 Hz")
    statusrate(r, len(x) / RATE_K, "PSK31")

    # zwei Signale gleichzeitig, Option „mehrere“
    t1 = "ALPHA station calling CQ on twenty meters, name is Klaus.\n"
    t2 = "bravo here, rig 50 watts into a dipole, wx sunny 12 C.\n"
    s1 = S.psk31(t1, 900.0, RATE_K, amp=0.2, rng=np.random.default_rng(1))
    s2 = S.psk31(t2, 1650.0, RATE_K, amp=0.12, vorlauf=3.0, rng=np.random.default_rng(2))
    n = max(len(s1), len(s2)); x = np.zeros(n); x[:len(s1)] += s1; x[:len(s2)] += s2
    x += rng.normal(0, S.sigma_fuer_snr(0.12 ** 2 / 2, -3, RATE_K), n)
    r = b.lauf(id="psk31", b64=S.b64(x), rate=RATE_K, startMs=0, khz=7040, modus="usb", optionen={"signale": "mehrere"})
    z = [l["text"] for l in r["zeilen"]]
    print("    Zeilen:", z)
    a = " ".join(re.sub(r"^\[\d+ Hz\] ", "", l) for l in z if re.match(r"\[(89\d|90\d|91\d) Hz\]", l))
    c = " ".join(re.sub(r"^\[\d+ Hz\] ", "", l) for l in z if re.match(r"\[16[3-6]\d Hz\]", l))
    pruefe(difflib.SequenceMatcher(None, t1.strip(), a).ratio() > 0.9, "PSK31 mehrere: Signal bei 900 Hz als eigene Zeile richtig")
    pruefe(difflib.SequenceMatcher(None, t2.strip(), c).ratio() > 0.9, "PSK31 mehrere: Signal bei 1650 Hz als eigene Zeile richtig")

    # feste Tonfrequenz: nur das Signal bei 1200 Hz (±40), nicht das stärkere bei 2000 Hz
    s1 = S.psk31("only the weak one at twelve hundred\n", 1207.0, RATE_K, amp=0.08, rng=np.random.default_rng(3))
    s2 = S.psk31("STRONG SIGNAL ELSEWHERE STRONG SIGNAL ELSEWHERE\n", 2000.0, RATE_K, amp=0.3, rng=np.random.default_rng(4))
    n = max(len(s1), len(s2)); x = np.zeros(n); x[:len(s1)] += s1; x[:len(s2)] += s2
    x += rng.normal(0, 0.02, n)
    r = b.lauf(id="psk31", b64=S.b64(x), rate=RATE_K, startMs=0, khz=14070, modus="usb", optionen={"ton": "1200"})
    print("    gelesen:", repr(r["zeichen"]))
    pruefe("weak one" in r["zeichen"] and "STRONG" not in r["zeichen"], "PSK31 Tonfrequenz 1200 Hz: nur das gewählte Signal")

    # Fehlalarm: Rauschen, Dauerträger, getastete Morsezeichen
    n = int(60 * RATE_K); t = np.arange(n) / RATE_K
    x = rng.normal(0, 0.05, n)
    r = b.lauf(id="psk31", b64=S.b64(x), rate=RATE_K, startMs=0, khz=14070, modus="usb", optionen={"signale": "mehrere"})
    pruefe(not r["zeichen"] and not r["zeilen"] and not any(s["erkannt"] for s in r["status"]), "PSK31 Fehlalarm: 60 s Rauschen → kein Text")
    taste = (np.sin(2 * np.pi * t * 1.7) > 0.2).astype(float)
    x = rng.normal(0, 0.05, n) + 0.1 * np.cos(2 * np.pi * 1000 * t) + 0.1 * taste * np.cos(2 * np.pi * 700 * t)
    r = b.lauf(id="psk31", b64=S.b64(x), rate=RATE_K, startMs=0, khz=14070, modus="usb")
    pruefe(len(r["zeichen"].strip()) == 0, f"PSK31 Fehlalarm: Dauerträger + Morse-Tastung → kein Text ({r['zeichen'][:40]!r})")

    # echte Aufnahmen
    a = aufnahme("psk31_14070.wav")
    if a:
        x, rate, st, _ = a
        r = b.lauf(id="psk31", b64=S.b64(x), rate=rate, startMs=ms(st), khz=14070, modus="usb", optionen={"signale": "mehrere"})
        print("    echte Aufnahme psk31_14070.wav (mehrere):")
        for l in r["zeilen"]: print("      ", l["t"], l["text"])
        alles = " ".join(l["text"] for l in r["zeilen"])
        pruefe(len(re.findall(r"\b[A-Z0-9]{1,2}\d[A-Z]{1,3}\b", alles)) >= 2, "PSK31 echte Aufnahme: Rufzeichen lesbar")
    else:
        print("    (echte Aufnahme psk31_14070.wav fehlt – übersprungen)")
    for name, khz in [("rtty_dwd_10100.wav", 10099.8), ("ft8_14074.wav", 14074), ("ncdxf_14100.wav", 14099.3), ("wspr_14095.wav", 14095.6)]:
        a = aufnahme(name)
        if not a: continue
        x, rate, st, _ = a
        r = b.lauf(id="psk31", b64=S.b64(x), rate=rate, startMs=ms(st), khz=khz, modus="usb")
        ok = len(r["zeichen"].replace(" ", "").replace("\n", "")) <= 3
        pruefe(ok, f"PSK31 Fehlalarm mit echter Aufnahme {name} (keine PSK): {len(r['zeichen'])} Zeichen {r['zeichen'][:50]!r}")


# ====================================================================== DCF77
def dcf_zeilen(r):
    return [l["text"] for l in r["zeilen"] if re.match(r"DCF77: \w+, \d\d\.\d\d\.\d{4}", l["text"])]


def test_dcf(b):
    print("\n== DCF77")
    start = dt.datetime(2026, 12, 5, 11, 33, 17, 400000)
    x = S.dcf77(start, 150, 12000, f=1003.0, snr_db=-3, rng=np.random.default_rng(7))
    r = b.lauf(id="dcf77", b64=S.b64(x), rate=12000, startMs=ms(start), latenzMs=300, khz=76.5, modus="usb")
    z = dcf_zeilen(r); print("    ", z)
    pruefe(any("Samstag, 05.12.2026, 12:35 MEZ – Abweichung der PC-Uhr: +0,3 s" in l for l in z), "DCF77 −3 dB: Zeit 12:35 MEZ und Abweichung +0,3 s")
    pruefe(any(s["erkannt"] and re.match(r"Sekunde \d+, Bit [01]", s["text"]) for s in r["status"]), "DCF77: Status zeigt Sekunde und Bit")
    statusrate(r, 150, "DCF77")

    # Sommerzeit, Schwund, andere Tonhöhe, Kiwi-Abtastrate, 190 s -> zwei Minuten
    start = dt.datetime(2026, 7, 14, 21, 58, 3, 900000)
    x = S.dcf77(start, 190, RATE_K, f=1180.0, snr_db=3, fading=0.6, mesz=True, rng=np.random.default_rng(8))
    r = b.lauf(id="dcf77", b64=S.b64(x), rate=RATE_K, startMs=ms(start) - 1200, latenzMs=0, khz=76.5, modus="usb")
    z = dcf_zeilen(r); print("    ", z)
    pruefe(any("Mittwoch, 15.07.2026, 00:00 MESZ – Abweichung der PC-Uhr: −1,2 s" in l for l in z), "DCF77 MESZ + Schwund + Datumswechsel: Mittwoch 15.07.2026 00:00 MESZ, −1,2 s")
    pruefe(any("00:01 MESZ" in l for l in z), "DCF77: auch die nächste Minute (00:01)")

    # Fehlalarm: Rauschen, Dauerträger, Träger mit zufälliger Tastung
    n = int(150 * 12000); t = np.arange(n) / 12000; rng = np.random.default_rng(9)
    for name, x in [("Rauschen", rng.normal(0, 0.05, n)),
                    ("Dauerträger", rng.normal(0, 0.05, n) + 0.2 * np.cos(2 * np.pi * 1000 * t)),
                    ("Träger mit Zufallstastung", rng.normal(0, 0.02, n) + 0.2 * np.repeat(rng.integers(0, 2, n // 600 + 1), 600)[:n] * np.cos(2 * np.pi * 1000 * t))]:
        r = b.lauf(id="dcf77", b64=S.b64(x), rate=12000, startMs=ms(start), khz=76.5, modus="usb")
        pruefe(not dcf_zeilen(r) and not any(s["erkannt"] for s in r["status"]), f"DCF77 Fehlalarm ({name}): keine Uhrzeit, kein Sekundentakt")

    a = aufnahme("dcf77.wav")
    if a:
        x, rate, st, txt = a
        r = b.lauf(id="dcf77", b64=S.b64(x), rate=rate, startMs=ms(st), khz=76.5, modus="usb")
        print("    echte Aufnahme dcf77.wav (Start", st, "UTC, Startzeit nur auf 1 s genau):")
        for l in r["zeilen"]: print("      ", l["t"], l["text"])
        erk = [s for s in r["status"] if s["erkannt"]]
        print(f"    Sekundentakt erkannt in {len(erk)} von {len(r['status'])} Statusmeldungen;",
              "letzter Status:", r["status"][-1]["text"] if r["status"] else "-")
        pruefe(len(dcf_zeilen(r)) >= 1, f"DCF77 echte Aufnahme: mindestens eine Minute dekodiert ({len(dcf_zeilen(r))})")
        for l in r["zeilen"]:
            m = re.search(r"(\d\d)\.(\d\d)\.(\d{4}), (\d\d):(\d\d) (MEZ|MESZ) – Abweichung der PC-Uhr: ([+−])([\d,]+) s", l["text"])
            if m:
                abw = float(m.group(8).replace(",", ".")) * (1 if m.group(7) == "+" else -1)
                pruefe(abs(abw) < 2.5, f"DCF77 echte Aufnahme: Uhrzeit passt zur Aufnahme-Startzeit (Abweichung {abw:+.1f} s, Startzeit ±1 s)")
    else:
        print("    (echte Aufnahme dcf77.wav fehlt – übersprungen)")


# ====================================================================== NCDXF
def ncdxf_ergebnis(r):
    erg = {}
    for l in r["zeilen"]:
        m = re.match(r"(\d+) kHz · (\d\d:\d\d:\d\d) · (\S+) [^:]+: (gehört, (-?\d+) dB, bis ([\d,]+ W)|nicht gehört)", l["text"])
        if m: erg[m.group(3)] = (m.group(2), m.group(6) if m.group(5) is not None else None, int(m.group(5)) if m.group(5) else None)
    return erg


def test_ncdxf(b):
    print("\n== NCDXF")
    plan = b.page.evaluate("""() => { const P = NCDXF_PLAN; const r = [];
        for (let band = 0; band < 5; band++) r.push(P.BAKEN[P.bakeImFenster(0, band)].ruf);
        r.push(P.BAKEN[P.bakeImFenster(P.fensterVon(Date.UTC(2026,11,5,12,5,10)), 0)].ruf);
        r.push(P.BAKEN[P.bakeImFenster(P.fensterVon(Date.UTC(2026,11,5,12,0,10)), 1)].ruf);
        return r; }""")
    pruefe(plan == ["4U1UN", "YV5B", "OA4B", "LU4AA", "CS3B", "OH2B", "4U1UN"], f"NCDXF Zeitplan (00:00 → 4U1UN/YV5B/OA4B/LU4AA/CS3B; 12:05:10 14100 → OH2B; 12:00:10 18110 → 4U1UN): {plan}")

    start = dt.datetime(2026, 12, 5, 12, 2, 53, 300000)
    st = {"OH2B": 35, "4X6TU": 22, "CS3B": 12, "5Z4B": 4, "4U1UN": 28}
    x = S.ncdxf(start, 190, RATE_K, 14100, st, rng=np.random.default_rng(3))
    r = b.lauf(id="ncdxf", b64=S.b64(x), rate=RATE_K, startMs=ms(start), latenzMs=300, khz=14099.3, modus="usb")
    for l in r["zeilen"]: print("      ", l["text"])
    e = ncdxf_ergebnis(r)
    soll = {"4U1UN": "1 W", "4X6TU": "1 W", "OH2B": "0,1 W", "CS3B": "10 W", "5Z4B": "100 W"}
    for ruf, stufe in soll.items():
        pruefe(ruf in e and e[ruf][1] == stufe and abs(e[ruf][2] - st[ruf]) <= 3, f"NCDXF {ruf} ({st[ruf]} dB): gehört bis {stufe} – erhalten {e.get(ruf)}")
    still = [k for k, v in e.items() if k not in soll and v[1] is not None]
    pruefe(len(e) == 18 and not still, f"NCDXF: 18 Fenster ausgewertet, stille Baken nicht gehört (falsch gehört: {still})")
    pruefe(e.get("OH2B", ("",))[0] == "12:05:10", "NCDXF: OH2B im Fenster 12:05:10 UTC")
    k = r["karten"][-1]["punkte"] if r["karten"] else []
    pruefe(len(k) == 18 and len(r["karten"]) == 18, f"NCDXF Karte: 18 Punkte, nach jedem Fenster neu ({len(r['karten'])}×)")
    oh = [p for p in k if p["text"].startswith("OH2B")]
    pruefe(bool(oh) and oh[0]["farbe"] == "#1a9641" and any(p["farbe"] == "#8c8c8c" for p in k), "NCDXF Karte: OH2B kräftig grün, nicht gehörte grau")
    pruefe(any(re.search(r"jetzt: \S+ .*noch \d+ s.*als Nächstes", s["text"]) for s in r["status"]), "NCDXF Status: jetzt / als Nächstes")
    statusrate(r, 190, "NCDXF")

    # anderes Band (15 m): Zuordnung über den Zeitplan
    start = dt.datetime(2026, 12, 5, 9, 0, 0, 0)
    x = S.ncdxf(start, 75, RATE_K, 21150, {"4U1UN": 25, "W6WX": 10, "JA2IGY": 30}, rng=np.random.default_rng(4))
    r = b.lauf(id="ncdxf", b64=S.b64(x), rate=RATE_K, startMs=ms(start), latenzMs=800, khz=21149.3, modus="usb")
    e = ncdxf_ergebnis(r)
    for l in r["zeilen"]: print("      ", l["text"])
    pruefe(e.get("4U1UN", (0, None))[:2] == ("09:00:20", "1 W") and e.get("W6WX", (0, None))[:2] == ("09:00:40", "10 W")
           and e.get("VE8AT", (0, 0))[1] is None and "JA2IGY" not in e,
           f"NCDXF 21150 kHz (Bake n ab ((n+2) mod 18)·10 s): 4U1UN 09:00:20, W6WX 09:00:40, VE8AT dazwischen still, JA2IGY erst 09:01:20")

    # Fehlalarm: Rauschen mit Dauerträger (Störlinie) 4 Hz neben dem Bakenton
    n = int(130 * RATE_K); t = np.arange(n) / RATE_K; rng = np.random.default_rng(5)
    x = rng.normal(0, 0.02, n) + 0.002 * np.cos(2 * np.pi * 696 * t)
    r = b.lauf(id="ncdxf", b64=S.b64(x), rate=RATE_K, startMs=ms(start), khz=14099.3, modus="usb")
    e = ncdxf_ergebnis(r)
    pruefe(len(e) >= 11 and all(v[1] is None for v in e.values()), f"NCDXF Fehlalarm: Rauschen + Störlinie → nichts gehört ({sum(v[1] is not None for v in e.values())} falsch)")
    r = b.lauf(id="ncdxf", b64=S.b64(x[:int(30 * RATE_K)]), rate=RATE_K, startMs=ms(start), khz=7040, modus="usb")
    pruefe(not r["zeilen"] and "Bakenfrequenz" in r["status"][-1]["text"], "NCDXF: falsche Frequenz → Hinweis statt Messung")

    a = aufnahme("ncdxf_14100.wav")
    if a:
        x, rate, st, _ = a
        r = b.lauf(id="ncdxf", b64=S.b64(x), rate=rate, startMs=ms(st), khz=14099.3, modus="usb")
        print("    echte Aufnahme ncdxf_14100.wav (Start", st, "UTC):")
        for l in r["zeilen"]: print("      ", l["text"])
        e = ncdxf_ergebnis(r)
        pruefe(len(e) >= 17, f"NCDXF echte Aufnahme: {len(e)} Fenster ausgewertet")
        pruefe(e.get("OH2B", (None, None))[1] is not None, "NCDXF echte Aufnahme: OH2B (Finnland) gehört")
        falsch = [k for k, v in e.items() if v[1] is not None and k not in ("OH2B", "4X6TU", "CS3B", "5Z4B", "ZS6DN", "4U1UN", "LU4AA", "YV5B", "VE8AT")]
        pruefe(len(falsch) <= 2, f"NCDXF echte Aufnahme: wenig unplausible Treffer ({falsch})")
    else:
        print("    (echte Aufnahme ncdxf_14100.wav fehlt – übersprungen)")


def main():
    with L.Browser() as b:
        test_psk(b)
        test_dcf(b)
        test_ncdxf(b)
        js = [f for f in b.fehler if "favicon" not in f]
        pruefe(not js, f"keine JavaScript-Fehler ({js[:3]})")
    print()
    if fehler:
        print("ERGEBNIS: FEHLER")
        for f in fehler: print("  -", f)
        sys.exit(1)
    print("ERGEBNIS: BESTANDEN")


if __name__ == "__main__":
    main()
