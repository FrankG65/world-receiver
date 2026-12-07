// Morse-Dekoder: erkennt Morsezeichen im Ton (CW, SSB) oder in der Signalstärke (AM)
// und übersetzt sie automatisch in Text.
//
// Aufbau (Ton-Eingang, z. B. USB/LSB mit 2,7 kHz breitem Filter und mehreren Sendern im Durchlass):
//  1. Tonsuche: alle 512 Abtastwerte ein Spektrum; Töne, die im Takt ein- und ausgehen (Morse), werden gesucht,
//     Dauerträger (ohne Tastung) und Rauschen nicht.
//  2. Spuren: für jeden gefundenen Ton (bis zu 4) eine eigene „Spur“ mit eigenem schmalen Filter (≈ 70 Hz,
//     Hann-gefensterte Fourier-Analyse auf genau dieser Tonhöhe) und eigener Auswertung.
//  3. Ausgabe: nur EINE Spur wird ausgegeben (die stärkste sauber lesbare). Gewechselt wird nur, wenn die
//     ausgegebene Spur verstummt und eine andere danach zu senden beginnt (Wechselverkehr) – so werden
//     gleichzeitige Sender nie vermischt.
//  4. Auswertung je Spur über die letzten 20 s: Schwelle örtlich nachgeführt (Schwund), Punkt-/Strichlänge und
//     Pausen aus den gemessenen Längen (Gruppen-Mittelwerte), ungültige Zeichen werden an der längsten inneren
//     Pause getrennt, unsichere Wörter (nur „E/T/I“-Bruchstücke, ungültige Muster, schwache Tastung) werden
//     zurückgehalten. Ausgegeben wird wortweise, sobald ein Wort fertig ist.
"use strict";

const MORSE = {
  ".-": "A", "-...": "B", "-.-.": "C", "-..": "D", ".": "E", "..-.": "F", "--.": "G", "....": "H",
  "..": "I", ".---": "J", "-.-": "K", ".-..": "L", "--": "M", "-.": "N", "---": "O", ".--.": "P",
  "--.-": "Q", ".-.": "R", "...": "S", "-": "T", "..-": "U", "...-": "V", ".--": "W", "-..-": "X",
  "-.--": "Y", "--..": "Z",
  "-----": "0", ".----": "1", "..---": "2", "...--": "3", "....-": "4", ".....": "5",
  "-....": "6", "--...": "7", "---..": "8", "----.": "9",
  ".-.-.-": ".", "--..--": ",", "..--..": "?", "-..-.": "/", "-...-": "=", ".-.-.": "+",
  "-....-": "-", "---...": ":", "-.-.-.": ";", "-.--.": "(", "-.--.-": ")", ".----.": "'",
  ".-..-.": "\"", ".--.-.": "@", "-.-.--": "!", "..--.-": "_",
  ".-.-": "Ä", "---.": "Ö", "..--": "Ü", "----": "CH", "...--..": "ß", ".--.-": "Á", "..-..": "É",
  "...-.-": "<SK>", "-.-.-": "<KA>", "........": "<FEHLER>", ".-...": "<AS>", "...-.": "<SN>",
};

// Einstellungen der Auswertung
const MORSE_CFG = {
  spurMax: 4,            // höchstens so viele Töne gleichzeitig verfolgen
  fMin: 200, fMax: 2900, // Suchbereich der Tonhöhe (Hz), passt zum 2,7-kHz-Hörfilter
  fensterMs: 20,         // Länge des schmalen Filters (Hann-Fenster) -> ≈ 70 Hz Bandbreite
  schrittMs: 8,          // Zeitraster der Hüllkurve
  verlaufMs: 20000,      // Auswertungsfenster je Spur
  auswertenMs: 200,      // so oft wird jede Spur ausgewertet
  tor: 10,               // Mindestabstand Signal – Rauschen (dB), sonst gilt „aus“
  stilleWechselMs: 900,  // so lange muss die ausgegebene Spur schweigen, bevor eine andere übernehmen darf
};

class MorseDekoder {
  constructor(opts) {
    this.onText = opts.onText;        // (text, info) – nur wenn Morse erkannt; " " = Wortende
    this.onStatus = opts.onStatus;    // ({erkannt, wpm, ton, quelle, abstand})
    this.an = true;
    this.reset();
  }

  reset() {
    this.rate = 0;
    this.ring = null; this.pos = 0; this.hopPos = 0; this.suchPos = 0;
    this.spuren = [];
    this.aktiv = null;
    this.amSpur = null;
    this.zeit = 0;
    this.spek = []; this.spekZaehler = 0;
    this.ausgegebenBis = -1;     // Endzeit (ms) des zuletzt ausgegebenen Wortes (über alle Spuren)
    this.letzteAuswertung = 0;
    this.erkannt = false;
    this.quelle = "";
    this._letztes = "";
    this._statusZeit = -1e9; this._statusAlt = "";
  }

  _init(rate) {
    this.rate = rate;
    let n = 1; while (n < rate * (MORSE_CFG.verlaufMs / 1000 + 2)) n <<= 1;
    this.ring = new Float32Array(n); this.maske = n - 1;
    this.hop = Math.max(16, Math.round(rate * MORSE_CFG.schrittMs / 1000));
    this.L = Math.round(rate * MORSE_CFG.fensterMs / 1000);
    this.hann = new Float32Array(this.L);
    let s = 0;
    for (let i = 0; i < this.L; i++) { this.hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / this.L); s += this.hann[i]; }
    for (let i = 0; i < this.L; i++) this.hann[i] /= s;
    let N = 256; while (N < rate * 0.08) N <<= 1;     // Spektrum für die Tonsuche: ≈ 85 ms, ≈ 12 Hz Auflösung
    this.N = N; this.nHann = new Float32Array(N);
    for (let i = 0; i < N; i++) this.nHann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    this.binA = Math.max(2, Math.floor(MORSE_CFG.fMin * N / rate));
    this.binB = Math.min(N / 2 - 4, Math.ceil(Math.min(MORSE_CFG.fMax, rate / 2 - 200) * N / rate));
    this.pos = 0; this.hopPos = 0; this.suchPos = 0; this.spek = []; this.spuren = []; this.aktiv = null;
  }

  // ---------------------------------------------------------------- Eingang Ton (CW/SSB)
  audio(f32, rate) {
    if (!this.an) return;
    if (rate !== this.rate || !this.ring) this._init(rate);
    this.quelle = "Ton";
    const r = this.ring, m = this.maske;
    for (let i = 0; i < f32.length; i++) r[(this.pos + i) & m] = f32[i];
    this.pos += f32.length;
    this.zeit = this.pos / rate * 1000;
    // Hüllkurven aller Spuren im 8-ms-Raster
    const dt = this.hop / rate * 1000;
    while (this.hopPos + this.hop <= this.pos) {
      this.hopPos += this.hop;
      if (this.hopPos < this.L) continue;
      for (const s of this.spuren) s.huelle(s.messen(r, m, this.hopPos), dt);
    }
    // Tonsuche
    if (this.pos - this.suchPos >= 512 && this.pos >= this.N) { this.suchPos = this.pos; this._tonSuchen(); }
    if (this.zeit - this.letzteAuswertung >= MORSE_CFG.auswertenMs) { this.letzteAuswertung = this.zeit; this._auswerten(); }
  }

  _tonSuchen() {
    const N = this.N, re = new Float32Array(N), im = new Float32Array(N), r = this.ring, m = this.maske;
    for (let i = 0; i < N; i++) re[i] = r[(this.pos - N + i) & m] * this.nHann[i];
    fft(re, im);
    const a = this.binA, b = this.binB, z = new Float32Array(b - a + 1);
    for (let i = a; i <= b; i++) z[i - a] = 10 * Math.log10(re[i] * re[i] + im[i] * im[i] + 1e-20);
    this.spek.push(z);
    const H = Math.round(4 * this.rate / 512);        // 4 s Spektren-Verlauf
    if (this.spek.length > H) this.spek.shift();
    if (++this.spekZaehler % 12 || this.spek.length < 24) return;
    this._spurenPflegen(this._kandidaten());
  }

  // Töne mit Morse-Tastung im Spektren-Verlauf finden: hoher 90-%-Pegel (Zeichen) bei deutlich tieferem 30-%-Pegel
  // (Pausen). Dauerträger haben keine Pausen, Rauschen keinen hohen 90-%-Pegel.
  _kandidaten() {
    const S = this.spek, nb = S[0].length, h = S.length;
    const p90 = new Float32Array(nb), p30 = new Float32Array(nb), p50 = new Float32Array(nb), sp = new Float32Array(h);
    for (let i = 0; i < nb; i++) {
      for (let k = 0; k < h; k++) sp[k] = S[k][i];
      sp.sort();
      p90[i] = sp[Math.floor(h * 0.9)]; p30[i] = sp[Math.floor(h * 0.3)]; p50[i] = sp[Math.floor(h * 0.5)];
    }
    const boden = Float32Array.from(p50).sort()[Math.floor(nb * 0.4)];
    this.boden = boden;
    const df = this.rate / this.N, kand = [];
    for (let i = 3; i < nb - 3; i++) {
      const v = p90[i];
      if (v - boden < 9 || v - p30[i] < 5) continue;
      let max = true;
      for (let j = i - 3; j <= i + 3; j++) if (j !== i && p90[j] > v) { max = false; break; }
      if (!max) continue;
      const y0 = p90[i - 1], y2 = p90[i + 1], nn = 2 * v - y0 - y2;
      const d = nn > 0 ? Math.max(-0.5, Math.min(0.5, (y2 - y0) / (2 * nn))) : 0;
      kand.push({ f: (this.binA + i + d) * df, staerke: v - boden });
    }
    kand.sort((x, y) => y.staerke - x.staerke);
    // Nebenspitzen sehr starker Signale (Tastklicks) nicht als eigene Töne zählen
    return kand.filter(k => !kand.some(g => g !== k && g.staerke - k.staerke > 15 && Math.abs(g.f - k.f) < 150));
  }

  _spurenPflegen(kand) {
    for (const k of kand) {
      const s = this.spuren.find(s => Math.abs(s.f - k.f) < 35);
      if (s) {
        s.gesehen = this.zeit; s.staerke = k.staerke;
        if (Math.abs(k.f - s.f) > 6) s.frequenz(s.f + (k.f - s.f) * 0.5);
        continue;
      }
      if (this.spuren.length >= MORSE_CFG.spurMax) {
        // schwächste, nicht ausgegebene und nicht erkannte Spur ersetzen
        const frei = this.spuren.filter(s => s !== this.aktiv && !s.erkannt).sort((x, y) => x.staerke - y.staerke)[0];
        if (!frei || frei.staerke + 3 > k.staerke) continue;
        this.spuren.splice(this.spuren.indexOf(frei), 1);
      }
      const neu = new MorseSpur(this, k.f);
      neu.gesehen = this.zeit; neu.staerke = k.staerke;
      neu.nachfuellen();
      this.spuren.push(neu);
    }
    // verschwundene Spuren entfernen; zwei Spuren auf demselben Ton zusammenlegen
    this.spuren = this.spuren.filter(s => this.zeit - s.gesehen < 20000);
    // (auch Nebenspitzen: Spur dicht neben einer viel stärkeren Spur)
    for (const s of [...this.spuren]) {
      if (s === this.aktiv) continue;
      const d = this.spuren.find(o => o !== s && ((Math.abs(o.f - s.f) < 40 && this.spuren.indexOf(o) < this.spuren.indexOf(s))
        || (Math.abs(o.f - s.f) < 120 && o.staerke - s.staerke > 15)));
      if (d) this.spuren.splice(this.spuren.indexOf(s), 1);
    }
    if (this.aktiv && !this.spuren.includes(this.aktiv)) this.aktiv = null;
  }

  // ---------------------------------------------------------------- Eingang Signalstärke (AM)
  pegel(rssi, dtMs) {
    if (!this.an) return;
    this.quelle = "Signalstärke";
    if (!this.amSpur) { this.amSpur = new MorseSpur(this, 0); this.spuren = [this.amSpur]; this.aktiv = this.amSpur; }
    this.zeit += dtMs;
    this.amSpur.gesehen = this.zeit;
    this.amSpur.huelle(rssi, dtMs);
    if (this.zeit - this.letzteAuswertung >= MORSE_CFG.auswertenMs) { this.letzteAuswertung = this.zeit; this._auswerten(); }
  }

  // ---------------------------------------------------------------- Spuren auswerten, eine ausgeben
  _auswerten() {
    for (const s of this.spuren) s.auswerten();
    const jetzt = this.zeit;
    const a = this.aktiv;
    // lesbar = als Morse erkannt und mit sauber getasteten Zeichen; nur solche Spuren kommen für die Ausgabe in Frage
    const bereit = this.spuren.filter(s => s.lesbar() && s !== a && (jetzt - s.letzteMarke < 3000 || s.wartend.length));
    let wechsel = null;
    if (!a || !a.lesbar()) {
      // noch keine (lesbare) Spur: die stärkste lesbare nehmen – aber kurz warten, falls eine deutlich stärkere
      // Spur gerade erst entsteht (ihre Wörter gehen dabei nicht verloren, sie werden nachgeholt)
      wechsel = bereit.sort((x, y) => y.abstand - x.abstand)[0] || null;
      if (wechsel && jetzt - wechsel.lesbarSeit < 4000 &&
        this.spuren.some(s => !s.lesbar() && s.abstand > wechsel.abstand + 3 && jetzt - s.gesehen < 2000)) wechsel = null;
    } else {
      // ausgegebene Spur schweigt: eine andere darf übernehmen, wenn sie NACH dem Verstummen ein Wort begonnen hat
      // und nicht viel schwächer ist (Wechselverkehr im QSO/Contest)
      if (jetzt - a.letzteMarke > MORSE_CFG.stilleWechselMs)
        wechsel = bereit.filter(s => s.wartend.some(w => w.t0 > a.letzteMarke) && s.abstand > a.abstand - 12)
          .sort((x, y) => y.abstand - x.abstand)[0] || null;
      // deutlich stärkere lesbare Spur (mindestens 6 dB, über 2 s anhaltend): die stärkste wird gelesen
      if (!wechsel) {
        const st = bereit.filter(s => s.abstand > a.abstand + 6).sort((x, y) => y.abstand - x.abstand)[0];
        if (st) { st.staerkerSeit = st.staerkerSeit || jetzt; if (jetzt - st.staerkerSeit >= 2000) wechsel = st; }
        for (const s of this.spuren) if (s !== st) s.staerkerSeit = 0;
      }
    }
    if (wechsel) {
      if (a && this._letztes && this._letztes !== " ") { this.onText(" ", {}); this._letztes = " "; }
      this.aktiv = wechsel; wechsel.staerkerSeit = 0;
    }
    const ak = this.aktiv;
    if (ak && ak.lesbar()) {
      for (const w of ak.wartend) {
        if (w.t0 <= this.ausgegebenBis) continue;
        this.onText(w.text, { wort: true, ton: Math.round(ak.f) || null, guete: Math.round(w.guete * 100) / 100, zeit: Math.round(w.t0) });
        this.onText(" ", {}); this._letztes = " ";
        this.ausgegebenBis = w.t1;
      }
      ak.wartend = [];
    }
    // nicht ausgegebene Wörter der anderen Spuren nur begrenzt aufheben (für einen Wechsel)
    for (const s of this.spuren) if (s !== ak) s.wartend = s.wartend.filter(w => w.t0 > jetzt - MORSE_CFG.verlaufMs);
    this.erkannt = !!(ak && ak.lesbar());
    this._status();
  }

  _status() {
    const s = this.aktiv || this.spuren.slice().sort((x, y) => (y.abstand || 0) - (x.abstand || 0))[0];
    const st = {
      erkannt: this.erkannt,
      wpm: s && s.einheit ? Math.round(1200 / s.einheit) : null,
      ton: s && s.f ? Math.round(s.f) : null,
      quelle: this.quelle,
      abstand: s && s.abstand ? Math.round(s.abstand) : null,
    };
    const k = JSON.stringify(st);
    if (k === this._statusAlt && this.zeit - this._statusZeit < 1000) return;
    this._statusAlt = k; this._statusZeit = this.zeit;
    this.onStatus(st);
  }
}

// ---------------------------------------------------------------- eine Spur = ein Ton
class MorseSpur {
  constructor(dek, f) {
    this.dek = dek;
    this.verlauf = []; this.verlaufMs = 0; this.zeit = 0;
    this.erkannt = false; this.letztesOk = -1e9;
    this.einheit = null; this.abstand = 0; this.guete = 0; this.staerkerSeit = 0; this.lesbarSeit = 0;
    this.letzteMarke = -1e9;
    this.ausgegebenBis = -1;     // Endzeit des zuletzt fertig gewordenen Wortes dieser Spur
    this.wartend = [];           // fertige, geprüfte Wörter, die noch nicht ausgegeben wurden
    this.gesehen = 0; this.staerke = 0;
    if (f) this.frequenz(f);
  }

  // schmales Filter: Hann-gefensterte Fourier-Analyse genau auf der Tonhöhe f
  frequenz(f) {
    const d = this.dek, L = d.L;
    this.f = f;
    this.c = new Float32Array(L); this.s = new Float32Array(L);
    const w = 2 * Math.PI * f / d.rate;
    for (let i = 0; i < L; i++) { this.c[i] = d.hann[i] * Math.cos(w * i); this.s[i] = d.hann[i] * Math.sin(w * i); }
  }

  messen(r, m, ende) {
    const L = this.c.length, c = this.c, s = this.s;
    let a = 0, b = 0;
    for (let i = 0, j = ende - L; i < L; i++, j++) { const x = r[j & m]; a += x * c[i]; b += x * s[i]; }
    return 10 * Math.log10(a * a + b * b + 1e-20);
  }

  // Neue Spur: Hüllkurve aus dem gespeicherten Rohton der letzten 20 s nachberechnen
  nachfuellen() {
    const d = this.dek, hop = d.hop, dt = hop / d.rate * 1000;
    const fruehest = Math.max(d.L, d.pos - (d.ring.length - 2 * d.N), d.pos - Math.round(MORSE_CFG.verlaufMs / 1000 * d.rate));
    let p = d.hopPos - Math.floor((d.hopPos - fruehest) / hop) * hop;
    this.zeit = p / d.rate * 1000 - dt;
    for (; p <= d.hopPos; p += hop) this.huelle(this.messen(d.ring, d.maske, p), dt);
  }

  huelle(db, dt) {
    this.zeit += dt;
    this.verlauf.push([db, dt, this.zeit]); this.verlaufMs += dt;
    if (this.verlaufMs > MORSE_CFG.verlaufMs * 1.1) {
      let k = 0;
      while (this.verlaufMs > MORSE_CFG.verlaufMs) this.verlaufMs -= this.verlauf[k++][1];
      this.verlauf.splice(0, k);
    }
  }

  lesbar() {
    const l = this.erkannt && this.guete >= 0.25;
    if (l && !this.lesbarSeit) this.lesbarSeit = this.zeit; else if (!l) this.lesbarSeit = 0;
    return l;
  }

  auswerten() {
    const r = dekodieren(this.verlauf);
    if (!r) { if (this.erkannt && this.zeit - this.letztesOk > 15000) this.erkannt = false; this.abstand = 0; return; }
    this.abstand = r.abstand;
    this.guete = r.guete;
    if (r.letzteMarke > -1e8) this.letzteMarke = r.letzteMarke;
    const wpm = 1200 / r.einheit;
    const ok = r.plausibel && r.zeichen >= 6 && r.anteil >= 0.85 && wpm >= 4 && wpm <= 60;
    if (ok) { this.letztesOk = this.zeit; this.erkannt = true; this.einheit = r.einheit; }
    else if (this.erkannt && (r.anteil < 0.8 || this.zeit - this.letztesOk > 3000)) this.erkannt = false;
    if (!this.erkannt) return;
    if (ok) this.einheit = r.einheit;
    for (const w of r.woerter) {
      if (!w.fertig || w.t0 <= this.ausgegebenBis) continue;
      this.ausgegebenBis = w.t1;
      if (wortGut(w)) this.wartend.push(w);
    }
  }
}

// Wort ausgeben? Bruchstücke aus Störungen zurückhalten: ungültige Muster, reine „E/T/I“-Folgen, schwache Tastung
function wortGut(w) {
  if (w.text.includes("[")) return false;
  if (/^[ETI]+$/.test(w.text) && w.text !== "TT") return false;
  if ((w.text.match(/E/g) || []).length >= 3 && /^[ETIMNAS]+$/.test(w.text)) return false;   // z. B. „EEMEEM“
  if (w.guete < 0.25) return false;
  return true;
}

// Ungültige Zeichenfolge als Punkt-Strich-Muster darstellen, z. B. [·−−·−]
function muster(code) { return "[" + code.replace(/\./g, "·").replace(/-/g, "−") + "]"; }

// ---------------------------------------------------------------- Auswertung einer Hüllkurve (20 s)
// v = [[dB, dt, t], ...]. Ergebnis: Wörter mit Zeiten und Güte, Punktlänge, Plausibilität.
function dekodieren(v) {
  const n = v.length;
  if (n < 30) return null;
  // 1) glätten (3 Werte), damit kurzes Flackern an der Schwelle nicht als Zeichen zählt
  const g = new Float32Array(n), kurz = v[0][1] < 20;
  for (let i = 0; i < n; i++) g[i] = kurz && i >= 2 ? (v[i][0] + v[i - 1][0] + v[i - 2][0]) / 3 : v[i][0];
  // 2) Rauschboden (niedriger Anteil über das ganze Fenster) und örtlicher Signalpegel (gleitendes Maximum ±0,8 s)
  const sortiert = Float32Array.from(g).sort();
  const rausch = sortiert[Math.floor(n * 0.15)];
  const dtm = v[0][1], w = Math.max(1, Math.round(800 / dtm));
  const lmax = gleitendMax(g, w);
  // Spitzenpegel über alles (für die Abstands-Anzeige)
  const p97 = sortiert[Math.floor(n * 0.97)];
  const abstand = p97 - rausch;
  if (abstand < MORSE_CFG.tor) return { woerter: [], zeichen: 0, anteil: 0, einheit: 60, plausibel: false, abstand, letzteMarke: -1e9 };
  // 3) Ein/Aus mit örtlicher Schwelle, Hysterese und Entprellung
  const folge = (entprell) => {
    const ereig = [];
    let ein = false, dauer = 0, kand = null, kandMs = 0, t = v[0][2] - v[0][1], summe = 0, anz = 0;
    for (let i = 0; i < n; i++) {
      const dt = v[i][1]; t += dt;
      const ab = lmax[i] - rausch;
      let neu = false, sch = 0;
      if (ab >= MORSE_CFG.tor) {
        sch = rausch + ab * 0.5;
        const hy = Math.min(1.5, ab * 0.08);
        neu = ein ? g[i] > sch - hy : g[i] > sch + hy;
      }
      const ep = dt < 20 ? entprell : 0;
      dauer += dt;
      if (ein) { summe += g[i] - rausch; anz++; }
      if (neu !== ein) {
        if (kand !== neu) { kand = neu; kandMs = 0; }
        kandMs += dt;
        if (kandMs >= ep) {
          ereig.push({ ein, d: dauer - kandMs, t: t - kandMs, q: markenGuete(summe, anz) });
          ein = neu; dauer = kandMs; kand = null; summe = 0; anz = 0;
        }
      } else kand = null;
    }
    ereig.push({ ein, d: dauer, t, q: markenGuete(summe, anz), offen: true });
    return ereig;
  };
  let ereig = folge(12);
  let marken = ereig.filter(e => e.ein && e.d >= 8).map(e => e.d);
  if (marken.length < 6) return { woerter: [], zeichen: 0, anteil: 0, einheit: 60, plausibel: false, abstand, letzteMarke: letzteMarkeAus(ereig) };
  let u = einheitSchaetzen(marken, null);
  ereig = folge(Math.min(16, Math.max(10, 0.3 * u)));
  ereig = glaetten(ereig, u);
  // Längen-Statistik nur aus sauberen Marken (genug Pegel über dem Rauschen); Rauschspitzen in Schwundlöchern
  // würden Punktlänge und Plausibilität verfälschen
  const gute = ereig.filter(e => e.ein && e.q >= 0.3);
  marken = (gute.length >= 8 ? gute : ereig.filter(e => e.ein)).map(e => e.d);
  if (marken.length < 6) return { woerter: [], zeichen: 0, anteil: 0, einheit: u, plausibel: false, abstand, letzteMarke: letzteMarkeAus(ereig) };
  u = einheitSchaetzen(marken, null);
  // Grenze Punkt/Strich aus den beiden Längengruppen (bei Handtastung oft nicht genau 1:3)
  const [cp, cs] = zweiGruppen(marken.filter(m => m >= 0.35 * u && m <= 9 * u), u, 3 * u);
  const grenzeStrich = cs / cp > 1.8 ? Math.sqrt(cp * cs) : 2 * u;
  const takt = cs / cp > 1.8 ? { grenze: grenzeStrich, u, cp, cs } : { grenze: grenzeStrich, u, cp: u, cs: 3 * u };
  // Pausen: Grenze Element-/Zeichenpause aus den Gruppen, Wortpause aus der Verteilung
  const pausen = [];
  for (let i = 1; i < ereig.length - 1; i++)
    if (!ereig[i].ein && (gute.length < 8 || (ereig[i - 1].q >= 0.3 && ereig[i + 1].q >= 0.3))) pausen.push(ereig[i].d);
  const [ce, cz] = zweiGruppen(pausen.filter(p => p < 5 * u), u, 3 * u);
  const grenzeZeichen = cz / ce > 1.8 ? Math.max(1.6 * u, Math.min(2.6 * u, Math.sqrt(ce * cz))) : 2 * u;
  // Plausibilität: echte Morsezeichen haben zwei klar getrennte, gleichmäßige Längen (Punkt, Strich ≈ 3 Punkte)
  const elemLuecken = pausen.filter(p => p < grenzeZeichen);
  let plaus = plausibel(marken, elemLuecken, u, grenzeStrich);
  // Pausen liegen bei echtem Morse nahe 1, 3 oder 7 Punktlängen
  const krumm = pausen.filter(p => Math.abs(p - grenzeZeichen) < 0.3 * u).length / Math.max(1, pausen.length);
  if (krumm > 0.15) { plaus = false; plausibel.grund = "krumm " + krumm.toFixed(2); }
  const wortSchwelle = wortSchwelleAus(pausen, u);
  // 4) Zeichen und Wörter bilden
  const woerter = [];
  let el = [], wort = null, n0 = 0, ok = 0, nGut = 0, nEti = 0;
  const alleQ = [];
  const zeichenFertig = () => {
    if (!el.length) return;
    const teile = zeichenTrennen(el, takt);
    if (!wort) wort = { text: "", t0: el[0].t, t1: 0, q: [], n: 0 };
    for (const z of teile) {
      wort.text += z.text; wort.q.push(z.q); alleQ.push(z.q); n0++; if (z.gueltig) ok++;
      if (z.q >= 0.3) { nGut++; if (/^[ETI]$/.test(z.text)) nEti++; }
    }
    wort.t1 = el[el.length - 1].t + el[el.length - 1].d;
    el = [];
  };
  const wortFertig = (fertig) => {
    zeichenFertig();
    if (!wort) return;
    wort.fertig = fertig;
    wort.guete = wort.q.reduce((a, b) => a + b, 0) / wort.q.length;
    woerter.push(wort); wort = null;
  };
  for (let i = 0; i < ereig.length; i++) {
    const e = ereig[i];
    if (e.ein) {
      if (e.d >= 0.35 * u && e.d <= 9 * u) el.push({ d: e.d, t: e.t, q: e.q, luecke: el.length ? ereig[i - 1].d : 0 });
      else if (e.d > 9 * u) { zeichenFertig(); }   // Dauerton: Zeichen abschließen
    } else if (i > 0) {
      if (e.offen) { wortFertig(e.d > wortSchwelle); continue; }
      if (e.d > wortSchwelle) wortFertig(true);
      else if (e.d > grenzeZeichen) zeichenFertig();
    }
  }
  wortFertig(false);
  // Textstatistik: in echtem Morsetext sind höchstens etwa ein Drittel der Zeichen E, T oder I;
  // Rauschen, Phasensprünge (PSK) und Bildtöne (SSTV) ergeben dagegen fast nur diese kurzen Zeichen
  if (nGut >= 6 && nEti / nGut > 0.45) { plaus = false; plausibel.grund = "ETI " + (nEti / nGut).toFixed(2); }
  return {
    grund: plausibel.grund, woerter, zeichen: n0, anteil: n0 ? ok / n0 : 0, einheit: u, plausibel: plaus, abstand, guete: obereHaelfte(alleQ),
    letzteMarke: letzteMarkeAus(ereig),
  };
}

// Güte einer Marke aus ihrem mittleren Pegel über dem Rauschboden: Rauschspitzen erreichen im schmalen Filter
// kaum 6 dB, ein sauber lesbares Zeichen liegt 14 dB und mehr darüber.
function markenGuete(summe, anz) { return anz ? Math.max(0, Math.min(1, (summe / anz - 5) / 8)) : 0; }

// Ende der letzten sauberen Marke (Rauschspitzen zählen nicht: die Spur gilt dann als verstummt)
// Güte einer Spur: Mittel der besseren Hälfte der Zeichen (Rauschzeichen in Sendepausen sollen eine sauber
// gesendete Durchgabe nicht unlesbar erscheinen lassen)
function obereHaelfte(q) {
  if (!q.length) return 0;
  const s = [...q].sort((a, b) => b - a).slice(0, Math.max(1, Math.ceil(q.length / 2)));
  return s.reduce((a, b) => a + b, 0) / s.length;
}

function letzteMarkeAus(ereig) {
  const l = ereig[ereig.length - 1];
  if (l && l.ein && l.q >= 0.3) return l.t;   // Zeichen läuft gerade
  for (let i = ereig.length - 1; i >= 0; i--) if (ereig[i].ein && !ereig[i].offen && ereig[i].q >= 0.3) return ereig[i].t + ereig[i].d;
  return -1e9;
}

// Zeichen aus Elementen bilden. Ungültige Folgen werden an der längsten inneren Pause getrennt
// (verschluckte Zeichenpause), sofern dann beide Teile gültige Zeichen sind.
function zeichenTrennen(el, takt) {
  const { grenze, u, cp, cs } = takt;
  const code = el.map(e => e.d < grenze ? "." : "-").join("");
  // Güte je Element: Pegel über dem Rauschen, Eindeutigkeit Punkt/Strich und Abweichung von der typischen Länge
  const q = Math.min(...el.map(e => {
    const x = e.d / u, klar = x < grenze / u ? Math.min(1, Math.abs(grenze / u - x) / 0.6) : Math.min(1, Math.abs(x - grenze / u) / 0.8);
    const c = e.d < grenze ? cp : cs, abw = Math.abs(e.d - c) / c;
    const takttreu = Math.max(0, Math.min(1, 1 - (abw - 0.15) / 0.4));
    return Math.min(Math.max(0, e.q), 0.5 + 0.5 * klar, takttreu);
  }));
  if (MORSE[code]) return [{ text: MORSE[code], gueltig: true, q }];
  if (el.length >= 2) {
    const reihenfolge = el.map((e, i) => i).slice(1).sort((a, b) => el[b].luecke - el[a].luecke);
    for (const k of reihenfolge.slice(0, 2)) {
      if (el[k].luecke < 1.3 * u) break;
      const a = zeichenTrennen(el.slice(0, k), takt), b = zeichenTrennen(el.slice(k), takt);
      if (a.every(z => z.gueltig) && b.every(z => z.gueltig)) return [...a, ...b].map(z => ({ ...z, q: z.q * 0.8 }));
    }
  }
  return [{ text: muster(code), gueltig: false, q: 0 }];
}

// Kurze Aussetzer innerhalb eines Zeichens (< 0,3 Punkt) überbrücken und sehr kurze Spitzen (< 0,3 Punkt) verwerfen
function glaetten(ereig, u) {
  const out = [];
  for (const e of ereig) {
    const l = out[out.length - 1];
    if (l && !e.offen && e.d < 0.3 * u && out.length >= 2) {
      // kurzes Stück dem vorigen Zustand zuschlagen
      l.d += e.d; continue;
    }
    if (l && l.ein === e.ein) { l.q = (l.q * l.d + e.q * e.d) / Math.max(1, l.d + e.d); l.d += e.d; if (e.offen) l.offen = true; continue; }
    out.push({ ...e });
  }
  return out;
}

// Gleitendes Maximum über ±w Werte (zwei Durchläufe mit Blockmaxima)
function gleitendMax(x, w) {
  const n = x.length, out = new Float32Array(n), k = 2 * w + 1;
  const links = new Float32Array(n), rechts = new Float32Array(n);
  for (let i = 0; i < n; i++) links[i] = i % k === 0 ? x[i] : Math.max(links[i - 1], x[i]);
  for (let i = n - 1; i >= 0; i--) rechts[i] = (i % k === k - 1 || i === n - 1) ? x[i] : Math.max(rechts[i + 1], x[i]);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - w), b = Math.min(n - 1, i + w);
    out[i] = Math.max(rechts[a], links[b]);
  }
  return out;
}

// Zwei Gruppen (k-Means, eindimensional) mit Startwerten s1 < s2
function zweiGruppen(x, s1, s2) {
  let c1 = s1, c2 = s2;
  if (x.length < 4) return [c1, c2];
  for (let it = 0; it < 10; it++) {
    let a = 0, na = 0, b = 0, nb = 0;
    for (const v of x) { if (Math.abs(v - c1) <= Math.abs(v - c2)) { a += v; na++; } else { b += v; nb++; } }
    if (na) c1 = a / na; if (nb) c2 = b / nb;
  }
  return [c1, c2];
}

// Schwelle zwischen Zeichenpause (≈ 3 Punkte) und Wortpause (≈ 7 Punkte) aus den gemessenen Pausen bestimmen.
// Viele Funker lassen zwischen den Buchstaben längere Pausen; eine feste Grenze von 5 Punkten zerreißt dann Wörter.
function wortSchwelleAus(pausen, u) {
  // nur Zeichen- und Wortpausen (2–12 Punkte); längere Pausen sind Sendepausen und würden die Schätzung verfälschen
  const g = pausen.filter(p => p >= 2 * u && p <= 12 * u).sort((a, b) => a - b);
  let schwelle = 5 * u;
  if (g.length >= 4) {
    let c1 = g[Math.floor(g.length * 0.2)], c2 = g[Math.floor(g.length * 0.9)];
    for (let it = 0; it < 10; it++) {
      const a = [], b = [];
      for (const x of g) (Math.abs(x - c1) <= Math.abs(x - c2) ? a : b).push(x);
      if (a.length) c1 = a.reduce((x, y) => x + y) / a.length;
      if (b.length) c2 = b.reduce((x, y) => x + y) / b.length;
    }
    if (c2 / c1 > 1.6) schwelle = Math.sqrt(c1 * c2);          // zwei Gruppen: geometrische Mitte
    else schwelle = Math.max(c1, c2) * 1.6;                       // nur eine Gruppe: das sind Zeichenpausen
  }
  return Math.max(4.5 * u, Math.min(12 * u, schwelle));
}

function mittel(a) { return a.reduce((x, y) => x + y, 0) / a.length; }
function streuung(a) { const m = mittel(a); return Math.sqrt(mittel(a.map(x => (x - m) ** 2))) / m; }
function plausibel(marken, luecken, u, grenze) {
  const nein = grund => { plausibel.grund = grund; return false; };
  const punkte = marken.filter(m => m < grenze && m >= 0.35 * u), striche = marken.filter(m => m >= grenze && m <= 9 * u);
  if (punkte.length < 3 || striche.length < 3 || luecken.length < 5) return nein("wenig");
  const v = mittel(striche) / mittel(punkte);
  if (v < 2.2 || v > 4.5) return nein("verh " + v.toFixed(2));
  if (streuung(punkte) > 0.28 || streuung(striche) > 0.22) return nein("streu " + streuung(punkte).toFixed(2) + " " + streuung(striche).toFixed(2));
  // Kaum Längen im Zwischenbereich (echte Zeichen sind entweder klar Punkt oder klar Strich)
  const dp = mittel(punkte), ds = mittel(striche), mitte = (dp + ds) / 2;
  const zwischen = marken.filter(m => Math.abs(m - mitte) < (ds - dp) * 0.2).length / marken.length;
  if (zwischen > 0.08) return nein("zwischen " + zwischen.toFixed(2));
  const lv = mittel(luecken) / mittel(punkte);
  if (lv < 0.4 || lv > 2.0 || streuung(luecken) > 0.45) return nein("luecken " + lv.toFixed(2) + " " + streuung(luecken).toFixed(2));
  plausibel.grund = "";
  return true;
}

// Punktlänge aus Markendauern schätzen (zwei Gruppen: Punkte und Striche)
function einheitSchaetzen(m, alt) {
  if (m.length < 4) return alt || Math.min(...m);
  let c1 = Math.min(...m), c2 = Math.max(...m);
  for (let it = 0; it < 8; it++) {
    const g1 = [], g2 = [];
    for (const x of m) (Math.abs(x - c1) <= Math.abs(x - c2) ? g1 : g2).push(x);
    if (g1.length) c1 = g1.reduce((a, b) => a + b) / g1.length;
    if (g2.length) c2 = g2.reduce((a, b) => a + b) / g2.length;
  }
  let u;
  if (c2 / c1 > 2) u = (c1 + c2 / 3) / 2;
  else u = alt ? (c1 < alt * 2 ? c1 : c1 / 3) : c1;
  u = alt ? alt * 0.7 + u * 0.3 : u;
  return Math.max(15, Math.min(400, u));
}

// Einfache Radix-2-FFT (in place)
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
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
