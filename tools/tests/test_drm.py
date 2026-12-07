#!/usr/bin/env python3
"""Test des DRM-Moduls ohne Netz: Paket-Zerlegung, Status-Auswertung, Ablauf mit nachgebildetem KiwiSDR
und das Browser-Modul dek_drm.js (in Chrome ohne Server).

Grundlage: echter Mitschnitt des EXT-Kanals (tools/tests/aufnahmen/drm_ext_mitschnitt_2026-12-05.txt, KiwiSDR
Wildmountain, 05.12.2026, 6195 kHz ohne DRM-Sender) und Statusmeldungen im exakten Format aus
extensions/DRM/dream/linux/ConsoleIO.cpp des KiwiSDR-Quellcodes.

Aufruf: cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/test_drm.py
"""
import asyncio
import os
import struct
import sys
import urllib.parse

import aiohttp

HIER = os.path.dirname(os.path.abspath(__file__))
PROG = os.path.join(HIER, "..", "..", "programm")
sys.path.insert(0, PROG)
import drm  # noqa: E402

fehler = []


def pruefe(bed, text):
    print(("  ok    " if bed else "  FEHLER ") + text)
    if not bed:
        fehler.append(text)


def kiwi_kodieren(s):
    """wie kiwi_str_encode(): URL-Kodierung (Kleinbuchstaben-Hex wie im Mitschnitt)."""
    return urllib.parse.quote(s, safe="").replace("%7B", "%7b").replace("%7D", "%7d")


def status_mit_signal(label="Radio Romania", text="Ştiri – Nachrichten über Rumänien", ac=3):
    """Statusmeldung genau wie ConsoleIO.cpp sie baut (innen Label/Text kodiert, dann alles kodiert)."""
    j = ('{"io":0,"time":0,"frame":0,"FAC":0,"SDC":0,"MSC":0,"if":-35.2,'
         '"snr":21.4,"mod":1,"occ":3,"ilv":0,"sdc":0,"msc":2,"plb":1,"pla":0,"nas":1,"nds":0,"epg":-1'
         ',"svc":[{"cur":1,"dat":-1,"ac":%d,"id":"2266","lbl":"%s","ep":0.0,"ad":1,"br":17.46},{},{},{}]'
         ',"msg":"%s"}') % (ac, kiwi_kodieren(label), kiwi_kodieren(text))
    return "EXT drm_status_cb=" + kiwi_kodieren(j)


def test_pakete():
    print("1. SND-Pakete zerlegen")
    # Mono (AM): Kopf 10 Bytes, int16 BE
    mono = b"SND" + bytes([0x00]) + b"\0\0\0\1" + struct.pack(">H", 270) + struct.pack(">3h", 100, -200, 300)
    pcm, rssi, fl = drm.snd_nutzdaten(mono)
    pruefe(pcm == struct.pack(">3h", 100, -200, 300), "Mono-Ton unverändert")
    pruefe(abs(rssi - (-100.0)) < 0.01, f"S-Meter -> {rssi:.1f} dBm")
    # DRM/IQ: Flag 0x08, 20 Byte Kopf, Stereo BE
    st = b"SND" + bytes([0x08]) + b"\0\0\0\2" + struct.pack(">H", 250) + bytes(10) + struct.pack(">4h", 1000, 3000, -400, -600)
    pcm, rssi, fl = drm.snd_nutzdaten(st)
    pruefe(pcm == struct.pack(">2h", 2000, -500), "DRM-Stereo -> Mono (L+R)/2, GPS-Kopf übersprungen")
    pruefe(fl & drm.SND_FLAG_MODE_IQ, "Flag IQ/DRM erkannt")
    # little endian (Flag 0x80)
    le = b"SND" + bytes([0x88]) + b"\0\0\0\3" + struct.pack(">H", 250) + bytes(10) + struct.pack("<2h", 10, 20)
    pcm, _, _ = drm.snd_nutzdaten(le)
    pruefe(pcm == struct.pack(">h", 15), "Little-Endian-Variante")
    pruefe(drm.snd_nutzdaten(b"XYZ")[0] == b"", "Fremdpaket ergibt leeren Ton")


def test_mitschnitt():
    print("2. Echter Mitschnitt (kein Sender auf der Frequenz)")
    pfad = os.path.join(HIER, "aufnahmen", "drm_ext_mitschnitt_2026-12-05.txt")
    zeilen = [z for z in open(pfad, encoding="utf-8").read().splitlines() if z]
    art, w = drm.nachricht_zerlegen("EXT inuse=1 heavy=0 locked=1")
    pruefe(art == "EXT" and w == {"inuse": "1", "heavy": "0", "locked": "1"}, "Sperr-Antwort zerlegt")
    status = [drm.status_auswerten(drm.nachricht_zerlegen(z)[1]["drm_status_cb"]) for z in zeilen if "drm_status_cb=" in z]
    pruefe(len(status) >= 5, f"{len(status)} Statusmeldungen im Mitschnitt gefunden")
    pruefe(all(s is not None for s in status), "alle Statusmeldungen lesbar")
    pruefe(all(not s["signal"] and s["qualitaet"] == 0 for s in status), "ohne Sender: kein Signal, Qualität 0")
    pruefe(all(s["stufen"]["msc"] == 3 for s in status), "Ton-Stufe (MSC) = fehlt")
    pruefe(any(z.startswith("MSG ext_client_init=0") for z in zeilen), "Mitschnitt enthält ext_client_init=0")
    pruefe(any(z == "EXT ready" for z in zeilen), "Mitschnitt enthält EXT ready")


def test_status_signal():
    print("3. Statusmeldung mit Sender (Format aus ConsoleIO.cpp)")
    _, w = drm.nachricht_zerlegen(status_mit_signal())
    s = drm.status_auswerten(w["drm_status_cb"])
    pruefe(s["signal"], "Signal erkannt")
    pruefe(s["sender"] == "Radio Romania", f"Sendername: {s.get('sender')!r}")
    pruefe(s["codec"] == "xHE-AAC", f"Codec: {s.get('codec')}")
    pruefe(s["bitrate"] == 17.46, f"Bitrate: {s.get('bitrate')}")
    pruefe(s["text"] == "Ştiri – Nachrichten über Rumänien", f"Textnachricht mit Sonderzeichen: {s.get('text')!r}")
    pruefe(s["snr_db"] == 21.4 and s["qualitaet"] >= 90, f"SNR {s['snr_db']} dB, Qualität {s['qualitaet']} %")
    pruefe(s["modus"].startswith("B") and s["bandbreite"] == "10 kHz", f"Modus {s['modus']}, Bandbreite {s['bandbreite']}")
    pruefe(drm.status_auswerten("%zz-kaputt") is None, "kaputte Meldung -> None")


class FakeWS:
    """Nachgebildeter EXT-WebSocket des KiwiSDR."""

    def __init__(self, antworten):
        self.antworten = antworten        # Funktion(befehl) -> Liste von Antworten
        self.q = asyncio.Queue()
        self.gesendet = []
        self.closed = False
        for z in ["MSG client_public_ip=1.2.3.4", "MSG badp=0", "MSG version_maj=1 version_min=902 debian_ver=11"]:
            self.q.put_nowait(z)

    async def send_str(self, t):
        self.gesendet.append(t)
        for z in self.antworten(t):
            await self.q.put(z)

    async def close(self):
        self.closed = True
        await self.q.put(None)

    def __aiter__(self):
        return self

    async def __anext__(self):
        z = await self.q.get()
        if z is None:
            raise StopAsyncIteration
        return aiohttp.WSMessage(aiohttp.WSMsgType.BINARY, z.encode(), None)


class FakeSession:
    def __init__(self, ws):
        self.ws = ws
        self.url = None

    async def ws_connect(self, url, **kw):
        self.url = url
        return self.ws


class FakeResp:
    url = "ws://kiwi.example:8073/ws/kiwi/1733390000/SND"


class FakeSnd:
    closed = False
    _response = FakeResp()


class FakeKiwi:
    def __init__(self, ws):
        self.session = FakeSession(ws)
        self.ws_snd = FakeSnd()
        self.closed = False
        self.state = {"freq": 6070.0, "mode": "am", "lo": -4900, "hi": 4900}
        self.tunes = []

    async def tune(self, freq_khz=None, mode=None, lo=None, hi=None, nochmal=False):
        self.tunes.append((freq_khz, mode, lo, hi))
        if freq_khz is not None:
            self.state["freq"] = freq_khz
        if mode:
            self.state["mode"] = mode


def kiwi_antworten(init="0", locked="1"):
    def f(t):
        if t.startswith("SET auth"):
            return ["MSG ext_client_init=" + init]
        if t.startswith("SET ext_switch_to_client=DRM"):
            return ["MSG EXT-STOP-FLUSH-INPUT", "EXT ready"]
        if t == "SET lock_set":
            return ["EXT inuse=1 heavy=0 locked=" + locked]
        if t == "SET run=1":
            return [status_mit_signal(), status_mit_signal(text="Zweiter Text")]
        return []
    return f


async def test_ablauf():
    print("4. Ablauf mit nachgebildetem KiwiSDR")
    meld = []

    async def melden(m):
        meld.append(m)

    ws = FakeWS(kiwi_antworten())
    k = FakeKiwi(ws)
    s = drm.DrmSitzung(k, melden)
    ok = await s.start(9570)
    await asyncio.sleep(0.1)
    pruefe(ok and s.laeuft, "Start erfolgreich")
    pruefe(k.session.url == "ws://kiwi.example:8073/ws/kiwi/1733390000/EXT", f"EXT-Adresse mit gleichem Zeitstempel: {k.session.url}")
    pruefe(ws.gesendet[:4] == ["SET auth t=kiwi p=", "SET ext_switch_to_client=DRM first_time=1 rx_chan=0", "SET lock_set", "SET run=1"],
           "Befehlsfolge auth -> switch -> lock_set -> run=1")
    pruefe((9570, "drm", -5000, 5000) in k.tunes, "Empfänger auf Betriebsart drm, ±5 kHz abgestimmt")
    st = [m for m in meld if m.get("ereignis") == "status"]
    pruefe(len(st) == 2 and st[0]["sender"] == "Radio Romania", "Statusmeldungen an den Browser weitergereicht")
    pruefe(st[0]["text_neu"] and st[1]["text_neu"] and st[1]["text"] == "Zweiter Text", "neue Textnachrichten markiert")
    await s.stopp()
    pruefe(ws.gesendet[-3:] == ["SET run=0", "SET lock_clear", "SET ext_blur=0"], "Stopp: run=0, lock_clear, ext_blur")
    pruefe(k.tunes[-1] == (None, "am", -4900, 4900), "alte Betriebsart (AM) wiederhergestellt")
    pruefe(ws.closed and any(m.get("ereignis") == "stopp" for m in meld), "EXT-Kanal geschlossen, Stopp gemeldet")

    print("5. Ablehnungen")
    for init, locked, erwartet in [("1", "1", "anderer Hörer"), ("0", "0", "belegt"), ("0", "-2", "abgeschaltet"), ("0", "-1", "Abtastrate")]:
        meld.clear()
        ws = FakeWS(kiwi_antworten(init, locked))
        s = drm.DrmSitzung(FakeKiwi(ws), melden)
        ok = await s.start(6110)
        txt = " ".join(m.get("text", "") for m in meld if m.get("ereignis") == "fehler")
        pruefe(not ok and erwartet in txt and ws.closed, f"ext_client_init={init}, locked={locked}: „{erwartet}“ gemeldet")

    print("6. DrmSteuerung (Anbindung server.py)")
    an_browser = []

    async def send_json(o):
        an_browser.append(o)

    sg = drm.DrmSteuerung(send_json)
    pruefe(sg.tune_anpassen("am", -4900, 4900) == ("am", -4900, 4900), "ohne DRM: Abstimmung unverändert")
    k = FakeKiwi(FakeWS(kiwi_antworten()))
    await sg.befehl(k, {"cmd": "drm", "an": True, "freq": 6110})
    await asyncio.sleep(0.2)
    pruefe(sg.aktiv, "Befehl an:true startet DRM")
    pruefe(sg.tune_anpassen("usb", 300, 2700) == ("drm", -5000, 5000), "mit DRM: Betriebsart bleibt drm")
    pruefe(all(o.get("type") == "drm" for o in an_browser) and any(o.get("ereignis") == "status" for o in an_browser),
           "Meldungen als {type:'drm', ereignis:…}")
    await sg.befehl(k, {"cmd": "drm", "an": True, "test": 1, "dienst": 2})
    await asyncio.sleep(0.1)
    ges = sg.sitzung.ws.gesendet
    pruefe("SET test=1" in ges and "SET svc=2" in ges, "Testaufnahme und Programmwahl weitergegeben")
    await sg.befehl(k, {"cmd": "drm", "an": False})
    await asyncio.sleep(0.1)
    pruefe(not sg.aktiv and sg.sitzung is None, "Befehl an:false beendet DRM")
    await sg.befehl(None, {"cmd": "drm", "an": True})
    await asyncio.sleep(0.1)
    pruefe(an_browser[-1].get("ereignis") == "fehler", "ohne Empfänger: verständliche Fehlermeldung")


async def test_browser():
    print("7. Browser-Modul dek_drm.js (Chrome, ohne Server)")
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        print("  (übersprungen: playwright fehlt)")
        return
    web = os.path.join(PROG, "web")
    quelltext = open(os.path.join(web, "funkarten.js"), encoding="utf-8").read() + "\n" + \
        open(os.path.join(web, "dek_drm.js"), encoding="utf-8").read()
    _, w = drm.nachricht_zerlegen(status_mit_signal())
    st = {"type": "drm", "ereignis": "status", **drm.status_auswerten(w["drm_status_cb"])}
    leer = {"type": "drm", "ereignis": "status", **drm.status_auswerten(
        "%7b%22io%22%3a0%2c%22time%22%3a3%2c%22frame%22%3a3%2c%22FAC%22%3a3%2c%22SDC%22%3a3%2c%22MSC%22%3a3%2c%22if%22%3a-12.0%2c%22svc%22%3a%5b%7b%7d%5d%7d")}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True)
        seite = await b.new_page()
        js_fehler = []
        seite.on("pageerror", lambda e: js_fehler.append(str(e)))
        await seite.set_content("<html><body></body></html>")
        await seite.add_script_tag(content=quelltext)
        r = await seite.evaluate("""([st, leer]) => {
          const f = FUNKARTEN.find(x => x.id === "drm");
          const log = {zeilen: [], status: [], gesendet: []};
          const ausgabe = {
            zeile: (t, e) => log.zeilen.push([t, e && e.art]), zeichen: () => {}, status: s => log.status.push(s),
            senden: o => log.gesendet.push(o), frequenz: () => 9570, modus: () => "am",
          };
          const d = f.erstelle(ausgabe);
          d.audio(new Float32Array(10), 12000);
          d.serverDaten(leer); d.serverDaten(st); d.serverDaten(st);
          d.option("test", "1"); d.option("dienst", "2"); d.reset();
          d.serverDaten({type: "drm", ereignis: "fehler", text: "Ein anderer Hörer nutzt DRM"});
          d.stop();
          return {f: {id: f.id, art: f.art, server: f.server, n: f.stationen.length,
                      hilfe: f.hilfe.includes("|"), opt: f.optionen.every(o => o.hilfe.includes("|"))}, log};
        }""", [st, leer])
        await b.close()
    pruefe(not js_fehler, f"keine JavaScript-Fehler {js_fehler}")
    f, log = r["f"], r["log"]
    pruefe(f["id"] == "drm" and f["art"] == "text" and f["server"] is True, "registriert als drm/text/server")
    pruefe(f["n"] >= 8 and f["hilfe"] and f["opt"], f"{f['n']} Sender, Hover-Hilfen im Format Titel|Text")
    g = log["gesendet"]
    pruefe(g[0] == {"cmd": "drm", "an": True, "freq": 9570}, "Start sendet {cmd:'drm', an:true, freq}")
    pruefe({"cmd": "drm", "an": True, "test": 1} in g and {"cmd": "drm", "an": True, "dienst": 2} in g, "Optionen werden gesendet")
    pruefe(g[-1] == {"cmd": "drm", "an": False}, "Stopp sendet {cmd:'drm', an:false}")
    z = [t for t, _ in log["zeilen"]]
    pruefe(sum("Sender: Radio Romania" in t for t in z) == 1, "Senderzeile genau einmal")
    pruefe(any("xHE-AAC" in t and "17,5 kbit/s" in t for t in z), "Codec und Bitrate in der Senderzeile")
    pruefe(any("Text: Ştiri" in t for t in z), "Textnachricht angezeigt")
    pruefe(any("kein DRM-Signal" in t for t in z), "Qualitätszeile ohne Signal")
    pruefe(any(a == "stoer" and "anderer Hörer" in t for t, a in log["zeilen"]), "Fehler als Störungszeile")
    s = [x for x in log["status"] if x.get("erkannt")]
    pruefe(s and s[0]["werte"] == ["21.4", "17.5", "100"], f"Messwerte SNR/kbit/s/Qualität: {s[0]['werte'] if s else None}")


async def main():
    test_pakete()
    test_mitschnitt()
    test_status_signal()
    await test_ablauf()
    await test_browser()
    print()
    if fehler:
        print("Fehlerliste:")
        for f in fehler:
            print("  -", f)
    print("ERGEBNIS:", "BESTANDEN" if not fehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler else 0)


if __name__ == "__main__":
    asyncio.run(main())
