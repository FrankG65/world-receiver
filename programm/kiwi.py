"""Minimaler KiwiSDR-Client (asyncio/aiohttp).

Protokoll nach dem Vorbild des offiziellen Clients kiwiclient
(https://github.com/jks-prv/kiwiclient): je eine WebSocket-Verbindung
für Ton (SND) und Wasserfall (W/F) unter ws://host:port/<zeitstempel>/SND bzw. /W/F.
Ton wird unkomprimiert angefordert (16 Bit, big endian, mono, ca. 12 kHz),
der Wasserfall ebenfalls unkomprimiert (1024 Werte je Zeile, Byte = dBm + 255).
"""
import asyncio
import struct
import time
import urllib.parse

import aiohttp

IDENT = "Weltempfaenger"

# Standard-Durchlassbereiche je Betriebsart (Hz, relativ zur Trägerfrequenz)
PASSBAND = {
    "drm": (-5000, 5000),
    "iq": (-5000, 5000),
    "am": (-4900, 4900),
    "sam": (-4900, 4900),
    "lsb": (-2700, -300),
    "usb": (300, 2700),
    "cw": (300, 700),
    "nbfm": (-6000, 6000),
}


class KiwiError(Exception):
    pass


class KiwiConnection:
    """Eine Verbindung (Ton + Wasserfall) zu einem KiwiSDR."""

    def __init__(self, host, port, on_audio, on_wf, on_status):
        self.host = host
        self.port = int(port)
        self.on_audio = on_audio      # async (bytes pcm_be16, rssi_dbm)
        self.on_wf = on_wf            # async (bytes 1024, zoom, start_bin)
        self.on_status = on_status    # async (dict)
        self.session = None
        self.ws_snd = None
        self.ws_wf = None
        self.tasks = []
        self.audio_rate = 12000
        self.sample_rate = 12000.0
        self.bandwidth = 30_000_000
        self.zoom_max = 14
        self.fft_size = 1024
        self.wf_cal = 0
        self.closed = False
        self.base = None              # Grundadresse der Verbindung (für den DRM-Kanal /EXT)
        self.rx_chans = 99
        self.inaktiv_getrennt = False
        self.ready = asyncio.Event()
        self.state = {"freq": 6075.0, "mode": "am", "lo": -4900, "hi": 4900,
                      "agc": 1, "man_gain": 50}

    # ------------------------------------------------------------------ Aufbau
    async def open(self, password=""):
        """Verbindet sich mit dem Empfänger. Zuerst über den aktuellen Pfad /ws/kiwi/…,
        wie ihn auch die Weboberfläche des KiwiSDR nutzt; bei älteren Geräten über /…."""
        timeout = aiohttp.ClientTimeout(total=None, connect=10, sock_connect=10)
        self.session = aiohttp.ClientSession(timeout=timeout)
        letzter_fehler = None
        for prefix in ("/ws/kiwi", ""):
            ts = int(time.time())
            base = f"ws://{self.host}:{self.port}{prefix}/{ts}"
            try:
                self.ws_snd = await self.session.ws_connect(base + "/SND", heartbeat=None, max_msg_size=0)
                self.ws_wf = await self.session.ws_connect(base + "/W/F", heartbeat=None, max_msg_size=0)
                self.base = base
            except Exception as e:
                letzter_fehler = f"{e.__class__.__name__}: {e}"
                await self._ws_zu()
                continue
            p = urllib.parse.quote(password or "")
            await self.ws_snd.send_str(f"SET auth t=kiwi p={p}")
            await self.ws_wf.send_str(f"SET auth t=kiwi p={p}")
            self.tasks = [
                asyncio.create_task(self._reader(self.ws_snd, "SND")),
                asyncio.create_task(self._reader(self.ws_wf, "W/F")),
                asyncio.create_task(self._keepalive()),
            ]
            try:
                await asyncio.wait_for(self.ready.wait(), 8)
                return
            except asyncio.TimeoutError:
                if self.closed:
                    return
                letzter_fehler = "keine Antwort"
                for t in self.tasks:
                    t.cancel()
                self.tasks = []
                await self._ws_zu()
        await self.close()
        if letzter_fehler and letzter_fehler != "keine Antwort":
            raise KiwiError(f"Keine Verbindung zu {self.host}:{self.port} ({letzter_fehler})")
        raise KiwiError("Der Empfänger antwortet nicht (Zeitüberschreitung). Bitte später erneut versuchen oder einen anderen Empfänger wählen.")

    async def _ws_zu(self):
        for ws in (self.ws_snd, self.ws_wf):
            if ws is not None and not ws.closed:
                try:
                    await ws.close()
                except Exception:
                    pass
        self.ws_snd = self.ws_wf = None

    async def netzfehler_simulieren(self):
        """Nur für Tests: trennt die Verbindung hart, als wäre das Internet kurz weg."""
        for ws in (self.ws_snd, self.ws_wf):
            if ws is not None and not ws.closed:
                await ws.close(code=1006)

    async def close(self):
        if self.closed:
            return
        self.closed = True
        for t in self.tasks:
            if t is not asyncio.current_task():
                t.cancel()
        for ws in (self.ws_snd, self.ws_wf):
            if ws is not None and not ws.closed:
                try:
                    await ws.close()
                except Exception:
                    pass
        if self.session is not None:
            await self.session.close()

    # ------------------------------------------------------------ Befehle
    async def _send(self, ws, text):
        if ws is not None and not ws.closed:
            await ws.send_str(text)

    async def tune(self, freq_khz=None, mode=None, lo=None, hi=None, nochmal=False):
        s = self.state
        if nochmal:
            # Nur nach einer echten Bedienung im Programm. Der KiwiSDR zählt als Bedienung eine Frequenzänderung,
            # rundet die Frequenz aber auf 10 Hz (rx_sound_cmd.cpp: last_tune_time wird bei jeder Änderung sofort gesetzt).
            # Deshalb: kurz um 10 Hz verstellen und sofort zurück – zwei Befehle im Abstand von Millisekunden, unhörbar.
            await self._send(self.ws_snd, "SET mod=%s low_cut=%d high_cut=%d freq=%.3f"
                             % (s["mode"], s["lo"], s["hi"], s["freq"] + 0.010))
            await asyncio.sleep(0.05)
            await self._send(self.ws_snd, "SET mod=%s low_cut=%d high_cut=%d freq=%.3f"
                             % (s["mode"], s["lo"], s["hi"], s["freq"]))
            return
        if mode is not None and mode != s["mode"]:
            s["mode"] = mode
            if lo is None and hi is None:
                s["lo"], s["hi"] = PASSBAND.get(mode, (-4900, 4900))
        if freq_khz is not None:
            s["freq"] = max(0.0, min(self.bandwidth / 1000.0, float(freq_khz)))
        if lo is not None:
            s["lo"] = int(lo)
        if hi is not None:
            s["hi"] = int(hi)
        if s["lo"] >= s["hi"]:
            s["hi"] = s["lo"] + 100
        await self._send(self.ws_snd, "SET mod=%s low_cut=%d high_cut=%d freq=%.3f"
                         % (s["mode"], s["lo"], s["hi"], s["freq"]))

    async def set_agc(self, agc=True, man_gain=50):
        self.state["agc"] = 1 if agc else 0
        self.state["man_gain"] = int(man_gain)
        await self._send(self.ws_snd, "SET agc=%d hang=0 thresh=-100 slope=6 decay=1000 manGain=%d"
                         % (self.state["agc"], self.state["man_gain"]))

    async def set_waterfall(self, zoom, center_khz, speed=2):
        zoom = max(0, min(self.zoom_max, int(zoom)))
        span = self.bandwidth / (1 << zoom)
        center_hz = center_khz * 1000.0
        start_hz = max(0.0, min(self.bandwidth - span, center_hz - span / 2))
        total_bins = self.fft_size << self.zoom_max
        start_bin = int(start_hz / self.bandwidth * total_bins)
        await self._send(self.ws_wf, f"SET zoom={zoom} start={start_bin}")
        await self._send(self.ws_wf, f"SET wf_speed={int(speed)}")
        return zoom, start_hz, span

    # ------------------------------------------------------------ Empfang
    async def _keepalive(self):
        try:
            while not self.closed:
                await asyncio.sleep(5)
                await self._send(self.ws_snd, "SET keepalive")
                await self._send(self.ws_wf, "SET keepalive")
        except asyncio.CancelledError:
            pass
        except Exception:
            pass

    async def _handle_msg(self, kind, text):
        params = {}
        for kv in text.split(" "):
            if "=" in kv:
                k, v = kv.split("=", 1)
                params[k] = urllib.parse.unquote(v)
            elif kv:
                params[kv] = ""
        info = {}
        roh = "MSG " + text[:300]      # Originalmeldung des Empfängers, wird im Info-Feld angezeigt
        if "too_busy" in params:
            # too_busy=N: entweder alle Plätze belegt (N = Zahl der Kanäle) oder das Kontingent für Fremdprogramme
            # („ext_api“, alles außer der eigenen Kiwi-Webseite) ist erschöpft – das prüft der Kiwi 10 s nach dem Verbinden.
            try:
                n = int(params["too_busy"])
            except ValueError:
                n = -1
            if self.ready.is_set() and 0 <= n < self.rx_chans:
                text = (f"Der Empfänger lässt nur {n} Fremdprogramm{'e' if n != 1 else ''} gleichzeitig zu (Einstellung des Betreibers), "
                        "und diese Plätze sind gerade belegt. Bitte einen anderen Empfänger wählen oder später erneut versuchen.")
            else:
                text = "Der Empfänger ist voll belegt (alle Plätze besetzt). Bitte einen anderen Empfänger wählen oder später erneut versuchen."
            await self.on_status({"event": "error", "grund": "voll", "text": text, "roh": roh,
                                  "art": "fremdprogramme" if (self.ready.is_set() and 0 <= n < self.rx_chans) else "kanaele", "anzahl": n})
            await self.close()
            return
        if "badp" in params and params["badp"] not in ("0", ""):
            code = params["badp"]
            gruende = {"1": "verlangt ein Passwort", "2": "startet gerade (bitte gleich nochmal versuchen)",
                       "3": "wird gerade vom Betreiber verwaltet", "4": "erlaubt keine weitere Verbindung von deiner Internetadresse",
                       "5": "lässt deine Internetadresse derzeit nicht zu (z. B. Zeitlimit pro Tag erreicht oder gesperrt)"}
            await self.on_status({"event": "error", "grund": "abgelehnt", "code": code,
                                  "text": f"Der Empfänger {gruende.get(code, 'hat den Zugang abgelehnt')} (Code {code}).", "roh": roh})
            await self.close()
            return
        if "ip_limit" in params:
            # Tageslimit pro Internetadresse erreicht (MSG ip_limit=<Minuten>,<IP>): heute kein weiterer Versuch sinnvoll
            mins = params["ip_limit"].split(",")[0]
            await self.on_status({"event": "error", "grund": "tageslimit",
                                  "text": f"Tageslimit erreicht: Dieser Empfänger erlaubt pro Tag {mins} Minuten Hörzeit je Internetadresse. Heute bitte einen anderen Empfänger nutzen.", "roh": roh})
            await self.close()
            return
        if "exclusive_use" in params:
            await self.on_status({"event": "error", "grund": "voll", "text": "Der Empfänger ist gerade für DRM reserviert (nur wenige Plätze frei). Bitte einen anderen Empfänger wählen.", "roh": roh, "art": "drm"})
            await self.close()
            return
        if "down" in params:
            await self.on_status({"event": "error", "grund": "wartung", "text": "Der Empfänger ist gerade außer Betrieb (Wartung oder Update).", "roh": roh})
            await self.close()
            return
        if "redirect" in params:
            await self.on_status({"event": "error", "grund": "abgelehnt", "text": "Der Empfänger leitet auf eine andere Adresse um: " + params["redirect"], "roh": roh})
            await self.close()
            return
        if "inactivity_timeout" in params:
            # Der Kiwi trennt gleich wegen Inaktivität (keine Änderung von Frequenz, Betriebsart oder Zoom)
            info["inactivity_timeout"] = params["inactivity_timeout"]
            self.inaktiv_getrennt = True
            self.inaktiv_roh = roh
        if "center_freq" in params and "bandwidth" in params:
            try:
                self.bandwidth = int(float(params["bandwidth"]))
            except ValueError:
                pass
        if "wf_fft_size" in params:
            try:
                self.fft_size = int(params["wf_fft_size"])
                self.zoom_max = int(params.get("zoom_max", self.zoom_max))
                self.wf_cal = int(params.get("wf_cal", 0))
            except ValueError:
                pass
        if "rx_chans" in params:
            info["rx_chans"] = params["rx_chans"]
            try:
                self.rx_chans = int(params["rx_chans"])
            except ValueError:
                pass
        if "load_cfg" in params:
            try:
                import json
                cfg = json.loads(params["load_cfg"])
                mins = cfg.get("inactivity_timeout_mins")
                if mins is not None:
                    info["inactivity_timeout_mins"] = mins
                lim = cfg.get("ip_limit_mins")
                if lim is not None:
                    info["ip_limit_mins"] = lim
            except Exception:
                pass
        if kind == "W/F" and "wf_setup" in params:
            await self._send(self.ws_wf, "SET maxdb=0 mindb=-100")
            await self._send(self.ws_wf, "SET wf_comp=0")
            await self._send(self.ws_wf, "SET wf_speed=2")
            await self._send(self.ws_wf, "SET zoom=0 start=0")
        if kind == "SND" and "audio_rate" in params:
            try:
                self.audio_rate = int(float(params["audio_rate"]))
            except ValueError:
                pass
            await self._send(self.ws_snd, f"SET AR OK in={self.audio_rate} out=48000")
            await self._send(self.ws_snd, "SET squelch=0 param=0.00")
            await self._send(self.ws_snd, "SET compression=0")
            await self._send(self.ws_snd, f"SET ident_user={IDENT}")
            await self.set_agc(True, 50)
            await self.tune()
            self.ready.set()
        if kind == "SND" and "sample_rate" in params:
            try:
                self.sample_rate = float(params["sample_rate"])
            except ValueError:
                pass
        if info:
            info["event"] = "info"
            await self.on_status(info)

    async def _reader(self, ws, kind):
        try:
            async for msg in ws:
                if msg.type != aiohttp.WSMsgType.BINARY:
                    if msg.type in (aiohttp.WSMsgType.CLOSE, aiohttp.WSMsgType.CLOSED, aiohttp.WSMsgType.ERROR):
                        break
                    continue
                d = msg.data
                tag = d[:3]
                if tag == b"MSG":
                    await self._handle_msg(kind, d[4:].decode("utf-8", "replace"))
                elif tag == b"SND" and len(d) > 10:
                    if d[3] & 0x08:
                        # Stereo/IQ/DRM-Ton: 20-Byte-Kopf, Stereo -> Mono (siehe drm.py)
                        from drm import snd_nutzdaten
                        pcm, rssi, _ = snd_nutzdaten(d)
                        await self.on_audio(pcm, rssi)
                    else:
                        smeter = struct.unpack(">H", d[8:10])[0]
                        rssi = 0.1 * smeter - 127.0
                        await self.on_audio(d[10:], rssi)
                elif tag == b"W/F" and len(d) > 16:
                    x_bin, flags_zoom, _seq = struct.unpack("<III", d[4:16])
                    zoom = flags_zoom & 0xFFFF
                    await self.on_wf(d[16:], zoom, x_bin)
        except asyncio.CancelledError:
            return
        except Exception as e:
            if not self.closed and self.ready.is_set():
                await self.on_status({"event": "error", "grund": "netz", "text": f"Verbindung gestört: {e}",
                                      "roh": f"{e.__class__.__name__}: {e}", "art": "abbruch"})
                await self.close()
                return
        if not self.closed and self.ready.is_set():
            code = ws.close_code
            roh = f"Verbindung ({kind}) geschlossen, WebSocket-Code {code}"
            if self.inaktiv_getrennt:
                await self.on_status({"event": "closed", "grund": "inaktiv", "roh": getattr(self, "inaktiv_roh", roh),
                                      "text": "Der Empfänger hat wegen Inaktivität getrennt (Regel dieses Empfängers, damit Plätze für andere frei werden)."})
            else:
                # 1001 = Gegenstelle fährt herunter (Neustart/Update), 1006 = Verbindung abgerissen (Internet), sonst ohne Grund
                art = {1001: "neustart", 1006: "abbruch"}.get(code, "unbekannt")
                await self.on_status({"event": "closed", "roh": roh, "art": art, "code": code,
                                      "text": "Der Empfänger hat die Verbindung beendet (z. B. Zeitlimit, Inaktivität oder Neustart)."})
            await self.close()
