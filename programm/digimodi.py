"""Weltempfänger – Auswertung der Digitalarten FT8, FT4 und WSPR im Server.

Der Ton des KiwiSDR (12 kHz, int16 big-endian) wird gepuffert, an den UTC-Zeitschlitzen ausgerichtet
(FT8 15 s, FT4 7,5 s, WSPR 2 min ab gerader Minute) und am Schlitzende als WAV-Datei an einen bewährten
freien Dekoder übergeben:
  FT8/FT4: decode_ft8 aus ft8_lib (Kārlis Goba, MIT-Lizenz)            -> tools/ft8/decode_ft8
  WSPR:    wsprd aus WSJT-X (Joe Taylor K1JT, Steven Franke K9AN, GPLv3) -> tools/wspr/wsprd
Bauen: cd ~/Weltempfaenger && tools/digimodi_bauen.sh

Schnittstelle zum Server:
  dm = Digimodi(senden)                  senden: async-Funktion, schickt ein JSON-fähiges Dict an den Browser
  dm.modus_setzen("ft8"|"ft4"|"wspr"|None, dial_khz)
  dm.audio(pcm_be16_bytes, rate)         für jeden Tonblock (nicht awaiten; arbeitet nur, wenn ein Modus aktiv ist)
  dm.frequenz(dial_khz)                  bei jeder Abstimmung
  dm.standort_setzen(lat, lon, name)     optional: Bezugspunkt für Entfernungsangaben (Vorgabe: einstellungen.json)
  dm.zuruecksetzen()                     optional: nach Neuverbindung (Puffer leeren)
"""
import asyncio
import json
import logging
import math
import os
import re
import tempfile
import time
from datetime import datetime, timezone

import numpy as np

try:
    from verzeichnis import CACHE, DATA, LAENDER_DE, haversine
except ImportError:  # Aufruf aus einem anderen Ordner (Tests)
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from verzeichnis import CACHE, DATA, LAENDER_DE, haversine

log = logging.getLogger("weltempfaenger.digimodi")

HIER = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(os.path.dirname(HIER), "tools")
EXE = ".exe" if os.name == "nt" else ""   # Windows: Dekoder als .exe (aus dem Windows-Paket)
FT8_PROG = os.path.join(TOOLS, "ft8", "decode_ft8" + EXE)
WSPR_PROG = os.path.join(TOOLS, "wspr", "wsprd" + EXE)
WSPR_DATEN = os.path.join(TOOLS, "wspr", "daten")     # Hash-Tabelle von wsprd (Rufzeichen von Typ-2/3-Meldungen)
TMP = os.path.join(TOOLS, "tmp")
try:   # Programmordner schreibgeschützt (z. B. unter C:\Programme)? Dann Zwischendateien im System-Temp-Ordner
    os.makedirs(TMP, exist_ok=True); open(os.path.join(TMP, ".probe"), "w").close(); os.remove(os.path.join(TMP, ".probe"))
except OSError:
    TMP = os.path.join(tempfile.gettempdir(), "weltempfaenger")
    WSPR_DATEN = os.path.join(TMP, "wspr_daten")

RATE = 12000

# Schlitzlänge, benötigte Tonlänge (ab Schlitzbeginn), erlaubte Lücke am Anfang (s)
MODI = {
    "ft8": {"periode": 15.0, "laenge": 15.0, "luecke": 0.4, "name": "FT8"},
    "ft4": {"periode": 7.5, "laenge": 7.5, "luecke": 0.4, "name": "FT4"},
    "wspr": {"periode": 120.0, "laenge": 114.0, "luecke": 2.0, "name": "WSPR"},
}

# Ton-Parameter für die eigene SNR-Schätzung (Symbol-Länge in Abtastwerten, Töne, Symbole, Startzeit)
SNR_PARAM = {
    "ft8": {"nsym": 1920, "toene": 8, "symbole": 79},
    "ft4": {"nsym": 576, "toene": 4, "symbole": 103},
}


# ---------------------------------------------------------------- Locator, Rufzeichen
LOC_RE = re.compile(r"^[A-R]{2}[0-9]{2}([A-X]{2})?$", re.I)
RUF_RE = re.compile(r"^(?:[A-Z0-9]{1,4}/)?(?:[A-Z]{1,2}|[0-9][A-Z]|[A-Z][0-9])[0-9][A-Z0-9]*[A-Z](?:/[A-Z0-9]{1,4})?$")


def ist_locator(s):
    s = (s or "").upper()
    return bool(LOC_RE.match(s)) and s != "RR73"


def locator_zu_latlon(loc):
    """Maidenhead-Locator (4 oder 6 Stellen) -> Mittelpunkt (lat, lon) oder None."""
    if not ist_locator(loc):
        return None
    l = loc.upper()
    lon = (ord(l[0]) - 65) * 20 - 180 + int(l[2]) * 2
    lat = (ord(l[1]) - 65) * 10 - 90 + int(l[3])
    if len(l) == 6:
        lon += (ord(l[4]) - 65) * (2 / 24) + 1 / 24
        lat += (ord(l[5]) - 65) * (1 / 24) + 1 / 48
    else:
        lon += 1
        lat += 0.5
    return round(lat, 4), round(lon, 4)


_CTY = None


def cty_tabelle(pfad=None):
    """Liest cty.dat (country-files.com) aus dem Datenordner.
    Ergebnis: {"praefixe": {präfix: (land_de, lat, lon)}, "rufzeichen": {ruf: (land_de, lat, lon)}}.
    cty.dat speichert die Länge positiv nach WESTEN – hier umgerechnet auf die übliche Form (Ost positiv)."""
    global _CTY
    if _CTY is not None and pfad is None:
        return _CTY
    pfad = pfad or os.path.join(CACHE, "cty.dat")
    praefixe, exakt = {}, {}
    try:
        with open(pfad, encoding="latin-1") as f:
            txt = f.read()
    except OSError:
        txt = ""
    for block in txt.split(";"):
        block = block.strip()
        if not block:
            continue
        kopf, _, rest = block.partition("\n")
        teile = [t.strip() for t in kopf.split(":")]
        if len(teile) < 8:
            continue
        name = LAENDER_DE.get(teile[0], teile[0])
        try:
            lat, lon = float(teile[4]), -float(teile[5])
        except ValueError:
            lat = lon = None
        haupt = teile[7].lstrip("*")
        praefixe.setdefault(haupt, (name, lat, lon))
        for eintrag in rest.replace("\n", " ").split(","):
            eintrag = eintrag.strip()
            m = re.search(r"<([-\d.]+)/([-\d.]+)>", eintrag)   # eigene Koordinaten für diesen Präfix
            la, lo = (float(m.group(1)), -float(m.group(2))) if m else (lat, lon)
            e = re.sub(r"[\(\[\{<~].*$", "", eintrag)
            if not e:
                continue
            if e.startswith("="):
                exakt[e[1:]] = (name, la, lo)
            else:
                praefixe[e] = (name, la, lo)
    tab = {"praefixe": praefixe, "rufzeichen": exakt}
    if pfad == os.path.join(CACHE, "cty.dat") and praefixe:
        _CTY = tab
    return tab


def ruf_basis(ruf):
    """Entfernt <>, /P, /M, /R, /QRP usw.; „EA8/DL1ABC“ bleibt zum Nachschlagen erhalten."""
    r = (ruf or "").strip("<>").upper()
    teile = [t for t in r.split("/") if t]
    ende = {"P", "M", "MM", "AM", "R", "QRP", "A", "LH"}
    while len(teile) > 1 and (teile[-1] in ende or teile[-1].isdigit()):
        teile.pop()
    return "/".join(teile)


def land_von_rufzeichen(ruf, tab=None):
    """Rufzeichen -> (land_de, lat, lon) oder (None, None, None)."""
    tab = tab or cty_tabelle()
    r = ruf_basis(ruf)
    if not r or r == "...":
        return None, None, None
    if r in tab["rufzeichen"]:
        return tab["rufzeichen"][r]
    teile = r.split("/")
    # „Gastland/Rufzeichen“: der kürzere Teil vor dem Schrägstrich ist der Landespräfix
    kandidaten = [teile[0], teile[1]] if len(teile) > 1 and len(teile[0]) < len(teile[1]) else [max(teile, key=len)]
    for t in kandidaten:
        if t in tab["rufzeichen"]:
            return tab["rufzeichen"][t]
        for n in range(len(t), 0, -1):
            e = tab["praefixe"].get(t[:n])
            if e:
                return e
    return None, None, None


# ---------------------------------------------------------------- Nachrichten zerlegen
CQ_WOERTER = {"CQ", "QRZ", "DE"}


def nachricht_zerlegen(text):
    """FT8/FT4-Text -> (ruf, ziel, locator, zusatz). ruf = sendende Station."""
    t = text.split()
    ruf = ziel = loc = None
    zusatz = ""
    if not t:
        return ruf, ziel, loc, zusatz
    if t[0] in CQ_WOERTER:
        ziel = t[0]
        rest = t[1:]
        # CQ DX / CQ POTA / CQ 123 …: Zusatz vor dem Rufzeichen
        if len(rest) >= 2 and not RUF_RE.match(rest[0].strip("<>")) and RUF_RE.match(rest[1].strip("<>")):
            ziel = f"{t[0]} {rest[0]}"
            rest = rest[1:]
        if rest:
            ruf = rest[0]
            if len(rest) > 1 and ist_locator(rest[1]):
                loc = rest[1].upper()
            zusatz = " ".join(rest[1:])
    elif len(t) >= 2 and (RUF_RE.match(t[1].strip("<>")) or t[1].startswith("<")):
        ziel, ruf = t[0], t[1]
        if len(t) > 2 and ist_locator(t[2]):
            loc = t[2].upper()
        zusatz = " ".join(t[2:])
    else:
        zusatz = text
    if ruf:
        ruf = ruf.strip("<>")
        if ruf == "...":
            ruf = None
    if ziel:
        ziel = ziel.strip("<>")
    return ruf, ziel, loc, zusatz


def wspr_zerlegen(text):
    """WSPR-Meldung -> (ruf, locator, leistung_dbm). Typ 1: „K1ABC FN42 37“, Typ 2: „PJ4/K1ABC 37“,
    Typ 3: „<K1ABC> FN42UD 37“."""
    t = text.split()
    ruf = loc = None
    dbm = None
    if t:
        ruf = t[0].strip("<>")
        if ruf == "...":
            ruf = None
    if len(t) >= 3 and ist_locator(t[1]):
        loc = t[1].upper()
    if len(t) >= 2 and re.fullmatch(r"-?\d{1,2}", t[-1]):
        dbm = int(t[-1])
    return ruf, loc, dbm


# ---------------------------------------------------------------- WAV und SNR
def wav_schreiben(pfad, x16):
    """Mono, 16 bit, 12000 Hz, klassischer 44-Byte-Kopf (wsprd überspringt genau 44 Byte)."""
    import struct
    daten = np.asarray(x16, dtype="<i2").tobytes()
    kopf = b"RIFF" + struct.pack("<I", 36 + len(daten)) + b"WAVE" + b"fmt " + struct.pack(
        "<IHHIIHH", 16, 1, 1, RATE, RATE * 2, 2, 16) + b"data" + struct.pack("<I", len(daten))
    with open(pfad, "wb") as f:
        f.write(kopf + daten)


def wav_lesen(pfad):
    """WAV (16 bit, mono) -> (int16-Array, Rate). Für Tests."""
    import wave
    with wave.open(pfad, "rb") as w:
        rate, n, kanaele = w.getframerate(), w.getnframes(), w.getnchannels()
        x = np.frombuffer(w.readframes(n), dtype="<i2")
    if kanaele > 1:
        x = x.reshape(-1, kanaele)[:, 0]
    return x.copy(), rate


def snr_schaetzen(x, modus, eintraege):
    """Eigene SNR-Schätzung (dB in 2500 Hz Bandbreite, wie WSJT-X), denn decode_ft8 gibt nur eine grobe Zahl aus.
    Signal: je Symbol das stärkste der 8 (FT8) bzw. 4 (FT4) Ton-Fächer, gemittelt über alle Symbole.
    Rauschen: Median aller Fächer zwischen 200 und 3000 Hz über den ganzen Schlitz."""
    p = SNR_PARAM.get(modus)
    if not p or not eintraege or len(x) < p["nsym"] * 4:
        return
    nsym = p["nsym"]
    bw = RATE / nsym                          # Fächerbreite = Tonabstand (6,25 Hz bzw. 20,83 Hz)
    xf = x.astype(np.float32)
    # Rauschboden aus allen Symbolschritten (halbe Überlappung)
    rahmen = np.lib.stride_tricks.sliding_window_view(xf, nsym)[::nsym // 2]
    spek = np.abs(np.fft.rfft(rahmen * np.hanning(nsym), axis=1)) ** 2
    lo, hi = int(200 / bw), int(3000 / bw)
    rausch = float(np.median(spek[:, lo:hi])) or 1e-9
    fenster = np.hanning(nsym)
    for e in eintraege:
        start = int(round(e["_t"] * RATE))
        k0 = int(round(e["df_hz"] / bw))
        werte = []
        for s in range(p["symbole"]):
            a = start + s * nsym
            if a < 0 or a + nsym > len(xf):
                continue
            sp = np.abs(np.fft.rfft(xf[a:a + nsym] * fenster)) ** 2
            werte.append(float(np.max(sp[max(k0 - 1, 0):k0 + p["toene"] + 1])))
        if len(werte) < 10:
            continue
        sig = float(np.mean(werte)) / rausch - 1.0
        snr = 10 * math.log10(max(sig, 1e-4) * bw / 2500.0)
        e["snr"] = int(round(max(-30.0, min(snr, 40.0))))


# ---------------------------------------------------------------- Dekoder aufrufen
FT8_ZEILE = re.compile(r"^(\d{6})\s+([+-]?\d+\.\d)\s+([+-]?\d+\.\d+)\s+(\d+)\s+~\s+(.*?)\s*$")
WSPR_ZEILE = re.compile(r"^(\d{4})\s+(-?\d+)\s+(-?\d+\.\d)\s+(\d+\.\d+)\s+(-?\d+)\s+(.*?)\s*$")


async def _prog(args, zeitlimit):
    t0 = time.monotonic()
    if not os.path.isfile(args[0]):
        raise RuntimeError(f"Dekoder fehlt: {os.path.relpath(args[0], os.path.dirname(TOOLS))} – unter Linux mit ./setup.sh --digimodes bauen")
    if os.name == "nt":   # Windows: niedrige Priorität, kein Konsolenfenster
        extra = {"creationflags": 0x00004000 | 0x08000000}   # BELOW_NORMAL_PRIORITY_CLASS | CREATE_NO_WINDOW
    else:
        extra = {"preexec_fn": lambda: os.nice(10)}
    p = await asyncio.create_subprocess_exec(*args, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE, **extra)
    try:
        out, err = await asyncio.wait_for(p.communicate(), zeitlimit)
    except asyncio.TimeoutError:
        p.kill()
        await p.wait()
        raise RuntimeError(f"Dekoder brauchte länger als {zeitlimit} s")
    return out.decode("utf-8", "replace"), err.decode("utf-8", "replace"), time.monotonic() - t0


async def dekodieren(x16, modus, dial_khz, slot_start, standort=None, locatoren=None):
    """Ein Schlitz (int16, 12000 Hz, Beginn = Schlitzbeginn) -> (Liste von Einträgen, Laufzeit s).
    locatoren: dict ruf->locator aus früheren Schlitzen (wird ergänzt)."""
    os.makedirs(TMP, exist_ok=True)
    zeit_txt = datetime.fromtimestamp(slot_start, timezone.utc).strftime("%H:%M:%S")
    tmpdir = tempfile.mkdtemp(prefix="digi_", dir=TMP)
    try:
        eintraege = []
        if modus in ("ft8", "ft4"):
            pfad = os.path.join(tmpdir, "schlitz.wav")
            wav_schreiben(pfad, x16)
            args = [FT8_PROG] + (["-ft4"] if modus == "ft4" else []) + [pfad]
            out, err, dauer = await _prog(args, 20)
            for z in out.splitlines():
                m = FT8_ZEILE.match(z)
                if not m or z.endswith("while unpacking!"):
                    continue
                t = float(m.group(3))
                text = m.group(5)
                ruf, ziel, loc, _ = nachricht_zerlegen(text)
                eintraege.append({"zeit": zeit_txt, "snr": int(round(float(m.group(2)))), "dt": round(t - 0.5, 1),
                                  "df_hz": int(m.group(4)), "text": text, "ruf": ruf, "ziel": ziel, "locator": loc,
                                  "_t": t})
            snr_schaetzen(np.asarray(x16), modus, eintraege)
        elif modus == "wspr":
            os.makedirs(WSPR_DATEN, exist_ok=True)
            alle = os.path.join(WSPR_DATEN, "ALL_WSPR.TXT")   # wsprd hängt hier endlos an -> klein halten
            try:
                if os.path.getsize(alle) > 1_000_000:
                    os.remove(alle)
            except OSError:
                pass
            name = datetime.fromtimestamp(slot_start, timezone.utc).strftime("%y%m%d_%H%M") + ".wav"
            pfad = os.path.join(tmpdir, name)
            wav_schreiben(pfad, x16)
            args = [WSPR_PROG, "-a", WSPR_DATEN, "-f", f"{dial_khz / 1000:.6f}", pfad]
            out, err, dauer = await _prog(args, 100)
            for z in out.splitlines():
                m = WSPR_ZEILE.match(z)
                if not m:
                    continue
                text = m.group(6)
                ruf, loc, dbm = wspr_zerlegen(text)
                f_mhz = float(m.group(4))
                eintraege.append({"zeit": zeit_txt, "snr": int(m.group(2)), "dt": float(m.group(3)),
                                  "df_hz": int(round(f_mhz * 1e6 - dial_khz * 1e3)), "text": text, "ruf": ruf,
                                  "ziel": None, "locator": loc, "leistung_dbm": dbm, "drift_hz": int(m.group(5)),
                                  "frequenz_khz": round(f_mhz * 1000, 4)})
        else:
            raise ValueError(f"unbekannter Modus {modus}")
    finally:
        for f in os.listdir(tmpdir):
            try:
                os.remove(os.path.join(tmpdir, f))
            except OSError:
                pass
        try:
            os.rmdir(tmpdir)
        except OSError:
            pass

    tab = cty_tabelle()
    locatoren = locatoren if locatoren is not None else {}
    for e in eintraege:
        e.pop("_t", None)
        e.setdefault("frequenz_khz", round(dial_khz + e["df_hz"] / 1000, 4))
        ruf = e["ruf"]
        land, lat, lon = land_von_rufzeichen(ruf, tab) if ruf else (None, None, None)
        e["land"] = land
        loc = e["locator"]
        if ruf and loc:
            locatoren[ruf_basis(ruf)] = loc
        elif ruf and ruf_basis(ruf) in locatoren:
            loc = locatoren[ruf_basis(ruf)]          # Locator aus einem früheren Schlitz derselben Station
        ll = locator_zu_latlon(loc) if loc else None
        if ll:
            e["lat"], e["lon"], e["ort_quelle"] = ll[0], ll[1], "locator"
            e["locator_bekannt"] = loc
        elif lat is not None:
            e["lat"], e["lon"], e["ort_quelle"] = lat, lon, "land"
        else:
            e["lat"] = e["lon"] = None
            e["ort_quelle"] = None
        if standort and e["lat"] is not None:
            e["entfernung_km"] = int(round(haversine(standort[0], standort[1], e["lat"], e["lon"])))
    eintraege.sort(key=lambda e: -e["snr"])
    return eintraege, dauer


# ---------------------------------------------------------------- Ton puffern und Schlitze auslösen
class Digimodi:
    # Laufzeit des Tons vom Empfänger bis hierher (s). Wird von der Ankunftszeit abgezogen, damit die
    # Zeitschlitze genau sitzen. 0 = unbekannt; die Dekoder vertragen ±1–2 s (sichtbar als „dt“).
    verzoegerung = 0.0

    def __init__(self, senden, standort=None):
        self.senden = senden
        self.modus = None
        self.dial = 0.0
        self.standort = standort or self._standort_aus_einstellungen()
        self.locatoren = {}
        self._lauf = asyncio.Lock()          # höchstens ein Dekoderlauf gleichzeitig
        self._wartend = None                 # höchstens ein Schlitz in der Warteschlange
        self._beschaeftigt = False           # ein Dekoderlauf ist angestoßen oder läuft
        self._aufgaben = set()
        self._letzter_status = 0.0
        self._status_text = ""
        self.letzte_dauer = None
        self.zuruecksetzen()

    @staticmethod
    def _standort_aus_einstellungen():
        try:
            with open(os.path.join(DATA, "einstellungen.json"), encoding="utf-8") as f:
                st = json.load(f).get("standort") or {}
            return (float(st["lat"]), float(st["lon"]), st.get("name", ""))
        except (OSError, ValueError, KeyError, TypeError):
            return (51.16, 10.45, "Deutschland (Mitte)")

    def standort_setzen(self, lat, lon, name=""):
        self.standort = (float(lat), float(lon), name)

    def zuruecksetzen(self):
        self._bloecke = []                   # Liste von float32-Arrays (Rohrate)
        self._n = 0                          # Anzahl Abtastwerte im Puffer
        self._t0 = None                      # UTC-Zeit des ersten Abtastwerts im Puffer
        self._rate = float(RATE)
        self._slot = None                    # Beginn des Schlitzes, auf den wir warten

    def modus_setzen(self, modus, dial_khz=None):
        modus = (modus or None) and str(modus).lower()
        if modus not in MODI and modus is not None:
            raise ValueError(f"unbekannter Digitalmodus: {modus}")
        if dial_khz is not None:
            self.dial = float(dial_khz)
        if modus != self.modus:
            self.modus = modus
            self._wartend = None
            self.zuruecksetzen()
            if modus:
                self._status("warte auf Schlitzbeginn", sofort=True)

    def frequenz(self, dial_khz):
        if dial_khz is None:
            return
        dial_khz = float(dial_khz)
        if abs(dial_khz - self.dial) > 0.0005:
            self.dial = dial_khz
            if self.modus:
                self.zuruecksetzen()        # angefangener Schlitz enthält zwei Frequenzen -> verwerfen
                self._status("Frequenz geändert – warte auf nächsten Schlitz", sofort=True)

    # Zeit (für Tests austauschbar)
    def _jetzt(self):
        return time.time()

    def audio(self, pcm, rate=RATE, jetzt=None):
        """Tonblock anhängen. pcm: bytes int16 big-endian (oder numpy-Array int16)."""
        if not self.modus:
            return
        jetzt = (self._jetzt() if jetzt is None else jetzt) - self.verzoegerung
        x = np.frombuffer(pcm, dtype=">i2").astype(np.float32) if isinstance(pcm, (bytes, bytearray, memoryview)) \
            else np.asarray(pcm, dtype=np.float32)
        if not len(x):
            return
        rate = float(rate or RATE)
        if self._t0 is None or abs(rate - self._rate) > 1.0:
            self.zuruecksetzen()
            self._rate = rate
            self._t0 = jetzt - len(x) / rate
        else:
            ende = self._t0 + (self._n + len(x)) / rate
            fehler = jetzt - ende
            if fehler > 3.0 or fehler < -3.0:
                # Lücke (Ton fehlt) oder Uhrsprung: neu beginnen
                self.zuruecksetzen()
                self._rate = rate
                self._t0 = jetzt - len(x) / rate
            else:
                self._t0 += 0.002 * fehler   # langsam nachführen (Netz-Schwankungen mitteln sich heraus)
        self._bloecke.append(x)
        self._n += len(x)
        self._pruefen(jetzt)

    def _pruefen(self, jetzt):
        m = MODI[self.modus]
        P = m["periode"]
        ende = self._t0 + self._n / self._rate
        if self._slot is None:
            s = math.floor(self._t0 / P) * P
            if self._t0 - s > m["luecke"]:
                s += P                       # Anfang verpasst -> nächster Schlitz
            self._slot = s
        while ende >= self._slot + m["laenge"]:
            s = self._slot
            x = self._ausschneiden(s, m["laenge"])
            self._slot = s + P
            if x is not None:
                self._einreihen(x, self.modus, self.dial, s)
        # Puffer kürzen: alles vor dem gesuchten Schlitz (minus 1 s) wegwerfen
        weg = int((self._slot - 1.0 - self._t0) * self._rate)
        if weg > 0 and self._bloecke:
            alles = np.concatenate(self._bloecke)
            weg = min(weg, len(alles))
            self._bloecke = [alles[weg:]]
            self._n = len(alles) - weg
            self._t0 += weg / self._rate
        if jetzt - self._letzter_status >= 1.0:
            if self._beschaeftigt:
                text = self._status_text
            else:
                text = "sammle Ton" if self._t0 <= self._slot + m["luecke"] else "warte auf Schlitzbeginn"
                if self._status_text.startswith(("dekodiere", "Fehler")) or re.match(r"^\d+ Station", self._status_text):
                    text = self._status_text
            self._status(text, jetzt=jetzt)

    def _ausschneiden(self, s, laenge):
        """Abschnitt [s, s+laenge) auf 12000 Hz bringen -> int16-Array oder None (zu große Lücke)."""
        m = MODI[self.modus]
        alles = np.concatenate(self._bloecke) if len(self._bloecke) > 1 else self._bloecke[0]
        self._bloecke = [alles]
        i0 = (s - self._t0) * self._rate
        if i0 < -m["luecke"] * self._rate:
            log.info("Schlitz %s unvollständig (Anfang fehlt %.1f s)", s, -i0 / self._rate)
            return None
        n = int(round(laenge * RATE))
        if abs(self._rate - RATE) < 1e-6 and abs(i0 - round(i0)) < 1e-6:
            a = int(round(i0))
            y = np.zeros(n, dtype=np.float32)
            q0 = max(a, 0)
            stueck = alles[q0:a + n]
            y[q0 - a:q0 - a + len(stueck)] = stueck
        else:
            pos = i0 + np.arange(n) * (self._rate / RATE)
            y = np.interp(pos, np.arange(len(alles)), alles, left=0.0, right=0.0).astype(np.float32)
        return np.clip(np.round(y), -32768, 32767).astype(np.int16)

    def _einreihen(self, x, modus, dial, s):
        if self._beschaeftigt:
            self._wartend = (x, modus, dial, s)   # älteren Wartenden ersetzen (CPU schonen)
            return
        self._beschaeftigt = True
        t = asyncio.get_running_loop().create_task(self._dekodieren(x, modus, dial, s))
        self._aufgaben.add(t)
        t.add_done_callback(self._aufgaben.discard)

    async def _dekodieren(self, x, modus, dial, s):
        async with self._lauf:
            while True:
                self._status(f"dekodiere {MODI[modus]['name']} …", sofort=True)
                try:
                    st = self.standort
                    eintraege, dauer = await dekodieren(x, modus, dial, s, st, self.locatoren)
                    self.letzte_dauer = dauer
                    if modus == self.modus:
                        await self._senden({"type": "digi", "modus": modus, "ereignis": "ergebnis",
                                            "slot": datetime.fromtimestamp(s, timezone.utc).strftime("%H:%M:%S"),
                                            "dial_khz": dial, "dauer_s": round(dauer, 2), "eintraege": eintraege})
                        n = len(eintraege)
                        self._status(f"{n} Station{'en' if n != 1 else ''}" if n else "keine Station dekodiert",
                                     sofort=True)
                except Exception as e:  # Dekoder fehlt, Absturz …
                    log.warning("Digimodi: %s", e)
                    self._status(f"Fehler beim Dekodieren: {e}", sofort=True)
                if self._wartend is None:
                    self._beschaeftigt = False
                    break
                x, modus, dial, s = self._wartend
                self._wartend = None

    def _status(self, text, sofort=False, jetzt=None):
        if not self.modus:
            return
        jetzt = self._jetzt() if jetzt is None else jetzt
        if not sofort and jetzt - self._letzter_status < 1.0:
            return
        self._letzter_status = jetzt
        self._status_text = text
        P = MODI[self.modus]["periode"]
        naechster = P - (jetzt % P)
        obj = {"type": "digi", "modus": self.modus, "ereignis": "status", "text": text,
               "naechster_slot_in": round(naechster, 1)}
        try:
            t = asyncio.get_running_loop().create_task(self._senden(obj))
            self._aufgaben.add(t)
            t.add_done_callback(self._aufgaben.discard)
        except RuntimeError:
            pass   # keine Ereignisschleife (Test ohne asyncio)

    async def _senden(self, obj):
        try:
            await self.senden(obj)
        except Exception as e:
            log.debug("Digimodi senden: %s", e)
