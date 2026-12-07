#!/usr/bin/env bash
# Baut die Dekoder für FT8/FT4 (ft8_lib, MIT) und WSPR (wsprd aus WSJT-X, GPLv3)
# samt FFTW 3 (GPLv2+, einfache Genauigkeit) – alles im Projektordner, ohne sudo.
#
# Aufruf: cd ~/Weltempfaenger && tools/digimodi_bauen.sh
#
# Ergebnis:
#   tools/ft8/decode_ft8   (FT8 und FT4, WAV-Datei 12 kHz mono 16 bit)
#   tools/ft8/gen_ft8      (Testsignal-Erzeuger)
#   tools/wspr/wsprd       (WSPR-2, WAV-Datei 12 kHz mono 16 bit, Name JJMMTT_HHMM.wav)
#   tools/wspr/wsprsim     (Testsignal-Erzeuger)
#   tools/fftw/            (FFTW 3.3.10, nur statische float-Bibliothek)
# Benötigt: gcc, make, git, curl. Kein gfortran nötig: der optionale
# OSD-Zusatzdekoder (Fortran, Schalter -o) wird durch einen C-Platzhalter ersetzt.
set -euo pipefail
cd "$(dirname "$0")"
T=$(pwd)
SRC=$T/src
JOBS=$(nproc 2>/dev/null || echo 4)
mkdir -p "$SRC" "$T/ft8" "$T/wspr" "$T/tmp"

# ---------- 1. ft8_lib ----------
FT8_COMMIT=${FT8_COMMIT:-}   # leer = neuester Stand
if [ ! -d "$SRC/ft8_lib" ]; then
  git clone -q https://github.com/kgoba/ft8_lib.git "$SRC/ft8_lib"
fi
if [ -n "$FT8_COMMIT" ]; then git -C "$SRC/ft8_lib" checkout -q "$FT8_COMMIT"; fi
make -s -C "$SRC/ft8_lib" -j"$JOBS" decode_ft8 gen_ft8
cp "$SRC/ft8_lib/decode_ft8" "$SRC/ft8_lib/gen_ft8" "$T/ft8/"
cp "$SRC/ft8_lib/LICENSE" "$T/ft8/LICENSE_ft8_lib.txt"
echo "ft8_lib: $(git -C "$SRC/ft8_lib" rev-parse --short HEAD) -> tools/ft8/"

# ---------- 2. FFTW 3 (float) ----------
FFTW_CFLAGS=(); FFTW_LIBS=(-lfftw3f)
if pkg-config --exists fftw3f 2>/dev/null; then
  read -ra FFTW_CFLAGS <<<"$(pkg-config --cflags fftw3f)"; read -ra FFTW_LIBS <<<"$(pkg-config --libs fftw3f)"
  echo "FFTW: System-Bibliothek gefunden"
else
  if [ ! -f "$T/fftw/lib/libfftw3f.a" ]; then
    V=3.3.10
    SUM=56c932549852cddcfafdab3820b0200c7742675be92179e59e6215b340e26467
    mkdir -p "$SRC/fftw_dl"
    [ -f "$SRC/fftw_dl/fftw-$V.tar.gz" ] || curl -sSL -o "$SRC/fftw_dl/fftw-$V.tar.gz" "https://www.fftw.org/fftw-$V.tar.gz"
    echo "$SUM  $SRC/fftw_dl/fftw-$V.tar.gz" | sha256sum -c --quiet
    rm -rf "$SRC/fftw-$V"
    tar -xzf "$SRC/fftw_dl/fftw-$V.tar.gz" -C "$SRC"
    ( cd "$SRC/fftw-$V" && ./configure -q --prefix="$T/fftw" --enable-float --enable-sse2 --enable-avx \
        --disable-shared --enable-static --disable-fortran --disable-doc >/dev/null \
      && make -s -j"$JOBS" >/dev/null 2>&1 )
    # "make install" scheitert an Leerzeichen im Pfad (libtool) -> von Hand kopieren
    mkdir -p "$T/fftw/lib" "$T/fftw/include"
    cp "$SRC/fftw-$V/.libs/libfftw3f.a" "$T/fftw/lib/"
    cp "$SRC/fftw-$V/api/fftw3.h" "$T/fftw/include/"
    cp "$SRC/fftw-$V/COPYING" "$T/fftw/COPYING_fftw.txt"
  fi
  FFTW_CFLAGS=("-I$T/fftw/include"); FFTW_LIBS=("$T/fftw/lib/libfftw3f.a")
  echo "FFTW: selbst gebaut in tools/fftw/"
fi

# ---------- 3. wsprd aus WSJT-X ----------
if [ ! -d "$SRC/wsjtx/lib/wsprd" ]; then
  rm -rf "$SRC/wsjtx"
  git clone -q --depth 1 --filter=blob:none --sparse https://github.com/WSJTX/wsjtx.git "$SRC/wsjtx"
  git -C "$SRC/wsjtx" sparse-checkout set lib/wsprd
fi
W=$SRC/wsjtx/lib/wsprd
B=$T/tmp/wsprd_bau; rm -rf "$B"; mkdir -p "$B"
# Platzhalter für den Fortran-OSD-Dekoder (nur mit Schalter -o benutzt, den wir nie setzen)
cat > "$B/osd_platzhalter.c" <<'EOF'
/* Ersatz fuer osdwspr.f90 (Fortran). Wird nur bei wsprd -o aufgerufen. */
void osdwspr_(float s[], unsigned char apmask[], int *ndeep, unsigned char cw[], int *nhardmin, float *dmin)
{ int i; (void)s; (void)apmask; (void)ndeep; for (i = 0; i < 162; i++) cw[i] = 0; *nhardmin = -1; *dmin = 0.0f; }
EOF
# FFTW-Kopf zuerst, damit nicht die alte Kopie fftw3.h aus dem wsprd-Ordner greift
CF=(-O3 -ffast-math -w "${FFTW_CFLAGS[@]}" "-I$W")
gcc "${CF[@]}" -o "$T/wspr/wsprd" "$W/wsprd.c" "$W/wsprsim_utils.c" "$W/wsprd_utils.c" "$W/tab.c" "$W/fano.c" \
    "$W/jelinek.c" "$W/nhash.c" "$B/osd_platzhalter.c" "${FFTW_LIBS[@]}" -lm 2>"$B/warnungen.txt" || { cat "$B/warnungen.txt"; exit 1; }
gcc "${CF[@]}" -o "$T/wspr/wsprsim" "$W/wsprsim.c" "$W/wsprsim_utils.c" "$W/wsprd_utils.c" "$W/tab.c" "$W/fano.c" \
    "$W/nhash.c" "${FFTW_LIBS[@]}" -lm 2>>"$B/warnungen.txt" || { cat "$B/warnungen.txt"; exit 1; }
rm -rf "$B"
mkdir -p "$T/wspr/daten"
cp "$SRC/wsjtx/COPYING" "$T/wspr/COPYING_wsjtx.txt" 2>/dev/null || true
echo "wsprd: $(git -C "$SRC/wsjtx" rev-parse --short HEAD) -> tools/wspr/"
echo "FERTIG"
