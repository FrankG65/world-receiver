#!/usr/bin/env python3
"""Test der Verbindungssicherung am echten Empfänger DK0TE (Testserver Port 8099 mit --test).
Kurztest (Standard, ca. 2 min):  Netzfehler simulieren -> automatisches Neuverbinden; Warnleiste vor Inaktivität;
                                  „Ich höre noch zu“; Trennung wegen Inaktivität -> „Weiterhören“; Empfänger voll -> Ausweichen.
Langtest (--lang, ca. 70 min):    echte Inaktivitätsgrenze des Empfängers (30 min) mit und ohne „Ich höre noch zu“.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_verbindung.py; tools/tests/testserver.sh stop
"""
import asyncio, os, sys, time
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__))
LANG = "--lang" in sys.argv
DK0TE = "{host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8}"
T0 = time.time()
LOG = open(os.path.join(HIER, "ergebnis_reihenfolge", "verbindung_lang.log" if LANG else "verbindung_kurz.log"), "w", encoding="utf-8")
def log(*a):
    s = f"[{(time.time() - T0) / 60:6.2f} min] " + " ".join(str(x) for x in a)
    print(s, flush=True); LOG.write(s + "\n"); LOG.flush()

async def zustand(pg):
    return await pg.evaluate("""() => ({verbunden: app.verbunden, versuche: app._versuche || 0, empf: app.empf && app.empf.name,
        hinweis: (document.getElementById('verbindungs-hinweis') && !document.getElementById('verbindungs-hinweis').classList.contains('versteckt'))
                 ? document.getElementById('verbindungs-hinweis').innerText.replace(/\\s+/g, ' ') : '',
        status: document.getElementById('status-text').textContent})""")

async def warte_bis(pg, js, sek, schritt=1):
    for _ in range(int(sek / schritt)):
        if await pg.evaluate(js): return True
        await asyncio.sleep(schritt)
    return False

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        await pg.goto(f"http://localhost:{os.environ.get('PORT', '8099')}/?design=profi&lang={SPRACHE}"); await asyncio.sleep(2)
        await pg.evaluate(f"app.verbinden({DK0TE})")
        if not await warte_bis(pg, "app.verbunden", 20): fehler.append("erste Verbindung fehlgeschlagen")
        await pg.evaluate("() => { app.modus('am'); app.tune(6070, true); }")
        log("verbunden", await zustand(pg))

        # 1) Netzfehler -> automatisch neu verbinden
        await pg.evaluate("app._senden({cmd: 'test_netzfehler'})"); await asyncio.sleep(1.5)
        z = await zustand(pg); log("nach Netzfehler", z)
        if z["verbunden"] or "verbinde neu" not in z["hinweis"].lower(): fehler.append("Netzfehler: kein Hinweis „verbinde neu“")
        if not await warte_bis(pg, "app.verbunden", 30): fehler.append("Netzfehler: nicht automatisch wieder verbunden")
        z = await zustand(pg); log("wieder verbunden", z)
        f = await pg.evaluate("app.st.freq")
        if abs(f - 6070) > 0.01: fehler.append(f"Frequenz nach Neuverbinden {f} statt 6070")
        await pg.screenshot(path=os.path.join(HIER, "ergebnis_reihenfolge", "verbindung_neu.jpg"), type="jpeg", quality=80, clip={"x": 300, "y": 0, "width": 1320, "height": 140})

        if not LANG:
            # 2) Warnung kurz vor Inaktivitäts-Trennung
            await pg.evaluate("app.letzteAktion = Date.now() - (app.inaktivMin * 60 - 90) * 1000"); await asyncio.sleep(1.5)
            z = await zustand(pg); log("Warnung", z)
            if "trennt in" not in z["hinweis"]: fehler.append("keine Warnung vor Inaktivitäts-Trennung")
            await pg.screenshot(path=os.path.join(HIER, "ergebnis_reihenfolge", "verbindung_warnung.jpg"), type="jpeg", quality=80, clip={"x": 300, "y": 0, "width": 1320, "height": 140})
            await pg.click("#verbindungs-hinweis button"); await asyncio.sleep(1.5)
            z = await zustand(pg); log("nach „Ich höre noch zu“", z)
            if z["hinweis"]: fehler.append("Warnung bleibt nach „Ich höre noch zu“ stehen")
            # 3) Trennung wegen Inaktivität -> „Weiterhören“
            await pg.evaluate("app._status({event: 'closed', grund: 'inaktiv', minuten: 30, text: 'Der Empfänger hat nach 30 Minuten ohne Bedienung getrennt.'})"); await asyncio.sleep(1)
            z = await zustand(pg); log("Inaktivität (simuliert)", z)
            if "Weiterhören" not in z["hinweis"]: fehler.append("kein Knopf „Weiterhören“")
            await pg.screenshot(path=os.path.join(HIER, "ergebnis_reihenfolge", "verbindung_inaktiv.jpg"), type="jpeg", quality=80, clip={"x": 300, "y": 0, "width": 1320, "height": 140})
            await pg.click("#verbindungs-hinweis button")
            if not await warte_bis(pg, "app.verbunden", 20): fehler.append("„Weiterhören“ verbindet nicht")
            log("nach „Weiterhören“", await zustand(pg))
            # 4) Empfänger voll -> Ausweichen auf nächsten freien Empfänger
            await pg.evaluate("app._getrennt(); app._status({event: 'error', grund: 'voll', text: 'Der Empfänger ist voll belegt.'})")
            ok = await warte_bis(pg, "app.verbunden && app.empf && !app.empf.name.startsWith('DK0TE')", 75)
            z = await zustand(pg); log("Ausweichen", z)
            if not ok: fehler.append("kein Ausweichen auf anderen Empfänger")
            await pg.screenshot(path=os.path.join(HIER, "ergebnis_reihenfolge", "verbindung_ausweichen.jpg"), type="jpeg", quality=80, clip={"x": 300, "y": 0, "width": 1320, "height": 140})
        else:
            # Langtest: echte 30-min-Grenze. Bis kurz vor Ablauf nichts tun, dann „Ich höre noch zu“ klicken.
            # alle 5 min Zustand protokollieren, bis die Warnung erscheint
            gefunden = False
            for i in range(31 * 12):
                if await pg.evaluate("!!document.getElementById('verbindungs-hinweis') && /trennt in/.test(document.getElementById('verbindungs-hinweis').innerText)"):
                    gefunden = True; break
                if i % 60 == 0: log("Zwischenstand", await zustand(pg))
                await asyncio.sleep(5)
            if not gefunden:
                fehler.append("Langtest: keine Warnung nach ~28 min")
            log("Warnung erschienen", await zustand(pg))
            await pg.click("#verbindungs-hinweis button"); log("„Ich höre noch zu“ geklickt")
            # Bleibt die Verbindung über die alte Grenze hinaus bestehen?
            t_klick = time.time()
            while time.time() - t_klick < 5 * 60:
                if not await pg.evaluate("app.verbunden"): fehler.append("Langtest: trotz „Ich höre noch zu“ getrennt"); break
                await asyncio.sleep(10)
            log("5 min nach dem Klick", await zustand(pg))
            # Jetzt nichts mehr tun: Empfänger muss nach 30 min trennen, Programm zeigt „Weiterhören“
            ok = await warte_bis(pg, "!app.verbunden", 33 * 60, 5)
            z = await zustand(pg); log("Trennung ohne Bedienung", z)
            if not ok: fehler.append("Langtest: Empfänger hat nicht wegen Inaktivität getrennt")
            elif "Weiterhören" not in z["hinweis"]: fehler.append("Langtest: Grund nicht als Inaktivität erkannt")
            await pg.screenshot(path=os.path.join(HIER, "ergebnis_reihenfolge", "verbindung_inaktiv_echt.jpg"), type="jpeg", quality=80, clip={"x": 300, "y": 0, "width": 1320, "height": 140})
            if ok:
                await pg.click("#verbindungs-hinweis button")
                if not await warte_bis(pg, "app.verbunden", 30): fehler.append("Langtest: „Weiterhören“ verbindet nicht")
                log("nach „Weiterhören“", await zustand(pg))
        await pg.evaluate("app.trennen()"); await asyncio.sleep(2)
        await b.close()
    log("Fehler:", fehler)
    log("ERGEBNIS:", "BESTANDEN" if not fehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler else 0)

asyncio.run(main())
