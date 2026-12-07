#!/usr/bin/env python3
"""Test (Vorgabe 32): Jede Verbindungsmeldung hat ein ⓘ-Info mit verständlichem Grund, der Originalmeldung des
Empfängers, was das Programm jetzt tut und was man tun kann. Jeder Grund wird simuliert (ohne Empfänger);
geprüft wird Text, Vorhandensein und Inhalt des Info-Felds in Hinweisleiste und Statuszeile sowie das Verhalten
(Ausweichen, Weiterhören, Neuverbinden mit 2 s). Bilder: tools/tests/ergebnis_meldungen/.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/tests/test_meldungen.py; tools/tests/testserver.sh stop
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = __import__("os").environ.get("TEST_SPRACHE", "de")   # Oberflächensprache (de/en); Chrome ohne Vorgabe wäre englisch
HIER = os.path.dirname(os.path.abspath(__file__)); AUS = os.path.join(HIER, "ergebnis_meldungen"); os.makedirs(AUS, exist_ok=True)
E = "{host:'test.example', port:8073, name:'0-30 MHz SDR, DK0TE, DHBW Ravensburg Campus Friedrichshafen, Germany', users_max:8}"
FAELLE = [  # (Name, Status-Objekt, erwartete Wörter im Grund, erwartetes Verhalten im Hinweistext)
    ("fremdprogramme", "{event:'error', grund:'voll', art:'fremdprogramme', anzahl:2, roh:'MSG too_busy=2', text:'Der Empfänger lässt nur 2 Fremdprogramme gleichzeitig zu …'}", ["nur 2 Programme", "10 Sekunden"], "voll"),
    ("kanaele", "{event:'error', grund:'voll', art:'kanaele', anzahl:8, roh:'MSG too_busy=8', text:'Der Empfänger ist voll belegt.'}", ["Alle Plätze"], "voll"),
    ("drm", "{event:'error', grund:'voll', art:'drm', roh:'MSG exclusive_use', text:'reserviert'}", ["DRM"], "voll"),
    ("inaktiv", "{event:'closed', grund:'inaktiv', minuten:30, roh:'MSG inactivity_timeout=30', text:'… wegen Inaktivität getrennt …'}", ["30 Minuten ohne Bedienung", "Frequenz"], "Weiterhören"),
    ("tageslimit", "{event:'error', grund:'tageslimit', roh:'MSG ip_limit=60,1.2.3.4', text:'Tageslimit erreicht: 60 Minuten pro Tag.'}", ["Tageslimit"], "voll"),
    ("abgelehnt", "{event:'error', grund:'abgelehnt', roh:'MSG badp=1', text:'Der Empfänger verlangt ein Passwort (Code 1).'}", ["Passwort"], "Kein Zugang"),
    ("wartung", "{event:'error', grund:'wartung', roh:'MSG down', text:'außer Betrieb'}", ["außer Betrieb"], "Verbinde neu in 120 s"),
    ("abbruch", "{event:'closed', art:'abbruch', code:1006, roh:'Verbindung (SND) geschlossen, WebSocket-Code 1006', text:'beendet'}", ["Internetverbindung", "abgerissen"], "Internetverbindung abgerissen. Verbinde neu in 2 s"),
    ("neustart", "{event:'closed', art:'neustart', code:1001, roh:'Verbindung (SND) geschlossen, WebSocket-Code 1001', text:'beendet'}", ["neu gestartet"], "Verbinde neu in 2 s"),
    ("unbekannt", "{event:'closed', art:'unbekannt', code:1000, roh:'Verbindung (SND) geschlossen, WebSocket-Code 1000', text:'beendet'}", ["keinen Grund gemeldet"], "Verbinde neu in 2 s"),
    ("keine_antwort", "{event:'error', grund:'netz', art:'keine_antwort', roh:'Keine Antwort', text:'Der Empfänger antwortet nicht.'}", ["antwortet nicht"], "Verbinde neu in 2 s"),
]

async def main():
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        seitenfehler = []; pg.on("pageerror", lambda e: seitenfehler.append(str(e)))
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(2000)
        # Ausweichen ohne Netz: Empfängerliste leer simulieren, damit nichts verbunden wird
        await pg.evaluate("() => { window._fetch = window.fetch; window.fetch = (u, o) => String(u).includes('/api/empfaenger') ? Promise.resolve(new Response(JSON.stringify({receivers: []}))) : window._fetch(u, o); app.verbinden = function (e) { this.empf = e; this._sollVerbunden = true; this._kontakt = false; }; }")
        for name, st, woerter, verhalten in FAELLE:
            await pg.evaluate(f"() => {{ clearTimeout(app._wiederTimer); clearInterval(app._zaehler); app._hinweis(null); app._vollSeit = {{}}; app._ausweichVersucht = false; app._versuche = 0; app._ausweichListe = null; app.empf = {E}; app._sollVerbunden = true; app._kontakt = true; app._status({st}); }}")
            await pg.wait_for_timeout(400)
            r = await pg.evaluate("""() => {
              const h = document.getElementById('verbindungs-hinweis'), s = document.getElementById('status');
              const hk = h && !h.classList.contains('versteckt') ? h.querySelector('.info-knopf') : null;
              if (hk) hk.click();
              const feld = h && h.querySelector('.info-feld');
              return { hinweis: h && !h.classList.contains('versteckt') ? h.innerText : '', info: feld ? feld.innerText : '',
                       statusInfo: !!s.querySelector('.status-info .info-knopf'), statusText: document.getElementById('status-text').textContent };
            }""")
            info = r["info"]
            if not r["statusInfo"]: fehler.append(f"{name}: kein ⓘ in der Statuszeile")
            if r["hinweis"] and not info: fehler.append(f"{name}: Hinweisleiste ohne Info-Feld")
            pruef = info or ""
            for w in woerter:
                if w not in pruef: fehler.append(f"{name}: Grund enthält nicht „{w}“ ({pruef[:120]!r})")
            for teil in ("Grund:", "Meldung des Empfängers:", "Das Programm:", "Du kannst:"):
                if r["hinweis"] and teil not in pruef: fehler.append(f"{name}: Info ohne „{teil}“")
            if verhalten and verhalten not in r["hinweis"] and verhalten != "voll": fehler.append(f"{name}: Verhalten „{verhalten}“ fehlt ({r['hinweis'][:100]!r})")
            if verhalten == "voll" and "Kein freier Ausweichempfänger" not in r["hinweis"]: fehler.append(f"{name}: kein Ausweichversuch ({r['hinweis'][:100]!r})")
            print(f"{name:14} {'OK' if not any(f.startswith(name + ':') for f in fehler) else 'FEHLER'} | {r['hinweis'][:90]!r}", flush=True)
            if r["hinweis"]:
                await pg.screenshot(path=os.path.join(AUS, f"{name}.jpg"), type="jpeg", quality=82, clip={"x": 300, "y": 0, "width": 1320, "height": 220})
            await pg.evaluate("() => { const k = document.querySelector('#verbindungs-hinweis .info-knopf'); if (k && !document.querySelector('#verbindungs-hinweis .info-feld').classList.contains('versteckt')) k.click(); }")
        await b.close()
    for f in fehler: print("  ", f)
    print("Seitenfehler:", seitenfehler)
    print("ERGEBNIS:", "BESTANDEN" if not fehler and not seitenfehler else f"{len(fehler)} Fehler")
    sys.exit(1 if fehler or seitenfehler else 0)

asyncio.run(main())
