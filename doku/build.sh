#!/usr/bin/env bash
export PATH="$(cd "$(dirname "$0")/.." && pwd)/tools/bin:$PATH"
# Erzeugt Website (doku/website/index.html) und PDF (doku/Weltempfaenger_Projektdokumentation.pdf),
# englisch zusätzlich doku/website/en/index.html, doku/en/World_Receiver_Documentation.pdf, programm/web/anleitung_en.html
# aus den Markdown-Quellen in doku/quellen/ (alphabetische Reihenfolge).
# Benötigt: pandoc, Chromium oder Google Chrome (für das PDF).
set -euo pipefail
export LC_ALL=C.UTF-8 LANG=C.UTF-8
DOKU="$(cd "$(dirname "$0")" && pwd)"
cd "$DOKU"
mkdir -p website
STAND="$(date '+%d.%m.%Y %H:%M')"
# Programmversion aus programm/server.py, damit Website und PDF sie oben zeigen
VERSION="$(grep -m1 '^VERSION = ' ../programm/server.py | cut -d'"' -f2)"
STAND="$STAND · Programmversion $VERSION"

# Wörterbuch der englischen Oberfläche (programm/web/lang/en.js) mitbauen
[ -f ../tools/sprache_bauen.py ] && python3 ../tools/sprache_bauen.py >/dev/null

pandoc quellen/*.md \
  --from markdown-smart --to html5 --columns=10000 --lua-filter=bindestrich.lua --standalone --toc --toc-depth=2 \
  --metadata-file <(printf 'title: "Weltempfänger – Projektdokumentation"\nsubtitle: "Stand: %s"\nlang: de\n' "$STAND") \
  --include-before-body <(printf '<p class="sprachlink"><a href="en/index.html" hreflang="en">English version</a></p>\n') \
  --css style.css --embed-resources \
  -o website/index.html

# Englische Fassung (Quellen in doku/en/quellen) → website/en/index.html, PDF doku/en/World_Receiver_Documentation.pdf
EN=0
if ls en/quellen/*.md >/dev/null 2>&1; then
  EN=1; mkdir -p website/en
  STAND_EN="$(date '+%Y-%m-%d %H:%M') · program version $VERSION"
  pandoc en/quellen/*.md \
    --from markdown-smart --to html5 --columns=10000 --lua-filter=bindestrich.lua --standalone --toc --toc-depth=2 \
    --metadata-file <(printf 'title: "Weltempfänger (World Receiver) – Project documentation"\nsubtitle: "As of: %s"\nlang: en\n' "$STAND_EN") \
    --include-before-body <(printf '<p class="sprachlink"><a href="../index.html" hreflang="de">Deutsche Fassung</a></p>\n') \
    --css style.css --embed-resources \
    -o website/en/index.html
fi

# Bedienungsanleitung zusätzlich als eigene Seite für das Programm (Taste F1)
if [ -f quellen/50_bedienungsanleitung.md ] && [ -d ../programm/web ]; then
  pandoc quellen/50_bedienungsanleitung.md \
    --from markdown-smart --to html5 --columns=10000 --lua-filter=bindestrich.lua --standalone --toc --toc-depth=2 \
    --metadata-file <(printf 'title: "Bedienungsanleitung Weltempfänger"\nsubtitle: "Stand: %s"\nlang: de\n' "$STAND") \
    --css style.css --embed-resources \
    -o ../programm/web/anleitung.html
fi
if [ "$EN" = 1 ] && [ -f en/quellen/50_bedienungsanleitung.md ] && [ -d ../programm/web ]; then
  pandoc en/quellen/50_bedienungsanleitung.md \
    --from markdown-smart --to html5 --columns=10000 --lua-filter=bindestrich.lua --standalone --toc --toc-depth=2 \
    --metadata-file <(printf 'title: "Weltempfänger (World Receiver) – User manual"\nsubtitle: "As of: %s"\nlang: en\n' "$STAND_EN") \
    --css style.css --embed-resources \
    -o ../programm/web/anleitung_en.html
fi

CHROME="$(command -v chromium || command -v chromium-browser || command -v google-chrome || true)"
if [ -z "$CHROME" ]; then
  echo "Kein Chromium/Chrome gefunden – PDF nicht erzeugt (sudo apt install chromium)." >&2
  exit 1
fi
# PDF mit Seitenzahlen über Playwright (tools/venv), sonst direkt mit Chrome (ohne Seitenzahlen)
PY="${WELTEMPFAENGER_PY:-$DOKU/../tools/venv/bin/python}"
pdf() {   # pdf EINGABE.html AUSGABE.pdf SPRACHE
  if [ -x "$PY" ] && "$PY" -c "import playwright" 2>/dev/null; then
    "$PY" "$DOKU/../tools/pdf_bauen.py" "$1" "$2" "$3"
  else
    "$CHROME" --headless --no-sandbox --disable-gpu --no-pdf-header-footer --print-to-pdf="$2" \
      "$(python3 -c 'import pathlib,sys; print(pathlib.Path(sys.argv[1]).as_uri())' "$1")" 2>/dev/null
  fi
}
pdf "$DOKU/website/index.html" "$DOKU/Weltempfaenger_Projektdokumentation.pdf" de
if [ "$EN" = 1 ]; then
  mkdir -p "$DOKU/en"
  pdf "$DOKU/website/en/index.html" "$DOKU/en/World_Receiver_Documentation.pdf" en
  echo "Fertig (englisch): $DOKU/website/en/index.html und $DOKU/en/World_Receiver_Documentation.pdf"
fi
echo "Fertig: $DOKU/website/index.html und $DOKU/Weltempfaenger_Projektdokumentation.pdf (Stand $STAND)"
