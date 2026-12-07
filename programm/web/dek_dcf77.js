// DCF77-Dekoder: Zeitzeichensender Mainflingen (77,5 kHz). Der Träger wird zu Beginn jeder Sekunde für
// 100 ms (Bit 0) oder 200 ms (Bit 1) auf etwa 15 % abgesenkt; in Sekunde 59 fehlt die Absenkung (Minutenmarke).
// Bei Dial 76,5 kHz USB liegt der Träger als 1000-Hz-Ton im Ton. Der Dekoder sucht den Ton (500–2000 Hz),
// misst die Hüllkurve, findet den Sekundentakt, sammelt die 59 Bits einer Minute und dekodiert Datum und Uhrzeit.
"use strict";
(function () {

  const WOCHENTAG = ["", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
  const BINS = 200;                       // Faltung des Sekundentakts in 5-ms-Fächer

  function fftD(re, im) {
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

  // ------------------------------------------------------------------ Ein Tonkanal: Hüllkurve + Sekundenfaltung
  class DcfKanal {
    constructor(f, rate, t0) {
      this.f = f; this.rate = rate; this.t0 = t0;          // t0: Tonzeit (s) des ersten verarbeiteten Abtastwerts
      this.D = Math.max(1, Math.round(rate / 200));          // Hüllkurve mit ca. 200 Werten/s (5 ms)
      this.cr = 1; this.ci = 0; this._schritt();
      this.ar = 0; this.ai = 0; this.z = 0; this.j = 0;
      this.blr = [0, 0, 0, 0]; this.bli = [0, 0, 0, 0];
      this.MAX = 200 * 75;                                      // 75 s Hüllkurve
      this.env = new Float32Array(this.MAX);
      this.pegel = 0;
      this.F = new Float32Array(BINS); this.Fn = new Uint16Array(BINS);
      this.tiefe = 0; this.kante = null; this.sekunden = 0;
    }
    _schritt() { const w = -2 * Math.PI * this.f / this.rate; this.wr = Math.cos(w); this.wi = Math.sin(w); }
    // Zeit (s, Tonzeit) des Hüllkurvenwerts j (Mitte der 4 gemittelten 5-ms-Blöcke)
    zeit(j) { return this.t0 + (j - 1) * this.D / this.rate; }
    index(t) { return Math.round((t - this.t0) * this.rate / this.D + 1); }

    verarbeite(x) {
      const D = this.D;
      for (let i = 0; i < x.length; i++) {
        const v = x[i];
        this.ar += v * this.cr; this.ai += v * this.ci;
        const t = this.cr * this.wr - this.ci * this.wi; this.ci = this.cr * this.wi + this.ci * this.wr; this.cr = t;
        if (++this.z >= D) {
          const k = this.j & 3;
          this.blr[k] = this.ar / D; this.bli[k] = this.ai / D;
          this.ar = this.ai = 0; this.z = 0;
          const e = Math.hypot(this.blr[0] + this.blr[1] + this.blr[2] + this.blr[3], this.bli[0] + this.bli[1] + this.bli[2] + this.bli[3]) / 4;
          this._wert(e);
        }
      }
      const m = Math.hypot(this.cr, this.ci) || 1; this.cr /= m; this.ci /= m;
    }

    _wert(e) {
      const j = this.j++;
      this.env[j % this.MAX] = e;
      // langsamer Pegel (ca. 3 s) gleicht Schwund aus
      this.pegel = this.pegel ? this.pegel + (e - this.pegel) / 600 : e;
      if (j < 4) return;
      const t = this.zeit(j);
      const b = Math.floor((t - Math.floor(t)) * BINS) % BINS;
      const v = e / (this.pegel + 1e-20);
      this.F[b] += (v - this.F[b]) * (this.Fn[b] < 16 ? 1 / ++this.Fn[b] : 0.06);
    }

    // Absenkung im gefalteten Sekundenverlauf suchen
    auswerten() {
      if (this.Fn[0] < 6) { this.tiefe = 0; return; }
      const F = this.F;
      const s = Array.from(F).sort((a, b) => a - b);
      const hi = s[Math.floor(BINS * 0.6)];
      let lo = 1e9, ds = 0;
      for (let k = 0; k < BINS; k++) {
        let m = 0;
        for (let q = 0; q < 18; q++) m += F[(k + q) % BINS];
        m /= 18;
        if (m < lo) { lo = m; ds = k; }
      }
      this.tiefe = Math.max(0, 1 - lo / (hi + 1e-20));
      // Der Rest der Sekunde (250–950 ms nach der Absenkung) muss gleichmäßig laut sein; zufällige Tastung oder
      // Störungen ergeben dort Schwankungen in der Größenordnung der „Absenkung“ und gelten nicht als Sekundentakt.
      const rest = [];
      for (let q = 50; q < 190; q++) rest.push(F[(ds + q) % BINS]);
      const m = rest.reduce((x, y) => x + y, 0) / rest.length;
      const sd = Math.sqrt(rest.reduce((x, y) => x + (y - m) ** 2, 0) / rest.length);
      this.glatt = (hi - lo) / (sd + 1e-20);
      if (this.glatt < 4) this.tiefe = Math.min(this.tiefe, 0.2);
      // fallende Flanke bei halber Tiefe, linear interpoliert
      const halb = (hi + lo) / 2;
      let kante = null;
      for (let d = -10; d <= 10; d++) {
        const k = (ds + d + BINS) % BINS, k0 = (k - 1 + BINS) % BINS;
        if (F[k0] >= halb && F[k] < halb) { kante = (ds + d - 1 + 0.5 + (F[k0] - halb) / (F[k0] - F[k] + 1e-20)) / BINS; break; }
      }
      if (kante === null) kante = ds / BINS;
      this.kante = ((kante % 1) + 1) % 1;
    }

    // Mittelwert der Hüllkurve zwischen den Tonzeiten t0 und t1
    mittel(t0, t1) {
      const a = this.index(t0), b = this.index(t1);
      if (a < Math.max(4, this.j - this.MAX + 1) || b >= this.j) return null;
      let s = 0;
      for (let k = a; k <= b; k++) s += this.env[k % this.MAX];
      return s / (b - a + 1);
    }
    median(t0, t1) {
      const a = this.index(t0), b = this.index(t1);
      if (a < Math.max(4, this.j - this.MAX + 1) || b >= this.j) return null;
      const w = [];
      for (let k = a; k <= b; k++) w.push(this.env[k % this.MAX]);
      w.sort((x, y) => x - y);
      return w[w.length >> 1];
    }
    letzteZeit() { return this.zeit(this.j - 1); }
  }

  // ------------------------------------------------------------------ Minute dekodieren
  function bcd(b, start, gewichte) {
    let v = 0;
    for (let i = 0; i < gewichte.length; i++) v += b[start + i] * gewichte[i];
    // Einer-Stelle darf höchstens 9 sein
    let einer = 0;
    for (let i = 0; i < Math.min(4, gewichte.length); i++) einer += b[start + i] * gewichte[i];
    return einer > 9 ? -1 : v;
  }
  function paritaet(b, von, bis) { let s = 0; for (let i = von; i <= bis; i++) s += b[i]; return s % 2 === 0; }

  function dcfDekodieren(b) {
    if (b.length !== 59 || b.some(x => x !== 0 && x !== 1)) return { fehler: "unvollständig" };
    if (b[0] !== 0 || b[20] !== 1) return { fehler: "Rahmen (Bit 0/20) falsch" };
    if (b[17] === b[18]) return { fehler: "Zeitzone (Bit 17/18) widersprüchlich" };
    if (!paritaet(b, 21, 28) || !paritaet(b, 29, 35) || !paritaet(b, 36, 58)) return { fehler: "Paritätsfehler" };
    const minute = bcd(b, 21, [1, 2, 4, 8, 10, 20, 40]);
    const stunde = bcd(b, 29, [1, 2, 4, 8, 10, 20]);
    const tag = bcd(b, 36, [1, 2, 4, 8, 10, 20]);
    const wt = b[42] + 2 * b[43] + 4 * b[44];
    const monat = bcd(b, 45, [1, 2, 4, 8, 10]);
    const jahr = bcd(b, 50, [1, 2, 4, 8]) < 0 || (b[54] + 2 * b[55] + 4 * b[56] + 8 * b[57]) > 9 ? -1 : bcd(b, 50, [1, 2, 4, 8, 10, 20, 40, 80]);
    if (minute < 0 || minute > 59 || stunde < 0 || stunde > 23 || tag < 1 || tag > 31 || wt < 1 || monat < 1 || monat > 12 || jahr < 0)
      return { fehler: "Werte außerhalb des gültigen Bereichs" };
    const j = 2000 + jahr;
    const mesz = b[17] === 1;
    const utc = Date.UTC(j, monat - 1, tag, stunde, minute) - (mesz ? 2 : 1) * 3600000;
    const d = new Date(Date.UTC(j, monat - 1, tag));
    if (d.getUTCDate() !== tag) return { fehler: "Datum ungültig" };
    if (((d.getUTCDay() + 6) % 7) + 1 !== wt) return { fehler: "Wochentag passt nicht zum Datum" };
    return { minute, stunde, tag, wt, monat, jahr: j, mesz, utc, a1: b[16] === 1, a2: b[19] === 1, ruf: b[15] === 1 };
  }

  const zwei = n => String(n).padStart(2, "0");
  const komma = (v, s) => DSP.dz(v.toFixed(s));   // Dezimalzeichen je nach Sprache

  // ------------------------------------------------------------------ Dekoder
  class Dcf77Dekoder {
    constructor(ausgabe) {
      this.a = ausgabe;
      this.uhr = () => Date.now();          // Testseiten können die Uhr ersetzen
      this.reset();
    }

    reset() {
      this.rate = 0;
      this.N = 8192;
      this.ring = new Float32Array(this.N); this.rp = 0; this.neu = 0;
      this.spek = null; this.spekAnzahl = 0;
      this.kanaele = [];
      this.proben = 0;
      this.versatz = [];                    // [Tonzeit s, Uhr − Tonzeit ms] für die Uhrzeit-Zuordnung
      this.aktiv = null;
      this.naechsteKante = null;
      this.folge = [];                      // je Sekunde: 0, 1, "M" (Minutenmarke) oder null (unsicher)
      this.sekunde = null;                  // Sekunde innerhalb der Minute (nach erster Minutenmarke)
      this.letztesBit = null;
      this.hiVerlauf = [];
      this.naechsterStatus = 0; this.naechsteAuswertung = 1;
      this.letzteMinute = null;
      this.letzteMarke = undefined;
    }
    stop() {}

    audio(f32, rate) {
      if (rate !== this.rate) { this.reset(); this.rate = rate; }
      this.blockStart = this.proben / rate;
      this.proben += f32.length;
      const t = this.proben / rate;
      // Ankunftszeit gegen Tonzeit: der kleinste Versatz der letzten 60 s entspricht der geringsten Pufferung
      const v = this.uhr() - t * 1000;
      const sek = Math.floor(t);
      const last = this.versatz[this.versatz.length - 1];
      if (last && last[0] === sek) last[1] = Math.min(last[1], v); else this.versatz.push([sek, v]);
      while (this.versatz.length > 60) this.versatz.shift();

      for (let i = 0; i < f32.length; i++) {
        this.ring[this.rp] = f32[i]; this.rp = (this.rp + 1) % this.N;
        if (++this.neu >= this.N / 2) { this.neu = 0; this._spektrum(); }
      }
      for (const k of this.kanaele) k.verarbeite(f32);
      if (t >= this.naechsteAuswertung) { this.naechsteAuswertung = t + 1; this._takt(); }
      this._sekunden();
      if (t >= this.naechsterStatus) { this.naechsterStatus = t + 0.25; this._status(); }
    }

    _wand(tTon) { return tTon * 1000 + Math.min(...this.versatz.map(x => x[1])); }

    // Ton des Trägers suchen (500–2000 Hz): bis zu drei schmale, starke Spitzen
    _spektrum() {
      const N = this.N, re = new Float32Array(N), im = new Float32Array(N);
      for (let i = 0; i < N; i++) re[i] = this.ring[(this.rp + i) % N] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
      fftD(re, im);
      this.spekAnzahl++;
      const al = Math.max(0.2, 1 / this.spekAnzahl);
      if (!this.spek) this.spek = new Float32Array(N / 2);
      for (let i = 0; i < N / 2; i++) this.spek[i] += (re[i] * re[i] + im[i] * im[i] - this.spek[i]) * al;
      if (this.spekAnzahl < 2) return;
      const S = this.spek, df = this.rate / N;
      const a = Math.ceil(500 / df), b = Math.floor(2000 / df);
      const sort = Array.from(S.subarray(a, b + 1)).sort((x, y) => x - y);
      const med = sort[sort.length >> 1] + 1e-20;
      const spitzen = [];
      for (let i = a + 1; i < b; i++) {
        if (S[i] < S[i - 1] || S[i] < S[i + 1] || S[i] / med < 10) continue;
        const d = (S[i + 1] - S[i - 1]) / (2 * (2 * S[i] - S[i - 1] - S[i + 1]) || 1);
        spitzen.push({ f: (i + Math.max(-0.5, Math.min(0.5, d))) * df, p: S[i] });
      }
      spitzen.sort((x, y) => y.p - x.p);
      const gewaehlt = [];
      for (const s of spitzen) { if (gewaehlt.every(g => Math.abs(g.f - s.f) > 30)) gewaehlt.push(s); if (gewaehlt.length >= 3) break; }
      for (const s of gewaehlt) {
        const k = this.kanaele.find(k => Math.abs(k.f - s.f) < 20);
        if (k) { if (Math.abs(k.f - s.f) > 2) { k.f = s.f; k._schritt(); } continue; }
        if (this.kanaele.length < 3) this.kanaele.push(new DcfKanal(s.f, this.rate, this.blockStart));
        else {
          // schwächsten Kanal ohne Sekundentakt ersetzen
          const alt = this.kanaele.filter(k => k !== this.aktiv && k.tiefe < 0.3).sort((x, y) => x.tiefe - y.tiefe)[0];
          if (alt) this.kanaele[this.kanaele.indexOf(alt)] = new DcfKanal(s.f, this.rate, this.blockStart);
        }
      }
    }

    // jede Sekunde: Sekundentakt in allen Kanälen bestimmen, besten Kanal wählen
    _takt() {
      for (const k of this.kanaele) k.auswerten();
      const best = this.kanaele.slice().sort((x, y) => y.tiefe - x.tiefe)[0];
      const ok = k => k && k.tiefe > 0.3 && k.Fn[0] >= 8;
      if (!ok(this.aktiv) && ok(best) || (ok(best) && best !== this.aktiv && best.tiefe > this.aktiv.tiefe + 0.25)) {
        this.aktiv = best;
        this.naechsteKante = null;
        this.folge.push(null);
      }
      if (this.aktiv && !ok(this.aktiv) && this.aktiv.tiefe < 0.2) { this.aktiv = null; this.sekunde = null; this.folge.push(null); }
    }

    // fertige Sekunden auswerten
    _sekunden() {
      const k = this.aktiv;
      if (!k || k.kante === null) return;
      if (this.naechsteKante === null) {
        const t = k.letzteZeit() - 60;
        const basis = Math.max(t, k.zeit(Math.max(4, k.j - k.MAX + 1)) + 0.1);
        this.naechsteKante = Math.ceil(basis - k.kante) + k.kante;
      }
      while (k.letzteZeit() > this.naechsteKante + 0.96) {
        const T = this.naechsteKante;
        this._eineSekunde(k, T);
        // nächste Flanke: ganze Sekunde weiter, an die gemessene Phase angepasst
        let n = T + 1;
        const soll = Math.round(n - k.kante) + k.kante;
        if (Math.abs(soll - n) < 0.05) n = soll;
        this.naechsteKante = n;
      }
    }

    _eineSekunde(k, T) {
      const lo = k.mittel(T + 0.02, T + 0.085), mid = k.mittel(T + 0.115, T + 0.185), hi = k.median(T + 0.3, T + 0.93);
      if (lo === null || mid === null || hi === null) { this._ablegen(null, T); return; }
      this.hiVerlauf.push(hi); if (this.hiVerlauf.length > 30) this.hiVerlauf.shift();
      const typHi = this.hiVerlauf.slice().sort((x, y) => x - y)[this.hiVerlauf.length >> 1];
      let wert;
      if (hi < 0.35 * typHi) wert = null;                      // tiefer Schwund: unsicher
      else if (lo / hi > 0.7) wert = "M";                      // keine Absenkung: Minutenmarke (Sekunde 59)
      else if (lo / hi > 0.5) wert = null;
      else {
        const r = (mid - lo) / (hi - lo);
        wert = r < 0.4 ? 1 : r > 0.6 ? 0 : null;
      }
      this._ablegen(wert, T);
    }

    _ablegen(wert, T) {
      this.folge.push(wert);
      if (this.folge.length > 130) this.folge.splice(0, this.folge.length - 130);
      this.letztesBit = wert;
      if (wert === "M") {
        this.sekunde = 59;
        // dieselbe Minutenmarke nicht doppelt auswerten (nach Kanalwechsel wird die Vergangenheit erneut gelesen)
        if (this.letzteMarke !== undefined && T < this.letzteMarke + 0.5) return;
        this.letzteMarke = T;
        const n = this.folge.length;
        const bits = this.folge.slice(n - 60, n - 1);
        const minutenBeginn = T + 1;                           // Sekunde 0 der neuen Minute (Tonzeit)
        if (bits.length === 59 && bits.every(b => b === 0 || b === 1)) this._minute(bits, minutenBeginn);
        else if (bits.length === 59 && bits.filter(b => b === 0 || b === 1).length >= 50 && !bits.includes("M"))
          this.a.zeile("DCF77: Minute gestört empfangen (einzelne Sekunden unsicher) – warte auf die nächste …", { art: "info" });
      } else if (this.sekunde !== null) {
        this.sekunde = this.sekunde >= 59 ? 0 : this.sekunde + 1;
        if (this.sekunde === 59) this.sekunde = null;          // Minutenmarke verpasst
      }
    }

    _minute(bits, tTon) {
      const r = dcfDekodieren(bits);
      if (r.fehler) {
        this.a.zeile(`DCF77: Minute nicht fehlerfrei empfangen (${r.fehler}) – warte auf die nächste …`, { art: "info" });
        return;
      }
      const wand = this._wand(tTon);
      const abw = (wand - r.utc) / 1000;
      let abwText;
      if (Math.abs(abw) < 100) abwText = `${abw >= 0 ? "+" : "−"}${komma(Math.abs(abw), 1)} s`;
      else abwText = `${abw >= 0 ? "+" : "−"}${komma(Math.abs(abw) / 60, 1)} min`;
      const zusatz = [];
      if (r.a1) zusatz.push(`Umstellung auf ${r.mesz ? "MEZ" : "MESZ"} angekündigt`);
      if (r.a2) zusatz.push("Schaltsekunde angekündigt");
      const folge = this.letzteMinute !== null && r.utc - this.letzteMinute === 60000;
      this.letzteMinute = r.utc;
      const text = `DCF77: ${WOCHENTAG[r.wt]}, ${zwei(r.tag)}.${zwei(r.monat)}.${r.jahr}, ${zwei(r.stunde)}:${zwei(r.minute)} ${r.mesz ? "MESZ" : "MEZ"}` +
        ` – Abweichung der PC-Uhr: ${abwText}` + (zusatz.length ? " · " + zusatz.join(" · ") : "");
      this.a.zeile(text, {
        art: "info",
        klartext: `Gesendete Zeit (gesetzliche Zeit in Deutschland). Die PC-Uhr zeigte beim Minutenbeginn ${abwText} ` +
          `${abw >= 0 ? "mehr" : "weniger"}; darin steckt auch die Laufzeit des Tons über Empfänger und Internet (meist 0,2–1 s).` +
          (folge ? " Die vorige Minute passte genau – Uhrzeit bestätigt." : ""),
      });
      this.ergebnis = { ...r, abw };
    }

    _status() {
      const k = this.aktiv;
      const fmt = v => String(Math.round(v));
      if (k) {
        let text;
        if (this.sekunde === null) text = "Sekundenimpulse erkannt – warte auf die Minutenmarke (Sekunde 59 ohne Absenkung)";
        else if (this.sekunde === 59) text = "Sekunde 59: Minutenmarke (keine Absenkung)";
        else text = `Sekunde ${this.sekunde}, Bit ${this.letztesBit === null ? "?" : this.letztesBit}`;
        this.a.status({ erkannt: true, text, werte: [fmt(k.f), fmt(k.tiefe * 100), this.sekunde === null ? "?" : String(this.sekunde)] });
      } else {
        const b = this.kanaele.slice().sort((x, y) => y.tiefe - x.tiefe)[0];
        this.a.status({
          erkannt: false,
          text: b ? `Suche DCF77-Sekundenimpulse … (Ton ${Math.round(b.f)} Hz, Absenkung ${Math.round(b.tiefe * 100)} %)` : "Suche DCF77-Träger (Ton 500–2000 Hz) …",
          werte: b ? [fmt(b.f), fmt(b.tiefe * 100), "–"] : ["–", "–", "–"],
        });
      }
    }
  }

  funkartRegistrieren({
    id: "dcf77",
    name: "Zeitzeichen DCF77",
    art: "text",
    modus: "usb",
    filter: [300, 2700],
    stationen: [
      { name: "DCF77 Mainflingen", khz: 77.5, dial: 76.5, modus: "usb", info: "Zeitzeichen der PTB (Atomuhrzeit für Funkuhren), 50 kW", zeiten: "rund um die Uhr" },
    ],
    hilfe: "Zeitzeichen DCF77|Der Langwellensender DCF77 bei Frankfurt sendet die amtliche Uhrzeit Deutschlands – danach stellen sich Funkuhren.\n" +
      "Zu Beginn jeder Sekunde wird der Träger kurz leiser: 0,1 s bedeutet Bit 0, 0,2 s bedeutet Bit 1. In Sekunde 59 bleibt er laut – das ist die Minutenmarke. " +
      "Die 59 Bits einer Minute enthalten Minute, Stunde, Datum, Wochentag und ob Sommerzeit (MESZ) gilt; Prüfbits (Parität) verhindern falsche Uhrzeiten.\n" +
      "Der Dekoder braucht 1–2 Minuten: erst den Sekundentakt finden, dann eine vollständige Minute sammeln. Danach wird die PC-Uhr mit der Funkzeit verglichen " +
      "(die Abweichung enthält auch die Laufzeit über Empfänger und Internet).\n" +
      "Einstellung: 76,5 kHz USB, der Träger ist dann ein Ton bei 1000 Hz. Am besten nachts oder mit einem Empfänger in Mitteleuropa.",
    werte: ["Ton Hz", "Absenkung %", "Sekunde"],
    erstelle: (ausgabe) => new Dcf77Dekoder(ausgabe),
  });

  if (typeof window !== "undefined") window.DCF77_DEKODIEREN = dcfDekodieren;
})();
