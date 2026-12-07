#!/usr/bin/env python3
"""Dauerhafter Test für die Browser-Dekoder RTTY (dek_rtty.js) und NAVTEX (dek_navtex.js).

Aufruf:
  cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/test_rtty_navtex.py
  cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/test_rtty_navtex.py --nur navtex   (nur Fälle mit „navtex“ im Namen)
  cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/test_rtty_navtex.py --ausfuehrlich

Was passiert:
  1. Künstliche Signale (bekannter Text, Rauschen in mehreren Stärken, Frequenzversatz, Drift, umgekehrte Polarität)
     werden als WAV (12 kHz) nach tools/tests/rtty_navtex/wav/ geschrieben.
  2. Chrome (Playwright, file://) lädt tools/tests/rtty_navtex/testseite.html (funkarten.js + Dekoder) und füttert
     den Ton in 512er-Blöcken.
  3. Geprüft wird: Anteil richtig erkannter Zeichen, Kopf-Erklärung bei NAVTEX, Fehlalarm (Rauschen, Sprache, Musik,
     Dauerton, fremde Funkart) erzeugt KEINEN Text, Status höchstens ~4× pro Sekunde.
  4. Echte Aufnahmen aus tools/tests/aufnahmen/ (rtty_dwd_10100.wav, rtty_dwd_7646.wav, navtex_518.wav) werden – falls
     vorhanden – dekodiert und ein Textausschnitt gezeigt (nur Information, kein Pflichtkriterium, weil der Inhalt
     unbekannt ist und die Ausbreitung schwankt). Echte Aufnahmen ANDERER Funkarten (FT8, PSK31, WSPR, …) dürfen
     dagegen keinen Text erzeugen (Pflicht, sofern vorhanden). Pflicht ist außerdem navtex_518_abend.wav (echtes
     NAVTEX von Pinneberg S): Kopf „ZCZC SE..“ mit Erklärung und lesbarer englischer Wetterbericht.
     --keine_aufnahmen überspringt alle echten Aufnahmen.
Die Ausgabe endet mit „ERGEBNIS: BESTANDEN“ oder einer Fehlerliste.
"""
import argparse
import base64
import difflib
import re
import sys
from pathlib import Path

import numpy as np

HIER = Path(__file__).resolve().parent
PROJEKT = HIER.parent.parent
sys.path.insert(0, str(HIER / "rtty_navtex"))
import signale as S  # noqa: E402

WAVDIR = HIER / "rtty_navtex" / "wav"
SEITE = HIER / "rtty_navtex" / "testseite.html"
AUFN = HIER / "aufnahmen"

TEXT_DWD = ("WETTERBERICHT DES DEUTSCHEN WETTERDIENSTES FUER DIE NORD- UND OSTSEE VON 12 UTC.\n"
            "DEUTSCHE BUCHT: SUEDWEST 5 BIS 6, SPAETER WEST 7, SEEGANG 2,5 METER.\n"
            "33012 45678 90123 SICHT GUT. LUFTDRUCK 1013 HPA, FALLEND.\n"
            "FISHER: WEST 6 BIS 7, STRICHWEISE REGEN. ENDE DER MELDUNG.\n")
TEXT_AFU = ("CQ CQ CQ DE DL1ABC DL1ABC DL1ABC PSE K\n"
            "DL1ABC DE PA3XYZ UR 599 599 NAME JAN QTH AMSTERDAM HW? DL1ABC DE PA3XYZ K\n")
TEXT_NAV = ("ZCZC SA12\nPINNEBERG NAV WARNING 123/26\nGERMAN BIGHT. LIGHT BUOY 54-10.5N 007-30.2E UNLIT.\n"
            "CANCEL THIS MSG 051200 UTC DEC 26.\nNNNN\n")
TEXT_NAV2 = "ZCZC SE45\nWEATHER FORECAST FOR GERMAN BIGHT: SW 4 TO 5, LATER W 6. SEA 2 M. VIS GOOD.\nNNNN\n"


def norm(t):
    return re.sub(r"\s+", " ", t.upper()).strip()


def trefferquote(soll, ist):
    """Anteil der Soll-Zeichen, die in richtiger Reihenfolge in der Ausgabe stehen."""
    a, b = norm(soll), norm(ist)
    if not a:
        return 0.0
    m = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return sum(x.size for x in m.get_matching_blocks()) / len(a)


def b64(x):
    d = np.clip(np.asarray(x) * 32767, -32768, 32767).astype("<i2")
    return base64.b64encode(d.tobytes()).decode()


def faelle():
    F = []
    # name, dekoder, signal, optionen, soll-text (None = Fehlalarm-Test), mindestquote, khz
    wdh = lambda t, n: t * n  # noqa: E731
    F.append(("rtty_dwd_stark", "rtty", S.mischen(S.rtty(TEXT_DWD, 50, 450, 1000), 15, seed=11), {}, TEXT_DWD, 0.95, 10099.8))
    F.append(("rtty_dwd_mittel_drift", "rtty", S.mischen(S.rtty(TEXT_DWD, 50, 450, 1310, drift=0.3), 5, seed=12), {}, TEXT_DWD, 0.92, 0))
    F.append(("rtty_dwd_schwach", "rtty", S.mischen(S.rtty(TEXT_DWD, 50, 450, 1700), 0, seed=13), {}, TEXT_DWD, 0.75, 0))
    F.append(("rtty_dwd_fest_eingestellt", "rtty", S.mischen(S.rtty(TEXT_DWD, 50, 450, 1000), 8, seed=14),
              {"baud": "50", "shift": "450", "invers": "normal"}, TEXT_DWD, 0.95, 0))
    F.append(("rtty_afu_invers", "rtty", S.mischen(S.rtty(wdh(TEXT_AFU, 2), 45.45, 170, 2125, invers=True), 10, seed=15), {}, wdh(TEXT_AFU, 2), 0.92, 0))
    F.append(("rtty_75bd_850", "rtty", S.mischen(S.rtty(TEXT_DWD, 75, 850, 1500), 10, seed=16), {}, TEXT_DWD, 0.92, 0))
    F.append(("rtty_lw_85hz", "rtty", S.mischen(S.rtty(TEXT_DWD, 50, 85, 1000), 12, seed=17), {}, TEXT_DWD, 0.85, 0))
    F.append(("navtex_stark", "navtex", S.mischen(S.navtex(TEXT_NAV, 1700), 15, seed=21), {}, TEXT_NAV, 0.95, 516.3))
    F.append(("navtex_mittel_drift", "navtex", S.mischen(S.navtex(TEXT_NAV2, 1550, drift=0.3), 3, seed=22), {}, TEXT_NAV2, 0.92, 516.3))
    F.append(("navtex_schwach", "navtex", S.mischen(S.navtex(TEXT_NAV, 1700), -2, seed=23), {}, TEXT_NAV, 0.75, 516.3))
    F.append(("navtex_invers_490", "navtex", S.mischen(S.navtex(TEXT_NAV.replace("SA12", "LB01"), 1000, invers=True), 10, seed=24), {},
              TEXT_NAV.replace("SA12", "LB01"), 0.95, 488.3))
    F.append(("rtty_sehr_schwach_-6dB", "rtty", S.mischen(S.rtty(TEXT_DWD, 50, 450, 1000), -6, seed=41), {}, TEXT_DWD, 0.85, 0))
    F.append(("rtty_schwund_10dB", "rtty", S.mischen(S.rtty(TEXT_DWD, 50, 450, 1000, schwund=True), 10, seed=60), {}, TEXT_DWD, 0.88, 0))
    F.append(("rtty_ende_dann_rauschen", "rtty", S.mischen(S.rtty(TEXT_AFU, 45.45, 170, 1500), 6, seed=42, nach_s=40), {}, TEXT_AFU, 0.9, 0))
    F.append(("navtex_sehr_schwach_-5dB", "navtex", S.mischen(S.navtex(TEXT_NAV), -5, seed=65), {}, TEXT_NAV, 0.9, 516.3))
    F.append(("navtex_schwund_10dB", "navtex", S.mischen(S.navtex(TEXT_NAV, schwund=True), 10, seed=80), {}, TEXT_NAV, 0.9, 516.3))
    F.append(("navtex_ende_dann_rauschen", "navtex", S.mischen(S.navtex(TEXT_NAV2), 6, seed=43, nach_s=40), {}, TEXT_NAV2, 0.9, 516.3))
    # Fehlalarm: nichts darf als Text erscheinen
    for dek in ("rtty", "navtex"):
        F.append((f"{dek}_fehlalarm_rauschen", dek, S.mischen(S.rauschen(180, seed=31) * 0, -100, seed=31), {}, None, 0, 0))
        F.append((f"{dek}_fehlalarm_sprache", dek, S.mischen(S.sprache(60), 20, seed=32), {}, None, 0, 0))
        F.append((f"{dek}_fehlalarm_musik", dek, S.mischen(S.musik(60), 20, seed=33), {}, None, 0, 0))
        F.append((f"{dek}_fehlalarm_dauerton", dek, S.mischen(S.dauerton(30) + 0.5 * S.dauerton(30, 1450), 20, seed=34), {}, None, 0, 0))
    F.append(("rtty_fehlalarm_navtexsignal", "rtty", S.mischen(S.navtex(TEXT_NAV * 2, 1700), 15, seed=35), {}, None, 0, 0))
    F.append(("navtex_fehlalarm_rttysignal", "navtex", S.mischen(S.rtty(TEXT_AFU * 2, 45.45, 170, 1700), 15, seed=36), {}, None, 0, 0))
    return F


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--nur", default="")
    ap.add_argument("--ausfuehrlich", action="store_true")
    ap.add_argument("--keine_aufnahmen", action="store_true")
    arg = ap.parse_args()
    from playwright.sync_api import sync_playwright

    WAVDIR.mkdir(parents=True, exist_ok=True)
    fehler = []
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True)
        page = br.new_page()
        konsole = []
        page.on("console", lambda m: konsole.append(m.text) if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: konsole.append(str(e)))
        page.goto(SEITE.as_uri())
        page.wait_for_function("typeof dekodiere === 'function' && FUNKARTEN.length >= 2")
        info = page.evaluate("FUNKARTEN.map(f => [f.id, f.art, f.stationen.length, (f.hilfe||'').includes('|')])")
        print("Registriert:", info)
        for fid in ("rtty", "navtex"):
            if not any(i[0] == fid and i[1] == "text" and i[2] > 0 and i[3] for i in info):
                fehler.append(f"Funkart {fid} nicht (vollständig) registriert")

        print(f"\n{'Fall':34s} {'Quote':>6s} {'Zeichen':>7s} {'erkannt ab':>10s} {'Rechenzeit':>10s}  Bewertung")
        for name, dek, x, opt, soll, minq, khz in faelle():
            if arg.nur and arg.nur not in name:
                continue
            S.schreibe_wav(WAVDIR / f"{name}.wav", x)
            e = page.evaluate("([d, b, r, o, k]) => dekodiere(d, b, r, o, k)", [dek, b64(x), S.RATE, opt, khz])
            text = e["text"]
            zeichen = len(text.strip())
            status_rate = e["statusAufrufe"] / e["dauer"]
            erk = f"{e['ersteZeichenBei']:.1f} s" if e["ersteZeichenBei"] is not None else "–"
            ok = True
            if soll is None:
                q = None
                if zeichen > 3 or e["zeilen"]:
                    ok = False
                    fehler.append(f"{name}: Fehlalarm – {zeichen} Zeichen ausgegeben: {text.strip()[:80]!r}")
                bew = "kein Text (gut)" if ok else "FEHLALARM"
            else:
                q = trefferquote(soll, text)
                if q < minq:
                    ok = False
                    fehler.append(f"{name}: nur {q:.0%} richtig (verlangt {minq:.0%})")
                if zeichen > len(norm(soll)) + 15:
                    ok = False
                    fehler.append(f"{name}: {zeichen} Zeichen ausgegeben, erwartet höchstens {len(norm(soll)) + 15} (Zeichensalat?)")
                bew = "ok" if ok else "ZU WENIG"
                if dek == "navtex":
                    koepfe = [z for z in e["zeilen"] if z["text"].startswith("ZCZC")]
                    if not koepfe or "B2" not in koepfe[0]["extra"].get("klartext", ""):
                        if q >= 0.75:
                            ok = False
                            fehler.append(f"{name}: keine Kopf-Erklärung (ZCZC) ausgegeben")
                    elif arg.ausfuehrlich:
                        print("   Kopf:", koepfe[0]["extra"]["klartext"])
            if status_rate > 4.5:
                fehler.append(f"{name}: Status zu oft ({status_rate:.1f}/s)")
            print(f"{name:34s} {('%.0f%%' % (q * 100)) if q is not None else '–':>6s} {zeichen:7d} {erk:>10s} "
                  f"{e['rechenzeit']:7.2f} s  {bew}  ({e['dauer']:.0f} s Ton)")
            if arg.ausfuehrlich or not ok:
                print("   Text:", repr(text[:300]))
                print("   Status:", e["letzterStatus"].get("text") if e.get("letzterStatus") else None)

        # ---------------------------------------------------------------- echte Aufnahmen (nur Information)
        if not arg.keine_aufnahmen:
            print("\nEchte Aufnahmen:")
            for datei, dek, khz in (("rtty_dwd_10100.wav", "rtty", 10099.8), ("rtty_dwd_7646.wav", "rtty", 7645.0),
                                    ("navtex_518.wav", "navtex", 516.3), ("navtex_518_nacht.wav", "navtex", 516.3)):
                p = AUFN / datei
                if not p.exists() or p.stat().st_size < 10000:
                    print(f"  {datei}: nicht vorhanden oder leer – übersprungen")
                    continue
                x, rate = S.lese_wav(p)
                e = page.evaluate("([d, b, r, o, k]) => dekodiere(d, b, r, o, k)", [dek, b64(x), rate, {}, khz])
                anteil = e["erkanntBloecke"] / max(1, e["statusAufrufe"])
                print(f"  {datei}: {e['dauer']:.0f} s, erkannt in {anteil:.0%} der Zeit, {len(e['text'].strip())} Zeichen, "
                      f"Rechenzeit {e['rechenzeit']:.1f} s")
                print("    Status:", e["letzterStatus"].get("text") if e.get("letzterStatus") else None)
                for z in e["zeilen"][:6]:
                    print(f"    [{z['t']} s] {z['text']} – {z['extra'].get('klartext', '')}")
                ausschnitt = e["text"].strip()
                print("    Text:", (ausschnitt[:600] if arg.ausfuehrlich else ausschnitt[:300]).replace("\n", "⏎") or "(kein Text)")
            # Pflicht: echte NAVTEX-Aufnahme mit Signal (Pinneberg S, 05.12.2026 19:00 UTC, Wetterbericht Deutsche Bucht)
            p = AUFN / "navtex_518_abend.wav"
            if p.exists() and p.stat().st_size > 10000:
                x, rate = S.lese_wav(p)
                e = page.evaluate("([d, b, r, o, k]) => dekodiere(d, b, r, o, k)", ["navtex", b64(x), rate, {}, 516.3])
                t = norm(e["text"])
                woerter = ["NAVTEX-HAMBURG", "WEATHERFORECAST", "GERMAN", "SATURDAY", "SUNDAY", "WIND", "VISIBILITY",
                           "NORTHWESTERN", "METER", "SEA:"]
                gefunden = [w for w in woerter if w in t]
                koepfe = [z for z in e["zeilen"] if z["text"].startswith("ZCZC")]
                print(f"\n  navtex_518_abend.wav (Pflicht): {len(t)} Zeichen, Wörter {len(gefunden)}/{len(woerter)}, Köpfe: "
                      + "; ".join(z["text"] for z in koepfe))
                if koepfe:
                    print("    Erklärung:", koepfe[0]["extra"].get("klartext", ""))
                print("    Text:", e["text"].strip()[:400].replace("\n", "⏎"))
                if len(gefunden) < 8:
                    fehler.append(f"navtex_518_abend.wav: nur {len(gefunden)} von {len(woerter)} erwarteten Wörtern lesbar")
                if not any(z["text"].startswith("ZCZC S") and "Pinneberg" in z["extra"].get("klartext", "")
                           and "Wettervorhersage" in z["extra"].get("klartext", "") for z in koepfe):
                    fehler.append("navtex_518_abend.wav: Kopf „ZCZC SE..“ (Pinneberg, Wettervorhersage) nicht erkannt")

            # Aufnahmen anderer Funkarten (FT8, PSK31, WSPR, Baken, Morse): dürfen KEINEN Text erzeugen (Pflicht)
            print("\nFehlalarm-Prüfung mit echten Aufnahmen anderer Funkarten:")
            for datei in ("ft8_14074.wav", "psk31_14070.wav", "wspr_14095.wav", "ncdxf_14100.wav", "z_echt_7015.wav",
                          "h_dl1abc.wav", "dcf77.wav", "fax_dwd_7880.wav", "sstv_14230.wav"):
                p = AUFN / datei
                if not p.exists() or p.stat().st_size < 10000:
                    continue
                x, rate = S.lese_wav(p)
                for dek in ("rtty", "navtex"):
                    e = page.evaluate("([d, b, r, o, k]) => dekodiere(d, b, r, o, k)", [dek, b64(x), rate, {}, 0])
                    z = len(e["text"].strip())
                    print(f"  {datei:20s} {dek:7s} {e['dauer']:5.0f} s  {z:4d} Zeichen  {'gut' if z <= 3 else 'FEHLALARM'}")
                    if z > 3:
                        fehler.append(f"{datei} mit {dek}: Fehlalarm, {z} Zeichen: {e['text'].strip()[:60]!r}")
        if konsole:
            fehler.append("Browser-Konsole: " + " | ".join(konsole[:5]))
        br.close()

    print()
    if fehler:
        print("FEHLER:")
        for f in fehler:
            print("  -", f)
        print("ERGEBNIS: NICHT BESTANDEN")
        return 1
    print("ERGEBNIS: BESTANDEN")
    return 0


if __name__ == "__main__":
    sys.exit(main())
