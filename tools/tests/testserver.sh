#!/usr/bin/env bash
# Testserver auf Port 8099 starten/stoppen. Eigene Einstellungsdatei, stört das normale Programm (Port 8080) nicht.
# Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh        (starten)
#         cd ~/Weltempfaenger && tools/tests/testserver.sh stop   (beenden)
cd "$(dirname "$0")/../.." || exit 1
T=tools/tests
P=$(( 8000 + 99 ))
# laufenden Testserver über seine eigene Prozessnummer beenden (/api/info), nicht über ein Suchmuster
pid=$(curl -s -m 2 "localhost:$P/api/info" | grep -o '"pid": [0-9]*' | grep -o '[0-9]*')
[ -n "$pid" ] && grep -qa "programm/server.py" "/proc/$pid/cmdline" 2>/dev/null && kill "$pid" && sleep 1
[ "$1" = stop ] && exit 0
[ -f "$T/test_einstellungen.json" ] || echo '{"hover_hilfe": false, "klartext_an": true, "klartext_filter": false}' > "$T/test_einstellungen.json"
nohup tools/venv/bin/python programm/server.py --port "$P" --test --einstellungen "$T/test_einstellungen.json" > "$T/server_test.log" 2>&1 &
sleep 2; curl -s -o /dev/null -w "Testserver Port $P: HTTP %{http_code}\n" "localhost:$P/"
