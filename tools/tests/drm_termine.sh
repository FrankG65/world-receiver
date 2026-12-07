#!/usr/bin/env bash
# DRM-Livetests am 06.12.2026 zu den Sendezeiten von Radio Rumänien International (je ca. 95 s, eine Verbindung):
# 17:05 UTC 9720 kHz (französisch), 18:05 UTC 9570 kHz (englisch), 19:05 UTC 6110 kHz (deutsch).
# Ergebnisse: tools/tests/aufnahmen/drm_termine.log
# Aufruf: cd ~/Weltempfaenger && nohup tools/tests/drm_termine.sh > tools/tests/aufnahmen/drm_termine.log 2>&1 &
cd "$(dirname "$0")/../.." || exit 1
for t in "17:05 9720" "18:05 9570" "19:05 6110"; do
  set -- $t
  jetzt=$(date -u +%s); ziel=$(date -u -d "today $1" +%s)
  [ $ziel -gt $jetzt ] && sleep $((ziel - jetzt))
  echo "===== $(date -u '+%F %T') UTC  DRM $2 kHz ====="
  tools/venv/bin/python tools/tests/drm_live_kurztest.py kiwisdr.inf.dhbw-ravensburg.de 8073 "$2" 2>&1 | grep -v RuntimeWarning
done
echo FERTIG
