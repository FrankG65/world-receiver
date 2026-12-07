// Weltempfänger – Hauptprogramm der Oberfläche
"use strict";

// ------------------------------------------------------------------ Bänder
const BAENDER = [
  // Rundfunk
  { name: "LW", von: 148.5, bis: 283.5, mitte: 183, modus: "am", schritt: 9, art: "rf" },
  { name: "MW", von: 526.5, bis: 1606.5, mitte: 1000, modus: "am", schritt: 9, art: "rf" },
  { name: "120 m", von: 2300, bis: 2495, mitte: 2400, modus: "am", schritt: 5, art: "rf" },
  { name: "90 m", von: 3200, bis: 3400, mitte: 3300, modus: "am", schritt: 5, art: "rf" },
  { name: "75 m", von: 3900, bis: 4000, mitte: 3950, modus: "am", schritt: 5, art: "rf" },
  { name: "60 m", von: 4750, bis: 5060, mitte: 4900, modus: "am", schritt: 5, art: "rf" },
  { name: "49 m", von: 5900, bis: 6200, mitte: 6050, modus: "am", schritt: 5, art: "rf" },
  { name: "41 m", von: 7200, bis: 7450, mitte: 7300, modus: "am", schritt: 5, art: "rf" },
  { name: "31 m", von: 9400, bis: 9900, mitte: 9650, modus: "am", schritt: 5, art: "rf" },
  { name: "25 m", von: 11600, bis: 12100, mitte: 11850, modus: "am", schritt: 5, art: "rf" },
  { name: "22 m", von: 13570, bis: 13870, mitte: 13700, modus: "am", schritt: 5, art: "rf" },
  { name: "19 m", von: 15100, bis: 15800, mitte: 15400, modus: "am", schritt: 5, art: "rf" },
  { name: "16 m", von: 17480, bis: 17900, mitte: 17650, modus: "am", schritt: 5, art: "rf" },
  { name: "15 m", von: 18900, bis: 19020, mitte: 18960, modus: "am", schritt: 5, art: "rf" },
  { name: "13 m", von: 21450, bis: 21850, mitte: 21600, modus: "am", schritt: 5, art: "rf" },
  { name: "11 m", von: 25670, bis: 26100, mitte: 25800, modus: "am", schritt: 5, art: "rf" },
  // Amateurfunk
  { name: "160 m", von: 1810, bis: 2000, mitte: 1850, modus: "lsb", schritt: 0.1, art: "ham" },
  { name: "80 m", von: 3500, bis: 3800, mitte: 3700, modus: "lsb", schritt: 0.1, art: "ham" },
  { name: "60 m ", von: 5351.5, bis: 5366.5, mitte: 5357, modus: "usb", schritt: 0.1, art: "ham" },
  { name: "40 m", von: 7000, bis: 7200, mitte: 7150, modus: "lsb", schritt: 0.1, art: "ham" },
  { name: "30 m", von: 10100, bis: 10150, mitte: 10120, modus: "cw", schritt: 0.1, art: "ham" },
  { name: "20 m", von: 14000, bis: 14350, mitte: 14200, modus: "usb", schritt: 0.1, art: "ham" },
  { name: "17 m", von: 18068, bis: 18168, mitte: 18130, modus: "usb", schritt: 0.1, art: "ham" },
  { name: "15 m ", von: 21000, bis: 21450, mitte: 21250, modus: "usb", schritt: 0.1, art: "ham" },
  { name: "12 m", von: 24890, bis: 24990, mitte: 24950, modus: "usb", schritt: 0.1, art: "ham" },
  { name: "10 m", von: 28000, bis: 29700, mitte: 28500, modus: "usb", schritt: 0.1, art: "ham" },
];
const DIENSTE = [
  { name: "DCF77", freq: 77.5, modus: "cw", schritt: 0.01, info: "Zeitzeichensender Mainflingen bei Frankfurt, 77,5 kHz. Jede Sekunde ein kurzes Absenken des Trägers, in der 59. Sekunde Pause." },
  { name: "WWV", freq: 10000, modus: "am", schritt: 1, info: "Zeitzeichen aus Fort Collins (USA), 10 MHz. Ansage der UTC-Zeit jede Minute." },
  { name: "CHU", freq: 7850, modus: "usb", schritt: 0.1, info: "Zeitzeichen aus Ottawa (Kanada), 7850 kHz, mit Zeitansage auf Englisch und Französisch." },
  { name: "RWM", freq: 9996, modus: "usb", schritt: 0.1, info: "Russisches Zeitzeichen aus Moskau, 9996 kHz, Morse-Sekundenimpulse." },
  { name: "Seewetter", freq: 6180, modus: "am", schritt: 1, info: "DWD-Seewetterbericht (Sprache) aus Pinneberg, 6180 kHz. Laut EiBi im Winter 06:00, 12:00, 16:00 und 20:00 UTC (je 30 min), also 07, 13, 17 und 21 Uhr deutscher Zeit." },
  { name: "DWD RTTY", freq: 11039, modus: "usb", schritt: 0.1, info: "Seewetter als Funkfernschreiben (RTTY, 50 Baud) des DWD, 11039 kHz. Klingt wie ein schnelles Zwitschern." },
  { name: "Wetterfax", freq: 7878.1, modus: "usb", schritt: 0.1, info: "DWD-Wetterkarten als Funkfax (DDK3, 7880 kHz). Klingt wie ein gleichmäßiges Schaben." },
  { name: "NAVTEX", freq: 516.3, modus: "usb", schritt: 0.1, info: "Seewarnungen als Fernschreiben auf 518 kHz (hier 1,7 kHz tiefer in USB eingestellt, damit der Ton hörbar ist)." },
  { name: "CB K9", freq: 27065, modus: "am", schritt: 10, info: "CB-Funk Kanal 9 (Notrufkanal), 27,065 MHz. In Deutschland AM und FM erlaubt." },
];

const MODI = {
  am:   { name: "AM",  min: 2000, max: 12000, std: 9800, art: "sym" },
  sam:  { name: "SAM", min: 2000, max: 12000, std: 9800, art: "sym" },
  lsb:  { name: "LSB", min: 1200, max: 4000, std: 2700, art: "lsb" },
  usb:  { name: "USB", min: 1200, max: 4000, std: 2700, art: "usb" },
  cw:   { name: "CW",  min: 100,  max: 1500, std: 500,  art: "cw" },
  nbfm: { name: "FM",  min: 6000, max: 16000, std: 12000, art: "sym" },
};

// ------------------------------------------------------------------ Hilfsfunktionen
const $ = id => document.getElementById(id);
function fmtKhz(f, nachkomma = 2) { return f.toLocaleString(LOC(), { minimumFractionDigits: nachkomma, maximumFractionDigits: nachkomma }); }
function fmtBw(hz) { return hz >= 1000 ? (hz / 1000).toLocaleString(LOC(), { maximumFractionDigits: 1 }) + " kHz" : hz + " Hz"; }
function bandVon(f) { return BAENDER.find(b => f >= b.von && f <= b.bis); }
function bandName(f) {
  const b = bandVon(f);
  if (b) return (b.art === "ham" ? "AFU " : "") + b.name.trim();
  if (f < 30) return "VLF"; if (f < 148.5) return "LF"; if (f < 526.5) return "LW/NDB";
  if (f < 1606.5) return "MW"; if (f < 3000) return "Grenzwelle"; return "KW";
}

// ------------------------------------------------------------------ Ton
class Ton {
  constructor() {
    this.ctx = null; this.gain = null; this.next = 0; this.rate = 12000;
    this.lautstaerke = 0.7; this.stumm = false; this.sperre = false;
    this.aufnahme = null;
  }
  start() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.gain = this.ctx.createGain();
    this.gain.connect(this.ctx.destination);
    this._setzen();
  }
  _setzen() {
    if (!this.gain) return;
    const v = this.stumm || this.sperre ? 0 : this.lautstaerke * this.lautstaerke * 1.5;
    this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
  }
  setLautstaerke(v) { this.lautstaerke = v; this._setzen(); }
  setStumm(s) { this.stumm = s; this._setzen(); }
  setSperre(s) { if (s !== this.sperre) { this.sperre = s; this._setzen(); } }
  daten(pcmBE) {
    const n = pcmBE.byteLength >> 1;
    const dv = new DataView(pcmBE.buffer, pcmBE.byteOffset, pcmBE.byteLength);
    const f = new Float32Array(n);
    for (let i = 0; i < n; i++) f[i] = dv.getInt16(i * 2, false) / 32768;
    if (this.aufnahme) {
      const i16 = new Int16Array(n);
      for (let i = 0; i < n; i++) i16[i] = dv.getInt16(i * 2, false);
      this.aufnahme.teile.push(i16); this.aufnahme.n += n;
    }
    if (!this.ctx || this.ctx.state !== "running") return f;
    const buf = this.ctx.createBuffer(1, n, this.rate);
    buf.copyToChannel(f, 0);
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.connect(this.gain);
    const jetzt = this.ctx.currentTime;
    if (this.next < jetzt + 0.05 || this.next > jetzt + 1.0) this.next = jetzt + 0.25;
    src.start(this.next);
    this.next += n / this.rate;
    return f;
  }
  aufnahmeStart() { this.aufnahme = { teile: [], n: 0, t0: Date.now() }; }
  aufnahmeStop() {
    const a = this.aufnahme; this.aufnahme = null;
    if (!a || !a.n) return null;
    const rate = Math.round(this.rate);
    const buf = new ArrayBuffer(44 + a.n * 2), dv = new DataView(buf);
    const s = (o, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); };
    s(0, "RIFF"); dv.setUint32(4, 36 + a.n * 2, true); s(8, "WAVE"); s(12, "fmt ");
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    s(36, "data"); dv.setUint32(40, a.n * 2, true);
    let o = 44;
    for (const t of a.teile) for (let i = 0; i < t.length; i++, o += 2) dv.setInt16(o, t[i], true);
    return new Blob([buf], { type: "audio/wav" });
  }
}

// ------------------------------------------------------------------ App
class App {
  constructor() {
    this.einst = null;
    this.ws = null;
    this.verbunden = false;
    this.empf = null;
    this.st = { freq: 6070, mode: "am", lo: -4900, hi: 4900, step: 5 };
    this.bw = {};            // Bandbreite je Modus in Hz
    this.rssi = -127; this.rssiAnz = -127;
    this.ton = new Ton();
    this.eingabe = "";
    this.speicherTimer = null;
    this.tuneTimer = null;
    this.letzterTune = 0;
    this.inaktivMin = null;
    this.letzteAktion = Date.now();
  }

  async start() {
    this._woerterbuecherLaden();
    try { this.einst = await (await fetch("/api/einstellungen")).json(); }
    catch (e) { this.einst = { standort: { name: "Deutschland (Mitte)", lat: 51.16, lon: 10.45 }, hover_hilfe: true, design: "profi", lautstaerke: 70, favoriten: [], speicher: [] }; }
    for (const m in MODI) this.bw[m] = MODI[m].std;
    if (this.einst.letzte_frequenz) { this.st.freq = this.einst.letzte_frequenz.freq; this.st.mode = this.einst.letzte_frequenz.mode || "am"; }
    if (this.einst.bandbreiten) Object.assign(this.bw, this.einst.bandbreiten);
    this._passband();
    this.wf = new Wasserfall({
      onTune: f => this.tune(f),
      onView: (z, c) => this.ansicht(z, c),
      getState: () => this.verbunden ? this.st : null,
      getBands: () => BAENDER,
    });
    this.wf.onViewChanged = () => {
      // Manche Empfänger melden Zoom 14, liefern aber höchstens weniger (z. B. 11 bei 8 Kanälen): echte Grenze übernehmen
      if (this._zoomAngefragt > this.wf.zoom && this.wf.zoom >= 8 && this.wf.zoom < this.wf.zoomMax) this.wf.zoomMax = this.wf.zoom;
      this._wfBereich(); this._labelsLaden();
    };
    this.wahl = new Empfaengerwahl(this);
    this._morseInit();
    this._funkInit();
    this._designs();
    for (const id of ["design-wahl", "schritt", "wf-tempo", "auswertung-wahl", "funk-sender"]) new Auswahl($(id));
    this._tooltips();
    this._bedienung();
    this._tastatur();
    this._baender();
    this._speicherZeigen();
    this._uhren();
    this._verbindungHalten();
    this._markierenBegrenzen();
    this._frequenzAnzeige();
    this._modusAnzeige();
    this._smeterSchleife();
    $("lautstaerke").value = this.einst.lautstaerke ?? 70; this._lautstaerke();
    this._wsVerbinden();
    if (this.einst.letzter_empfaenger) this._empfAnzeige(this.einst.letzter_empfaenger, false);
    this._jetztLaden();
    setInterval(() => this._jetztLaden(), 60000);
    setInterval(() => { if (this.verbunden && ["cw", "lsb", "usb"].includes(this.st.mode)) this._spotsLaden(); }, 60000);
    setInterval(() => this._labelsLaden(true), 300000);
    spracheBeiWechsel(() => this._spracheWechsel());
    this.meldung("Bereit. Mit „⏻ Verbinden“ zum zuletzt genutzten Empfänger verbinden oder unter „📡 Empfänger“ einen auswählen. F1 öffnet die Anleitung.");
  }

  // ---------------------------------------------------------------- Einstellungen
  speichern() {
    this._ungespeichert = true;
    if (!this._pagehide) {
      this._pagehide = true;
      window.addEventListener("pagehide", () => {
        if (this._ungespeichert) navigator.sendBeacon("/api/einstellungen", new Blob([JSON.stringify(this.einst)], { type: "application/json" }));
      });
    }
    clearTimeout(this.speicherTimer);
    this.speicherTimer = setTimeout(() => {
      this._ungespeichert = false;
      fetch("/api/einstellungen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(this.einst) }).catch(() => {});
    }, 800);
  }
  favorit(key) {
    const f = new Set(this.einst.favoriten || []);
    f.has(key) ? f.delete(key) : f.add(key);
    this.einst.favoriten = [...f]; this.speichern();
  }

  // ---------------------------------------------------------------- Server-Verbindung
  _wsVerbinden() {
    const ws = new WebSocket(`ws://${location.host}/ws`);
    ws.binaryType = "arraybuffer";
    this.ws = ws;
    ws.onmessage = e => {
      if (typeof e.data === "string") {
        const o = JSON.parse(e.data);
        if (o.type === "digi" || o.type === "drm") { if (this.funkDek && this.funkDek.serverDaten) this.funkDek.serverDaten(o); }
        else this._status(o);
      }
      else this._binaer(e.data);
    };
    ws.onclose = () => {
      if (this.ws !== ws || this._uebernommen) return;
      this._getrennt();
      this.meldung("Verbindung zum Weltempfänger-Programm unterbrochen. Läuft weltempfaenger_starten.sh noch? Neuer Versuch in 3 Sekunden …", true, this._grundInfo({ art: "programm" }, null));
      setTimeout(() => this._wsVerbinden(), 3000);
    };
    ws.onopen = () => {
      if (!this.verbunden) this.meldung("Programm bereit.");
      // Programm war kurz weg (z. B. neu gestartet): wieder mit dem Empfänger verbinden, falls vorher verbunden
      if (this._sollVerbunden && this.empf) setTimeout(() => { if (this._sollVerbunden && !this.verbunden) this.verbinden(this.empf, true); }, 1500);
    };
  }
  _senden(obj) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(obj)); }

  _binaer(buf) {
    const u8 = new Uint8Array(buf);
    if (u8[0] === 1) {
      const dv = new DataView(buf);
      this.rssi = dv.getFloat32(1, true);
      const f = this.ton.daten(new Uint8Array(buf, 5));
      if (this.funkDek) {
        try { this.funkDek.audio(f, this.ton.rate); if (this.funkDek.pegel) this.funkDek.pegel(this.rssi, f.length / this.ton.rate * 1000); }
        catch (err) { console.error("Dekoder", err); }
      } else if (this.morse.an) {
        const m = this.st.mode;
        if (m === "cw" || m === "usb" || m === "lsb") this.morse.audio(f, this.ton.rate);
        else if (m === "am" || m === "sam") this.morse.pegel(this.rssi, f.length / this.ton.rate * 1000);
      }
      const sq = +$("rauschsperre").value;
      this.ton.setSperre(sq > 0 && this.rssi < this._sqSchwelle());
    } else if (u8[0] === 2) {
      const dv = new DataView(buf);
      const zoom = dv.getUint8(1), start = dv.getFloat64(2, true), span = dv.getFloat64(10, true), cal = dv.getInt16(18, true);
      this.wf.zeile(new Uint8Array(buf, 20), start, span, zoom, cal);
    }
  }
  _sqSchwelle() { return -127 + (+$("rauschsperre").value) * 1.5; }

  _status(s) {
    switch (s.event) {
      case "connecting":
        $("led").className = "led warte";
        this.meldung(`Verbinde mit ${s.name || s.host} …`);
        break;
      case "connected":
        this.verbunden = true;
        this._kontakt = true;
        $("led").className = "led an";
        $("btn-verbinden").textContent = "⏻ Trennen";
        $("btn-verbinden").classList.add("aktiv");
        $("wf-hinweis").classList.add("versteckt");
        this.ton.rate = s.sample_rate || s.audio_rate || 12000;
        this.wf.bandbreite = s.bandwidth || 30e6;
        if (s.zoom_max) this.wf.zoomMax = s.zoom_max;   // höchste Zoomstufe dieses Empfängers (z. B. 11 bei 8 Kanälen)
        this.meldung(`Verbunden mit ${this.empf ? this.empf.name : s.host}. Viel Spaß beim Hören!`);
        if (this._versuche) this.meldung(`Wieder verbunden mit ${this.empf ? this.empf.name : s.host} (nach ${this._versuche} Versuch${this._versuche > 1 ? "en" : ""}).`);
        // Versuchszähler erst zurücksetzen, wenn die Verbindung 30 s gehalten hat (sonst zählt jeder Kurzkontakt als „Versuch 1“)
        clearTimeout(this._stabilTimer);
        this._stabilTimer = setTimeout(() => { if (this.verbunden) this._versuche = 0; }, 30000);
        this._ausweichListe = null;
        this.letzteAktion = Date.now();
        if (!this._ausweichVersucht || this._sollVerbunden) { if (!this._ausweichHinweis) this._hinweis(null); }
        this.tune(this.st.freq, true);
        this._agc();
        this.ansicht(this._startZoom(), this.st.freq);
        this._morseNeu();
        break;
      case "info":
        if (s.inactivity_timeout_mins !== undefined) this.inaktivMin = +s.inactivity_timeout_mins;
        if (s.ip_limit_mins) this.meldung(`Hinweis: Dieser Empfänger erlaubt pro Tag ${s.ip_limit_mins} Minuten Hörzeit.`);
        this._belegung();
        break;
      case "error":
      case "closed":
        this._getrennt();
        $("led").className = "led fehler";
        this.meldung(s.text, true, this._grundInfo(s, this.empf));
        this._nachTrennung(s);
        break;
      case "disconnected":
        this._getrennt();
        this.meldung("Verbindung getrennt. Der Platz am Empfänger ist wieder frei.");
        break;
      case "taken":
        this._sollVerbunden = false;
        this._uebernommen = true;   // nicht automatisch zurückholen, sonst „Ping-Pong“ zwischen zwei Fenstern
        this._getrennt();
        $("wf-hinweis").textContent = "Dieses Fenster ist getrennt, weil der Weltempfänger in einem anderen Browserfenster geöffnet wurde. Zum Weiterhören hier die Seite neu laden (F5).";
        this.meldung(s.text, true);
        break;
      case "warn":
        this.meldung(s.text, true);
        break;
    }
  }

  _getrennt() {
    this.verbunden = false;
    $("led").className = "led aus";
    $("btn-verbinden").textContent = "⏻ Verbinden";
    $("btn-verbinden").classList.remove("aktiv");
    $("wf-hinweis").classList.remove("versteckt");
    $("wf-hinweis").textContent = "Nicht verbunden. Oben auf „📡 Empfänger“ klicken und einen Empfänger wählen – oder „⏻ Verbinden“ für den zuletzt genutzten.";
    this.rssi = -127;
    if (this.ton.aufnahme) this._aufnahme();
    if (this.morse) this._morseStatus({ erkannt: false });
    // halb empfangenes Wort abschließen, damit keine „Live“-Zeile mit Schreibmarke stehen bleibt
    if (this._live) this._wortAbschliessen();
    if (this._funkLive) this._funkLiveAbschliessen();
  }

  verbinden(e, automatisch = false) {
    this.ton.start();
    this._sollVerbunden = true;
    this._kontakt = false;   // wird true, sobald der Empfänger geantwortet hat
    clearTimeout(this._wiederTimer);
    if (!automatisch) { this._versuche = 0; this._ausweichVersucht = false; this._hinweis(null); }
    this.empf = e;
    this.einst.letzter_empfaenger = { host: e.host, port: e.port, name: e.name, loc: e.loc, users_max: e.users_max, bands: e.bands };
    this.speichern();
    this._empfAnzeige(e, true);
    this.wf.leeren();
    this._senden({ cmd: "connect", host: e.host, port: e.port, name: e.name });
    $("wf-hinweis").textContent = "Verbinde …";
  }
  trennen() {
    this._sollVerbunden = false;
    clearTimeout(this._wiederTimer);
    this._hinweis(null);
    this._senden({ cmd: "disconnect" });
  }

  // ---------------------------------------------------------------- Verbindung halten
  // Hinweisleiste oben in der Mitte (Warnung vor Inaktivitäts-Trennung, Neuverbinden, Ausweichen)
  _hinweis(text, knoepfe = [], info = null) {
    this._ausweichHinweis = false;   // wird von _naechsterAusweich gesetzt (statt Textvergleich, damit es auch auf Englisch geht)
    let h = $("verbindungs-hinweis");
    if (!text) { if (h) h.classList.add("versteckt"); return; }
    if (!h) {
      h = document.createElement("div"); h.id = "verbindungs-hinweis";
      h.setAttribute("data-hilfe", "Verbindungshinweis|Zeigt, wenn die Verbindung zum Empfänger gleich getrennt wird oder gerade neu aufgebaut wird.\nDie Knöpfe darin erledigen das mit einem Klick.");
      document.body.appendChild(h);
    }
    h.innerHTML = ""; h.classList.remove("versteckt");
    const s = document.createElement("span"); s.textContent = text; h.appendChild(s);
    for (const [name, fn, hilfe] of knoepfe) {
      const b = document.createElement("button"); b.className = "taste klein"; b.textContent = name;
      if (hilfe) b.setAttribute("data-hilfe", hilfe);
      b.onclick = fn; h.appendChild(b);
    }
    if (info) this._infoKnopf(h, info);
  }
  // ⓘ-Knopf mit aufklappbarem Feld: Grund, Originalmeldung, was das Programm tut, was du tun kannst (Vorgabe 32)
  _infoKnopf(ziel, info) {
    const b = document.createElement("button"); b.type = "button"; b.className = "taste klein info-knopf"; b.textContent = "ⓘ Info";
    b.setAttribute("data-hilfe", "Info|Zeigt den genauen Grund dieser Meldung, die Originalmeldung des Empfängers, was das Programm jetzt tut und was du tun kannst.");
    const d = document.createElement("div"); d.className = "info-feld" + (this._infoOffen ? "" : " versteckt");
    const zeile = (titel, text) => { if (!text) return; const p = document.createElement("p"); const s = document.createElement("b"); s.textContent = titel + ": "; p.append(s, document.createTextNode(text)); d.appendChild(p); };
    zeile("Grund", info.grund); zeile("Meldung des Empfängers", info.roh || "keine (der Empfänger hat keinen Grund gemeldet)");
    zeile("Das Programm", info.tut); zeile("Du kannst", info.tun);
    b.onclick = () => { d.classList.toggle("versteckt"); this._infoOffen = !d.classList.contains("versteckt"); };
    ziel.append(b, d);
  }
  // Verständliche Erklärung zu einer Trennung/Fehlermeldung – aus Grund-Code, Art und Originalmeldung, nicht geraten
  _grundInfo(s, e) {
    const name = ((e && (e.name || e.host)) || "Der Empfänger").replace(/^0-30 MHz SDR, /, "").split(",")[0];
    const roh = s.roh || "";
    const g = s.grund || (s.event === "closed" ? "netz" : "");
    const neu = "Verbindet automatisch neu (nach 2, 5, 10, 20, 30 s, danach jede Minute), mit gleicher Frequenz, Betriebsart und Bandbreite.";
    if (g === "voll" && s.art === "fremdprogramme") return { kurz: `${name} ist voll für Programme wie dieses`, grund: `${name} lässt nur ${s.anzahl} Programme wie dieses (Fremdprogramme, also alles außer seiner eigenen Webseite) gleichzeitig zu, und diese Plätze sind gerade von anderen belegt. Der Empfänger prüft das 10 Sekunden nach dem Verbinden – deshalb lief der Ton kurz und brach dann ab.`, roh, tut: "Weicht automatisch auf den nächstgelegenen freien Empfänger aus und versucht diesen Empfänger 10 Minuten lang nicht mehr von selbst.", tun: `Mit dem Ausweichempfänger weiterhören oder später „Zurück zu ${name}“ wählen.` };
    if (g === "voll" && s.art === "drm") return { kurz: `${name} ist für DRM reserviert`, grund: `${name} ist gerade für DRM-Empfang reserviert; solange nimmt er nur wenige weitere Hörer an.`, roh, tut: "Weicht auf einen anderen Empfänger aus.", tun: "Später erneut versuchen oder anderen Empfänger wählen." };
    if (g === "voll") return { kurz: `${name} ist voll belegt`, grund: `Alle Plätze von ${name} sind belegt.`, roh, tut: "Weicht automatisch auf den nächstgelegenen freien Empfänger aus.", tun: "Mit dem Ausweichempfänger weiterhören oder später zurückwechseln." };
    if (g === "inaktiv") return { kurz: "30 Minuten ohne Bedienung", grund: `${name} trennt nach ${s.minuten || this.inaktivMin || 30} Minuten ohne Bedienung (Regel des Betreibers, damit Plätze frei werden). Als Bedienung zählt beim Empfänger nur eine Änderung von Frequenz, Betriebsart oder Zoom.`, roh, tut: "Verbindet NICHT von selbst neu, um die Regel des Betreibers nicht zu umgehen.", tun: "„▶ Weiterhören“ klicken. Damit es nicht passiert: auf die Warnung „Ich höre noch zu“ klicken oder ab und zu etwas bedienen." };
    if (g === "tageslimit") return { kurz: "Tageslimit des Empfängers erreicht", grund: s.text, roh, tut: "Weicht auf einen anderen Empfänger aus und überspringt diesen für den Rest der Sitzung.", tun: "Morgen wieder, oder einen anderen Empfänger nutzen." };
    if (g === "abgelehnt") return { kurz: "Zugang abgelehnt", grund: s.text, roh, tut: "Versucht es nicht automatisch erneut.", tun: "Einen anderen Empfänger wählen (📡 Empfänger)." };
    if (g === "wartung") return { kurz: "Empfänger in Wartung", grund: `${name} ist gerade außer Betrieb (Wartung oder Update durch den Betreiber).`, roh, tut: "Versucht es alle 2 Minuten erneut.", tun: "Warten oder einen anderen Empfänger wählen." };
    if (s.art === "keine_antwort") return { kurz: `${name} antwortet nicht`, grund: `${name} antwortet nicht. Er ist ausgeschaltet, überlastet oder über das Internet gerade nicht erreichbar.`, roh, tut: neu, tun: "Warten oder einen anderen Empfänger wählen." };
    if (s.art === "abbruch") return { kurz: "Internetverbindung abgerissen", grund: "Die Internetverbindung zum Empfänger ist abgerissen (kein ordentliches Ende). Meist ein kurzer Aussetzer im Internet bei dir oder beim Empfänger.", roh, tut: neu, tun: "Warten. Bei häufigen Abbrüchen das eigene Internet/WLAN prüfen." };
    if (s.art === "neustart") return { kurz: "Empfänger neu gestartet", grund: `${name} wurde vom Betreiber neu gestartet oder heruntergefahren.`, roh, tut: neu, tun: "Warten – nach einem Neustart ist er meist nach 1–2 Minuten wieder da." };
    if (s.art === "programm") return { kurz: "Programm nicht erreichbar", grund: "Das Weltempfänger-Programm im Terminal läuft nicht mehr oder wurde neu gestartet.", roh, tut: "Versucht alle 3 Sekunden, das Programm wieder zu erreichen, und verbindet danach automatisch wieder mit dem Empfänger.", tun: "Das Terminalfenster prüfen bzw. neu starten: im Projektordner ./weltempfaenger_starten.sh ausführen." };
    if (s.event === "closed") return { kurz: "vom Empfänger beendet (Grund nicht gemeldet)", grund: `${name} hat die Verbindung beendet, aber keinen Grund gemeldet.`, roh, tut: neu, tun: "Warten. Häuft es sich, einen anderen Empfänger wählen." };
    return { kurz: s.text || "Grund nicht gemeldet", grund: s.text || "Grund vom Empfänger nicht gemeldet.", roh, tut: "", tun: "" };
  }
  // Echte Bedienung im Programm (Klick, Taste, Mausrad) an den Empfänger melden – höchstens einmal pro Minute.
  // Der KiwiSDR trennt sonst nach seiner Inaktivitätsgrenze (bei DK0TE 30 Minuten ohne Abstimmen).
  _bedienungMelden() {
    if (!this.verbunden || Date.now() - this.letzteAktion < 60000) return;
    this.letzteAktion = Date.now();
    this._senden({ cmd: "aktiv" });
    if (this._warnungAktiv) { this._warnungAktiv = false; this._hinweis(null); }
  }
  // Markieren nur, wo es sinnvoll ist (Textspalten, Eingabefelder, Dialoge) – sonst würde Ziehen an Knöpfen,
  // Rädern, Reglern oder im Wasserfall die Beschriftungen der Seite markieren (Hinweis des Auftraggebers 06.12.2026)
  _markierenBegrenzen() {
    const erlaubt = el => !!(el && el.closest && el.closest(".morse-text, .klartext-text, .funk-text, input[type=text], input:not([type]), textarea, .dialog, .info-feld"));
    document.addEventListener("selectstart", e => {
      const z = e.target.nodeType === 3 ? e.target.parentElement : e.target;
      if (!erlaubt(z)) e.preventDefault();
    });
  }
  _verbindungHalten() {
    for (const ev of ["click", "keydown", "wheel"]) document.addEventListener(ev, () => this._bedienungMelden(), { capture: true, passive: true });
    setInterval(() => {
      if (!this.verbunden || !this.inaktivMin) return;
      const rest = this.inaktivMin * 60 - (Date.now() - this.letzteAktion) / 1000;
      if (rest < 120 && rest > 0) {
        this._warnungAktiv = true;
        this._hinweis(`⚠ Der Empfänger trennt in ${Math.ceil(rest)} s, weil seit ${Math.round(this.inaktivMin - rest / 60)} Minuten nichts bedient wurde.`,
          [["Ich höre noch zu", () => { this.letzteAktion = 0; this._bedienungMelden(); }, "Ich höre noch zu|Meldet dem Empfänger, dass du noch da bist. Die Frist beginnt neu."]]);
      }
    }, 1000);
  }
  // Nach einer Trennung: je nach Grund automatisch neu verbinden, ausweichen oder fragen
  _nachTrennung(s) {
    if (!this._sollVerbunden || !this.empf) return;
    const e = this.empf;
    const grund = s.grund || "netz";
    // Beim Ausweichen: lehnt der Ausweichempfänger ab oder ist er voll, den nächsten der Liste versuchen
    // Beim Ausweichen: lehnt der Ausweichempfänger ab, ist er voll oder antwortet er gar nicht, den nächsten der Liste versuchen
    if (this._ausweichListe && this._ausweichListe.length && (["abgelehnt", "voll", "tageslimit"].includes(grund) || (grund === "netz" && !this._kontakt))) { this._naechsterAusweich(); return; }
    // Tageslimit erreicht: heute nicht erneut versuchen, sondern auf einen anderen Empfänger ausweichen
    if (grund === "tageslimit") {
      this._gesperrtHeute = this._gesperrtHeute || new Set(); this._gesperrtHeute.add(e.host);
      this._ausweichInfo = this._grundInfo(s, e);
      this._ausweichen(e, s.text); return;
    }
    if (grund === "abgelehnt") {
      this._sollVerbunden = false;
      this._hinweis(`Kein Zugang zu ${(e.name || e.host).replace(/^0-30 MHz SDR, /, "").split(",")[0]}: ${s.text}`,
        [["📡 Anderen Empfänger wählen", () => { this._hinweis(null); $("btn-empfaenger").click(); }, "Empfänger wählen|Öffnet die Empfängerliste."]], this._grundInfo(s, e));
      return;
    }
    if (grund === "inaktiv") {
      // Regel des Empfängers respektieren: nicht heimlich neu verbinden, sondern mit einem Klick weiterhören
      this._hinweis(`Getrennt: ${s.minuten || this.inaktivMin || 30} Minuten ohne Bedienung (Regel des Empfängers).`,
        [["▶ Weiterhören", () => this.verbinden(e, false), "Weiterhören|Verbindet sofort wieder mit demselben Empfänger, derselben Frequenz, Betriebsart und Bandbreite."]], this._grundInfo(s, e));
      return;
    }
    // Voll (alle Plätze oder das Kontingent für Fremdprogramme): diesen Empfänger 10 Minuten meiden und
    // sofort auf den nächsten freien ausweichen – nicht immer wieder denselben versuchen
    if (grund === "voll") {
      this._vollSeit = this._vollSeit || {}; this._vollSeit[e.host] = Date.now();
      this._ausweichInfo = this._grundInfo(s, e);
      this._ausweichen(e, s.text); return;
    }
    this._versuche = (this._versuche || 0) + 1;
    const warte = grund === "wartung" ? 120 : grund === "voll" ? 60 : [2, 5, 10, 20, 30, 60][Math.min(this._versuche - 1, 5)];
    let rest = warte;
    const info = this._grundInfo(s, e);
    const warum = `Getrennt – ${info.kurz}. `;
    const zeige = () => this._hinweis(`${warum}Verbinde neu in ${rest} s (Versuch ${this._versuche}) …`,
      [["Jetzt", () => { clearTimeout(this._wiederTimer); clearInterval(this._zaehler); this.verbinden(e, true); }, "Jetzt neu verbinden|Wartet nicht, sondern verbindet sofort neu."],
       ["Abbrechen", () => { clearInterval(this._zaehler); this.trennen(); }, "Abbrechen|Kein automatisches Neuverbinden. Später mit „⏻ Verbinden“ selbst verbinden."]], info);
    zeige();
    clearInterval(this._zaehler);
    this._zaehler = setInterval(() => { rest--; if (rest > 0) zeige(); else clearInterval(this._zaehler); }, 1000);
    clearTimeout(this._wiederTimer);
    this._wiederTimer = setTimeout(() => { clearInterval(this._zaehler); if (this._sollVerbunden && !this.verbunden) this.verbinden(e, true); }, warte * 1000);
  }
  // Empfänger voll: auf den nächstgelegenen freien Empfänger ausweichen
  async _ausweichen(alt, grundText) {
    this._ausweichVersucht = true;
    this._ausweichGrund = grundText || "";
    const kuerzlichVoll = h => this._vollSeit && this._vollSeit[h] && Date.now() - this._vollSeit[h] < 10 * 60 * 1000;
    try {
      const j = await (await fetch("/api/empfaenger")).json();
      const st = this.einst.standort || { lat: 51.16, lon: 10.45 };
      const km = r => { const R = 6371, d = Math.PI / 180, a = Math.sin((r.lat - st.lat) * d / 2) ** 2 + Math.cos(st.lat * d) * Math.cos(r.lat * d) * Math.sin((r.lon - st.lon) * d / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); };
      const frei = (j.receivers || []).filter(r => r.host !== alt.host && !kuerzlichVoll(r.host) && !/\.proxy\.kiwisdr\.com$/.test(r.host) && !(this._gesperrtHeute && this._gesperrtHeute.has(r.host)) && r.users < r.users_max && r.lat != null && r.ext_api !== 0
        && (r.bands || [[0, 30000]]).some(([a, b]) => this.st.freq >= a && this.st.freq <= b)).sort((a, b) => km(a) - km(b));
      this._ausweichAlt = alt;
      this._ausweichListe = frei.slice(0, 5);
      if (frei.length) { this._naechsterAusweich(); return; }
    } catch (err) { /* Liste nicht erreichbar */ }
    this._keinAusweich(alt);
  }
  // Kein freier Ausweichempfänger: in 60 s erneut beim ursprünglichen versuchen (kein schneller Dauerversuch)
  _keinAusweich(alt) {
    this.empf = alt; this._ausweichListe = null;
    if (this._gesperrtHeute && this._gesperrtHeute.has(alt.host)) {   // Tageslimit: heute nicht erneut versuchen
      this._sollVerbunden = false;
      this._hinweis(`${this._ausweichInfo ? this._ausweichInfo.kurz + ". " : ""}Kein freier Ausweichempfänger gefunden.`,
        [["📡 Anderen Empfänger wählen", () => { this._hinweis(null); $("btn-empfaenger").click(); }, "Empfänger wählen|Öffnet die Empfängerliste."]], this._ausweichInfo);
      return;
    }
    let rest = 60;
    const kurz = (alt.name || alt.host).replace(/^0-30 MHz SDR, /, "").split(",")[0];
    const zeige = () => this._hinweis(`${this._ausweichInfo ? this._ausweichInfo.kurz + ". " : ""}Kein freier Ausweichempfänger gefunden. Neuer Versuch bei ${kurz} in ${rest} s …`,
      [["Jetzt", () => { clearTimeout(this._wiederTimer); clearInterval(this._zaehler); this.verbinden(alt, true); }, "Jetzt neu verbinden|Wartet nicht, sondern versucht es sofort."],
       ["Abbrechen", () => { clearInterval(this._zaehler); clearTimeout(this._wiederTimer); this.trennen(); }, "Abbrechen|Kein automatisches Neuverbinden."]], this._ausweichInfo);
    zeige(); clearInterval(this._zaehler);
    this._zaehler = setInterval(() => { rest--; if (rest > 0) zeige(); else clearInterval(this._zaehler); }, 1000);
    clearTimeout(this._wiederTimer);
    this._wiederTimer = setTimeout(() => { clearInterval(this._zaehler); if (this._sollVerbunden && !this.verbunden) this.verbinden(alt, true); }, 60000);
  }
  _naechsterAusweich() {
    const alt = this._ausweichAlt, n = this._ausweichListe.shift();
    const st = this.einst.standort || { lat: 51.16, lon: 10.45 };
    const km = r => { const R = 6371, d = Math.PI / 180, a = Math.sin((r.lat - st.lat) * d / 2) ** 2 + Math.cos(st.lat * d) * Math.cos(r.lat * d) * Math.sin((r.lon - st.lon) * d / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); };
    // kein Ausweichempfänger (mehr) verfügbar: beim ursprünglichen Empfänger in Abständen neu versuchen
    if (!n) { this._keinAusweich(alt); return; }
    const kurz = (alt.name || alt.host).replace(/^0-30 MHz SDR, /, "").split(",")[0];
    this.meldung(`${kurz} nimmt gerade keine weiteren Programme wie dieses an – weiche aus auf ${n.name} (${Math.round(km(n))} km).`, true);
    this._hinweis(`${kurz} ist gerade voll für Programme wie dieses${this._ausweichGrund ? " (" + this._ausweichGrund.replace(/\.$/, "") + ")" : ""}. Ausweichempfänger: ${n.name}, ${Math.round(km(n))} km entfernt.`,
      [["Zurück zu " + (alt.name.split(",")[0] || "vorher"), () => this.verbinden(alt, false), "Zurück|Versucht es erneut beim vorherigen Empfänger."]], this._ausweichInfo);
    this._ausweichHinweis = true;
    this.verbinden({ host: n.host, port: n.port, name: n.name, loc: n.loc, users_max: n.users_max, bands: n.bands }, true);
  }

  _empfAnzeige(e, aktiv) {
    if (!aktiv) this.empf = e;
    $("empf-name").setAttribute("data-roh", "");   // Name/Ort des Empfängers: Eigenname, nicht übersetzen
    $("empf-name").textContent = e.name + (e.loc && !e.name.includes(e.loc) ? " · " + e.loc : "");
    this._belegung();
  }
  _belegung() {
    const e = this.empf; if (!e) return;
    let t = e.users_max ? `${e.users_max} Plätze` : "";
    if (this.inaktivMin) t += ` · ⏳ ${this.inaktivMin} min`;
    $("empf-belegung").textContent = t;
  }

  // ---------------------------------------------------------------- Abstimmen
  _passband() {
    const m = MODI[this.st.mode] || MODI.am;
    const w = Math.max(m.min, Math.min(m.max, this.bw[this.st.mode] || m.std));
    if (m.art === "sym") { this.st.lo = -Math.round(w / 2); this.st.hi = Math.round(w / 2); }
    else if (m.art === "usb") { this.st.lo = 300; this.st.hi = 300 + w; }
    else if (m.art === "lsb") { this.st.lo = -300 - w; this.st.hi = -300; }
    else { this.st.lo = Math.round(500 - w / 2); this.st.hi = Math.round(500 + w / 2); }
    const pos = Math.round((w - m.min) / (m.max - m.min) * 100);
    $("bandbreite").value = pos;
    $("bw-wert").textContent = fmtBw(w);
    $("anz-filter").textContent = "Filter " + fmtBw(w);
  }

  tune(f, sofort = false) {
    f = Math.max(0, Math.min(30000, Math.round(f * 1000) / 1000));
    this._raederDrehen(this.st.freq, f);
    if (this.morse && Math.abs(f - this.st.freq) > 0.03) this._morseNeu();
    if (this.funkDek && Math.abs(f - this.st.freq) > 1 && this.funkDek.reset) this.funkDek.reset();
    this.st.freq = f;
    this.letzteAktion = Date.now();
    this._frequenzAnzeige();
    this._tuneSenden(sofort);
    this._aktivMarkieren();
    // Wasserfall nachführen, wenn die Frequenz aus dem Bild läuft
    const lo = this.wf.start / 1000, hi = (this.wf.start + this.wf.span) / 1000;
    if (this.verbunden && (f < lo + (hi - lo) * 0.05 || f > hi - (hi - lo) * 0.05)) this.ansicht(this.wf.zoom, f);
    clearTimeout(this._jetztTimer);
    this._jetztTimer = setTimeout(() => this._jetztLaden(), 400);
    clearTimeout(this._spotTimer);
    this._spotTimer = setTimeout(() => this._spotsLaden(), 1500);
    this.einst.letzte_frequenz = { freq: f, mode: this.st.mode };
    this.speichern();
  }
  _tuneSenden(sofort) {
    const jetzt = performance.now();
    const senden = () => { this.letzterTune = performance.now(); this._senden({ cmd: "tune", freq: this.st.freq, mode: this.st.mode, lo: this.st.lo, hi: this.st.hi }); };
    clearTimeout(this.tuneTimer);
    if (sofort || jetzt - this.letzterTune > 60) senden();
    else this.tuneTimer = setTimeout(senden, 60);
  }
  modus(m) {
    if (!MODI[m]) return;
    if (m !== this.st.mode && this.morse) this._morseNeu();
    this.st.mode = m;
    this._passband();
    this._modusAnzeige();
    this.tune(this.st.freq, true);
    this._aktivMarkieren();
  }
  _modusAnzeige() {
    document.querySelectorAll(".modus").forEach(b => b.classList.toggle("aktiv", b.dataset.modus === this.st.mode));
    $("anz-modus").textContent = MODI[this.st.mode].name;
    $("anz-schritt").textContent = "Schritt " + fmtBw(Math.round(this.st.step * 1000));
  }
  schritt(s) {
    this.st.step = s;
    $("schritt").value = String(s);
    this._modusAnzeige();
  }
  ansicht(zoom, center) {
    if (!this.verbunden) return;
    this._zoomAngefragt = zoom;
    this._senden({ cmd: "wf", zoom, center, speed: +$("wf-tempo").value });
  }
  _startZoom() {
    const b = bandVon(this.st.freq);
    if (!b) return 6;
    return this._zoomFuer(b.bis - b.von);
  }
  _zoomFuer(breiteKhz) {
    const bw = this.wf.bandbreite / 1000;
    let z = Math.floor(Math.log2(bw / (breiteKhz * 1.25)));
    return Math.max(0, Math.min(this.wf.zoomMax || 14, z));
  }
  _wfBereich() {
    const a = this.wf.start / 1000, b = (this.wf.start + this.wf.span) / 1000;
    const feiner = this.wf.span < 60e3;
    $("wf-bereich").textContent = `${fmtKhz(a, feiner ? 2 : a < 1000 ? 1 : 0)} – ${fmtKhz(b, feiner ? 2 : b < 1000 ? 1 : 0)} kHz (Breite ${fmtBw(Math.round(this.wf.span))}) · Zoom ${this.wf.zoom}/${this.wf.zoomMax}`;
  }

  // ---------------------------------------------------------------- Frequenzanzeige
  _frequenzAnzeige() {
    const el = $("frequenz");
    const f = this.st.freq;
    const ganz = Math.floor(f + 1e-9);
    const nach = Math.round((f - ganz) * 100);
    const s = String(ganz).padStart(5, "0") + String(nach).padStart(2, "0");
    const stellen = [10000, 1000, 100, 10, 1, 0.1, 0.01];
    let html = "", fuehrend = true;
    for (let i = 0; i < 7; i++) {
      const en = window.SPRACHE === "en";   // englisch: 7,025.80 statt 7.025,80
      if (i === 2) html += `<span class="trenn">${fuehrend ? "&nbsp;" : en ? "," : "."}</span>`;
      if (i === 5) html += `<span class="trenn">${en ? "." : ","}</span>`;
      if (s[i] !== "0" || i >= 4) fuehrend = false;
      html += `<span class="ziffer${fuehrend ? " fuehrend" : ""}" data-stelle="${stellen[i]}">${s[i]}</span>`;
    }
    html += `<span class="einheit">kHz</span>`;
    el.innerHTML = html;
    this._frequenzEinpassen();
    $("anz-band").textContent = bandName(f);
  }

  // Frequenz so groß wie möglich, aber nie abgeschnitten (jedes Design, jede Fenstergröße)
  _frequenzEinpassen() {
    const el = $("frequenz");
    el.style.fontSize = "";
    let fs = parseFloat(getComputedStyle(el).fontSize);
    for (let i = 0; i < 25 && el.scrollWidth > el.clientWidth + 1 && fs > 18; i++) { fs *= 0.93; el.style.fontSize = fs + "px"; }
  }

  // ---------------------------------------------------------------- Bedienelemente
  _bedienung() {
    $("btn-empfaenger").onclick = () => this.wahl.auf();
    $("empf-info").onclick = () => this.wahl.auf();
    $("btn-verbinden").onclick = () => {
      if (this.verbunden) return this.trennen();
      const e = this.empf || this.einst.letzter_empfaenger;
      if (e) this.verbinden(e); else this.wahl.auf();
    };
    $("btn-anleitung").onclick = () => this.anleitung();
    document.querySelectorAll(".modus").forEach(b => b.onclick = () => this.modus(b.dataset.modus));
    $("schritt").onchange = e => this.schritt(+e.target.value);
    $("bandbreite").oninput = e => {
      const m = MODI[this.st.mode];
      this.bw[this.st.mode] = Math.round(m.min + (+e.target.value) / 100 * (m.max - m.min));
      if (m.max - m.min > 3000) this.bw[this.st.mode] = Math.round(this.bw[this.st.mode] / 100) * 100;
      else this.bw[this.st.mode] = Math.round(this.bw[this.st.mode] / 10) * 10;
      this._passband();
      this._tuneSenden(false);
      this.einst.bandbreiten = this.bw; this.speichern();
    };
    $("lautstaerke").oninput = () => this._lautstaerke(true);
    $("btn-stumm").onclick = () => this.stumm();
    $("rauschsperre").oninput = e => {
      const v = +e.target.value;
      $("sq-wert").textContent = v === 0 ? "aus" : Math.round(this._sqSchwelle()) + " dBm";
    };
    $("agc").onchange = () => this._agc();
    $("hf-gain").oninput = () => this._agc();
    $("btn-aufnahme").onclick = () => this._aufnahme();
    // Wasserfall
    $("wf-zoom-ein").onclick = () => this.wf.zoomUm(this.wf.zoom + 1, this.st.freq);
    $("wf-zoom-aus").onclick = () => this.wf.zoomUm(this.wf.zoom - 1, this.st.freq);
    $("wf-ganz").onclick = () => this.ansicht(0, 15000);
    $("wf-band").onclick = () => this.ansicht(this._startZoom(), (bandVon(this.st.freq) || { mitte: this.st.freq }).mitte);
    $("wf-min").oninput = e => { this.wf.minDb = +e.target.value; this.wf.neuZeichnenSpaeter(); };
    this.wf.onKontrast = (lo, hi) => { $("wf-min").value = lo; $("wf-max").value = hi; };
    $("wf-max").oninput = e => { this.wf.maxDb = +e.target.value; this.wf.neuZeichnenSpaeter(); };
    $("wf-tempo").onchange = () => this.ansicht(this.wf.zoom, (this.wf.start + this.wf.span / 2) / 1000);
    $("wf-labels").onchange = e => { this.wf.zeigeLabels = e.target.checked; };
    // Frequenzziffern
    const fr = $("frequenz");
    fr.addEventListener("wheel", e => {
      const z = e.target.closest(".ziffer"); if (!z) return;
      e.preventDefault();
      this.tune(this.st.freq + (e.deltaY < 0 ? 1 : -1) * +z.dataset.stelle);
    }, { passive: false });
    fr.addEventListener("click", e => {
      const z = e.target.closest(".ziffer"); if (!z) return;
      const r = z.getBoundingClientRect();
      this.tune(this.st.freq + (e.clientY < r.top + r.height / 2 ? 1 : -1) * +z.dataset.stelle);
    });
    // Drehknopf
    this._drehknopf();
    // Tastenfeld
    document.querySelectorAll(".t-ziffer").forEach(b => b.onclick = () => this._eingabe(b.textContent));
    document.querySelectorAll(".t-komma").forEach(b => b.textContent = window.SPRACHE === "en" ? "." : ",");
    document.querySelector(".t-c").onclick = () => this._eingabe("C");
    document.querySelectorAll(".t-einheit").forEach(b => b.onclick = () => this._eingabe(b.dataset.einheit));
    // Reiter „Was läuft gerade“
    document.querySelectorAll("#jetzt-block .tab").forEach(t => t.onclick = () => {
      document.querySelectorAll("#jetzt-block .tab").forEach(x => x.classList.toggle("aktiv", x === t));
      this._jetztLaden();
    });
    // Dialoge
    document.querySelectorAll("#dlg-anleitung .schliessen, #dlg-speicher .schliessen").forEach(b => b.onclick = () => b.closest(".dialog").classList.add("versteckt"));
    // zuletzt bediente Gruppe markieren
    document.addEventListener("pointerdown", e => this._zuletztBedient(e.target));
    document.addEventListener("input", e => this._zuletztBedient(e.target));
    // Ton erst nach Benutzeraktion möglich (Browser-Regel)
    document.addEventListener("pointerdown", () => this.ton.start(), { once: true });
    document.addEventListener("keydown", () => this.ton.start(), { once: true });
  }

  _lautstaerke(speichern) {
    const v = +$("lautstaerke").value;
    $("vol-wert").textContent = v + " %";
    this.ton.setLautstaerke(v / 100);
    if (speichern) { this.einst.lautstaerke = v; this.speichern(); }
  }
  stumm() {
    this.ton.setStumm(!this.ton.stumm);
    $("btn-stumm").textContent = this.ton.stumm ? "🔇" : "🔈";
    $("btn-stumm").classList.toggle("aktiv", this.ton.stumm);
  }
  _agc() {
    const an = $("agc").checked;
    $("hf-gain").disabled = an;
    this._senden({ cmd: "agc", on: an, gain: +$("hf-gain").value });
  }
  _aufnahme() {
    const b = $("btn-aufnahme");
    if (!this.ton.aufnahme) {
      if (!this.verbunden) return this.meldung("Aufnahme ist nur bei bestehender Verbindung möglich.", true);
      this.ton.aufnahmeStart();
      b.classList.add("laeuft"); b.textContent = "■ STOP";
      this._aufnahmeUhr = setInterval(() => {
        const s = Math.floor((Date.now() - this.ton.aufnahme.t0) / 1000);
        $("aufnahme-zeit").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
      }, 500);
      this.meldung("Aufnahme läuft. Nochmals klicken zum Beenden und Speichern.");
    } else {
      clearInterval(this._aufnahmeUhr);
      const blob = this.ton.aufnahmeStop();
      b.classList.remove("laeuft"); b.innerHTML = '<span class="rec-punkt">●</span> REC';
      $("aufnahme-zeit").textContent = "00:00";
      if (blob) {
        const d = new Date();
        const name = `Weltempfaenger_${this.st.freq.toFixed(2).replace(".", "-")}kHz_${this.st.mode}_${d.toISOString().slice(0, 19).replace(/[:T]/g, "-")}.wav`;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        this.meldung(`Aufnahme gespeichert: ${name} (Download-Ordner).`);
      }
    }
  }

  _drehknopf() {
    const k = $("drehknopf"), marke = k.querySelector(".knopf-griff");
    let winkel = 0, ziehen = null;
    const drehen = grad => { winkel += grad; marke.style.transform = `rotate(${winkel}deg)`; };
    const mittel = () => { const r = k.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    k.addEventListener("pointerdown", e => {
      e.preventDefault(); k.focus({ preventScroll: true }); document.body.classList.add("zieht");
      k.setPointerCapture(e.pointerId);
      const [cx, cy] = mittel();
      ziehen = { a: Math.atan2(e.clientY - cy, e.clientX - cx), rest: 0 };
    });
    k.addEventListener("pointermove", e => {
      if (!ziehen) return;
      const [cx, cy] = mittel();
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      let d = (a - ziehen.a) * 180 / Math.PI;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      ziehen.a = a;
      ziehen.rest += d;
      const raste = 15;   // 15° = 1 Schritt
      const n = Math.trunc(ziehen.rest / raste);
      if (n) { ziehen.rest -= n * raste; this.tune(this.st.freq + n * this.st.step); }
    });
    k.addEventListener("pointerup", () => { ziehen = null; document.body.classList.remove("zieht"); });
    k.addEventListener("pointercancel", () => { ziehen = null; document.body.classList.remove("zieht"); });
    k.addEventListener("wheel", e => {
      e.preventDefault();
      const n = e.deltaY < 0 ? 1 : -1;
      this.tune(this.st.freq + n * this.st.step);
    }, { passive: false });
    this._knopfDrehen = drehen;
    this._daumenrad();
  }

  // ---------------------------------------------------------------- Waagerechtes Abstimmrad (Version 1.5.6)
  // Liegt unter dem runden Knopf. Beide bewegen sich synchron: Jede Frequenzänderung (gleich woher) dreht beide
  // um dieselbe Zahl von Schritten. Die Schrittweite gilt für beide.
  _daumenrad() {
    const r = $("daumenrad"), rillen = r.querySelector(".daumenrad-rillen"), marke = r.querySelector(".daumenrad-marke");
    const RILLE = 8;                  // Bildpunkte Weg je Schritt
    this._radWeg = 0;
    this._radZeigen = () => {
      rillen.style.backgroundPositionX = `${this._radWeg}px`;
      const w = r.clientWidth || 1;
      marke.style.left = `${((this._radWeg * 1.5) % w + w) % w}px`;
    };
    let ziehen = null;
    // preventDefault: beim Ziehen keinen Text markieren (Hinweis des Auftraggebers 06.12.2026)
    r.addEventListener("pointerdown", e => { e.preventDefault(); r.focus({ preventScroll: true }); r.setPointerCapture(e.pointerId); ziehen = { x: e.clientX, rest: 0, weg: 0 }; document.body.classList.add("zieht"); });
    r.addEventListener("pointermove", e => {
      if (!ziehen) return;
      const dx = e.clientX - ziehen.x; ziehen.x = e.clientX; ziehen.weg += Math.abs(dx);
      ziehen.rest += dx;
      const n = Math.trunc(ziehen.rest / RILLE);
      if (n) { ziehen.rest -= n * RILLE; this._schritte(n); }
    });
    r.addEventListener("pointerup", e => {
      if (ziehen && ziehen.weg < 4) {   // kurzer Klick: linke Hälfte = tiefer, rechte = höher
        const b = r.getBoundingClientRect();
        this._schritte(e.clientX < b.left + b.width / 2 ? -1 : 1);
      }
      ziehen = null; document.body.classList.remove("zieht");
      const s = getSelection(); if (s && !s.isCollapsed) s.removeAllRanges();
    });
    r.addEventListener("pointercancel", () => { ziehen = null; document.body.classList.remove("zieht"); });
    r.addEventListener("wheel", e => { e.preventDefault(); const d = e.deltaY || e.deltaX; if (d) this._schritte(d < 0 ? 1 : -1); }, { passive: false });
    r.addEventListener("keydown", e => {
      const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (n) { e.preventDefault(); e.stopPropagation(); this._schritte(n); }
    });
    this._radZeigen();
  }
  // n Schritte der eingestellten Schrittweite abstimmen (Knopf und Rad drehen über tune() mit)
  _schritte(n) { this.tune(Math.round((this.st.freq + n * this.st.step) * 1000) / 1000); }
  // Knopf und Rad um die Frequenzänderung drehen: 1 Schritt = 15° am Knopf bzw. eine Rille am Rad.
  // Große Sprünge (z. B. Bandtaste) werden auf eine Umdrehung begrenzt, damit nichts wild kreiselt.
  _raederDrehen(alt, neu) {
    const schritt = this.st.step || 1;
    let n = (neu - alt) / schritt;
    if (!isFinite(n) || Math.abs(n) < 1e-6) return;
    n = Math.max(-24, Math.min(24, n));
    if (this._knopfDrehen) this._knopfDrehen(n * 15);
    if (this._radZeigen) { this._radWeg += n * 8; this._radZeigen(); }
  }

  _eingabe(z) {
    if (z === ".") z = ",";   // Dezimaltrenner intern immer Komma (Taste „.“ im englischen Modus)
    if (z === "C") this.eingabe = "";
    else if (z === "khz" || z === "mhz") {
      const v = parseFloat(this.eingabe.replace(",", "."));
      this.eingabe = "";
      if (!isNaN(v)) {
        const f = z === "mhz" ? v * 1000 : v;
        if (f < 0 || f > 30000) this.meldung("Diese Frequenz liegt außerhalb des Empfangsbereichs 0–30 000 kHz.", true);
        else { this.tune(f, true); this._autoModus(f); }
      }
    } else if (this.eingabe.length < 9) {
      if (z === "," && this.eingabe.includes(",")) return;
      this.eingabe += z;
    }
    $("eingabe").innerHTML = this.eingabe ? (window.SPRACHE === "en" ? this.eingabe.replace(",", ".") : this.eingabe) : "&nbsp;";
  }
  _autoModus(f) {
    const b = bandVon(f);
    if (b) { if (b.modus !== this.st.mode) this.modus(b.modus); this.schritt(b.schritt); }
  }

  _tastatur() {
    document.addEventListener("keydown", e => {
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" && e.target.type !== "range" && e.target.type !== "checkbox" || tag === "select" || tag === "textarea") {
        if (e.key === "Escape") e.target.blur();
        return;
      }
      if (e.key === "F1") { e.preventDefault(); this.anleitung(); return; }
      if (e.key === "Escape") { document.querySelectorAll(".dialog").forEach(d => d.classList.add("versteckt")); return; }
      if (!document.querySelectorAll(".dialog:not(.versteckt)").length) {
        if (/^[0-9]$/.test(e.key) || e.key === "," || e.key === ".") { this._eingabe(e.key === "." ? "," : e.key); e.preventDefault(); return; }
        if (e.key === "Enter") { this._eingabe("khz"); return; }
        if (e.key === "Backspace") { this.eingabe = this.eingabe.slice(0, -1); $("eingabe").innerHTML = this.eingabe || "&nbsp;"; return; }
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); this.tune(this.st.freq + this.st.step); return; }
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); this.tune(this.st.freq - this.st.step); return; }
        if (e.key === "+") return $("wf-zoom-ein").click();
        if (e.key === "-") return $("wf-zoom-aus").click();
        const k = e.key.toLowerCase();
        if (k === "m") return this.stumm();
        if (k === "h") { $("hilfe-an").click(); return; }
        if (k === "a") return this.modus("am");
        if (k === "u") return this.modus("usb");
        if (k === "l") return this.modus("lsb");
        if (k === "c") return this.modus("cw");
        if (k === "f") return this.modus("nbfm");
        if (k === "s") return this.modus("sam");
        if (k === "r") return this._aufnahme();
      }
    });
  }

  _baender() {
    const mk = (box, b, onclick, hilfe) => {
      const t = document.createElement("button");
      t.className = "taste"; t.textContent = b.name.trim();
      t.onclick = onclick;
      if (hilfe) t.setAttribute("data-hilfe", hilfe);
      $(box).appendChild(t);
      return t;
    };
    for (const b of BAENDER) {
      const box = b.art === "ham" ? "baender-amateur" : "baender-rundfunk";
      b.knopf = mk(box, b, () => {
        if (b.modus !== this.st.mode) this.modus(b.modus);
        this.schritt(b.schritt);
        this.tune(b.mitte, true);
        this.ansicht(this._zoomFuer(b.bis - b.von), (b.von + b.bis) / 2);
      });
    }
    for (const d of DIENSTE) {
      d.knopf = mk("baender-dienste", d, () => {
        if (d.modus !== this.st.mode) this.modus(d.modus);
        this.schritt(d.schritt);
        this.tune(d.freq, true);
        this.ansicht(10, d.freq);
      });
    }
    this._baenderHilfe();
  }
  _baenderHilfe() {
    for (const b of BAENDER) if (b.knopf) b.knopf.setAttribute("data-hilfe", `${b.art === "ham" ? "Amateurfunkband" : "Rundfunkband"} ${b.name.trim()}|${fmtKhz(b.von, b.von % 1 ? 1 : 0)} – ${fmtKhz(b.bis, b.bis % 1 ? 1 : 0)} kHz.\nKlicken: springt in die Bandmitte, Betriebsart ${MODI[b.modus].name}, Schritt ${fmtBw(Math.round(b.schritt * 1000))}, Wasserfall zeigt das ganze Band.`);
    for (const d of DIENSTE) if (d.knopf) d.knopf.setAttribute("data-hilfe", `${d.name} – ${fmtKhz(d.freq, d.freq % 1 ? 1 : 0)} kHz|${d.info}\nKlicken: diese Frequenz und Betriebsart einstellen.`);
  }

  // ---------------------------------------------------------------- Aktiven Zustand sichtbar machen
  // Leuchtrahmen (Farbe je Design) an: Band, Dienst, Speicherplatz, die zur eingestellten Frequenz passen,
  // sowie an der zuletzt bedienten Reglergruppe.
  _aktivMarkieren() {
    const f = this.st.freq, m = this.st.mode;
    for (const b of BAENDER) if (b.knopf) b.knopf.classList.toggle("leuchtet", f >= b.von && f <= b.bis);
    for (const d of DIENSTE) if (d.knopf) d.knopf.classList.toggle("leuchtet", Math.abs(f - d.freq) < 0.05 && d.modus === m);
    const sp = this.einst.speicher || [];
    document.querySelectorAll("#speicher-liste .sp").forEach((el, i) => {
      const e = sp[i];
      el.classList.toggle("leuchtet", !!e && Math.abs(e.freq - f) < 0.005 && e.mode === m);
    });
  }
  _zuletztBedient(el) {
    const g = el.closest("#bedien .gruppe, #g-bw, #g-vol, #g-sq, #g-agc, #g-rec, #knopf-block, #tastenfeld, .wf-leiste, #modi");
    if (!g || g === this._zuletztGruppe) return;
    if (this._zuletztGruppe) this._zuletztGruppe.classList.remove("zuletzt");
    g.classList.add("zuletzt");
    this._zuletztGruppe = g;
  }

  // ---------------------------------------------------------------- Speicherplätze
  _speicherZeigen() {
    const box = $("speicher-liste");
    box.innerHTML = "";
    const sp = this.einst.speicher || [];
    while (sp.length < 10) sp.push(null);
    sp.forEach((e, i) => {
      const d = document.createElement("div");
      d.className = "sp";
      const haupt = document.createElement("button");
      haupt.className = "sp-haupt";
      haupt.innerHTML = e ? `<span><b>M${i + 1}</b><span>${esc(e.name)}</span></span><small>${fmtKhz(e.freq, e.freq % 1 ? 2 : 0)} kHz · ${MODI[e.mode] ? MODI[e.mode].name : e.mode}</small>`
        : `<span><b>M${i + 1}</b><i>leer</i></span><small>Umschalt+Klick: speichern</small>`;
      haupt.setAttribute("data-hilfe", `Speicherplatz M${i + 1}|${e ? "Klicken: " + e.name + " einstellen (" + fmtKhz(e.freq, 2) + " kHz, " + (MODI[e.mode] || {}).name + ").\n" : ""}Umschalt + Klicken: aktuelle Einstellung hier speichern.`);
      haupt.onclick = ev => {
        if (ev.shiftKey || !e) return this._speicherDialog(i);
        if (e.mode !== this.st.mode) this.modus(e.mode);
        const b = bandVon(e.freq); this.schritt(b ? b.schritt : (e.mode === "am" ? 5 : 0.1));
        this.tune(e.freq, true);
        this.ansicht(Math.max(this.wf.zoom, 6), e.freq);
      };
      const stift = document.createElement("button");
      stift.className = "sp-klein"; stift.textContent = "✎";
      stift.setAttribute("data-hilfe", `M${i + 1} speichern|Klicken: aktuelle Frequenz und Betriebsart auf diesen Platz speichern und einen Namen vergeben.`);
      stift.onclick = () => this._speicherDialog(i);
      const weg = document.createElement("button");
      weg.className = "sp-klein"; weg.textContent = "🗑";
      weg.setAttribute("data-hilfe", `M${i + 1} leeren|Klicken: diesen Speicherplatz löschen.`);
      weg.onclick = () => { this.einst.speicher[i] = null; this.speichern(); this._speicherZeigen(); };
      d.append(haupt, stift, weg);
      box.appendChild(d);
    });
    this.einst.speicher = sp;
    this._aktivMarkieren();
  }
  _speicherDialog(i) {
    const dlg = $("dlg-speicher");
    $("sp-nr").textContent = "M" + (i + 1);
    const vorschlag = $("anz-sender").textContent !== "—" ? $("anz-sender").textContent.split(" · ")[0] : `${fmtKhz(this.st.freq, 2)} kHz ${MODI[this.st.mode].name}`;
    $("sp-name").value = vorschlag;
    $("sp-info").textContent = `Wird gespeichert: ${fmtKhz(this.st.freq, 2)} kHz, ${MODI[this.st.mode].name}.`;
    dlg.classList.remove("versteckt");
    $("sp-name").focus(); $("sp-name").select();
    const ok = () => {
      this.einst.speicher[i] = { name: $("sp-name").value.trim() || vorschlag, freq: this.st.freq, mode: this.st.mode };
      this.speichern(); this._speicherZeigen();
      dlg.classList.add("versteckt");
      this.meldung(`Auf M${i + 1} gespeichert.`);
    };
    $("sp-ok").onclick = ok;
    $("sp-name").onkeydown = e => { if (e.key === "Enter") ok(); };
  }

  // ---------------------------------------------------------------- Was läuft gerade?
  async _jetztLaden() {
    const band = document.querySelector("#jetzt-block .tab.aktiv").dataset.tab === "band";
    const f = this.st.freq;
    let von = f - 5, bis = f + 5;
    if (band) { const b = bandVon(f); if (b) { von = b.von; bis = b.bis; } else { von = f - 100; bis = f + 100; } }
    let j;
    try { j = await (await fetch(`/api/eibi?from=${von}&to=${bis}&max=300`)).json(); }
    catch (e) { return; }
    $("jetzt-quelle").textContent = j.quelle ? `(EiBi ${j.quelle.replace("sked-", "").replace(".csv", "").toUpperCase()})` : "";
    const box = $("jetzt-liste");
    box.innerHTML = "";
    const l = j.stations || [];
    if (!l.length) {
      box.innerHTML = `<div class="leer">${band ? "Laut Sendeplan sendet in diesem Band gerade niemand." : "Laut Sendeplan sendet hier gerade kein bekannter Sender. Das heißt nicht, dass nichts zu hören ist – z. B. Amateurfunk, Wetterdienste oder Sender ohne Planeintrag."}</div>`;
    }
    for (const s of l) {
      const d = document.createElement("div");
      d.className = "eintrag";
      const t = `${String(s.t0).padStart(4, "0")}–${String(s.t1).padStart(4, "0")}`;
      // Sendername und Zielgebiet sind Eigennamen/Kürzel (data-roh); Sprachen und Länder je eigener Textknoten, damit sie übersetzt werden
      const sprachen = String(s.lng_name || s.lng || "").split(", ").filter(Boolean).map(x => `<span>${esc(x)}</span>`).join(", ");
      d.innerHTML = `<span class="f">${fmtKhz(s.khz, s.khz % 1 ? 1 : 0)}</span><span class="z">${t} UTC</span><span><b data-roh>${esc(s.station)}</b> <small>${sprachen}${s.itu_name ? ` · <span>${esc(s.itu_name)}</span>` : ""}${s.target ? ` · <span>Ziel:</span> <span data-roh>${esc(s.target)}</span>` : ""}</small></span>`;
      d.onclick = () => { if (this.st.mode !== "am" && s.khz > 100 && !(s.lng || "").startsWith("-")) this.modus("am"); this.tune(s.khz, true); };
      box.appendChild(d);
    }
    // Anzeige im Display: nächstgelegener Sender ±1 kHz
    const nah = l.filter(s => Math.abs(s.khz - f) <= (this.st.mode === "am" || this.st.mode === "sam" ? 2.5 : 1)).map(s => s.station);
    $("anz-sender").textContent = nah.length ? [...new Set(nah)].slice(0, 3).join(" · ") : "—";
  }
  async _labelsLaden(erzwingen) {
    if (!this.verbunden || this.wf.span > 2.1e6) { this.wf.labels = []; return; }
    const von = this.wf.start / 1000, bis = (this.wf.start + this.wf.span) / 1000;
    const key = Math.round(von) + "-" + Math.round(bis);
    if (!erzwingen && key === this._labelKey) return;
    this._labelKey = key;
    clearTimeout(this._labelTimer);
    this._labelTimer = setTimeout(async () => {
      try {
        const j = await (await fetch(`/api/eibi?from=${von}&to=${bis}&max=400`)).json();
        this.wf.labels = j.stations || [];
      } catch (e) { /* egal */ }
    }, 300);
  }

  // ---------------------------------------------------------------- S-Meter
  _smeterSchleife() {
    const cv = $("smeter"), g = cv.getContext("2d");
    const zeichnen = () => {
      this.rssiAnz += (this.rssi - this.rssiAnz) * (this.rssi > this.rssiAnz ? 0.5 : 0.12);
      const r = this.rssiAnz;
      const W = cv.width, H = cv.height;
      const st = getComputedStyle(document.body);
      const fg = st.getPropertyValue("--anz-text").trim() || "#3fc";
      const rot = st.getPropertyValue("--warn").trim() || "#f44";
      g.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H * 1.05, rad = H * 0.88;
      const a0 = Math.PI * 1.22, a1 = Math.PI * 1.78;
      const pos = db => { const s9 = -73; const v = db <= s9 ? (db + 127) / 54 * 0.62 : 0.62 + Math.min(60, db - s9) / 60 * 0.38; return Math.max(0, Math.min(1, v)); };
      g.lineWidth = 3; g.strokeStyle = fg; g.globalAlpha = .7;
      g.beginPath(); g.arc(cx, cy, rad, a0, a0 + (a1 - a0) * 0.62); g.stroke();
      g.strokeStyle = rot; g.beginPath(); g.arc(cx, cy, rad, a0 + (a1 - a0) * 0.62, a1); g.stroke();
      g.globalAlpha = 1; g.fillStyle = fg; g.font = "bold 12px sans-serif"; g.textAlign = "center";
      const marks = [[-121, "1"], [-109, "3"], [-97, "5"], [-85, "7"], [-73, "9"], [-53, "+20"], [-33, "+40"], [-13, "+60"]];
      for (const [db, t] of marks) {
        const a = a0 + (a1 - a0) * pos(db);
        const x1 = cx + Math.cos(a) * rad, y1 = cy + Math.sin(a) * rad;
        const x2 = cx + Math.cos(a) * (rad - 9), y2 = cy + Math.sin(a) * (rad - 9);
        g.strokeStyle = db > -73 ? rot : fg; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        g.fillStyle = db > -73 ? rot : fg;
        g.fillText(t, cx + Math.cos(a) * (rad + 11), cy + Math.sin(a) * (rad + 11) + 4);
      }
      g.fillStyle = fg; g.font = "bold 13px sans-serif"; g.fillText("S", cx, H * 0.55);
      const a = a0 + (a1 - a0) * pos(r);
      $("smeter-block").style.setProperty("--signal", this.verbunden ? pos(r).toFixed(3) : 0);
      g.strokeStyle = fg; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (rad - 4), cy + Math.sin(a) * (rad - 4)); g.stroke();
      // Rauschsperre-Marke
      if (+$("rauschsperre").value > 0) {
        const as = a0 + (a1 - a0) * pos(this._sqSchwelle());
        g.fillStyle = "#ffcc00"; g.beginPath(); g.arc(cx + Math.cos(as) * (rad - 16), cy + Math.sin(as) * (rad - 16), 4, 0, 7); g.fill();
        // Beschriftung direkt am Punkt, damit man sieht, was er bedeutet (Wunsch des Auftraggebers 06.12.2026)
        g.font = "bold 10px sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
        const lx = cx + Math.cos(as) * (rad - 30), ly = cy + Math.sin(as) * (rad - 30) + 3;
        const sStufe = db => db <= -73 ? `S${Math.max(0, Math.round((db + 127) / 6))}` : `S9+${Math.round(db + 73)}`;
        const etikett = tr("Sperre") + " " + sStufe(this._sqSchwelle());
        g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.85)"; g.strokeText(etikett, lx, ly);
        g.fillStyle = "#ffcc00"; g.fillText(etikett, lx, ly);
      }
      const s = r <= -73 ? `S${Math.max(0, Math.round((r + 127) / 6))}` : `S9+${Math.round(r + 73)}`;
      $("smeter-text").textContent = this.verbunden ? `${s}   ${Math.round(r)} dBm` : "—";
      // Zeile unter dem Messwert: nur bei aktiver Rauschsperre; der Platz bleibt immer reserviert, damit nichts springt
      const sp = $("smeter-sperre");
      if (+$("rauschsperre").value > 0) {
        const schw = this._sqSchwelle();
        const stufe = schw <= -73 ? `S${Math.max(0, Math.round((schw + 127) / 6))}` : `S9+${Math.round(schw + 73)}`;
        const neu = this.verbunden && this.ton.sperre ? "gesperrt – Signal unter Schwelle" : `Rauschsperre ab ${stufe} (${Math.round(schw)} dBm)`;
        if (sp.textContent !== neu) sp.textContent = neu;
        sp.classList.toggle("an", true); sp.classList.toggle("zu", !!(this.verbunden && this.ton.sperre));
      } else if (sp.textContent) { sp.textContent = ""; sp.classList.remove("an", "zu"); }
      requestAnimationFrame(zeichnen);
    };
    requestAnimationFrame(zeichnen);
  }

  // ---------------------------------------------------------------- Uhren, Status
  _uhren() {
    const t = () => {
      const d = new Date();
      $("uhr-utc").textContent = d.toISOString().slice(11, 19);
      $("uhr-lokal").textContent = d.toLocaleTimeString(LOC());
      if (this.verbunden && this.inaktivMin) {
        const rest = this.inaktivMin * 60 - (Date.now() - this.letzteAktion) / 1000;
        $("status-rechts").textContent = rest < 300 ? `⚠ Trennung wegen Inaktivität in ca. ${Math.max(0, Math.ceil(rest / 60))} min – einfach kurz abstimmen` : "";
      } else $("status-rechts").textContent = "";
    };
    t(); setInterval(t, 1000);
  }
  meldung(text, fehler = false, info = null) {
    $("status-text").textContent = text;
    $("status").classList.toggle("fehler", fehler);
    const alt = $("status").querySelector(".status-info"); if (alt) alt.remove();
    if (info) { const s = document.createElement("span"); s.className = "status-info"; this._infoKnopf(s, info); $("status-text").after(s); }
  }

  // ---------------------------------------------------------------- Design
  _designs() {
    const sel = $("design-wahl");
    const gruppen = {};
    for (const d of DESIGNS) {
      if (!gruppen[d.gruppe]) {
        gruppen[d.gruppe] = document.createElement("optgroup");
        gruppen[d.gruppe].dataset.de = { Klassisch: "Klassisch (gleiche Anordnung)", Futuristisch: "Futuristisch (eigene Anordnung)", Epochen: "Querschnitt der Epochen (eigene Anordnung)" }[d.gruppe] || d.gruppe;
        gruppen[d.gruppe].label = tr(gruppen[d.gruppe].dataset.de);   // label ist kein Textknoten: selbst übersetzen (siehe _spracheWechsel)
        sel.appendChild(gruppen[d.gruppe]);
      }
      const o = document.createElement("option");
      o.value = d.id; o.textContent = d.name; o.title = d.text; if (d.kurz) o.dataset.kurz = d.kurz; if (d.kurz_en) o.dataset.kurzEn = d.kurz_en; gruppen[d.gruppe].appendChild(o);
    }
    window.addEventListener("resize", () => this._frequenzEinpassen());
    new ResizeObserver(() => this._frequenzEinpassen()).observe($("anzeige"));
    // entfernte Designs (05.12.2026): gespeicherte Wahl auf ein ähnliches Design umstellen
    const ERSATZ = { kachel: "amber", koffer: "truhe", material: "hell" };
    const setze = id => {
      const d = DESIGNS.find(x => x.id === (ERSATZ[id] || id)) || DESIGNS[0];
      document.body.dataset.design = d.id;
      document.body.classList.toggle("frei", !!d.frei);
      sel.value = d.id;
      this.wf.setPalette(d.palette);
      if (this._abschnitte) { this._zeilenAngleichen(); setTimeout(() => { this._zeilenAngleichen(); this._ausgabenBuendig(); }, 300); }
    };
    // Hover-Hilfe mit der tatsächlichen Anzahl der Designs (nicht fest im Text)
    sel.setAttribute("data-hilfe", `Design|Wählt eine von ${DESIGNS.length} Gestaltungen des Bedienfelds. Die Bedienung bleibt gleich, nur das Aussehen und bei Nr. 11–${DESIGNS.length} auch die Anordnung ändern sich. Die Wahl wird gespeichert.`);
    const url = new URLSearchParams(location.search).get("design");
    setze(url || this.einst.design || "profi");
    sel.onchange = () => { setze(sel.value); this.einst.design = sel.value; this.speichern(); };
  }

  // ---------------------------------------------------------------- Hover-Hilfen
  _tooltips() {
    const tt = $("tooltip"), box = $("hilfe-an");
    box.checked = this.einst.hover_hilfe !== false;
    box.onchange = () => {
      this.einst.hover_hilfe = box.checked; this.speichern();
      tt.classList.add("versteckt");
      this.meldung(box.checked ? "Hover-Hilfen eingeschaltet." : "Hover-Hilfen ausgeschaltet. Mit H oder dem Schalter oben wieder einschalten.");
    };
    let timer = null, aktuell = null;
    document.addEventListener("mouseover", e => {
      const el = e.target.closest("[data-hilfe]");
      if (el === aktuell) return;
      aktuell = el;
      clearTimeout(timer);
      tt.classList.add("versteckt");
      if (!el || !box.checked) return;
      timer = setTimeout(() => {
        const [titel, ...rest] = el.getAttribute("data-hilfe").split("|");
        const text = rest.join("|").split("\\n").join("\n");
        tt.innerHTML = `<b>${esc(titel)}</b>` + text.split("\n").map(z => {
          const m = z.match(/^([^:]{2,40}):\s(.*)$/);
          return m ? `<div class="tt-zeile"><span class="tt-aktion">${esc(m[1])}:</span> ${esc(m[2])}</div>` : `<div class="tt-zeile">${esc(z)}</div>`;
        }).join("");
        tt.classList.remove("versteckt");
        const r = el.getBoundingClientRect(), w = tt.offsetWidth, h = tt.offsetHeight;
        let x = r.left + Math.min(r.width / 2, 40), y = r.bottom + 8;
        if (r.height > 200) { x = e.clientX + 16; y = e.clientY + 16; }
        if (x + w > innerWidth - 8) x = innerWidth - w - 8;
        if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 8);
        tt.style.left = x + "px"; tt.style.top = y + "px";
      }, 450);
    });
    document.addEventListener("mousedown", () => { clearTimeout(timer); tt.classList.add("versteckt"); });
  }

  // ---------------------------------------------------------------- Morse-Dekoder
  _morseInit() {
    this.morse = new MorseDekoder({
      onText: (z, info) => this._morseText(z, info),
      onStatus: st => this._morseStatus(st),
    });
    const auto = $("morse-auto");
    auto.checked = this.einst.morse_auto !== false;
    this.morse.an = auto.checked;
    auto.onchange = () => {
      this.morse.an = auto.checked; this.morse.reset();
      this.einst.morse_auto = auto.checked; this.speichern();
      this._morseStatus({ erkannt: false });
    };
    $("morse-loeschen").onclick = () => {
      if (this.funk) { this._funkLeeren(); return; }
      $("morse-text").innerHTML = ""; $("klartext-text").innerHTML = "";
      this._abschnitte = []; this._abschnitt = null; this._live = null;
      this._hinweiseAnlegen(); this._morseLeer();
    };
    // Kopieren: chronologisch (älteste zuerst), wie man es für ein Logbuch braucht
    $("morse-kopieren").onclick = async () => {
      const t = this.funk ? this._funkChronologisch() : this._morseChronologisch();
      const art = this.funk ? this._funkKurzname() + "-Text" : "Morsetext";
      if (!t) return this.meldung(`Noch kein ${art} vorhanden.`);
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("keine Zwischenablage");
        await navigator.clipboard.writeText(t);
        this.meldung(`${art} (älteste Zeile zuerst) in die Zwischenablage kopiert.`);
      } catch (e) {
        // Ersatz: den SICHTBAREN Text markieren (im Funkart-Betrieb die Funkart-Spalte, nicht die ausgeblendete Morse-Spalte)
        const r = document.createRange(); r.selectNodeContents($(this.funk ? "funk-text" : "morse-text"));
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        this.meldung("Text ist markiert – mit Strg+C kopieren.");
      }
    };
    this._abschnitte = []; this._abschnitt = null; this._live = null; this._zeilenNr = 0;
    this._hinweiseAnlegen();
    this._spaltenKoppeln();
    this._morseLeer();
    this._morseStatus({ erkannt: false });
    const ka = $("klartext-an");
    ka.checked = this.einst.klartext_an !== false;
    document.body.classList.toggle("ohne-klartext", !ka.checked);
    ka.onchange = () => {
      document.body.classList.toggle("ohne-klartext", !ka.checked);
      this.einst.klartext_an = ka.checked; this.speichern();
      if (ka.checked) this._klartextAlleNeu();
      window.dispatchEvent(new Event("resize"));
    };
    $("klartext-filter").checked = !!this.einst.klartext_filter;
    $("klartext-filter").onchange = () => { this.einst.klartext_filter = $("klartext-filter").checked; this.speichern(); this._klartextAlleNeu(); };
  }
  _morseLeer() {
    if (!$("klartext-text").childElementCount) $("klartext-text").innerHTML = '<div class="leer">Hier erscheint die deutsche Übersetzung des Morsetexts, z. B. „CQ“ = Allgemeiner Anruf, „OH3YR“ = Funkamateur aus Finnland.</div>';
    if (!$("morse-text").childElementCount) $("morse-text").innerHTML = '<div class="leer">Noch nichts erkannt. Sobald Morsezeichen zu hören sind (z. B. Taste „30 m“ oder unteres Ende von „40 m“, Betriebsart CW), erscheint hier automatisch der Text.</div>';
  }
  // Öffentliche DX-Cluster-Spots um die eingestellte Frequenz (höchstens 1× pro Minute vom Server geholt)
  // Kennungen auf der eingestellten Frequenz (Funkfeuer, Baken, Sendeplan) für die Klartext-Leiste
  async _kennungenLaden() {
    try {
      const j = await (await fetch(`/api/kennungen?freq=${this.st.freq}`)).json();
      window.KENNUNGEN = j.kennungen || {};
    } catch (e) { window.KENNUNGEN = {}; }
    this._klartextAlleNeu();
  }
  // Wörterbücher für die Klartext-Leiste nachladen (Englisch–Deutsch, deutsche Wörter)
  async _woerterbuecherLaden() {
    try {
      const [en, de] = await Promise.all(["daten/en_de.json?v=1.5", "daten/de_woerter.json?v=1.5"].map(u => fetch(u).then(r => r.json())));
      window.EN_DE = en; window.DE_WOERTER = de;
      this._klartextAlleNeu();
    } catch (e) { console.warn("Wörterbücher nicht geladen", e); }
  }
  async _spotsLaden() {
    const el = $("spot-info");
    this._kennungenLaden();
    if (!this.verbunden || this.st.freq < 1800) { window.SPOT_RUFE = []; el.textContent = "DX-Cluster: – (nur Amateurfunkbereiche)"; return; }
    try {
      const j = await (await fetch(`/api/spots?freq=${this.st.freq}&breite=1.5`)).json();
      const l = j.spots || [];
      window.SPOT_RUFE = [...new Set(l.map(x => x.ruf))];
      el.textContent = l.length
        ? (window.SPRACHE === "en" ? "DX cluster: " : "DX-Cluster: ") + l.slice(0, 3).map(x => `${x.ruf} (${landVonRufzeichen(x.ruf) || x.land}) ${fmtKhz(x.khz, 1)} kHz, ${x.zeit.slice(0, 2)}:${x.zeit.slice(2, 4)} UTC`).join(" · ")
        : "DX-Cluster: kein Spot auf dieser Frequenz";
      this._klartextAlleNeu();
    } catch (e) { el.textContent = "DX-Cluster: nicht erreichbar"; }
  }


  // ---------------------------------------------------------------- Weitere Funkarten (Version 1.5)
  // Die Auswahl „Auswertung“ schaltet zwischen Morse und den Funkarten aus funkarten.js um.
  // Ausgabe wie beim Morse-Dekoder: jede Zeile einzeln, die NEUESTE GANZ OBEN (Vorgabe 21).
  _funkInit() {
    const sel = $("auswertung-wahl");
    const opt = (v, n) => { const o = document.createElement("option"); o.value = v; o.textContent = n; return o; };
    sel.appendChild(opt("morse", "Morse (CW) mit Klartext"));
    const gruppen = [["Text", ["rtty", "navtex", "psk31", "dcf77", "drm"]], ["Bilder", ["fax", "sstv"]], ["Karten", ["ft8", "ft4", "wspr", "ncdxf"]]];
    for (const [g, ids] of gruppen) {
      const og = document.createElement("optgroup"); og.dataset.de = g; og.label = tr(g);
      for (const id of ids) { const f = FUNKARTEN.find(x => x.id === id); if (f) og.appendChild(opt(f.id, f.name)); }
      for (const f of FUNKARTEN) if (!gruppen.some(([, l]) => l.includes(f.id)) && g === "Text" && f.art === "text") og.appendChild(opt(f.id, f.name));
      if (og.children.length) sel.appendChild(og);
    }
    sel.onchange = () => { this._funkWechsel(sel.value); this.einst.auswertung = sel.value; this.speichern(); };
    $("funk-sender").onchange = () => this._funkSender($("funk-sender").value);
    document.querySelector("#dlg-funk .schliessen").onclick = () => $("dlg-funk").classList.add("versteckt");
    this._funkZeilen = [];
    for (const id of ["funk-text", "funk-klartext"]) {
      const box = $(id);
      const h = document.createElement("button"); h.type = "button"; h.className = "neu-hinweis versteckt"; h.textContent = "▲ neue Meldungen";
      h.onclick = () => { $("funk-text").scrollTop = 0; $("funk-klartext").scrollTop = 0; };
      box.prepend(h);
      box.addEventListener("scroll", () => {
        if (box.scrollTop < 30) h.classList.add("versteckt");
        const andere = $(id === "funk-text" ? "funk-klartext" : "funk-text");
        if (!this._funkSyncSperre && this._funkNebeneinander()) { this._funkSyncSperre = true; andere.scrollTop = box.scrollTop; requestAnimationFrame(() => this._funkSyncSperre = false); }
      });
    }
    const start = this.einst.auswertung || "morse";
    sel.value = FUNKARTEN.some(f => f.id === start) ? start : "morse";
    this._funkWechsel(sel.value, true);
  }

  _funkWechsel(id, still = false) {
    setTimeout(() => this._ausgabenBuendig(), 50);
    if (this.funkDek) { try { this.funkDek.stop && this.funkDek.stop(); } catch (e) { console.error(e); } }
    this.funkDek = null;
    const f = FUNKARTEN.find(x => x.id === id);
    this.funk = f || null;
    const morse = !f;
    document.body.classList.toggle("funk-aktiv", !morse);
    for (const el of ["morse-text", "klartext-text", "spot-info"]) $(el).classList.toggle("versteckt", !morse);
    $("morse-auto").closest("label").classList.toggle("versteckt", !morse);
    $("klartext-filter").closest("label").classList.toggle("versteckt", !morse);
    $("funk-steuer").classList.toggle("versteckt", morse);
    $("funk-text").classList.toggle("versteckt", morse);
    $("funk-klartext").classList.toggle("versteckt", morse || f.art !== "text");
    $("funk-ansicht").classList.toggle("versteckt", morse || f.art === "text");
    const kTitel = document.querySelector("#klartext-spalte .block-titel");
    if (morse) {
      $("auswertung-titel").textContent = "Morse-Dekoder"; kTitel.textContent = "Klartext (Deutsch)";
      const w = document.querySelectorAll(".morse-werte small"); ["WpM", "Hz", "dB"].forEach((x, i) => w[i].textContent = x);
      this.morse.an = $("morse-auto").checked;
      this._morseStatus({ erkannt: false });
      return;
    }
    this.morse.an = false;
    $("auswertung-titel").textContent = f.name;
    kTitel.textContent = f.art === "bild" ? "Bilder" : f.art === "karte" ? "Karte" : "Erklärung (Deutsch)";
    const w = document.querySelectorAll(".morse-werte small");
    (f.werte || ["", "", ""]).forEach((x, i) => { if (w[i]) w[i].textContent = x; });
    ["morse-wpm", "morse-ton", "morse-snr"].forEach(x => $(x).textContent = "–");
    $("morse-led").className = "led aus"; $("morse-status").textContent = "bereit";
    $("auswertung-zeile-hilfe")?.remove();
    document.querySelector(".auswertung-zeile").setAttribute("data-hilfe", f.hilfe || ("Auswertung|" + f.name));
    // Senderliste
    const ss = $("funk-sender"); ss.innerHTML = "";
    const o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Sender wählen …"; ss.appendChild(o0);
    (f.stationen || []).forEach((s, i) => {
      const o = document.createElement("option"); o.value = String(i);
      o.textContent = `${s.name} · ${fmtKhz(s.khz, s.khz % 1 ? 1 : 0)} kHz`;
      o.title = [s.info, s.zeiten].filter(Boolean).join(" · ");
      ss.appendChild(o);
    });
    ss.value = "";
    // Optionen
    const ob = $("funk-optionen"); ob.innerHTML = "";
    const gesp = (this.einst.funk_optionen || {})[f.id] || {};
    for (const o of f.optionen || []) {
      const lab = document.createElement("label"); lab.className = "funk-option";
      lab.setAttribute("data-hilfe", o.hilfe || `${o.name}|Einstellung für ${f.name}. „Auto“ = automatisch erkennen.`);
      const sp = document.createElement("span"); sp.textContent = o.name;
      const s = document.createElement("select"); s.id = "funk-opt-" + o.id;
      for (const [v, n] of o.werte) { const x = document.createElement("option"); x.value = v; x.textContent = n; s.appendChild(x); }
      s.value = gesp[o.id] ?? o.std;
      s.onchange = () => {
        this.einst.funk_optionen = this.einst.funk_optionen || {};
        (this.einst.funk_optionen[f.id] = this.einst.funk_optionen[f.id] || {})[o.id] = s.value; this.speichern();
        if (this.funkDek && this.funkDek.option) this.funkDek.option(o.id, s.value);
      };
      lab.append(sp, s); ob.appendChild(lab);
      new Auswahl(s);
    }
    // Ausgabe leeren und Dekoder anlegen
    this._funkLeeren();
    try {
      this.funkDek = f.erstelle(this._funkAusgabe());
      for (const o of f.optionen || []) if (this.funkDek.option) this.funkDek.option(o.id, $("funk-opt-" + o.id).value);
    } catch (e) { console.error(e); this.meldung(`${f.name}: Dekoder konnte nicht starten (${e.message}).`, true); }
    if (!still) this.meldung(`${f.name} gewählt. Unter „Sender wählen …“ einen Sender aussuchen – Frequenz und Betriebsart werden dann passend eingestellt.`);
  }

  _funkSender(i) {
    const f = this.funk; if (!f || i === "") return;
    const s = f.stationen[+i];
    const modus = s.modus || f.modus || "usb";
    if (modus !== this.st.mode) this.modus(modus);
    const fl = s.filter || f.filter;
    if (fl && MODI[modus]) {
      const breite = Math.abs(fl[1] - fl[0]);
      const m = MODI[modus];
      this.bw[modus] = Math.max(m.min, Math.min(m.max, breite));
      this._passband && this._passband();
    }
    this.tune(s.dial ?? s.khz, true);
    if (this.funkDek && this.funkDek.reset) this.funkDek.reset();
    this.meldung(`${f.name}: ${s.name}, ${fmtKhz(s.khz, 1)} kHz eingestellt (${MODI[modus] ? MODI[modus].name : modus}${s.dial != null && s.dial !== s.khz ? ", Einstellfrequenz " + fmtKhz(s.dial, 2) + " kHz" : ""}).${s.zeiten ? " Sendezeiten: " + s.zeiten : ""}`);
  }

  _funkLeeren() {
    for (const id of ["funk-text", "funk-klartext"]) [...$(id).children].forEach(c => { if (!c.classList.contains("neu-hinweis")) c.remove(); });
    $("funk-ansicht").innerHTML = "";
    this._funkZeilen = []; this._funkLive = null; this._funkNr = 0; this._funkKarte = null; this._funkPunkte = [];
    const leer = document.createElement("div"); leer.className = "leer";
    leer.textContent = this.funk ? `Noch nichts empfangen. Einen Sender aus der Liste wählen (oder im Wasserfall auf ein Signal klicken). Neue Meldungen erscheinen hier ganz oben.` : "";
    $("funk-text").appendChild(leer);
  }

  // Ausgabe-Objekt für den Dekoder (siehe funkarten.js)
  _funkAusgabe() {
    const app = this;
    return {
      zeichen(text) { app._funkZeichen(text); },
      zeile(text, extra) { app._funkZeileFertig(text, extra || {}); },
      status(st) { app._funkStatus(st || {}); },
      bild(canvas, titel) { app._funkBild(canvas, titel); },
      bildNeu() { app._funkBildNeu(); },
      karte(punkte) { app._funkKarteSetzen(punkte || []); },
      senden(obj) { app._senden(obj); },
      frequenz() { return app.st.freq; },
      modus() { return app.st.mode; },
    };
  }

  _funkStatus(st) {
    const led = $("morse-led");
    led.className = "led " + (st.erkannt ? "an" : st.warte ? "warte" : "aus");
    if (st.text != null) $("morse-status").textContent = st.text;
    if (st.werte) ["morse-wpm", "morse-ton", "morse-snr"].forEach((id, i) => { if (st.werte[i] != null) $(id).textContent = st.werte[i]; });
  }

  _funkNebeneinander() {
    const a = $("funk-text").getBoundingClientRect(), b = $("funk-klartext").getBoundingClientRect();
    if (!(a.width > 0 && b.width > 0)) return false;
    return (a.right <= b.left + 4 || b.right <= a.left + 4) && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 40;
  }
  _funkObenEinfuegen(box, el) { const h = box.querySelector(".neu-hinweis"); if (h) h.after(el); else box.prepend(el); }
  _funkNeueZeile(text, live) {
    $("funk-text").querySelector(".leer")?.remove();
    const n = ++this._funkNr;
    const stempel = `${DSP.utc()} · ${fmtKhz(this.st.freq, 1)}`;
    const m = document.createElement("div"); m.className = "m-zeile" + (live ? " m-live" : ""); m.dataset.n = n;
    // live = Zeichenstrom des Dekoders (empfangener Text) -> nie übersetzen; fertige Zeilen siehe _funkZeileFertig
    m.innerHTML = `<span class="m-zeit"></span><span class="m-wort"${live ? " data-roh" : ""}></span>${live ? '<span class="m-cursor">▌</span>' : ""}`;
    m.firstChild.textContent = stempel; m.children[1].textContent = text;
    const k = document.createElement("div"); k.className = "kt-zeile" + (live ? " kt-live" : ""); k.dataset.n = n;
    k.innerHTML = `<span class="m-zeit"></span>`; k.firstChild.textContent = stempel;
    this._funkObenEinfuegen($("funk-text"), m);
    this._funkObenEinfuegen($("funk-klartext"), k);
    const z = { n, text, m, k };
    this._funkZeilen.push(z);
    while (this._funkZeilen.length > 400) { const a = this._funkZeilen.shift(); a.m.remove(); a.k.remove(); }
    for (const id of ["funk-text", "funk-klartext"]) {
      const box = $(id);
      if (box.scrollTop < 30) box.scrollTop = 0; else box.querySelector(".neu-hinweis")?.classList.remove("versteckt");
    }
    return z;
  }
  _funkZeichen(text) {
    for (const c of String(text)) {
      if (c === "\n" || c === "\r") { if (this._funkLive) this._funkLiveAbschliessen(); continue; }
      if (!this._funkLive) { if (c === " ") continue; this._funkLive = this._funkNeueZeile("", true); }
      this._funkLive.text += c;
      this._funkLive.m.children[1].textContent = this._funkLive.text;
      if (this._funkLive.text.length >= 80) this._funkLiveAbschliessen();
    }
    this._funkAngleichen();
  }
  _funkLiveAbschliessen() {
    const z = this._funkLive; this._funkLive = null;
    z.m.classList.remove("m-live"); z.m.querySelector(".m-cursor")?.remove(); z.k.classList.remove("kt-live");
    z.text = z.text.trimEnd();
    z.m.children[1].textContent = z.text;
    this._funkErklaeren(z, {});
  }
  _funkZeileFertig(text, extra) {
    if (this._funkLive) this._funkLiveAbschliessen();
    // Meldungen des Dekoders (z. B. „Kein Empfänger verbunden“) nicht durchs Wörterbuch schicken – nur auf Wunsch
    extra = { ohneWoerterbuch: !extra.woerterbuch, ...extra };
    const z = this._funkNeueZeile(text, false);
    // Englischer Modus: Zeilen, die das Programm selbst schreibt (Meldungen, Ergebnisse mit art), werden übersetzt;
    // empfangener Text (extra.roh, oder Zeilen ohne art fürs Wörterbuch wie PSK31) bleibt unverändert.
    if (extra.roh === true || (extra.roh !== false && !extra.art && extra.woerterbuch)) z.m.children[1].setAttribute("data-roh", "");
    if (extra.art) z.m.classList.add("kt-" + extra.art);
    // Bei Bild- und Karten-Funkarten ist rechts kein Platz für die Erklärung: dann klein direkt unter der Zeile
    if (extra.klartext && this.funk && this.funk.art !== "text") {
      const e = document.createElement("span"); e.className = "m-erkl"; e.textContent = extra.klartext; z.m.appendChild(e);
    }
    this._funkErklaeren(z, extra);
    this._funkAngleichen();
  }
  // Erklärung einer Zeile: eigene Erklärung des Dekoders und/oder Wörterbuch (Abkürzungen, Rufzeichen, Wörter)
  _funkErklaeren(z, extra) {
    const k = z.k;
    while (k.childNodes.length > 1) k.lastChild.remove();
    if (extra.klartext) { const d = document.createElement("div"); d.className = "kt kt-" + (extra.art || "abk"); d.textContent = extra.klartext; k.appendChild(d); }
    if (this.funk && this.funk.art === "text" && typeof klartextJeWort === "function" && !extra.ohneWoerterbuch) {
      const woerter = z.text.toUpperCase().split(/\s+/).filter(w => w && w.length <= 12);
      const erg = klartextJeWort(woerter, true);
      const gesehen = new Set();
      for (const r of erg) for (const e of r.eintraege) {
        if (!["abk", "q", "ruf", "kennung", "uebersetzt"].includes(e.art) || gesehen.has(e.wort) || e.wort.length < 2) continue;
        gesehen.add(e.wort);
        const d = document.createElement("div"); d.className = "kt kt-" + e.art;
        const b = document.createElement("b"); b.setAttribute("data-roh", ""); b.textContent = e.wort;
        d.append(b, document.createTextNode(e.text)); k.appendChild(d);
        if (gesehen.size >= 6) break;
      }
    }
    if (k.childNodes.length === 1) { const d = document.createElement("div"); d.className = "kt kt-leer"; d.textContent = "–"; k.appendChild(d); }
  }
  _funkAngleichen() {
    if (this._funkAngleichenGeplant) return;
    this._funkAngleichenGeplant = true;
    requestAnimationFrame(() => {
      this._funkAngleichenGeplant = false;
      this._ausgabenBuendig();
      for (const z of this._funkZeilen) { z.m.style.minHeight = ""; z.k.style.minHeight = ""; }
      if (!this._funkNebeneinander()) return;
      const h = this._funkZeilen.map(z => Math.ceil(Math.max(z.m.getBoundingClientRect().height, z.k.getBoundingClientRect().height)));
      this._funkZeilen.forEach((z, i) => { z.m.style.minHeight = z.k.style.minHeight = h[i] + "px"; });
    });
  }
  // Kurzer Name der aktiven Funkart für Meldungen, z. B. „RTTY“, „FT8“, „DCF77“
  _funkKurzname() {
    const f = this.funk; if (!f) return "Morse";
    return ({ dcf77: "DCF77", ncdxf: "NCDXF-Baken", fax: "Wetterfax" })[f.id] || f.name.split(" (")[0];
  }
  _funkChronologisch() {
    return this._funkZeilen.map(z => `${z.m.firstChild.textContent}  ${z.text}`).join("\n");
  }

  // Bilder (Wetterfax, SSTV): neuestes oben, mit „Groß“ und „Speichern“
  _funkBild(canvas, titel) {
    const box = $("funk-ansicht");
    box.querySelector(".leer")?.remove();
    const fig = document.createElement("figure"); fig.className = "funk-bild";
    const cap = document.createElement("figcaption"); cap.textContent = /UTC/.test(titel || "") ? titel : `${titel || "Bild"} · ${DSP.utc()} UTC`;
    const knoepfe = document.createElement("div"); knoepfe.className = "knopfreihe";
    const gross = document.createElement("button"); gross.className = "taste klein"; gross.textContent = "⤢ Groß";
    gross.setAttribute("data-hilfe", "Groß anzeigen|Zeigt dieses Bild in voller Größe. Schließen mit ✕ oder Esc.");
    // Kopie des Bildes, um die gewählte Drehung (0/90/180/270°) gedreht – für „Groß“ und „Speichern“
    const gedreht = () => {
      const d = +(fig.dataset.drehung || 0), c = document.createElement("canvas");
      const quer = d === 90 || d === 270;
      c.width = quer ? canvas.height : canvas.width; c.height = quer ? canvas.width : canvas.height;
      const g = c.getContext("2d"); g.translate(c.width / 2, c.height / 2); g.rotate(d * Math.PI / 180);
      g.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
      return c;
    };
    gross.onclick = () => this._funkGross(cap.textContent, () => { const c = gedreht(); c.className = "funk-gross-bild"; return c; });
    const sp = document.createElement("button"); sp.className = "taste klein"; sp.textContent = "💾 Speichern";
    sp.setAttribute("data-hilfe", "Bild speichern|Speichert das Bild als PNG-Datei in deinen Download-Ordner (Dateiname mit Funkart und Uhrzeit).");
    sp.onclick = () => { const a = document.createElement("a"); a.download = `weltempfaenger_${this.funk ? this.funk.id : "bild"}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`; a.href = gedreht().toDataURL("image/png"); a.click(); };
    const dreh = document.createElement("button"); dreh.className = "taste klein"; dreh.textContent = "⟳ Drehen";
    dreh.setAttribute("data-hilfe", "Bild drehen|Dreht das Bild um 90° im Uhrzeigersinn. Der DWD sendet viele Wetterkarten hochkant – nach einmal Drehen stehen Beschriftung und Karte richtig.\nDie Drehung gilt auch für „Groß“ und „Speichern“.");
    dreh.onclick = () => {
      fig.dataset.drehung = (+(fig.dataset.drehung || 0) + 90) % 360;
      const d = +fig.dataset.drehung;
      canvas.style.display = d ? "none" : "";
      fig.querySelector(".funk-dreh-bild")?.remove();
      if (d) { const c = gedreht(); c.className = "funk-canvas funk-dreh-bild"; canvas.after(c); }
    };
    // laufendes Bild: gedrehte Ansicht regelmäßig auffrischen
    fig._auffrischen = () => { if (+(fig.dataset.drehung || 0)) { const alt = fig.querySelector(".funk-dreh-bild"); const c = gedreht(); c.className = "funk-canvas funk-dreh-bild"; alt ? alt.replaceWith(c) : canvas.after(c); } };
    knoepfe.append(gross, dreh, sp);
    if (this.funk && this.funk.id === "fax") fig.dataset.drehung = 0;
    canvas.classList.add("funk-canvas");
    fig.append(cap, canvas, knoepfe);
    box.prepend(fig);
    while (box.querySelectorAll("figure").length > 12) box.lastElementChild.remove();
    box.scrollTop = 0;
  }
  _funkBildNeu() {
    // gedrehte Ansicht höchstens alle 2 s neu zeichnen (das Original-Canvas wird direkt angezeigt)
    const jetzt = Date.now(); if (jetzt - (this._bildNeuZeit || 0) < 2000) return; this._bildNeuZeit = jetzt;
    const f = $("funk-ansicht").querySelector("figure"); if (f && f._auffrischen) f._auffrischen();
  }
  _funkGross(titel, inhalt) {
    $("funk-gross-titel").textContent = titel;
    const g = $("funk-gross"); g.innerHTML = "";
    g.appendChild(inhalt());
    $("dlg-funk").classList.remove("versteckt");
  }

  // Karten (FT8, FT4, WSPR, NCDXF): Leaflet-Karte in der Spalte, groß im Dialog
  _funkKarteSetzen(punkte) {
    this._funkPunkte = punkte;
    const box = $("funk-ansicht");
    if (typeof L === "undefined") { box.textContent = "Karte nicht verfügbar (keine Verbindung zum Kartendienst)."; return; }
    if (!this._funkKarte) {
      box.innerHTML = "";
      const kopf = document.createElement("div"); kopf.className = "knopfreihe funk-karten-kopf";
      const gross = document.createElement("button"); gross.className = "taste klein"; gross.textContent = "⤢ Groß";
      gross.setAttribute("data-hilfe", "Karte groß|Öffnet die Weltkarte bildschirmfüllend. Punkte anklicken zeigt Rufzeichen, Land und Signalstärke.");
      gross.onclick = () => this._funkGross((this.funk ? this.funk.name : "Karte") + " – gehörte Stationen", () => {
        const d = document.createElement("div"); d.className = "funk-gross-karte";
        setTimeout(() => { const k = this._karteBauen(d); this._kartePunkte(k, this._funkPunkte); }, 50);
        return d;
      });
      const info = document.createElement("span"); info.className = "funk-karten-info";
      kopf.append(info, gross);
      const d = document.createElement("div"); d.className = "funk-karte";
      box.append(kopf, d);
      this._funkKarte = this._karteBauen(d);
      this._funkKarte.on("dragstart zoomstart", () => { if (!this._funkKarte._autoZoom) this._funkKarte._vonHand = true; });
    }
    this._kartePunkte(this._funkKarte, punkte);
    // Ausschnitt automatisch auf die gehörten Stationen legen, solange man die Karte nicht selbst verschoben hat
    const ll = punkte.filter(p => p.lat != null).map(p => [p.lat, p.lon]);
    if (ll.length && !this._funkKarte._vonHand) {
      const st = this.einst.standort || { lat: 51.16, lon: 10.45 };
      this._funkKarte._autoZoom = true;
      this._funkKarte.fitBounds(L.latLngBounds([...ll, [st.lat, st.lon]]), { padding: [12, 12], maxZoom: 5 });
      setTimeout(() => { if (this._funkKarte) this._funkKarte._autoZoom = false; }, 600);
    }
    const i = box.querySelector(".funk-karten-info"); if (i) i.textContent = `${punkte.length} Station${punkte.length === 1 ? "" : "en"}`;
  }
  _karteBauen(el) {
    const k = L.map(el, { worldCopyJump: true, attributionControl: true }).setView([45, 10], 2);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 8, attribution: "© OpenStreetMap" }).addTo(k);
    const st = this.einst.standort || { lat: 51.16, lon: 10.45 };
    L.circleMarker([st.lat, st.lon], { radius: 5, color: "#000", fillColor: "#fff", fillOpacity: 1, weight: 2 }).bindTooltip("Dein Standort").addTo(k);
    k._punkte = L.layerGroup().addTo(k);
    setTimeout(() => k.invalidateSize(), 100);
    return k;
  }
  _kartePunkte(k, punkte) {
    k._punkte.clearLayers();
    for (const p of punkte) {
      if (p.lat == null || p.lon == null) continue;
      L.circleMarker([p.lat, p.lon], { radius: p.gross ? 7 : 5, color: "#111", weight: 1, fillColor: p.farbe || "#3fa9f5", fillOpacity: .9 })
        .bindTooltip(p.text || "").addTo(k._punkte);
    }
  }

  // ---------------------------------------------------------------- Morse- und Klartext-Spalte
  // Vorgabe: JEDE neue Erkennung steht OBERHALB der vorherigen, in beiden Spalten.
  // Aufbau: eine Zeile pro Morsewort (oberste Zeile = gerade entstehendes Wort mit Schreibmarke),
  // darunter die fertigen Wörter, die neuesten oben. Abschnittswechsel (Frequenz/Betriebsart oder Pause > 4 s)
  // erscheinen als dünne Trennlinie. Zu jeder Morsezeile gehört genau eine Klartext-Zeile mit gleicher Nummer,
  // gleichem Zeitstempel und gleicher Höhe.
  _hinweiseAnlegen() {
    for (const id of ["morse-text", "klartext-text"]) {
      const box = $(id);
      if (box.querySelector(".neu-hinweis")) continue;
      const h = document.createElement("button");
      h.type = "button"; h.className = "neu-hinweis versteckt"; h.textContent = "▲ neue Meldungen";
      h.onclick = () => { $("morse-text").scrollTop = 0; $("klartext-text").scrollTop = 0; };
      box.prepend(h);
      box.addEventListener("scroll", () => { if (box.scrollTop < 30) h.classList.add("versteckt"); });
    }
  }
  _spaltenKoppeln() {
    // Stehen die Spalten nebeneinander, blättern sie gemeinsam (die Zeilen sind gleich hoch).
    const m = $("morse-text"), k = $("klartext-text");
    let sperre = false;
    const sync = (von, nach) => () => {
      if (sperre || !this._nebeneinander()) return;
      sperre = true; nach.scrollTop = von.scrollTop; requestAnimationFrame(() => sperre = false);
    };
    m.addEventListener("scroll", sync(m, k)); k.addEventListener("scroll", sync(k, m));
    window.addEventListener("resize", () => { this._zeilenAngleichen(); this._ausgabenBuendigPlanen(); });
    new ResizeObserver(() => this._ausgabenBuendigPlanen()).observe($("morse"));
    setTimeout(() => this._ausgabenBuendig(), 300);
  }
  _nebeneinander() {
    if (document.body.classList.contains("ohne-klartext")) return false;
    const a = $("morse-text").getBoundingClientRect(), b = $("klartext-text").getBoundingClientRect();
    if (!(a.width > 0 && b.width > 0)) return false;
    const nebeneinander = a.right <= b.left + 4 || b.right <= a.left + 4;
    const ueberlappen = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 40;
    return nebeneinander && ueberlappen;
  }
  // Beide Textfelder oben bündig ausrichten, damit Morsezeile und Klartext-Zeile genau nebeneinander stehen
  _spaltenBuendig() { this._ausgabenBuendig(); }
  // Vorgabe: Die Ausgabefelder der beiden Spalten beginnen auf genau gleicher Höhe – immer, auch ohne Text.
  // Je nach Design stehen über den Feldern unterschiedlich hohe Kopfzeilen; der Unterschied wird ausgeglichen.
  _ausgabenBuendig() {
    const paare = [["morse-text", "klartext-text"], ["funk-text", "funk-klartext"], ["funk-text", "funk-ansicht"]];
    for (const [a, b] of paare) { $(a).style.marginTop = ""; $(b).style.marginTop = ""; }
    // Knopfzeilen unter beiden Spalten gleich hoch, damit auch die Unterkanten der Felder gleich liegen
    const kz = [...document.querySelectorAll("#morse .morse-knoepfe")];
    kz.forEach(z => z.style.minHeight = "");
    const kr = kz.map(z => z.getBoundingClientRect());
    if (kr.length === 2 && kr[0].width && kr[1].width && Math.abs(kr[0].top - kr[1].top) < 80 && (kr[0].right <= kr[1].left + 4 || kr[1].right <= kr[0].left + 4)) {
      const hmax = Math.max(kr[0].height, kr[1].height); kz.forEach(z => z.style.minHeight = hmax + "px");
    }
    for (const [a, b] of paare) {
      const A = $(a), B = $(b), ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect();
      if (!(ra.width > 0 && rb.width > 0)) continue;
      const neben = (ra.right <= rb.left + 4 || rb.right <= ra.left + 4) && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 40;
      if (!neben) continue;
      const d = ra.top - rb.top;
      if (d > 0.5) B.style.marginTop = d + "px"; else if (d < -0.5) A.style.marginTop = -d + "px";
    }
  }
  _ausgabenBuendigPlanen() {
    if (this._buendigGeplant) return;
    this._buendigGeplant = true;
    requestAnimationFrame(() => { this._buendigGeplant = false; this._ausgabenBuendig(); });
  }
  _zeilenAngleichen(nurNr) {
    if (this._angleichenGeplant) return;
    this._angleichenGeplant = true;
    requestAnimationFrame(() => {
      this._angleichenGeplant = false;
      const paare = [];
      for (const a of this._abschnitte) {
        paare.push([a.mTrenn, a.kTrenn]);
        for (const w of a.worte) paare.push([w.mEl, w.kEl]);
      }
      if (this._live) paare.push([this._live.mEl, this._live.kEl]);
      this._spaltenBuendig();
      const neben = this._nebeneinander();
      for (const [m, k] of paare) { m.style.minHeight = ""; k.style.minHeight = ""; }
      if (!neben) return;
      const hoehen = paare.map(([m, k]) => Math.ceil(Math.max(m.getBoundingClientRect().height, k.getBoundingClientRect().height)));
      paare.forEach(([m, k], i) => { m.style.minHeight = k.style.minHeight = hoehen[i] + "px"; });
    });
  }
  _obenEinfuegen(box, el) {
    const h = box.querySelector(".neu-hinweis");
    if (h) h.after(el); else box.prepend(el);
  }
  _obenHalten() {
    for (const id of ["morse-text", "klartext-text"]) {
      const box = $(id);
      if (box.scrollTop < 30) box.scrollTop = 0;
      else box.querySelector(".neu-hinweis")?.classList.remove("versteckt");
    }
  }
  _zeitStempel() {
    return new Date().toISOString().slice(11, 19);
  }
  _abschnittBeginnen() {
    const kopf = `${this._zeitStempel()} UTC · ${fmtKhz(this.st.freq, 2)} kHz · ${MODI[this.st.mode].name}`;
    const n = ++this._zeilenNr;
    const mk = (cls) => { const d = document.createElement("div"); d.className = cls; d.dataset.n = n; d.textContent = "▲ " + kopf; return d; };
    const a = { n, kopf, worte: [], mTrenn: mk("m-trenn"), kTrenn: mk("m-trenn kt-trenn") };
    this._obenEinfuegen($("morse-text"), a.mTrenn);
    this._obenEinfuegen($("klartext-text"), a.kTrenn);
    this._abschnitte.push(a);
    this._abschnitt = a;
    this._aufraeumen();
  }
  _aufraeumen() {
    // höchstens 500 Wortzeilen behalten; die ältesten stehen unten und fallen weg
    let summe = this._abschnitte.reduce((s, a) => s + a.worte.length, 0);
    while (summe > 500 && this._abschnitte.length) {
      const a = this._abschnitte[0];
      if (a.worte.length) { const w = a.worte.shift(); w.mEl.remove(); w.kEl.remove(); summe--; }
      if (!a.worte.length) { if (a === this._abschnitt) break; a.mTrenn.remove(); a.kTrenn.remove(); this._abschnitte.shift(); }
    }
  }
  _zeileAnlegen(text) {
    const n = ++this._zeilenNr, zeit = this._zeitStempel();
    const stempel = `${zeit} · ${fmtKhz(this.st.freq, 1)}`;
    const mEl = document.createElement("div"); mEl.className = "m-zeile m-live"; mEl.dataset.n = n;
    mEl.innerHTML = `<span class="m-zeit"></span><span class="m-wort" data-roh></span><span class="m-cursor">▌</span>`;
    mEl.firstChild.textContent = stempel;
    const kEl = document.createElement("div"); kEl.className = "kt-zeile kt-live"; kEl.dataset.n = n;
    kEl.innerHTML = `<span class="m-zeit"></span><div class="kt kt-warte">…</div>`;
    kEl.firstChild.textContent = stempel;
    this._obenEinfuegen($("morse-text"), mEl);
    this._obenEinfuegen($("klartext-text"), kEl);
    return { n, zeit, text, mEl, kEl };
  }
  _wortAbschliessen() {
    const w = this._live; if (!w) return;
    this._live = null;
    w.mEl.classList.remove("m-live"); w.mEl.querySelector(".m-cursor")?.remove();
    w.kEl.classList.remove("kt-live");
    this._abschnitt.worte.push(w);
    this._aufraeumen();
    this._abschnittUebersetzen(this._abschnitt);
  }
  // Übersetzt die letzten 40 Wörter eines Abschnitts neu. Nachträgliche Korrekturen (z. B. „U A 4 A N V“ → UA4ANV)
  // ersetzen die betroffenen Zeilen an Ort und Stelle, die Reihenfolge bleibt.
  _abschnittUebersetzen(a, alle) {
    const ohneStoer = $("klartext-filter").checked;
    const start = alle ? 0 : Math.max(0, a.worte.length - 40);
    const teil = a.worte.slice(start);
    const erg = klartextJeWort(teil.map(w => w.text));
    teil.forEach((w, i) => {
      const r = erg[i], k = w.kEl;
      while (k.childNodes.length > 1) k.lastChild.remove();
      let nurStoer = !r.teilVon && r.eintraege.length > 0;
      if (r.teilVon) {
        const d = document.createElement("div"); d.className = "kt kt-teil";
        d.textContent = (window.SPRACHE === "en" ? "↳ part of " : "↳ gehört zu ") + r.teilVon;
        k.appendChild(d);
      }
      for (const e of r.eintraege) {
        if (e.art !== "stoer") nurStoer = false;
        const d = document.createElement("div");
        d.className = "kt kt-" + e.art;
        const b = document.createElement("b"); b.setAttribute("data-roh", ""); b.textContent = e.wort;
        d.append(b, document.createTextNode(e.text));
        if (e.teile) { const sm = document.createElement("small"); sm.textContent = (window.SPRACHE === "en" ? "  (word spaces added: " : "  (Wortabstände ergänzt: ") + e.teile.join(" ") + ")"; d.appendChild(sm); }
        k.appendChild(d);
      }
      const weg = ohneStoer && nurStoer;
      w.mEl.classList.toggle("versteckt", weg); k.classList.toggle("versteckt", weg);
    });
    this._zeilenAngleichen();
  }
  _klartextAlleNeu() {
    // z. B. nach Umschalten des Filters oder neuen DX-Cluster-Spots
    for (const a of this._abschnitte || []) this._abschnittUebersetzen(a, true);
  }
  _morseChronologisch() {
    const teile = [];
    for (const a of this._abschnitte || []) {
      const w = a.worte.map(x => x.text);
      if (this._live && a === this._abschnitt) w.push(this._live.text);
      if (w.length) teile.push(a.kopf + "\n" + w.join(" "));
    }
    return teile.join("\n\n");
  }

  _morseNeu() { this.morse.reset(); this._wortAbschliessen(); this._abschnitt = null; this._morseStatus({ erkannt: false }); }
  _morseText(z, info) {
    const jetzt = performance.now();
    if (this._abschnitt && jetzt - (this._morseLetztes || 0) > 4000 && z.trim()) { this._wortAbschliessen(); this._abschnitt = null; }
    this._morseLetztes = jetzt;
    // Zeichen einzeln verarbeiten: Leerzeichen = Wortende, alles andere gehört zum aktuellen Wort
    const stuecke = z.replace(/\s+/g, " ").split(/( )/).filter(s => s !== "");
    for (const s of stuecke) {
      if (s === " ") { this._wortAbschliessen(); continue; }
      if (!this._abschnitt) {
        $("morse-text").querySelector(".leer")?.remove(); $("klartext-text").querySelector(".leer")?.remove();
        this._abschnittBeginnen();
      }
      if (!this._live) this._live = this._zeileAnlegen("");
      this._live.text += s;
      this._live.mEl.querySelector(".m-wort").textContent = this._live.text;
    }
    this._obenHalten();
    this._zeilenAngleichen();
  }
  _morseStatus(st) {
    if (this.funkDek) return;
    const led = $("morse-led"), txt = $("morse-status");
    if (!this.morse || !this.morse.an) { led.className = "led aus"; txt.textContent = "ausgeschaltet"; }
    else if (!this.verbunden) { led.className = "led aus"; txt.textContent = "bereit (nicht verbunden)"; }
    else if (this.st.mode === "nbfm") { led.className = "led aus"; txt.textContent = "in FM nicht möglich"; }
    else if (st.erkannt) {
      led.className = "led an";
      // Breites Sprachfilter (LSB/USB) lässt oft mehrere Morsesender gleichzeitig durch -> viele Lesefehler
      const breit = ["lsb", "usb"].includes(this.st.mode) && (this.bw[this.st.mode] || 0) > 1000;
      txt.textContent = breit ? "Morse erkannt (Dekoder filtert selbst schmal; bei vielen Sendern hilft CW)" : "Morse erkannt";
    }
    else if (st.abstand > 8) { led.className = "led warte"; txt.textContent = "sucht Morsezeichen …"; }
    else { led.className = "led aus"; txt.textContent = "kein Morsesignal"; }
    if (st.erkannt === false && !st.wpm) { $("morse-wpm").textContent = "–"; $("morse-ton").textContent = "–"; $("morse-snr").textContent = "–"; return; }
    $("morse-wpm").textContent = st.erkannt ? (st.wpm ?? "–") : "–";
    $("morse-ton").textContent = st.ton ?? (st.quelle === "Signalstärke" ? "AM" : "–");
    $("morse-snr").textContent = st.abstand ?? "–";
  }

  anleitung() {
    const f = $("anleitung-rahmen");
    // Englisch: anleitung_en.html, falls vorhanden – sonst die deutsche Anleitung
    const ziel = SPRACHE === "en" ? "anleitung_en.html" : "anleitung.html";
    if (f.dataset.quelle !== ziel) {
      f.dataset.quelle = ziel;
      if (ziel === "anleitung.html") f.src = ziel;
      else fetch(ziel, { method: "HEAD", cache: "no-store" }).then(r => { f.src = r.ok ? ziel : "anleitung.html"; }).catch(() => { f.src = "anleitung.html"; });
    }
    $("dlg-anleitung").classList.remove("versteckt");
  }

  // Sprachumschaltung (sprache.js): Texte im DOM übersetzt sprache.js selbst; hier nur, was gezeichnet,
  // als Attribut ohne Textknoten (optgroup-Label) oder mit Zahlenformat einmalig aufgebaut wurde.
  _spracheWechsel() {
    document.querySelectorAll(".t-komma").forEach(b => b.textContent = window.SPRACHE === "en" ? "." : ",");
    this._frequenzAnzeige();
    document.querySelectorAll("optgroup[data-de]").forEach(og => { og.label = tr(og.dataset.de); });
    const f = $("anleitung-rahmen"); f.removeAttribute("src"); delete f.dataset.quelle;
    this._passband(); this._modusAnzeige(); this._frequenzAnzeige(); this._baenderHilfe();
    if (this.wf && this.wf.span) this._wfBereich();
    this._speicherZeigen();
    if (this.funk) {   // Senderliste der Funkart: Frequenzen im neuen Zahlenformat
      const ss = $("funk-sender");
      [...ss.options].forEach(o => { const s = o.value !== "" && this.funk.stationen && this.funk.stationen[+o.value]; if (s) o.textContent = `${s.name} · ${fmtKhz(s.khz, s.khz % 1 ? 1 : 0)} kHz`; });
    }
    this._jetztLaden();
    if (this.verbunden) this._spotsLaden();
    this._klartextAlleNeu();
    this._funkAngleichen && this._funkZeilen && this._funkAngleichen();
    this._zeilenAngleichen();
  }
}

const app = new App();
window.addEventListener("DOMContentLoaded", () => app.start());
