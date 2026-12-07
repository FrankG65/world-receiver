#!/usr/bin/env python3
"""Text in die Test-VM tippen (QMP sendkey), für deutsches Tastaturlayout in Windows.
Aufruf: python3 tippen.py 'text'   Sondertasten: python3 tippen.py --tasten meta_l-r ret"""
import json, os, socket, sys, time
s = socket.socket(socket.AF_UNIX); s.connect(os.path.join(os.path.dirname(os.path.abspath(__file__)), "qmp.sock")); f = s.makefile("rw")
def senden(cmd, **a):
    f.write(json.dumps({"execute": cmd, **({"arguments": a} if a else {})}) + "\n"); f.flush()
    while True:
        z = json.loads(f.readline())
        if "return" in z or "error" in z: return z
f.readline(); senden("qmp_capabilities")
DE = {".": "dot", ":": "shift-dot", ",": "comma", ";": "shift-comma", "\\": "ctrl-alt-minus", "-": "slash", "_": "shift-slash",
      " ": "spc", "=": "shift-0", '"': "shift-2", "/": "shift-7", "(": "shift-8", ")": "shift-9", "'": "shift-backslash",
      "&": "shift-6", "$": "shift-4", "?": "shift-minus", "!": "shift-1", "%": "shift-5", "+": "bracket_right", "*": "shift-bracket_right", "[": "ctrl-alt-8", "]": "ctrl-alt-9", "{": "ctrl-alt-7", "}": "ctrl-alt-0", "<": "less", ">": "shift-less", "|": "ctrl-alt-less", "@": "ctrl-alt-q"}
def taste(k):
    senden("human-monitor-command", **{"command-line": f"sendkey {k}"}); time.sleep(0.06)
if sys.argv[1] == "--tasten":
    for k in sys.argv[2:]: taste(k); time.sleep(0.4)
else:
    for c in sys.argv[1]:
        if c.isdigit(): taste(c)
        elif c.isalpha():
            k = {"y": "z", "z": "y"}.get(c.lower(), c.lower())
            taste(("shift-" if c.isupper() else "") + k)
        else: taste(DE[c])
