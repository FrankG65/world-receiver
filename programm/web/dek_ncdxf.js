// NCDXF/IARU-Bakennetz: 18 Baken weltweit senden reihum auf 14100, 18110, 21150, 24930 und 28200 kHz,
// jede 10 s lang, Zyklus 3 Minuten, synchron zur UTC (GPS-gesteuert).
// Aussendung: Rufzeichen in Morse (22 WpM) mit 100 W, dann vier 1-s-Striche mit 100 W, 10 W, 1 W und 0,1 W.
// Der Dekoder misst im jeweiligen 10-s-Fenster die Tonleistung und den Rauschabstand und zählt die hörbaren Striche.
//
// Zeitplan (offizielle NCDXF-Beschreibung): Um hh:00:00, hh:03:00, hh:06:00 … (Minute durch 3 teilbar, Sekunde 0)
// sendet 4U1UN auf 14100, YV5B auf 18110, OA4B auf 21150, LU4AA auf 24930 und CS3B auf 28200 kHz; nach je 10 s
// wechselt jede Bake ein Band höher (28200 → zurück auf 14100). Daraus folgt mit
//   n = Nummer der Bake in der Liste (0 = 4U1UN … 17 = YV5B), b = Band (0 = 14100 … 4 = 28200),
//   s = Fenster im 3-Minuten-Zyklus = floor((UTC-Sekunden mod 180) / 10)  (0 … 17):
//   auf Band b sendet im Fenster s die Bake  n = (s − b) mod 18,
//   bzw. Bake n sendet auf Band b ab Sekunde ((n + b) mod 18) · 10 des Zyklus.
"use strict";
(function () {

  const BAKEN = [
    { ruf: "4U1UN", ort: "New York (UNO)", land: "USA", lat: 40.75, lon: -73.97 },
    { ruf: "VE8AT", ort: "Eureka, Nunavut", land: "Kanada", lat: 79.99, lon: -85.93 },
    { ruf: "W6WX", ort: "Mt. Umunhum, Kalifornien", land: "USA", lat: 37.16, lon: -121.90 },
    { ruf: "KH6RS", ort: "Maui", land: "Hawaii", lat: 20.77, lon: -156.25 },
    { ruf: "ZL6B", ort: "Masterton", land: "Neuseeland", lat: -41.06, lon: 175.59 },
    { ruf: "VK6RBP", ort: "Rolystone", land: "Australien", lat: -32.11, lon: 116.05 },
    { ruf: "JA2IGY", ort: "Mt. Asama", land: "Japan", lat: 34.46, lon: 136.78 },
    { ruf: "RR9O", ort: "Nowosibirsk", land: "Russland", lat: 54.98, lon: 82.90 },
    { ruf: "VR2B", ort: "Hongkong", land: "China", lat: 22.27, lon: 114.15 },
    { ruf: "4S7B", ort: "Colombo", land: "Sri Lanka", lat: 6.90, lon: 79.86 },
    { ruf: "ZS6DN", ort: "Pretoria", land: "Südafrika", lat: -25.90, lon: 28.27 },
    { ruf: "5Z4B", ort: "Kikuyu", land: "Kenia", lat: -1.25, lon: 36.67 },
    { ruf: "4X6TU", ort: "Tel Aviv", land: "Israel", lat: 32.11, lon: 34.80 },
    { ruf: "OH2B", ort: "Lohja", land: "Finnland", lat: 60.32, lon: 24.83 },
    { ruf: "CS3B", ort: "São Jorge", land: "Madeira", lat: 32.82, lon: -17.20 },
    { ruf: "LU4AA", ort: "Buenos Aires", land: "Argentinien", lat: -34.62, lon: -58.44 },
    { ruf: "OA4B", ort: "Lima", land: "Peru", lat: -12.07, lon: -76.95 },
    { ruf: "YV5B", ort: "Caracas", land: "Venezuela", lat: 10.41, lon: -66.88 },
  ];
  const BAENDER = [14100, 18110, 21150, 24930, 28200];
  const BANDNAME = ["20 m", "17 m", "15 m", "12 m", "10 m"];
  const STUFEN = ["–", "100 W", "10 W", "1 W", "0.1 W"];
  const stufe = i => DSP.dz(STUFEN[i]);   // mit Dezimalzeichen der eingestellten Sprache ("0,1 W" / "0.1 W")

  // Bake (Index), die im Fenster s (0..17) auf Band b (0..4) sendet
  function bakeImFenster(s, b) { return ((s - b) % 18 + 18) % 18; }
  function fensterVon(utcMs) { return Math.floor((((utcMs / 1000) % 180) + 180) % 180 / 10); }

  // Maximum einer Messfunktion über [von, bis] (Schritt 20 ms); bei einem flachen Gipfel dessen Mitte
  function plateau(fn, von, bis) {
    const xs = [], ys = [];
    for (let a = von; a <= bis + 1e-9; a += 0.02) { xs.push(a); ys.push(fn(a)); }
    let im = 0;
    for (let i = 1; i < ys.length; i++) if (ys[i] > ys[im]) im = i;
    const M = ys[im], grenze = M - 0.08 * Math.max(0, M - 1);
    let l = im, r = im;
    while (l > 0 && ys[l - 1] >= grenze) l--;
    while (r < ys.length - 1 && ys[r + 1] >= grenze) r++;
    return [(xs[l] + xs[r]) / 2, M];
  }

  const zwei = n => String(n).padStart(2, "0");
  function uhrzeit(ms) { const d = new Date(ms); return `${zwei(d.getUTCHours())}:${zwei(d.getUTCMinutes())}:${zwei(d.getUTCSeconds())}`; }
  function quantil(a, q) { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0; }
  function median(a) { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; }

  function fftN(re, im) {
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

  // Leistung einer Frequenz in einem Block mit Hann-Fenster (Goertzel)
  function goertzelHann(x, a, n, f, rate, fenster) {
    const w = 2 * Math.PI * f / rate, c = 2 * Math.cos(w);
    let s1 = 0, s2 = 0;
    for (let i = 0; i < n; i++) { const s = x[a + i] * fenster[i] + c * s1 - s2; s2 = s1; s1 = s; }
    return (s1 * s1 + s2 * s2 - c * s1 * s2) / (n * n);
  }

  class NcdxfDekoder {
    constructor(ausgabe) {
      this.a = ausgabe;
      this.uhr = () => Date.now();          // Testseiten können die Uhr ersetzen
      this.ergebnisse = {};                 // Band (kHz) -> [18 Ergebnisse]
      this.reset();
    }

    reset() {
      this.rate = 0;
      this.proben = 0;
      this.ring = null; this.rp = 0;
      this.versatz = [];
      this.latenz = 500;                    // geschätzte Laufzeit Sender -> Anzeige (ms), wird gelernt
      this.latenzMessungen = [];
      this.strichAbstand = [];              // gemessene Abstände Strich 1 -> Strich 2 (s)
      this.naechstesFenster = null;
      this.naechsterStatus = 0;
      this.letztes = null;
      this.grund = {};                      // Tonfrequenz -> Mediane früherer Fenster (Dauerträger-Schätzung)
      this.tonVersatz = 0;                  // gemessene Ablage des Tons gegenüber dem Sollwert (Hz)
    }
    stop() {}

    audio(f32, rate) {
      if (rate !== this.rate) { this.reset(); this.rate = rate; this.LEN = Math.round(rate * 16); this.ring = new Float32Array(this.LEN); }
      for (let i = 0; i < f32.length; i++) { this.ring[this.rp] = f32[i]; this.rp = (this.rp + 1) % this.LEN; }
      this.proben += f32.length;
      const t = this.proben / rate;
      const v = this.uhr() - t * 1000;
      const sek = Math.floor(t);
      const last = this.versatz[this.versatz.length - 1];
      if (last && last[0] === sek) last[1] = Math.min(last[1], v); else this.versatz.push([sek, v]);
      while (this.versatz.length > 60) this.versatz.shift();
      const off = Math.min(...this.versatz.map(x => x[1]));
      const utcJetzt = t * 1000 + off - this.latenz;         // UTC des zuletzt empfangenen Abtastwerts
      if (this.naechstesFenster === null) this.naechstesFenster = Math.ceil(utcJetzt / 10000) * 10000;
      // Fenster auswerten, sobald es vollständig (mit 0,6 s Reserve) empfangen ist
      while (utcJetzt > this.naechstesFenster + 10600) {
        const S = this.naechstesFenster;
        this.naechstesFenster += 10000;
        if (utcJetzt - S > 15000) continue;                    // zu alt (z. B. nach Pause)
        const tA = (S + this.latenz - off) / 1000;             // Tonzeit des Fensterbeginns
        this._fenster(S, tA);
      }
      if (t >= this.naechsterStatus) { this.naechsterStatus = t + 0.25; this._status(utcJetzt); }
    }

    _band() {
      const dial = +this.a.frequenz();
      let best = -1, bd = 1e9;
      BAENDER.forEach((f, i) => { const d = Math.abs(f - dial); if (d < bd) { bd = d; best = i; } });
      return bd <= 3.5 ? best : -1;
    }

    // Ton aus dem Ringpuffer holen (Tonzeit t0 .. t0 + dauer)
    _ton(t0, dauer) {
      const a = Math.round(t0 * this.rate), n = Math.round(dauer * this.rate);
      if (a < Math.max(0, this.proben - this.LEN) || a + n > this.proben) return null;
      const x = new Float32Array(n);
      const start = this.rp - (this.proben - a);
      for (let i = 0; i < n; i++) x[i] = this.ring[(((start + i) % this.LEN) + this.LEN) % this.LEN];
      return x;
    }

    // Tonhöhe der Bake im Fenster: Sollwert aus der Einstellung, sonst stärkste Spitze im Spektrum
    _tonhoehe(x, b) {
      const dial = +this.a.frequenz(), modus = this.a.modus();
      let soll = modus === "lsb" ? (dial - BAENDER[b]) * 1000 : (BAENDER[b] - dial) * 1000;
      const N = 8192, rate = this.rate, df = rate / N;
      const spek = new Float64Array(N / 2);
      let zahl = 0;
      for (let a = 0; a + N <= x.length; a += N / 2) {
        const re = new Float32Array(N), im = new Float32Array(N);
        for (let i = 0; i < N; i++) re[i] = x[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
        fftN(re, im);
        for (let i = 0; i < N / 2; i++) spek[i] += re[i] * re[i] + im[i] * im[i];
        zahl++;
      }
      if (!zahl) return soll;
      const imBereich = soll >= 200 && soll <= 2900;
      const von = imBereich ? soll + this.tonVersatz - 80 : 200, bis = imBereich ? soll + this.tonVersatz + 80 : 2800;
      const ia = Math.max(1, Math.ceil(von / df)), ib = Math.min(N / 2 - 2, Math.floor(bis / df));
      let best = ia;
      for (let i = ia; i <= ib; i++) if (spek[i] > spek[best]) best = i;
      const ref = median(Array.from(spek.subarray(Math.ceil(200 / df), Math.floor(2800 / df))));
      const y0 = spek[best - 1], y1 = spek[best], y2 = spek[best + 1];
      const d = (y2 - y0) / (2 * (2 * y1 - y0 - y2) || 1);
      const f = (best + Math.max(-0.5, Math.min(0.5, d))) * df;
      const deutlich = y1 / (ref + 1e-30) > 30;          // > 15 dB über dem Grundrauschen
      if (imBereich) {
        if (deutlich) { this.tonVersatz += ((f - soll) - this.tonVersatz) * 0.5; return f; }
        return soll + this.tonVersatz;
      }
      return deutlich ? f : null;
    }

    _fenster(S, tA) {
      const b = this._band();
      if (b < 0) return;
      const VOR = 0.4;
      const x = this._ton(tA - VOR, 10 + 2 * VOR);
      if (!x) return;
      const nr = bakeImFenster(fensterVon(S), b);
      const bake = BAKEN[nr];
      const f = this._tonhoehe(x, b);
      let erg = { gehoert: false, snr: null, stufen: 0, f };
      if (f) erg = { ...erg, ...this._messen(x, f, VOR) };
      erg.zeit = S;
      const liste = this.ergebnisse[BAENDER[b]] = this.ergebnisse[BAENDER[b]] || new Array(18).fill(null);
      liste[nr] = erg;
      this.letztes = { band: b, nr, ...erg };
      const text = `${BAENDER[b]} kHz · ${uhrzeit(S)} · ${bake.ruf} ${bake.land}: ` +
        (erg.gehoert ? `gehört, ${Math.round(erg.snr)} dB, bis ${stufe(erg.stufen)}` : "nicht gehört");
      this.a.zeile(text, {
        art: erg.gehoert ? "ruf" : "info",
        klartext: erg.gehoert
          ? `Bake ${bake.ruf} in ${bake.ort} (${bake.land}) war zu hören: Rauschabstand ${Math.round(erg.snr)} dB beim 100-W-Strich, ` +
            `${erg.stufen} von 4 Strichen hörbar (der leiseste hörbare hatte ${stufe(erg.stufen)}). Der Funkweg dorthin ist auf ${BANDNAME[b]} offen.`
          : `Von ${bake.ruf} in ${bake.ort} (${bake.land}) war in diesem 10-s-Fenster nichts zu hören – der Funkweg ist auf ${BANDNAME[b]} gerade zu.`,
      });
      this._karte(b, nr);
    }

    // Leistungsmessung im 10-s-Fenster: Rauschpegel aus Nachbarfrequenzen, Striche suchen
    _messen(x, f, VOR) {
      const rate = this.rate;
      const n = Math.round(rate * 0.04), hop = Math.round(rate * 0.02);
      const fenster = new Float32Array(n);
      for (let i = 0; i < n; i++) fenster[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1));
      const nb = [f - 225, f - 150, f + 150, f + 225].filter(q => q > 100 && q < rate / 2 - 100);
      const zeiten = [], ton = [], rausch = [];
      for (let a = 0; a + n <= x.length; a += hop) {
        zeiten.push((a + n / 2) / rate - VOR);
        ton.push(goertzelHann(x, a, n, f, rate, fenster));
        let r = 0;
        for (const q of nb) r += goertzelHann(x, a, n, q, rate, fenster);
        rausch.push(r / nb.length);
      }
      // Rauschpegel örtlich (±0,5 s) aus den Nachbarfrequenzen: so stört die automatische Verstärkungsregelung (AGC)
      // des Empfängers nicht, die bei kräftigen Signalen das Rauschen mit herunterregelt.
      const pre = [0];
      for (const v of rausch) pre.push(pre[pre.length - 1] + v);
      const r = ton.map((p, i) => {
        const a = Math.max(0, i - 25), e = Math.min(rausch.length, i + 26);
        return p / ((pre[e] - pre[a]) / (e - a) + 1e-30);
      });
      // Dauerträger (Störlinie des Empfängers) auf der Tonfrequenz: aus dem Median früherer Fenster schätzen
      const schluessel = Math.round(f / 5);
      const grundListe = this.grund[schluessel] = this.grund[schluessel] || [];
      const medHier = median(r);
      const c = Math.max(0, (grundListe.length >= 3 ? quantil(grundListe, 0.25) : Math.min(medHier, ...grundListe)) - 0.69);
      const mittelR = (t0, t1) => {
        let s = 0, k = 0;
        for (let i = 0; i < zeiten.length; i++) if (zeiten[i] >= t0 && zeiten[i] <= t1) { s += r[i]; k++; }
        return k ? s / k - 1 - c : 0;               // Signalleistung relativ zum Rauschen (ohne Rauschen und Dauerträger)
      };
      // Strich 1 (100 W): stärkstes 0,7-s-Stück zwischen 1 und 8 s (Mitte des Plateaus = Strichbeginn)
      const [a1, s1] = plateau(a => mittelR(a + 0.15, a + 0.85), 1.0, 7.5);
      const merken = () => { grundListe.push(medHier); if (grundListe.length > 18) grundListe.shift(); };
      if (s1 < 1.5) { merken(); return { gehoert: false, snr: s1 > 0 ? 10 * Math.log10(s1) : null, stufen: 0 }; }
      if (s1 < 10) merken();
      // Laufzeit lernen: Beginn des Rufzeichens (erstes deutliches Tonstück) bei starken Signalen
      if (s1 > 30) {
        const schw = Math.max(5, s1 * 0.1);
        const i0 = r.findIndex((v, i) => zeiten[i] > -VOR + 0.05 && v > schw);
        if (i0 >= 0 && zeiten[i0] < 2.5) {
          // Rufzeichenbeginn gegenüber dem erwarteten Fensterbeginn (ms); nach drei Messungen Laufzeit nachstellen
          this.latenzMessungen.push(zeiten[i0] * 1000);
          if (this.latenzMessungen.length >= 3) {
            this.latenz = Math.max(0, Math.min(5000, this.latenz + median(this.latenzMessungen)));
            this.latenzMessungen = [];
          }
        }
      }
      // Abstand der Striche: bei kräftigem Strich 2 messen und merken
      let P = this.strichAbstand.length ? median(this.strichAbstand) : null;
      const [p2, s2] = plateau(p => mittelR(a1 + p + 0.15, a1 + p + 0.85), 0.9, 1.7);
      if (s2 > 8 && s1 > 30) { this.strichAbstand.push(p2); if (this.strichAbstand.length > 9) this.strichAbstand.shift(); P = median(this.strichAbstand); }
      let stufen = 1;
      for (let k = 2; k <= 4; k++) {
        let m;
        if (P) {
          const a = a1 + (k - 1) * P;
          m = a + 0.85 <= 10.3 ? mittelR(a + 0.15, a + 0.85) : 0;
          if (m < 1.0) break;
        } else {
          m = 0;
          for (let p = 0.9; p <= 1.7; p += 0.05) { const a = a1 + (k - 1) * p; if (a + 0.85 <= 10.3) m = Math.max(m, mittelR(a + 0.15, a + 0.85)); }
          if (m < 1.5) break;
        }
        stufen = k;
      }
      return { gehoert: true, snr: 10 * Math.log10(s1), stufen };
    }

    _karte(b, aktiv) {
      const liste = this.ergebnisse[BAENDER[b]] || [];
      const punkte = BAKEN.map((k, i) => {
        const e = liste[i];
        let farbe = "#d9d9d9", info = "noch nicht gemessen";
        if (e && !e.gehoert) { farbe = "#8c8c8c"; info = `nicht gehört (${uhrzeit(e.zeit)} UTC)`; }
        else if (e) {
          farbe = e.snr >= 30 ? "#1a9641" : e.snr >= 20 ? "#66bd63" : e.snr >= 10 ? "#d9ef8b" : e.snr >= 3 ? "#fdae61" : "#d7191c";
          info = `gehört: ${Math.round(e.snr)} dB, bis ${stufe(e.stufen)} (${uhrzeit(e.zeit)} UTC)`;
        }
        return { lat: k.lat, lon: k.lon, text: `${k.ruf} – ${k.ort}, ${k.land}\n${BAENDER[b]} kHz: ${info}`, farbe, gross: i === aktiv };
      });
      this.a.karte(punkte);
    }

    _status(utc) {
      const b = this._band();
      const l = this.letztes;
      const werte = l && l.band === b ? [l.gehoert ? String(Math.round(l.snr)) : "–", `${l.stufen}/4`] : ["–", "–"];
      if (b < 0) {
        this.a.status({ erkannt: false, text: "Bitte eine Bakenfrequenz einstellen: 14100, 18110, 21150, 24930 oder 28200 kHz (USB, Dial 0,7 kHz tiefer)", werte: ["–", "–", "–"] });
        return;
      }
      const s = fensterVon(utc);
      const rest = Math.max(0, Math.ceil(10 - ((utc / 1000) % 10)));
      const jetzt = BAKEN[bakeImFenster(s, b)], dann = BAKEN[bakeImFenster((s + 1) % 18, b)];
      this.a.status({
        erkannt: !!(l && l.band === b && l.gehoert),
        text: `${BAENDER[b]} kHz – jetzt: ${jetzt.ruf} ${jetzt.land} (noch ${rest} s) · als Nächstes: ${dann.ruf} ${dann.land}`,
        werte: [...werte, String(rest)],
      });
    }
  }

  funkartRegistrieren({
    id: "ncdxf",
    name: "NCDXF-Bakennetz (Ausbreitung)",
    art: "karte",
    modus: "usb",
    filter: [300, 1200],
    stationen: BAENDER.map((khz, i) => ({
      name: `NCDXF-Baken ${BANDNAME[i]}`, khz, dial: +(khz - 0.7).toFixed(1), modus: "usb",
      info: "18 Baken weltweit, je 10 s, Ton bei 700 Hz", zeiten: "rund um die Uhr, Zyklus 3 Minuten",
    })),
    hilfe: "NCDXF-Bakennetz|18 kleine Sender (Baken) auf allen Kontinenten senden rund um die Uhr reihum auf fünf Kurzwellenfrequenzen – jede 10 Sekunden lang, " +
      "in einem festen 3-Minuten-Zeitplan nach Weltzeit (UTC). So kann man in drei Minuten prüfen, in welche Weltgegenden die Kurzwelle gerade „offen“ ist.\n" +
      "Jede Bake sendet ihr Rufzeichen in Morse und danach vier lange Töne: mit 100 Watt, 10 Watt, 1 Watt und 0,1 Watt. " +
      "Je mehr Töne man hört, desto besser ist der Funkweg.\n" +
      "Der Dekoder weiß aus dem Zeitplan, welche Bake gerade dran ist, misst den Rauschabstand (in ca. 40 Hz Bandbreite) und zählt die hörbaren Töne. " +
      "Die Karte zeigt alle Baken: grün = kräftig, gelb/orange = schwach, grau = nicht gehört, hellgrau = noch nicht gemessen; der größere Punkt sendet gerade.\n" +
      "Wichtig: Die PC-Uhr sollte genau gehen (auf 1–2 s), sonst werden die Baken falsch zugeordnet.",
    werte: ["Abstand dB", "Striche", "Rest s"],
    erstelle: (ausgabe) => new NcdxfDekoder(ausgabe),
  });

  if (typeof window !== "undefined") window.NCDXF_PLAN = { BAKEN, BAENDER, bakeImFenster, fensterVon };
})();
