#!/usr/bin/env python3
"""Kurzer Live-Test des DRM-Dekoders eines KiwiSDR (eine Verbindung, höchstens ca. 3 Minuten).

Aufruf (Empfänger mit DRM-Merkmal und freien Plätzen wählen, NICHT DK0TE):
  cd ~/Weltempfaenger && tools/venv/bin/python tools/tests/drm_live_kurztest.py HOST PORT [kHz] [Ausgabe.wav]

Ablauf: verbinden, DRM starten auf kHz (Vorgabe 6195) für 30 s, dann die eingebaute Testaufnahme
des Kiwi (Test 1) für 60 s dekodieren lassen, Ton als WAV speichern, sauber trennen.
"""
import asyncio
import os
import struct
import sys
import time
import wave

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, "..", "..", "programm"))

import aiohttp  # noqa: E402
import numpy as np  # noqa: E402

import kiwi  # noqa: E402
import drm  # noqa: E402


class KiwiMitDrm(kiwi.KiwiConnection):
    """Wie KiwiConnection, aber der Leser versteht Stereo/IQ/DRM-Pakete (genau der Einbau für kiwi.py)."""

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
                    t = d[4:].decode("utf-8", "replace")
                    self.n_msg = getattr(self, "n_msg", 0) + 1
                    if self.n_msg <= 25 and not t.startswith(("load_cfg", "load_dxcfg", "load_dxcomm")):
                        print(f"  MSG[{kind}] {t[:110]}")
                    if "exclusive_use" in t:
                        print("  !! MSG exclusive_use")
                    await self._handle_msg(kind, t)
                elif tag == b"SND" and len(d) > 10:
                    pcm, rssi, _flags = drm.snd_nutzdaten(d)
                    self.letzte_flags = _flags
                    await self.on_audio(pcm, rssi)
                elif tag == b"W/F" and len(d) > 16:
                    x_bin, flags_zoom, _seq = struct.unpack("<III", d[4:16])
                    await self.on_wf(d[16:], flags_zoom & 0xFFFF, x_bin)
        except asyncio.CancelledError:
            return
        except Exception as e:
            print("  Leser-Fehler", kind, e)


async def main():
    host = sys.argv[1]
    port = int(sys.argv[2])
    khz = float(sys.argv[3]) if len(sys.argv) > 3 else 6195.0
    wav = sys.argv[4] if len(sys.argv) > 4 else None
    t0 = time.monotonic()
    ton = []
    zaehler = {"pakete": 0}

    async def on_audio(pcm, rssi):
        zaehler["pakete"] += 1
        zaehler["rssi"] = rssi
        ton.append(pcm)

    async def on_wf(*a):
        pass

    async def on_status(st):
        print(f"[{time.monotonic()-t0:5.1f}] Kiwi-Status: {st}")

    async def melden(m):
        if m.get("ereignis") == "status":
            kurz = {k: m.get(k) for k in ("signal", "snr_db", "if_db", "stufen", "sender", "codec", "bitrate",
                                          "modus", "bandbreite", "text", "qualitaet", "qualitaet_text")}
            print(f"[{time.monotonic()-t0:5.1f}] DRM-Status: {kurz}")
        else:
            print(f"[{time.monotonic()-t0:5.1f}] DRM: {m}")

    k = KiwiMitDrm(host, port, on_audio, on_wf, on_status)
    await k.open()
    print(f"verbunden, audio_rate={k.audio_rate}, sample_rate={k.sample_rate}")
    s = drm.DrmSitzung(k, melden)
    s.mitschnitt = []
    try:
        ok = await s.start(khz)
        print("start ->", ok)
        if ok:
            def pegel():
                if not ton:
                    return "-"
                a = np.frombuffer(b"".join(ton[-20:]), dtype=">i2").astype(float)
                return f"RMS {np.sqrt(np.mean(a*a)):.0f}, Flags 0x{getattr(k, 'letzte_flags', 0):02x}, Pakete {zaehler['pakete']}"
            for _ in range(6):
                await asyncio.sleep(5)
                print(f"[{time.monotonic()-t0:5.1f}] Ton: {pegel()}  RSSI {zaehler.get('rssi')}")
            print("---- Testaufnahme 1 des Kiwi ----")
            ton.clear()
            await s.testdatei(1)
            for _ in range(12):
                await asyncio.sleep(5)
                print(f"[{time.monotonic()-t0:5.1f}] Ton: {pegel()}")
            await s.testdatei(0)
    finally:
        await s.stopp()
        await asyncio.sleep(0.5)
        await k.close()
        print(f"getrennt nach {time.monotonic()-t0:.0f} s")
        ziel = os.path.join(HIER, "aufnahmen", "drm_ext_mitschnitt_letzter.txt")
        os.makedirs(os.path.dirname(ziel), exist_ok=True)
        with open(ziel, "w", encoding="utf-8") as f:
            f.write("\n".join(s.mitschnitt) + "\n")
        print("EXT-Mitschnitt:", ziel, len(s.mitschnitt), "Nachrichten")
    if wav and ton:
        with wave.open(wav, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(int(k.sample_rate or 12000))
            w.writeframes(np.frombuffer(b"".join(ton), dtype=">i2").astype("<i2").tobytes())
        print("Ton gespeichert:", wav)


if __name__ == "__main__":
    asyncio.run(main())
