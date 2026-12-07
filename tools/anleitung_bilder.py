#!/usr/bin/env python3
"""Nimmt alle Bilder der Bedienungsanleitung im Hauptdesign Nr. 1 „Profi-Kommunikationsempfänger“ neu auf
(verbunden mit DK0TE; eine Empfängerverbindung, ca. 4 Minuten, danach getrennt).
Bilder: doku/bilder/anl_*.jpg, mit --lang en die englische Oberfläche nach doku/bilder/en/anl_*.jpg. Braucht den Testserver auf Port 8099.
Der Testserver sollte einen neutralen Standort haben (Entfernungen in der Empfängerliste); siehe tools/tests/test_einstellungen.json.
Aufruf: cd ~/Weltempfaenger && tools/tests/testserver.sh && tools/venv/bin/python tools/anleitung_bilder.py [--lang en] [--funkarten]; tools/tests/testserver.sh stop
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
SPRACHE = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "de"
B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "doku", "bilder", *(["en"] if SPRACHE == "en" else []))
os.makedirs(B, exist_ok=True)
DK0TE = "{host:'kiwisdr.inf.dhbw-ravensburg.de', port:8073, name:'DK0TE, DHBW Ravensburg Campus Friedrichshafen', users_max:8}"

async def funkart(pg, fid, sender, sek):
    await pg.evaluate(f"() => {{ const s = document.getElementById('auswertung-wahl'); s.value = '{fid}'; s.dispatchEvent(new Event('change')); }}")
    khz = sender if isinstance(sender, (int, float)) else float(sender.replace(".", ""))   # „14.074“ = 14074 kHz (unabhängig vom Zahlenformat der Sprache)
    i = await pg.evaluate(f"() => app.funk.stationen.findIndex(s => Math.abs(s.khz - {khz}) < 0.6)")
    await pg.evaluate(f"() => {{ const s = document.getElementById('funk-sender'); s.value = '{max(i, 0)}'; s.dispatchEvent(new Event('change')); }}")
    await pg.mouse.move(5, 1075); await pg.wait_for_timeout(sek * 1000)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})   # bei 1920 px stehen Morse-Dekoder und Klartext nebeneinander
        await pg.goto(f"http://localhost:8099/?design=profi&lang={SPRACHE}"); await pg.wait_for_timeout(2000)
        # Ausgangszustand: Morse-Dekoder (die Testeinstellungen können eine andere Funkart enthalten)
        await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); }")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f"{B}/anl_start.jpg", type="jpeg", quality=80)
        await pg.evaluate(f"app.verbinden({DK0TE})"); await pg.wait_for_timeout(8000)
        await pg.evaluate("[...document.querySelectorAll('#baender-rundfunk .taste')].find(b => b.textContent === '49 m').click()")
        await pg.evaluate("""() => { app._morseNeu(); for (const t of ['CQ CQ DE OH3YR OH3YR K', 'OH3YR DE UA4ANV GM TNX FER CALL UR RST 579 HR QTH BERLIN NAME PETER HW? AR KN']) {
            app._morseLetztes -= 5000; for (const z of t) app._morseText(z, {}); app._morseText(' ', {}); }
            app._morseStatus({erkannt: true, wpm: 18, ton: 600, abstand: 24, quelle: 'Ton'}); }""")
        await pg.mouse.move(5, 1075); await pg.wait_for_timeout(20000)
        await pg.evaluate("() => app._hinweis(null)")   # evtl. Hinweis „Ausweichempfänger“ nicht mit aufnehmen
        await pg.screenshot(path=f"{B}/anl_gesamt.jpg", type="jpeg", quality=82, full_page=True)
        # Hover-Hilfe einschalten (Testeinstellungen haben sie aus), dann über dem Bandbreitenregler zeigen
        await pg.evaluate("() => { const b = document.getElementById('hilfe-an'); if (!b.checked) { b.checked = true; app.einst.hover_hilfe = true; } }")
        await pg.mouse.move(5, 1075); await pg.wait_for_timeout(300)
        await pg.hover("#bandbreite"); await pg.wait_for_timeout(1800)
        r = await pg.evaluate("""(() => { const a = document.getElementById('bandbreite').getBoundingClientRect(), t = document.getElementById('tooltip');
            const b = t.classList.contains('versteckt') ? a : t.getBoundingClientRect();
            return [Math.min(a.left, b.left), Math.min(a.top, b.top), Math.max(a.right, b.right), Math.max(a.bottom, b.bottom), !t.classList.contains('versteckt')]; })()""")
        if not r[4]: print("WARNUNG: Hover-Hilfe nicht sichtbar", flush=True)
        x0, y0 = max(0, r[0] - 120), max(0, r[1] - 40)
        await pg.screenshot(path=f"{B}/anl_tooltip.jpg", type="jpeg", quality=82, clip={"x": x0, "y": y0, "width": min(1920 - x0, max(900, r[2] - x0 + 40)), "height": min(1080 - y0, r[3] - y0 + 20)})
        await pg.evaluate("() => { const b = document.getElementById('hilfe-an'); b.checked = false; app.einst.hover_hilfe = false; document.getElementById('tooltip').classList.add('versteckt'); }")
        await pg.mouse.move(5, 1075); await pg.wait_for_timeout(600)
        for sel, name in [("#front", "anl_front"), ("#bedien", "anl_bedien"), ("#baender", "anl_baender"), ("#wf-block", "anl_wasserfall"), ("#unten", "anl_unten")]:
            el = await pg.query_selector(sel)
            if el: await el.screenshot(path=f"{B}/{name}.jpg", type="jpeg", quality=85)
        # Abstimmknopf mit Abstimmrad und Schrittwahl, S-Meter mit Rauschsperre
        el = await pg.query_selector("#knopf-block")
        if el: await el.screenshot(path=f"{B}/anl_daumenrad.jpg", type="jpeg", quality=85)
        await pg.evaluate("() => { const r = document.getElementById('rauschsperre'); r.value = 24; r.dispatchEvent(new Event('input')); }")
        await pg.wait_for_timeout(1500)
        el = await pg.query_selector("#smeter-block")
        if el: await el.screenshot(path=f"{B}/anl_smeter_sperre.jpg", type="jpeg", quality=85)
        await pg.evaluate("() => { const r = document.getElementById('rauschsperre'); r.value = 0; r.dispatchEvent(new Event('input')); }")
        # Wasserfall gezoomt (40 m, Zoom 8) und höchste Zoomstufe
        await pg.evaluate("() => { app.modus('cw'); app.tune(7025, true); app.ansicht(8, 7025); }"); await pg.wait_for_timeout(5000)
        el = await pg.query_selector("#wf-block")
        if el: await el.screenshot(path=f"{B}/anl_wf_zoom8.jpg", type="jpeg", quality=85)
        await pg.evaluate("app.ansicht(app.wf.zoomMax, app.st.freq)"); await pg.wait_for_timeout(5000)
        if el: await el.screenshot(path=f"{B}/anl_wf_zoommax.jpg", type="jpeg", quality=85)
        # Morse-Spalte mit drei Abschnitten (Beispieltext) und Hinweisleiste mit ⓘ Info
        await pg.evaluate("""() => { app._morseNeu(); for (const t of ['CQ CQ DE OH3YR OH3YR K', 'OH3YR DE UA4ANV GM TNX FER CALL UR RST 579 HR QTH BERLIN NAME PETER HW? AR KN', 'UA4ANV DE OH3YR R TNX 73 GL <SK>']) {
            app._morseLetztes -= 5000; for (const z of t) app._morseText(z, {}); app._morseText(' ', {}); }
            app._morseStatus({erkannt: true, wpm: 18, ton: 600, abstand: 24, quelle: 'Ton'}); }""")
        await pg.wait_for_timeout(1200)
        await pg.locator("#morse").screenshot(path=f"{B}/anl_klartext.jpg", type="jpeg", quality=85)
        # Echte Aufnahme von DK0TE (40 m, CW, 7015 kHz) durch den Morse-Dekoder schicken – wie beim Live-Empfang
        import base64, wave
        aufn = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools", "tests", "aufnahmen", "z_echt_7015.wav")
        if os.path.exists(aufn):
            with wave.open(aufn) as w: rate, roh = w.getframerate(), w.readframes(w.getnframes())
            await pg.evaluate("() => { document.getElementById('morse-loeschen').click(); app._morseNeu(); app.modus('cw'); app.tune(7015, true); app.morse.an = true; }")
            await pg.evaluate("""([b64, rate]) => { const bin = atob(b64); const n = bin.length >> 1; const f = new Float32Array(n);
                for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2*i) | (bin.charCodeAt(2*i+1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; }
                for (let i = 0; i + 512 <= n; i += 512) app.morse.audio(f.subarray(i, i + 512), rate); }""", [base64.b64encode(roh[:rate * 2 * 120]).decode(), rate])
            await pg.mouse.move(5, 1075); await pg.wait_for_timeout(1500)
        await pg.locator("#morse").screenshot(path=f"{B}/anl_morse.jpg", type="jpeg", quality=85)
        await pg.screenshot(path=f"{B}/anl_morse_live.jpg", type="jpeg", quality=80)
        await pg.evaluate("() => { const s = {text: 'DK0TE ist voll', art: 'fremdprogramme', anzahl: 2, grund: 'voll', roh: 'MSG too_busy=2'}; const i = app._grundInfo(s, app.empf); app._hinweis('Getrennt – ' + i.kurz + '. Verbinde neu in 60 s (Versuch 1) …', [], i); }")
        await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const b = document.querySelector('#verbindungs-hinweis .info-knopf'); if (b) b.click(); }")
        await pg.wait_for_timeout(600)
        h = await pg.query_selector("#verbindungs-hinweis")
        if h and await h.is_visible(): await h.screenshot(path=f"{B}/anl_meldung_info.jpg", type="jpeg", quality=85)
        await pg.evaluate("() => app._hinweis(null)")
        # Verbindungs-Warnleiste (Darstellung)
        await pg.evaluate("() => app._hinweis('⚠ Der Empfänger trennt in 95 s, weil seit 28 Minuten nichts bedient wurde.', [['Ich höre noch zu', () => app._hinweis(null), 'Ich höre noch zu|Meldet dem Empfänger, dass du noch da bist.']])")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f"{B}/anl_warnung.jpg", type="jpeg", quality=85, clip={"x": 300, "y": 0, "width": 1080, "height": 120})
        await pg.evaluate("() => app._hinweis(null)")
        # Empfängerwahl
        await pg.click("#btn-empfaenger"); await pg.wait_for_timeout(3500)
        await pg.screenshot(path=f"{B}/anl_empfaenger.jpg", type="jpeg", quality=80)
        await pg.click("button[data-etab=links]"); await pg.wait_for_timeout(800)
        await pg.screenshot(path=f"{B}/anl_links.jpg", type="jpeg", quality=80)
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        # Funkarten live (nur mit --funkarten; tagsüber aufnehmen, nachts sind die Bänder oft leer)
        if "--funkarten" not in sys.argv:
            await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1500); await b.close(); print("fertig"); return
        if 7 <= __import__("datetime").datetime.utcnow().hour < 16:   # FT8-Bild (14.074 kHz) nur tagsüber, nachts ist 20 m leer
            await funkart(pg, "ft8", "14.074", 35)
            await pg.locator("#morse").screenshot(path=f"{B}/anl_ft8.jpg", type="jpeg", quality=85)
        await funkart(pg, "rtty", 7646 if 7 <= __import__("datetime").datetime.utcnow().hour < 16 else 4583, 110)   # DWD; nachts DDK2 (sonst tools/rtty_bild.py)
        await pg.locator("#morse").screenshot(path=f"{B}/anl_rtty.jpg", type="jpeg", quality=85)
        await pg.evaluate("() => { const s = document.getElementById('auswertung-wahl'); s.value = 'morse'; s.dispatchEvent(new Event('change')); }")
        await pg.evaluate("app.trennen()"); await pg.wait_for_timeout(1500)
        await b.close()
    print("fertig")

asyncio.run(main())
