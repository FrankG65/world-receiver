// RTTY-Dekoder (Funkfernschreiben, Baudot/ITA2) für den Weltempfänger.
// Ablauf: Spektrum (FFT) -> Tonpaar Mark/Space suchen -> zwei Tonfilter (Mischen + Mittelwert über eine Bitdauer)
// -> Hüllkurvenvergleich (Mark gegen Space) -> Start-/Stoppbit-Erkennung (asynchron, 1,5 Stoppbits) -> Baudot-Zeichen.
// Mehrere Baudraten und beide Polaritäten laufen gleichzeitig; ausgegeben wird nur, wenn ein Dekoder einen
// sauberen Zeichentakt findet (sonst kein Text – damit Rauschen keinen Zeichensalat erzeugt).
"use strict";

(() => {
  // ------------------------------------------------------------------ Baudot / ITA2 (Index = Wert, erstes Datenbit = Bit 0)
  const BUCHSTABEN = ["", "E", "\n", "A", " ", "S", "I", "U", "\r", "D", "R", "J", "N", "F", "C", "K",
    "T", "Z", "L", "W", "H", "Y", "P", "Q", "O", "B", "G", "", "M", "X", "V", ""];
  const ZIFFERN = ["", "3", "\n", "-", " ", "'", "8", "7", "\r", "", "4", "", ",", "!", ":", "(",
    "5", "+", ")", "2", "#", "6", "0", "1", "9", "?", "&", "", ".", "/", "=", ""];
  const C_LTRS = 31, C_FIGS = 27, C_LEER = 4;

  // ------------------------------------------------------------------ FFT (Radix 2, in place)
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

  // ------------------------------------------------------------------ Tonpaar-Suche im gemittelten Spektrum
  class TonPaarSuche {
    constructor() { this.N = 2048; this.hop = 1024; this.fenster = new Float32Array(this.N);
      for (let i = 0; i < this.N; i++) this.fenster[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (this.N - 1));
      this.reset(); }
    reset() { this.puf = new Float32Array(this.N); this.fuell = 0; this.mittel = null; this.anzahl = 0; }
    // Ton einspeisen; ruft fertig() nach jedem neuen Spektrum auf
    futter(x, fertig) {
      for (let i = 0; i < x.length; i++) {
        this.puf[this.fuell++] = x[i];
        if (this.fuell === this.N) {
          const re = new Float64Array(this.N), im = new Float64Array(this.N);
          for (let k = 0; k < this.N; k++) re[k] = this.puf[k] * this.fenster[k];
          fft(re, im);
          const h = this.N / 2;
          if (!this.mittel) this.mittel = new Float64Array(h);
          const a = this.anzahl < 12 ? 1 / (this.anzahl + 1) : 0.08;   // gleitender Mittelwert (~1 s)
          for (let k = 0; k < h; k++) this.mittel[k] += ((re[k] * re[k] + im[k] * im[k]) - this.mittel[k]) * a;
          this.anzahl++;
          this.puf.copyWithin(0, this.hop); this.fuell = this.N - this.hop;
          fertig();
        }
      }
    }
    // Bestes Tonpaar mit einem der Abstände (Hz) suchen -> { lo, hi, shift, snr } oder null
    suche(shifts, rate, fLo = 300, fHi = 2700) {
      const P = this.mittel; if (!P || this.anzahl < 6) return null;
      const df = rate / this.N, k0 = Math.ceil(fLo / df), k1 = Math.floor(fHi / df);
      const sm = new Float64Array(P.length);
      for (let k = 2; k < P.length - 2; k++) sm[k] = (P[k - 2] + P[k - 1] + P[k] + P[k + 1] + P[k + 2]) / 5;
      const s = Array.from(P.subarray(k0, k1 + 1)).sort((a, b) => a - b);
      const boden = s[Math.floor(s.length * 0.5)] || 1e-20;
      const wert = (x) => { const i = Math.floor(x), f = x - i; return sm[i] * (1 - f) + sm[i + 1] * f; };
      let best = null;
      for (const S of shifts) {
        const off = S / df;
        for (let k = k0; k + off <= k1; k++) {
          const a = sm[k], b = wert(k + off), m = Math.min(a, b);
          if (best && m <= best.m) continue;
          if (Math.max(a, b) > m * 300) continue;                      // beide Töne vorhanden (≤ 25 dB Unterschied, Schwund)
          if (S >= 150 && wert(k + off / 2) > m * 0.5) continue;       // zwischen den Tönen muss eine Lücke sein
          best = { k, off, S, m };
        }
      }
      if (!best) return null;
      const snr = 10 * Math.log10(best.m / boden);
      const fein = (kk) => {        // Spitze in der Nähe genauer bestimmen
        let bi = Math.round(kk), bv = 0;
        for (let i = Math.round(kk) - 3; i <= Math.round(kk) + 3; i++) if (P[i] > bv) { bv = P[i]; bi = i; }
        const y0 = P[bi - 1], y1 = P[bi], y2 = P[bi + 1];
        const d = (y2 - y0) / (2 * (2 * y1 - y0 - y2) || 1);
        return (bi + Math.max(-0.5, Math.min(0.5, d))) * df;
      };
      let lo = fein(best.k), hi = fein(best.k + best.off);
      if (Math.abs((hi - lo) - best.S) > Math.max(12, best.S * 0.08)) { const mi = (lo + hi) / 2; lo = mi - best.S / 2; hi = mi + best.S / 2; }
      return { lo, hi, shift: best.S, snr };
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

  // ------------------------------------------------------------------ asynchroner Zeichenempfänger (Start, 5 Daten, Stopp)
  const SCHWELLE = 0.12, DR = 4096;
  class Uart {
    constructor(T, inv, dRing) { this.T = T; this.inv = inv; this.dr = dRing; this.reset(); }
    reset() { this.zust = 0; this.prev = 0; this.jagdAb = 0; this.tErw = 0; this.flug = false; this.letzterStart = -1e12;
      this.rahmen = []; this.guete = 0; this.gezaehlt = 0; this.k = 0; this.werte = []; this.erwartet = 7.5; }
    _beginn(t0, flug) { this.t0 = t0; this.flug = flug; this.zust = 1; this.k = 0; this.werte.length = 0; this.naechst = t0 + 0.5 * this.T; }
    schritt(n, d) {
      if (this.inv) d = -d;
      if (this.zust === 0) {
        if (this.tErw) {
          // Schwungrad: bei sicherem Zeichentakt beginnt das nächste Zeichen zum erwarteten Zeitpunkt
          if (n >= this.tErw) { const t = this.tErw; this.tErw = 0; this._beginn(t, true); }
        } else if (n >= this.jagdAb && this.prev > 0 && d <= 0) {
          this._beginn(n - 1 + this.prev / (this.prev - d), false);   // Flanke Mark -> Space = Beginn eines Startbits
        }
        this.prev = d; return;
      }
      if (n < this.naechst) return;
      this.werte.push(d); this.k++;
      if (this.k === 1 && d > -SCHWELLE) {      // kein Startbit: Pause (Dauer-Mark) oder Fehlstart -> frei suchen
        this.zust = 0; this.prev = d; this.jagdAb = this.flug ? n : 0; return;
      }
      if (this.k === 7) { this._fertig(n); this.zust = 0; this.prev = d; return; }
      this.naechst = this.t0 + (this.k + 0.5) * this.T;
    }
    // Nächster Vorzeichenwechsel von d in der Nähe von tc (±0,4 Bit), als Abweichung in Abtastwerten
    _kreuzung(tc) {
      const T = this.T, dr = this.dr, sg = this.inv ? -1 : 1;
      let best = null;
      for (let j = Math.ceil(tc - 0.4 * T); j <= Math.floor(tc + 0.4 * T); j++) {
        const d0 = sg * dr[(j - 1) & (DR - 1)], d1 = sg * dr[j & (DR - 1)];
        if ((d0 > 0) !== (d1 > 0)) { const e = j - 1 + d0 / (d0 - d1) - tc; if (best === null || Math.abs(e) < Math.abs(best)) best = e; }
      }
      return best;
    }
    _fertig() {
      const T = this.T, w = this.werte, bit = w.map(v => v > 0);
      let code = 0;
      for (let i = 0; i < 5; i++) if (bit[1 + i]) code |= 1 << i;
      const stopp = w[6] > SCHWELLE;
      // Unsichere Abtastwerte (nahe 0) entstehen, wenn Baudrate oder Takt nicht passen
      let unsicher = 0;
      for (let i = 0; i < 7; i++) if (Math.abs(w[i]) < 0.25) unsicher++;
      // Lage aller Flanken im Zeichen gegenüber dem Bitraster: liefert Taktkorrektur und Sauberkeit
      const fehler = [];
      const e0 = this._kreuzung(this.t0); fehler.push(e0 === null ? 0.4 * T : e0);
      for (let k = 1; k < 7; k++) if (bit[k] !== bit[k - 1]) { const e = this._kreuzung(this.t0 + k * T); fehler.push(e === null ? 0.4 * T : e); }
      const mittel = fehler.reduce((a, b) => a + b, 0) / fehler.length;
      const streu = Math.sqrt(fehler.reduce((a, b) => a + (b - mittel) ** 2, 0) / fehler.length) / T;
      const sauber = streu < 0.15 && Math.abs(mittel) < 0.3 * T;
      const tK = this.t0 + mittel;
      const delta = (tK - this.letzterStart) / T;
      this.letzterStart = tK;
      let g = null;
      if (this.flug) g = stopp && unsicher <= 1 && sauber ? 1 : 0;
      else if (delta < 9.2) {
        // ohne Schwungrad: bei durchgehender Sendung folgt das nächste Startbit nach 7, 7,5 oder 8 Bitlängen
        let takt = 0;
        for (const z of [7, 7.5, 8]) if (Math.abs(delta - z) < 0.2) takt = z;
        g = takt && stopp && unsicher <= 1 && sauber ? 1 : 0;
        if (g) this.erwartet = takt;
      }
      if (g !== null) { this.gezaehlt++; this.guete += (g - this.guete) * (this.gezaehlt < 10 ? 1 / this.gezaehlt : 0.1); }
      if (this.guete > 0.5 && stopp) { this.tErw = this.t0 + 0.5 * mittel + this.erwartet * T; }
      else { this.tErw = 0; this.jagdAb = this.t0 + 6.6 * T; }
      this.rahmen.push({ t: this.t0, code, stopp, g });
      if (this.rahmen.length > 40) this.rahmen.shift();
    }
  }

  // ------------------------------------------------------------------ Filterkette für eine Baudrate
  class Kette {
    constructor(baud, rate, invs) {
      this.baud = baud; this.T = rate / baud; this.L = Math.round(this.T);
      this.sum = new Float64Array(4); this.atcZ = { mE: 0 };
      this.atc = 1 / (this.T * 16);
      this.dRing = new Float32Array(DR);
      this.uarts = invs.map(inv => new Uart(this.T, inv, this.dRing));
    }
  }

  const RING = 1024;     // > längste Bitdauer in Abtastwerten

  class RttyDekoder {
    constructor(ausgabe) {
      this.aus = ausgabe;
      this.opt = { baud: "auto", shift: "auto", invers: "auto", usos: "aus" };
      this.suche = new TonPaarSuche();
      this.reset();
    }

    reset() {
      this.suche.reset();
      this.n = 0; this.rate = this.rate || 12000;
      this.paar = null; this.kandidat = null; this.kandZahl = 0; this.paarVerloren = 0;
      this.ketten = [];
      this.ring = [new Float64Array(RING), new Float64Array(RING), new Float64Array(RING), new Float64Array(RING)];
      this.osz = [[1, 0], [1, 0]];
      this.erkannt = false; this.aktiv = null; this.ausgegebenBis = -1e12;
      this.umsch = 0; this.spalte = 0; this.warCR = false;
      this.letzterStatus = -1e12; this.summenNeu = 0;
    }
    stop() { this._zeilenEnde(); this.reset(); }
    option(id, wert) {
      if (!(id in this.opt) || this.opt[id] === wert) return;
      this.opt[id] = wert;
      if (id !== "usos") { this._zeilenEnde(); this.reset(); }
    }

    _bauds() { return this.opt.baud === "auto" ? [45.45, 50, 75] : [parseFloat(this.opt.baud)]; }
    _shifts() { return this.opt.shift === "auto" ? [85, 170, 425, 450, 850] : [parseFloat(this.opt.shift)]; }
    _invs() { return this.opt.invers === "auto" ? [false, true] : [this.opt.invers === "umgekehrt"]; }

    _kettenNeu() {
      this.ketten = this._bauds().map(b => new Kette(b, this.rate, this._invs()));
      for (const r of this.ring) r.fill(0);
      if (this.erkannt) this._zeilenEnde();
      this.erkannt = false; this.aktiv = null;
    }

    // ---------------------------------------------------------------- Toneingang
    audio(f32, rate) {
      if (rate !== this.rate) { const n = this.n; this.reset(); this.rate = rate; this.n = n; }
      this.suche.futter(f32, () => this._spektrum());
      if (this.paar && this.ketten.length) this._demod(f32);
      else this.n += f32.length;
      this._bewerten();
    }

    _spektrum() {
      if (++this.spZaehler % 3 && this.paar) return; // etwa alle 0,25 s auswerten
      const p = this.suche.suche(this._shifts(), this.rate);
      const gut = p && p.snr >= 4.5;
      if (!gut) {
        if (this.paar && ++this.paarVerloren > 30) { this.paar = null; this._zeilenEnde(); this.erkannt = false; this.ketten = []; }
        return;
      }
      if (this.paar && Math.abs(p.lo - this.paar.lo) < 15 && Math.abs(p.hi - this.paar.hi) < 15) {
        // gleiche Station: Frequenz sanft nachführen (Drift)
        this.paar.lo += (p.lo - this.paar.lo) * 0.3; this.paar.hi += (p.hi - this.paar.hi) * 0.3;
        this.paar.snr = p.snr; this.paarVerloren = 0; this.kandZahl = 0;
        return;
      }
      if (this.kandidat && Math.abs(p.lo - this.kandidat.lo) < 15 && Math.abs(p.hi - this.kandidat.hi) < 15) this.kandZahl++;
      else { this.kandidat = p; this.kandZahl = 1; }
      // Ein neues Paar übernehmen, wenn keins da ist oder das alte länger verschwunden/klar schwächer ist
      const noetig = !this.paar ? 2 : (this.erkannt ? 8 : 4);
      if (this.kandZahl >= noetig && (!this.paar || this.paarVerloren > 4 || p.snr > this.paar.snr + 3 || !this.erkannt)) {
        this.paar = { lo: p.lo, hi: p.hi, shift: p.shift, snr: p.snr };
        this.paarVerloren = 0; this.kandZahl = 0;
        this._kettenNeu();
      } else if (this.paar) this.paarVerloren++;
    }

    _demod(x) {
      const rate = this.rate, lsb = (this.aus.modus && this.aus.modus() === "lsb");
      // Mark = höherer Ton in USB (höhere Funkfrequenz), in LSB umgekehrt
      const fM = lsb ? this.paar.lo : this.paar.hi, fS = lsb ? this.paar.hi : this.paar.lo;
      const wM = 2 * Math.PI * fM / rate, wS = 2 * Math.PI * fS / rate;
      const cM = Math.cos(wM), sM = Math.sin(wM), cS = Math.cos(wS), sS = Math.sin(wS);
      let [mr, mi] = this.osz[0], [sr, si] = this.osz[1];
      const [R0, R1, R2, R3] = this.ring;
      const ketten = this.ketten;
      for (let i = 0; i < x.length; i++) {
        const v = x[i], n = this.n++, p = n & (RING - 1);
        R0[p] = v * mr; R1[p] = v * mi; R2[p] = v * sr; R3[p] = v * si;
        let t = mr * cM - mi * sM; mi = mr * sM + mi * cM; mr = t;
        t = sr * cS - si * sS; si = sr * sS + si * cS; sr = t;
        for (let c = 0; c < ketten.length; c++) {
          const k = ketten[c], q = (n - k.L) & (RING - 1), su = k.sum;
          su[0] += R0[p] - R0[q]; su[1] += R1[p] - R1[q]; su[2] += R2[p] - R2[q]; su[3] += R3[p] - R3[q];
          const m = Math.hypot(su[0], su[1]), s = Math.hypot(su[2], su[3]);
          const d = atcSchritt(k.atcZ, m, s, k.atc);
          k.dRing[n & (DR - 1)] = d;
          for (let u = 0; u < k.uarts.length; u++) k.uarts[u].schritt(n, d);
        }
      }
      // Oszillatoren normieren, gleitende Summen gelegentlich neu berechnen (Rundungsfehler)
      let g = Math.hypot(mr, mi); this.osz[0] = [mr / g, mi / g];
      g = Math.hypot(sr, si); this.osz[1] = [sr / g, si / g];
      if (++this.summenNeu % 200 === 0) for (const k of ketten) {
        k.sum.fill(0);
        for (let j = 0; j < k.L; j++) { const q = (this.n - 1 - j) & (RING - 1); k.sum[0] += R0[q]; k.sum[1] += R1[q]; k.sum[2] += R2[q]; k.sum[3] += R3[q]; }
      }
    }

    // ---------------------------------------------------------------- Bewertung: ist das wirklich RTTY?
    _bewerten() {
      let best = null;
      for (const k of this.ketten) for (const u of k.uarts) {
        if (u.gezaehlt < 12) continue;
        if (!best || u.guete > best.u.guete) best = { k, u };
      }
      if (!this.paar) best = null;
      if (!this.erkannt) {
        // Zusätzlich verschiedene Zeichen verlangen: ein gleichförmiges Muster (z. B. NAVTEX-Phasing, Leerlauf) ist kein Text
        let vielfalt = 0, gut = 0;
        if (best) {
          const r = best.u.rahmen.filter(x => x.g !== null).slice(-16);
          gut = r.filter(x => x.g).length;
          vielfalt = new Set(r.filter(x => x.g).map(x => x.code).filter(c => c !== C_LTRS && c !== C_FIGS)).size;
        }
        if (best && best.u.guete >= 0.72 && gut >= 13 && vielfalt >= 4) {
          this.erkannt = true; this.aktiv = best;
          // die schon empfangenen (zuverlässigen) Zeichen der letzten Sekunden nachliefern
          const r = best.u.rahmen; this.ausgegebenBis = Math.max(this.ausgegebenBis, r.length > 16 ? r[r.length - 17].t : -1e12);
        }
      } else {
        if (!best || this.aktiv.u.guete < 0.3) { this.erkannt = false; this._zeilenEnde(); this.aktiv = null; }
        else if (best.u !== this.aktiv.u && best.u.guete > this.aktiv.u.guete + 0.2) this.aktiv = best;
      }
      if (this.erkannt) {
        const u = this.aktiv.u;
        for (const r of u.rahmen) {
          if (r.t <= this.ausgegebenBis + 0.5 * u.T) continue;
          this.ausgegebenBis = r.t;
          this._zeichen(r.code);
        }
      }
      this._status();
    }

    _zeichen(code) {
      if (code === C_LTRS) { this.umsch = 0; return; }
      if (code === C_FIGS) { this.umsch = 1; return; }
      if (code === C_LEER && this.opt.usos === "an") this.umsch = 0;
      const c = (this.umsch ? ZIFFERN : BUCHSTABEN)[code];
      if (!c) return;
      if (c === "\r" || c === "\n") {
        if (c === "\n" && this.warCR) { this.warCR = false; return; }
        this.warCR = c === "\r";
        if (this.spalte > 0) { this.aus.zeichen("\n"); this.spalte = 0; }
        return;
      }
      this.warCR = false;
      if (c === " " && this.spalte >= 70) { this.aus.zeichen("\n"); this.spalte = 0; return; }
      if (this.spalte >= 78) { this.aus.zeichen("\n"); this.spalte = 0; }
      this.aus.zeichen(c); this.spalte++;
    }
    _zeilenEnde() { if (this.spalte > 0) { this.aus.zeichen("\n"); this.spalte = 0; } }

    _status() {
      if (this.n - this.letzterStatus < this.rate / 4) return;   // höchstens 4× pro Sekunde
      this.letzterStatus = this.n;
      const p = this.paar;
      const db = p ? String(Math.round(p.snr)) : "–";
      if (this.erkannt) {
        const k = this.aktiv.k, u = this.aktiv.u;
        const bd = DSP.dz(String(k.baud));   // "45,45" bzw. "45.45" (englisch)
        this.aus.status({ erkannt: true, werte: [bd, String(Math.round(p.hi - p.lo)), db],
          text: `RTTY erkannt: ${bd} Bd, Shift ${Math.round(p.hi - p.lo)} Hz, Töne ${Math.round(p.lo)}/${Math.round(p.hi)} Hz` +
            `${u.inv ? ", umgekehrt" : ""}, Güte ${Math.round(u.guete * 100)} %` });
      } else if (p) {
        this.aus.status({ erkannt: false, warte: true, werte: ["–", String(Math.round(p.hi - p.lo)), db],
          text: `Tonpaar ${Math.round(p.lo)}/${Math.round(p.hi)} Hz gefunden – prüfe Zeichentakt …` });
      } else {
        this.aus.status({ erkannt: false, werte: ["–", "–", "–"], text: "Suche RTTY-Signal (zwei Töne im Abstand der Shift) …" });
      }
    }
  }
  RttyDekoder.prototype.spZaehler = 0;

  // ------------------------------------------------------------------ Anmeldung
  const DWD = "Deutscher Wetterdienst (DWD), Seewetterberichte und -vorhersagen";
  const AFU = "Amateurfunk-RTTY, meist 45,45 Bd, 170 Hz Shift – Funkamateure (Wettbewerbe besonders am Wochenende)";
  funkartRegistrieren({
    id: "rtty",
    name: "RTTY (Funkfernschreiben)",
    art: "text",
    modus: "usb",
    filter: [300, 2700],
    werte: ["Bd", "Shift Hz", "dB"],
    hilfe: "RTTY – Funkfernschreiben|RTTY ist das älteste digitale Funkverfahren: Ein Fernschreiber sendet Buchstaben als Folge von zwei Tönen " +
      "(„Mark“ und „Space“). Man hört es als schnelles, gleichmäßiges Zwitschern zwischen zwei Tonhöhen.\n" +
      "Jedes Zeichen besteht aus einem Startschritt, 5 Datenschritten (Baudot-Code) und Stoppschritten. Mit nur 5 Schritten gibt es " +
      "keine Klein-Buchstaben; Ziffern werden über die Umschaltung „Buchstaben/Ziffern“ erreicht.\n" +
      "Der Dekoder sucht die beiden Töne selbst (300–2700 Hz) und probiert Geschwindigkeit (Baud) und Polarität aus. Text erscheint erst, " +
      "wenn der Zeichentakt sicher erkannt ist – bei Rauschen bleibt die Anzeige leer.\n" +
      "Gut zu empfangen: Deutscher Wetterdienst (50 Bd, 450 Hz Shift) und Funkamateure (45,45 Bd, 170 Hz). Betriebsart USB, " +
      "die Einstellfrequenz liegt 1 kHz unter der Nennfrequenz.",
    optionen: [
      { id: "baud", name: "Baud", std: "auto", werte: [["auto", "Auto"], ["45.45", "45,45"], ["50", "50"], ["75", "75"]],
        hilfe: "Geschwindigkeit (Baud)|Schritte pro Sekunde. 45,45 Bd = Amateurfunk, 50 Bd = Deutscher Wetterdienst, 75 Bd = selten (Militär/Presse).\n„Auto“ probiert alle gleichzeitig aus und nimmt die passende." },
      { id: "shift", name: "Shift", std: "auto", werte: [["auto", "Auto"], ["85", "85 Hz"], ["170", "170 Hz"], ["425", "425 Hz"], ["450", "450 Hz"], ["850", "850 Hz"]],
        hilfe: "Shift (Tonabstand)|Abstand zwischen den beiden Tönen Mark und Space. 170 Hz = Amateurfunk, 450 Hz = Wetterdienst auf Kurzwelle, 85 Hz = Wetterdienst auf Langwelle, 850 Hz = ältere Dienste.\n„Auto“ sucht ein passendes Tonpaar im Spektrum." },
      { id: "invers", name: "Polarität", std: "auto", werte: [["auto", "Auto"], ["normal", "normal"], ["umgekehrt", "umgekehrt"]],
        hilfe: "Polarität|Welcher der beiden Töne „Mark“ (1) bedeutet. Normal: der höhere Ton (in USB). Manche Sender oder die Empfangsart LSB drehen das um.\n„Auto“ probiert beide Möglichkeiten aus." },
      { id: "usos", name: "Leerz.→Buchst.", std: "aus", werte: [["aus", "aus"], ["an", "an"]],
        hilfe: "Nach Leerzeichen auf Buchstaben schalten (USOS)|Manche Amateurfunk-Programme schalten nach jedem Leerzeichen automatisch auf Buchstaben zurück. Wenn in Rufzeichen Ziffern statt Buchstaben erscheinen, hier „an“ wählen. Für den Wetterdienst (viele Zahlengruppen) „aus“ lassen." },
    ],
    stationen: [
      { name: "DWD Pinneberg (DDK9)", khz: 10100.8, dial: 10099.8, modus: "usb", filter: [300, 2700], info: DWD + ", 50 Bd, 450 Hz Shift", zeiten: "rund um die Uhr (RW)" },
      { name: "DWD Pinneberg (DDH7)", khz: 7646, dial: 7645.0, modus: "usb", filter: [300, 2700], info: DWD + ", 50 Bd, 450 Hz Shift", zeiten: "rund um die Uhr (RW)" },
      { name: "DWD Pinneberg (DDK2)", khz: 4583, dial: 4582.0, modus: "usb", filter: [300, 2700], info: DWD + ", 50 Bd, 450 Hz Shift", zeiten: "rund um die Uhr (RW)" },
      { name: "DWD Pinneberg (DDH47)", khz: 147.3, dial: 146.3, modus: "usb", filter: [300, 2700], info: DWD + ", Langwelle, 50 Bd, 85 Hz Shift (RW)", zeiten: "rund um die Uhr (RW)" },
      { name: "DWD Pinneberg (DDH9)", khz: 11039, dial: 11038.0, modus: "usb", filter: [300, 2700], info: DWD + ", 50 Bd, 450 Hz Shift (RW)", zeiten: "(RW)" },
      { name: "DWD Pinneberg (DDH8)", khz: 14467.3, dial: 14466.3, modus: "usb", filter: [300, 2700], info: DWD + ", 50 Bd, 450 Hz Shift (RW)", zeiten: "(RW)" },
      { name: "Amateurfunk 20 m (14080–14090 kHz)", khz: 14080, dial: 14080.0, modus: "usb", filter: [300, 2700], info: AFU, zeiten: "tagsüber, Wettbewerbe am Wochenende" },
      { name: "Amateurfunk 20 m (Bandmitte)", khz: 14085, dial: 14085.0, modus: "usb", filter: [300, 2700], info: AFU, zeiten: "tagsüber" },
      { name: "Amateurfunk 40 m (7040–7045 kHz)", khz: 7040, dial: 7040.0, modus: "usb", filter: [300, 2700], info: AFU, zeiten: "abends und nachts" },
      { name: "Amateurfunk 80 m (3580–3590 kHz)", khz: 3580, dial: 3580.0, modus: "usb", filter: [300, 2700], info: AFU, zeiten: "abends und nachts" },
    ],
    erstelle: (ausgabe) => new RttyDekoder(ausgabe),
  });
})();
