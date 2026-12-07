// SSTV (Slow Scan Television, „Schmalband-Fernsehen“): Funkamateure senden Standbilder als Tonfolge.
// Die Helligkeit steckt in der Tonhöhe (1500 Hz = schwarz … 2300 Hz = weiß), kurze 1200-Hz-Impulse markieren den
// Zeilenbeginn. Vor jedem Bild kommt die VIS-Kennung (eine kurze Tonfolge), die verrät, welches Verfahren
// (Martin, Scottie, Robot, PD …) folgt. Der Dekoder erkennt sie, wählt das Verfahren selbst, gleicht schräge Bilder
// aus (Abweichung der Abtastrate) und meldet jedes fertige Bild. Reines JavaScript, Anmeldung über funkartRegistrieren().
"use strict";

(() => {

// ============================================================ Hilfsfunktionen

function fftSstv(re, im) {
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

// FM-Demodulator (wie beim Wetterfax): momentane Tonhöhe in Hz aus der Phasendrehung
class SstvFmDemod {
  constructor(rate, mitte, grenz) {
    this.mitte = mitte;
    let N = Math.round(47 * rate / 12000) | 1; N = Math.max(15, Math.min(191, N));
    this.N = N; this.h = new Float32Array(N);
    const fc = grenz / rate; let s = 0;
    for (let i = 0; i < N; i++) {
      const m = i - (N - 1) / 2;
      const si = m === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * m) / (Math.PI * m);
      this.h[i] = si * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (N - 1))); s += this.h[i];
    }
    for (let i = 0; i < N; i++) this.h[i] /= s;
    this.re = new Float32Array(2 * N); this.im = new Float32Array(2 * N); this.pos = 0;
    this.phi = 0; this.dphi = 2 * Math.PI * mitte / rate; this.pr = 0; this.pi = 0; this.k = rate / (2 * Math.PI);
  }
  verarbeite(x, f) {
    const N = this.N, h = this.h, re = this.re, im = this.im, dphi = this.dphi, k = this.k, mitte = this.mitte;
    let phi = this.phi, pr = this.pr, pim = this.pi, pos = this.pos;
    for (let i = 0; i < x.length; i++) {
      const v = x[i], r = v * Math.cos(phi), q = -v * Math.sin(phi);
      phi += dphi; if (phi > 6.283185307179586) phi -= 6.283185307179586;
      re[pos] = r; re[pos + N] = r; im[pos] = q; im[pos + N] = q;
      pos++; if (pos === N) pos = 0;
      let yr = 0, yi = 0;
      for (let t = 0; t < N; t++) { const c = h[t]; yr += c * re[pos + t]; yi += c * im[pos + t]; }
      f[i] = mitte + Math.atan2(yi * pr - yr * pim, yr * pr + yi * pim) * k;
      pr = yr; pim = yi;
    }
    this.phi = phi; this.pr = pr; this.pi = pim; this.pos = pos;
  }
}

// Signal-Rausch-Abstand: Nutzband 1150–2300 Hz gegen Rauschen 2450–2700 Hz
class SstvSnr {
  constructor(rate) {
    this.rate = rate; this.N = rate > 24000 ? 4096 : 1024;
    this.puf = new Float32Array(this.N); this.n = 0; this.spek = new Float32Array(this.N / 2); this.anz = 0; this.db = 0;
  }
  dazu(x) {
    for (let i = 0; i < x.length; i++) { this.puf[this.n++] = x[i]; if (this.n === this.N) { this.n = 0; this._fft(); } }
  }
  _fft() {
    const N = this.N, re = new Float32Array(N), im = new Float32Array(N);
    for (let i = 0; i < N; i++) re[i] = this.puf[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    fftSstv(re, im);
    const a = this.anz < 4 ? 1 / (this.anz + 1) : 0.25; this.anz++;
    for (let i = 0; i < N / 2; i++) this.spek[i] += ((re[i] * re[i] + im[i] * im[i]) - this.spek[i]) * a;
    const df = this.rate / N, bin = f => Math.round(f / df);
    let sig = 0, ns = 0;
    for (let i = bin(1150); i <= bin(2300); i++) { sig += this.spek[i]; ns++; }
    const r = [];
    for (let i = bin(2450); i <= bin(2700); i++) r.push(this.spek[i]);
    r.sort((p, q) => p - q);
    this.db = 10 * Math.log10(Math.max(1e-3, sig / ns / (r[r.length >> 1] || 1e-20) - 1));
  }
}

function sstvUtc() { return new Date().toISOString().slice(11, 16); }

// ============================================================ Verfahren (Zeiten in ms)

// Jedes Verfahren: Zeilendauer T, Lage und Länge des Synchronimpulses, Abschnitte mit Bildinhalt
// (Kanal, Beginn, Pixeldauer). „zeilen“ = Anzahl Synchronperioden je Bild.
function martin(name, kurz, px) {
  const W = 320, sc = W * px;
  return { name, kurz, W, H: 256, zeilen: 256, T: 4.862 + 0.572 + 3 * (sc + 0.572), syncT: 0, syncD: 4.862, farbe: "rgb",
    seg: [["g", 5.434, px], ["b", 5.434 + sc + 0.572, px], ["r", 5.434 + 2 * (sc + 0.572), px]] };
}
function scottie(name, kurz, px) {
  const W = 320, sc = W * px;
  return { name, kurz, W, H: 256, zeilen: 256, T: 13.5 + 3 * sc, syncT: 12 + 2 * sc, syncD: 9, farbe: "rgb",
    seg: [["g", 10.5, px], ["b", 12 + sc, px], ["r", 22.5 + 2 * sc, px]] };
}
function pd(name, kurz, W, H, px) {
  const sc = W * px;
  return { name, kurz, W, H, zeilen: H / 2, T: 22.08 + 4 * sc, syncT: 0, syncD: 20, farbe: "pd",
    seg: [["y0", 22.08, px], ["ry", 22.08 + sc, px], ["by", 22.08 + 2 * sc, px], ["y1", 22.08 + 3 * sc, px]] };
}
const SSTV_MODI = {
  44: martin("Martin 1", "M1", 0.4576),
  40: martin("Martin 2", "M2", 0.2288),
  60: scottie("Scottie 1", "S1", 0.4320),
  56: scottie("Scottie 2", "S2", 0.2752),
  76: scottie("Scottie DX", "SDX", 1.0800),
  8: { name: "Robot 36", kurz: "R36", W: 320, H: 240, zeilen: 240, T: 150, syncT: 0, syncD: 9, farbe: "r36",
    seg: [["y", 12, 88 / 320], ["c", 106, 44 / 320]], trenn: [100.5, 103.5] },
  12: { name: "Robot 72", kurz: "R72", W: 320, H: 240, zeilen: 240, T: 300, syncT: 0, syncD: 9, farbe: "r72",
    seg: [["y", 12, 138 / 320], ["ry", 156, 69 / 320], ["by", 231, 69 / 320]] },
  93: pd("PD 50", "PD50", 320, 256, 0.286),
  99: pd("PD 90", "PD90", 320, 256, 0.532),
  95: pd("PD 120", "PD120", 640, 496, 0.190),
  98: pd("PD 160", "PD160", 512, 400, 0.382),
  96: pd("PD 180", "PD180", 640, 496, 0.286),
  97: pd("PD 240", "PD240", 640, 496, 0.382),
};

// ============================================================ Dekoder

class SstvDekoder {
  constructor(ausgabe) {
    this.aus = ausgabe;
    this.opt = { start: "auto", modus: "auto", slant: "auto" };
    this.rate = 0;
    this.reset();
  }

  option(id, wert) {
    this.opt[id] = String(wert);
    if (id === "start" && this.opt.start === "sofort" && this.rate) this._sofort();
  }

  reset() { if (this.bild) this._bildEnde("abgebrochen"); this.rate = 0; this.bild = null; }
  stop() { if (this.bild) this._bildEnde("abgebrochen"); this.rate = 0; }

  _einrichten(rate) {
    this.rate = rate; this.B = rate / 1000;            // Abtastwerte je Millisekunde
    this.demod = new SstvFmDemod(rate, 1700, 1000);
    this.snr = new SstvSnr(rate);
    this.n = 0;
    this.RL = Math.round(rate * 4); this.ring = new Float32Array(this.RL);  // letzte 4 s Tonhöhe
    this.fbuf = new Float32Array(4096);
    this.MS = 8192; this.ms = new Float32Array(this.MS); this.nms = 0; this.msSum = 0; this.msAnz = 0;
    this.msGrenze = this.B;                            // Abtastwert, an dem die nächste ms endet
    this.vis = null; this.visSperre = 0;               // laufende VIS-Kandidaten
    this.syncHz = 0; this.statusZ = 0;
    this.taktSuche = null;
    this.bild = null;
    if (this.opt.start === "sofort") this._sofort();
  }

  audio(f32, rate) {
    if (!f32 || !f32.length) return;
    if (!this.rate || Math.abs(rate - this.rate) > this.rate * 0.002) this._einrichten(rate);
    if (this.fbuf.length < f32.length) this.fbuf = new Float32Array(f32.length);
    const f = this.fbuf;
    this.demod.verarbeite(f32, f);
    this.snr.dazu(f32);
    for (let i = 0; i < f32.length; i++) {
      let v = f[i];
      v = v < 900 ? 900 : v > 2600 ? 2600 : v;           // Ausreißer (Knackser im Rauschen) begrenzen
      this.ring[this.n % this.RL] = v;
      if (this.bild && this.n >= this.bild.n0) {
        const j = this.n - this.bild.n0;
        if (j < this.bild.buf.length) this.bild.buf[j] = v;
      }
      this.n++;
      this.msSum += v; this.msAnz++;
      if (this.n >= this.msGrenze) {
        this.ms[this.nms % this.MS] = this.msSum / this.msAnz; this.nms++;
        this.msSum = 0; this.msAnz = 0; this.msGrenze = (this.nms + 1) * this.B;
        this._visPruefen();
      }
    }
    if (this.bild) this._bildSchritt();
    if (this.taktSuche !== null && !this.bild) this._taktSuchen();
    this.statusZ += f32.length;
    if (this.statusZ >= this.rate / 4) { this.statusZ = 0; this._status(); }
  }

  // ---------------------------------------------------------- VIS-Kennung
  // Aufbau: 300 ms 1900 Hz, 10 ms 1200 Hz, 300 ms 1900 Hz, Startbit 30 ms 1200 Hz, 7 Datenbits + Paritätsbit
  // (je 30 ms, 1100 Hz = 1, 1300 Hz = 0, niedrigstes Bit zuerst), Stoppbit 30 ms 1200 Hz.
  // Median der ms-Werte im Bereich [a, b): unempfindlich gegen Knackser im Rauschen
  _msMedian(a, b) {
    const n = b - a, t = this._sortPuf || (this._sortPuf = new Float32Array(400)), v = t.subarray(0, n);
    for (let i = 0; i < n; i++) v[i] = this.ms[(a + i) % this.MS];
    v.sort();
    return n % 2 ? v[n >> 1] : 0.5 * (v[n / 2 - 1] + v[n / 2]);
  }
  _visTest(tau) {
    if (tau < 300) return null;
    // schnelle Vorprüfung: Start- und Stoppbit müssen tief liegen
    const start0 = this._msMedian(tau + 5, tau + 25);
    if (start0 > 1400) return null;
    const L = this._msMedian(tau - 280, tau - 20);
    if (Math.abs(L - 1900) > 120) return null;
    // Streuung als mittlere absolute Abweichung (robust)
    let ab = 0; for (let i = tau - 280; i < tau - 20; i++) ab += Math.min(400, Math.abs(this.ms[i % this.MS] - L));
    const sd = ab / 260;
    if (sd > 70) return null;
    const off = L - 1900;
    let fehler = sd * sd;
    const start = start0 - off;
    if (Math.abs(start - 1200) > 90) return null;
    fehler += (start - 1200) ** 2;
    const stopp = this._msMedian(tau + 275, tau + 295) - off;
    if (Math.abs(stopp - 1200) > 90) return null;
    fehler += (stopp - 1200) ** 2;
    let code = 0, einsen = 0;
    for (let i = 0; i < 8; i++) {
      const m = this._msMedian(tau + 35 + 30 * i, tau + 55 + 30 * i) - off;
      let bit;
      if (Math.abs(m - 1100) < 80) { bit = 1; fehler += (m - 1100) ** 2; }
      else if (Math.abs(m - 1300) < 80) { bit = 0; fehler += (m - 1300) ** 2; }
      else return null;
      if (bit) { einsen++; if (i < 7) code |= 1 << i; }
    }
    if (einsen % 2) return null;                       // gerade Parität
    if (!SSTV_MODI[code]) return null;
    return { tau, code, off, fehler };
  }
  _visPruefen() {
    const tau = this.nms - 296;
    if (tau < this.visSperre) return;                  // dieselbe Kennung nicht mehrfach auswerten
    const r = this._visTest(tau);
    if (r) {
      if (!this.vis || r.fehler < this.vis.fehler) this.vis = Object.assign(r, { seit: this.vis ? this.vis.seit : tau });
      if (tau - this.vis.seit < 8) return;
    }
    if (this.vis) { const v = this.vis; this.vis = null; this.visSperre = v.tau + 400; this._visGefunden(v); }
  }

  _visGefunden(v) {
    const M = SSTV_MODI[v.code];
    if (this.bild) this._bildEnde("neues Bild");
    const t0 = (v.tau + 300) * this.B;                 // Ende des Stoppbits = Bildbeginn
    this._bildStart(M, t0, v.off, false);
    this.aus.zeile(`SSTV: VIS-Kennung ${v.code} erkannt – ${M.name}${Math.abs(v.off) >= 15 ? ` (Verstimmung ${Math.round(v.off)} Hz ausgeglichen)` : ""}`, { art: "info" });
  }

  // ---------------------------------------------------------- Start von Hand
  _sofort() {
    if (!this.rate) return;
    if (this.bild) this._bildEnde("neu");
    if (this.opt.modus !== "auto") { this._bildStart(SSTV_MODI[this.opt.modus], this.n, 0, true); return; }
    this.taktSuche = this.n;                         // Verfahren aus dem Zeilentakt bestimmen
  }

  // Verfahren ohne VIS: Synchronimpulse über mehrere Zeilen übereinanderlegen; das Verfahren, bei dem sie
  // sich am deutlichsten an einer Stelle sammeln, ist es.
  _taktSuchen() {
    const ms = this.nms, dauer = 6000;
    if (ms - this.taktSuche / this.B < dauer) return;
    if (((ms / 250) | 0) === this._letzteTaktPruefung) return;
    this._letzteTaktPruefung = (ms / 250) | 0;
    const erg = [];
    for (const code in SSTV_MODI) {
      const M = SSTV_MODI[code], n = Math.round(M.T);
      const prof = new Float32Array(n), anz = new Float32Array(n);
      for (let i = ms - dauer; i < ms; i++) {
        const v = this.ms[i % this.MS], ind = v < 1300 ? 1 : v < 1450 ? (1450 - v) / 150 : 0;
        const p = Math.floor(((i % M.T) + M.T) % M.T) % n; prof[p] += ind; anz[p]++;
      }
      for (let i = 0; i < n; i++) prof[i] /= Math.max(1, anz[i]);
      const d = Math.max(2, Math.round(M.syncD));
      let best = 0, bestJ = 0;
      for (let j = 0; j < n; j++) { let s = 0; for (let t = 0; t < d; t++) s += prof[(j + t) % n]; if (s > best) { best = s; bestJ = j; } }
      best /= d;
      let rest = 0; for (let j = 0; j < n; j++) rest += prof[j]; rest = (rest - best * d) / (n - d);
      erg.push({ code, M, wert: best - rest, phase: bestJ });
    }
    erg.sort((a, b) => b.wert - a.wert);
    const bester = erg[0];
    if (bester.wert < 0.5) {
      if (ms - this.taktSuche / this.B > 30000) { this.taktSuche = null; this.aus.zeile("SSTV: kein Zeilentakt gefunden – bitte Modus von Hand wählen", { art: "warn" }); }
      return;
    }
    // bei gleich gutem Ergebnis das kürzere Verfahren nehmen (z. B. Robot 36 statt Robot 72)
    let wahl = bester;
    for (const e of erg) if (e.wert > bester.wert * 0.85 && e.M.T < wahl.M.T - 1) wahl = e;
    this.taktSuche = null;
    this._bildStart(wahl.M, this.n - 2 * wahl.M.T * this.B, 0, true);
  }

  // ---------------------------------------------------------- Bild
  _bildStart(M, t0, off, manuell) {
    const B = this.B, P0 = M.T * B;
    const n0 = Math.max(this.n - this.RL + 1, Math.floor(t0 - 30 * B));
    const laenge = Math.ceil((M.zeilen + 3) * P0 + 60 * B) + (t0 - n0);
    const buf = new Float32Array(Math.ceil(laenge));
    for (let i = n0; i < this.n && i - n0 < buf.length; i++) buf[i - n0] = this.ring[i % this.RL];
    const cv = document.createElement("canvas");
    cv.width = M.W; cv.height = M.H;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, M.W, M.H);
    const kan = {};
    for (const s of M.seg) kan[s[0]] = new Uint8Array(M.W * M.zeilen);
    if (M.farbe === "r36") kan.art = new Int8Array(M.zeilen).fill(-1);
    this.bild = {
      M, n0, buf, cv, ctx, img: ctx.createImageData(M.W, M.H), kan, off, manuell,
      P0, P: P0, a: t0, k: 0, punkte: [], visHz: manuell ? 0 : 1200 + off, ohneSync: 0, gezeichnet: 0, geaendert: 0, neuZeichnenBei: 0,
    };
    this.aus.bild(cv, `SSTV ${M.name} ${sstvUtc()} UTC`);
  }

  _f(i) {                                              // Tonhöhe am Abtastwert i (absolut), 0 wenn nicht vorhanden
    const b = this.bild, j = Math.floor(i) - b.n0;
    return j >= 0 && j < b.buf.length && Math.floor(i) < this.n ? b.buf[j] : 0;
  }

  _syncSuchen(mitte, breite) {
    const b = this.bild, B = this.B, Ls = Math.max(2, Math.round(b.M.syncD * B));
    const a = Math.round(mitte - breite), e = Math.round(mitte + breite);
    const ind = i => { const v = this._f(i) - b.off; return v === -b.off ? 0 : v < 1250 ? 1 : v < 1450 ? (1450 - v) / 200 : 0; };
    let s = 0; for (let i = a; i < a + Ls; i++) s += ind(i);
    let best = s, bestI = a, gleich = 0;
    for (let i = a + 1; i <= e; i++) {
      s += ind(i + Ls - 1) - ind(i - 1);
      if (s > best + 1e-6) { best = s; bestI = i; gleich = 0; } else if (Math.abs(s - best) <= 1e-6 && i === bestI + gleich + 1) gleich++;
    }
    return { pos: bestI + gleich / 2, wert: best / Ls };
  }

  _ausgleich() {
    // Ausgleichsgerade Synchronlage = a' + k·P (Ausreißer entfernen); bei „Schrägkorrektur aus“ nur Versatz
    const b = this.bild, B = this.B, syncOff = b.M.syncT * B;
    let pkt = b.punkte.slice();
    if (!pkt.length) return;
    let a = b.a + syncOff, P = b.P0;
    for (let runde = 0; runde < 4; runde++) {
      const n = pkt.length;
      const kmin = pkt[0][0], kmax = pkt[n - 1][0];
      if (this.opt.slant !== "aus" && n >= 6 && kmax - kmin >= 8) {
        let sk = 0, sp = 0, skk = 0, skp = 0;
        for (const [k, p] of pkt) { sk += k; sp += p; skk += k * k; skp += k * p; }
        const nen = n * skk - sk * sk;
        P = (n * skp - sk * sp) / nen; a = (sp - P * sk) / n;
        if (Math.abs(P / b.P0 - 1) > 0.003) { P = b.P0; const r = pkt.map(([k, p]) => p - k * P).sort((x, y) => x - y); a = r[r.length >> 1]; }
      } else {
        P = b.P0; const r = pkt.map(([k, p]) => p - k * P).sort((x, y) => x - y); a = r[r.length >> 1];
      }
      const rest = pkt.filter(([k, p]) => Math.abs(p - (a + k * P)) < 1.2 * B);
      if (rest.length === pkt.length || rest.length < 3) break;
      pkt = rest;
    }
    b.a = a - syncOff; b.P = P;
  }

  _bildSchritt() {
    const b = this.bild, M = b.M, B = this.B;
    for (;;) {
      if (!this.bild) return;
      const k = b.k;
      if (k >= M.zeilen) { this._bildEnde("fertig"); return; }
      const syncVorh = b.a + k * b.P + M.syncT * B;
      const ersteSuche = b.punkte.length === 0 && b.manuell;
      const breite = ersteSuche ? b.P0 / 2 : (b.punkte.length < 3 ? 12 * B : 5 * B);
      const mitte = ersteSuche ? b.a + b.P0 / 2 : syncVorh;
      const zeilenEnde = b.a + (k + 1) * b.P + 2 * B;
      if (this.n < Math.max(mitte + breite + M.syncD * B + 2, zeilenEnde)) return;
      const r = this._syncSuchen(mitte, breite);
      if (r.wert > 0.55) {
        b.punkte.push([k, r.pos]); b.ohneSync = 0;
        // Tonhöhe des Synchronimpulses messen (zeigt Verstimmung)
        const Ls = M.syncD * B, werte = [];
        for (let i = r.pos + Ls * 0.25; i < r.pos + Ls * 0.75; i++) werte.push(this._f(i));
        if (werte.length) {
          werte.sort((p, q) => p - q);
          const med = werte[werte.length >> 1];                         // Median: unempfindlich gegen Rauschspitzen
          this.syncHz = this.syncHz ? this.syncHz * 0.8 + 0.2 * med : med;
        }
        if (ersteSuche) b.a = r.pos - M.syncT * B;
        const aAlt = b.a, PAlt = b.P;
        this._ausgleich();
        // hat sich die Ausrichtung merklich geändert? -> bisher Gezeichnetes neu zeichnen
        const px = M.seg[0][2] * B;
        const d0 = Math.abs(b.a - aAlt), d1 = Math.abs((b.a + k * b.P) - (aAlt + k * PAlt));
        if ((d0 > 0.3 * px || d1 > 0.3 * px) && k >= b.neuZeichnenBei) { b.neuZeichnenBei = k + 4; b.alleNeu = true; }
      } else b.ohneSync++;
      if (b.alleNeu) { b.alleNeu = false; for (let z = 0; z < k; z++) this._zeileLesen(z); this._zeilenMalen(0, k); }
      this._zeileLesen(k);
      this._zeilenMalen(Math.max(0, k - 1), k);
      b.k++;
      const jetzt = performance.now();
      if (jetzt - b.geaendert > 250) { b.geaendert = jetzt; this.aus.bildNeu(); }
      // Abbruch erst nach etwa 20 s ganz ohne Synchronimpuls: schwache Bilder verlieren oft viele Impulse,
      // sind aber noch gut erkennbar (das Rufzeichen steht meist ganz unten im Bild).
      if (b.ohneSync * M.T >= 20000) { this._bildEnde("signal"); return; }
    }
  }

  // Bildinhalt einer Synchronperiode auslesen (Mittelwert der Tonhöhe über jede Pixeldauer)
  _zeileLesen(k) {
    const b = this.bild, M = b.M, B = this.B, W = M.W, s = b.P / b.P0, o = b.a + k * b.P;
    for (const [kanal, beginn, px] of M.seg) {
      const ziel = b.kan[kanal], dp = px * B * s;
      let i0 = o + beginn * B * s;
      for (let x = 0; x < W; x++, i0 += dp) {
        const a = Math.floor(i0), e = Math.max(a + 1, Math.floor(i0 + dp));
        let sum = 0, c = 0;
        for (let i = a; i < e; i++) {
          let f = this._f(i);
          if (f) { f -= b.off; sum += f < 1500 ? 1500 : f > 2300 ? 2300 : f; c++; }   // Rauschspitzen begrenzen
        }
        let v = c ? (sum / c - 1500) / 800 * 255 : 0;
        ziel[k * W + x] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
      // Farbdifferenz-Kanäle leicht glätten (das Auge sieht Farbe ohnehin unschärfer; mindert Farbrauschen)
      if (kanal === "ry" || kanal === "by" || kanal === "c") {
        let vor = ziel[k * W];
        for (let x = 1; x < W - 1; x++) {
          const o = k * W + x, akt = ziel[o];
          ziel[o] = (vor + 2 * akt + ziel[o + 1] + 2) >> 2; vor = akt;
        }
        ziel[k * W] = ziel[k * W + 1]; ziel[k * W + W - 1] = ziel[k * W + W - 2];   // Randpixel (Übergang vom Vorspann)
      }
    }
    if (M.farbe === "r36") {
      // Robot 36: Trennimpuls 1500 Hz = Zeile mit R–Y, 2300 Hz = Zeile mit B–Y
      let sum = 0, c = 0;
      for (let i = o + M.trenn[0] * B * s; i < o + M.trenn[1] * B * s; i++) { const f = this._f(i); if (f) { sum += f; c++; } }
      b.kan.art[k] = c ? (sum / c - b.off > 1900 ? 1 : 0) : k % 2;
    }
  }

  _zeilenMalen(k0, k1) {
    const b = this.bild, M = b.M, W = M.W, d = b.img.data, K = b.kan;
    const setze = (zeile, x, r, g, bl) => {
      const o = (zeile * W + x) * 4;
      d[o] = r; d[o + 1] = g; d[o + 2] = bl; d[o + 3] = 255;      // Uint8ClampedArray begrenzt selbst auf 0..255
    };
    const ycc = (zeile, x, Y, ry, by) => {
      const cr = ry - 128, cb = by - 128;
      setze(zeile, x, Y + 1.402 * cr, Y - 0.344136 * cb - 0.714136 * cr, Y + 1.772 * cb);
    };
    let r0 = k0, r1 = k1;
    for (let k = k0; k <= k1; k++) {
      const o = k * W;
      if (M.farbe === "rgb") for (let x = 0; x < W; x++) setze(k, x, K.r[o + x], K.g[o + x], K.b[o + x]);
      else if (M.farbe === "r72") for (let x = 0; x < W; x++) ycc(k, x, K.y[o + x], K.ry[o + x], K.by[o + x]);
      else if (M.farbe === "pd") {
        for (let x = 0; x < W; x++) { ycc(2 * k, x, K.y0[o + x], K.ry[o + x], K.by[o + x]); ycc(2 * k + 1, x, K.y1[o + x], K.ry[o + x], K.by[o + x]); }
        r0 = 2 * k0; r1 = 2 * k1 + 1;
      } else if (M.farbe === "r36") {
        // fehlende Farbdifferenz aus der Nachbarzeile nehmen
        const art = K.art[k];
        let nb = (k % 2 === 0) ? k + 1 : k - 1;
        if (nb < 0 || nb >= M.zeilen || K.art[nb] < 0 || K.art[nb] === art) nb = k - 1 >= 0 && K.art[k - 1] >= 0 && K.art[k - 1] !== art ? k - 1 : -1;
        const on = nb >= 0 ? nb * W : -1;
        for (let x = 0; x < W; x++) {
          const eig = K.c[o + x], ander = on >= 0 ? K.c[on + x] : 128;
          ycc(k, x, K.y[o + x], art === 0 ? eig : ander, art === 1 ? eig : ander);
        }
      }
    }
    r1 = Math.min(r1, M.H - 1);
    if (r1 >= r0) b.ctx.putImageData(b.img, 0, 0, 0, r0, W, r1 - r0 + 1);
    b.gezeichnet = Math.max(b.gezeichnet, r1 + 1);
  }

  _bildEnde(grund) {
    const b = this.bild; if (!b) return;
    this.bild = null;
    this.aus.bildNeu();
    const anteil = Math.round(100 * b.k / b.M.zeilen);
    const zusatz = grund === "fertig" ? "" : ` (unvollständig, ${anteil} %${grund === "signal" ? ", Signal verloren" : grund === "neues Bild" ? ", neues Bild beginnt" : ""})`;
    if (grund !== "fertig" && b.k < 8) return;          // praktisch leer: keine Meldung
    this.aus.zeile(`SSTV-Bild ${b.M.name} empfangen ${sstvUtc()} UTC${zusatz}`, { art: grund === "fertig" ? "ruf" : "info" });
  }

  _status() {
    const db = this.snr.db, dbText = db > -2 ? db.toFixed(0) : "–";
    let erkannt = false, text, modus = "–";
    if (this.bild) {
      erkannt = true; modus = this.bild.M.kurz;
      text = `Empfange ${this.bild.M.name}: Zeile ${Math.min(this.bild.M.H, this.bild.k * (this.bild.M.farbe === "pd" ? 2 : 1))} von ${this.bild.M.H}` + (this.bild.manuell ? " (von Hand gestartet)" : "");
    } else if (this.taktSuche !== null) text = "Suche Zeilentakt, um das Verfahren zu bestimmen …";
    else text = db > 6 ? "Signal vorhanden – warte auf VIS-Kennung (Bildanfang)" : "Warte auf SSTV-Bild (VIS-Kennung)";
    const hz = this.bild ? (this.bild.visHz || this.syncHz) : 0;
    this.aus.status({ erkannt, text, werte: [modus, erkannt && hz ? String(Math.round(hz)) : "–", dbText] });
  }
}

// ============================================================ Anmeldung

const modusWerte = [["auto", "automatisch"]];
for (const code of [44, 40, 60, 56, 76, 8, 12, 93, 99, 95, 98, 96, 97]) modusWerte.push([String(code), SSTV_MODI[code].name]);

funkartRegistrieren({
  id: "sstv",
  name: "SSTV (Bildfunk)",
  art: "bild",
  modus: "usb",
  filter: [1000, 2600],
  stationen: [
    { name: "SSTV 20 m (Hauptfrequenz)", khz: 14230, dial: 14230, modus: "usb", info: "meistgenutzte SSTV-Frequenz weltweit", zeiten: "tagsüber, am Wochenende am meisten" },
    { name: "SSTV 20 m (Ausweich)", khz: 14233, dial: 14233, modus: "usb", info: "Ausweichfrequenz neben 14230", zeiten: "tagsüber" },
    { name: "SSTV 15 m", khz: 21340, dial: 21340, modus: "usb", info: "bei guten Ausbreitungsbedingungen", zeiten: "tagsüber" },
    { name: "SSTV 10 m", khz: 28680, dial: 28680, modus: "usb", info: "nur bei offener 10-m-Ausbreitung", zeiten: "tagsüber, Sonnenmaximum" },
    { name: "SSTV 40 m", khz: 7171, dial: 7171, modus: "usb", info: "Europa, eher abends", zeiten: "abends/nachts" },
    { name: "SSTV 80 m", khz: 3730, dial: 3730, modus: "usb", info: "Deutschland/Nachbarländer, abends", zeiten: "abends/nachts" },
  ],
  hinweis: "ISS-SSTV (Raumstation): 145,800 MHz FM – liegt außerhalb des Kurzwellenbereichs (0–30 MHz) und ist hier nicht empfangbar.",
  hilfe: "SSTV (Bildfunk der Funkamateure)|Funkamateure schicken sich Standbilder – oft Fotos mit Rufzeichen – als Tonfolge. Die Tonhöhe gibt die Helligkeit an (1500 Hz schwarz bis 2300 Hz weiß), kurze tiefe Töne (1200 Hz) markieren jeden Zeilenanfang. Ein Bild dauert je nach Verfahren 36 Sekunden bis gut 4 Minuten.\nVor jedem Bild kommt die „VIS-Kennung“ (kurzes Trillern). Daran erkennt das Programm das Verfahren (Martin, Scottie, Robot, PD …) und beginnt das Bild automatisch.\nAm meisten los ist auf 14230 kHz (USB), vor allem am Wochenende.\nDie Raumstation ISS sendet manchmal SSTV auf 145,800 MHz – das liegt außerhalb der Kurzwelle und ist mit diesem Empfänger nicht zu hören.\nMesswerte: Modus = erkanntes Verfahren; Hz = Tonhöhe der Synchronimpulse, gemessen an der VIS-Kennung (richtig abgestimmt 1200 Hz – Abweichungen bis etwa 100 Hz gleicht das Programm selbst aus); dB = Signal-Rausch-Abstand (ab etwa 15 dB werden Bilder sauber).",
  werte: ["Modus", "Hz", "dB"],
  optionen: [
    { id: "start", name: "Start", werte: [["auto", "automatisch (VIS)"], ["sofort", "sofort beginnen"]], std: "auto",
      hilfe: "Start|automatisch: Ein Bild beginnt nur, wenn die VIS-Kennung vor dem Bild sicher erkannt wurde. So entstehen keine Bilder aus Rauschen.\nsofort beginnen: Für den Fall, dass man mitten in ein Bild schaltet. Das Verfahren kommt dann aus „Modus“; steht dieser auf „automatisch“, misst das Programm einige Sekunden lang den Zeilentakt und bestimmt das Verfahren daraus." },
    { id: "modus", name: "Modus", werte: modusWerte, std: "auto",
      hilfe: "Modus (Verfahren)|Normalerweise „automatisch“: Die VIS-Kennung vor jedem Bild legt das Verfahren fest.\nNur bei „sofort beginnen“ wird ein hier gewähltes Verfahren benutzt. Auf 14230 kHz am häufigsten: Scottie 1, Martin 1, PD 120 und Robot 36." },
    { id: "slant", name: "Schrägkorrektur", werte: [["auto", "automatisch"], ["aus", "aus"]], std: "auto",
      hilfe: "Schrägkorrektur (Slant)|Weichen die Uhren von Sender und Empfänger nur minimal voneinander ab, wird das Bild schräg verzerrt. „automatisch“ misst die Lage der Zeilen-Synchronimpulse und richtet das Bild gerade aus (das bisher Empfangene wird dabei neu gezeichnet).\n„aus“ zeigt das Bild so, wie es ohne Korrektur ankommt." },
  ],
  server: false,
  erstelle: (ausgabe) => new SstvDekoder(ausgabe),
});

})();
