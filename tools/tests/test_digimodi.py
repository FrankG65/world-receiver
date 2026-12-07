#!/usr/bin/env python3
"""Pflichttest: Digitalarten FT8, FT4 und WSPR (programm/digimodi.py + programm/web/dek_ft8.js).

Prüft ohne Server und ohne Verbindung zu einem Empfänger:
  1. Hilfsfunktionen: Locator -> Koordinaten, Nachrichten zerlegen, Rufzeichen -> Land (cty.dat).
  2. Echte FT8-Aufnahme (tools/tests/aufnahmen/ft8_14074.wav, Dial 14074 kHz) – eingespeist in
     Tonblöcken wie vom KiwiSDR (int16 big-endian, gemeldete Rate) mit nachgestellter Uhr; die Klasse
     Digimodi muss die Schlitze selbst finden, dekodieren und Ergebnisse/Status senden.
  3. Echte WSPR-Aufnahme (tools/tests/aufnahmen/wspr_14095.wav, Dial 14095,6 kHz), ebenso.
  4. Künstliche Signale mit bekanntem Inhalt und bekanntem Rauschabstand (SNR): FT8, FT4, WSPR.
  5. Nur ein Dekoderlauf gleichzeitig; temporäre WAV-Dateien werden gelöscht.
  6. Browser: Testseite (file://) lädt funkarten.js, klartext.js, dek_ft8.js, füttert serverDaten mit den
     echten Ergebnissen und prüft Zeilen, Erklärungen, Kartenpunkte, Status und Befehle an den Server.
Ergebnisse (Dekodate) landen in tools/tests/ergebnis_digimodi/.

Aufruf:
  cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/test_digimodi.py
Optional: --ohne-browser
"""
import asyncio
import json
import os
import subprocess
import sys
import time
from datetime import datetime, timezone

import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
sys.path.insert(0, os.path.join(WURZEL, "programm"))
import digimodi as dm  # noqa: E402

AUFN = os.path.join(HIER, "aufnahmen")
AUS = os.path.join(HIER, "ergebnis_digimodi")
os.makedirs(AUS, exist_ok=True)
FEHLER = []
HINWEISE = []


def pruefe(bed, text):
    print(("  ok   " if bed else "  FEHLER ") + text)
    if not bed:
        FEHLER.append(text)


def start_utc(txt_pfad):
    with open(txt_pfad, encoding="utf-8") as f:
        for z in f:
            if z.startswith("Start UTC"):
                return datetime.strptime(z.split("UTC", 1)[1].strip(), "%Y-%m-%d %H:%M:%S").replace(
                    tzinfo=timezone.utc).timestamp()
    raise ValueError("kein Start UTC in " + txt_pfad)


def kopf_rate(txt_pfad):
    with open(txt_pfad, encoding="utf-8") as f:
        for z in f:
            if "Abtastrate" in z:
                return float(z.rsplit(" ", 1)[1])
    return 12000.0


# ---------------------------------------------------------------- 1. Hilfsfunktionen
def test_hilfen():
    print("1. Hilfsfunktionen")
    lat, lon = dm.locator_zu_latlon("JN48")
    pruefe(abs(lat - 48.5) < 1e-6 and abs(lon - 9.0) < 1e-6, f"JN48 -> {lat}, {lon}")
    lat, lon = dm.locator_zu_latlon("JO51fd")
    pruefe(51.12 < lat < 51.17 and 10.41 < lon < 10.5, f"JO51fd -> {lat}, {lon}")
    pruefe(dm.locator_zu_latlon("RR73") is None, "RR73 ist kein Locator")
    r = dm.nachricht_zerlegen("CQ DL1ABC JN48")
    pruefe(r[:3] == ("DL1ABC", "CQ", "JN48"), f"CQ DL1ABC JN48 -> {r}")
    r = dm.nachricht_zerlegen("CQ DX K1ABC FN42")
    pruefe(r[:3] == ("K1ABC", "CQ DX", "FN42"), f"CQ DX K1ABC FN42 -> {r}")
    r = dm.nachricht_zerlegen("DL1ABC K1XYZ R-07")
    pruefe(r[:3] == ("K1XYZ", "DL1ABC", None) and r[3] == "R-07", f"DL1ABC K1XYZ R-07 -> {r}")
    r = dm.nachricht_zerlegen("<...> R1941MB RR73")
    pruefe(r[0] == "R1941MB" and r[2] is None, f"<...> R1941MB RR73 -> {r}")
    r = dm.wspr_zerlegen("<PJ4/K1ABC> FK52UD 37")
    pruefe(r == ("PJ4/K1ABC", "FK52UD", 37), f"WSPR Typ 3 -> {r}")
    tab = dm.cty_tabelle()
    pruefe(len(tab["praefixe"]) > 1000, f"cty.dat geladen ({len(tab['praefixe'])} Präfixe)")
    for ruf, land in [("DL1ABC", "Deutschland"), ("OE3XYZ", "Österreich"), ("K1ABC", "USA"),
                      ("EA8/DL1ABC", "Kanarische Inseln"), ("DL1ABC/P", "Deutschland"), ("JA1XYZ", "Japan")]:
        l, la, lo = dm.land_von_rufzeichen(ruf, tab)
        pruefe(l == land and la is not None, f"{ruf} -> {l} ({la}, {lo})")
    l, la, lo = dm.land_von_rufzeichen("K1ABC", tab)
    pruefe(lo < -50, f"USA liegt westlich (Länge {lo})")


# ---------------------------------------------------------------- Einspeisen wie vom KiwiSDR
async def einspeisen(x, rate, t_start, modus, dial, verzoegerung=0.25, block=512):
    """Spielt eine Aufnahme blockweise in Digimodi ein (nachgestellte Uhr, ohne Wartezeit)."""
    nachrichten = []

    async def senden(obj):
        nachrichten.append(obj)

    d = dm.Digimodi(senden)
    uhr = [t_start]
    d._jetzt = lambda: uhr[0]
    d.modus_setzen(modus, dial)
    pcm = x.astype(">i2").tobytes()
    for i in range(0, len(x), block):
        stueck = pcm[2 * i:2 * (i + block)]
        uhr[0] = t_start + (i + len(stueck) // 2) / rate + verzoegerung
        d.audio(stueck, rate)
        await asyncio.sleep(0)           # Ereignisschleife laufen lassen
        while d._aufgaben:               # schneller als Echtzeit: Dekoder erst fertig laufen lassen
            await asyncio.sleep(0.01)
    for _ in range(600):                 # auf laufende Dekoder warten
        if not d._aufgaben and not d._lauf.locked():
            break
        await asyncio.sleep(0.1)
    return d, nachrichten


def ausgeben(ergebnisse, datei):
    with open(os.path.join(AUS, datei), "w", encoding="utf-8") as f:
        json.dump(ergebnisse, f, ensure_ascii=False, indent=1)
    for e in ergebnisse:
        print(f"    Schlitz {e['slot']} UTC: {len(e['eintraege'])} Stationen (Dekoder {e['dauer_s']} s)")
        for z in e["eintraege"]:
            ort = f"{z['land'] or '?'}" + (f", {z['entfernung_km']} km" if z.get("entfernung_km") is not None else "")
            print(f"      {z['snr']:+4d} dB  dt {z['dt']:+.1f}  {z['frequenz_khz']:.4f} kHz  {z['text']:<26s} {ort}")


SCHLUESSEL = {"zeit", "snr", "dt", "df_hz", "frequenz_khz", "text", "ruf", "ziel", "locator", "land", "lat", "lon"}


# ---------------------------------------------------------------- 2./3. echte Aufnahmen
async def test_echt_ft8():
    print("2. Echte FT8-Aufnahme")
    wav = os.path.join(AUFN, "ft8_14074.wav")
    if not os.path.exists(wav) or os.path.getsize(wav) < 100000:
        pruefe(False, "Aufnahme ft8_14074.wav fehlt oder ist leer")
        return []
    x, _ = dm.wav_lesen(wav)
    rate = kopf_rate(wav + ".txt")
    t0 = start_utc(wav + ".txt")
    tm = time.monotonic()
    d, msgs = await einspeisen(x, rate, t0, "ft8", 14074.0)
    erg = [m for m in msgs if m.get("ereignis") == "ergebnis"]
    stat = [m for m in msgs if m.get("ereignis") == "status"]
    ausgeben(erg, "ft8_14074.json")
    pruefe(len(erg) >= 3, f"{len(erg)} FT8-Schlitze ausgewertet (erwartet ≥ 3 von 62 s)")
    n = sum(len(e["eintraege"]) for e in erg)
    pruefe(n >= 15, f"{n} FT8-Dekodate insgesamt")
    pruefe(all(e["slot"].endswith((":00", ":15", ":30", ":45")) for e in erg), "Schlitze auf 15-s-Raster")
    alle = [z for e in erg for z in e["eintraege"]]
    pruefe(all(SCHLUESSEL <= set(z) for z in alle), "alle Einträge haben die vereinbarten Felder")
    pruefe(all(-30 <= z["snr"] <= 40 for z in alle), "SNR-Werte im plausiblen Bereich")
    pruefe(all(abs(z["dt"]) < 2.5 for z in alle), "Zeitversatz dt aller Dekodate < 2,5 s (Schlitz richtig ausgerichtet)")
    pruefe(all(14074.2 <= z["frequenz_khz"] <= 14077.0 for z in alle), "Frequenzen = Dial + Tonhöhe")
    mit_ort = [z for z in alle if z["lat"] is not None]
    pruefe(len(mit_ort) >= 0.8 * len(alle), f"{len(mit_ort)} von {len(alle)} mit Koordinaten")
    pruefe(any(z.get("ort_quelle") == "locator" for z in alle), "Locator hat Vorrang (Ort aus Locator)")
    pruefe(any(z["land"] and z["land"] != z["land"].encode("ascii", "ignore").decode() or z["land"] == "Deutschland"
               or z["land"] in ("Spanien", "Italien", "Rumänien", "England") for z in alle), "Ländernamen auf Deutsch")
    pruefe(len(stat) >= 10 and all("naechster_slot_in" in s for s in stat), f"{len(stat)} Statusmeldungen mit Countdown")
    pruefe(any(s["text"].startswith("dekodiere") for s in stat), "Status „dekodiere …“ gesendet")
    print(f"    Dauer Einspeisen+Dekodieren: {time.monotonic() - tm:.1f} s, letzter Dekoderlauf {d.letzte_dauer:.3f} s")
    return erg


async def test_echt_wspr():
    print("3. Echte WSPR-Aufnahme")
    wav = os.path.join(AUFN, "wspr_14095.wav")
    if not os.path.exists(wav) or os.path.getsize(wav) < 1000000:
        pruefe(False, "Aufnahme wspr_14095.wav fehlt oder ist leer")
        return []
    x, _ = dm.wav_lesen(wav)
    rate = kopf_rate(wav + ".txt")
    t0 = start_utc(wav + ".txt")
    tm = time.monotonic()
    d, msgs = await einspeisen(x, rate, t0, "wspr", 14095.6)
    erg = [m for m in msgs if m.get("ereignis") == "ergebnis"]
    ausgeben(erg, "wspr_14095.json")
    pruefe(len(erg) >= 1, f"{len(erg)} WSPR-Schlitze ausgewertet")
    pruefe(all(e["slot"][3:5].isdigit() and int(e["slot"][3:5]) % 2 == 0 and e["slot"].endswith(":00") for e in erg),
           "WSPR-Schlitze beginnen an gerader Minute")
    alle = [z for e in erg for z in e["eintraege"]]
    pruefe(len(alle) >= 3, f"{len(alle)} WSPR-Dekodate (erwartet ≥ 3)")
    pruefe(all(SCHLUESSEL <= set(z) for z in alle), "alle Einträge haben die vereinbarten Felder")
    pruefe(all(14097.0 <= z["frequenz_khz"] <= 14097.2 for z in alle), "WSPR-Frequenzen im Teilband 14097,0–14097,2 kHz")
    pruefe(sum(1 for z in alle if z["lat"] is not None and z.get("ort_quelle") == "locator") >= 0.8 * max(len(alle), 1),
           "WSPR-Stationen mit Locator-Koordinaten")
    if d.letzte_dauer:
        print(f"    Dauer gesamt {time.monotonic() - tm:.1f} s, letzter wsprd-Lauf {d.letzte_dauer:.2f} s")
    return erg


# ---------------------------------------------------------------- 4. künstliche Signale
def rauschen(n, seed):
    return np.random.default_rng(seed).normal(0, 300.0, n)


def mit_rauschen(signal_einheit, snr_db, seed, n):
    """Signal (Amplitude 1, Sinus) so skalieren, dass SNR (2500 Hz Bandbreite) = snr_db."""
    sigma = 300.0
    p_rausch_2500 = sigma ** 2 * 2500 / 6000
    a = np.sqrt(2 * p_rausch_2500 * 10 ** (snr_db / 10))
    x = rauschen(n, seed)
    x[:len(signal_einheit)] += a * signal_einheit[:n]
    return np.clip(np.round(x), -32768, 32767).astype(np.int16)


def ftx_signal(text, f_hz, ft4=False):
    pfad = os.path.join(dm.TMP, "test_gen.wav")
    os.makedirs(dm.TMP, exist_ok=True)
    args = [os.path.join(WURZEL, "tools", "ft8", "gen_ft8"), text, pfad, str(f_hz)] + (["-ft4"] if ft4 else [])
    subprocess.run(args, check=True, capture_output=True)
    x, _ = dm.wav_lesen(pfad)
    os.remove(pfad)
    nz = np.nonzero(x)[0]
    s = x[nz[0]:nz[-1] + 1].astype(np.float64)
    s /= np.sqrt(2 * np.mean(s ** 2))                  # Amplitude 1
    periode = 7.5 if ft4 else 15.0
    y = np.zeros(int(periode * 12000))
    y[6000:6000 + len(s)] = s[:len(y) - 6000]          # Start 0,5 s nach Schlitzbeginn (wie WSJT-X)
    return y


def wspr_signal(text, df_hz):
    out = subprocess.run([os.path.join(WURZEL, "tools", "wspr", "wsprsim"), "-c", text], check=False,
                         capture_output=True, text=True).stdout
    sym = [int(v) for v in out.split("Channel symbols:")[1].split()][:162]
    ns, df = 8192, 12000 / 8192
    f = np.repeat(1500 + df_hz + (np.array(sym) - 1.5) * df, ns)
    ph = 2 * np.pi * np.cumsum(f) / 12000
    y = np.zeros(114 * 12000)
    y[12000:12000 + len(ph)] = np.sin(ph)[:len(y) - 12000]
    return y


async def test_kuenstlich():
    print("4. Künstliche Signale mit bekanntem Rauschabstand")
    t_slot = datetime(2026, 12, 5, 12, 0, 0, tzinfo=timezone.utc).timestamp()
    for snr in (-5, -12):
        x = mit_rauschen(ftx_signal("CQ DL1ABC JN48", 1200), snr, 1, 15 * 12000)
        e, dauer = await dm.dekodieren(x, "ft8", 14074.0, t_slot, (51.16, 10.45), {})
        z = [a for a in e if a["text"] == "CQ DL1ABC JN48"]
        pruefe(bool(z), f"FT8 künstlich {snr} dB dekodiert ({dauer:.2f} s)")
        if z:
            pruefe(abs(z[0]["snr"] - snr) <= 3, f"FT8 SNR-Schätzung {z[0]['snr']} dB (soll {snr} ± 3)")
            pruefe(abs(z[0]["dt"]) <= 0.2 and abs(z[0]["df_hz"] - 1200) <= 4, f"FT8 dt {z[0]['dt']} s, df {z[0]['df_hz']} Hz")
            pruefe(z[0]["land"] == "Deutschland" and z[0]["ort_quelle"] == "locator"
                   and abs(z[0]["lat"] - 48.5) < 0.01, "FT8 Land Deutschland, Ort aus Locator JN48")
            pruefe(abs(z[0]["frequenz_khz"] - 14075.2) < 0.01, f"FT8 Frequenz {z[0]['frequenz_khz']} kHz")
    x = mit_rauschen(ftx_signal("K1ABC DL1ABC R-07", 900, ft4=True), -8, 2, int(7.5 * 12000))
    e, dauer = await dm.dekodieren(x, "ft4", 14080.0, t_slot, (51.16, 10.45), {"DL1ABC": "JN48"})
    z = [a for a in e if a["text"] == "K1ABC DL1ABC R-07"]
    pruefe(bool(z), f"FT4 künstlich −8 dB dekodiert ({dauer:.2f} s)")
    if z:
        pruefe(abs(z[0]["snr"] + 8) <= 3, f"FT4 SNR-Schätzung {z[0]['snr']} dB (soll −8 ± 3)")
        pruefe(z[0]["ruf"] == "DL1ABC" and z[0]["ziel"] == "K1ABC", "FT4 Sender/Ziel richtig")
        pruefe(z[0]["ort_quelle"] == "locator", "FT4 Locator aus früherem Schlitz übernommen")
    x = mit_rauschen(wspr_signal("DL1ABC JN48 37", 30), -22, 3, 114 * 12000)
    e, dauer = await dm.dekodieren(x, "wspr", 14095.6, t_slot, (51.16, 10.45), {})
    z = [a for a in e if a["ruf"] == "DL1ABC"]
    pruefe(bool(z), f"WSPR künstlich −22 dB dekodiert ({dauer:.2f} s)")
    if z:
        pruefe(abs(z[0]["snr"] + 22) <= 3, f"WSPR SNR {z[0]['snr']} dB (soll −22 ± 3)")
        pruefe(abs(z[0]["frequenz_khz"] - 14097.130) < 0.003, f"WSPR Frequenz {z[0]['frequenz_khz']} kHz (soll 14097,130)")
        pruefe(z[0]["locator"] == "JN48" and z[0]["leistung_dbm"] == 37, "WSPR Locator JN48, 37 dBm")


# ---------------------------------------------------------------- 5. Nebenläufigkeit, Aufräumen
async def test_ablauf():
    print("5. Ablauf: ein Lauf gleichzeitig, Aufräumen, Frequenzwechsel")
    nachrichten = []

    async def senden(o):
        nachrichten.append(o)

    d = dm.Digimodi(senden)
    gleichzeitig = [0, 0]
    alt = dm.dekodieren

    async def langsam(*a, **k):
        gleichzeitig[0] += 1
        gleichzeitig[1] = max(gleichzeitig[1], gleichzeitig[0])
        await asyncio.sleep(0.3)
        gleichzeitig[0] -= 1
        return [], 0.3

    dm.dekodieren = langsam
    try:
        d.modus_setzen("ft4", 14080)
        for k in range(4):
            d._einreihen(np.zeros(90000, np.int16), "ft4", 14080, 1000.0 + 7.5 * k)
        await asyncio.sleep(1.5)
    finally:
        dm.dekodieren = alt
    erg = [m for m in nachrichten if m.get("ereignis") == "ergebnis"]
    pruefe(gleichzeitig[1] == 1, f"höchstens ein Dekoderlauf gleichzeitig (gemessen {gleichzeitig[1]})")
    pruefe(len(erg) == 2, f"Warteschlange: ältere Schlitze verworfen, {len(erg)} Läufe (erwartet 2)")
    # Frequenzwechsel verwirft den angefangenen Schlitz
    uhr = [1000.0]
    d._jetzt = lambda: uhr[0]
    d.modus_setzen("ft8", 14074)
    for i in range(50):
        uhr[0] += 512 / 12000
        d.audio(np.zeros(512, np.int16), 12000)
    t_vor = d._t0
    d.frequenz(7074)
    pruefe(d._t0 is None and t_vor is not None and d._slot is None and d.dial == 7074, "Frequenzwechsel leert den Puffer")
    d.modus_setzen(None)
    d.audio(np.zeros(512, np.int16), 12000)
    pruefe(d._n == 0, "ohne Modus wird kein Ton gepuffert")
    rest = [f for f in os.listdir(dm.TMP) if f.startswith("digi_")]
    pruefe(not rest, "keine temporären Dateien übrig")


# ---------------------------------------------------------------- 6. Browser
def test_browser(ft8_erg, wspr_erg):
    print("6. Browser-Modul dek_ft8.js (Testseite)")
    from playwright.sync_api import sync_playwright
    seite = os.path.join(HIER, "digimodi_testseite.html")
    if not wspr_erg:
        wspr_erg = [{"type": "digi", "modus": "wspr", "ereignis": "ergebnis", "slot": "11:12:00", "eintraege": [
            {"zeit": "11:12:00", "snr": -22, "dt": 0.3, "df_hz": 1530, "frequenz_khz": 14097.13, "text": "DL1ABC JN48 37",
             "ruf": "DL1ABC", "ziel": None, "locator": "JN48", "land": "Deutschland", "lat": 48.5, "lon": 9.0,
             "leistung_dbm": 37, "entfernung_km": 90}]}]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = b.new_page()
        fehler_js = []
        pg.on("pageerror", lambda e: fehler_js.append(str(e)))
        pg.goto("file://" + seite)
        pg.wait_for_function("window.testBereit === true", timeout=10000)
        info = pg.evaluate("testInfo()")
        pruefe(sorted(info["ids"]) == ["ft4", "ft8", "wspr"], f"drei Funkarten registriert: {info['ids']}")
        pruefe(all(f["art"] == "karte" and f["server"] for f in info["funkarten"]), "art karte, server: true")
        pruefe(all(f["modus"] == "usb" and f["filter"] == [200, 3000] for f in info["funkarten"]), "usb, Filter 200–3000 Hz")
        pruefe(all(len(f["stationen"]) >= 7 for f in info["funkarten"]), "Stationslisten vorhanden")
        pruefe(all("|" in f["hilfe"] and len(f["hilfe"]) > 200 for f in info["funkarten"]), "ausführliche Hover-Hilfen")
        r = pg.evaluate("lauf(%s, %s)" % (json.dumps("ft8"), json.dumps(ft8_erg)))
        pruefe(r["gesendet"][0] == {"cmd": "digimodus", "modus": "ft8"}, f"Start sendet {r['gesendet'][0]}")
        pruefe(r["gesendet"][-1] == {"cmd": "digimodus", "modus": None}, "stop() sendet modus null")
        n = sum(len(e["eintraege"]) for e in ft8_erg)
        pruefe(len(r["zeilen"]) == n, f"{len(r['zeilen'])} Zeilen für {n} Dekodate")
        pruefe(all(z["extra"]["klartext"] for z in r["zeilen"]), "jede Zeile hat eine deutsche Erklärung")
        cq = [z for z in r["zeilen"] if " CQ " in z["text"] and z["extra"]["art"] == "ruf"]
        pruefe(bool(cq) and all("Allgemeiner Anruf" in z["extra"]["klartext"] for z in cq), "CQ wird als „Allgemeiner Anruf“ erklärt")
        bsp = r["zeilen"][:6]
        for z in bsp:
            print(f"      {z['text']}\n        -> {z['extra']['klartext']}")
        rapp = [z for z in r["zeilen"] if z["text"].rstrip().endswith(("-03", "-07", "-08", "-12", "-13", "-15", "-16", "-17", "-19"))]
        pruefe(all("Rapport" in z["extra"]["klartext"] and "dB" in z["extra"]["klartext"] for z in rapp) and rapp,
               f"Rapporte erklärt ({len(rapp)})")
        rr = [z for z in r["zeilen"] if z["text"].rstrip().endswith("RR73")]
        pruefe(all("bestätigt" in z["extra"]["klartext"] for z in rr), "RR73 erklärt")
        pruefe(all("−" in z["text"] or "+" in z["text"] for z in r["zeilen"]), "Zeilen mit typografischem Minus/Plus")
        mit_ort = len({z["ruf"] for e in ft8_erg for z in e["eintraege"] if z["lat"] is not None and z["ruf"]})
        pruefe(len(r["karte"]) == mit_ort, f"{len(r['karte'])} Kartenpunkte (= {mit_ort} verschiedene Stationen mit Ort)")
        pruefe(all(-90 <= k["lat"] <= 90 and -180 <= k["lon"] <= 180 and k["farbe"] and k["text"] for k in r["karte"]), "Kartenpunkte gültig")
        pruefe(any(k["gross"] for k in r["karte"]) and not all(k["gross"] for k in r["karte"]), "neueste Punkte größer")
        pruefe(len({k["farbe"] for k in r["karte"]}) >= 2, "Farben nach SNR verschieden")
        st = [s for s in r["status"] if s["erkannt"]]
        pruefe(bool(st) and len(st[-1]["werte"]) == 3 and st[-1]["werte"][1] == "3 s", f"Status {st[-1] if st else r['status'][-1]}")
        pruefe(r["alt_entfernt"], "Stationen älter als 15 min verschwinden von der Karte")
        r2 = pg.evaluate("lauf(%s, %s)" % (json.dumps("wspr"), json.dumps(wspr_erg)))
        pruefe(r2["gesendet"][0] == {"cmd": "digimodus", "modus": "wspr"}, "WSPR-Start sendet digimodus wspr")
        pruefe(len(r2["karte"]) >= 1 and all("W" in z["extra"]["klartext"] or "Leistung" in z["extra"]["klartext"]
                                               for z in r2["zeilen"]), "WSPR: Karte und Leistungsangabe")
        for z in r2["zeilen"][:3]:
            print(f"      {z['text']}\n        -> {z['extra']['klartext']}")
        pg.screenshot(path=os.path.join(AUS, "testseite.png"), full_page=True)
        pruefe(not fehler_js, f"keine JavaScript-Fehler {fehler_js}")
        b.close()


async def haupt():
    test_hilfen()
    ft8 = await test_echt_ft8()
    wspr = await test_echt_wspr()
    await test_kuenstlich()
    await test_ablauf()
    return ft8, wspr


if __name__ == "__main__":
    ft8, wspr = asyncio.run(haupt())
    if "--ohne-browser" not in sys.argv:
        try:
            test_browser(ft8 or [], wspr or [])
        except Exception as e:
            pruefe(False, f"Browser-Test: {e.__class__.__name__}: {e}")
    for h in HINWEISE:
        print("Hinweis:", h)
    if FEHLER:
        print("ERGEBNIS: FEHLER")
        for f in FEHLER:
            print("  -", f)
        sys.exit(1)
    print("ERGEBNIS: BESTANDEN")
