// Wetterfax (HF-Fax, WEFAX): Dekoder für Wetterkarten, die z. B. der Deutsche Wetterdienst (DWD) über Kurzwelle sendet.
// Prinzip: Ein Ton zwischen 1500 Hz (schwarz) und 2300 Hz (weiß) gibt die Helligkeit an; die Karte wird Zeile für
// Zeile (meist 120 Zeilen pro Minute) übertragen. Ein Startton (300 Hz Hell-Dunkel-Wechsel) kündigt eine Karte an,
// das Phasing-Signal (kurzer Strich je Zeile) zeigt, wo eine Zeile beginnt, ein Stoppton (450 Hz) beendet die Karte.
// Der Dekoder läuft vollständig im Browser (reines JavaScript) und meldet sich mit funkartRegistrieren() an.
"use strict";

(() => {

// ============================================================ Hilfsfunktionen

// Radix-2-FFT (in place), für die Abschätzung des Signal-Rausch-Abstands
function fftFax(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < h; j++) {
        const a = i + j, b = a + h;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

// FM-Demodulator: mischt den Ton um die Mittenfrequenz ins Basisband, filtert (Tiefpass) und
// berechnet aus der Phasendrehung von Abtastwert zu Abtastwert die momentane Tonhöhe in Hz.
class FaxFmDemod {
  constructor(rate, mitte, grenz) {
    this.rate = rate; this.mitte = mitte;
    let N = Math.round(47 * rate / 12000) | 1; N = Math.max(15, Math.min(191, N));
    this.N = N;
    this.h = new Float32Array(N);
    const fc = grenz / rate; let s = 0;
    for (let i = 0; i < N; i++) {
      const m = i - (N - 1) / 2;
      const si = m === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * m) / (Math.PI * m);
      this.h[i] = si * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (N - 1))); s += this.h[i];
    }
    for (let i = 0; i < N; i++) this.h[i] /= s;
    this.re = new Float32Array(2 * N); this.im = new Float32Array(2 * N); this.pos = 0;
    this.phi = 0; this.dphi = 2 * Math.PI * mitte / rate;
    this.pr = 0; this.pi = 0; this.k = rate / (2 * Math.PI);
  }
  // x: Eingang, f: Ausgang Frequenz (Hz)
  verarbeite(x, f) {
    const N = this.N, h = this.h, re = this.re, im = this.im;
    let phi = this.phi, pr = this.pr, pim = this.pi, pos = this.pos;
    const dphi = this.dphi, k = this.k, mitte = this.mitte;
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      const r = v * Math.cos(phi), q = -v * Math.sin(phi);
      phi += dphi; if (phi > 6.283185307179586) phi -= 6.283185307179586;
      // Doppelter Ringpuffer: Faltung ohne Modulo
      re[pos] = r; re[pos + N] = r; im[pos] = q; im[pos + N] = q;
      pos++; if (pos === N) pos = 0;
      let yr = 0, yi = 0;
      for (let t = 0; t < N; t++) { const c = h[t]; yr += c * re[pos + t]; yi += c * im[pos + t]; }
      const dr = yr * pr + yi * pim, di = yi * pr - yr * pim;
      f[i] = mitte + Math.atan2(di, dr) * k;
      pr = yr; pim = yi;
    }
    this.phi = phi; this.pr = pr; this.pi = pim; this.pos = pos;
  }
}

// Signal-Rausch-Abstand: Leistung im Nutzband im Vergleich zum Rauschen daneben (gemittelte Spektren)
class FaxSnr {
  constructor(rate) {
    this.rate = rate; this.N = rate > 24000 ? 4096 : 1024;
    this.puf = new Float32Array(this.N); this.n = 0;
    this.spek = new Float32Array(this.N / 2); this.anz = 0;
    this.db = 0;
  }
  dazu(x) {
    for (let i = 0; i < x.length; i++) {
      this.puf[this.n++] = x[i];
      if (this.n === this.N) { this.n = 0; this._fft(); }
    }
  }
  _fft() {
    const N = this.N, re = new Float32Array(N), im = new Float32Array(N);
    for (let i = 0; i < N; i++) re[i] = this.puf[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    fftFax(re, im);
    const a = this.anz < 4 ? 1 / (this.anz + 1) : 0.25; this.anz++;
    for (let i = 0; i < N / 2; i++) this.spek[i] += ((re[i] * re[i] + im[i] * im[i]) - this.spek[i]) * a;
    const df = this.rate / N, bin = f => Math.round(f / df);
    let sig = 0, ns = 0;
    for (let i = bin(1500); i <= bin(2300); i++) { sig += this.spek[i]; ns++; }
    const rausch = [];
    for (let i = bin(1050); i <= bin(1350); i++) rausch.push(this.spek[i]);
    for (let i = bin(2450); i <= bin(2650); i++) rausch.push(this.spek[i]);
    rausch.sort((p, q) => p - q);
    const r = rausch[rausch.length >> 1] || 1e-20;
    this.db = 10 * Math.log10(Math.max(1e-3, sig / ns / r - 1));
  }
}

function faxUtc(d) { return (d || new Date()).toISOString().slice(11, 16); }

// ============================================================ Dekoder

const FAX_D = 6;
const FAX_WK = 600;              // Breite der verkleinerten Zeilen für die Schräglauf-Schätzung                 // Untersetzung für die Ton-/Phasing-Erkennung (12 kHz -> 2 kHz)

class FaxDekoder {
  constructor(ausgabe) {
    this.aus = ausgabe;
    this.opt = { lpm: "120", ioc: "576", breite: "voll", start: "auto", abgleich: "auto", lage: "0" };
    this.rate = 0;
    this.reset();
  }

  option(id, wert) {
    this.opt[id] = String(wert);
    if (id === "start" && this.opt.start === "sofort" && this.rate) this._sofortStarten();
    else if ((id === "lpm" || id === "ioc" || id === "breite") && this.bild && this.bild.manuell) this._sofortStarten();
    else if (id === "abgleich" && this.bild && !this.bild.ausPhasing) {
      // neue Korrektur gilt ab sofort für die folgenden Zeilen
      const b = this.bild, P = this._periodeNominal(b.lpm);
      b.klein = this.opt.abgleich === "auto" ? (b.klein || []) : null;
      b.t0 = b.t0 + b.zeile * (b.P - P); b.P = P;
    }
  }

  reset() {
    if (this.bild) this._bildEnde("abgebrochen");
    this.rate = 0;
    this.bild = null;
  }

  stop() { if (this.bild) this._bildEnde("abgebrochen"); this.rate = 0; }

  // ---------------------------------------------------------- Einrichten bei erster Abtastrate
  _einrichten(rate) {
    this.rate = rate;
    this.demod = new FaxFmDemod(rate, 1900, 950);
    this.snr = new FaxSnr(rate);
    this.n = 0;                                       // Zähler Abtastwerte (volle Rate)
    this.R = Math.round(rate * 45);                   // Ringpuffer Helligkeit: 45 s
    this.hell = new Float32Array(this.R);
    this.fbuf = new Float32Array(4096);
    this.D = Math.max(1, Math.round(rate / 2000 * (FAX_D / 6)));
    this.fd = rate / this.D;                          // Rate der untersetzten Werte
    this.Rd = Math.round(this.fd * 60);
    this.dez = new Float32Array(this.Rd);             // untersetzte Helligkeit (60 s)
    this.dezF = new Float32Array(this.Rd);            // untersetzte Frequenz (für Mittelwert/Ablage)
    this.nd = 0; this.dSum = 0; this.dFSum = 0; this.dAnz = 0;
    this.hop = Math.round(this.fd / 4);               // Tonprüfung alle 0,25 s
    this.hopZ = 0;
    this.ablage = 0;                                  // gemessene Verstimmung in Hz (aus dem Startton)
    this.zustand = "warten";                          // warten | phasing | bild
    this.starttonAnz = 0; this.stopptonAnz = 0; this.starttonLuecke = 0; this.stopptonLuecke = 0; this.starttonIoc = 0; this.starttonBeginn = 0;
    this.starttonEnde = -1;                           // Zeitpunkt (nd), an dem der letzte Startton endete
    this.starttonFSum = 0; this.starttonFAnz = 0;
    this.phasingPruefZ = 0;
    this.ph = null;
    this.leise = 0;                                   // Dauer ohne Signal (s)
    this.statusZ = 0;
    this.q05 = 1500; this.q95 = 2300;
    this.lpmAktiv = this.opt.lpm === "auto" ? 120 : +this.opt.lpm;
    if (this.opt.start === "sofort") this._sofortStarten();
  }

  _periodeNominal(lpm) {
    const ppm = this.opt.abgleich === "auto" ? (this.letztePpm || 0) : +this.opt.abgleich;
    return this.rate * 60 / lpm * (1 + ppm * 1e-6);
  }

  // ---------------------------------------------------------- Ton-Eingang
  audio(f32, rate) {
    if (!f32 || !f32.length) return;
    if (!this.rate || Math.abs(rate - this.rate) > this.rate * 0.002) this._einrichten(rate);
    if (this.fbuf.length < f32.length) this.fbuf = new Float32Array(f32.length);
    const f = this.fbuf;
    this.demod.verarbeite(f32, f);
    this.snr.dazu(f32);
    const R = this.R, hell = this.hell, D = this.D, ab = this.ablage;
    for (let i = 0; i < f32.length; i++) {
      const fi = f[i];
      let b = (fi - 1500 - ab) / 800;
      b = b < -0.2 ? -0.2 : b > 1.2 ? 1.2 : b;
      hell[this.n % R] = b; this.n++;
      this.dSum += b; this.dFSum += fi; this.dAnz++;
      if (this.dAnz === D) {
        const j = this.nd % this.Rd;
        this.dez[j] = this.dSum / D; this.dezF[j] = this.dFSum / D;
        this.nd++; this.dSum = 0; this.dFSum = 0; this.dAnz = 0;
        if (++this.hopZ >= this.hop) { this.hopZ = 0; this._toenePruefen(); }
        if (this.zustand === "phasing") this._phasingVerfolgen();
      }
    }
    if (this.bild) this._zeilenZeichnen();
    this.statusZ += f32.length;
    if (this.statusZ >= this.rate / 4) { this.statusZ = 0; this._status(); }
  }

  // ---------------------------------------------------------- Start-/Stoppton (alle 0,25 s)
  _goertzelDez(f, N) {
    const w = 2 * Math.PI * f / this.fd, c = 2 * Math.cos(w);
    let s1 = 0, s2 = 0, sum = 0, sq = 0;
    const Rd = this.Rd, start = this.nd - N;
    for (let i = 0; i < N; i++) { const v = this.dez[(start + i) % Rd]; sum += v; sq += v * v; }
    const m = sum / N;
    for (let i = 0; i < N; i++) { const s = this.dez[(start + i) % Rd] - m + c * s1 - s2; s2 = s1; s1 = s; }
    const p = s1 * s1 + s2 * s2 - c * s1 * s2;          // ≈ (A·N/2)²
    const amp = 2 * Math.sqrt(Math.max(0, p)) / N;
    const varianz = sq / N - m * m;
    return { anteil: varianz > 1e-9 ? (amp * amp / 2) / varianz : 0, amp };
  }

  _toenePruefen() {
    const N = Math.round(this.fd / 2);
    if (this.nd < N) return;
    // Verstimmungs- und Pegelstatistik (5 %/95 % der Frequenz im letzten Fenster)
    const werte = [];
    for (let i = this.nd - N; i < this.nd; i += 4) werte.push(this.dezF[i % this.Rd]);
    werte.sort((p, q) => p - q);
    const q05 = werte[Math.floor(werte.length * 0.05)], q95 = werte[Math.floor(werte.length * 0.95)];
    this.q05 += (q05 - this.q05) * 0.3; this.q95 += (q95 - this.q95) * 0.3;
    const gut = this.snr.db > 3;
    this.leise = gut ? 0 : this.leise + 0.25;

    const t300 = this._goertzelDez(300, N), t675 = this._goertzelDez(675, N), t450 = this._goertzelDez(450, N);
    // Ein Ton zählt, wenn er den Großteil der Helligkeitsschwankung ausmacht. Kurze Aussetzer (Schwund,
    // Störungen) bis 0,5 s unterbrechen die Zählung nicht.
    const istTon = t => t.anteil > 0.3 && t.amp > 0.2;
    // Startton
    let ioc = 0;
    if (istTon(t300)) ioc = 576; else if (istTon(t675)) ioc = 288;
    if (ioc && (this.starttonAnz === 0 || ioc === this.starttonIoc)) {
      if (this.starttonAnz === 0) { this.starttonBeginn = this.nd - N; this.starttonFSum = 0; this.starttonFAnz = 0; }
      this.starttonAnz++; this.starttonIoc = ioc; this.starttonLuecke = 0;
      // Mittenfrequenz während des Starttons (gleich viel schwarz und weiß) -> Verstimmung
      let s = 0; for (let i = this.nd - N; i < this.nd; i++) s += this.dezF[i % this.Rd];
      this.starttonFSum += s / N; this.starttonFAnz++;
      if (this.starttonAnz === 6) this._starttonErkannt();
    } else if (this.starttonAnz && ++this.starttonLuecke > 2) {
      if (this.starttonAnz >= 6) this.starttonEnde = this.nd;
      this.starttonAnz = 0;
    }
    // Stoppton
    if (istTon(t450)) {
      if (this.stopptonAnz === 0) this.stopptonBeginn = this.nd - N;
      this.stopptonAnz++; this.stopptonLuecke = 0;
      if (this.stopptonAnz === 5 && this.bild) this._bildEnde("stoppton", this.stopptonBeginn);
    } else if (this.stopptonAnz && ++this.stopptonLuecke > 2) this.stopptonAnz = 0;

    // Phasing suchen (alle 0,5 s), solange keine Karte läuft
    if (this.zustand === "warten" && (this.phasingPruefZ ^= 1)) {
      const kand = this.opt.lpm === "auto" ? [120, 60, 90, 240] : [+this.opt.lpm];
      for (const lpm of kand) { if (this._phasingSuchen(lpm)) break; }
    }
    // Startton gehört, aber kein Phasing gefunden: nach 40 s trotzdem beginnen (falls Signal da)
    if (this.zustand === "warten" && this.starttonEnde > 0 && (this.nd - this.starttonEnde) / this.fd > 40) {
      this.starttonEnde = -1;
      if (gut) this._bildStart({ t0: this.n, P: this._periodeNominal(this.lpmAktiv), lpm: this.lpmAktiv, ausPhasing: false, grund: "Startton (ohne Phasing)" });
    }
    // Karte ohne Stoppton: nach langer Signalpause beenden
    if (this.bild && !this.bild.manuell && this.leise > 30) this._bildEnde("signal");
    if (this.bild && this.bild.zeile > this.bild.lpm * 30) this._bildEnde("laenge");
  }

  _starttonErkannt() {
    const ioc = this.starttonIoc;
    if (this.opt.ioc !== ioc + "") this.iocAuto = ioc; else this.iocAuto = 0;
    const m = this.starttonFSum / Math.max(1, this.starttonFAnz) - 1900;
    if (Math.abs(m) < 150) this.ablage = m;
    if (this.bild) this._bildEnde("neue Karte", this.starttonBeginn);
    if (this.zustand === "phasing") this.zustand = "warten";
    this.aus.zeile(`Wetterfax: Startton erkannt (IOC ${ioc}${Math.abs(this.ablage) >= 10 ? `, Verstimmung ${Math.round(this.ablage)} Hz ausgeglichen` : ""}) – warte auf Phasing`, { art: "info" });
  }

  // ---------------------------------------------------------- Phasing
  // Ein Phasing-Signal besteht aus Zeilen, die fast ganz eine Farbe haben und nur einen kurzen Strich (5 %)
  // der anderen Farbe enthalten. Liegt dieser Strich in vielen Zeilen nacheinander an derselben Stelle,
  // ist die Zeilenlänge bestätigt und der Zeilenanfang bekannt.
  _pulsInFenster(start, L, w, polar) {
    // start: Index (untersetzt) des Fensterbeginns, L Länge; sucht den Strich der Breite w (ohne Umlauf)
    const Rd = this.Rd, d = this.dez, pre = new Float32Array(L + 1);
    for (let j = 0; j < L; j++) pre[j + 1] = pre[j] + d[(start + j) % Rd];
    const ges = pre[L];
    const m = ges / L;
    const schwarzerStrich = polar !== undefined ? polar : m > 0.5;   // heller Hintergrund -> dunkler Strich
    let bestJ = 0, bestS = schwarzerStrich ? Infinity : -Infinity;
    for (let j = 0; j + w <= L; j++) {
      const s = pre[j + w] - pre[j];
      if (schwarzerStrich ? s < bestS : s > bestS) { bestS = s; bestJ = j; }
    }
    const pm = bestS / w, bg = (ges - bestS) / (L - w);
    // Gleichmäßigkeit des Hintergrunds (außerhalb des Strichs ± w)
    let sq = 0, an = 0;
    for (let j = 0; j < L; j++) {
      if (j > bestJ - w && j < bestJ + 2 * w) continue;
      const v = d[(start + j) % Rd] - bg; sq += v * v; an++;
    }
    const streu = Math.sqrt(sq / Math.max(1, an));
    // Schwerpunkt des Strichs (Bruchteile eines Werts)
    let sw = 0, sx = 0;
    for (let j = Math.max(0, bestJ - (w >> 1)); j < Math.min(L, bestJ + w + (w >> 1)); j++) {
      const g = Math.max(0, schwarzerStrich ? bg - d[(start + j) % Rd] : d[(start + j) % Rd] - bg);
      sw += g; sx += g * j;
    }
    const pos = sw > 0 ? sx / sw : bestJ + w / 2;
    return { gueltig: Math.abs(bg - pm) > 0.55 && streu < 0.2, pos: start + pos, schwarzerStrich, bg, pm };
  }

  _phasingSuchen(lpm) {
    const Ld = this.fd * 60 / lpm, L = Math.floor(Ld), K = 8;
    if (this.nd < K * Ld + 2) return false;
    const w = Math.max(3, Math.round(0.05 * L));
    const anfang = this.nd - K * Ld, Rd = this.Rd, d = this.dez;
    // 1. Mittleres Zeilenprofil (alle K Zeilen übereinandergelegt) -> ungefähre Lage des Strichs (mit Umlauf)
    const prof = new Float32Array(L);
    for (let i = 0; i < K; i++) {
      const s = Math.floor(anfang + i * Ld);
      for (let j = 0; j < L; j++) prof[j] += d[(s + j) % Rd];
    }
    let ges = 0; for (let j = 0; j < L; j++) { prof[j] /= K; ges += prof[j]; }
    const schwarz = ges / L > 0.5;
    let s = 0; for (let j = 0; j < w; j++) s += prof[j];
    let bestJ = 0, bestS = s;
    for (let j = 1; j < L; j++) {
      s += prof[(j + w - 1) % L] - prof[j - 1];
      if (schwarz ? s < bestS : s > bestS) { bestS = s; bestJ = j; }
    }
    if (Math.abs((ges - bestS) / (L - w) - bestS / w) < 0.4) return false;
    const phase = bestJ + w / 2;                       // Strichmitte relativ zum Zeilenraster
    // 2. Jede Zeile einzeln mit einem Fenster prüfen, in dessen Mitte der Strich liegt
    const punkte = [];
    let geprueft = 0, bgSum = 0, pmSum = 0;
    for (let i = -1; i < K; i++) {
      const c = anfang + i * Ld + phase;
      if (c - Ld / 2 < this.nd - Rd + 1 || c + Ld / 2 > this.nd) continue;
      geprueft++;
      const r = this._pulsInFenster(Math.floor(c - Ld / 2), L, w, schwarz);
      if (r.gueltig && Math.abs(r.pos - c) < 0.02 * Ld) { punkte.push([i, r.pos]); bgSum += r.bg; pmSum += r.pm; }
    }
    if (punkte.length < 6 || punkte.length < geprueft - 1) return false;
    // Phasing erkannt: Verfolgung beginnt
    const k0 = punkte[0][0];
    for (const p of punkte) p[0] -= k0;
    const [kl, pl] = punkte[punkte.length - 1];
    this.lpmAktiv = lpm;
    this.zustand = "phasing";
    this.ph = { Ld, L, w, polar: schwarz, naechster: pl + Ld, punkte, k: kl + 1, fehl: 0, lpm,
      bgRef: bgSum / punkte.length, pmRef: pmSum / punkte.length };
    this.starttonEnde = -1;
    return true;
  }

  _phasingAusgleich() {
    // Ausgleichsgerade pos = a + b·k (mit Ausreißerentfernung)
    let pkt = this.ph.punkte;
    let a = 0, b = this.ph.Ld;
    for (let runde = 0; runde < 3; runde++) {
      const n = pkt.length; if (n < 2) break;
      let sk = 0, sp = 0, skk = 0, skp = 0;
      for (const [k, p] of pkt) { sk += k; sp += p; skk += k * k; skp += k * p; }
      const nen = n * skk - sk * sk;
      if (nen <= 0) break;
      b = (n * skp - sk * sp) / nen; a = (sp - b * sk) / n;
      const rest = pkt.filter(([k, p]) => Math.abs(p - (a + b * k)) < 0.004 * this.ph.Ld + 1);
      if (rest.length === pkt.length || rest.length < 4) break;
      pkt = rest;
    }
    return { a, b, n: pkt.length };
  }

  _phasingVerfolgen() {
    const ph = this.ph;
    if (this.nd < ph.naechster + ph.Ld / 2 + 2) return;
    const r = this._pulsInFenster(Math.floor(ph.naechster - ph.Ld / 2), ph.L, ph.w, ph.polar);
    let Lfit = ph.Ld;
    if (ph.punkte.length >= 6) {
      const g = this._phasingAusgleich();
      if (Math.abs(g.b / ph.Ld - 1) < 0.002) Lfit = g.b;
    }
    // gültig nur, wenn Lage und Helligkeiten (Hintergrund, Strich) zum erkannten Phasing passen
    if (r.gueltig && Math.abs(r.pos - ph.naechster) < 0.03 * ph.Ld && Math.abs(r.bg - ph.bgRef) < 0.2 && Math.abs(r.pm - ph.pmRef) < 0.3) {
      ph.punkte.push([ph.k, r.pos]); ph.fehl = 0; ph.naechster = r.pos * 0.5 + ph.naechster * 0.5 + Lfit;
    } else { ph.fehl++; ph.naechster += Lfit; }
    ph.k++;
    // Ende des Phasings: 8 Zeilen (4 s) ohne Strich; kehrt der Strich vorher zurück (z. B. nach kurzem Schwund),
    // geht das Phasing weiter. Der Bildbeginn wird nachträglich auf die erste Zeile ohne Strich gelegt.
    if ((ph.fehl >= 8 && ph.punkte.length >= 8) || ph.k > 160) this._phasingFertig();
    else if (ph.fehl >= 8) { this.zustand = "warten"; this.ph = null; }       // war wohl doch kein Phasing
  }

  _phasingFertig() {
    const ph = this.ph, g = this._phasingAusgleich();
    let b = g.b;
    if (!(Math.abs(b / ph.Ld - 1) < 0.002)) b = ph.Ld;
    const D = this.D;
    const P = b * D;                                         // Zeilenlänge in Abtastwerten (volle Rate)
    const kErst = ph.k - ph.fehl;                            // erste Zeile ohne Phasing-Strich
    const lage = (+this.opt.lage || 0) / 100;
    const t0 = (g.a + b * kErst) * D + (D - 1) / 2 + lage * P;
    const ppm = (P / (this.rate * 60 / ph.lpm) - 1) * 1e6;
    this.letztePpm = ppm;                                   // für spätere Starts von Hand merken
    this.ph = null;
    this._bildStart({ t0, P, lpm: ph.lpm, ausPhasing: true, ppm, grund: `Phasing (${g.n} Zeilen)` });
  }

  // ---------------------------------------------------------- Bild
  _sofortStarten() {
    if (!this.rate) return;
    if (this.bild) this._bildEnde("neu");
    const lpm = this.opt.lpm === "auto" ? this.lpmAktiv : +this.opt.lpm;
    this.zustand = "warten"; this.ph = null;
    this._bildStart({ t0: this.n, P: this._periodeNominal(lpm), lpm, ausPhasing: false, manuell: true, grund: "sofort (von Hand)" });
  }

  _bildStart(o) {
    const ioc = this.iocAuto || +this.opt.ioc || 576;
    const voll = Math.floor(Math.PI * ioc);
    const W = this.opt.breite === "voll" ? voll : Math.min(voll, +this.opt.breite || voll);
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = 400;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, cv.height);
    const zeit = new Date();
    this.bild = {
      cv, ctx, W, t0: o.t0, P: o.P, lpm: o.lpm, ausPhasing: o.ausPhasing, manuell: !!o.manuell,
      zeile: 0, beginn: zeit, ioc, nBeginn: this.n, zeileImg: ctx.createImageData(W, 1), geaendert: 0,
      // ohne Phasing und mit automatischer Korrektur: Schräglauf aus senkrechten Linien im Bild schätzen
      klein: !o.ausPhasing && this.opt.abgleich === "auto" ? [] : null, ppmBild: 0,
    };
    this.zustand = "bild";
    this.leise = 0;
    this.aus.bild(cv, `Wetterfax ${faxUtc(zeit)} UTC`);
    const ppmText = o.ppm !== undefined ? `, Schrägkorrektur ${o.ppm >= 0 ? "+" : ""}${Math.round(o.ppm)} ppm aus dem Phasing`
      : (this.opt.abgleich !== "auto" ? `, Schrägkorrektur ${this.opt.abgleich} ppm (eingestellt)` : "");
    this.aus.zeile(`Wetterfax-Empfang beginnt: ${o.lpm} Zeilen/min, IOC ${ioc}, ${W} Pixel breit – Start durch ${o.grund}${ppmText}`, { art: "info" });
  }

  _zeilenZeichnen() {
    const b = this.bild, R = this.R, hell = this.hell;
    let neu = false;
    while (b.t0 + (b.zeile + 1) * b.P + 2 <= this.n) {
      const a0 = b.t0 + b.zeile * b.P;
      if (a0 < this.n - R + 2) { b.zeile++; continue; }               // zu alt (sollte nicht vorkommen)
      if (b.zeile >= b.cv.height) this._wachsen();
      const W = b.W, px = b.P / W, d = b.zeileImg.data;
      for (let x = 0; x < W; x++) {
        let i0 = Math.floor(a0 + x * px), i1 = Math.floor(a0 + (x + 1) * px);
        if (i1 <= i0) i1 = i0 + 1;
        let s = 0;
        for (let i = i0; i < i1; i++) s += hell[((i % R) + R) % R];
        let v = s / (i1 - i0) * 255;
        v = v < 0 ? 0 : v > 255 ? 255 : v;
        const o = x * 4; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
      }
      b.ctx.putImageData(b.zeileImg, 0, b.zeile);
      if (b.klein) {
        const k = new Float32Array(FAX_WK), f = W / FAX_WK;
        for (let x = 0; x < FAX_WK; x++) {
          let s = 0; const a = Math.floor(x * f), e = Math.max(a + 1, Math.floor((x + 1) * f));
          for (let i = a; i < e; i++) s += d[i * 4];
          k[x] = s / (e - a);
        }
        b.klein.push(k);
      }
      b.zeile++; neu = true;
      if (b.klein && b.zeile >= 80 && b.zeile % 40 === 0) this._schraegeAusBild();
    }
    if (neu) {
      const jetzt = performance.now();
      if (jetzt - b.geaendert > 250) { b.geaendert = jetzt; this.aus.bildNeu(); }
    }
  }

  // Schräglauf aus dem Bildinhalt: Wetterkarten enthalten viele senkrechte Linien (Längengrade, Rahmen).
  // Für jede denkbare Schräge werden die Zeilen entsprechend verschoben übereinandergelegt; bei der richtigen
  // Schräge ergibt die Summe die schärfsten Spalten (größte Streuung des Spaltenprofils).
  _schraegeAusBild() {
    const b = this.bild, Z = b.klein, n = Math.min(Z.length, 240), r0 = Z.length - n, WK = FAX_WK;
    const maxS = 400e-6 * WK, schritt = 0.0025;            // ±400 ppm, in verkleinerten Pixeln je Zeile
    const prof = new Float32Array(WK);
    const guete = s => {
      prof.fill(0);
      for (let r = 0; r < n; r++) {
        const z = Z[r0 + r], v = Math.round(-s * r);
        let j = ((v % WK) + WK) % WK;
        for (let x = 0; x < WK; x++) { prof[j] += z[x]; if (++j === WK) j = 0; }
      }
      let m = 0, q = 0; for (let x = 0; x < WK; x++) { m += prof[x]; q += prof[x] * prof[x]; }
      m /= WK; return q / WK - m * m;
    };
    // grob (Schritt 0,01), dann fein (0,0025) um das beste grobe Ergebnis
    let best = 0, bestG = -1;
    const werte = [];
    for (let s = -maxS; s <= maxS + 1e-9; s += 4 * schritt) { const g = guete(s); werte.push(g); if (g > bestG) { bestG = g; best = s; } }
    const grob = best;
    for (let s = grob - 3 * schritt; s <= grob + 3 * schritt + 1e-9; s += schritt) { const g = guete(s); if (g > bestG) { bestG = g; best = s; } }
    const sortiert = werte.slice().sort((p, q) => p - q), median = sortiert[sortiert.length >> 1];
    if (!(bestG > median * 1.25) || Math.abs(best) < schritt * 0.75) return;   // kein deutliches Ergebnis oder schon gerade
    // Zeilenlänge anpassen: Inhalt wandert um best (verkleinerte Pixel) je Zeile
    const dP = best * b.P / WK;
    const Pneu = b.P + dP;
    b.t0 = b.t0 + b.zeile * (b.P - Pneu); b.P = Pneu;
    b.ppmBild = (Pneu / (this.rate * 60 / b.lpm) - 1) * 1e6;
    // bisher gezeichnete Zeilen gerade rücken (bezogen auf die neueste Zeile)
    const W = b.W, H = b.zeile, img = b.ctx.getImageData(0, 0, W, H), d = img.data, tmp = new Uint8ClampedArray(W * 4);
    for (let r = 0; r < H; r++) {
      const v = Math.round(best * (H - r) * W / WK);
      if (!v) continue;
      const o = r * W * 4;
      for (let x = 0; x < W; x++) {
        const q = ((x - v) % W + W) % W;
        tmp[x * 4] = d[o + q * 4]; tmp[x * 4 + 1] = d[o + q * 4 + 1]; tmp[x * 4 + 2] = d[o + q * 4 + 2]; tmp[x * 4 + 3] = 255;
      }
      d.set(tmp, o);
    }
    b.ctx.putImageData(img, 0, 0);
    for (let r = 0; r < Z.length; r++) {
      const v = Math.round(best * (Z.length - r)), z = Z[r], c = Float32Array.from(z);
      for (let x = 0; x < WK; x++) z[x] = c[((x - v) % WK + WK) % WK];
    }
    this.letztePpm = b.ppmBild;
    this.aus.bildNeu();
  }

  _hoeheSetzen(h) {
    const b = this.bild, alt = b.cv.height, img = b.ctx.getImageData(0, 0, b.W, Math.min(alt, h));
    b.cv.height = h;
    b.ctx.fillStyle = "#808080"; b.ctx.fillRect(0, 0, b.W, h);
    b.ctx.putImageData(img, 0, 0);
  }
  _wachsen() { this._hoeheSetzen(this.bild.cv.height + 400); }

  _bildEnde(grund, ndEnde) {
    const b = this.bild; if (!b) return;
    this._zeilenZeichnen();
    let zeilen = b.zeile;
    if (ndEnde !== undefined) {
      // Zeilen ab Beginn des Stopp-/Starttons gehören nicht mehr zur Karte
      const nEnde = ndEnde * this.D;
      zeilen = Math.max(0, Math.min(zeilen, Math.floor((nEnde - b.t0) / b.P)));
    }
    this.bild = null;
    this.zustand = "warten";
    this.iocAuto = 0;
    if (zeilen < 1) { b.zeile = 0; }
    const tmp = this.bild; this.bild = b; this._hoeheSetzen(Math.max(1, zeilen)); this.bild = tmp;
    this.aus.bildNeu();
    const dauer = zeilen * b.P / this.rate;                 // Dauer der Karte selbst
    const mm = Math.floor(dauer / 60), ss = Math.round(dauer % 60);
    const warum = { stoppton: "", signal: " – Signal verloren", laenge: " – Höchstlänge erreicht", "neue Karte": " – nächste Karte beginnt", neu: " – neu gestartet", abgebrochen: " – abgebrochen" }[grund] || "";
    const schraeg = b.klein && b.ppmBild ? `, Schrägkorrektur ${b.ppmBild >= 0 ? "+" : ""}${Math.round(b.ppmBild)} ppm aus dem Bild` : "";
    this.aus.zeile(`Wetterkarte fertig (${faxUtc()} UTC, ${b.W} × ${zeilen} Pixel, ${mm}:${String(ss).padStart(2, "0")} min${schraeg}${warum})`, { art: grund === "stoppton" ? "ruf" : "info" });
  }

  // ---------------------------------------------------------- Status (höchstens 4×/s)
  _status() {
    const db = this.snr.db;
    const dbText = db > -2 ? db.toFixed(0) : "–";
    const weiss = Math.round(this.q95);                    // Tonhöhe von Weiß (soll 2300 Hz)
    let erkannt = false, text;
    if (this.zustand === "bild") {
      erkannt = true;
      text = `Empfange Wetterkarte: Zeile ${this.bild.zeile}${this.bild.manuell ? " (von Hand gestartet)" : ""}`;
    } else if (this.zustand === "phasing") {
      erkannt = true; text = `Phasing erkannt – Zeilenanfang wird ausgerichtet (${this.ph.punkte.length} Zeilen)`;
    } else if (this.starttonAnz >= 6 || this.starttonEnde > 0) {
      erkannt = true; text = `Startton erkannt (IOC ${this.starttonIoc}) – warte auf Phasing`;
    } else {
      text = db > 6 ? "Signal im Fax-Bereich – warte auf Startton oder Phasing" : "Warte auf Wetterfax (Startton/Phasing)";
    }
    const lpm = this.bild ? this.bild.lpm : this.lpmAktiv;
    this.aus.status({ erkannt, text, werte: [String(lpm), erkannt || db > 6 ? String(weiss) : "–", dbText] });
  }
}

// ============================================================ Anmeldung

funkartRegistrieren({
  id: "fax",
  name: "Wetterfax (HF-Fax)",
  art: "bild",
  modus: "usb",
  filter: [1000, 2600],
  stationen: [
    { name: "DWD Pinneberg (DDH3)", khz: 3855, dial: 3853.1, modus: "usb", info: "Wetterkarten Nordsee/Ostsee/Atlantik, 120 Z/min, IOC 576", zeiten: "rund um die Uhr nach Sendeplan, nachts am besten" },
    { name: "DWD Pinneberg (DDK3)", khz: 7880, dial: 7878.1, modus: "usb", info: "Wetterkarten, 120 Z/min, IOC 576", zeiten: "rund um die Uhr nach Sendeplan, tagsüber gut" },
    { name: "DWD Pinneberg (DDK6)", khz: 13882.5, dial: 13880.6, modus: "usb", info: "Wetterkarten, 120 Z/min, IOC 576", zeiten: "rund um die Uhr nach Sendeplan, tagsüber" },
    { name: "Northwood GYA (RW)", khz: 2618.5, dial: 2616.6, modus: "usb", info: "britische Marine (Royal Navy), Atlantik-Karten", zeiten: "nach Sendeplan, nachts" },
    { name: "Northwood GYA (RW)", khz: 4610, dial: 4608.1, modus: "usb", info: "britische Marine (Royal Navy), Atlantik-Karten", zeiten: "nach Sendeplan" },
    { name: "Northwood GYA (RW)", khz: 8040, dial: 8038.1, modus: "usb", info: "britische Marine (Royal Navy), Atlantik-Karten", zeiten: "nach Sendeplan, tagsüber" },
    { name: "Northwood GYA (RW)", khz: 11086.5, dial: 11084.6, modus: "usb", info: "britische Marine (Royal Navy), Atlantik-Karten", zeiten: "nach Sendeplan, tagsüber" },
    { name: "Athen SVJ4 (RW)", khz: 4481, dial: 4479.1, modus: "usb", info: "griechischer Wetterdienst, Mittelmeer", zeiten: "nach Sendeplan" },
    { name: "Athen SVJ4 (RW)", khz: 8105, dial: 8103.1, modus: "usb", info: "griechischer Wetterdienst, Mittelmeer", zeiten: "nach Sendeplan" },
    { name: "Murmansk RBW41 (RW)", khz: 6445.5, dial: 6443.6, modus: "usb", info: "russischer Wetterdienst, Nordmeer/Barentssee", zeiten: "nach Sendeplan" },
  ],
  hilfe: "Wetterfax (HF-Fax)|Wetterdienste senden Wetterkarten als „Fax“ über Kurzwelle. Der Ton wechselt dabei zwischen 1500 Hz (schwarz) und 2300 Hz (weiß); die Karte entsteht Zeile für Zeile, meist 2 Zeilen pro Sekunde. Eine Karte dauert etwa 10–20 Minuten.\nSo geht’s: Einen Sender aus der Liste wählen (z. B. DWD Pinneberg) und warten. Vor jeder Karte kommt ein Startton (schnarrendes Geräusch) und danach etwa 30 Sekunden „Phasing“ (gleichmäßiges Ticken). Daran erkennt das Programm den Beginn und richtet die Zeilen aus. Ein Stoppton beendet die Karte.\nSchaltet man mitten in eine Karte, bei „Start“ den Wert „sofort beginnen“ wählen.\nDie Frequenz in der Liste ist die Nennfrequenz; eingestellt wird automatisch 1,9 kHz tiefer (USB).\nMesswerte: Z/min = Zeilen pro Minute; Hz = gemessene Tonhöhe für Weiß (richtig abgestimmt etwa 2300 Hz – kleine Abweichungen gleicht das Programm beim Startton selbst aus); dB = Signal-Rausch-Abstand (ab etwa 10 dB wird die Karte gut lesbar).",
  werte: ["Z/min", "Hz", "dB"],
  optionen: [
    { id: "start", name: "Start", werte: [["auto", "automatisch (Startton/Phasing)"], ["sofort", "sofort beginnen"]], std: "auto",
      hilfe: "Start|automatisch: Das Programm wartet auf den Startton oder das Phasing-Signal vor jeder Karte und beginnt erst dann. So entstehen keine Bilder aus Rauschen.\nsofort beginnen: Beginnt sofort ein neues Bild – praktisch, wenn man mitten in eine laufende Karte schaltet. Der linke Rand liegt dann zufällig irgendwo im Bild (die Karte ist seitlich verschoben)." },
    { id: "lpm", name: "Zeilen/min", werte: [["120", "120"], ["60", "60"], ["90", "90"], ["240", "240"], ["auto", "automatisch"]], std: "120",
      hilfe: "Zeilen pro Minute|Wie schnell die Karte übertragen wird. Fast alle Wetterdienste (auch der DWD) senden 120 Zeilen pro Minute.\n„automatisch“ ermittelt den Wert aus dem Phasing-Signal." },
    { id: "ioc", name: "IOC", werte: [["576", "576"], ["288", "288"]], std: "576",
      hilfe: "IOC (Index of Cooperation)|Kennzahl für die Bildauflösung quer zur Zeile. Üblich ist 576 (Bild 1809 Pixel breit), selten 288 (halb so breit).\nDer Startton verrät den Wert: 300 Hz bei 576, 675 Hz bei 288 – das Programm stellt sich dann selbst um." },
    { id: "breite", name: "Breite", werte: [["voll", "volle Breite"], ["1200", "1200 Pixel"], ["900", "900 Pixel"]], std: "voll",
      hilfe: "Bildbreite|Volle Breite: 1809 Pixel (bei IOC 576), so wie gesendet. Kleinere Werte verkleinern das Bild (weniger Speicher, schneller zu betrachten), feine Schrift wird aber unschärfer." },
    { id: "abgleich", name: "Schrägkorrektur", werte: [["auto", "automatisch (Phasing)"], ["-200", "−200 ppm"], ["-100", "−100 ppm"], ["-50", "−50 ppm"], ["-20", "−20 ppm"], ["0", "0 ppm"], ["20", "+20 ppm"], ["50", "+50 ppm"], ["100", "+100 ppm"], ["200", "+200 ppm"]], std: "auto",
      hilfe: "Schrägkorrektur (Slant)|Die Uhr des Empfängers läuft nie ganz genau. Schon eine Abweichung von wenigen Millionstel (ppm) lässt senkrechte Linien schräg erscheinen, weil jede Zeile ein klein wenig zu früh oder zu spät beginnt.\nautomatisch: Das Programm misst die genaue Zeilenlänge während des Phasing-Signals und gleicht sie aus.\nFeste Werte gelten, wenn kein Phasing empfangen wurde (z. B. bei „sofort beginnen“): Läuft eine senkrechte Linie nach unten hin nach links, einen kleineren (negativeren) Wert wählen, läuft sie nach rechts, einen größeren." },
    { id: "lage", name: "Zeilenanfang", werte: [["0", "wie Phasing"], ["25", "+¼ Zeile"], ["50", "+½ Zeile"], ["75", "+¾ Zeile"]], std: "0",
      hilfe: "Zeilenanfang|Verschiebt den linken Bildrand gegenüber dem Phasing-Strich. Nur nötig, wenn eine Station das Phasing anders legt und die Karte seitlich zerschnitten erscheint. Gilt ab der nächsten Karte." },
  ],
  server: false,
  erstelle: (ausgabe) => new FaxDekoder(ausgabe),
});

})();
