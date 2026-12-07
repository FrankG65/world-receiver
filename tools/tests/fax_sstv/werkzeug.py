"""Hilfsfunktionen für die Fax-/SSTV-Tests: Testsignale erzeugen, Dekoder im Browser laufen lassen, Bilder vergleichen."""
import base64, io, math, os, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HIER = os.path.dirname(os.path.abspath(__file__))
PROJEKT = os.path.abspath(os.path.join(HIER, "..", "..", ".."))
SEITE = "file://" + os.path.join(HIER, "testseite.html")


# ------------------------------------------------------------------ Signalerzeugung
FEHLER_HZ = 0.0     # Verstimmung (Hz), für Tests global setzbar
SCHWUND = 0.0       # Schwund-Tiefe 0..1 (langsames Auf und Ab der Signalstärke)


def fm_aus_frequenz(fr_fn, dauer_s, fs=12000, ppm=0.0, snr_db=None, amp=0.3, seed=1, bandpass=True):
    """fr_fn(t) -> Frequenz (Hz) oder NaN (kein Träger) für wahre Zeit t (s).
    ppm > 0: die Abtastuhr des Empfängers läuft schneller (mehr Werte je echter Sekunde)."""
    fs_echt = fs * (1 + ppm * 1e-6)
    n = int(dauer_s * fs_echt)
    t = np.arange(n) / fs_echt
    f = fr_fn(t)
    traeger = ~np.isnan(f)
    f = np.where(traeger, f + FEHLER_HZ, 0.0)
    phase = 2 * np.pi * np.cumsum(f) / fs_echt
    x = amp * np.sin(phase) * traeger
    if SCHWUND:
        x = x * (1 - SCHWUND * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t)))
    rng = np.random.default_rng(seed)
    if snr_db is not None:
        # Rauschen so, dass in 2,5 kHz Bandbreite der gewünschte Abstand herrscht
        p_sig = amp ** 2 / 2
        sigma = math.sqrt(p_sig / 10 ** (snr_db / 10) * (fs / 2) / 2500)
        x = x + rng.normal(0, sigma, n)
    if bandpass:
        X = np.fft.rfft(x)
        fr = np.fft.rfftfreq(n, 1 / fs)
        X[(fr < 300) | (fr > 2800)] = 0
        x = np.fft.irfft(X, n)
    return x.astype(np.float32)


def wetterkarte(breite=1809, hoehe=300, seed=3):
    """Weiße Karte mit schwarzen Linien, Gitter, Text und einem Schachbrett-Feld (wie eine Wetterkarte)."""
    img = Image.new("L", (breite, hoehe), 255)
    d = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
    except OSError:
        font = ImageFont.load_default()
    for x in range(100, breite, 200):
        d.line([(x, 0), (x, hoehe)], fill=0, width=3)
    for y in range(40, hoehe, 80):
        d.line([(0, y), (breite, y)], fill=0, width=2)
    rng = np.random.default_rng(seed)
    for _ in range(6):
        cx, cy, r = rng.integers(200, breite - 200), rng.integers(50, hoehe - 50), rng.integers(30, 120)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=0, width=4)
    d.text((300, 120), "DWD TESTKARTE 1234", fill=0, font=font)
    for i in range(8):
        for j in range(4):
            if (i + j) % 2 == 0:
                d.rectangle([1300 + i * 40, 60 + j * 40, 1340 + i * 40, 100 + j * 40], fill=0)
    return np.asarray(img, dtype=np.float32) / 255.0


def fax_signal(bild, lpm=120, ioc=576, fs=12000, ppm=0.0, snr_db=None, vor=3.0, start=5.0, phasing=30.0,
               stopp=5.0, nach=4.0, strich_weiss=True, seed=1, startton_hz=None):
    """HF-Fax-Signal: Pause, Startton, Phasing, Bild, Stoppton, Pause. Bild: 2D-Array 0..1."""
    T = 60.0 / lpm
    H, W = bild.shape
    t_start = vor
    t_ph = t_start + start
    t_bild = t_ph + phasing
    t_stopp = t_bild + H * T
    t_ende = t_stopp + stopp
    st = startton_hz or (300 if ioc == 576 else 675)

    def fr(t):
        f = np.full(t.shape, np.nan)
        m = (t >= t_start) & (t < t_ph)
        f[m] = np.where(np.floor((t[m] - t_start) * st * 2) % 2 == 0, 2300, 1500)
        m = (t >= t_ph) & (t < t_bild)
        u = ((t[m] - t_bild) / T) % 1.0      # Zeilenphase, bezogen auf den Bildbeginn
        strich = (u < 0.025) | (u > 0.975)
        hell, dunkel = (2300, 1500) if strich_weiss else (1500, 2300)
        f[m] = np.where(strich, hell, dunkel)
        m = (t >= t_bild) & (t < t_stopp)
        r = np.floor((t[m] - t_bild) / T).astype(int)
        u = ((t[m] - t_bild) / T) % 1.0
        x = np.minimum((u * W).astype(int), W - 1)
        f[m] = 1500 + 800 * bild[np.minimum(r, H - 1), x]
        m = (t >= t_stopp) & (t < t_ende)
        f[m] = np.where(np.floor((t[m] - t_stopp) * 450 * 2) % 2 == 0, 2300, 1500)
        return f

    return fm_aus_frequenz(fr, t_ende + nach, fs, ppm, snr_db, seed=seed)


# ---- SSTV
def _martin(px):
    sc = 320 * px
    return dict(W=320, H=256, z=256, T=4.862 + 0.572 + 3 * (sc + 0.572), farbe="rgb",
                teile=[("s", 0, 4.862, 1200), ("p", 4.862, 0.572, 1500), ("g", 5.434, px), ("p", 5.434 + sc, 0.572, 1500),
                       ("b", 5.434 + sc + 0.572, px), ("p", 5.434 + 2 * sc + 0.572, 0.572, 1500),
                       ("r", 5.434 + 2 * (sc + 0.572), px), ("p", 5.434 + 3 * sc + 2 * 0.572, 0.572, 1500)])


def _scottie(px):
    sc = 320 * px
    # Zeile bezogen auf den Start-Synchronimpuls (wie im Dekoder): 0..9 ms nur in der ersten Zeile
    return dict(W=320, H=256, z=256, T=13.5 + 3 * sc, farbe="rgb", vorspann=9.0,
                teile=[("p", 9, 1.5, 1500), ("g", 10.5, px), ("p", 10.5 + sc, 1.5, 1500), ("b", 12 + sc, px),
                       ("s", 12 + 2 * sc, 9, 1200), ("p", 21 + 2 * sc, 1.5, 1500), ("r", 22.5 + 2 * sc, px)])


def _pd(W, H, px):
    sc = W * px
    return dict(W=W, H=H, z=H // 2, T=22.08 + 4 * sc, farbe="pd",
                teile=[("s", 0, 20, 1200), ("p", 20, 2.08, 1500), ("y0", 22.08, px), ("ry", 22.08 + sc, px),
                       ("by", 22.08 + 2 * sc, px), ("y1", 22.08 + 3 * sc, px)])


SSTV_MODI = {
    "M1": (44, _martin(0.4576)), "M2": (40, _martin(0.2288)),
    "S1": (60, _scottie(0.432)), "S2": (56, _scottie(0.2752)), "SDX": (76, _scottie(1.08)),
    "R36": (8, dict(W=320, H=240, z=240, T=150, farbe="r36",
                    teile=[("s", 0, 9, 1200), ("p", 9, 3, 1500), ("y", 12, 88 / 320), ("t", 100, 4.5, None),
                           ("p", 104.5, 1.5, 1900), ("c", 106, 44 / 320)])),
    "R72": (12, dict(W=320, H=240, z=240, T=300, farbe="r72",
                     teile=[("s", 0, 9, 1200), ("p", 9, 3, 1500), ("y", 12, 138 / 320), ("p", 150, 4.5, 1500),
                            ("p", 154.5, 1.5, 1900), ("ry", 156, 69 / 320), ("p", 225, 4.5, 2300),
                            ("p", 229.5, 1.5, 1900), ("by", 231, 69 / 320)])),
    "PD90": (99, _pd(320, 256, 0.532)), "PD120": (95, _pd(640, 496, 0.19)), "PD180": (96, _pd(640, 496, 0.286)),
}
SSTV_NAMEN = {"M1": "Martin 1", "M2": "Martin 2", "S1": "Scottie 1", "S2": "Scottie 2", "SDX": "Scottie DX",
              "R36": "Robot 36", "R72": "Robot 72", "PD90": "PD 90", "PD120": "PD 120", "PD180": "PD 180"}


def ycc(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    y = 0.299 * r + 0.587 * g + 0.114 * b
    cb = 128 + (b - y) * 0.564
    cr = 128 + (r - y) * 0.713
    return y, cr, cb


def sstv_signal(modus, rgb, fs=12000, ppm=0.0, snr_db=None, vor=2.0, nach=3.0, seed=1, mit_vis=True):
    """SSTV-Signal (VIS + Bild) aus einem RGB-Bild (H×W×3, 0..255, passend zur Modusgröße)."""
    code, M = SSTV_MODI[modus]
    rgb = rgb.astype(np.float64)
    y, cr, cb = ycc(rgb)
    # Ablauf als Liste (Beginn_s, Dauer_s, Frequenz oder Array)
    stuecke = []
    t = vor
    if mit_vis:
        def ton(d_ms, f):
            nonlocal t
            stuecke.append((t, d_ms / 1000, f)); t += d_ms / 1000
        ton(300, 1900); ton(10, 1200); ton(300, 1900); ton(30, 1200)
        bits = [(code >> i) & 1 for i in range(7)]
        bits.append(sum(bits) % 2)
        for b in bits:
            ton(30, 1100 if b else 1300)
        ton(30, 1200)
    t_bild = t
    T = M["T"] / 1000
    W = M["W"]
    if "vorspann" in M:
        stuecke.append((t_bild, 0.009, 1200))
    for k in range(M["z"]):
        o = t_bild + k * T
        for teil in M["teile"]:
            name, beg = teil[0], teil[1] / 1000
            if name in ("s", "p", "t"):
                f = teil[3]
                if name == "t":
                    f = 1500 if k % 2 == 0 else 2300
                if name == "s" and "vorspann" in M and False:
                    pass
                stuecke.append((o + beg, teil[2] / 1000, f))
            else:
                px = teil[2] / 1000
                if M["farbe"] == "rgb":
                    werte = rgb[k, :, "rgb".index(name)]
                elif M["farbe"] == "r72":
                    werte = {"y": y[k], "ry": cr[k], "by": cb[k]}[name]
                elif M["farbe"] == "r36":
                    if name == "y":
                        werte = y[k]
                    else:  # gerade Zeilen R-Y (aus Zeilenpaar gemittelt), ungerade B-Y
                        p = k - k % 2
                        werte = (cr[p] + cr[p + 1]) / 2 if k % 2 == 0 else (cb[p] + cb[p + 1]) / 2
                else:  # pd
                    werte = {"y0": y[2 * k], "y1": y[2 * k + 1], "ry": (cr[2 * k] + cr[2 * k + 1]) / 2,
                             "by": (cb[2 * k] + cb[2 * k + 1]) / 2}[name]
                stuecke.append((o + beg, px * W, 1500 + 800 * np.clip(werte, 0, 255) / 255))
    t_ende = t_bild + M["z"] * T
    gesamt = t_ende + nach

    def fr(tt):
        f = np.full(tt.shape, np.nan)
        for beg, dauer, wert in stuecke:
            i0, i1 = np.searchsorted(tt, [beg, beg + dauer])
            if i1 <= i0:
                continue
            if np.isscalar(wert):
                f[i0:i1] = wert
            else:
                idx = np.minimum(((tt[i0:i1] - beg) / dauer * len(wert)).astype(int), len(wert) - 1)
                f[i0:i1] = wert[idx]
        # Lücken innerhalb des Bildes (sollte es nicht geben) mit 1500 füllen
        innen = (tt >= vor) & (tt < t_ende) & np.isnan(f)
        f[innen] = 1500
        return f

    return fm_aus_frequenz(fr, gesamt, fs, ppm, snr_db, seed=seed)


def testfoto(W, H):
    """Foto aus doku/bilder als SSTV-Vorlage (RGB), sonst Farbverlauf."""
    kand = [os.path.join(PROJEKT, "doku", "bilder", n) for n in ("anl_gesamt.jpg", "anl_front.jpg")]
    for p in kand:
        if os.path.exists(p):
            return np.asarray(Image.open(p).convert("RGB").resize((W, H), Image.LANCZOS), dtype=np.float64)
    yy, xx = np.mgrid[0:H, 0:W]
    return np.stack([xx / W * 255, yy / H * 255, (xx + yy) % 64 * 4], -1)


def sprache(dauer=20.0, fs=12000, seed=5):
    """Sprachähnliches Signal: Grundton 120–280 Hz mit Obertönen, Silben-Hüllkurve, wechselnde Formanten."""
    rng = np.random.default_rng(seed)
    n = int(dauer * fs)
    t = np.arange(n) / fs
    f0 = 180 + 60 * np.sin(2 * np.pi * 0.7 * t) + 30 * np.sin(2 * np.pi * 2.3 * t)
    ph = 2 * np.pi * np.cumsum(f0) / fs
    x = np.zeros(n)
    form = 700 + 500 * np.sin(2 * np.pi * 1.7 * t) ** 2
    for h in range(1, 18):
        a = np.exp(-((h * f0 - form) / 400) ** 2) + 0.3 * np.exp(-((h * f0 - 2 * form) / 500) ** 2)
        x += a * np.sin(h * ph)
    silben = (np.sin(2 * np.pi * 4 * t + rng.uniform(0, 6)) > -0.2).astype(float)
    pausen = (np.sin(2 * np.pi * 0.25 * t) > -0.6).astype(float)
    x = x * silben * pausen
    x = 0.3 * x / (np.abs(x).max() + 1e-9) + rng.normal(0, 0.01, n)
    return x.astype(np.float32)


def rauschen(dauer=60.0, fs=12000, seed=7):
    rng = np.random.default_rng(seed)
    x = rng.normal(0, 0.1, int(dauer * fs))
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / fs)
    X[(fr < 300) | (fr > 2800)] = 0
    return np.fft.irfft(X, len(x)).astype(np.float32)


def wav_lesen(pfad):
    with wave.open(pfad, "rb") as w:
        fs = w.getframerate(); n = w.getnframes(); k = w.getnchannels(); sw = w.getsampwidth()
        roh = w.readframes(n)
    if sw == 2:
        x = np.frombuffer(roh, dtype="<i2").astype(np.float32) / 32768
    elif sw == 4:
        x = np.frombuffer(roh, dtype="<i4").astype(np.float32) / 2 ** 31
    else:
        x = (np.frombuffer(roh, dtype=np.uint8).astype(np.float32) - 128) / 128
    if k > 1:
        x = x.reshape(-1, k)[:, 0]
    return x, fs


# ------------------------------------------------------------------ Browser
class Browser:
    def __init__(self):
        from playwright.sync_api import sync_playwright
        self._pw = sync_playwright().start()
        self.browser = self._pw.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True,
                                                args=["--allow-file-access-from-files"])
        self.seite = self.browser.new_page()
        self.fehler = []
        self.seite.on("pageerror", lambda e: self.fehler.append(str(e)))
        self.seite.goto(SEITE)

    def lauf(self, funkart, x, rate=12000, optionen=None, optionen_spaeter=None, stoppen=False):
        """x: float32-Ton. optionen_spaeter: [(sekunde, id, wert)] während des Laufs setzen."""
        self.seite.evaluate("([a,b,c]) => testStart(a,b,c)", [funkart, optionen or {}, rate])
        x16 = (np.clip(x, -1, 1) * 32767).astype("<i2")
        stueck = int(rate * 30)
        spaeter = sorted(optionen_spaeter or [])
        i = 0
        while i < len(x16):
            ende = min(len(x16), i + stueck)
            if spaeter and spaeter[0][0] * rate < ende:
                ende = max(i + 1, int(spaeter[0][0] * rate))
            self.seite.evaluate("b => testFuettern(b)", base64.b64encode(x16[i:ende].tobytes()).decode())
            i = ende
            while spaeter and spaeter[0][0] * rate <= i:
                _, k, v = spaeter.pop(0)
                self.seite.evaluate("([k,v]) => testOption(k,v)", [k, v])
        erg = self.seite.evaluate("s => testEnde(s)", stoppen)
        erg["bilder"] = [Image.open(io.BytesIO(base64.b64decode(u.split(",", 1)[1]))).convert("RGB") for u in erg["bilder"]]
        erg["fehler"] = list(self.fehler); self.fehler.clear()
        return erg

    def schliessen(self):
        self.browser.close(); self._pw.stop()


# ------------------------------------------------------------------ Vergleich
def vergleich(dekodiert, original):
    """Korrelation und PSNR (dB) zwischen dekodiertem Bild (PIL) und Original (Array 0..1 bzw. 0..255)."""
    orig = np.asarray(original, dtype=np.float64)
    if orig.max() <= 1.0:
        orig = orig * 255
    if orig.ndim == 2:
        dek = np.asarray(dekodiert.convert("L").resize((orig.shape[1], orig.shape[0]), Image.BILINEAR), dtype=np.float64)
    else:
        dek = np.asarray(dekodiert.convert("RGB").resize((orig.shape[1], orig.shape[0]), Image.BILINEAR), dtype=np.float64)
    a, b = dek.ravel() - dek.mean(), orig.ravel() - orig.mean()
    korr = float((a * b).sum() / math.sqrt((a * a).sum() * (b * b).sum() + 1e-9))
    mse = float(((dek - orig) ** 2).mean())
    psnr = 10 * math.log10(255 ** 2 / max(mse, 1e-9))
    return korr, psnr


def versatz(dek_zeilen, orig_zeilen, max_v=60):
    """Horizontale Verschiebung (Pixel) zwischen zwei Zeilenstreifen per Kreuzkorrelation (zyklisch)."""
    a = dek_zeilen.mean(0) - dek_zeilen.mean(); b = orig_zeilen.mean(0) - orig_zeilen.mean()
    best, bv = 0, -1e18
    for v in range(-max_v, max_v + 1):
        c = float((np.roll(a, -v) * b).sum())
        if c > bv:
            bv, best = c, v
    return best


def schraege(dekodiert, original, streifen=30):
    """Verschiebung oben und unten (Pixel), Breite in Original-Pixeln; Differenz = Schräglauf."""
    orig = np.asarray(original, dtype=np.float64)
    if orig.max() <= 1.0:
        orig = orig * 255
    if orig.ndim == 3:
        orig = orig.mean(2)
    H = min(orig.shape[0], dekodiert.height)
    dek = np.asarray(dekodiert.convert("L").resize((orig.shape[1], dekodiert.height), Image.BILINEAR), dtype=np.float64)
    oben = versatz(dek[5:5 + streifen], orig[5:5 + streifen])
    unten = versatz(dek[H - 5 - streifen:H - 5], orig[H - 5 - streifen:H - 5])
    return oben, unten
