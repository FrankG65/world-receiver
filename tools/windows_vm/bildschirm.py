#!/usr/bin/env python3
"""Bildschirmbild der Test-VM über QMP holen: python3 bildschirm.py ziel.png  (PPM -> PNG mit Pillow, falls vorhanden)."""
import json, os, socket, sys
ziel = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "bild.png")
s = socket.socket(socket.AF_UNIX); s.connect(os.path.join(os.path.dirname(os.path.abspath(__file__)), "qmp.sock"))
f = s.makefile("rw")
def senden(cmd, **a):
    f.write(json.dumps({"execute": cmd, **({"arguments": a} if a else {})}) + "\n"); f.flush()
    while True:
        z = json.loads(f.readline())
        if "return" in z or "error" in z: return z
f.readline(); senden("qmp_capabilities")
ppm = ziel.rsplit(".", 1)[0] + ".ppm"
print(senden("screendump", filename=ppm))
try:
    from PIL import Image
    Image.open(ppm).save(ziel); os.remove(ppm)
except ImportError:
    pass
