#!/usr/bin/env bash
# NAVTEX national 490 kHz, Pinneberg (L, deutsch) ab 13:50 UTC: Aufnahme 13:48–14:03 UTC.
# Aufruf: cd ~/Weltempfaenger && tools/tests/navtex_490_termin.sh
cd "$(dirname "$0")/../.." || exit 1
jetzt=$(date -u +%s); ziel=$(date -u -d "today 13:48" +%s)
[ $ziel -gt $jetzt ] && sleep $((ziel - jetzt))
tools/venv/bin/python tools/kiwi_aufnahme.py --host kiwisdr.inf.dhbw-ravensburg.de --port 8073 --khz 488.3 --modus usb --sek 900 --datei tools/tests/aufnahmen/navtex_490_pinneberg.wav 2>&1 | grep -v RuntimeWarning
