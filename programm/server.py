#!/usr/bin/env python3
"""Weltempfänger – lokaler Server für den Empfang über Internet-Empfänger (Stufe 1a).

Start:  cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
Adresse: http://localhost:8080 (nur vom eigenen Rechner erreichbar)
"""
import argparse
import asyncio
import errno
import json
import logging
import os
import re
import socket
import struct
import sys
import time

from aiohttp import web, WSMsgType

from kiwi import KiwiConnection, KiwiError, PASSBAND
from drm import DrmSteuerung
from digimodi import Digimodi
from verzeichnis import Verzeichnis, DATA, SCHREIB, cty_laden, spots_holen, haversine

VERSION = "1.6.1"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HERE, "web")
PROJEKT = os.path.dirname(HERE)   # Projektordner (für Hinweise mit cd-Befehl)
# Terminal-Meldungen deutsch oder englisch (gesetzt vom Startskript bzw. Systemsprache)
_SPR = os.environ.get("WELTEMPFAENGER_LANG") or os.environ.get("LC_ALL") or os.environ.get("LC_MESSAGES") or os.environ.get("LANG") or "en"
def m(de, en):
    return de if _SPR.startswith("de") else en
SETTINGS = os.path.join(SCHREIB, "einstellungen.json")

log = logging.getLogger("weltempfaenger")

DEFAULT_SETTINGS = {
    "standort": {"name": "Deutschland (Mitte)", "lat": 51.16, "lon": 10.45},   # neutraler Startwert; eigener Ort im Empfängerdialog „Mein Standort“
    "hover_hilfe": True,
    "morse_auto": True,
    "klartext_an": True,
    "klartext_filter": False,
    "auswertung": "morse",
    "funk_optionen": {},
    "design": "profi",
    "lautstaerke": 70,
    "favoriten": ["kiwisdr.inf.dhbw-ravensburg.de:8073"],
    "letzter_empfaenger": {"host": "kiwisdr.inf.dhbw-ravensburg.de", "port": 8073,
                           "name": "DK0TE, DHBW Ravensburg Campus Friedrichshafen"},
    "letzte_frequenz": {"freq": 6070.0, "mode": "am"},
    "speicher": [
        {"name": "DCF77 Zeitzeichen (Mainflingen)", "freq": 77.5, "mode": "cw"},
        {"name": "WWV Zeitzeichen (USA)", "freq": 10000.0, "mode": "am"},
        {"name": "CHU Zeitzeichen (Kanada)", "freq": 7850.0, "mode": "usb"},
        {"name": "DWD Seewetter (Sprache)", "freq": 6180.0, "mode": "am"},
        {"name": "DWD Seewetter RTTY (DDH)", "freq": 11039.0, "mode": "usb"},
        {"name": "DWD Wetterfax (DDK3)", "freq": 7878.1, "mode": "usb"},
        {"name": "Kurzwelle 49-m-Band", "freq": 6070.0, "mode": "am"},
        {"name": "Amateurfunk 40 m (LSB)", "freq": 7150.0, "mode": "lsb"},
        {"name": "Amateurfunk 20 m (USB)", "freq": 14200.0, "mode": "usb"},
        {"name": "Mittelwelle nachts (DX)", "freq": 1440.0, "mode": "am"},
    ],
}

WEBSDR = [
    {"name": "WebSDR Universität Twente (NL)", "bereich": "0–29 MHz durchgehend", "url": "http://websdr.ewi.utwente.nl:8901/",
     "info": "Bekanntester WebSDR, sehr viele Hörer gleichzeitig möglich."},
    {"name": "DK0TE WebSDR, DHBW Friedrichshafen", "bereich": "Amateurfunkbänder 160–10 m", "url": "http://dk0te.inf.dhbw-ravensburg.de:8901/",
     "info": "Gleiche Klubstation wie der KiwiSDR DK0TE."},
    {"name": "DF0HTE WebSDR, Hochschule Esslingen", "bereich": "Kurzwellenbänder", "url": "http://websdr.afunk.hs-esslingen.de/",
     "info": "Hochschule Esslingen bei Stuttgart."},
    {"name": "HB9RYZ Rigi Scheidegg (Schweiz)", "bereich": "2-m-Amateurfunkband 144,1–144,9 MHz", "url": "http://websdr.ewi.utwente.nl/org/",
     "info": "Liste aller WebSDR, dort Rigi Scheidegg auswählen."},
    {"name": "Liste aller WebSDR (websdr.org)", "bereich": "verschiedene", "url": "http://websdr.org/",
     "info": "Offizielles Verzeichnis aller WebSDR-Empfänger weltweit."},
    {"name": "Receiverbook – OpenWebRX-Empfänger", "bereich": "oft auch UKW und höher", "url": "https://www.receiverbook.de/map",
     "info": "Karte aller OpenWebRX-Empfänger, auch mit UKW, Flugfunk, Amateurfunk 2 m/70 cm."},
]


def load_settings():
    s = json.loads(json.dumps(DEFAULT_SETTINGS))
    try:
        with open(SETTINGS, encoding="utf-8") as f:
            s.update(json.load(f))
    except FileNotFoundError:
        pass
    except Exception as e:
        log.warning("Einstellungen nicht lesbar: %s", e)
    return s


def save_settings(s):
    tmp = SETTINGS + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(s, f, ensure_ascii=False, indent=2)
    os.replace(tmp, SETTINGS)


class Radio:
    """Verwaltet genau eine Empfangsverbindung (Fair Use: nie mehr als eine gleichzeitig)."""

    def __init__(self):
        self.ws = None          # Browser-Verbindung
        self.kiwi = None
        self.lock = asyncio.Lock()
        self.info = {}
        self.letzte_aktion = time.monotonic()   # letzte Abstimmung (zählt beim KiwiSDR als Bedienung)
        self.drm = DrmSteuerung(self.send_json)  # DRM-Dekoder im KiwiSDR (Meldungen type "drm")
        self.digi = Digimodi(self.send_json)     # FT8/FT4/WSPR im Server (Meldungen type "digi")

    async def send_json(self, obj):
        ws = self.ws
        if ws is not None and not ws.closed:
            try:
                await ws.send_str(json.dumps(obj, ensure_ascii=False))
            except Exception:
                pass

    async def on_audio(self, pcm, rssi):
        self.digi.audio(pcm, self.kiwi.audio_rate if self.kiwi else 12000)
        ws = self.ws
        if ws is not None and not ws.closed:
            try:
                await ws.send_bytes(b"\x01" + struct.pack("<f", rssi) + pcm)
            except Exception:
                pass

    async def on_wf(self, data, zoom, x_bin):
        ws, k = self.ws, self.kiwi
        if ws is None or ws.closed or k is None:
            return
        total = k.fft_size << k.zoom_max
        start_hz = x_bin / total * k.bandwidth
        span = k.bandwidth / (1 << zoom)
        try:
            await ws.send_bytes(b"\x02" + struct.pack("<Bddh", zoom, start_hz, span, k.wf_cal) + data)
        except Exception:
            pass

    async def on_status(self, st):
        if st.get("event") != "info":
            logging.info("Empfänger-Status: %s", st)
            verbindungslog(self.kiwi, st)
        if st.get("event") == "info":
            self.info.update(st)
        if st.get("event") in ("error", "closed") and not st.get("grund"):
            # Hat der Empfänger wegen Inaktivität getrennt? (KiwiSDR: x Minuten ohne Abstimmen)
            mins = self.info.get("inactivity_timeout_mins")
            still = time.monotonic() - self.letzte_aktion
            if mins and still >= float(mins) * 60 - 90:
                st = {**st, "grund": "inaktiv", "minuten": mins,
                      "text": f"Der Empfänger hat nach {mins} Minuten ohne Bedienung getrennt (Regel dieses Empfängers, damit Plätze für andere frei werden)."}
            else:
                st = {**st, "grund": "netz"}
        await self.send_json({"type": "status", **st})
        if st.get("event") in ("error", "closed"):
            self.kiwi = None
            asyncio.create_task(self.drm.aus())

    async def connect(self, host, port, name=""):
        async with self.lock:
            await self.disconnect_locked()
            await self.send_json({"type": "status", "event": "connecting", "host": host, "port": port, "name": name})
            k = KiwiConnection(host, port, self.on_audio, self.on_wf, self.on_status)
            try:
                await k.open()
            except KiwiError as e:
                await self.send_json({"type": "status", "event": "error", "grund": "netz", "art": "keine_antwort", "text": str(e), "roh": str(e)})
                return
            if k.closed:
                return
            self.kiwi = k
            self.info = {}
            self.letzte_aktion = time.monotonic()
            verbindungslog(k, {"event": "connected"})
            self.digi.zuruecksetzen()
            self.digi.frequenz(k.state["freq"])
            await self.send_json({"type": "status", "event": "connected", "host": host, "port": port, "name": name,
                                  "audio_rate": k.audio_rate, "sample_rate": k.sample_rate,
                                  "bandwidth": k.bandwidth, "zoom_max": k.zoom_max, "state": k.state})

    async def disconnect_locked(self):
        if self.kiwi is not None:
            k, self.kiwi = self.kiwi, None
            await self.drm.aus()
            await k.close()
            await self.send_json({"type": "status", "event": "disconnected"})

    async def disconnect(self):
        async with self.lock:
            await self.disconnect_locked()


# Dauerhaftes Protokoll aller Verbindungsereignisse (wann, welcher Empfänger, welcher Grund) – zur Fehlersuche.
def _logdatei():
    # neben der benutzten Einstellungsdatei (Tests mit eigener Einstellungsdatei schreiben so nicht ins Protokoll des Nutzers)
    return os.path.join(os.path.dirname(SETTINGS), "verbindung.log")


def verbindungslog(k, st):
    VERBINDUNGSLOG = _logdatei()
    try:
        if os.path.exists(VERBINDUNGSLOG) and os.path.getsize(VERBINDUNGSLOG) > 1_000_000:
            os.replace(VERBINDUNGSLOG, VERBINDUNGSLOG + ".alt")
        ziel = f"{k.host}:{k.port}" if k is not None else "-"
        with open(VERBINDUNGSLOG, "a", encoding="utf-8") as f:
            f.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')}\t{ziel}\t{st.get('event', '')}\t{st.get('grund', '')}\t{st.get('text', '')}\n")
    except Exception:
        pass


async def api_verbindungslog(request):
    VERBINDUNGSLOG = _logdatei()
    try:
        with open(VERBINDUNGSLOG, encoding="utf-8") as f:
            zeilen = f.readlines()[-300:]
    except FileNotFoundError:
        zeilen = []
    return web.Response(text="".join(zeilen), content_type="text/plain", charset="utf-8")


TESTMODUS = False
radio = Radio()
verz = Verzeichnis()


# ---------------------------------------------------------------- HTTP-Routen
async def index(request):
    return web.FileResponse(os.path.join(WEB, "index.html"), headers={"Cache-Control": "no-cache"})


async def api_receivers(request):
    try:
        res = await verz.kiwi_list()
    except Exception as e:
        return web.json_response({"receivers": [], "error": str(e)})
    return web.json_response(res)


async def api_eibi(request):
    try:
        f_from = float(request.query.get("from", 0))
        f_to = float(request.query.get("to", 30000))
    except ValueError:
        return web.json_response({"error": "ungültige Frequenz"}, status=400)
    only_now = request.query.get("alle", "0") != "1"
    await verz.eibi_load()
    rows = verz.eibi_query(f_from, f_to, only_now)
    limit = int(request.query.get("max", 400))
    return web.json_response({"stations": rows[:limit], "total": len(rows),
                              "quelle": os.path.basename(verz.eibi_season or ""), "error": verz.eibi_error})


async def api_settings_get(request):
    return web.json_response(load_settings())


async def api_settings_post(request):
    try:
        new = await request.json()
    except Exception:
        return web.json_response({"error": "ungültig"}, status=400)
    s = load_settings()
    for k in DEFAULT_SETTINGS:
        if k in new:
            s[k] = new[k]
    save_settings(s)
    return web.json_response(s)


_cty = {}


async def api_praefixe(request):
    global _cty
    if not _cty.get("praefixe"):
        _cty = await cty_laden(verz)
    return web.json_response(_cty)


async def api_spots(request):
    try:
        f = float(request.query.get("freq", 0))
        breite = float(request.query.get("breite", 1.5))
    except ValueError:
        return web.json_response({"error": "ungültige Frequenz"}, status=400)
    d = await spots_holen()
    treffer = [x for x in d["liste"] if abs(x["khz"] - f) <= breite]
    return web.json_response({"spots": treffer[:20], "quelle": "HamQTH DX-Cluster (öffentlich)", "fehler": d["fehler"]})


# ---------------------------------------------------------------- Kennungen auf der eingestellten Frequenz
# Funkfeuer (NDB, aus OurAirports), NCDXF-Baken und Kennungen aus dem EiBi-Sendeplan. Hilft der Klartext-Leiste,
# Morsekennungen wie „FHA“ (Funkfeuer Friedrichshafen, 473 kHz) zu erkennen.
ISO_DE = {"DE": "Deutschland", "AT": "Österreich", "CH": "Schweiz", "FR": "Frankreich", "IT": "Italien", "ES": "Spanien",
          "PT": "Portugal", "NL": "Niederlande", "BE": "Belgien", "LU": "Luxemburg", "DK": "Dänemark", "NO": "Norwegen",
          "SE": "Schweden", "FI": "Finnland", "PL": "Polen", "CZ": "Tschechien", "SK": "Slowakei", "HU": "Ungarn",
          "SI": "Slowenien", "HR": "Kroatien", "GB": "Großbritannien", "IE": "Irland", "IS": "Island", "GR": "Griechenland",
          "RO": "Rumänien", "BG": "Bulgarien", "RS": "Serbien", "BA": "Bosnien-Herzegowina", "AL": "Albanien", "MK": "Nordmazedonien",
          "ME": "Montenegro", "EE": "Estland", "LV": "Lettland", "LT": "Litauen", "BY": "Belarus", "UA": "Ukraine", "RU": "Russland",
          "TR": "Türkei", "CY": "Zypern", "MT": "Malta", "US": "USA", "CA": "Kanada", "MX": "Mexiko", "BR": "Brasilien",
          "AR": "Argentinien", "AU": "Australien", "NZ": "Neuseeland", "JP": "Japan", "CN": "China", "IN": "Indien",
          "ZA": "Südafrika", "EG": "Ägypten", "MA": "Marokko", "TN": "Tunesien", "DZ": "Algerien", "IL": "Israel", "FO": "Färöer",
          "GL": "Grönland", "SJ": "Spitzbergen", "MD": "Moldau", "LI": "Liechtenstein", "AD": "Andorra", "MC": "Monaco"}
NCDXF = ["4U1UN", "VE8AT", "W6WX", "KH6RS", "ZL6B", "VK6RBP", "JA2IGY", "RR9O", "VR2B", "4S7B", "ZS6DN", "5Z4B", "4X6TU",
         "OH2B", "CS3B", "LU4AA", "OA4B", "YV5B"]
_ndb = None


def ndb_liste():
    global _ndb
    if _ndb is None:
        try:
            with open(os.path.join(HERE, "daten", "ndb.json"), encoding="utf-8") as f:
                _ndb = json.load(f)
        except Exception:
            _ndb = []
    return _ndb


async def api_kennungen(request):
    try:
        f = float(request.query.get("freq", 0))
    except ValueError:
        return web.json_response({"error": "ungültige Frequenz"}, status=400)
    st = load_settings().get("standort") or {}
    lat, lon = st.get("lat", 51.16), st.get("lon", 10.45)
    out = {}
    # Funkfeuer: Kennung auf ±1,5 kHz, das nächstgelegene zuerst
    if f < 2000:
        treffer = []
        for ident, name, khz, land, la, lo in ndb_liste():
            if abs(khz - f) <= 1.5:
                treffer.append((haversine(lat, lon, la, lo), ident, name, khz, land))
        treffer.sort()
        for km, ident, name, khz, land in treffer:
            if ident not in out:
                out[ident] = f"Funkfeuer (NDB) {name}, {ISO_DE.get(land, land)}, {khz:g} kHz, ca. {km:.0f} km entfernt"
    # NCDXF-Baken (14100, 18110, 21150, 24930, 28200 kHz)
    if any(abs(f - b) <= 1.5 for b in (14100, 18110, 21150, 24930, 28200)):
        for r in NCDXF:
            out.setdefault(r, "Bake des weltweiten NCDXF-Bakennetzes (18 Baken senden reihum, je 10 s)")
    # Kennungen aus dem EiBi-Sendeplan (z. B. „OK0EU Beacon“)
    try:
        await verz.eibi_load()
        for e in verz.eibi_query(f - 1, f + 1, only_now=False):
            for tok in re.findall(r"\b[A-Z0-9]{2,7}\b", e.get("station", "")):
                if re.search(r"[A-Z]", tok) and (re.search(r"\d", tok) or len(tok) <= 5):
                    out.setdefault(tok, f"Kennung von „{e['station']}“ (laut Sendeplan EiBi, {e['khz']:g} kHz)")
    except Exception:
        pass
    return web.json_response({"kennungen": out})


async def api_websdr(request):
    return web.json_response(WEBSDR)


async def api_info(request):
    return web.json_response({"programm": "Weltempfänger", "version": VERSION, "passband": PASSBAND, "pid": os.getpid()})


async def ws_handler(request):
    ws = web.WebSocketResponse(heartbeat=30, max_msg_size=1 << 20)
    await ws.prepare(request)
    old = radio.ws
    radio.ws = ws
    if old is not None and not old.closed:
        try:
            await old.send_str(json.dumps({"type": "status", "event": "taken",
                                           "text": "Das Programm wurde in einem anderen Browserfenster geöffnet. Dieses Fenster ist jetzt getrennt."}))
            await old.close()
        except Exception:
            pass
    if radio.kiwi is not None:
        k = radio.kiwi
        await radio.send_json({"type": "status", "event": "connected", "host": k.host, "port": k.port,
                               "audio_rate": k.audio_rate, "sample_rate": k.sample_rate,
                               "bandwidth": k.bandwidth, "zoom_max": k.zoom_max, "state": k.state})
    try:
        async for msg in ws:
            if msg.type != WSMsgType.TEXT:
                continue
            try:
                c = json.loads(msg.data)
            except ValueError:
                continue
            cmd = c.get("cmd")
            k = radio.kiwi
            try:
                if cmd == "connect":
                    asyncio.create_task(radio.connect(str(c["host"]), int(c.get("port", 8073)), c.get("name", "")))
                elif cmd == "disconnect":
                    await radio.disconnect()
                elif cmd == "tune" and k:
                    radio.letzte_aktion = time.monotonic()
                    mode, lo, hi = radio.drm.tune_anpassen(c.get("mode"), c.get("lo"), c.get("hi"))   # während DRM bleibt mod=drm
                    await k.tune(c.get("freq"), mode, lo, hi)
                    radio.digi.frequenz(c.get("freq"))
                elif cmd == "digimodus":
                    radio.digi.modus_setzen(c.get("modus"), k.state["freq"] if k else None)
                elif cmd == "drm":
                    await radio.drm.befehl(k, c)
                elif cmd == "aktiv" and k:
                    # Der Nutzer hat im Programm etwas bedient bzw. „Ich höre noch zu“ geklickt:
                    # Abstimmung erneut senden (der KiwiSDR zählt das als Bedienung)
                    radio.letzte_aktion = time.monotonic()
                    await k.tune(None, None, None, None, nochmal=True)
                elif cmd == "test_netzfehler" and k and TESTMODUS:
                    await k.netzfehler_simulieren()
                elif cmd == "agc" and k:
                    await k.set_agc(bool(c.get("on", True)), int(c.get("gain", 50)))
                elif cmd == "wf" and k:
                    await k.set_waterfall(int(c.get("zoom", 0)), float(c.get("center", 15000)), int(c.get("speed", 2)))
            except Exception as e:
                await radio.send_json({"type": "status", "event": "warn", "text": f"Befehl fehlgeschlagen: {e}"})
    finally:
        if radio.ws is ws:
            radio.ws = None
            radio.digi.modus_setzen(None)
            # Kein Browserfenster mehr offen: Platz am Empfänger nach kurzer Zeit freigeben
            await asyncio.sleep(0)
            asyncio.create_task(_release_later())
    return ws


async def _release_later():
    await asyncio.sleep(10)
    if radio.ws is None:
        await radio.disconnect()


def make_app():
    # Programmdateien nie veraltet aus dem Browser-Zwischenspeicher nehmen (sonst sieht man nach Änderungen alte Farben/Funktionen)
    @web.middleware
    async def kein_cache(request, handler):
        resp = await handler(request)
        if not request.path.startswith("/api/") and request.path != "/ws":
            resp.headers["Cache-Control"] = "no-cache"
        return resp

    app = web.Application(middlewares=[kein_cache])
    app.router.add_get("/", index)
    app.router.add_get("/api/empfaenger", api_receivers)
    app.router.add_get("/api/eibi", api_eibi)
    app.router.add_get("/api/einstellungen", api_settings_get)
    app.router.add_post("/api/einstellungen", api_settings_post)
    app.router.add_get("/api/websdr", api_websdr)
    app.router.add_get("/api/praefixe", api_praefixe)
    app.router.add_get("/api/spots", api_spots)
    app.router.add_get("/api/kennungen", api_kennungen)
    app.router.add_get("/api/verbindungslog", api_verbindungslog)
    app.router.add_get("/api/info", api_info)
    app.router.add_get("/ws", ws_handler)
    # Projekt-Website und PDF direkt aus dem Programm: http://localhost:8080/doku
    doku = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "doku")
    async def doku_seite(request):
        return web.FileResponse(os.path.join(doku, "website", "index.html"))
    async def doku_pdf(request):
        return web.FileResponse(os.path.join(doku, "Weltempfaenger_Projektdokumentation.pdf"))
    async def doku_umleiten(request):
        raise web.HTTPFound("/doku/")
    app.router.add_get("/doku", doku_umleiten)
    app.router.add_get("/doku/", doku_seite)
    app.router.add_get("/doku/Weltempfaenger_Projektdokumentation.pdf", doku_pdf)
    async def doku_en(request):   # englische Fassung (doku/website/en/index.html)
        return web.FileResponse(os.path.join(doku, "website", "en", "index.html"))
    async def doku_en_pdf(request):
        return web.FileResponse(os.path.join(doku, "en", "World_Receiver_Documentation.pdf"))
    async def doku_en_umleiten(request):
        raise web.HTTPFound("/doku/en/")
    app.router.add_get("/doku/en", doku_en_umleiten)
    app.router.add_get("/doku/en/", doku_en)
    app.router.add_get("/doku/en/index.html", doku_en)
    app.router.add_get("/doku/index.html", doku_seite)
    app.router.add_get("/doku/en/World_Receiver_Documentation.pdf", doku_en_pdf)
    app.router.add_static("/", WEB, show_index=False)

    async def on_shutdown(app):
        await radio.disconnect()
    app.on_shutdown.append(on_shutdown)
    return app


def main():
    ap = argparse.ArgumentParser(description="Weltempfänger – Internet-Empfang")
    ap.add_argument("--port", type=int, default=8080)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--einstellungen", help="andere Einstellungsdatei verwenden (z. B. für Tests)")
    ap.add_argument("--test", action="store_true", help="Testbefehle erlauben (z. B. Netzfehler simulieren)")
    a = ap.parse_args()
    global TESTMODUS
    TESTMODUS = a.test
    if a.einstellungen:
        global SETTINGS
        SETTINGS = os.path.abspath(a.einstellungen)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")
    if not port_frei(a.host, a.port):
        port_belegt_meldung(a.port)
        sys.exit(2)
    print(m(f"Weltempfänger {VERSION} läuft: http://localhost:{a.port}  (Beenden mit Strg+C)", f"Weltempfänger (World Receiver) {VERSION} running: http://localhost:{a.port}  (stop with Ctrl+C)"), flush=True)
    try:
        web.run_app(make_app(), host=a.host, port=a.port, print=None, access_log=None)
    except OSError as e:
        if e.errno in (errno.EADDRINUSE, errno.EACCES):
            port_belegt_meldung(a.port)
            sys.exit(2)
        print(m(f"\nDer Weltempfänger konnte nicht starten: {e.strerror or e}", f"\nWeltempfänger could not start: {e.strerror or e}"), file=sys.stderr)
        sys.exit(1)


def port_frei(host, port):
    """Prüft, ob der Port frei ist (gleiche Einstellung wie aiohttp: SO_REUSEADDR)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        if os.name == "nt":   # Windows: SO_REUSEADDR erlaubt dort das Mitbenutzen fremder Ports – stattdessen exklusiv prüfen
            s.setsockopt(socket.SOL_SOCKET, getattr(socket, "SO_EXCLUSIVEADDRUSE", -5), 1)
        else:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.bind((host, port))
        return True
    except OSError:
        return False
    finally:
        s.close()


def port_belegt_meldung(port):
    """Verständliche Meldung statt Python-Fehlerausgabe."""
    eigen = False
    try:
        import urllib.request
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/info", timeout=2) as r:
            eigen = "passband" in json.loads(r.read().decode("utf-8", "replace"))
    except Exception:
        pass
    print("", file=sys.stderr)
    if eigen:
        print(m(f"Der Weltempfänger läuft bereits auf Port {port}.", f"Weltempfänger is already running on port {port}."), file=sys.stderr)
        print(m(f"  • Einfach im Browser http://localhost:{port} öffnen, oder", f"  • Simply open http://localhost:{port} in the browser, or"), file=sys.stderr)
        print(m("  • die laufende Version beenden (Strg+C in ihrem Terminalfenster) und neu starten:", "  • stop the running instance (Ctrl+C in its terminal window) and start again:"), file=sys.stderr)
        print(f'    cd "{PROJEKT}" && ./weltempfaenger_starten.sh' + ('' if port == 8080 else f' --port {port}'), file=sys.stderr)
        print(m("    (das Startskript bietet dann selbst an, die alte Version zu beenden)", "    (the start script then offers to stop the old instance)"), file=sys.stderr)
    else:
        print(m(f"Port {port} ist von einem anderen Programm belegt.", f"Port {port} is used by another program."), file=sys.stderr)
        print(m("  Den Weltempfänger auf einem anderen Port starten, z. B.:", "  Start Weltempfänger on another port, e.g.:"), file=sys.stderr)
        print(f'    cd "{PROJEKT}" && ./weltempfaenger_starten.sh --port {port + 1}', file=sys.stderr)
        print(m(f"  und dann http://localhost:{port + 1} öffnen.", f"  and then open http://localhost:{port + 1}."), file=sys.stderr)


if __name__ == "__main__":
    main()
