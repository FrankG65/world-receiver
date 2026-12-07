#!/usr/bin/env bash
# Startet den Weltempfänger (Internet-Empfang) auf http://localhost:8080
# Aufruf: cd ~/Weltempfaenger && ./weltempfaenger_starten.sh
# Optionen: --kein-browser  Browser nicht automatisch öffnen
#           --port 8081     anderer Port
#           --neu-starten   laufende Weltempfänger-Version ohne Rückfrage beenden und neu starten
#           --einstellungen DATEI   andere Einstellungsdatei (für Tests)
# Meldungen deutsch oder englisch je nach Systemsprache (LANG); erzwingen mit WELTEMPFAENGER_LANG=en bzw. =de.
# Messages in German or English depending on the system language (LANG); force with WELTEMPFAENGER_LANG=en or =de.
cd "$(dirname "$0")" || exit 1
SPR="${WELTEMPFAENGER_LANG:-${LC_ALL:-${LC_MESSAGES:-${LANG:-en}}}}"; case "$SPR" in de*) SPR=de ;; *) SPR=en ;; esac
m() { if [ "$SPR" = de ]; then printf '%s\n' "$1"; else printf '%s\n' "$2"; fi; }
PY="tools/venv/bin/python"
if [ ! -x "$PY" ]; then
  m "Python-Umgebung fehlt – wird jetzt eingerichtet (einmalig, ca. 1 Minute) ..." "Python environment missing – setting it up now (once, about 1 minute) ..."
  if [ -f requirements.txt ]; then PAKETE=(-r requirements.txt); else PAKETE=(aiohttp numpy); fi
  python3 -m venv tools/venv && tools/venv/bin/pip install -q "${PAKETE[@]}" || { m "Einrichtung fehlgeschlagen (Paket python3-venv installiert?)." "Setup failed (is the package python3-venv installed?)."; exit 1; }
fi
PORT=8080; OPEN=1; NEU=0; EINST=()
while [ $# -gt 0 ]; do
  case "$1" in
    --kein-browser) OPEN=0 ;;
    --port) PORT="$2"; shift ;;
    --neu-starten) NEU=1 ;;
    --einstellungen) EINST=(--einstellungen "$2"); shift ;;
    *) m "Unbekannte Option: $1  (möglich: --kein-browser, --port NUMMER, --neu-starten)" "Unknown option: $1  (possible: --kein-browser [no browser], --port NUMBER, --neu-starten [restart])"; exit 1 ;;
  esac
  shift
done
case "$PORT" in ''|*[!0-9]*) m "Ungültiger Port: „$PORT“. Bitte eine Zahl angeben, z. B. --port 8081." "Invalid port: \"$PORT\". Please give a number, e.g. --port 8081."; exit 1 ;; esac

# Ist der Port frei? (gleiche Prüfung wie im Server)
port_frei() {
  "$PY" -c "import socket,sys; s=socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
try: s.bind(('127.0.0.1', $PORT))
except OSError: sys.exit(1)" 2>/dev/null
}
# Läuft dort ein Weltempfänger? Dann gibt /api/info seine Kennung (und ab Version 1.4 seine Prozessnummer) zurück.
weltempfaenger_pid() {
  local info
  info=$(curl -s -m 2 "http://127.0.0.1:$PORT/api/info" 2>/dev/null) || return 1
  case "$info" in *passband*) ;; *) return 1 ;; esac
  local pid
  pid=$(printf '%s' "$info" | "$PY" -c "import json,sys; print(json.load(sys.stdin).get('pid',''))" 2>/dev/null)
  # ältere Versionen ohne pid: über die Prozessliste suchen (nur eigene server.py mit diesem Port bzw. Standardport)
  if [ -z "$pid" ]; then
    pid=$(ss -ltnpH "sport = :$PORT" 2>/dev/null | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)
  fi
  [ -n "$pid" ] && grep -qa "programm/server.py" "/proc/$pid/cmdline" 2>/dev/null && echo "$pid" && return 0
  echo ""; return 0
}

if ! port_frei; then
  PID=$(weltempfaenger_pid); IST_EIGEN=$?
  echo
  if [ $IST_EIGEN -eq 0 ]; then
    m "Der Weltempfänger läuft bereits auf Port $PORT (http://localhost:$PORT)." "Weltempfänger (World Receiver) is already running on port $PORT (http://localhost:$PORT)."
    if [ -z "$PID" ]; then
      m "Er gehört nicht zu diesem Benutzer oder lässt sich nicht automatisch beenden." "It belongs to another user or cannot be stopped automatically."
      m "Bitte in seinem Terminalfenster mit Strg+C beenden, oder auf einem anderen Port starten:" "Please stop it with Ctrl+C in its terminal window, or start on another port:"
      echo "  cd \"$(pwd)\" && ./weltempfaenger_starten.sh --port $((PORT + 1))"
      exit 2
    fi
    if [ "$NEU" = 1 ]; then ANTWORT=j
    elif [ -t 0 ]; then read -r -p "$(m "Laufende Version beenden und neu starten? (j/n) " "Stop the running instance and restart? (y/n) ")" ANTWORT
    else ANTWORT=n; m "(Keine Eingabe möglich – zum automatischen Neustart --neu-starten angeben.)" "(No input possible – add --neu-starten for an automatic restart.)"
    fi
    case "$ANTWORT" in
      j|J|ja|Ja|JA|y|Y)
        m "Beende die laufende Version (Prozess $PID) ..." "Stopping the running instance (process $PID) ..."
        kill "$PID" 2>/dev/null
        for i in $(seq 1 20); do port_frei && break; sleep 0.5; done
        if ! port_frei; then kill -9 "$PID" 2>/dev/null; sleep 1; fi
        if ! port_frei; then m "Port $PORT wird immer noch belegt. Bitte das alte Terminalfenster schließen und erneut starten." "Port $PORT is still in use. Please close the old terminal window and start again."; exit 2; fi
        m "Alte Version beendet. Starte neu ..." "Old instance stopped. Restarting ..."
        ;;
      *)
        m "Nichts geändert. Die laufende Version ist weiter unter http://localhost:$PORT erreichbar." "Nothing changed. The running instance is still available at http://localhost:$PORT."
        [ "$OPEN" = 1 ] && command -v xdg-open >/dev/null && xdg-open "http://localhost:$PORT" >/dev/null 2>&1 &
        exit 0
        ;;
    esac
  else
    m "Port $PORT ist von einem anderen Programm belegt (nicht vom Weltempfänger)." "Port $PORT is used by another program (not by Weltempfänger)."
    m "Den Weltempfänger auf einem anderen Port starten, z. B.:" "Start Weltempfänger on another port, e.g.:"
    echo "  cd \"$(pwd)\" && ./weltempfaenger_starten.sh --port $((PORT + 1))"
    m "und dann im Browser http://localhost:$((PORT + 1)) öffnen." "and then open http://localhost:$((PORT + 1)) in the browser."
    exit 2
  fi
fi

if [ "$OPEN" = 1 ] && command -v xdg-open >/dev/null; then
  ( sleep 2; xdg-open "http://localhost:$PORT" >/dev/null 2>&1 ) &
fi
export WELTEMPFAENGER_LANG="$SPR"
exec "$PWD/$PY" "$PWD/programm/server.py" --port "$PORT" "${EINST[@]}"
