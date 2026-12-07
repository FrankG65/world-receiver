#!/usr/bin/env bash
# NAVTEX 518 kHz am Abend (bessere Ausbreitung): Pinneberg S ab 19:00 UTC, Oostende T ab 19:10 UTC -> Aufnahme 18:58–19:13 UTC.
# Aufruf: cd ~/Weltempfaenger && tools/tests/navtex_abend.sh
cd "$(dirname "$0")/../.." || exit 1
jetzt=$(date -u +%s); ziel=$(date -u -d "today 18:58" +%s)
[ $ziel -gt $jetzt ] && sleep $((ziel - jetzt))
tools/venv/bin/python tools/kiwi_aufnahme.py --host kiwisdr.inf.dhbw-ravensburg.de --port 8073 --khz 516.3 --modus usb --sek 900 --datei tools/tests/aufnahmen/navtex_518_abend.wav 2>&1 | grep -v RuntimeWarning
