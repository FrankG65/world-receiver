#!/usr/bin/env bash
# Holt Testaufnahmen für alle Funkarten nacheinander (immer nur EINE Verbindung, Fair Use).
# Aufruf: cd ~/Weltempfaenger && tools/tests/aufnahmen_holen.sh [host] [port]
cd "$(dirname "$0")/../.." || exit 1
H=${1:-kiwisdr.inf.dhbw-ravensburg.de}; P=${2:-8073}; A=tools/tests/aufnahmen
auf() { tools/venv/bin/python tools/kiwi_aufnahme.py --host "$H" --port "$P" "$@" 2>&1 | grep -v RuntimeWarning; sleep 3; }
auf --khz 14074   --modus usb --sek 62  --warte_slot 15  --datei $A/ft8_14074.wav
auf --khz 14095.6 --modus usb --sek 242 --warte_slot 120 --datei $A/wspr_14095.wav
auf --khz 14070   --modus usb --sek 120 --datei $A/psk31_14070.wav
auf --khz 14099.3 --modus usb --sek 190 --datei $A/ncdxf_14100.wav
auf --khz 10099.8 --modus usb --sek 180 --datei $A/rtty_dwd_10100.wav
auf --khz 7645.0  --modus usb --sek 180 --datei $A/rtty_dwd_7646.wav
auf --khz 76.5    --modus usb --sek 180 --datei $A/dcf77.wav
auf --khz 516.3   --modus usb --sek 600 --datei $A/navtex_518.wav
auf --khz 7878.1  --modus usb --sek 600 --datei $A/fax_dwd_7880.wav
auf --khz 14230   --modus usb --sek 600 --datei $A/sstv_14230.wav
echo FERTIG
