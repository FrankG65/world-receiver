#!/usr/bin/env python3
"""Nimmt den Ton eines KiwiSDR als WAV auf (12 kHz, mono, 16 Bit) – für Tests der Dekoder.
Es wird genau eine Verbindung aufgebaut und nach der Aufnahme sofort getrennt (Fair Use).

Aufruf (Beispiel: 3 Minuten RTTY des DWD auf 10100,8 kHz, USB, Dial 1 kHz darunter):
  cd ~/Weltempfaenger && tools/venv/bin/python tools/kiwi_aufnahme.py --khz 10099.8 --modus usb --sek 180 --datei tools/tests/aufnahmen/rtty_dwd_10100.wav
Optionen: --host/--port (Standard DK0TE), --lo/--hi (Filter in Hz), --iq (I/Q-Aufnahme in Stereo-WAV)
"""
import argparse, asyncio, os, struct, sys, time, wave
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "programm"))
from kiwi import KiwiConnection  # noqa: E402

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--host", default="kiwisdr.inf.dhbw-ravensburg.de")
    ap.add_argument("--port", type=int, default=8073)
    ap.add_argument("--khz", type=float, required=True, help="Einstell-(Dial-)Frequenz in kHz")
    ap.add_argument("--modus", default="usb")
    ap.add_argument("--lo", type=int, default=None)
    ap.add_argument("--hi", type=int, default=None)
    ap.add_argument("--sek", type=float, default=60)
    ap.add_argument("--datei", required=True)
    ap.add_argument("--warte_slot", type=int, default=0, help="Start auf volle N Sekunden (UTC) ausrichten, z. B. 15 für FT8, 120 für WSPR")
    a = ap.parse_args()
    teile, rssis = [], []
    async def ton(pcm, rssi):
        teile.append(pcm); rssis.append(rssi)
    async def wf(*_): pass
    meldungen = []
    async def status(st): meldungen.append(st)
    k = KiwiConnection(a.host, a.port, ton, wf, status)
    await k.open()
    await k.set_agc(True, 50)
    await k.tune(a.khz, a.modus, a.lo, a.hi)
    await asyncio.sleep(2)
    if a.warte_slot:
        rest = a.warte_slot - (time.time() % a.warte_slot)
        await asyncio.sleep(rest)
    teile.clear(); rssis.clear()
    t0 = time.time()
    while time.time() - t0 < a.sek and not k.closed:
        await asyncio.sleep(0.5)
    await k.close()
    roh = b"".join(teile)
    n = len(roh) // 2
    samples = struct.unpack(">%dh" % n, roh[:n * 2])
    os.makedirs(os.path.dirname(os.path.abspath(a.datei)), exist_ok=True)
    with wave.open(a.datei, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(round(k.sample_rate)) or 12000)
        w.writeframes(struct.pack("<%dh" % n, *samples))
    with open(a.datei + ".txt", "w", encoding="utf-8") as f:
        f.write(f"Empfänger {a.host}:{a.port}\nDial {a.khz} kHz {a.modus}\nStart UTC {time.strftime('%Y-%m-%d %H:%M:%S', time.gmtime(t0))}\n"
                f"Dauer {n / (k.sample_rate or 12000):.1f} s, Abtastrate {k.sample_rate}\nSignalstärke Mittel {sum(rssis) / max(1, len(rssis)):.1f} dBm\n")
    print(f"gespeichert: {a.datei} ({n / (k.sample_rate or 12000):.1f} s, Rate {k.sample_rate}, Mittel {sum(rssis) / max(1, len(rssis)):.1f} dBm)", [m for m in meldungen if m.get('event') != 'info'])

asyncio.run(main())
