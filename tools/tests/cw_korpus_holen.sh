#!/usr/bin/env bash
# Messkorpus für die Morse-Erkennung: echte CW-Aufnahmen mit breitem Filter (USB 2,7 kHz, mehrere Signale gleichzeitig),
# wie der Auftraggeber hört. Nacheinander, immer nur EINE Verbindung, nicht DK0TE.
# Aufruf: cd ~/Weltempfaenger && tools/tests/cw_korpus_holen.sh [host] [port]
cd "$(dirname "$0")/../.." || exit 1
H=${1:-kiwisdr.inf.dhbw-ravensburg.de}; P=${2:-8073}; A=tools/tests/aufnahmen/cw
auf() { tools/venv/bin/python tools/kiwi_aufnahme.py --host "$H" --port "$P" "$@" 2>&1 | grep -v RuntimeWarning; sleep 3; }
auf --khz 7010   --modus usb --sek 180 --datei $A/cw_7010_usb.wav
auf --khz 7020   --modus usb --sek 180 --datei $A/cw_7020_usb.wav
auf --khz 10114  --modus usb --sek 180 --datei $A/cw_10114_usb.wav
auf --khz 14020  --modus usb --sek 180 --datei $A/cw_14020_usb.wav
echo FERTIG
