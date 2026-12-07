#!/usr/bin/env python3
"""Druckt eine Doku-Website (HTML) als PDF mit Seitenzahlen in der Fußzeile („Seite 3 von 154“ bzw. „Page 3 of 164“),
Lesezeichen (Gliederung aus den Überschriften) und Strukturinformationen (getaggtes PDF, barrierearm).
Wird von doku/build.sh aufgerufen, wenn Playwright vorhanden ist (sonst druckt build.sh mit Chrome ohne Seitenzahlen).
Aufruf: python3 tools/pdf_bauen.py EINGABE.html AUSGABE.pdf de|en
"""
import asyncio, os, pathlib, sys
from playwright.async_api import async_playwright

ein, aus, sprache = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else "de")
TITEL = {"de": "Weltempfänger – Projektdokumentation", "en": "Weltempfänger (World Receiver) – Project documentation"}[sprache]
SEITE = {"de": ("Seite", "von"), "en": ("Page", "of")}[sprache]
FUSS = f"""<div style="width:100%; font-size:8px; color:#555; padding:0 14mm; display:flex; justify-content:space-between; font-family:sans-serif;">
<span>{TITEL}</span><span>{SEITE[0]} <span class="pageNumber"></span> {SEITE[1]} <span class="totalPages"></span></span></div>"""


async def main():
    async with async_playwright() as p:
        chrome = next((c for c in ("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser") if os.path.exists(c)), None)
        b = await p.chromium.launch(**({"executable_path": chrome} if chrome else {}))
        pg = await b.new_page()
        await pg.goto(pathlib.Path(os.path.abspath(ein)).as_uri(), wait_until="load")
        await pg.emulate_media(media="print")
        await pg.pdf(path=aus, format="A4", prefer_css_page_size=True, print_background=True, outline=True, tagged=True, display_header_footer=True,
                     header_template="<span></span>", footer_template=FUSS,
                     margin={"top": "16mm", "bottom": "18mm", "left": "14mm", "right": "14mm"})
        await b.close()

asyncio.run(main())
