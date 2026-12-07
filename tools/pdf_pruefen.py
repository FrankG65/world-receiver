#!/usr/bin/env python3
"""Prüft die Projektdokumentation (PDF + Website, deutsch und englisch) auf Fehler aller Art, die sich automatisch finden lassen.
Läuft in veroeffentlichung_erstellen.sh mit (Prüfung des Veröffentlichungsordners) und einzeln:
  cd ~/Weltempfaenger && tools/venv/bin/python tools/pdf_pruefen.py [ORDNER]      (ORDNER = Projekt- bzw. Veröffentlichungsordner)
Prüfungen:
  Text (pdftotext): Zeichensalat/Mojibake, Ersatzzeichen, Platzhalter (TODO, XXX, ???), doppelte Wörter, Version auf dem Titelblatt,
    Designanzahl, persönliche Daten, deutsche Reste in der englischen Fassung, Seitenzahlen in der Fußzeile, leere Seiten,
    Rechtschreibung mit hunspell (falls installiert; Ausnahmen in tools/pdf_woerter_de.txt / _en.txt)
  Website (Druckansicht im Browser): abgeschnittene/überstehende Codeblöcke, Tabellen, Bilder; kaputte Bilder; interne Links (#Anker)
  Bilder: Text in jedem Bild per Texterkennung (tesseract) – keine Oberfläche in der falschen Sprache
  PDF: Titel, Lesezeichen, Tags, Sprache, eingebettete Schriften, Größe, Metadaten ohne persönliche Daten; Zahlenformat je Sprache
  DE/EN: je Kapitel gleich viele Überschriften, Bilder, Tabellenzeilen, Codeblöcke
  Externe Links: HTTP-Status aller Adressen aus den Doku-Quellen (mit --links; dauert ca. 1 min)
Bekannte, geprüfte Ausnahmen: tools/pdf_pruefen_ausnahmen.json ({"kategorie": ["Textstück", ...]}).
Ergebnis: tools/tests/ergebnis_pdf/protokoll.md und befunde.json; Ende mit Code 1, wenn Befunde übrig sind.
"""
import asyncio, collections, json, os, re, shutil, subprocess, sys, urllib.request
HIER = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(HIER)
ORDNER = os.path.abspath(next((a for a in sys.argv[1:] if not a.startswith("--")), PROJ))
AUS = os.path.join(PROJ, "tools", "tests", "ergebnis_pdf"); os.makedirs(AUS, exist_ok=True)
FASSUNGEN = {"de": ("doku/Weltempfaenger_Projektdokumentation.pdf", "doku/website/index.html", "doku/quellen"),
             "en": ("doku/en/World_Receiver_Documentation.pdf", "doku/website/en/index.html", "doku/en/quellen")}
try:
    AUSNAHMEN = json.load(open(os.path.join(HIER, "pdf_pruefen_ausnahmen.json"), encoding="utf-8"))
except FileNotFoundError:
    AUSNAHMEN = {}
befunde = collections.defaultdict(list)


def befund(kat, sprache, text):
    norm = " ".join(text.split()).lower()   # Leerzeichen/Groß-Klein für den Vergleich mit den Ausnahmen vereinheitlichen
    if any(" ".join(a.split()).lower() in norm for a in AUSNAHMEN.get(kat, [])): return
    befunde[f"{kat} ({sprache})"].append(text)


def version():
    t = open(os.path.join(ORDNER, "programm", "server.py"), encoding="utf-8").read()
    return re.search(r'^VERSION = "([^"]+)"', t, re.M).group(1)


def text_pruefen(sprache, pdf):
    t = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout
    fl = html_text(os.path.join(ORDNER, FASSUNGEN[sprache][1]))   # Fließtext der gleichen Quelle ohne Tabellen-Spaltensalat (für Wortprüfungen)
    seiten = t.split("\f")
    if seiten and not seiten[-1].strip(): seiten = seiten[:-1]
    for nr, s in enumerate(seiten, 1):
        if len(s.strip()) < 20: befund("leere Seite", sprache, f"Seite {nr}")
        fuss = "Seite" if sprache == "de" else "Page"
        if not re.search(rf"{fuss} {nr} (von|of) {len(seiten)}", s): befund("Seitenzahl fehlt", sprache, f"Seite {nr}")
    for m in re.finditer(r"Ã[\x80-\xbf¤¶¼„–]|â€|Â[ \xa0]|�", t):
        befund("Zeichensalat", sprache, t[max(0, m.start() - 40):m.end() + 40].replace("\n", " "))
    for m in re.finditer(r"\b(TODO|FIXME|XXX|TBD)\b|\?\?\?", t):
        befund("Platzhalter", sprache, t[max(0, m.start() - 40):m.end() + 40].replace("\n", " "))
    for m in re.finditer(r"\b([a-zäöüß]{2,}) \1\b", fl):   # doppelte Wörter im Fließtext (klein; Morse-Texte sind groß)
        befund("doppeltes Wort", sprache, fl[max(0, m.start() - 40):m.end() + 40].replace("\n", " "))
    v = version()
    kopf = seiten[0] if seiten else ""
    if v not in kopf: befund("Version Titelblatt", sprache, f"Titelblatt nennt nicht Version {v}")
    for m in re.finditer(r"(\d+)\s+(Designs|designs)\b", fl):
        if m.group(1) not in ("27",): befund("Designanzahl prüfen", sprache, fl[max(0, m.start() - 60):m.end() + 80].replace("\n", " "))
    # persönliche Daten (gleiche Muster wie das Veröffentlichungsskript)
    sys.path.insert(0, HIER)
    try:
        from veroeffentlichung import VERBOTEN
        for mu, art in VERBOTEN:
            for m in re.finditer(mu, t):
                befund("persönliche Daten", sprache, f"{art}: " + t[max(0, m.start() - 40):m.end() + 40].replace("\n", " "))
    except ImportError:
        pass   # im veröffentlichten Repository gibt es das (nicht veröffentlichte) Bereinigungsskript nicht
    if sprache == "en":   # deutsche Reste: typische deutsche Wörter außerhalb von Anführungen/Code
        for m in re.finditer(r"\b(und|oder|nicht|der|die|das|ist|mit|für|auf|wird|werden|eine?n?|Seite|siehe|bzw|z\. ?B)\b", fl):
            umgebung = fl[max(0, m.start() - 50):m.end() + 50].replace("\n", " ")
            befund("deutsch in EN prüfen", sprache, umgebung)
    open(os.path.join(AUS, f"text_{sprache}.txt"), "w", encoding="utf-8").write(t)
    return fl, len(seiten)


def html_text(pfad):
    """Fließtext der Website ohne <code>/<pre>/<script>/<style> und ohne eingebettete Bilder – für die Rechtschreibprüfung."""
    from html.parser import HTMLParser
    class P(HTMLParser):
        def __init__(self): super().__init__(); self.tief = 0; self.teile = []
        def handle_starttag(self, tag, a):
            if tag in ("code", "pre", "script", "style"): self.tief += 1
        def handle_endtag(self, tag):
            if tag in ("code", "pre", "script", "style") and self.tief: self.tief -= 1
        def handle_data(self, d):
            if not self.tief: self.teile.append(d)
    p = P(); p.feed(open(pfad, encoding="utf-8").read()); return " ".join(p.teile)


def rechtschreibung(sprache, t):
    if not shutil.which("hunspell"):
        befunde["Hinweis"].append(f"hunspell nicht installiert – Rechtschreibung ({sprache}) nur durch Korrekturlesen geprüft")
        return
    d = {"de": "de_DE", "en": "en_US"}[sprache]
    import glob   # geprüfte Fach- und Eigennamen: tools/pdf_woerter_de*.txt bzw. _en*.txt (ein Wort je Zeile, # = Kommentar)
    woerter = set()
    for fn in glob.glob(os.path.join(HIER, f"pdf_woerter_{sprache}*.txt")):
        woerter |= {z.strip() for z in open(fn, encoding="utf-8") if z.strip() and not z.startswith("#")}
    # nur Fließtext: Wörter aus Buchstaben (keine Rufzeichen, Befehle, Adressen)
    kandidaten = [w for w in re.findall(r"(?<![\w/.\-])[A-Za-zÄÖÜäöüß][a-zäöüß]{2,}(?:-[A-Za-zÄÖÜäöüß][a-zäöüß]+)*(?![\w/.\-])", t)]
    r = subprocess.run(["hunspell", "-d", d, "-l"], input="\n".join(kandidaten), capture_output=True, text=True)
    unbekannt = collections.Counter(w for w in r.stdout.split() if w not in woerter)
    for w, n in sorted(unbekannt.items()):
        befund("Rechtschreibung prüfen", sprache, f"{w} ({n}×)")


SEITENPRUEFUNG = r"""() => {
  const b = document.body.getBoundingClientRect(), r = [];
  for (const el of document.querySelectorAll('pre, table, img, figure, code, p, li, h1, h2, h3, td')) {
    const x = el.getBoundingClientRect();
    if (x.width === 0) continue;
    const rechts = el.closest('.quer') ? b.left + 1032 : b.right;   // Querformat-Seiten: 273 mm Druckbreite
    const ueber = x.right > rechts + 2 || el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible';
    if (ueber) r.push(el.tagName + ': ' + (el.textContent || el.getAttribute('src') || '').trim().slice(0, 80));
  }
  const kaputt = [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => (i.alt || i.src).slice(0, 80));
  const ids = new Set([...document.querySelectorAll('[id]')].map(e => e.id));
  const anker = [...document.querySelectorAll('a[href^="#"]')].map(a => decodeURIComponent(a.getAttribute('href').slice(1))).filter(h => h && !ids.has(h));
  return { ueber: [...new Set(r)], kaputt, anker: [...new Set(anker)] };
}"""


async def website_pruefen():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for sprache, (_, html, _) in FASSUNGEN.items():
            pfad = os.path.join(ORDNER, html)
            if not os.path.exists(pfad): befund("Datei fehlt", sprache, html); continue
            pg = await b.new_page(viewport={"width": 688, "height": 1000})   # Druckbreite A4 minus Ränder (182 mm)
            await pg.goto("file://" + pfad); await pg.emulate_media(media="print"); await pg.wait_for_timeout(500)
            r = await pg.evaluate(SEITENPRUEFUNG)
            for x in r["ueber"]: befund("abgeschnitten/übersteht", sprache, x)
            for x in r["kaputt"]: befund("Bild fehlt", sprache, x)
            for x in r["anker"]: befund("interner Link ohne Ziel", sprache, "#" + x)
            await pg.close()
        await b.close()


def links_pruefen():
    urls = set()
    for sprache, (_, _, q) in FASSUNGEN.items():
        for fn in os.listdir(os.path.join(ORDNER, q)):
            if fn.endswith(".md"):
                text = open(os.path.join(ORDNER, q, fn), encoding="utf-8").read()
                urls |= set(re.findall(r"\]\((https?://[^\s)]*(?:\([^\s)]*\)[^\s)]*)*)\)", text))   # Markdown-Links, auch mit Klammern
                urls |= set(re.findall(r"<(https?://[^>\s]+)>", text))
    urls = {u.rstrip(".,;:") for u in urls if "localhost" not in u and "127.0.0.1" not in u and "<" not in u}
    import concurrent.futures
    def holen(u):
        for methode in ("HEAD", "GET"):
            try:
                req = urllib.request.Request(u, method=methode, headers={"User-Agent": "Mozilla/5.0 (Weltempfaenger-Dokuprüfung)"})
                with urllib.request.urlopen(req, timeout=20) as r: return u, r.status
            except urllib.error.HTTPError as e:
                if methode == "GET": return u, e.code
            except Exception as e:
                if methode == "GET": return u, str(e)[:60]
        return u, "?"
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        for u, st in ex.map(holen, sorted(urls)):
            if not (isinstance(st, int) and st < 400): befund("externer Link prüfen", "de/en", f"{u} → {st}")
    return len(urls)



# ---------- Sprache in Bildern (Texterkennung mit tesseract) ----------
DEUTSCH_BILD = set("""Empfänger Verbinden Trennen Anleitung Löschen Kopieren Störungen Klartext Betriebsart Bandbreite Lautstärke
Rauschsperre Regelung Aufnahme Rundfunk Amateurfunk Dienste Speicher Schritt Boden Spitze Hilfen Gelber Punkt Zeigt Klicken Ortszeit Wasserfall
Erklärung Wetterfax bereit Auswertung Abstimmung Signalstärke Tastenfeld Speicherplätze verbunden getrennt Plätze
Suchbegriff eingeben Papierkorb aktivieren Einstellungen läuft Beenden""".split())
ENGLISCH_BILD = set("""Receivers Connect Disconnect Manual Copy Clear Squelch Volume Bandwidth Recording Broadcast Services Memories
Step Floor Ceiling Speed Stations Waterfall Help Decoding Explanation ready connected disconnected slots Search running""".split())


def bilder_sprache():
    """Liest den Text in jedem Bild der Doku (tesseract) und meldet Oberflächen-Bilder in der falschen Sprache:
    deutsche Wörter in Bildern der englischen Doku, englische Oberflächenwörter in Bildern der deutschen Doku.
    Keine Ausnahmen: Die englische Doku zeigt nur englische Oberflächen, die deutsche nur deutsche (Vorgabe 06.12.2026, 22:11)."""
    if not shutil.which("tesseract"):
        befunde["Hinweis"].append("tesseract nicht installiert – Sprache in Bildern nicht automatisch geprüft (sudo apt install tesseract-ocr tesseract-ocr-deu)")
        return
    cache_pfad = os.path.join(AUS, "ocr_cache.json")
    try: cache = json.load(open(cache_pfad, encoding="utf-8"))
    except Exception: cache = {}
    for sprache, (_, _, q) in FASSUNGEN.items():
        woerter = DEUTSCH_BILD if sprache == "en" else ENGLISCH_BILD
        for fn in sorted(os.listdir(os.path.join(ORDNER, q))):
            if not fn.endswith(".md"): continue
            for m in re.finditer(r"!\[([^\]]*)\]\((bilder/[^)\s]+)\)", open(os.path.join(ORDNER, q, fn), encoding="utf-8").read()):
                titel, rel = m.group(1), m.group(2)
                pfad = os.path.join(ORDNER, "doku", rel)
                if not os.path.exists(pfad): continue
                schluessel = f"{rel}:{os.path.getmtime(pfad)}"
                if schluessel not in cache:
                    r = subprocess.run(["tesseract", pfad, "-", "-l", "deu+eng"], capture_output=True, text=True)
                    cache[schluessel] = r.stdout
                treffer = sorted({w for w in re.findall(r"[A-Za-zÄÖÜäöüß]+", cache[schluessel]) if w in woerter})
                if len(treffer) >= 1:
                    befund("Bild in falscher Sprache", sprache, f"{fn}: {rel} – {', '.join(treffer[:8])}")
    json.dump(cache, open(cache_pfad, "w", encoding="utf-8"), ensure_ascii=False)


# private Namen stehen nicht im Quelltext: Benutzername des Rechners + optional tools/persoenlich.txt (ein Muster je Zeile, wird nie veröffentlicht)
_privat = [re.escape(os.path.basename(os.path.expanduser("~"))), "/" + "home/", r"C:\\Users\\"]   # "/" + "home/": sonst meldet die Veröffentlichungsprüfung diese Zeile selbst
try: _privat += [z.strip() for z in open(os.path.join(HIER, "persoenlich.txt"), encoding="utf-8") if z.strip() and not z.startswith("#")]
except OSError: pass
PRIVAT = "(?i)" + "|".join(_privat)


def pdf_eigenschaften(sprache, pdf):
    """Metadaten, Lesezeichen, Tags, Sprache, eingebettete Schriften, Dateigröße."""
    info = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout
    titel = re.search(r"^Title:\s*(.*)$", info, re.M)
    if not titel or "Weltempf" not in titel.group(1): befund("PDF-Eigenschaften", sprache, "Titel fehlt oder falsch")
    if not re.search(r"^Tagged:\s*yes", info, re.M): befund("PDF-Eigenschaften", sprache, "nicht getaggt (Barrierefreiheit)")
    roh = open(pdf, "rb").read()
    if b"/Outlines" not in roh: befund("PDF-Eigenschaften", sprache, "keine Lesezeichen (Gliederung)")
    if not re.search(rb"/Lang ?\(" + sprache.encode(), roh): befund("PDF-Eigenschaften", sprache, f"Sprache /Lang ({sprache}) fehlt")
    for z in info.splitlines():
        if re.search(PRIVAT, z): befund("persönliche Daten", sprache, "PDF-Metadaten: " + z)
    fonts = subprocess.run(["pdffonts", pdf], capture_output=True, text=True).stdout.splitlines()[2:]
    for z in fonts:
        teile = z.split()
        if len(teile) > 5 and teile[-5] != "yes": befund("PDF-Eigenschaften", sprache, "Schrift nicht eingebettet: " + teile[0])
    mb = os.path.getsize(pdf) / 1e6
    if mb > 40: befund("PDF-Eigenschaften", sprache, f"Datei sehr groß ({mb:.0f} MB)")


def zahlenformat(sprache, t):
    """Deutsches Zahlenformat im deutschen, englisches im englischen Text (Frequenzen wie 7.017,08 bzw. 7,017.08)."""
    falsch = r"\b\d{1,2},\d{3}\.\d+\s?(?:kHz|MHz)" if sprache == "de" else r"\b\d{1,2}\.\d{3},\d+\s?(?:kHz|MHz)"
    for m in re.finditer(falsch, t):
        befund("Zahlenformat", sprache, t[max(0, m.start() - 40):m.end() + 20].replace("\n", " "))


def struktur_de_en():
    """Deutsche und englische Fassung gleich aufgebaut: je Kapitel gleich viele Überschriften, Bilder, Tabellenzeilen, Codeblöcke."""
    for fn in sorted(os.listdir(os.path.join(ORDNER, "doku", "quellen"))):
        if not fn.endswith(".md"): continue
        en = os.path.join(ORDNER, "doku", "en", "quellen", fn)
        if not os.path.exists(en): befund("DE/EN gleich", "de/en", f"{fn}: englische Fassung fehlt"); continue
        a, b = open(os.path.join(ORDNER, "doku", "quellen", fn), encoding="utf-8").read(), open(en, encoding="utf-8").read()
        for name, mu in (("Überschriften", r"(?m)^#+ "), ("Bilder", r"!\["), ("Tabellenzeilen", r"(?m)^\|"), ("Codeblöcke", r"```")):
            na, nb = len(re.findall(mu, a)), len(re.findall(mu, b))
            if na != nb: befund("DE/EN gleich", "de/en", f"{fn}: {name} DE {na} / EN {nb}")

def main():
    seiten = {}
    for sprache, (pdf, _, _) in FASSUNGEN.items():
        p = os.path.join(ORDNER, pdf)
        if not os.path.exists(p): befund("Datei fehlt", sprache, pdf); continue
        t, n = text_pruefen(sprache, p); seiten[sprache] = n
        pdf_eigenschaften(sprache, p); zahlenformat(sprache, t)
        rechtschreibung(sprache, html_text(os.path.join(ORDNER, FASSUNGEN[sprache][1])))
    asyncio.run(website_pruefen())
    bilder_sprache()
    struktur_de_en()
    nlinks = links_pruefen() if "--links" in sys.argv else 0
    harte = {k: v for k, v in befunde.items() if not k.startswith("Hinweis")}
    zeilen = [f"# Prüfprotokoll Dokumentation ({ORDNER.replace(os.path.expanduser('~'), '~')})", "",
              f"Seiten: DE {seiten.get('de')}, EN {seiten.get('en')} · Programmversion {version()} · externe Links geprüft: {nlinks or 'nein'}", "",
              "| Kategorie | Befunde |", "|---|---|"] + [f"| {k} | {len(v)} |" for k, v in sorted(befunde.items())] + [""]
    for k, v in sorted(befunde.items()):
        zeilen += [f"## {k}", ""] + [f"- {x}" for x in v[:400]] + [""]
    open(os.path.join(AUS, "protokoll.md"), "w", encoding="utf-8").write("\n".join(zeilen))
    json.dump(befunde, open(os.path.join(AUS, "befunde.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for k, v in sorted(befunde.items()): print(f"{k}: {len(v)}")
    print("ERGEBNIS:", "KEINE BEFUNDE" if not harte else f"{sum(len(v) for v in harte.values())} Befunde – siehe tools/tests/ergebnis_pdf/protokoll.md")
    sys.exit(1 if harte else 0)


if __name__ == "__main__":
    main()
