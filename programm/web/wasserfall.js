// Spektrum, Wasserfall und Frequenzskala
"use strict";

class Wasserfall {
  constructor(opts) {
    this.cvSkala = document.getElementById("wf-skala");
    this.cvSpek = document.getElementById("spektrum");
    this.cvWf = document.getElementById("wasserfall");
    this.flaeche = document.getElementById("wf-flaeche");
    this.onTune = opts.onTune;          // (kHz)
    this.onView = opts.onView;          // (zoom, centerKhz)
    this.getState = opts.getState;      // () => {freq, lo, hi, step}
    this.getBands = opts.getBands;      // () => [{name, von, bis}]
    this.start = 0; this.span = 30e6; this.zoom = 0; this.bandbreite = 30e6;
    this.zoomMax = 14;
    this.minDb = -115; this.maxDb = -40;
    this.spek = null;
    this.labels = [];
    this.zeigeLabels = true;
    this.maus = null;
    this.palette = paletteTabelle("kiwi");
    this.cal = 0;
    this._resize();
    new ResizeObserver(() => this._resize()).observe(this.flaeche);
    this._maus();
    this._frame = this._frame.bind(this);
    requestAnimationFrame(this._frame);
  }

  setPalette(name) { this.palette = paletteTabelle(name); this.neuZeichnenSpaeter(); }

  _resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, Math.round(this.flaeche.clientWidth * dpr));
    for (const cv of [this.cvSkala, this.cvSpek, this.cvWf]) {
      const h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w; cv.height = h;
        if (cv === this.cvWf) this.neuZeichnenSpaeter();
      }
    }
    this.dpr = dpr;
  }

  leeren() {
    this.verlauf = [];
    const g = this.cvWf.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, this.cvWf.width, this.cvWf.height);
    this.spek = null;
  }

  // Neue Wasserfallzeile vom Server
  zeile(daten, startHz, spanHz, zoom, cal) {
    this.cal = cal || 0;
    const n = daten.length;
    const db = new Float32Array(n);
    for (let i = 0; i < n; i++) db[i] = daten[i] - 255 + this.cal;
    // Verlauf merken, damit bei Farb-, Kontrast- oder Ausschnittwechsel alles neu gezeichnet werden kann
    this.verlauf = this.verlauf || [];
    this.verlauf.unshift({ db, start: startHz, span: spanHz });
    const zh = Math.max(1, Math.round(2 * (this.dpr || 1)));
    const maxZeilen = Math.ceil(this.cvWf.height / zh) + 2;
    if (this.verlauf.length > maxZeilen) this.verlauf.length = maxZeilen;
    if (Math.abs(startHz - this.start) > 1 || Math.abs(spanHz - this.span) > 1) {
      this.start = startHz; this.span = spanHz; this.zoom = zoom;
      this.spek = null;
      this._autoSammeln = [];   // neuer Ausschnitt: Kontrast nach den ersten Zeilen automatisch anpassen
      this.neuZeichnen();
      if (this.onViewChanged) this.onViewChanged();
    } else {
      const W = this.cvWf.width, H = this.cvWf.height, g = this.cvWf.getContext("2d");
      g.drawImage(this.cvWf, 0, 0, W, H - zh, 0, zh, W, H - zh);
      const img = g.createImageData(W, 1);
      this._zeileMalen(img.data, this.verlauf[0], W);
      for (let y = 0; y < zh; y++) g.putImageData(img, 0, y);
    }
    // Automatischer Kontrast nach jedem Zoomwechsel: Bei hohem Zoom ist jeder Bildpunkt schmaler und das Rauschen
    // liegt viel tiefer – mit festen Grenzen bliebe das Bild fast schwarz. Boden = unteres Rauschen, Spitze = stärkste Signale.
    if (this._autoSammeln) {
      this._autoSammeln.push(db);
      if (this._autoSammeln.length >= 6) {
        const alle = Float32Array.from(this._autoSammeln.flatMap(z => Array.from(z))).sort();
        const q = p => alle[Math.min(alle.length - 1, Math.floor(p * alle.length))];
        let lo = Math.round(q(0.15) - 4), hi = Math.round(q(0.995) + 4);
        lo = Math.max(-140, Math.min(-60, lo)); hi = Math.max(lo + 25, Math.min(0, hi)); hi = Math.max(-80, hi);
        this.minDb = lo; this.maxDb = hi; this._autoSammeln = null;
        if (this.onKontrast) this.onKontrast(lo, hi);
        this.neuZeichnenSpaeter();
      }
    }
    // Spektrum glätten
    if (!this.spek || this.spek.length !== n) this.spek = Float32Array.from(db);
    else for (let i = 0; i < n; i++) this.spek[i] = this.spek[i] * 0.6 + db[i] * 0.4;
  }

  // Eine gespeicherte Zeile in Bildpunkte umrechnen (berücksichtigt, falls sie einen anderen Ausschnitt hatte)
  _zeileMalen(px, z, W) {
    const pal = this.palette;
    const lo = this.minDb, k = 255 / Math.max(1, this.maxDb - lo);
    const n = z.db.length;
    for (let x = 0; x < W; x++) {
      const f = this.start + x / W * this.span;
      const i = Math.floor((f - z.start) / z.span * n);
      let o = x * 4;
      if (i < 0 || i >= n) { px[o] = px[o + 1] = px[o + 2] = 0; px[o + 3] = 255; continue; }
      let v = Math.round((z.db[i] - lo) * k);
      v = v < 0 ? 0 : v > 255 ? 255 : v;
      px[o] = pal[v * 3]; px[o + 1] = pal[v * 3 + 1]; px[o + 2] = pal[v * 3 + 2]; px[o + 3] = 255;
    }
  }

  // Ganzen Wasserfall aus dem Verlauf neu zeichnen
  neuZeichnen() {
    const W = this.cvWf.width, H = this.cvWf.height, g = this.cvWf.getContext("2d");
    const zh = Math.max(1, Math.round(2 * (this.dpr || 1)));
    const img = g.createImageData(W, H);
    const zeile = new Uint8ClampedArray(W * 4);
    const v = this.verlauf || [];
    for (let r = 0; r * zh < H; r++) {
      if (r < v.length) this._zeileMalen(zeile, v[r], W);
      else { zeile.fill(0); for (let x = 3; x < zeile.length; x += 4) zeile[x] = 255; }
      for (let y = r * zh; y < Math.min(H, (r + 1) * zh); y++) img.data.set(zeile, y * W * 4);
    }
    g.putImageData(img, 0, 0);
  }

  neuZeichnenSpaeter() {
    if (this._nzt) return;
    this._nzt = requestAnimationFrame(() => { this._nzt = null; this.neuZeichnen(); });
  }

  fx(khz) { return (khz * 1000 - this.start) / this.span * this.cvSpek.width; }
  xf(x) { return (this.start + x / this.cvSpek.width * this.span) / 1000; }

  _frame() {
    this._zeichneSkala();
    this._zeichneSpektrum();
    requestAnimationFrame(this._frame);
  }

  _stil(name, fallback) {
    const v = getComputedStyle(document.body).getPropertyValue(name).trim();
    return v || fallback;
  }

  _zeichneSkala() {
    const cv = this.cvSkala, g = cv.getContext("2d"), W = cv.width, H = cv.height, d = this.dpr;
    g.fillStyle = this._stil("--skala-bg", "#111"); g.fillRect(0, 0, W, H);
    // Bänder hinterlegen
    const bands = this.getBands ? this.getBands() : [];
    for (const b of bands) {
      const x0 = this.fx(b.von), x1 = this.fx(b.bis);
      if (x1 < 0 || x0 > W) continue;
      g.fillStyle = b.art === "ham" ? "rgba(120,160,255,.22)" : "rgba(255,200,80,.20)";
      g.fillRect(x0, 0, Math.max(2, x1 - x0), H);
      if (x1 - x0 > 30 * d) {
        g.fillStyle = this._stil("--skala-text", "#ccc");
        g.font = `${10 * d}px sans-serif`;
        g.fillText(b.name, Math.max(x0, 0) + 3 * d, H - 3 * d);
      }
    }
    // Teilstriche
    const spanK = this.span / 1000;
    const ziel = W / (110 * d);
    let schritt = 1e-3;
    const stufen = [1, 2, 5];
    outer: for (let e = -2; e < 6; e++) for (const s of stufen) {
      const v = s * Math.pow(10, e);
      if (spanK / v <= ziel) { schritt = v; break outer; }
    }
    const a = Math.ceil(this.start / 1000 / schritt) * schritt;
    g.strokeStyle = this._stil("--skala-text", "#ccc"); g.fillStyle = g.strokeStyle;
    g.font = `${11 * d}px ${this._stil("--schrift-anz", "monospace")}`;
    g.lineWidth = 1;
    for (let f = a; f <= (this.start + this.span) / 1000 + 1e-9; f += schritt) {
      const x = Math.round(this.fx(f)) + .5;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 6 * d); g.stroke();
      const t = spanK > 3000 ? (f / 1000).toLocaleString(LOC(), { maximumFractionDigits: 3 }) + " MHz"
        : f.toLocaleString(LOC(), { maximumFractionDigits: schritt < 1 ? 2 : 0 });
      g.fillText(t, x + 3 * d, 15 * d);
    }
  }

  _zeichneSpektrum() {
    const cv = this.cvSpek, g = cv.getContext("2d"), W = cv.width, H = cv.height, d = this.dpr;
    g.fillStyle = this._stil("--wf-rand", "#000"); g.fillRect(0, 0, W, H);
    // Gitter
    g.strokeStyle = "rgba(128,128,128,.18)"; g.lineWidth = 1;
    const lo = this.minDb, hi = this.maxDb;
    for (let db = Math.ceil(lo / 10) * 10; db <= hi; db += 10) {
      const y = Math.round(H - (db - lo) / (hi - lo) * H) + .5;
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
    }
    const s = this.getState();
    // Durchlassbereich
    if (s) {
      const x0 = this.fx(s.freq + s.lo / 1000), x1 = this.fx(s.freq + s.hi / 1000);
      g.fillStyle = this._stil("--durchlass", "rgba(255,255,255,.15)");
      g.fillRect(x0, 0, Math.max(1, x1 - x0), H);
      g.strokeStyle = this._stil("--durchlass-rand", "#fff");
      g.strokeRect(x0 + .5, .5, Math.max(1, x1 - x0), H - 1);
    }
    // Kurve
    if (this.spek) {
      const n = this.spek.length;
      g.beginPath();
      for (let x = 0; x < W; x++) {
        const i = Math.min(n - 1, Math.floor(x * n / W));
        const y = H - (this.spek[i] - lo) / (hi - lo) * H;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.strokeStyle = this._stil("--spektrum-linie", "#7fd"); g.lineWidth = 1.2 * d; g.stroke();
      g.lineTo(W, H); g.lineTo(0, H); g.closePath();
      g.fillStyle = this._stil("--spektrum-fuell", "rgba(0,200,150,.2)"); g.fill();
    }
    // Abstimmlinie
    if (s) {
      const x = Math.round(this.fx(s.freq)) + .5;
      g.strokeStyle = this._stil("--abstimm-linie", "#f44"); g.lineWidth = 1.5 * d;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
    }
    // aufgezogener Bereich (Umschalt + Ziehen)
    if (this.auswahl) {
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(this.auswahl.x0, 0, this.auswahl.x1 - this.auswahl.x0, H);
      g.strokeStyle = "rgba(255,255,255,.8)"; g.strokeRect(this.auswahl.x0 + .5, .5, this.auswahl.x1 - this.auswahl.x0, H - 1);
    }
    // Senderbeschriftung
    if (this.zeigeLabels && this.labels.length && this.span <= 2.1e6) this._zeichneLabels(g, W, H, d);
    // Mausposition
    if (this.maus && this.maus.x !== undefined) {
      const f = this.xf(this.maus.x * d);
      g.fillStyle = this._stil("--label-bg", "rgba(0,0,0,.6)");
      const t = f.toLocaleString(LOC(), { minimumFractionDigits: 1, maximumFractionDigits: this.span < 50e3 ? 2 : 1 }) + " kHz";
      g.font = `${12 * d}px ${this._stil("--schrift-anz", "monospace")}`;
      const tw = g.measureText(t).width + 8 * d;
      let tx = this.maus.x * d + 8 * d; if (tx + tw > W) tx = this.maus.x * d - tw - 8 * d;
      g.fillRect(tx, H - 22 * d, tw, 18 * d);
      g.fillStyle = this._stil("--label-text", "#ffe08a");
      g.fillText(t, tx + 4 * d, H - 9 * d);
      g.strokeStyle = "rgba(255,255,255,.35)"; g.setLineDash([3 * d, 3 * d]);
      g.beginPath(); g.moveTo(this.maus.x * d + .5, 0); g.lineTo(this.maus.x * d + .5, H); g.stroke(); g.setLineDash([]);
    }
  }

  _zeichneLabels(g, W, H, d) {
    g.font = `${11 * d}px ${this._stil("--schrift", "sans-serif")}`;
    const belegt = [];
    let weitere = 0;
    const sorted = [...this.labels].sort((a, b) => a.khz - b.khz);
    for (const l of sorted) {
      const x = this.fx(l.khz);
      if (x < 0 || x > W) continue;
      const t = l.station.length > 22 ? l.station.slice(0, 21) + "…" : l.station;
      const tw = g.measureText(t).width + 6 * d;
      let reihe = 0;
      while (reihe < 4 && belegt.some(b => b.r === reihe && x < b.x1 + 4 * d && x + tw > b.x0)) reihe++;
      if (reihe >= 4) { weitere++; continue; }
      belegt.push({ r: reihe, x0: x, x1: x + tw });
      const y = 4 * d + reihe * 16 * d;
      g.fillStyle = this._stil("--label-bg", "rgba(0,0,0,.65)");
      g.fillRect(x, y, tw, 14 * d);
      g.fillStyle = this._stil("--label-text", "#ffe08a");
      g.fillText(t, x + 3 * d, y + 11 * d);
      g.fillRect(x, y, 1 * d, 14 * d);
    }
    // zu viele Sender für die vier Zeilen: Hinweis statt Gedränge
    if (weitere) {
      const t = tr(`+${weitere} weitere – zum Einzeln-Anzeigen hineinzoomen (Mausrad)`);
      const tw = g.measureText(t).width + 8 * d;
      g.fillStyle = this._stil("--label-bg", "rgba(0,0,0,.65)"); g.fillRect(W - tw - 4 * d, 4 * d + 4 * 16 * d, tw, 14 * d);
      g.fillStyle = this._stil("--label-text", "#ffe08a"); g.fillText(t, W - tw, 4 * d + 4 * 16 * d + 11 * d);
    }
  }

  // ---------------------------------------------------------- Maus (Version 1.5.4)
  // Klicken: abstimmen · Doppelklick: auf das Signal einzoomen und genau abstimmen · Mausrad: zoomen um die Mausposition
  // Umschalt + Mausrad: abstimmen in Schrittweite · Strg + Mausrad: fein abstimmen (10 Hz)
  // Ziehen: Ausschnitt verschieben · Umschalt + Ziehen: Bereich aufziehen und dorthin zoomen · Abstimmstrich ziehen: fein abstimmen
  _raster() {   // Abstimm-Raster beim Ziehen des Abstimmstrichs, passend zur Zoomstufe (kHz)
    const s = this.span;
    return s <= 6e3 ? 0.01 : s <= 60e3 ? 0.05 : s <= 600e3 ? 0.1 : s <= 3e6 ? 1 : 5;
  }
  _maus() {
    const el = this.flaeche;
    let unten = null;
    const pos = e => { const r = this.cvSpek.getBoundingClientRect(); return e.clientX - r.left; };
    const nahAmStrich = x => { const s = this.getState(); return s && Math.abs(this.fx(s.freq) - x * this.dpr) <= 6 * this.dpr; };
    el.addEventListener("mousemove", e => {
      const x = pos(e);
      this.maus = { x };
      el.style.cursor = unten && unten.art === "strich" ? "ew-resize" : unten && unten.art === "bereich" ? "col-resize"
        : nahAmStrich(x) ? "ew-resize" : e.shiftKey ? "col-resize" : "crosshair";
      if (!unten) return;
      const dx = (x - unten.x) * this.dpr;
      if (Math.abs(dx) > 4 * this.dpr) unten.gezogen = true;
      if (!unten.gezogen) return;
      if (unten.art === "strich") {
        const r = this._raster(), f = Math.round(this.xf(x * this.dpr) / r) * r;
        const now = performance.now();
        if (now - (unten.t || 0) > 60) { unten.t = now; this.onTune(Math.round(f * 1000) / 1000); }
      } else if (unten.art === "bereich") {
        this.auswahl = { x0: Math.min(unten.x, x) * this.dpr, x1: Math.max(unten.x, x) * this.dpr };
      } else {
        const df = -dx / this.cvSpek.width * this.span / 1000;
        const now = performance.now();
        if (now - (unten.t || 0) > 120) { unten.t = now; this.onView(this.zoom, unten.mitte + df); }
      }
    });
    el.addEventListener("mouseleave", () => { this.maus = null; });
    el.addEventListener("mousedown", e => {
      if (e.button !== 0) return;
      e.preventDefault();                       // beim Ziehen keinen Text auf der Seite markieren
      document.body.classList.add("zieht");
      const x = pos(e);
      unten = { x, mitte: (this.start + this.span / 2) / 1000, gezogen: false,
                art: nahAmStrich(x) ? "strich" : e.shiftKey ? "bereich" : "verschieben" };
    });
    window.addEventListener("mouseup", e => {
      if (!unten) return;
      const u = unten; unten = null;
      document.body.classList.remove("zieht");
      if (u.gezogen) { const s = getSelection(); if (s && !s.isCollapsed && !s.anchorNode?.parentElement?.closest(".morse-text, .klartext-text")) s.removeAllRanges(); }
      if (u.art === "bereich" && u.gezogen && this.auswahl) {
        // aufgezogenen Bereich bildschirmfüllend zeigen
        const a = this.xf(this.auswahl.x0), b = this.xf(this.auswahl.x1);
        this.auswahl = null;
        const z = Math.max(0, Math.min(this.zoomMax, Math.floor(Math.log2(this.bandbreite / Math.max(1, (b - a) * 1000)))));
        this.onView(z, (a + b) / 2);
        return;
      }
      this.auswahl = null;
      if (!u.gezogen && e.target.closest && e.target.closest("#wf-flaeche")) {
        clearTimeout(this._klickTimer);
        const x = pos(e);
        // kurz warten: ein Doppelklick soll nicht vorher noch einfach abstimmen
        this._klickTimer = setTimeout(() => {
          let f = this.xf(x * this.dpr);
          const st = this.getState();
          const schritt = st ? st.step : 1;
          if (st && (st.mode === "am" || st.mode === "sam") && schritt >= 1 && schritt <= 10) f = Math.round(f / schritt) * schritt;
          else f = Math.round(f * 100) / 100;
          this.onTune(f);
        }, 230);
      }
    });
    el.addEventListener("dblclick", e => {
      clearTimeout(this._klickTimer);
      const x = pos(e) * this.dpr;
      // stärkstes Signal im Umkreis von ±12 Bildpunkten suchen
      let f = this.xf(x);
      if (this.spek) {
        const n = this.spek.length, W = this.cvSpek.width, r = 12 * this.dpr;
        let best = -1e9, bx = x;
        for (let xx = Math.max(0, x - r); xx <= Math.min(W - 1, x + r); xx++) {
          const v = this.spek[Math.min(n - 1, Math.floor(xx * n / W))];
          if (v > best) { best = v; bx = xx; }
        }
        f = this.xf(bx);
      }
      const st = this.getState();
      // genau auf das Signal: in CW/AM mittig; in LSB/USB so, dass ein Morseträger mit ca. 700 Hz zu hören ist
      let ziel = f;
      if (st && st.mode === "lsb") ziel = f + 0.7; else if (st && st.mode === "usb") ziel = f - 0.7;
      ziel = Math.round(ziel * 100) / 100;
      this.onTune(ziel);
      this.onView(Math.min(this.zoomMax, this.zoom + 3), f);
    });
    let radZeit = 0;
    el.addEventListener("wheel", e => {
      e.preventDefault();
      const st = this.getState();
      // Chrome meldet Umschalt + Mausrad als waagerechte Bewegung (deltaX) – beide Richtungen berücksichtigen
      const delta = e.deltaY || e.deltaX;
      if (!delta) return;
      if (e.shiftKey || e.ctrlKey) {
        if (!st) return;
        const schritt = e.ctrlKey ? 0.01 : st.step;
        this.onTune(Math.round((st.freq + (delta < 0 ? 1 : -1) * schritt) * 1000) / 1000);
        return;
      }
      const now = performance.now();
      if (now - radZeit < 180) return;   // ein Rastschritt pro Bewegung, sonst springt der Zoom zu weit
      radZeit = now;
      this.zoomUm(this.zoom + (delta < 0 ? 1 : -1), this.xf(pos(e) * this.dpr));
    }, { passive: false });
  }

  zoomUm(z, khzUnterMaus) {
    z = Math.max(0, Math.min(this.zoomMax, z));
    const altSpan = this.span, neuSpan = this.bandbreite / Math.pow(2, z);
    // Frequenz unter der Maus soll an gleicher Stelle bleiben
    const anteil = (khzUnterMaus * 1000 - this.start) / altSpan;
    const neuStart = khzUnterMaus * 1000 - anteil * neuSpan;
    this.onView(z, (neuStart + neuSpan / 2) / 1000);
  }
}
