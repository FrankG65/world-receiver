// PSK31-Dekoder (BPSK31, 31,25 Baud, Varicode) mit Signalsuche, Frequenznachführung (AFC) und
// mehreren gleichzeitigen Signalen. Text wird nur ausgegeben, wenn ein Signal sicher als PSK31 erkannt ist.
"use strict";
(function () {

  // ------------------------------------------------------------------ Varicode (G3PLX), Index = ASCII-Code 0..127
  const VARICODE = [
    "1010101011", "1011011011", "1011101101", "1101110111", "1011101011", "1101011111", "1011101111", "1011111101",
    "1011111111", "11101111", "11101", "1101101111", "1011011101", "11111", "1101110101", "1110101011",
    "1011110111", "1011110101", "1110101101", "1110101111", "1101011011", "1101101011", "1101101101", "1101010111",
    "1101111011", "1101111101", "1110110111", "1101010101", "1101011101", "1110111011", "1011111011", "1101111111",
    "1", "111111111", "101011111", "111110101", "111011011", "1011010101", "1010111011", "101111111",
    "11111011", "11110111", "101101111", "111011111", "1110101", "110101", "1010111", "110101111",
    "10110111", "10111101", "11101101", "11111111", "101110111", "101011011", "101101011", "110101101",
    "110101011", "110110111", "11110101", "110111101", "111101101", "1010101", "111010111", "1010101111",
    "1010111101", "1111101", "11101011", "10101101", "10110101", "1110111", "11011011", "11111101",
    "101010101", "1111111", "111111101", "101111101", "11010111", "10111011", "11011101", "10101011",
    "11010101", "111011101", "10101111", "1101111", "1101101", "101010111", "110110101", "101011101",
    "101110101", "101111011", "1010101101", "111110111", "111101111", "111111011", "1010111111", "101101101",
    "1011011111", "1011", "1011111", "101111", "101101", "11", "111101", "1011011",
    "101011", "1101", "111101011", "10111111", "11011", "111011", "1111", "111",
    "111111", "110111111", "10101", "10111", "101", "110111", "1111011", "1101011",
    "11011111", "1011101", "111010101", "1010110111", "110111011", "1010110101", "1011010111", "1110110101",
  ];
  const VARI = new Map(VARICODE.map((c, i) => [c, i]));

  const BAUD = 31.25;
  const SUCH_VON = 300, SUCH_BIS = 2700;   // Suchbereich im Ton (Hz)
  const MAX_KANAELE = 6;

  // Einfache Radix-2-FFT (in place)
  function fftP(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const a = i + j, b = a + len / 2;
          const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }

  // Tiefpass (gefensterter Sinc, Blackman), fc relativ zur Abtastrate, Verstärkung 1
  function tiefpass(n, fc) {
    const h = new Float32Array(n);
    let s = 0;
    for (let i = 0; i < n; i++) {
      const m = i - (n - 1) / 2;
      const sinc = m === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * m) / (Math.PI * m);
      const w = 0.42 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)) + 0.08 * Math.cos(4 * Math.PI * i / (n - 1));
      h[i] = sinc * w; s += h[i];
    }
    for (let i = 0; i < n; i++) h[i] /= s;
    return h;
  }

  // ------------------------------------------------------------------ Ein Empfangskanal (ein PSK-Signal)
  class PskKanal {
    constructor(f, rate, fest) {
      this.f = f; this.f0 = f; this.fest = fest; this.rate = rate;
      this.D = Math.max(1, Math.round(rate / 1000));        // Dezimierung auf ca. 1000 Hz
      this.drate = rate / this.D;
      this.sps = this.drate / BAUD;                          // Abtastwerte je Symbol (≈ 32)
      this.K = 8 * this.D;
      this.h1 = tiefpass(this.K, 90 / rate);
      this.br = new Float32Array(2 * this.K); this.bi = new Float32Array(2 * this.K); this.bp = 0; this.dz = 0;
      // Signalangepasstes Filter: Kosinus-Puls über 2 Symbole (Sendeform von PSK31)
      const L = Math.round(2 * this.sps);
      this.L = L; this.h2 = new Float32Array(L);
      let s = 0;
      for (let i = 0; i < L; i++) { this.h2[i] = 1 - Math.cos(2 * Math.PI * (i + 0.5) / L); s += this.h2[i]; }
      for (let i = 0; i < L; i++) this.h2[i] /= s;
      this.mr = new Float32Array(2 * L); this.mi = new Float32Array(2 * L); this.mp = 0;
      this.zr = new Float32Array(256); this.zi = new Float32Array(256); this.n = 0;
      this.tn = this.sps * 2.5;
      this.cr = 1; this.ci = 0; this._schritt();
      this.yr = 0; this.yi = 0; this.vorher = false;
      this.leistung = 1e-12;
      this.q = 0; this.q0 = 0; this.symbole = 0; this.a1 = 0; this.a2 = 0; this.cv = 1;
      this.bits = ""; this.an = false; this.zuletztAn = -1e9; this.vorrat = [];
      this.gueltig = [];
      this.snr = 0; this.alter = 0; this.ohneKandidat = 0; this.schlechtSeit = 0;
      this.text = ""; this.textZeit = 0; this.ausgegeben = false;
      this.onZeichen = null;
    }
    _schritt() { const w = -2 * Math.PI * this.f / this.rate; this.wr = Math.cos(w); this.wi = Math.sin(w); }

    verarbeite(x) {
      const K = this.K, D = this.D;
      for (let i = 0; i < x.length; i++) {
        // Mischen auf 0 Hz (Zeiger dreht mit −f)
        const v = x[i];
        const p = this.bp;
        this.br[p] = this.br[p + K] = v * this.cr;
        this.bi[p] = this.bi[p + K] = v * this.ci;
        this.bp = (p + 1) % K;
        const t = this.cr * this.wr - this.ci * this.wi; this.ci = this.cr * this.wi + this.ci * this.wr; this.cr = t;
        if (++this.dz >= D) {
          this.dz = 0;
          // Tiefpass + Dezimierung
          let sr = 0, si = 0;
          const h = this.h1, o = this.bp;
          for (let k = 0; k < K; k++) { sr += h[k] * this.br[o + k]; si += h[k] * this.bi[o + k]; }
          this._dezimiert(sr, si);
        }
      }
      const m = Math.hypot(this.cr, this.ci) || 1; this.cr /= m; this.ci /= m;
    }

    _dezimiert(xr, xi) {
      const L = this.L, p = this.mp;
      this.mr[p] = this.mr[p + L] = xr; this.mi[p] = this.mi[p + L] = xi;
      this.mp = (p + 1) % L;
      let sr = 0, si = 0;
      const h = this.h2, o = this.mp;
      for (let k = 0; k < L; k++) { sr += h[k] * this.mr[o + k]; si += h[k] * this.mi[o + k]; }
      this.zr[this.n & 255] = sr; this.zi[this.n & 255] = si;
      this.n++;
      if (this.n - 1 >= this.tn + 1) this._symbol();
    }

    _wert(t) {
      const i = Math.floor(t), a = t - i;
      const r = this.zr[i & 255] * (1 - a) + this.zr[(i + 1) & 255] * a;
      const im = this.zi[i & 255] * (1 - a) + this.zi[(i + 1) & 255] * a;
      return [r, im];
    }

    _symbol() {
      const [yr, yi] = this._wert(this.tn);
      const [mr, mi] = this._wert(this.tn - this.sps / 2);
      const pr = this.yr, pi = this.yi;
      const p = yr * yr + yi * yi;
      this.leistung += (p - this.leistung) * 0.05;
      let korrektur = 0;
      if (this.vorher) {
        // Takt (Gardner): Wert in der Symbolmitte zwischen zwei Symbolen
        const e = (mr * (yr - pr) + mi * (yi - pi)) / (this.leistung + 1e-20);
        korrektur = Math.max(-2, Math.min(2, e)) * this.sps / (2 * Math.PI) * 0.3;
        // Phasenvergleich mit dem vorigen Symbol
        const dr = yr * pr + yi * pi, di = yi * pr - yr * pi;
        const d2r = dr * dr - di * di, d2i = 2 * dr * di;
        const b = Math.hypot(d2r, d2i) + 1e-30;
        this.q += (d2r / b - this.q) / 16;
        // Güte nur der Phasenumkehrungen: echte PSK-Umkehrungen liegen genau bei 180°, durch Rauschen
        // vorgetäuschte (Träger mit Aussetzern, Morse, RTTY) dagegen zufällig verteilt
        if (dr < 0) this.q0 += (d2r / b - this.q0) / 8;
        // Gleichmäßigkeit der Amplitude: PSK31 hat in der Symbolmitte immer volle Stärke, RTTY oder Morse
        // (Ton an/aus) dagegen schwankt stark
        const amp = Math.sqrt(p);
        if (this.symbole === 1) { this.a1 = amp; this.a2 = p; }
        const ka = Math.max(8, Math.min(32, this.symbole));
        this.a1 += (amp - this.a1) / ka; this.a2 += (p - this.a2) / ka;
        this.cv = Math.sqrt(Math.max(0, this.a2 - this.a1 * this.a1)) / (this.a1 + 1e-20);
        this.symbole++;
        // AFC: Drehung je Symbol (BPSK-Sprünge durch Quadrieren entfernt)
        const theta = Math.atan2(d2i, d2r) / 2;
        const df = theta * BAUD / (2 * Math.PI);
        let neu = this.f + df * (this.q > 0.3 ? 0.08 : 0.02);
        const grenze = this.fest ? 40 : 1e9;
        neu = Math.max(this.f0 - grenze, Math.min(this.f0 + grenze, neu));
        neu = Math.max(SUCH_VON - 100, Math.min(SUCH_BIS + 100, neu));
        if (neu !== this.f) { this.f = neu; this._schritt(); }
        this._bit(dr > 0 ? 1 : 0);
        // Erkennung mit Hysterese
        const anteil = this.gueltig.length >= 6 ? this.gueltig.filter(x => x).length / this.gueltig.length : 1;
        if (!this.an && this.q > 0.6 && this.q0 > 0.6 && this.cv < 0.45 && this.symbole > 40 && anteil >= 0.7) {
          this.an = true;
          // Zeichen aus der Einrastphase nachreichen, sofern sie bei brauchbarer Güte entstanden
          const v = this.vorrat; this.vorrat = [];
          let start = v.length;
          while (start > 0 && v[start - 1].q > 0.45) start--;
          if (this.onZeichen) for (const e of v.slice(start)) this.onZeichen(this, e.z);
        }
        else if (this.an && (this.q < 0.35 || this.q0 < 0.3 || this.cv > 0.7 || anteil < 0.5)) this.an = false;
      }
      this.yr = yr; this.yi = yi; this.vorher = true;
      this.tn += this.sps - korrektur;
    }

    _bit(b) {
      this.bits += b;
      if (this.bits.endsWith("00")) {
        const c = this.bits.slice(0, -2);
        this.bits = "";
        if (c.length) {
          const z = VARI.get(c);
          this.gueltig.push(z !== undefined);
          if (this.gueltig.length > 12) this.gueltig.shift();
          if (z !== undefined && this.an && this.onZeichen) this.onZeichen(this, z);
          else if (z !== undefined && !this.an) { this.vorrat.push({ z, q: this.q }); if (this.vorrat.length > 40) this.vorrat.shift(); }
          else if (z === undefined) this.vorrat = [];
        }
      } else if (this.bits.length > 12) {
        // zu lang ohne Trennung: kein gültiges Zeichen (z. B. Dauerträger)
        this.bits = this.bits.slice(-1);
      }
    }
  }

  // ------------------------------------------------------------------ Dekoder
  class Psk31Dekoder {
    constructor(ausgabe) {
      this.a = ausgabe;
      this.opt = { ton: "auto", signale: "eins" };
      this.reset();
    }

    option(id, wert) {
      if (id in this.opt) { this.opt[id] = String(wert); this.reset(); }
    }

    reset() {
      this.kanaele = [];
      this.rate = 0;
      this.N = 4096;
      this.ring = new Float32Array(this.N); this.rp = 0; this.neu = 0;
      this.spek = null; this.spekAnzahl = 0;
      this.proben = 0;
      this.naechsterStatus = 0;
      this.aktiv = null;
      this.zeileOffen = false;
      this.letztesCR = false;
      this.kandidaten = [];
      this.rausch = 0;
    }
    stop() { this._alleZeilenAbschliessen(); }

    audio(f32, rate) {
      if (rate !== this.rate) { const o = this.opt; this.reset(); this.opt = o; this.rate = rate; this._festKanal(); }
      // Spektrum
      for (let i = 0; i < f32.length; i++) {
        this.ring[this.rp] = f32[i]; this.rp = (this.rp + 1) % this.N;
        if (++this.neu >= this.N / 2) { this.neu = 0; this._spektrum(); }
      }
      for (const k of this.kanaele) k.verarbeite(f32);
      this.proben += f32.length;
      const t = this.proben / rate;
      this._verwalten(f32.length / rate);
      if (t >= this.naechsterStatus) { this.naechsterStatus = t + 0.25; this._status(); }
    }

    _festKanal() {
      if (this.opt.ton !== "auto" && isFinite(+this.opt.ton)) {
        const k = new PskKanal(+this.opt.ton, this.rate, true);
        k.onZeichen = (kk, z) => this._zeichen(kk, z);
        this.kanaele = [k];
      }
    }

    _spektrum() {
      const N = this.N, re = new Float32Array(N), im = new Float32Array(N);
      for (let i = 0; i < N; i++) re[i] = this.ring[(this.rp + i) % N] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
      fftP(re, im);
      const P = new Float32Array(N / 2);
      for (let i = 0; i < N / 2; i++) P[i] = re[i] * re[i] + im[i] * im[i];
      this.spekAnzahl = (this.spekAnzahl || 0) + 1;
      const alpha = Math.max(0.12, 1 / this.spekAnzahl);
      if (!this.spek) this.spek = P;
      else for (let i = 0; i < N / 2; i++) this.spek[i] += (P[i] - this.spek[i]) * alpha;
      if (this.spekAnzahl >= 5) this._kandidatenSuchen();
    }

    _kandidatenSuchen() {
      const S = this.spek, df = this.rate / this.N;
      const a = Math.ceil(SUCH_VON / df), b = Math.floor(SUCH_BIS / df);
      const w = Math.round(20 / df);                     // ±20 Hz Signalbreite
      const sort = Array.from(S.subarray(a, b + 1)).sort((x, y) => x - y);
      const rausch = sort[Math.floor(sort.length / 2)] / Math.LN2 * 0.9 + 1e-20;   // Mittelwert des Rauschens aus dem Median
      this.rausch = rausch;
      const B = new Float64Array(b + 1);
      for (let i = a + w; i <= b - w; i++) { let s = 0; for (let j = -w; j <= w; j++) s += S[i + j]; B[i] = s; }
      const breite = 2 * w + 1, abstand = Math.round(50 / df);
      const kand = [];
      for (let i = a + w; i <= b - w; i++) {
        const snr = B[i] / (breite * rausch) - 1;
        if (snr < 1) continue;                            // mindestens 0 dB über dem Rauschen in 40 Hz
        let max = true;
        for (let j = Math.max(a + w, i - abstand); j <= Math.min(b - w, i + abstand); j++) if (B[j] > B[i]) { max = false; break; }
        if (!max) continue;
        // Schwerpunkt der Leistung = Mitte des PSK-Signals (bei Leerlauf zwei Linien bei ±15,6 Hz)
        let sw = 0, sg = 0, spitze = 0;
        for (let j = -w; j <= w; j++) { const v = Math.max(0, S[i + j] - rausch); sw += v * (i + j); sg += v; spitze = Math.max(spitze, v); }
        // ein einzelner schmaler Träger (Dauerton) ist kein PSK
        const schmal = spitze / (sg + 1e-30) > 0.75;
        kand.push({ f: (sw / (sg + 1e-30)) * df, snr: 10 * Math.log10(snr), schmal, B: B[i] });
      }
      kand.sort((x, y) => y.B - x.B);
      this.kandidaten = kand.slice(0, 8);
      for (const k of this.kanaele) k.snr = this._snrBei(k.f);
    }

    _snrBei(f) {
      if (!this.spek) return 0;
      const df = this.rate / this.N, i = Math.round(f / df), w = Math.round(20 / df);
      let s = 0;
      for (let j = -w; j <= w; j++) s += this.spek[Math.max(0, Math.min(this.spek.length - 1, i + j))];
      const r = s / ((2 * w + 1) * (this.rausch || 1e-20)) - 1;
      return r > 0 ? 10 * Math.log10(r) : -10;
    }

    // Kanäle anlegen, ersetzen, entfernen
    _verwalten(dt) {
      for (const k of this.kanaele) {
        k.alter += dt;
        if (k.an) { k.zuletztAn = k.alter; k.schlechtSeit = 0; } else k.schlechtSeit += dt;
        // Zeile nach Sendepause abschließen (mehrere Signale)
        if (k.text && this.opt.signale === "mehrere" && k.alter - k.textZeit > 4) this._zeileAus(k);
      }
      if (this.opt.ton !== "auto") return;
      for (const c of this.kandidaten) {
        if (c.schmal) continue;
        if (this.kanaele.some(k => Math.abs(k.f - c.f) < 20)) continue;
        let k = null;
        if (this.kanaele.length < MAX_KANAELE) k = true;
        else {
          // schlechtesten Kanal ersetzen, der seit über 8 s nichts Brauchbares geliefert hat
          const alt = this.kanaele.filter(x => !x.an && (x.schlechtSeit > 8 || x.alter > 2 && x.snr < c.snr - 3)).sort((x, y) => x.snr - y.snr)[0];
          if (alt && alt.snr < c.snr) { this._entfernen(alt); k = true; }
        }
        if (k) {
          const neu = new PskKanal(c.f, this.rate, false);
          neu.onZeichen = (kk, z) => this._zeichen(kk, z);
          neu.snr = c.snr;
          this.kanaele.push(neu);
        }
      }
      // doppelte Kanäle (zwei auf demselben Signal) und verschwundene Signale entfernen
      for (const k of [...this.kanaele]) {
        const nah = this.kandidaten.some(c => Math.abs(c.f - k.f) < 25);
        k.ohneKandidat = nah ? 0 : k.ohneKandidat + dt;
        const doppelt = this.kanaele.find(x => x !== k && Math.abs(x.f - k.f) < 12 && (x.an && !k.an || x.an === k.an && x.alter > k.alter));
        if (doppelt || (!k.an && k.ohneKandidat > 4)) this._entfernen(k);
      }
    }

    _entfernen(k) {
      if (k.text) this._zeileAus(k);
      if (this.aktiv === k) { this.aktiv = null; }
      this.kanaele = this.kanaele.filter(x => x !== k);
    }

    // ein dekodiertes Zeichen eines Kanals
    _zeichen(k, code) {
      let z = "";
      if (code === 13) z = "\n";
      else if (code === 10) { if (k.letztesCR) { k.letztesCR = false; return; } z = "\n"; }
      else if (code >= 32 && code < 127) z = String.fromCharCode(code);
      else if (code === 9) z = " ";
      else return;
      k.letztesCR = code === 13;
      if (this.opt.signale === "mehrere") {
        if (z === "\n") { this._zeileAus(k); return; }
        k.text += z; k.textZeit = k.alter;
        if (k.text.length >= 80) {
          const i = k.text.lastIndexOf(" ");
          const teil = i > 40 ? k.text.slice(0, i) : k.text;
          const rest = i > 40 ? k.text.slice(i + 1) : "";
          k.text = teil; this._zeileAus(k); k.text = rest;
        }
        return;
      }
      // ein Signal: das stärkste sicher erkannte Signal fortlaufend schreiben
      if (this.aktiv !== k) {
        const besser = !this.aktiv || !this.aktiv.an || (k.snr > this.aktiv.snr + 6);
        if (!besser) return;
        if (this.zeileOffen) this.a.zeichen("\n");
        this.aktiv = k; this.zeileOffen = false;
      }
      if (z === "\n" && !this.zeileOffen) return;
      this.a.zeichen(z);
      this.zeileOffen = z !== "\n";
    }

    _zeileAus(k) {
      const t = k.text.trim();
      k.text = "";
      // einzelne Zeichen am Rand eines Durchgangs sind meist Reste – erst ab 3 Zeichen ausgeben
      if (t.replace(/\s/g, "").length >= 3) this.a.zeile(`[${Math.round(k.f)} Hz] ${t}`, { woerterbuch: true, roh: true });   // empfangener Text
    }
    _alleZeilenAbschliessen() { for (const k of this.kanaele) if (k.text) this._zeileAus(k); }

    _status() {
      const an = this.kanaele.filter(k => k.an).sort((x, y) => y.snr - x.snr);
      const fmt = v => String(Math.round(v));
      if (an.length) {
        const k = this.opt.signale === "eins" && this.aktiv && this.aktiv.an ? this.aktiv : an[0];
        const weitere = an.length > 1 ? ` (+${an.length - 1} weitere${this.opt.signale === "eins" ? ", Option „Signale: mehrere“ zeigt alle" : ""})` : "";
        this.a.status({ erkannt: true, text: `PSK31 bei ${Math.round(k.f)} Hz${weitere}`, werte: [fmt(k.f), fmt(k.snr), fmt(Math.max(0, k.q) * 100)] });
      } else {
        const n = this.kandidaten.filter(c => !c.schmal).length;
        const fest = this.opt.ton !== "auto";
        const k = this.kanaele.slice().sort((x, y) => y.q - x.q)[0];
        const text = fest ? `Warte auf PSK31 bei ${this.opt.ton} Hz …` : (n ? `Suche PSK31 … (${n} Signal${n > 1 ? "e" : ""} im Spektrum, noch nicht sicher)` : "Suche PSK31 … kein Signal");
        this.a.status({ erkannt: false, text, werte: k ? [fmt(k.f), fmt(k.snr), fmt(Math.max(0, k.q) * 100)] : ["–", "–", "–"] });
      }
    }
  }

  const BAND = [
    [14070, "20 m", "meistbenutzte PSK-Frequenz, tagsüber weltweit"],
    [7040, "40 m", "abends und nachts gut, Europa"],
    [3580, "80 m", "abends und nachts, Deutschland und Nachbarländer"],
    [10142, "30 m", "tags und nachts, Europa und weiter"],
    [21070, "15 m", "tagsüber bei guten Bedingungen weltweit"],
    [28120, "10 m", "tagsüber, nur bei guten Bedingungen"],
  ];

  funkartRegistrieren({
    id: "psk31",
    name: "PSK31 (Tastatur-Funk)",
    art: "text",
    modus: "usb",
    filter: [300, 2700],
    stationen: BAND.map(([khz, band, info]) => ({ name: `PSK31 ${band}`, khz, dial: khz, modus: "usb", info: "Funkamateure, " + info, zeiten: "rund um die Uhr, je nach Ausbreitung" })),
    hilfe: "PSK31|Funkamateure tippen hier Texte in Echtzeit, ähnlich wie ein Chat über Kurzwelle.\n" +
      "Das Signal ist ein leiser, schmaler Ton (nur 31 Hz breit), dessen Schwingung 31,25-mal pro Sekunde entweder weiterläuft oder umklappt (Phasensprung). " +
      "Aus diesen Sprüngen setzt der Dekoder Bits zusammen und übersetzt sie mit dem Varicode in Buchstaben.\n" +
      "Der Dekoder sucht selbst im Bereich 300–2700 Hz nach PSK-Signalen, führt die Tonhöhe nach (AFC) und schreibt nur Text, wenn das Signal sicher PSK31 ist – bei bloßem Rauschen erscheint nichts.\n" +
      "Tipp: Auf 14070 kHz (USB) ist tagsüber fast immer etwas los. Im Wasserfall sieht man PSK31 als feine, senkrechte Doppelspuren.",
    werte: ["Ton Hz", "Abstand dB", "Güte %"],
    optionen: [
      { id: "ton", name: "Tonfrequenz", std: "auto",
        werte: [["auto", "Automatisch"], ["500", "500 Hz"], ["700", "700 Hz"], ["800", "800 Hz"], ["1000", "1000 Hz"], ["1200", "1200 Hz"], ["1500", "1500 Hz"], ["2000", "2000 Hz"]],
        hilfe: "Tonfrequenz|Automatisch: der Dekoder sucht das stärkste PSK31-Signal im Ton selbst.\nFester Wert: nur das Signal bei dieser Tonhöhe (±40 Hz) wird gelesen – praktisch, wenn mehrere Funker gleichzeitig senden." },
      { id: "signale", name: "Signale", std: "eins",
        werte: [["eins", "nur das stärkste"], ["mehrere", "mehrere gleichzeitig"]],
        hilfe: "Signale|„nur das stärkste“: fortlaufender Text des stärksten sicher erkannten Signals.\n„mehrere gleichzeitig“: bis zu sechs Signale werden parallel gelesen; jede Zeile beginnt mit der Tonhöhe in eckigen Klammern, z. B. [1250 Hz]." },
    ],
    erstelle: (ausgabe) => new Psk31Dekoder(ausgabe),
  });

  // für Tests erreichbar
  if (typeof window !== "undefined") window.PSK31_VARICODE = VARICODE;
})();
