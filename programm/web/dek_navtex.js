// NAVTEX-Dekoder (SITOR-B / FEC, 100 Bd, 170 Hz Shift, CCIR-476-Code) für den Weltempfänger.
// Ablauf: Spektrum -> Tonpaar (170 Hz Abstand) suchen -> zwei Tonfilter -> Bittakt nachführen (synchron, 100 Bd)
// -> 7-Bit-Zeichen mit genau 4 Einsen finden (Zeichenraster + Polarität) -> Zeitdiversität: jedes Zeichen kommt
// zweimal (DX und RX, 5 Zeichenplätze versetzt) -> Text. Nachrichtenkopf „ZCZC B1B2B3B4“ wird auf Deutsch erklärt.
"use strict";

(() => {
  // ------------------------------------------------------------------ CCIR 476 (Werte wie in der Tabelle; gesendet wird das
  // NIEDRIGSTWERTIGE Bit zuerst – an echten Aufnahmen von Pinneberg/Hamburg geprüft; 1 = Mark = höherer Ton bei USB)
  const TAB = {
    0x47: ["A", "-"], 0x72: ["B", "?"], 0x1D: ["C", ":"], 0x53: ["D", ""], 0x56: ["E", "3"], 0x1B: ["F", "!"],
    0x35: ["G", "&"], 0x69: ["H", "#"], 0x4D: ["I", "8"], 0x17: ["J", ""], 0x1E: ["K", "("], 0x65: ["L", ")"],
    0x39: ["M", "."], 0x59: ["N", ","], 0x71: ["O", "9"], 0x2D: ["P", "0"], 0x2E: ["Q", "1"], 0x55: ["R", "4"],
    0x4B: ["S", "'"], 0x74: ["T", "5"], 0x4E: ["U", "7"], 0x3C: ["V", "="], 0x27: ["W", "2"], 0x3A: ["X", "/"],
    0x2B: ["Y", "6"], 0x63: ["Z", "+"], 0x5C: [" ", " "], 0x6C: ["\n", "\n"], 0x78: ["\r", "\r"],
  };
  const BUCHST_ZIFFER = {};    // Buchstabe -> Zeichen derselben Taste in Ziffernlage (nur Ziffern)
  for (const k in TAB) if (/[0-9]/.test(TAB[k][1])) BUCHST_ZIFFER[TAB[k][0]] = TAB[k][1];
  const C_LTRS = 0x5A, C_FIGS = 0x36, C_ALPHA = 0x0F, C_BETA = 0x33, C_RPT = 0x66, C_BLK = 0x6A;
  const GUELTIG = new Uint8Array(128);
  for (let c = 0; c < 128; c++) { let e = 0; for (let b = 0; b < 7; b++) e += (c >> b) & 1; GUELTIG[c] = e === 4 ? 1 : 0; }
  const GUELTIGE = [];   // alle 35 gültigen Zeichen
  for (let c = 0; c < 128; c++) if (GUELTIG[c]) GUELTIGE.push(c);

  // ------------------------------------------------------------------ Nachrichtenarten (B2) und Sender (B1)
  const ARTEN = {
    A: "Navigationswarnung", B: "Wetterwarnung (Sturm-/Starkwindwarnung)", C: "Eisbericht",
    D: "Such- und Rettungsinformation, Piraterie-Warnung (wird immer angezeigt)", E: "Wettervorhersage (Seewetterbericht)",
    F: "Lotsendienst-Meldung", G: "AIS-Meldung (früher: Decca)", H: "LORAN-Meldung", I: "nicht belegt (früher: Omega)",
    J: "Satellitennavigation (GNSS/GPS)-Meldung", K: "Meldung zu anderen elektronischen Navigationshilfen",
    L: "Navigationswarnung (Ergänzung zu A, z. B. Bohrinseln)", T: "Testmeldung (RW)",
    V: "Sondermeldung (national festgelegt)", W: "Sondermeldung (national festgelegt)", X: "Sondermeldung (national festgelegt)",
    Y: "Sondermeldung (national festgelegt)", Z: "Keine Meldungen vorhanden (QRU)",
  };
  // Sendezeit eines Kennbuchstabens: A = 00:00, B = 00:10, … X = 03:50 UTC, dann alle 4 Stunden
  const zeiten = (b) => {
    const m = (b.charCodeAt(0) - 65) * 10, z = [];
    for (let h = 0; h < 24; h += 4) { const t = h * 60 + m; z.push(String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0")); }
    return "je 10 min ab " + z.join(", ") + " UTC";
  };
  // [Kennbuchstabe, Ort, kHz, Gebiet, sicher]
  const SENDER = [
    ["S", "Pinneberg (Deutschland)", 518, "Deutsche Bucht, Nordsee – englisch", true],
    ["L", "Pinneberg (Deutschland)", 490, "Deutsche Bucht, Nord- und Ostsee – deutsch", true],
    ["E", "Niton (England)", 518, "Ärmelkanal, englisch", false],
    ["K", "Niton (England)", 518, "Ärmelkanal Süd/Frankreich-Küste, englisch", false],
    ["I", "Niton (England)", 490, "Ärmelkanal, Zusatzdienst (Wetter/Inshore), englisch", false],
    ["G", "Cullercoats (England)", 518, "Nordsee West, englisch", false],
    ["U", "Cullercoats (England)", 490, "Nordsee West, Zusatzdienst, englisch", false],
    ["O", "Portpatrick (Schottland)", 518, "Irische See, Westschottland, englisch", false],
    ["C", "Portpatrick (Schottland)", 490, "Irische See, Zusatzdienst, englisch", false],
    ["P", "Den Helder (Niederlande)", 518, "Niederländische Küste, englisch", false],
    ["M", "Oostende (Belgien)", 518, "Belgische Küste, südliche Nordsee, englisch", false],
    ["T", "Oostende (Belgien)", 518, "Belgische Küste, Zusatzsendungen, englisch", false],
    ["Q", "Malin Head (Irland)", 518, "Nordirland/Irische Nordküste, englisch", false],
    ["W", "Valentia (Irland)", 518, "Irische Süd-/Westküste, englisch", false],
    ["A", "Corsen (Frankreich)", 518, "Bretagne, Biskaya, englisch", false],
    ["E", "Corsen (Frankreich)", 490, "Bretagne, französisch", false],
    ["L", "Rogaland (Norwegen)", 518, "Südnorwegen, englisch", false],
    ["N", "Ørlandet (Norwegen)", 518, "Mittelnorwegen, englisch", false],
    ["B", "Bodø (Norwegen)", 518, "Nordnorwegen, englisch", false],
    ["V", "Vardø (Norwegen)", 518, "Barentssee, englisch", false],
    ["J", "Gislövshammar (Schweden)", 518, "Südliche Ostsee, englisch", false],
    ["I", "Grimeton (Schweden)", 518, "Kattegat, Skagerrak, englisch", false],
    ["H", "Bjuröklubb (Schweden)", 518, "Bottnischer Meerbusen, englisch", false],
    ["U", "Tallinn (Estland)", 518, "Finnischer Meerbusen, englisch", false],
    ["R", "Reykjavík (Island)", 518, "Island, englisch", false],
    ["D", "A Coruña (Spanien)", 518, "Nordwestspanien, englisch", false],
  ];
  const zuStation = ([b, ort, khz, gebiet, sicher]) => ({
    name: `${ort} – Kennung ${b}`, khz, dial: Math.round((khz - 1.7) * 10) / 10, modus: "usb", filter: [300, 2400],
    info: `NAVTEX ${khz === 518 ? "international (518 kHz)" : "national (490 kHz)"}, ${gebiet}, Kennbuchstabe ${b}${sicher ? "" : " (RW)"}`,
    zeiten: zeiten(b) + (sicher ? "" : " (RW)"),
  });

  // ------------------------------------------------------------------ FFT und Tonpaar-Suche (wie bei RTTY)
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const w = -2 * Math.PI / len, wr = Math.cos(w), wi = Math.sin(w);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = a + len / 2;
          const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  class Spektrum {
    constructor() { this.N = 2048; this.hop = 1024; this.fenster = new Float32Array(this.N);
      for (let i = 0; i < this.N; i++) this.fenster[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (this.N - 1));
      this.reset(); }
    reset() { this.puf = new Float32Array(this.N); this.fuell = 0; this.mittel = null; this.anzahl = 0; }
    futter(x, fertig) {
      for (let i = 0; i < x.length; i++) {
        this.puf[this.fuell++] = x[i];
        if (this.fuell === this.N) {
          const re = new Float64Array(this.N), im = new Float64Array(this.N);
          for (let k = 0; k < this.N; k++) re[k] = this.puf[k] * this.fenster[k];
          fft(re, im);
          const h = this.N / 2;
          if (!this.mittel) this.mittel = new Float64Array(h);
          const a = this.anzahl < 12 ? 1 / (this.anzahl + 1) : 0.08;   // lange Mittelung (~3 s): NAVTEX-Töne sind ruhig
          for (let k = 0; k < h; k++) this.mittel[k] += ((re[k] * re[k] + im[k] * im[k]) - this.mittel[k]) * a;
          this.anzahl++;
          this.puf.copyWithin(0, this.hop); this.fuell = this.N - this.hop;
          fertig();
        }
      }
    }
    // Tonpaar mit Abstand S suchen -> { lo, hi, snr } oder null
    paar(S, rate, fLo = 300, fHi = 2700) {
      const P = this.mittel; if (!P || this.anzahl < 6) return null;
      const df = rate / this.N, k0 = Math.ceil(fLo / df), k1 = Math.floor(fHi / df), off = S / df;
      const sm = new Float64Array(P.length);
      for (let k = 2; k < P.length - 2; k++) sm[k] = (P[k - 2] + P[k - 1] + P[k] + P[k + 1] + P[k + 2]) / 5;
      const s = Array.from(P.subarray(k0, k1 + 1)).sort((a, b) => a - b);
      const boden = s[Math.floor(s.length * 0.5)] || 1e-20;
      const wert = (x) => { const i = Math.floor(x), f = x - i; return sm[i] * (1 - f) + sm[i + 1] * f; };
      let best = null;
      for (let k = k0; k + off <= k1; k++) {
        const a = sm[k], b = wert(k + off), m = Math.min(a, b);
        if (best && m <= best.m) continue;
        if (Math.max(a, b) > m * 20) continue;
        best = { k, m };
      }
      if (!best) return null;
      const fein = (kk) => {
        let bi = Math.round(kk), bv = 0;
        for (let i = Math.round(kk) - 3; i <= Math.round(kk) + 3; i++) if (P[i] > bv) { bv = P[i]; bi = i; }
        const y0 = P[bi - 1], y1 = P[bi], y2 = P[bi + 1];
        const d = (y2 - y0) / (2 * (2 * y1 - y0 - y2) || 1);
        return (bi + Math.max(-0.5, Math.min(0.5, d))) * df;
      };
      let lo = fein(best.k), hi = fein(best.k + off);
      if (Math.abs((hi - lo) - S) > 15) { const mi = (lo + hi) / 2; lo = mi - S / 2; hi = mi + S / 2; }
      return { lo, hi, snr: 10 * Math.log10(best.m / boden) };
    }
  }

  // Pegelnachführung (ATC): je Ton Spitzenpegel („an“) und Rauschboden („aus“) verfolgen – schnell nach oben bzw.
  // unten, langsam zurück. Jeder Ton zählt so stark, wie er gerade aus dem Rauschen ragt (hilft bei selektivem
  // Schwund, wenn ein Ton zeitweise fast verschwindet). Ergebnis etwa -1 (Space) … +1 (Mark).
  // a = Geschwindigkeit des langsamen Nachlaufs pro Abtastwert, schnell = 32·a.
  function atcSchritt(z, m, s, a) {
    if (z.mE === 0) { z.mE = z.sE = Math.max(m, s) + 1e-12; z.mN = z.sN = Math.min(m, s); z.d = 0; }
    const b = a * 32;
    z.mE += (m - z.mE) * (m > z.mE ? b : a); z.sE += (s - z.sE) * (s > z.sE ? b : a);
    z.mN += (m - z.mN) * (m < z.mN ? b : a); z.sN += (s - z.sN) * (s < z.sN ? b : a);
    const em = Math.max(z.mE - z.mN, 1e-12), es = Math.max(z.sE - z.sN, 1e-12);
    const mc = Math.min(Math.max(m - z.mN, 0), em), sc = Math.min(Math.max(s - z.sN, 0), es);
    z.d = ((mc - em / 2) * em - (sc - es / 2) * es) / ((em * em + es * es) / 2);
    return z.d;
  }

  const BAUD = 100, SHIFT = 170, RING = 256, BITS = 8192;
  const FENSTER = 60;           // Zeichenplätze für die Rastersuche (4,2 s)

  class NavtexDekoder {
    constructor(ausgabe) {
      this.aus = ausgabe;
      this.spek = new Spektrum();
      this.reset();
    }
    reset() {
      this.spek.reset();
      this.rate = this.rate || 12000;
      this.n = 0; this.spZ = 0;
      // Ausgangslage: Standardtöne 1615/1785 Hz (Einstellfrequenz 1,7 kHz unter der Sendefrequenz, USB)
      this.paar = { snr: 0 }; this._mitte(1700); this.kand = null; this.kandZahl = 0; this.verloren = 99;
      this._demodNeu();
      this.erkannt = false; this.raster = null; this.naechsterDX = 0; this.quote = 0; this.korrigiert = 0; this.fehler = 0;
      this.umsch = 0; this.spalte = 0; this.warCR = false; this.kopfPuf = ""; this.meldung = null;
      this.letzterStatus = -1e12;
    }
    stop() { this._zeilenEnde(); this.reset(); }
    option() {}

    _demodNeu() {
      this.ring = [new Float64Array(RING), new Float64Array(RING), new Float64Array(RING), new Float64Array(RING)];
      this.sum = new Float64Array(4); this.osz = [[1, 0], [1, 0]]; this.atcZ = { mE: 0 };
      this.T = this.rate / BAUD; this.L = Math.round(this.T);
      this.ts = this.n + this.T; this.prevD = 0;
      this.bits = new Uint8Array(BITS); this.weich = new Float32Array(BITS); this.nb = 0; this.bitsSeitSuche = 0;
      this.raster = null; this.naechsterDX = 0;
      if (this.erkannt) this._zeilenEnde();
      this.erkannt = false;
    }

    audio(f32, rate) {
      if (rate !== this.rate) { this.rate = rate; this.reset(); }
      this.spek.futter(f32, () => this._spektrum());
      this._demod(f32);
      this._status();
    }

    _spektrum() {
      if (++this.spZ % 3 && this.paar) return;
      const p = this.spek.paar(SHIFT, this.rate);
      if (!p || p.snr < 4.5) {
        // Tonpaar nicht (mehr) sichtbar: trotzdem weiter auswerten – schwache Sender verschwinden im Spektrum
        // oft für Sekunden, sind aber noch lesbar. Die Ausgabe wird ohnehin über die Zeichenprüfung abgesichert.
        this.verloren++; this.paar.snr = p ? p.snr : 0;
        return;
      }
      // NAVTEX hat immer genau 170 Hz Shift: nur die Mitte verfolgen (die Einzelspitzen sind während des
      // Phasing-Signals leicht verschoben)
      const mitte = (p.lo + p.hi) / 2;
      if (Math.abs(mitte - this.paar.mitte) < 35) {
        this._mitte(this.paar.mitte + (mitte - this.paar.mitte) * 0.3);
        this.paar.snr = p.snr; this.verloren = 0; this.kandZahl = 0; return;
      }
      if (this.kand && Math.abs(mitte - this.kand) < 35) this.kandZahl++; else { this.kand = mitte; this.kandZahl = 1; }
      const noetig = this.erkannt ? 8 : 4;
      if (this.kandZahl >= noetig && p.snr >= 6 && (!this.erkannt || this.verloren > 40 || p.snr > this.paar.snr + 3)) {
        this.paar = { snr: p.snr }; this._mitte(mitte); this.verloren = 0; this.kandZahl = 0;
        this._demodNeu();
      } else this.verloren++;
    }

    _mitte(m) { this.paar.mitte = m; this.paar.lo = m - SHIFT / 2; this.paar.hi = m + SHIFT / 2; }

    _demod(x) {
      const rate = this.rate, w1 = 2 * Math.PI * this.paar.hi / rate, w0 = 2 * Math.PI * this.paar.lo / rate;
      const c1 = Math.cos(w1), s1 = Math.sin(w1), c0 = Math.cos(w0), s0 = Math.sin(w0);
      let [ar, ai] = this.osz[0], [br, bi] = this.osz[1];
      const [R0, R1, R2, R3] = this.ring, su = this.sum, L = this.L, T = this.T, atc = 1 / (T * 16);
      for (let i = 0; i < x.length; i++) {
        const v = x[i], n = this.n++, p = n & (RING - 1), q = (n - L) & (RING - 1);
        R0[p] = v * ar; R1[p] = v * ai; R2[p] = v * br; R3[p] = v * bi;
        let t = ar * c1 - ai * s1; ai = ar * s1 + ai * c1; ar = t;
        t = br * c0 - bi * s0; bi = br * s0 + bi * c0; br = t;
        su[0] += R0[p] - R0[q]; su[1] += R1[p] - R1[q]; su[2] += R2[p] - R2[q]; su[3] += R3[p] - R3[q];
        const m = Math.hypot(su[0], su[1]), s = Math.hypot(su[2], su[3]);
        const d = atcSchritt(this.atcZ, m, s, atc);
        // Bittakt: Nulldurchgänge liegen (nach dem Mittelwertfilter) eine halbe Bitdauer vor den Abtastzeitpunkten
        if ((this.prevD > 0) !== (d > 0)) {
          const tc = n - 1 + this.prevD / (this.prevD - d);
          let e = tc - (this.ts - T / 2);
          e -= Math.round(e / T) * T;
          this.ts += e * (this.erkannt ? 0.02 : 0.04);
        }
        this.prevD = d;
        if (n >= this.ts) { this.weich[this.nb & (BITS - 1)] = d; this._bit(d > 0 ? 1 : 0); this.ts += T; }
      }
      let g = Math.hypot(ar, ai); this.osz[0] = [ar / g, ai / g];
      g = Math.hypot(br, bi); this.osz[1] = [br / g, bi / g];
      if (this.n % (RING * 64) < x.length) {
        su.fill(0);
        for (let j = 0; j < L; j++) { const q = (this.n - 1 - j) & (RING - 1); su[0] += R0[q]; su[1] += R1[q]; su[2] += R2[q]; su[3] += R3[q]; }
      }
    }

    _bit(b) {
      this.bits[this.nb & (BITS - 1)] = b; this.nb++;
      if (++this.bitsSeitSuche >= 35) { this.bitsSeitSuche = 0; this._rasterSuchen(); }
      this._dekodieren();
    }
    // Weiche Entscheidung: Wie gut passt jedes der 35 gültigen Zeichen zu den Messwerten (eine oder zwei Kopien)?
    // Liefert das am besten passende Zeichen (Maximum-Likelihood, nutzt auch „unsichere“ Bits sinnvoll).
    _weich(pos1, pos2, inv) {
      const w = this.weich, sg = inv ? -1 : 1;
      let best = 0, bestM = -1e9;
      for (const c of GUELTIGE) {
        let m = 0;
        for (let i = 0; i < 7; i++) {
          const v = ((c >> i) & 1) ? 1 : -1;
          m += v * w[(pos1 + i) & (BITS - 1)];
          if (pos2 !== null) m += v * w[(pos2 + i) & (BITS - 1)];
        }
        if (m * sg > bestM) { bestM = m * sg; best = c; }
      }
      return best;
    }
    _code(pos, inv) {   // 7 Bit ab absoluter Bitposition, erstes empfangenes Bit = niedrigstwertiges
      let c = 0;
      for (let i = 0; i < 7; i++) c |= (this.bits[(pos + i) & (BITS - 1)] ^ inv) << i;
      return c;
    }

    // Zeichenraster (Bitversatz 0..6), Polarität und DX/RX-Lage aus den letzten Zeichen bestimmen
    _rasterSuchen() {
      const W = FENSTER * 7;
      if (this.nb < W + 14) return;
      const start = this.nb - W - 7;
      // Bewertung eines Rasters: gültige Zeichen zählen; die Phasing-Zeichen (α, Wiederholung) zählen etwas mehr,
      // denn das gleichförmige Phasing ergibt auch bei falschem Bitversatz „gültige“ Zeichen
      const bewerte = (o, inv) => {
        const p0 = start + ((o - start) % 7 + 7) % 7;
        let z = 0, s = 0;
        for (let j = 0; j < FENSTER; j++) { const c = this._code(p0 + 7 * j, inv); z += GUELTIG[c]; if (c === C_ALPHA || c === C_RPT) s += 0.5; }
        return { inv, o, z, p0, wert: z + s };
      };
      let best = null;
      for (let inv = 0; inv < 2; inv++) for (let o = 0; o < 7; o++) {
        const b = bewerte(o, inv);
        if (!best || b.wert > best.wert) best = b;
      }
      // DX/RX: gleiches Zeichen 5 Plätze später
      const gleich = [0, 0], arten = [new Set(), new Set()];
      for (let j = 0; j + 5 < FENSTER; j++) {
        const a = this._weich(best.p0 + 7 * j, null, best.inv), b = this._weich(best.p0 + 7 * (j + 5), null, best.inv);
        const par = (((best.p0 - best.o) / 7 + j) % 2 + 2) % 2;
        if (a === b && a !== C_ALPHA && a !== C_RPT) { gleich[par]++; arten[par].add(a); }
      }
      best.par = gleich[1] > gleich[0] ? 1 : 0;
      // nur verschiedene Zeichen zählen als Text (ein gleichförmiges Muster ist kein Text)
      best.paare = arten[best.par].size >= 3 ? gleich[best.par] : 0;
      this.quote = best.z / FENSTER;
      const r = this.raster;
      const wechsel = !r || r.o !== best.o || r.inv !== best.inv || (r.par !== best.par && best.paare >= 6);
      if (wechsel) {
        const altZ = r ? bewerte(r.o, r.inv).wert : -1;
        if (!r || best.wert > altZ + 4 || (r.par !== best.par && best.paare >= 6 && r.o === best.o && r.inv === best.inv)) {
          this.raster = { o: best.o, inv: best.inv, par: best.par };
          // nächstes DX-Zeichen: ab dem Fensteranfang (beim ersten Erkennen werden die letzten Sekunden nachgeliefert)
          let p = Math.max(best.p0, this.naechsterDX - 7);
          p = p + ((best.o - p) % 7 + 7) % 7;
          if (((((p - best.o) / 7) % 2) + 2) % 2 !== best.par) p += 7;
          this.naechsterDX = p;
        }
      }
      // erkannt, wenn deutlich mehr gültige Zeichen als bei Rauschen (≈ 27 %) UND viele Zeichen ihre Wiederholung
      // 5 Plätze später haben (das gibt es nur bei echtem SITOR-B/NAVTEX)
      this.paare = best.paare;
      if (!this.erkannt && this.quote >= 0.45 && best.paare >= 6 && this.verloren < 40) this.erkannt = true;   // Tonpaar in den letzten ~10 s gesehen
      else if (this.erkannt && (this.quote < 0.36 || best.paare < 2)) { this.erkannt = false; this._zeilenEnde(); }
    }

    _dekodieren() {
      const r = this.raster; if (!r) return;
      // Solange nicht erkannt: nichts ausgeben, aber die letzten ~20 Zeichen zum Nachliefern aufheben
      if (!this.erkannt) { while (this.naechsterDX < this.nb - 7 * 130) this.naechsterDX += 14; return; }
      // Ausgabe mit etwas Verzögerung: erst wenn auch die folgenden Zeichenplätze da sind, wird geprüft, ob die
      // Umgebung des Zeichens überwiegend gültige Zeichen enthält (sonst ist das Signal gerade weg -> nichts ausgeben)
      while (this.naechsterDX + 35 + 7 + 7 * 12 <= this.nb) {
        let p = this.naechsterDX;
        // Bitschlupf nachführen: passt das Zeichenraster um ein Bit verschoben in der Umgebung deutlich besser
        // (mehr gültige Zeichen), wird sofort umgestellt – sonst entstünde bis zur nächsten Rastersuche Zeichensalat
        const gueltig = (q) => { let z = 0; for (let j = -6; j < 16; j++) z += GUELTIG[this._code(q + 7 * j, r.inv)]; return z; };
        const g0 = gueltig(p), gm = gueltig(p - 1), gp = gueltig(p + 1);
        if (Math.max(gm, gp) >= g0 + 5) {
          const d = gm > gp ? -1 : 1;
          p += d; r.o = ((r.o + d) % 7 + 7) % 7;
        }
        this.naechsterDX = p;
        this.naechsterDX += 14;
        if (this.nb - p > BITS - 1200) continue;
        // Umgebung prüfen: stimmen erste Sendung (DX) und Wiederholung (RX) bei mehreren Nachbarzeichen überein?
        let gleich = 0;
        const arten = new Set();
        for (let j = -5; j <= 5; j++) {
          const q = p + 14 * j, a = this._weich(q, null, r.inv);
          if (a !== C_ALPHA && a !== C_RPT && a === this._weich(q + 35, null, r.inv)) { gleich++; arten.add(a); }
        }
        if (gleich < 3 || arten.size < 2) { this._zeilenEnde(); continue; }
        const dx = this._code(p, r.inv), rx = this._code(p + 35, r.inv);
        let c;
        if (GUELTIG[dx] && dx === rx) c = dx;
        else {
          // beide Kopien gemeinsam weich auswerten; ganz unsichere Zeichen als „_“
          c = this._weich(p, p + 35, r.inv);
          const a = this._weich(p, null, r.inv), b = this._weich(p + 35, null, r.inv);
          if (a !== c && b !== c) c = -1; else this.korrigiert++;
        }
        if (this.erkannt) this._zeichen(c);
      }
    }

    _zeichen(c) {
      if (c === C_ALPHA || c === C_BETA || c === C_RPT || c === C_BLK) return;
      if (c === C_LTRS) { this.umsch = 0; return; }
      if (c === C_FIGS) { this.umsch = 1; return; }
      const e = c < 0 ? "_" : (TAB[c] ? TAB[c][this.umsch] : "");
      if (!e) return;
      if (e === "\r" || e === "\n") {
        if (e === "\n" && this.warCR) { this.warCR = false; return; }
        this.warCR = e === "\r";
        this._ausgeben("\n"); return;
      }
      this.warCR = false;
      if (e === " " && this.spalte >= 70) { this._ausgeben("\n"); return; }
      if (this.spalte >= 78) this._ausgeben("\n");
      this._ausgeben(e);
    }
    _ausgeben(e) {
      if (e === "\n") { if (this.spalte > 0) this.aus.zeichen("\n"); this.spalte = 0; }
      else { this.aus.zeichen(e); this.spalte++; }
      // Kopf und Ende erkennen
      this.kopfPuf = (this.kopfPuf + (e === "\n" ? " " : e)).slice(-16);
      // Kopf „ZCZC B1B2B3B4“ – ein gestörtes Zeichen in „ZCZC“ wird geduldet; Ziffern, die wegen einer verlorenen
      // Ziffernumschaltung als Buchstaben ankommen (z. B. „UE“ statt „73“), werden zurückübersetzt
      const m = /(\S{4}) ?([A-Z_])([A-Z_])([0-9A-Z_]{2})$/.exec(this.kopfPuf);
      if (m) {
        let gleich = 0;
        for (let i = 0; i < 4; i++) if (m[1][i] === "ZCZC"[i]) gleich++;
        if (gleich >= 3) this._kopf(m[2], m[3], m[4].replace(/[A-Z]/g, ch => BUCHST_ZIFFER[ch] || "_"));
      }
      if (/NNNN$/.test(this.kopfPuf)) {
        this._zeilenEnde();
        this.aus.zeile("NNNN", { art: "info", roh: true, klartext: "Ende der Meldung" + (this.meldung ? ` ${this.meldung}` : "") + "." });
        this.meldung = null;
      }
    }
    _kopf(b1, b2, nr) {
      const f = this.aus.frequenz ? this.aus.frequenz() : 0;
      const khz = f > 480 && f < 500 ? 490 : f > 505 && f < 525 ? 518 : 0;
      const st = SENDER.filter(s => s[0] === b1 && (!khz || s[2] === khz));
      const sender = b1 === "_" ? "nicht lesbar (gestört)" : st.length ? st.map(s => `${s[1]}${s[2] !== khz ? ", " + s[2] + " kHz" : ""}${s[4] ? "" : " (RW)"}`).join(" oder ") : "Sender in dieser Liste nicht bekannt";
      const art = b2 === "_" ? "nicht lesbar (gestört)" : ARTEN[b2] || "reservierte/unbekannte Nachrichtenart";
      this.meldung = `${b1}${b2}${nr}`;
      this._zeilenEnde();
      this.aus.zeile(`ZCZC ${b1}${b2}${nr}`, { roh: true, art: b2 === "D" || b2 === "B" || (b2 === "A" && nr === "00") ? "warn" : "info",
        klartext: `Beginn einer NAVTEX-Meldung. B1 = ${b1}: Sender-Kennbuchstabe (${sender}). ` +
          `B2 = ${b2}: ${art}. B3B4 = ${nr}: laufende Nummer${nr.includes("_") ? " (teilweise gestört)" : ""}${nr === "00" ? " – 00 bedeutet: wichtige Meldung, wird immer ausgedruckt" : ""}.` });
    }
    _zeilenEnde() { if (this.spalte > 0) { this.aus.zeichen("\n"); this.spalte = 0; } }

    _status() {
      if (this.n - this.letzterStatus < this.rate / 4) return;
      this.letzterStatus = this.n;
      const p = this.paar, db = p ? String(Math.round(p.snr)) : "–";
      if (this.erkannt) {
        this.aus.status({ erkannt: true, werte: ["100", String(Math.round(p.hi - p.lo)), db],
          text: `NAVTEX erkannt: Töne ${Math.round(p.lo)}/${Math.round(p.hi)} Hz, gültige Zeichen ${Math.round(this.quote * 100)} %` +
            (this.korrigiert ? `, ${this.korrigiert} über Wiederholung repariert` : "") });
      } else if (this.verloren < 8) {
        this.aus.status({ erkannt: false, warte: true, werte: ["–", String(Math.round(p.hi - p.lo)), db],
          text: `Tonpaar ${Math.round(p.lo)}/${Math.round(p.hi)} Hz gefunden – suche Zeichenraster (${Math.round(this.quote * 100)} % gültig) …` });
      } else {
        this.aus.status({ erkannt: false, werte: ["–", "–", "–"], text: `Suche NAVTEX-Signal (zwei Töne, 170 Hz Abstand; horche bei ${Math.round(p.lo)}/${Math.round(p.hi)} Hz) …` });
      }
    }
  }

  funkartRegistrieren({
    id: "navtex",
    name: "NAVTEX (Seefunk-Warnungen)",
    art: "text",
    modus: "usb",
    filter: [300, 2400],
    werte: ["Bd", "Shift Hz", "dB"],
    hilfe: "NAVTEX – Warnungen für die Seefahrt|NAVTEX ist ein weltweiter Funkdienst, über den Küstenfunkstellen Navigations- und Wetterwarnungen, " +
      "Seewetterberichte und Such- und Rettungsmeldungen an Schiffe senden. Hauptfrequenz ist 518 kHz (englisch), dazu 490 kHz " +
      "(Landessprache, z. B. deutsch von Pinneberg).\n" +
      "Technik: SITOR-B – Fernschreiben mit 100 Baud und zwei Tönen im Abstand von 170 Hz. Jedes Zeichen hat 7 Schritte, davon genau 4 „Einsen“; " +
      "so erkennt der Empfänger gestörte Zeichen. Außerdem wird jedes Zeichen zweimal gesendet (zeitversetzt), damit ein kurzer Störknall " +
      "nicht gleich Buchstaben kostet (Vorwärts-Fehlerkorrektur, FEC).\n" +
      "Jede Meldung beginnt mit „ZCZC“ und einer Kennung aus 4 Zeichen (Sender, Art, Nummer) und endet mit „NNNN“. Die Kennung wird " +
      "rechts auf Deutsch erklärt. Die Sender wechseln sich im 10-Minuten-Takt ab (jeder Kennbuchstabe hat feste Zeiten, alle 4 Stunden).\n" +
      "Einstellung: USB, Einstellfrequenz 1,7 kHz unter der Sendefrequenz (516,3 kHz für 518 kHz) – die Töne liegen dann bei 1615 und 1785 Hz. " +
      "Nicht erkannte Zeichen erscheinen als „_“.",
    stationen: [
      ...SENDER.filter(s => s[2] === 518).map(zuStation),
      ...SENDER.filter(s => s[2] === 490).map(zuStation),
    ],
    erstelle: (ausgabe) => new NavtexDekoder(ausgabe),
  });
})();
