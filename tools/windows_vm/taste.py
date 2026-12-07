#!/usr/bin/env python3
"""Tastendruck an die Test-VM senden (QMP), z. B.: python3 taste.py esc   oder   python3 taste.py alt-tab"""
import json, os, socket, sys
s = socket.socket(socket.AF_UNIX); s.connect(os.path.join(os.path.dirname(os.path.abspath(__file__)), "qmp.sock")); f = s.makefile("rw")
def senden(cmd, **a):
    f.write(json.dumps({"execute": cmd, **({"arguments": a} if a else {})}) + "\n"); f.flush()
    while True:
        z = json.loads(f.readline())
        if "return" in z or "error" in z: return z
f.readline(); senden("qmp_capabilities")
for k in sys.argv[1:]: print(senden("human-monitor-command", **{"command-line": f"sendkey {k}"}))
