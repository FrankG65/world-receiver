#!/usr/bin/env bash
# Baut das Windows-Paket des Weltempfängers (läuft ab Windows 10 Home, 64 Bit) – ohne Python-Installation auf dem Zielrechner:
#   Weltempfaenger-Windows-<Version>.zip mit eingebettetem Python (python.org, „embeddable package“), den Python-Paketen
#   (aiohttp, numpy als Windows-Wheels), Programm, fertiger Doku (DE/EN) und – falls vorhanden – den Windows-Dekodern
#   decode_ft8.exe / wsprd.exe (gebaut mit tools/windows_dekoder_bauen.sh).
# Quelle ist der bereinigte Veröffentlichungsordner (github/Weltempfaenger, erzeugt mit veroeffentlichung_erstellen.sh)
# bzw. – im veröffentlichten Repository – das Repository selbst.
# Aufruf: cd ~/Weltempfaenger && tools/windows_paket_bauen.sh      Ergebnis: dist/Weltempfaenger-Windows-<Version>.zip
# Benötigt: curl, unzip, zip, python3 mit pip (tools/venv).
set -euo pipefail
cd "$(dirname "$0")/.."
WURZEL="$(pwd)"
QUELLE="$WURZEL"
[ -d "$WURZEL/github/Weltempfaenger/programm" ] && QUELLE="$WURZEL/github/Weltempfaenger"   # Arbeitsstand: bereinigte Fassung nehmen
PY_VER="${PY_VER:-3.13.9}"
PY_KURZ="$(echo "$PY_VER" | cut -d. -f1,2 | tr -d .)"          # z. B. 313
VERSION="$(grep -m1 '^VERSION = ' "$QUELLE/programm/server.py" | cut -d'"' -f2)"
DL="$WURZEL/tools/win/dl"; mkdir -p "$DL"
AUS="$WURZEL/dist"; BAU="$AUS/bau"; ZIEL="$BAU/Weltempfaenger"
PIP="$WURZEL/tools/venv/bin/pip"; [ -x "$PIP" ] || PIP="pip3"

echo "1) Eingebettetes Python $PY_VER und Windows-Pakete laden ..."
[ -f "$DL/python-$PY_VER-embed-amd64.zip" ] || curl -fsSL -o "$DL/python-$PY_VER-embed-amd64.zip" "https://www.python.org/ftp/python/$PY_VER/python-$PY_VER-embed-amd64.zip"
"$PIP" download -q --only-binary=:all: --platform win_amd64 --python-version "${PY_KURZ:0:1}.${PY_KURZ:1}" --implementation cp \
    -d "$DL/wheels" -r "$QUELLE/requirements.txt"

echo "2) Paket zusammenstellen ..."
rm -rf "$BAU"; mkdir -p "$ZIEL/python/Lib/site-packages"
unzip -q "$DL/python-$PY_VER-embed-amd64.zip" -d "$ZIEL/python"
for w in "$DL"/wheels/*.whl; do unzip -q -o "$w" -d "$ZIEL/python/Lib/site-packages"; done
# Suchpfade des eingebetteten Pythons: Standardbibliothek, Pakete, Programmordner
cat > "$ZIEL/python/python$PY_KURZ._pth" <<EOF
python$PY_KURZ.zip
.
Lib\\site-packages
..\\programm
EOF
cp -r "$QUELLE/programm" "$ZIEL/"
rm -rf "$ZIEL/programm/__pycache__" "$ZIEL/programm/daten/quellen" "$ZIEL/programm/daten/einstellungen.json" "$ZIEL/programm/daten/verbindung.log" "$ZIEL/programm/daten/cache"
mkdir -p "$ZIEL/doku/en" "$ZIEL/doku/website" "$ZIEL/tools/ft8" "$ZIEL/tools/wspr/daten" "$ZIEL/tools/tmp"
cp -r "$QUELLE/doku/website/." "$ZIEL/doku/website/"
cp "$QUELLE/doku/Weltempfaenger_Projektdokumentation.pdf" "$ZIEL/doku/" 2>/dev/null || true
cp "$QUELLE/doku/en/World_Receiver_Documentation.pdf" "$ZIEL/doku/en/" 2>/dev/null || true
cp "$QUELLE/tools/website_server.py" "$ZIEL/tools/"
cp "$QUELLE/LICENSE" "$QUELLE/THIRD_PARTY_NOTICES.md" "$QUELLE/README.md" "$QUELLE/README.de.md" "$ZIEL/"
cp "$ZIEL/python/LICENSE.txt" "$ZIEL/LICENSE_Python.txt" 2>/dev/null || true
DEK=0
if [ -f "$WURZEL/tools/win/ft8/decode_ft8.exe" ]; then cp "$WURZEL/tools/win/ft8/"* "$ZIEL/tools/ft8/"; DEK=$((DEK+1)); fi
if [ -f "$WURZEL/tools/win/wspr/wsprd.exe" ]; then cp "$WURZEL/tools/win/wspr/"* "$ZIEL/tools/wspr/" 2>/dev/null || true; DEK=$((DEK+1)); fi

# Startdateien (Windows-Zeilenenden)
crlf() { sed 's/$/\r/' > "$1"; }
crlf "$ZIEL/Weltempfaenger starten.bat" <<'EOF'
@echo off
rem Weltempfaenger starten – Doppelklick genuegt. Dieses Fenster offen lassen, solange du hoerst; Beenden mit Strg+C oder Fenster schliessen.
rem Optionen (wie unter Linux): --kein-browser  --port 8081  --neu-starten
chcp 65001 >nul
cd /d "%~dp0"
set PYTHONUTF8=1
"%~dp0python\python.exe" -X utf8 "%~dp0programm\starten.py" %*
if errorlevel 1 pause
EOF
crlf "$ZIEL/Website starten.bat" <<'EOF'
@echo off
rem Projekt-Website (Dokumentation) im Browser zeigen: http://localhost:8070 – Beenden mit Strg+C
chcp 65001 >nul
cd /d "%~dp0"
set PYTHONUTF8=1
"%~dp0python\python.exe" -X utf8 "%~dp0tools\website_server.py" %*
if errorlevel 1 pause
EOF
crlf "$ZIEL/Desktop-Verknuepfung anlegen.bat" <<'EOF'
@echo off
rem Legt auf dem Desktop eine Verknuepfung "Weltempfaenger" an (optional) / creates a desktop shortcut (optional)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\Weltempfaenger.lnk'); $s.TargetPath='%~dp0Weltempfaenger starten.bat'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%SystemRoot%\System32\shell32.dll,13'; $s.Save()"
echo Verknuepfung "Weltempfaenger" auf dem Desktop angelegt. / Shortcut "Weltempfaenger" created on the desktop.
pause
EOF
crlf "$ZIEL/LIESMICH - README.txt" <<EOF
Weltempfaenger (World Receiver) $VERSION fuer Windows 10 / 11 (64 Bit) – Home, Pro, Enterprise
==================================================================================================

DEUTSCH
1. Den ganzen Ordner "Weltempfaenger" an einen Ort mit Schreibrechten entpacken, z. B. in "Dokumente" oder auf den Desktop
   (nicht direkt starten aus der ZIP-Datei heraus).
2. Doppelklick auf "Weltempfaenger starten.bat". Es oeffnet sich ein schwarzes Fenster (offen lassen!) und nach 2 Sekunden
   der Browser mit http://localhost:8080.
3. Beenden: Strg+C im schwarzen Fenster oder das Fenster schliessen.
Beim ersten Start kann Windows warnen:
 - "Der Computer wurde durch Windows geschuetzt" (SmartScreen, weil die Datei nicht signiert ist): "Weitere Informationen"
   und dann "Trotzdem ausfuehren" klicken.
 - Die Windows-Firewall fragt evtl. nach Netzwerkzugriff fuer "python": "Zugriff zulassen" (nur "Private Netzwerke" genuegt).
   Das Programm verbindet sich nur mit den oeffentlichen KiwiSDR-Empfaengern im Internet und ist selbst nur auf diesem
   Rechner erreichbar (localhost).
Optional: "Desktop-Verknuepfung anlegen.bat" legt eine Verknuepfung auf den Desktop. "Website starten.bat" zeigt die
Projektdokumentation; die Anleitung gibt es auch im Programm (Taste F1) und unter http://localhost:8080/doku
Sprache: Taste "🌐 EN / 🌐 DE" oben in der Kopfleiste.
FT8/FT4/WSPR-Dekoder: $( [ $DEK -ge 2 ] && echo "enthalten" || echo "in diesem Paket NICHT enthalten (die anderen 9 Funkarten und Morse funktionieren)")

ENGLISH
1. Extract the whole "Weltempfaenger" folder to a place where you can write, e.g. "Documents" or the desktop
   (do not run it from inside the ZIP file).
2. Double-click "Weltempfaenger starten.bat". A black window opens (keep it open!) and after 2 seconds the browser
   shows http://localhost:8080.
3. Stop: Ctrl+C in the black window or close the window.
On first start Windows may warn:
 - "Windows protected your PC" (SmartScreen, because the file is not signed): click "More info", then "Run anyway".
 - Windows Firewall may ask about network access for "python": click "Allow access" ("Private networks" is enough).
   The program only connects to the public KiwiSDR receivers on the internet and is itself reachable only on this
   computer (localhost).
Optional: "Desktop-Verknuepfung anlegen.bat" creates a desktop shortcut. "Website starten.bat" shows the project
documentation; the manual is also inside the program (F1 key) and at http://localhost:8080/doku/en/
Language: button "🌐 EN / 🌐 DE" in the header.
FT8/FT4/WSPR decoders: $( [ $DEK -ge 2 ] && echo "included" || echo "NOT included in this package (the other 9 signal types and Morse work)")

License: GNU GPL v3 (LICENSE). Python: PSF License (LICENSE_Python.txt). Third-party parts: THIRD_PARTY_NOTICES.md
EOF

echo "3) ZIP packen ..."
mkdir -p "$AUS"
rm -f "$AUS/Weltempfaenger-Windows-$VERSION.zip"
( cd "$BAU" && zip -q -r -9 "$AUS/Weltempfaenger-Windows-$VERSION.zip" Weltempfaenger )
echo "Fertig: dist/Weltempfaenger-Windows-$VERSION.zip ($(du -h "$AUS/Weltempfaenger-Windows-$VERSION.zip" | cut -f1)), Dekoder: $DEK von 2"
