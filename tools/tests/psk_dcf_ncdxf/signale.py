"""Künstliche Testsignale für PSK31, DCF77 und das NCDXF-Bakennetz (12 kHz, mono)."""
import base64, re, datetime as dt
from pathlib import Path
import numpy as np

WEB = Path(__file__).resolve().parents[3] / "programm" / "web"


def b64(x):
    """Float-Ton (−1..1) -> Int16 little endian, base64 (für die Testseite)."""
    x = np.clip(np.asarray(x, dtype=np.float64), -1, 1)
    return base64.b64encode((x * 32767).astype("<i2").tobytes()).decode()


def rauschen(n, sigma, rng):
    return rng.normal(0, sigma, n)


def sigma_fuer_snr(signalleistung, snr_db, rate, bandbreite=2500.0):
    """Rauschstärke (Standardabweichung) für einen Rauschabstand in der angegebenen Bandbreite."""
    rauschleistung_band = signalleistung / 10 ** (snr_db / 10)
    return np.sqrt(rauschleistung_band * (rate / 2) / bandbreite)


# ------------------------------------------------------------------ PSK31
def varicode():
    js = (WEB / "dek_psk31.js").read_text(encoding="utf-8")
    block = js[js.index("const VARICODE = ["):js.index("];", js.index("const VARICODE = ["))]
    return re.findall(r'"([01]+)"', block)


def psk31(text, f, rate, dauer=None, amp=0.3, drift=0.0, vorlauf=1.5, rng=None):
    """BPSK31 mit Kosinus-Übergängen. Bit 0 = Phasenumkehr, Bit 1 = gleiche Phase. Gibt Ton zurück."""
    vc = varicode()
    bits = [0] * 40                       # Leerlauf (Umkehrungen) zum Einrasten
    for ch in text:
        bits += [int(b) for b in vc[ord(ch)]] + [0, 0]
    bits += [0] * 20 + [1] * 10           # Leerlauf, dann Träger als Ende
    T = 1 / 31.25
    ns = len(bits)
    n_sig = int(ns * T * rate)
    t_off = int(vorlauf * rate)
    n = n_sig + t_off + int(rate * 1.0) if dauer is None else int(dauer * rate)
    t = np.arange(n_sig) / rate
    k = np.minimum((t / T).astype(int), ns - 1)
    frac = t / T - k
    # Phasenzustand nach jedem Symbol
    zustand = np.empty(ns); p = 1.0
    for i, b in enumerate(bits):
        alt = p
        if b == 0: p = -p
        zustand[i] = p
    vor = np.concatenate([[1.0], zustand[:-1]])
    wechsel = vor != zustand
    base = np.where(wechsel[k], vor[k] * np.cos(np.pi * frac), vor[k])
    rng = rng or np.random.default_rng(1)
    ph0 = rng.uniform(0, 2 * np.pi)
    fi = f + drift * t
    phase = 2 * np.pi * np.cumsum(fi) / rate + ph0
    x = np.zeros(n)
    m = min(n_sig, n - t_off)
    x[t_off:t_off + m] = (amp * base * np.cos(phase))[:m]
    return x


# ------------------------------------------------------------------ DCF77
def dcf77_bits(lokal: dt.datetime, mesz: bool):
    """59 Bits (Sekunden 0..58) für die Minute, die mit 'lokal' beginnt (Zeit wird in der Minute davor gesendet)."""
    b = [0] * 59
    def bcd(wert, start, laenge):
        gew = [1, 2, 4, 8, 10, 20, 40, 80][:laenge]
        rest = wert; z, e = divmod(wert, 10)
        bits = []
        einer = [(e >> i) & 1 for i in range(4)]
        zehner = [(z >> i) & 1 for i in range(4)]
        allb = (einer + zehner)[:laenge]
        for i, v in enumerate(allb): b[start + i] = v
    b[1:15] = list(np.random.default_rng(lokal.minute).integers(0, 2, 14))   # Wetterbits: Zufall
    b[17] = 1 if mesz else 0
    b[18] = 0 if mesz else 1
    b[20] = 1
    bcd(lokal.minute, 21, 7); b[28] = sum(b[21:28]) % 2
    bcd(lokal.hour, 29, 6); b[35] = sum(b[29:35]) % 2
    bcd(lokal.day, 36, 6)
    wd = lokal.isoweekday()
    for i in range(3): b[42 + i] = (wd >> i) & 1
    bcd(lokal.month, 45, 5)
    bcd(lokal.year % 100, 50, 8)
    b[58] = sum(b[36:58]) % 2
    return b


def dcf77(start_utc: dt.datetime, dauer, rate, f=1000.0, snr_db=20.0, fading=0.0, mesz=False, rng=None, amp=0.3):
    """Träger mit Absenkung auf 15 % (100 ms = 0, 200 ms = 1), Sekunde 59 ohne Absenkung.
    start_utc: UTC-Zeit des ersten Abtastwerts (darf mitten in einer Sekunde liegen)."""
    rng = rng or np.random.default_rng(2)
    n = int(dauer * rate)
    t = np.arange(n) / rate
    utc0 = start_utc.replace(tzinfo=dt.timezone.utc).timestamp()
    tabs = utc0 + t                                    # absolute UTC-Sekunden
    hub = np.ones(n)
    sek_ganz = np.floor(tabs).astype(np.int64)
    frac = tabs - sek_ganz
    off = 7200 if mesz else 3600
    cache = {}
    for s in np.unique(sek_ganz):
        lok = dt.datetime.fromtimestamp(int(s) + off, dt.timezone.utc)
        sec = lok.second
        if sec == 59: continue
        minute_start = lok.replace(second=0) + dt.timedelta(minutes=1)   # Bits beschreiben die NÄCHSTE Minute
        key = minute_start
        if key not in cache: cache[key] = dcf77_bits(minute_start, mesz)
        bit = cache[key][sec]
        laenge = 0.2 if bit else 0.1
        m = (sek_ganz == s) & (frac < laenge)
        hub[m] = 0.15
    # Flanken leicht verrunden (ca. 3 ms), wie bei der Sendeantenne
    k = np.ones(int(0.003 * rate)); k /= k.sum()
    hub = np.convolve(hub, k, mode="same")
    traeger = amp * hub * np.cos(2 * np.pi * f * t + 0.3)
    if fading:
        langsam = 1 + fading * np.sin(2 * np.pi * t / 23.0) * np.sin(2 * np.pi * t / 7.3)
        traeger *= np.clip(langsam, 0.05, None)
    sigma = sigma_fuer_snr(amp ** 2 / 2, snr_db, rate)
    return traeger + rng.normal(0, sigma, n)


# ------------------------------------------------------------------ NCDXF
MORSE = {
    "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.", "G": "--.", "H": "....", "I": "..",
    "J": ".---", "K": "-.-", "L": ".-..", "M": "--", "N": "-.", "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.",
    "S": "...", "T": "-", "U": "..-", "V": "...-", "W": ".--", "X": "-..-", "Y": "-.--", "Z": "--..",
    "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...",
    "8": "---..", "9": "----.",
}
BAKEN = ["4U1UN", "VE8AT", "W6WX", "KH6RS", "ZL6B", "VK6RBP", "JA2IGY", "RR9O", "VR2B", "4S7B", "ZS6DN",
         "5Z4B", "4X6TU", "OH2B", "CS3B", "LU4AA", "OA4B", "YV5B"]
BAENDER = [14100, 18110, 21150, 24930, 28200]


def bake_huelle(ruf, rate, wpm=22, strich_abstand=1.2, strich_beginn=None):
    """Hüllkurve einer 10-s-Aussendung: Rufzeichen (100 W) und vier 1-s-Striche (100 W, 10 W, 1 W, 0,1 W).
    Werte = Amplitude relativ zu 100 W."""
    u = 1.2 / wpm
    n = int(10 * rate)
    h = np.zeros(n)
    t = 0.0
    for i, ch in enumerate(ruf):
        for j, e in enumerate(MORSE[ch]):
            d = u if e == "." else 3 * u
            h[int(t * rate):int((t + d) * rate)] = 1
            t += d + u
        t += 2 * u
    t += 4 * u
    if strich_beginn is not None: t = strich_beginn
    for k, p in enumerate([1.0, 0.1, 0.01, 0.001]):
        h[int(t * rate):int((t + 1.0) * rate)] = np.sqrt(p)
        t += strich_abstand
    return h


def ncdxf(start_utc: dt.datetime, dauer, rate, band_khz, staerken_db, dial_khz=None, rauschen_sigma=0.01,
          rng=None, ton=None):
    """staerken_db: {Rufzeichen: SNR des 100-W-Teils in 50 Hz Bandbreite (dB)}; fehlende Baken sind stumm."""
    rng = rng or np.random.default_rng(3)
    n = int(dauer * rate)
    x = rng.normal(0, rauschen_sigma, n)
    b = BAENDER.index(band_khz)
    dial = dial_khz if dial_khz is not None else band_khz - 0.7
    f = ton if ton is not None else (band_khz - dial) * 1000
    utc0 = start_utc.replace(tzinfo=dt.timezone.utc).timestamp()
    rausch50 = rauschen_sigma ** 2 * 50 / (rate / 2)            # Rauschleistung in 50 Hz
    t_ab = np.arange(n) / rate
    erster = np.floor(utc0 / 10) * 10
    s = erster
    while s < utc0 + dauer:
        slot = int(s % 180 // 10)
        bake = BAKEN[(slot - b) % 18]
        if bake in staerken_db:
            amp = np.sqrt(2 * rausch50 * 10 ** (staerken_db[bake] / 10))
            h = bake_huelle(bake, rate)
            i0 = int(round((s - utc0) * rate))
            a, e = max(0, i0), min(n, i0 + len(h))
            if e > a:
                seg = h[a - i0:e - i0]
                x[a:e] += amp * seg * np.cos(2 * np.pi * f * t_ab[a:e])
        s += 10
    return x
