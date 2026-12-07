#!/usr/bin/env bash
# Startet die lokale Projekt-Website des Weltempfängers auf http://localhost:8070 und öffnet sie im Browser.
# Aufruf: cd ~/Weltempfaenger && ./website_starten.sh      Beenden mit Strg+C.
# Optionen: --ohne-browser   --port 8071   --neu-starten (laufende Website ohne Rückfrage ersetzen)
# Der Server verbietet dem Browser das Zwischenspeichern, damit nach jedem Neubau der neue Stand erscheint.
# Tipp: Läuft das Programm, gibt es die Doku auch ohne dieses Skript unter http://localhost:8080/doku
cd "$(dirname "$0")" || exit 1
exec python3 tools/website_server.py "$@"
