#!/usr/bin/env bash
# Weltempfänger (World Receiver) – setup on Ubuntu/Debian Linux. Everything stays inside this folder, no sudo needed
# (only the optional system packages below need sudo, and the script never runs sudo itself).
#
# Usage:   ./setup.sh               Python environment for the program (required)
#          ./setup.sh --digimodes   + build the FT8/FT4 and WSPR decoders (ft8_lib, wsprd, FFTW; needs gcc, make, git, curl)
#          ./setup.sh --docs        + download pandoc to build website/PDF of the documentation (doku/build.sh)
#          ./setup.sh --dev         + test tools (Playwright, Pillow; tests use Google Chrome at /usr/bin/google-chrome)
#          ./setup.sh --all         everything
# Then:    ./weltempfaenger_starten.sh     (opens http://localhost:8080)
#
# Einrichtung unter Ubuntu/Debian: gleiche Optionen (--digimodes, --docs, --dev, --all), siehe README.de.md.
set -euo pipefail
cd "$(dirname "$0")"
DIGI=0; DOCS=0; DEV=0
for a in "$@"; do
  case "$a" in
    --digimodes) DIGI=1 ;; --docs) DOCS=1 ;; --dev) DEV=1 ;; --all) DIGI=1; DOCS=1; DEV=1 ;;
    -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "Unknown option: $a (see ./setup.sh --help)"; exit 1 ;;
  esac
done

fehlt=()
command -v python3 >/dev/null || fehlt+=(python3)
python3 -c "import venv, ensurepip" 2>/dev/null || fehlt+=(python3-venv)
command -v curl >/dev/null || fehlt+=(curl)
if [ "$DIGI" = 1 ]; then for p in gcc g++ make git; do command -v $p >/dev/null || fehlt+=($p); done; fi
if [ ${#fehlt[@]} -gt 0 ]; then
  echo "Missing system packages: ${fehlt[*]}"
  echo "Install them with:  sudo apt install ${fehlt[*]/g++/build-essential}"
  exit 1
fi

echo "1) Python environment (tools/venv) ..."
[ -x tools/venv/bin/python ] || python3 -m venv tools/venv
tools/venv/bin/pip install -q --upgrade pip
tools/venv/bin/pip install -q -r requirements.txt
if [ "$DEV" = 1 ]; then
  tools/venv/bin/pip install -q -r requirements-dev.txt
  [ -x /usr/bin/google-chrome ] || echo "   Note: the tests expect Google Chrome at /usr/bin/google-chrome."
fi
mkdir -p programm/daten tools/tmp

if [ "$DIGI" = 1 ]; then
  echo "2) FT8/FT4 and WSPR decoders (a few minutes) ..."
  tools/digimodi_bauen.sh
fi

if [ "$DOCS" = 1 ]; then
  V=3.14
  case "$(uname -m)" in x86_64) ARCH=amd64 ;; aarch64|arm64) ARCH=arm64 ;; *) echo "No pandoc download for $(uname -m) – install pandoc yourself."; ARCH= ;; esac
  if [ -n "$ARCH" ] && ! [ -x tools/bin/pandoc ]; then
    echo "3) pandoc $V for the documentation ..."
    curl -fsSL "https://github.com/jgm/pandoc/releases/download/$V/pandoc-$V-linux-$ARCH.tar.gz" | tar -xz -C tools
    mkdir -p tools/bin && ln -sf "../pandoc-$V/bin/pandoc" tools/bin/pandoc
  fi
  command -v chromium >/dev/null || command -v google-chrome >/dev/null || command -v chromium-browser >/dev/null \
    || echo "   Note: the PDF needs Chromium or Google Chrome (sudo apt install chromium)."
fi

echo
echo "Done. Start the program with:   ./weltempfaenger_starten.sh"
echo "Fertig. Programm starten mit:   ./weltempfaenger_starten.sh"
