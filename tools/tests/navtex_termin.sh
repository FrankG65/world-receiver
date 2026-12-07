#!/usr/bin/env bash
# Nimmt NAVTEX 518 kHz zur Sendezeit von Pinneberg (S, 15:00 UTC) und Oostende (T, 15:10 UTC) auf: 14:58–15:22 UTC.
# Aufruf: cd ~/Weltempfaenger && tools/tests/navtex_termin.sh [host] [port]
cd "$(dirname "$0")/../.." || exit 1
H=${1:-kiwisdr.inf.dhbw-ravensburg.de}; P=${2:-8073}
jetzt=$(date -u +%s); ziel=$(date -u -d "today 14:58" +%s)
[ $ziel -gt $jetzt ] && sleep $((ziel - jetzt))
tools/venv/bin/python tools/kiwi_aufnahme.py --host "$H" --port "$P" --khz 516.3 --modus usb --sek 1440 --datei tools/tests/aufnahmen/navtex_518_pinneberg.wav 2>&1 | grep -v RuntimeWarning
