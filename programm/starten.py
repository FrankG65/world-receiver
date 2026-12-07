#!/usr/bin/env python3
"""Startprogramm des Weltempfängers für Windows (und jedes andere System) – macht dasselbe wie weltempfaenger_starten.sh:
Port prüfen, laufende Version erkennen und auf Wunsch ersetzen, Browser öffnen, Server starten.
Unter Windows aufgerufen von „Weltempfaenger starten.bat“ (eingebettetes Python im Ordner python\\).
Optionen: --kein-browser  --port 8081  --neu-starten  --einstellungen DATEI
Meldungen deutsch oder englisch je nach Systemsprache; erzwingen mit WELTEMPFAENGER_LANG=de bzw. =en.
"""
import json, locale, os, sys, threading, time, urllib.request, webbrowser

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)


def sprache():
    s = os.environ.get("WELTEMPFAENGER_LANG") or os.environ.get("LC_ALL") or os.environ.get("LANG") or ""
    if not s and os.name == "nt":
        try:
            import ctypes   # Windows: Sprache der Benutzeroberfläche (0x07 = Deutsch)
            s = "de" if (ctypes.windll.kernel32.GetUserDefaultUILanguage() & 0x3FF) == 0x07 else "en"
        except Exception:
            s = (locale.getlocale()[0] or "en")
    return "de" if s.lower().startswith(("de", "german")) else "en"


SPR = sprache()
os.environ["WELTEMPFAENGER_LANG"] = SPR


def m(de, en):
    return de if SPR == "de" else en


def info(port):
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/info", timeout=2) as r:
            d = json.loads(r.read().decode("utf-8"))
            return d if "passband" in d else None
    except Exception:
        return None


def beenden(pid):
    try:
        if os.name == "nt":
            import subprocess
            subprocess.run(["taskkill", "/PID", str(pid), "/F"], capture_output=True)
        else:
            import signal
            os.kill(pid, signal.SIGTERM)
    except Exception:
        pass


def main():
    port, browser, neu, einst = 8080, True, False, None
    a = sys.argv[1:]
    i = 0
    while i < len(a):
        if a[i] == "--kein-browser": browser = False
        elif a[i] == "--neu-starten": neu = True
        elif a[i] == "--port" and i + 1 < len(a): i += 1; port = a[i]
        elif a[i] == "--einstellungen" and i + 1 < len(a): i += 1; einst = a[i]
        else:
            print(m(f"Unbekannte Option: {a[i]}  (möglich: --kein-browser, --port NUMMER, --neu-starten)",
                    f"Unknown option: {a[i]}  (possible: --kein-browser [no browser], --port NUMBER, --neu-starten [restart])"))
            return 1
        i += 1
    if not str(port).isdigit():
        print(m(f"Ungültiger Port: „{port}“. Bitte eine Zahl angeben, z. B. --port 8081.", f'Invalid port: "{port}". Please give a number, e.g. --port 8081.'))
        return 1
    port = int(port)
    import server
    if not server.port_frei("127.0.0.1", port):
        d = info(port)
        print()
        if d is None:
            print(m(f"Port {port} ist von einem anderen Programm belegt (nicht vom Weltempfänger).", f"Port {port} is used by another program (not by Weltempfänger)."))
            print(m("Den Weltempfänger auf einem anderen Port starten, z. B. mit --port", "Start Weltempfänger on another port, e.g. with --port"), port + 1)
            return 2
        print(m(f"Der Weltempfänger läuft bereits auf Port {port} (http://localhost:{port}).", f"Weltempfänger (World Receiver) is already running on port {port} (http://localhost:{port})."))
        pid = d.get("pid")
        if neu: antwort = "j"
        elif sys.stdin and sys.stdin.isatty(): antwort = input(m("Laufende Version beenden und neu starten? (j/n) ", "Stop the running instance and restart? (y/n) ")).strip().lower()
        else: antwort = "n"
        if antwort in ("j", "ja", "y", "yes") and pid:
            print(m(f"Beende die laufende Version (Prozess {pid}) ...", f"Stopping the running instance (process {pid}) ..."))
            beenden(pid)
            for _ in range(20):
                if server.port_frei("127.0.0.1", port): break
                time.sleep(0.5)
            if not server.port_frei("127.0.0.1", port):
                print(m(f"Port {port} wird immer noch belegt. Bitte das alte Fenster schließen und erneut starten.", f"Port {port} is still in use. Please close the old window and start again."))
                return 2
            print(m("Alte Version beendet. Starte neu ...", "Old instance stopped. Restarting ..."))
        else:
            print(m(f"Nichts geändert. Die laufende Version ist weiter unter http://localhost:{port} erreichbar.", f"Nothing changed. The running instance is still available at http://localhost:{port}."))
            if browser: webbrowser.open(f"http://localhost:{port}")
            return 0
    if browser:
        threading.Timer(2.0, lambda: webbrowser.open(f"http://localhost:{port}")).start()
    sys.argv = [os.path.join(HIER, "server.py"), "--port", str(port)] + (["--einstellungen", einst] if einst else [])
    server.main()
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print(m("\nWeltempfänger beendet.", "\nWeltempfänger stopped."))
