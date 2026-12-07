#!/usr/bin/env python3
"""Erzeugt künstliche Morse-Testaufnahmen für schwierige Empfangslagen (mit bekanntem Solltext).

Lage wie beim Auftraggeber: USB/LSB mit 2,7-kHz-Filter, oft mehrere Morsesender gleichzeitig im Durchlass.
Ergebnis: tools/tests/aufnahmen/morse_kuenstlich/<name>.wav (12 kHz, 16 bit, mono) und Eintrag in soll.json.
Erwartung bei mehreren gleichzeitigen Signalen: NUR das stärkste wird gelesen (Solltext = sein Text), nicht gemischt.
Rauschabstand (SNR) bezogen auf 2,5 kHz Bandbreite (üblich bei Morse-Dekodern).
Zufallszahlen mit festem Startwert -> jedes Mal dieselben Dateien.
Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/morse_kuenstlich_bauen.py
"""
import json, os, wave
import numpy as np

RATE = 12000
HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, "aufnahmen", "morse_kuenstlich")

MORSE = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.", "G": "--.", "H": "....", "I": "..",
    "J": ".---", "K": "-.-", "L": ".-..", "M": "--", "N": "-.", "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.",
    "S": "...", "T": "-", "U": "..-", "V": "...-", "W": ".--", "X": "-..-", "Y": "-.--", "Z": "--..",
    "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....",
    "7": "--...", "8": "---..", "9": "----.", "/": "-..-.", "?": "..--..", "=": "-...-",
}


def tastung(text, wpm, rng=None, hand=None, wpm_ende=None):
    """Liste (ein?, dauer_s). hand = dict mit Streuung für unregelmäßige Handtastung."""
    seg = []
    n = max(1, len(text))
    for i, wort in enumerate(text.split(" ")):
        for j, z in enumerate(wort):
            # Tempo kann sich im Lauf des Textes ändern (wpm -> wpm_ende)
            w = wpm if wpm_ende is None else wpm + (wpm_ende - wpm) * (text.find(wort) / n)
            u = 1.2 / w
            for k, el in enumerate(MORSE[z]):
                d = u if el == "." else u * (hand["strich"] if hand else 3)
                if hand:
                    d *= 1 + rng.normal(0, hand["streu"])
                    if el == "-": d = u * rng.uniform(*hand["strich_bereich"])
                seg.append((True, max(0.4 * u, d)))
                if k < len(MORSE[z]) - 1:
                    seg.append((False, u * (1 + (rng.normal(0, hand["streu"]) if hand else 0))))
            if j < len(wort) - 1:
                seg.append((False, u * (rng.uniform(*hand["zeichen"]) if hand else 3)))
        seg.append((False, u * (rng.uniform(*hand["wort"]) if hand else 7)))
    return seg


def huelle(seg, start_s, laenge_s, flanke=0.005):
    """Hüllkurve (0..1) mit weichen Flanken, beginnend bei start_s."""
    h = np.zeros(int(laenge_s * RATE))
    t = start_s
    for ein, d in seg:
        if ein:
            a, b = int(t * RATE), int((t + d) * RATE)
            if b > len(h): break
            h[a:b] = 1
        t += d
    k = int(flanke * RATE)
    if k > 1:
        fenster = np.hanning(2 * k)
        fenster /= fenster.sum()
        h = np.convolve(h, fenster, mode="same")
    return h, t


def dauer(seg):
    return sum(d for _, d in seg)


def ton(f, laenge_s, drift_hz=0.0, phase=0.0):
    t = np.arange(int(laenge_s * RATE)) / RATE
    fi = f + drift_hz * t / max(t[-1], 1e-9)
    return np.sin(2 * np.pi * np.cumsum(fi) / RATE + phase)


def amp_fuer_snr(snr_db, sigma):
    # Rauschleistung in 2,5 kHz = sigma² · 2500 / (RATE/2); Tonleistung = A²/2
    pn = sigma ** 2 * 2500 / (RATE / 2)
    return np.sqrt(2 * pn * 10 ** (snr_db / 10))


def speichern(name, x):
    x = x / max(1e-9, np.max(np.abs(x))) * 0.7
    with wave.open(os.path.join(ZIEL, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def signal(text, wpm, f, snr, sigma, laenge, start=0.5, rng=None, hand=None, wiederholen=False, **kw):
    seg = tastung(text, wpm, rng, hand)
    if wiederholen:   # Text ohne Lücke wiederholen, bis die Aufnahme voll ist
        einmal = list(seg)
        while dauer(seg) + start < laenge: seg += einmal
    h, ende = huelle(seg, start, laenge)
    return amp_fuer_snr(snr, sigma) * h * ton(f, laenge, **kw), ende


def main():
    rng = np.random.default_rng(20261206)
    sigma = 1.0
    soll = json.load(open(os.path.join(ZIEL, "soll.json")))
    neu = {}

    # i) drei gleichzeitige Signale (unterschiedliche Stärke, Tonhöhe, Tempo): nur das stärkste lesen
    L = 36
    t1 = "CQ TEST DL5XY DL5XY TEST CQ TEST DL5XY DL5XY TEST"
    a, _ = signal(t1, 24, 650, -2, sigma, L, 0.8)
    b, _ = signal("OK1AB 5NN 123 TU OK1AB", 30, 1150, -9, sigma, L, 0.2, wiederholen=True, phase=1)
    c, _ = signal("CQ CQ DE F5ABC F5ABC K", 17, 1900, -12, sigma, L, 0.0, wiederholen=True, phase=2)
    speichern("i_drei_signale", a + b + c + rng.normal(0, sigma, len(a)))
    neu["i_drei_signale"] = t1

    # j) zweites Signal nur 150 Hz daneben (6 dB schwächer, anderes Tempo)
    L = 39
    t1 = "UA4ANV DE DL5XY TNX FER CALL UR RST 579 579 NAME HANS QTH BERLIN K"
    a, _ = signal(t1, 20, 800, -3, sigma, L, 0.5)
    b, _ = signal("CQ CQ DE OH2BH OH2BH K", 26, 950, -9, sigma, L, 0.0, wiederholen=True, phase=1)
    speichern("j_nachbar_150hz", a + b + rng.normal(0, sigma, len(a)))
    neu["j_nachbar_150hz"] = t1

    # k) starker Dauerträger (Störträger) im Durchlass plus schwacher Träger dicht neben dem Morsesignal
    L = 30
    t1 = "CQ CQ DE DL2XYZ DL2XYZ PSE K"
    a, _ = signal(t1, 18, 700, -4, sigma, L, 1.0)
    tr = amp_fuer_snr(8, sigma) * ton(1400, L) + amp_fuer_snr(-6, sigma) * ton(830, L, phase=0.5)
    speichern("k_traeger", a + tr + rng.normal(0, sigma, len(a)))
    neu["k_traeger"] = t1

    # l) unregelmäßige Handtastung (Strichlänge 2,4–4 Punkte, Pausen schwankend, Tempo 15 -> 20 WpM)
    L = 36
    t1 = "CQ CQ DE DL2XYZ DL2XYZ PSE K"
    hand = {"streu": 0.18, "strich": 3, "strich_bereich": (2.4, 4.0), "zeichen": (2.5, 4.5), "wort": (6, 10)}
    seg = tastung(t1, 15, rng, hand, wpm_ende=20)
    h, ende = huelle(seg, 0.7, L)
    assert ende < L, ende
    a = amp_fuer_snr(-3, sigma) * h * ton(620, L, drift_hz=15)
    speichern("l_handtaste", a + rng.normal(0, sigma, len(a)))
    neu["l_handtaste"] = t1

    # m) starker Schwund (QSB): Pegel schwankt um bis zu 20 dB, Periode ≈ 3–5 s
    L = 36
    t1 = "UA4ANV DE DL5XY TNX FER CALL UR RST 579 579 NAME HANS QTH BERLIN K"
    a, _ = signal(t1, 22, 750, 0, sigma, L, 0.5)
    t = np.arange(len(a)) / RATE
    qsb_db = -10 + 10 * np.sin(2 * np.pi * t / 4.0) + 3 * np.sin(2 * np.pi * t / 1.7 + 1)
    speichern("m_schwund_stark", a * 10 ** (qsb_db / 20) + rng.normal(0, sigma, len(a)))
    neu["m_schwund_stark"] = t1

    # n) Wechselverkehr im Contest: zwei Stationen abwechselnd auf verschiedenen Tonhöhen
    L = 40
    teile = [("CQ TEST DL5XY DL5XY TEST", 26, 700, -2, 0.5), ("OK1AB", 30, 1250, -6, 1.2),
             ("OK1AB 5NN 123", 26, 700, -2, 0.6), ("TU 5NN 045", 30, 1250, -6, 0.5), ("TU DL5XY TEST", 26, 700, -2, 0.6)]
    x = np.zeros(int(L * RATE)); t0 = 0.0; texte = []
    for txt, wpm, f, snr, pause in teile:
        t0 += pause
        s, ende = signal(txt, wpm, f, snr, sigma, L, t0)
        assert ende < L, ende
        x += s; t0 = ende; texte.append(txt)
    speichern("n_wechsel", x + rng.normal(0, sigma, len(x)))
    neu["n_wechsel"] = " ".join(texte)

    # o) einzelnes schwaches Signal (-8 dB in 2,5 kHz) – hier hilft vor allem das schmale Filter
    L = 30
    t1 = "CQ CQ DE DL2XYZ DL2XYZ PSE K"
    a, _ = signal(t1, 20, 900, -8, sigma, L, 1.0)
    speichern("o_schwach", a + rng.normal(0, sigma, len(a)))
    neu["o_schwach"] = t1

    # p) nur Rauschen (mit Bandbegrenzung wie USB): es darf KEIN Text entstehen
    L = 40
    x = rng.normal(0, sigma, int(L * RATE))
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / RATE); X[(f < 250) | (f > 2900)] *= 0.05
    speichern("p_rauschen", np.fft.irfft(X, len(x)))
    neu["p_rauschen"] = ""

    soll.update(neu)
    json.dump(soll, open(os.path.join(ZIEL, "soll.json"), "w"), ensure_ascii=False, indent=1)
    print("erzeugt:", ", ".join(neu))


if __name__ == "__main__":
    main()
