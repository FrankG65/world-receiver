#!/usr/bin/env python3
"""Kleiner Webserver für die Projekt-Website (doku/website) ohne Browser-Zwischenspeicher.
Wird von website_starten.sh aufgerufen. Optionen: --port N, --ohne-browser, --neu-starten
"""
import argparse, errno, http.server, os, socketserver, subprocess, sys, threading, urllib.request

KENNUNG = "Weltempfaenger-Doku"
ap = argparse.ArgumentParser()
ap.add_argument("--port", type=int, default=8070)
ap.add_argument("--ohne-browser", action="store_true")
ap.add_argument("--neu-starten", action="store_true")
a = ap.parse_args()
ORDNER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "doku", "website")
URL = f"http://localhost:{a.port}"
_spr = os.environ.get("WELTEMPFAENGER_LANG") or ("de" if os.name == "nt" and __import__("locale").getlocale()[0] and __import__("locale").getlocale()[0].lower().startswith(("de", "german")) else "") or os.environ.get("LC_ALL") or os.environ.get("LC_MESSAGES") or os.environ.get("LANG") or "en"
DE = _spr.startswith("de")
def m(de, en):   # Meldung in der Systemsprache
    return de if DE else en


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *x, **k):
        super().__init__(*x, directory=ORDNER, **k)
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        self.send_header("X-Weltempfaenger", KENNUNG)
        super().end_headers()
    def log_message(self, *x):
        pass
    def do_POST(self):          # „Beenden“-Wunsch eines neu gestarteten Fensters
        if self.path == "/__beenden":
            self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
            threading.Thread(target=server.shutdown, daemon=True).start()
        else:
            self.send_response(404); self.end_headers()


def eigene_website_laeuft():
    try:
        with urllib.request.urlopen(URL + "/", timeout=2) as r:
            return r.headers.get("X-Weltempfaenger") == KENNUNG
    except Exception:
        return False


def browser():
    if not a.ohne_browser:
        import webbrowser   # Linux: xdg-open, Windows: Standardbrowser
        try: webbrowser.open(URL + ("/" if DE else "/en/"))
        except Exception: pass


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True
    def handle_error(self, request, client_address):   # Browser bricht Ladevorgang ab → kein Traceback
        if isinstance(sys.exc_info()[1], (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)): return
        super().handle_error(request, client_address)


try:
    server = Server(("127.0.0.1", a.port), H)
except OSError as e:
    if e.errno != errno.EADDRINUSE: raise
    if eigene_website_laeuft():
        print(m(f"Die Projekt-Website läuft bereits: {URL}", f"The project website is already running: {URL}"))
        antwort = "j" if a.neu_starten else (input(m("Laufende Website beenden und neu starten? (j/n) ", "Stop the running website and restart? (y/n) ")).strip().lower() if sys.stdin.isatty() else "n")
        if antwort in ("j", "ja", "y", "yes"):
            try: urllib.request.urlopen(urllib.request.Request(URL + "/__beenden", method="POST"), timeout=3)
            except Exception: pass
            import time
            for _ in range(20):
                time.sleep(0.25)
                try: server = Server(("127.0.0.1", a.port), H); break
                except OSError: server = None
            if not server:
                print(m("Die alte Website ließ sich nicht beenden. Bitte ihr Terminalfenster mit Strg+C schließen.", "The old website could not be stopped. Please close its terminal window with Ctrl+C.")); sys.exit(2)
            print(m("Alte Website beendet.", "Old website stopped."))
        else:
            print(m("Nichts geändert – die laufende Website wird im Browser geöffnet.", "Nothing changed – opening the running website in the browser.")); browser(); sys.exit(0)
    else:
        print(m(f"Port {a.port} ist von einem anderen Programm belegt.", f"Port {a.port} is used by another program."))
        print(m('Auf einem anderen Port starten:', 'Start on another port:') + f'  cd "{os.path.dirname(os.path.dirname(os.path.abspath(__file__)))}" && ./website_starten.sh --port {a.port + 1}')
        sys.exit(2)

print(m(f"Website läuft: {URL} – dieses Fenster offen lassen. Beenden mit Strg+C.", f"Website running: {URL}{'/en/' if not DE else ''} – keep this window open. Stop with Ctrl+C."), flush=True)
browser()
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
    print(m("\nWebsite beendet.", "\nWebsite stopped."))
