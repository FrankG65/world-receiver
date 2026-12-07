"""DRM-Empfang (Digital Radio Mondiale) über den eingebauten Dekoder des KiwiSDR.

Weg: Viele KiwiSDR haben die Erweiterung „DRM“ (Dream-Dekoder mit FDK-AAC, also auch xHE-AAC).
Der Dekoder läuft auf dem Empfänger selbst; wir steuern ihn nur fern und bekommen
  * den fertig dekodierten Ton über den normalen Ton-Kanal (SND) – im DRM-Modus als Stereo
    mit 20-Byte-Kopf (wie bei der Betriebsart IQ), siehe snd_nutzdaten();
  * Sendername, Textnachricht, Bitrate, SNR usw. über einen dritten WebSocket „EXT“.

Protokoll (aus dem offenen Quellcode https://github.com/jks-prv/Beagle_SDR_GPS:
extensions/DRM/DRM.cpp, extensions/ext.cpp, web/extensions/ext.js, web/extensions/DRM/DRM.js,
rx/rx_server.cpp, rx/rx_sound.cpp, extensions/DRM/dream/linux/ConsoleIO.cpp):

  1. ws://host:port/ws/kiwi/<GLEICHER zeitstempel wie SND>/EXT öffnen (der Kiwi ordnet den
     EXT-Kanal über Zeitstempel + IP dem Ton-Kanal zu), dann  "SET auth t=kiwi p=<pw>".
  2. Kiwi -> "MSG ext_client_init=<0|1>"   (1 = ein anderer Hörer nutzt gerade DRM, gesperrt)
  3. -> "SET ext_switch_to_client=DRM first_time=1 rx_chan=0"   Kiwi -> "EXT ready"
  4. -> "SET lock_set"   Kiwi -> "EXT inuse=<n> heavy=<n> locked=<1|0|-1|-2>"
         1 = frei (DRM läuft), 0 = Empfänger zu voll/zu beschäftigt, -1 = falsche Abtastrate,
        -2 = DRM vom Betreiber abgeschaltet
  5. -> "SET run=1", auf dem SND-Kanal "SET mod=drm low_cut=-5000 high_cut=5000 freq=<kHz>"
  6. Kiwi -> etwa jede Sekunde "EXT drm_status_cb=<URL-kodiertes JSON>" (siehe status_auswerten()),
     dazu binäre "DAT"-Nachrichten (Konstellationsdiagramm, hier nicht gebraucht).
  7. Ende: "SET run=0", Betriebsart zurück, "SET lock_clear", "SET ext_blur=0", EXT schließen.
     Zusätzlich alle 5 s "SET keepalive" (sonst trennt der Kiwi den EXT-Kanal).

Wichtig (Fair Use): Auf Einkern-Kiwis (BeagleBone Green) sperrt ein laufender DRM-Dekoder den
Empfänger für weitere Hörer, sobald mehr als „nreg_chans“ (Vorgabe 3) Kanäle belegt sind
(neue Hörer bekommen dann „MSG exclusive_use“). DRM daher nur kurz und gezielt nutzen.
"""
import asyncio
import json
import struct
import time
import urllib.parse

import aiohttp

# ------------------------------------------------------------------ Konstanten
SND_FLAG_MODE_IQ = 0x08          # SND-Paket enthält Stereo/IQ (auch im DRM-Modus)
SND_FLAG_LITTLE_ENDIAN = 0x80
SND_FLAG_COMPRESSED = 0x10
DRM_PASSBAND = (-5000, 5000)

STATUS_TEXT = {0: "in Ordnung", 1: "Prüfsummenfehler", 2: "Datenfehler", 3: "nicht vorhanden"}
CODEC = {0: "AAC", 1: "Opus", 2: "reserviert", 3: "xHE-AAC"}
DRM_MODUS = {0: "A (Nahbereich)", 1: "B (mittlere Entfernung)", 2: "C (große Entfernung)",
             3: "D (sehr schwierige Ausbreitung)"}
BANDBREITE = {0: "4,5 kHz", 1: "5 kHz", 2: "9 kHz", 3: "10 kHz", 4: "18 kHz", 5: "20 kHz"}
LOCKED_TEXT = {
    1: "DRM-Dekoder des Empfängers gestartet.",
    0: "Der Empfänger ist gerade zu stark belegt, um zusätzlich DRM zu dekodieren (Rechenleistung). "
       "Bitte später erneut versuchen oder einen anderen Empfänger mit DRM-Merkmal wählen.",
    -1: "Dieser Empfänger kann DRM in seiner aktuellen Einstellung (Abtastrate) nicht dekodieren.",
    -2: "Der Betreiber hat DRM auf diesem Empfänger abgeschaltet.",
}


# ------------------------------------------------------------------ reine Hilfsfunktionen (ohne Netz testbar)
def snd_nutzdaten(d):
    """Zerlegt ein SND-Paket (bytes, beginnt mit b"SND") in (pcm_mono_int16_be, rssi_dbm, flags).

    Normal (Mono): Kopf 10 Bytes = "SND" + flags(1) + seq(4) + smeter(2), danach int16 big endian.
    Stereo/IQ/DRM (flags & 0x08): weitere 10 Bytes GPS-Kopf (last_gps_solution, dummy, gpssec, gpsnsec),
    danach abwechselnd links/rechts (bzw. I/Q) als int16 – hier zu Mono gemischt ((L+R)/2), damit der Rest
    des Programms unverändert bleibt. Komprimierte Pakete (ADPCM) werden nicht behandelt (kiwi.py schaltet
    die Kompression ab; im IQ/DRM-Modus komprimiert der Kiwi ohnehin nie).
    """
    if len(d) < 10 or d[:3] != b"SND":
        return b"", -127.0, 0
    flags = d[3]
    smeter = struct.unpack(">H", d[8:10])[0]
    rssi = 0.1 * smeter - 127.0
    if not flags & SND_FLAG_MODE_IQ:
        return bytes(d[10:]), rssi, flags
    roh = d[20:]
    n = len(roh) // 4
    if n == 0:
        return b"", rssi, flags
    fmt = ("<" if flags & SND_FLAG_LITTLE_ENDIAN else ">") + "%dh" % (2 * n)
    werte = struct.unpack(fmt, roh[:4 * n])
    try:
        import numpy as np
        a = np.asarray(werte, dtype=np.int32).reshape(-1, 2)
        mono = ((a[:, 0] + a[:, 1]) // 2).astype(">i2").tobytes()
    except ImportError:
        mono = struct.pack(">%dh" % n, *[(werte[2 * i] + werte[2 * i + 1]) // 2 for i in range(n)])
    return mono, rssi, flags


def nachricht_zerlegen(text):
    """'EXT inuse=2 heavy=0 locked=1' -> ('EXT', {'inuse': '2', 'heavy': '0', 'locked': '1'}).
    Werte bleiben URL-kodiert (drm_status_cb wird erst in status_auswerten() dekodiert)."""
    teile = text.split(" ")
    art = teile[0] if teile else ""
    werte = {}
    for kv in teile[1:]:
        if not kv:
            continue
        if "=" in kv:
            k, v = kv.split("=", 1)
            werte[k] = v
        else:
            werte[kv] = ""
    return art, werte


def _zahl(x, nachkomma=1):
    try:
        return round(float(x), nachkomma)
    except (TypeError, ValueError):
        return None


def status_auswerten(kodiert):
    """Wertet den Inhalt von 'drm_status_cb' aus (URL-kodiertes JSON aus ConsoleIO.cpp des Kiwi).

    Rückgabe (deutsch, für die Oberfläche):
      { signal: bool, if_db, snr_db, stufen: {io,zeit,rahmen,fac,sdc,msc} (0 gut … 3 fehlt),
        modus, bandbreite, dienste: [{nr, name, id, codec, bitrate, audio, aktuell}],
        sender, codec, bitrate, text, qualitaet (0..100), qualitaet_text }
    Sprache und Programmtyp sendet der Kiwi-Dekoder NICHT mit (nur Name, Kennung, Codec, Bitrate, Text).
    """
    try:
        o = json.loads(urllib.parse.unquote(kodiert))
    except (ValueError, TypeError):
        return None
    st = {
        "io": o.get("io"), "zeit": o.get("time"), "rahmen": o.get("frame"),
        "fac": o.get("FAC"), "sdc": o.get("SDC"), "msc": o.get("MSC"),
    }
    r = {"signal": "mod" in o, "if_db": _zahl(o.get("if")), "snr_db": _zahl(o.get("snr")), "stufen": st}
    if "mod" in o:
        r["modus"] = DRM_MODUS.get(o.get("mod"), str(o.get("mod")))
        r["bandbreite"] = BANDBREITE.get(o.get("occ"), "?")
        r["msc_qam"] = {0: "?", 1: "16-QAM", 2: "64-QAM"}.get(min(int(o.get("msc", 0) or 0), 2), "?")
        r["anzahl_audio"] = o.get("nas")
        r["anzahl_daten"] = o.get("nds")
    dienste = []
    for i, s in enumerate(o.get("svc") or []):
        if not isinstance(s, dict) or "id" not in s:
            continue
        name = urllib.parse.unquote(s.get("lbl", "")).replace("\n", " ").strip()
        d = {"nr": i + 1, "name": name, "id": s.get("id"), "codec": CODEC.get(s.get("ac"), "?"),
             "bitrate": _zahl(s.get("br"), 2), "audio": bool(s.get("ad")), "aktuell": bool(s.get("cur"))}
        dienste.append(d)
        if d["aktuell"]:
            r["sender"], r["codec"], r["bitrate"], r["kennung"] = d["name"], d["codec"], d["bitrate"], d["id"]
    r["dienste"] = dienste
    if o.get("msg"):
        r["text"] = urllib.parse.unquote(o["msg"]).replace("\r", "").strip()
    # einfache Empfangsqualität für Laien: Ton-Stufe (MSC) entscheidet, SNR verfeinert
    q = 0
    if st["rahmen"] == 0:
        q = 20
    if st["fac"] == 0:
        q = 40
    if st["sdc"] == 0:
        q = 55
    if st["msc"] == 0:
        q = 70
        snr = r["snr_db"] or 0
        q = int(max(70, min(100, 70 + (snr - 10) * 3)))
    elif st["msc"] == 1:
        q = max(q, 45)
    r["qualitaet"] = q
    r["qualitaet_text"] = ("kein DRM-Signal erkannt" if q < 20 else
                           "DRM-Signal gefunden, noch keine Daten" if q < 40 else
                           "Senderkennung lesbar, Ton gestört" if q < 70 else
                           "Ton wird dekodiert")
    return r


# ------------------------------------------------------------------ Sitzung
class DrmSitzung:
    """Steuert den DRM-Dekoder eines bereits verbundenen KiwiSDR (KiwiConnection aus kiwi.py).

    melden: async-Funktion(dict) – bekommt Meldungen für den Browser, z. B.
       {"ereignis": "start"|"status"|"fehler"|"stopp", "text": "…", …status_auswerten()-Felder}
    """

    def __init__(self, kiwi, melden, passwort=""):
        self.kiwi = kiwi
        self.melden = melden
        self.passwort = passwort
        self.ws = None
        self.tasks = []
        self.laeuft = False
        self.alter_modus = None
        self._schritt = asyncio.Queue()
        self.letzter_status = None
        self.letzter_text = ""
        self.mitschnitt = None      # Liste -> alle EXT-Textnachrichten werden mitgeschrieben (für Tests)

    # -- Adresse des EXT-Kanals: gleicher Zeitstempel wie SND/W/F
    def _ext_url(self):
        base = getattr(self.kiwi, "base", None)
        if not base:
            # Rückfall ohne Einbau in kiwi.py: Adresse aus der offenen SND-Verbindung ableiten
            try:
                url = str(self.kiwi.ws_snd._response.url)
                base = url.rsplit("/SND", 1)[0]
            except Exception:
                base = None
        if not base:
            raise RuntimeError("Adresse des Ton-Kanals unbekannt (kiwi.base fehlt)")
        return base + "/EXT"

    async def _senden(self, text):
        if self.ws is not None and not self.ws.closed:
            await self.ws.send_str(text)

    async def _warte(self, schluessel, zeit=8.0):
        """Wartet auf eine Nachricht, die einen der Schlüssel enthält; gibt (schluessel, wert) zurück."""
        ende = time.monotonic() + zeit
        while True:
            rest = ende - time.monotonic()
            if rest <= 0:
                return None, None
            try:
                art, werte = await asyncio.wait_for(self._schritt.get(), rest)
            except asyncio.TimeoutError:
                return None, None
            for k in schluessel:
                if k in werte:
                    return k, werte[k]

    async def start(self, freq_khz=None):
        if self.laeuft:
            if freq_khz is not None:
                await self.kiwi.tune(freq_khz, "drm", *DRM_PASSBAND)
            return True
        k = self.kiwi
        if k is None or k.closed or k.ws_snd is None:
            await self.melden({"ereignis": "fehler", "text": "Kein Empfänger verbunden."})
            return False
        try:
            sess = k.session
            self.ws = await sess.ws_connect(self._ext_url(), heartbeat=None, max_msg_size=0)
        except Exception as e:
            await self.melden({"ereignis": "fehler", "text": f"DRM-Kanal des Empfängers nicht erreichbar ({e})."})
            return False
        self.tasks = [asyncio.create_task(self._lesen()), asyncio.create_task(self._keepalive())]
        await self._senden("SET auth t=kiwi p=" + urllib.parse.quote(self.passwort or ""))
        key, val = await self._warte(["ext_client_init"], 8)
        if key is None:
            return await self._abbruch("Der Empfänger antwortet nicht auf die DRM-Anfrage (Erweiterung fehlt?).")
        if val == "1":
            return await self._abbruch("Ein anderer Hörer nutzt auf diesem Empfänger gerade DRM. "
                                       "Es kann immer nur einer gleichzeitig – bitte später erneut versuchen.")
        await self._senden("SET ext_switch_to_client=DRM first_time=1 rx_chan=0")
        key, _ = await self._warte(["ready"], 8)
        if key is None:
            return await self._abbruch("Dieser Empfänger hat keine DRM-Erweiterung (keine Antwort auf „DRM“).")
        await self._senden("SET lock_set")
        key, val = await self._warte(["locked"], 8)
        try:
            locked = int(val)
        except (TypeError, ValueError):
            locked = None
        if locked != 1:
            await self._senden("SET lock_clear")
            return await self._abbruch(LOCKED_TEXT.get(locked, "Der Empfänger hat DRM nicht freigegeben."))
        self.alter_modus = (k.state.get("mode"), k.state.get("lo"), k.state.get("hi"))
        if self.alter_modus[0] == "drm":
            self.alter_modus = ("am", -4900, 4900)
        await self._senden("SET run=1")
        await k.tune(freq_khz, "drm", *DRM_PASSBAND)
        self.laeuft = True
        await self.melden({"ereignis": "start", "text": LOCKED_TEXT[1], "freq": k.state.get("freq")})
        return True

    async def testdatei(self, nr=1):
        """Eingebaute Testaufnahme des Kiwi dekodieren lassen (1 = Kuwait 15110 kHz, 2 = Delhi 828 kHz;
        nur wenn der Betreiber die Dateien nicht entfernt hat). 0 = wieder echtes Antennensignal."""
        if self.laeuft:
            await self._senden("SET test=%d" % int(nr))

    async def dienst(self, nr):
        """Programm (Dienst 1–4) eines Multiplexes wählen."""
        if self.laeuft:
            await self._senden("SET svc=%d" % int(nr))

    async def _abbruch(self, text):
        await self.melden({"ereignis": "fehler", "text": text})
        await self._zu()
        return False

    async def stopp(self, modus_zurueck=True):
        war = self.laeuft
        self.laeuft = False
        try:
            await self._senden("SET run=0")
            if modus_zurueck and self.kiwi is not None and not self.kiwi.closed and self.alter_modus:
                m, lo, hi = self.alter_modus
                await self.kiwi.tune(None, m, lo, hi)
            await self._senden("SET lock_clear")
            await self._senden("SET ext_blur=0")
        except Exception:
            pass
        await self._zu()
        if war:
            await self.melden({"ereignis": "stopp", "text": "DRM-Dekoder beendet."})

    async def _zu(self):
        for t in self.tasks:
            if t is not asyncio.current_task():
                t.cancel()
        self.tasks = []
        if self.ws is not None and not self.ws.closed:
            try:
                await self.ws.close()
            except Exception:
                pass
        self.ws = None

    async def _keepalive(self):
        try:
            while True:
                await asyncio.sleep(5)
                await self._senden("SET keepalive")
        except (asyncio.CancelledError, Exception):
            pass

    async def verarbeiten(self, text):
        """Eine Textnachricht des EXT-Kanals verarbeiten (auch für Tests direkt aufrufbar)."""
        if self.mitschnitt is not None:
            self.mitschnitt.append(text)
        art, werte = nachricht_zerlegen(text)
        if not self.laeuft:
            await self._schritt.put((art, werte))
        if "drm_status_cb" in werte and self.laeuft:
            st = status_auswerten(werte["drm_status_cb"])
            if st is None:
                return
            self.letzter_status = st
            neu_text = st.get("text", "")
            st["text_neu"] = bool(neu_text) and neu_text != self.letzter_text
            if neu_text:
                self.letzter_text = neu_text
            await self.melden({"ereignis": "status", **st})

    async def _lesen(self):
        ws = self.ws
        try:
            async for msg in ws:
                if msg.type == aiohttp.WSMsgType.BINARY:
                    d = msg.data
                    tag = d[:3]
                    if tag in (b"MSG", b"EXT"):
                        await self.verarbeiten(d.decode("utf-8", "replace"))
                    # b"DAT": Konstellationsdaten – nicht benötigt
                elif msg.type == aiohttp.WSMsgType.TEXT:
                    await self.verarbeiten(msg.data)
                elif msg.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
                    break
        except asyncio.CancelledError:
            return
        except Exception:
            pass
        if self.laeuft:
            self.laeuft = False
            await self.melden({"ereignis": "fehler", "text": "Der Empfänger hat den DRM-Kanal beendet."})


# ------------------------------------------------------------------ Anbindung an server.py
class DrmSteuerung:
    """Kleine Schaltstelle für server.py: verwaltet höchstens eine DrmSitzung.

    Browser-Befehl {cmd:"drm", an:true|false, freq?, dienst?, test?} -> befehl(kiwi, c)
    Meldungen an den Browser: {"type": "drm", "ereignis": …} über send_json.
    """

    def __init__(self, send_json):
        self.send_json = send_json
        self.sitzung = None
        self.lock = asyncio.Lock()

    async def _melden(self, m):
        await self.send_json({"type": "drm", **m})

    @property
    def aktiv(self):
        return self.sitzung is not None and self.sitzung.laeuft

    def tune_anpassen(self, mode, lo, hi):
        """Solange DRM läuft, muss der Kiwi in Betriebsart „drm“ bleiben (sonst kommt kein DRM-Ton)."""
        if self.aktiv:
            return "drm", DRM_PASSBAND[0], DRM_PASSBAND[1]
        return mode, lo, hi

    async def befehl(self, kiwi, c):
        """Kehrt sofort zurück; der eigentliche Start (Handshake bis ca. 25 s) läuft als eigene Aufgabe."""
        asyncio.create_task(self._befehl(kiwi, c))

    async def _befehl(self, kiwi, c):
        async with self.lock:
            if not c.get("an"):
                await self._aus()
                return
            if kiwi is None or kiwi.closed:
                await self._melden({"ereignis": "fehler", "text": "Kein Empfänger verbunden – DRM braucht einen KiwiSDR mit dem Merkmal „DRM“."})
                return
            s = self.sitzung
            if s is None or s.kiwi is not kiwi or not s.laeuft:
                if s is not None:
                    await s.stopp(modus_zurueck=False)
                self.sitzung = s = DrmSitzung(kiwi, self._melden)
                if not await s.start(c.get("freq")):
                    self.sitzung = None
                    return
            elif c.get("freq") is not None:
                await kiwi.tune(float(c["freq"]), "drm", *DRM_PASSBAND)
            if c.get("dienst"):
                await s.dienst(int(c["dienst"]))
            if c.get("test") is not None:
                await s.testdatei(int(c["test"]))

    async def _aus(self):
        s, self.sitzung = self.sitzung, None
        if s is not None:
            await s.stopp()

    async def aus(self):
        """Bei Trennen/Empfängerwechsel aufrufen."""
        async with self.lock:
            await self._aus()
