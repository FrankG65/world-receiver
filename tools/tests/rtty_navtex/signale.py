"""Künstliche RTTY- und NAVTEX-Signale (12 kHz, mono) für die Dekoder-Tests.

Alles mit festem Zufalls-Startwert, damit die Tests wiederholbar sind.
"""
import wave
import numpy as np

RATE = 12000

# ---------------------------------------------------------------- Baudot / ITA2
BUCHST = ["", "E", "\n", "A", " ", "S", "I", "U", "\r", "D", "R", "J", "N", "F", "C", "K",
          "T", "Z", "L", "W", "H", "Y", "P", "Q", "O", "B", "G", "", "M", "X", "V", ""]
ZIFF = ["", "3", "\n", "-", " ", "'", "8", "7", "\r", "", "4", "", ",", "!", ":", "(",
        "5", "+", ")", "2", "#", "6", "0", "1", "9", "?", "&", "", ".", "/", "=", ""]


def baudot_codes(text):
    """Text -> Liste von 5-Bit-Codes mit Buchstaben/Ziffern-Umschaltung (beginnt mit LTRS)."""
    codes, umsch = [31, 31], 0
    for ch in text.upper():
        if ch == "\n":
            codes += [8, 2]
            continue
        if ch in BUCHST and ch not in (" ", "\r"):
            if umsch != 0:
                codes.append(31); umsch = 0
            codes.append(BUCHST.index(ch))
        elif ch == " ":
            codes.append(4)
        elif ch in ZIFF:
            if umsch != 1:
                codes.append(27); umsch = 1
            codes.append(ZIFF.index(ch))
    return codes


def fsk(bits_dauer, f_mark, f_space, drift_hz_pro_s=0.0, rate=RATE, schwund=False):
    """bits_dauer: Liste (bit, dauer_in_s) -> phasenkontinuierliches FSK-Signal (Amplitude 1).
    schwund=True: selektiver Schwund – Mark- und Space-Ton schwanken unabhängig (bis -20 dB)."""
    n_ges = int(sum(d for _, d in bits_dauer) * rate) + 1
    f = np.empty(n_ges)
    t, i = 0.0, 0
    for b, d in bits_dauer:
        t += d
        j = min(n_ges, int(round(t * rate)))
        f[i:j] = f_mark if b else f_space
        i = j
    f[i:] = f_mark
    ist_mark = f == f_mark
    f = f + drift_hz_pro_s * np.arange(n_ges) / rate
    x = np.sin(2 * np.pi * np.cumsum(f) / rate)
    if schwund:
        t = np.arange(n_ges) / rate
        am = 0.55 + 0.45 * np.sin(2 * np.pi * 0.21 * t)
        asp = 0.55 + 0.45 * np.sin(2 * np.pi * 0.33 * t + 2.0)
        x *= np.where(ist_mark, am, asp)
    return x


def rtty(text, baud=50.0, shift=450.0, mitte=1000.0, invers=False, stopp=1.5, vorlauf_mark=1.0, drift=0.0, schwund=False):
    T = 1.0 / baud
    bits = [(1, vorlauf_mark)]
    for c in baudot_codes(text):
        bits.append((0, T))
        for i in range(5):
            bits.append(((c >> i) & 1, T))
        bits.append((1, stopp * T))
    bits.append((1, 0.5))
    hi, lo = mitte + shift / 2, mitte - shift / 2
    fm, fs = (lo, hi) if invers else (hi, lo)
    return fsk(bits, fm, fs, drift, schwund=schwund)


# ---------------------------------------------------------------- CCIR 476 / NAVTEX
CCIR = {
    0x47: "A", 0x72: "B", 0x1D: "C", 0x53: "D", 0x56: "E", 0x1B: "F", 0x35: "G", 0x69: "H", 0x4D: "I",
    0x17: "J", 0x1E: "K", 0x65: "L", 0x39: "M", 0x59: "N", 0x71: "O", 0x2D: "P", 0x2E: "Q", 0x55: "R",
    0x4B: "S", 0x74: "T", 0x4E: "U", 0x3C: "V", 0x27: "W", 0x3A: "X", 0x2B: "Y", 0x63: "Z",
}
CCIR_Z = {0x47: "-", 0x72: "?", 0x1D: ":", 0x1B: "!", 0x35: "&", 0x4D: "8", 0x1E: "(", 0x65: ")", 0x39: ".",
          0x59: ",", 0x71: "9", 0x2D: "0", 0x2E: "1", 0x55: "4", 0x4B: "'", 0x74: "5", 0x4E: "7", 0x3C: "=",
          0x27: "2", 0x3A: "/", 0x2B: "6", 0x63: "+", 0x56: "3"}
LTRS, FIGS, SP, LF, CR, ALPHA, RPT = 0x5A, 0x36, 0x5C, 0x6C, 0x78, 0x0F, 0x66


def ccir_codes(text):
    out, umsch = [LTRS], 0
    b_inv = {v: k for k, v in CCIR.items()}
    z_inv = {v: k for k, v in CCIR_Z.items()}
    for ch in text.upper():
        if ch == "\n":
            out += [CR, LF]
        elif ch == " ":
            out.append(SP)
        elif ch in b_inv:
            if umsch:
                out.append(LTRS); umsch = 0
            out.append(b_inv[ch])
        elif ch in z_inv:
            if not umsch:
                out.append(FIGS); umsch = 1
            out.append(z_inv[ch])
    return out


def navtex(text, mitte=1700.0, phasing_s=4.0, invers=False, drift=0.0, schwund=False):
    """SITOR-B/FEC: DX auf geraden Plätzen, RX (Wiederholung) 5 Plätze später."""
    T = 0.01
    n_ph = int(phasing_s / 0.14)
    dx = [ALPHA] * n_ph + ccir_codes(text) + [ALPHA] * 6
    slots = []
    for i, c in enumerate(dx):
        slots.append(c)
        k = i - 2                            # RX auf Platz 2i+1 wiederholt DX-Zeichen von Platz 2(i-2) = 2i-4 ... +5
        slots.append(dx[k] if k >= n_ph else RPT)
    bits = []
    for c in slots:
        for b in range(7):                   # niedrigstwertiges Bit zuerst (wie echte NAVTEX-Sender)
            bits.append(((c >> b) & 1, T))
    hi, lo = mitte + 85, mitte - 85
    fm, fs = (lo, hi) if invers else (hi, lo)
    return fsk(bits, fm, fs, drift, schwund=schwund)


# ---------------------------------------------------------------- Störer / Fehlalarm-Signale
def rauschen(sek, seed=1):
    return np.random.default_rng(seed).normal(0, 1, int(sek * RATE))


def sprache(sek, seed=2):
    """Grobe Sprach-Nachbildung: Stimmgrundton 100–180 Hz mit Obertönen, Formanten und Silbenrhythmus."""
    rng = np.random.default_rng(seed)
    n = int(sek * RATE); t = np.arange(n) / RATE
    f0 = 140 + 30 * np.sin(2 * np.pi * 0.4 * t) + 15 * np.sin(2 * np.pi * 2.3 * t + 1)
    ph = 2 * np.pi * np.cumsum(f0) / RATE
    x = np.zeros(n)
    form = [(500, 120), (1500, 200), (2500, 300)]
    for h in range(1, 20):
        fh = 140 * h
        g = sum(np.exp(-((fh - fc) / bw) ** 2) for fc, bw in form) + 0.05
        x += g * np.sin(h * ph) / h ** 0.5
    silben = np.clip(np.sin(2 * np.pi * 3.7 * t + rng.uniform(0, 6)) + 0.3 * rng.normal(size=1)[0], 0, None)
    silben *= (rng.uniform(size=int(sek) + 1)[(t).astype(int)] > 0.2)
    return x * silben


def musik(sek, seed=3):
    """Akkorde/Töne, die alle 0,3 s wechseln (Rundfunk-Musik als AM-Ton)."""
    rng = np.random.default_rng(seed)
    n = int(sek * RATE); x = np.zeros(n)
    seg = int(0.3 * RATE)
    for a in range(0, n, seg):
        t = np.arange(min(seg, n - a)) / RATE
        for _ in range(3):
            f = 220 * 2 ** (rng.integers(0, 36) / 12)
            x[a:a + len(t)] += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * rng.uniform(0.3, 1)
    return x


def dauerton(sek, f=1000.0):
    t = np.arange(int(sek * RATE)) / RATE
    return np.sin(2 * np.pi * f * t)


def mischen(signal, snr_db, seed=5, vor_s=1.0, nach_s=1.0):
    """Signal (Amplitude 1) mit weißem Rauschen; SNR bezogen auf 3 kHz Bandbreite."""
    rng = np.random.default_rng(seed)
    s = np.concatenate([np.zeros(int(vor_s * RATE)), signal, np.zeros(int(nach_s * RATE))])
    p_sig = 0.5                                     # Leistung eines Sinus mit Amplitude 1
    sigma = np.sqrt(p_sig / 10 ** (snr_db / 10) * (RATE / 2) / 3000)
    x = s + rng.normal(0, sigma, len(s))
    return x / (np.max(np.abs(x)) * 1.05)


def schreibe_wav(pfad, x, rate=RATE):
    d = np.clip(x * 32767, -32768, 32767).astype("<i2")
    with wave.open(str(pfad), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(round(rate))); w.writeframes(d.tobytes())


def lese_wav(pfad):
    with wave.open(str(pfad), "rb") as w:
        rate, n, ch = w.getframerate(), w.getnframes(), w.getnchannels()
        d = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float64)
    if ch > 1:
        d = d.reshape(-1, ch).mean(axis=1)
    return d / 32768.0, rate
