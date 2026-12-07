#!/usr/bin/env bash
# Baut die FT8/FT4- und WSPR-Dekoder für Windows (64 Bit) auf Linux per Cross-Compiler (MinGW-w64):
#   tools/win/ft8/decode_ft8.exe, gen_ft8.exe   (ft8_lib, MIT)
#   tools/win/wspr/wsprd.exe                    (wsprd aus WSJT-X, GPLv3, mit FFTW 3.3.10, GPLv2+)
# Alle Programme statisch gelinkt (keine zusätzlichen DLLs nötig). Danach nimmt tools/windows_paket_bauen.sh sie ins Paket auf.
# Benötigt: x86_64-w64-mingw32-gcc (Ubuntu: sudo apt install mingw-w64), make, git, curl.
# Aufruf: cd ~/Weltempfaenger && tools/windows_dekoder_bauen.sh
set -euo pipefail
cd "$(dirname "$0")"
T=$(pwd); SRC=$T/src; W=$T/win; JOBS=$(nproc 2>/dev/null || echo 4)
CC=${CC_WIN:-$(command -v x86_64-w64-mingw32-gcc-posix || echo x86_64-w64-mingw32-gcc)}   # posix-Variante: clock_gettime aus winpthread
command -v "$CC" >/dev/null || { echo "Cross-Compiler $CC fehlt. Ubuntu/Debian: sudo apt install mingw-w64"; exit 1; }
mkdir -p "$SRC" "$W/ft8" "$W/wspr" "$W/bau"

# ---------- 1. ft8_lib ----------
[ -d "$SRC/ft8_lib" ] || git clone -q https://github.com/kgoba/ft8_lib.git "$SRC/ft8_lib"
B=$W/bau/ft8; rm -rf "$B"; mkdir -p "$B"
CF=(-O3 -I"$SRC/ft8_lib")   # ohne HAVE_STPCPY: MinGW hat kein stpcpy, ft8_lib bringt eigenes mit
for f in "$SRC"/ft8_lib/ft8/*.c "$SRC"/ft8_lib/common/*.c "$SRC"/ft8_lib/fft/*.c; do
  "$CC" "${CF[@]}" -c "$f" -o "$B/$(basename "$(dirname "$f")")_$(basename "${f%.c}").o"
done
"$CC" "${CF[@]}" -static -o "$W/ft8/decode_ft8.exe" "$SRC/ft8_lib/demo/decode_ft8.c" "$B"/*.o -lm
"$CC" "${CF[@]}" -static -o "$W/ft8/gen_ft8.exe" "$SRC/ft8_lib/demo/gen_ft8.c" "$B"/*.o -lm
cp "$SRC/ft8_lib/LICENSE" "$W/ft8/LICENSE_ft8_lib.txt"
echo "ft8_lib $(git -C "$SRC/ft8_lib" rev-parse --short HEAD) -> tools/win/ft8/"

# ---------- 2. FFTW 3 (float, statisch, für Windows) ----------
V=3.3.10; SUM=56c932549852cddcfafdab3820b0200c7742675be92179e59e6215b340e26467
mkdir -p "$SRC/fftw_dl"
[ -f "$SRC/fftw_dl/fftw-$V.tar.gz" ] || curl -sSL -o "$SRC/fftw_dl/fftw-$V.tar.gz" "https://www.fftw.org/fftw-$V.tar.gz"
echo "$SUM  $SRC/fftw_dl/fftw-$V.tar.gz" | sha256sum -c --quiet
FW=$W/bau/fftw-$V
if [ ! -f "$W/fftw/lib/libfftw3f.a" ]; then
  rm -rf "$FW"; tar -xzf "$SRC/fftw_dl/fftw-$V.tar.gz" -C "$W/bau"
  ( cd "$FW" && ./configure -q --host=x86_64-w64-mingw32 --enable-float --enable-sse2 --with-our-malloc \
      --disable-shared --enable-static --disable-fortran --disable-doc --disable-threads >/dev/null \
    && make -s -j"$JOBS" >/dev/null 2>&1 )
  mkdir -p "$W/fftw/lib" "$W/fftw/include"
  cp "$FW/.libs/libfftw3f.a" "$W/fftw/lib/"; cp "$FW/api/fftw3.h" "$W/fftw/include/"; cp "$FW/COPYING" "$W/fftw/COPYING_fftw.txt"
fi
echo "FFTW $V (Windows, statisch) -> tools/win/fftw/"

# ---------- 3. wsprd ----------
if [ ! -d "$SRC/wsjtx/lib/wsprd" ]; then
  rm -rf "$SRC/wsjtx"
  git clone -q --depth 1 --filter=blob:none --sparse https://github.com/WSJTX/wsjtx.git "$SRC/wsjtx"
  git -C "$SRC/wsjtx" sparse-checkout set lib/wsprd
fi
WS=$SRC/wsjtx/lib/wsprd; B=$W/bau/wsprd; rm -rf "$B"; mkdir -p "$B"
cat > "$B/osd_platzhalter.c" <<'EOF'
/* Ersatz fuer osdwspr.f90 (Fortran). Wird nur bei wsprd -o aufgerufen. */
void osdwspr_(float s[], unsigned char apmask[], int *ndeep, unsigned char cw[], int *nhardmin, float *dmin)
{ int i; (void)s; (void)apmask; (void)ndeep; for (i = 0; i < 162; i++) cw[i] = 0; *nhardmin = -1; *dmin = 0.0f; }
EOF
CF=(-O3 -ffast-math -w -I"$W/fftw/include" -I"$WS")
"$CC" "${CF[@]}" -static -o "$W/wspr/wsprd.exe" "$WS/wsprd.c" "$WS/wsprsim_utils.c" "$WS/wsprd_utils.c" "$WS/tab.c" "$WS/fano.c" \
    "$WS/jelinek.c" "$WS/nhash.c" "$B/osd_platzhalter.c" "$W/fftw/lib/libfftw3f.a" -lm
cp "$SRC/wsjtx/COPYING" "$W/wspr/COPYING_wsjtx.txt" 2>/dev/null || true
cp "$W/fftw/COPYING_fftw.txt" "$W/wspr/" 2>/dev/null || true
echo "wsprd $(git -C "$SRC/wsjtx" rev-parse --short HEAD) -> tools/win/wspr/"
rm -rf "$W/bau"
echo "FERTIG – jetzt tools/windows_paket_bauen.sh"
