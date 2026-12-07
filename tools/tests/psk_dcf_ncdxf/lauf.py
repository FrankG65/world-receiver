"""Hilfsfunktionen: Testseite in Chrome öffnen und einen Dekoder mit Ton füttern."""
import sys, wave, json
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright

HIER = Path(__file__).resolve().parent
SEITE = (HIER / "testseite.html").as_uri()


class Browser:
    def __enter__(self):
        self.pw = sync_playwright().start()
        self.br = self.pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--allow-file-access-from-files"])
        self.page = self.br.new_page()
        self.fehler = []
        self.page.on("pageerror", lambda e: self.fehler.append(str(e)))
        self.page.on("console", lambda m: self.fehler.append(m.text) if m.type == "error" else None)
        self.page.goto(SEITE)
        return self

    def lauf(self, **cfg):
        return self.page.evaluate("cfg => window.laufen(cfg)", cfg)

    def __exit__(self, *a):
        self.br.close(); self.pw.stop()


def wav_lesen(pfad):
    with wave.open(str(pfad)) as w:
        rate = w.getframerate(); n = w.getnframes(); ch = w.getnchannels()
        d = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float64) / 32768
        if ch > 1: d = d.reshape(-1, ch)[:, 0]
    return d, rate
