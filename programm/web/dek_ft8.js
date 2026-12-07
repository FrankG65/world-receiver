// FT8, FT4 und WSPR: Anzeige der Auswertung, die im Programm-Server läuft (programm/digimodi.py).
// Der Server dekodiert mit ft8_lib (MIT) bzw. wsprd aus WSJT-X (GPLv3); dieses Modul zeigt die Meldungen
// mit deutscher Erklärung an und trägt die gehörten Stationen auf der Weltkarte ein.
"use strict";

(function () {
  // ---------------------------------------------------------------- Hilfsfunktionen
  const MINUS = "−";
  const vz = (n, stellen = 0) => (n < 0 ? MINUS : "+") + DSP.dz(Math.abs(n).toFixed(stellen));
  const zahl = (n, stellen = 0) => DSP.dz(n.toFixed(stellen)).replace("-", MINUS);
  const LOC_RE = /^[A-R]{2}\d{2}([A-X]{2})?$/i;
  const istLocator = s => !!s && LOC_RE.test(s) && s.toUpperCase() !== "RR73";

  function landVon(ruf, land) {
    if (land) return land;
    if (ruf && typeof landVonRufzeichen === "function") { try { return landVonRufzeichen(ruf) || null; } catch (e) { /* egal */ } }
    return null;
  }

  function wattText(dbm) {
    const w = Math.pow(10, (dbm - 30) / 10);
    const r = v => DSP.dz(Number(v.toPrecision(2)));   // 27 dBm -> 500 mW (statt 501)
    if (w >= 1) return `${r(w)} W`;
    if (w >= 0.001) return `${r(w * 1000)} mW`;
    return `${r(w * 1e6)} µW`;
  }

  // Gibt den Rapport (z. B. "-12", "R+05") in Worten zurück
  function rapportText(r) {
    const n = parseInt(r, 10);
    const s = `${n < 0 ? MINUS : "+"}${Math.abs(n)} dB`;
    let wie = "";
    if (n >= 0) wie = "sehr gut";
    else if (n >= -10) wie = "gut";
    else if (n >= -17) wie = "schwach, aber sicher lesbar";
    else wie = "sehr schwach, nahe der Empfangsgrenze";
    return `${s} (${wie})`;
  }

  const CQ_ZUSATZ = {
    DX: "nur an weit entfernte Stationen (DX = Fernverbindung)", POTA: "aus einem Naturpark (POTA = Parks on the Air)",
    SOTA: "von einem Berggipfel (SOTA = Summits on the Air)", WWFF: "aus einem Naturschutzgebiet (WWFF)", TEST: "im Funkwettbewerb (Contest)",
    WW: "im weltweiten Funkwettbewerb", FD: "beim Field Day (Funkbetrieb im Freien)", RU: "im Funkwettbewerb (Roundup)",
    EU: "nur an Stationen in Europa", NA: "nur an Stationen in Nordamerika", SA: "nur an Stationen in Südamerika",
    AS: "nur an Stationen in Asien", AF: "nur an Stationen in Afrika", OC: "nur an Stationen in Ozeanien", JA: "nur an Stationen in Japan",
    QRP: "mit kleiner Sendeleistung (QRP)", SKCC: "an Mitglieder der Straight Key Century Club", NFD: "beim Field Day",
  };

  function wer(ruf, land) {
    if (!ruf) return "eine Station mit verkürzt übertragenem Rufzeichen";
    const l = landVon(ruf, land);
    return l ? `${ruf} (${l})` : ruf;
  }
  function anWen(ziel) {
    if (!ziel || ziel === "...") return "eine Station, deren Rufzeichen nur als Kurz-Kennzahl übertragen wurde";
    return ziel;
  }
  function ortText(e, mitLoc = true) {
    const teile = [];
    if (mitLoc && e.locator) teile.push(`Locator ${e.locator}`);
    if (e.entfernung_km != null) teile.push(`ca. ${e.entfernung_km.toLocaleString(DSP.loc())} km entfernt`);
    if (!teile.length) return "";
    return mitLoc && e.locator ? `, ${teile[0]}${teile[1] ? " (" + teile[1] + ")" : ""}` : ` (${teile.join(", ")})`;
  }

  // ---------------------------------------------------------------- Erklärung einer FT8/FT4-Meldung
  function erklaereFtx(e) {
    const t = (e.text || "").trim().split(/\s+/);
    const land = e.land;
    if (!t.length || !t[0]) return { art: "info", klartext: "Leere Meldung." };
    if (["CQ", "QRZ", "DE"].includes(t[0])) {
      let zusatz = "";
      let i = 1;
      if ((t.length >= 3 && !/\d/.test(t[1])) || /^\d{3}$/.test(t[1] || "")) {
        zusatz = CQ_ZUSATZ[t[1]] || (/^\d{3}$/.test(t[1]) ? `Antworten bitte auf Kennzahl ${t[1]}` : `Zusatz „${t[1]}“`);
        i = 2;
      }
      if (t[0] === "QRZ") return { art: "ruf", klartext: `${wer(e.ruf, land)} fragt: „Wer hat mich gerufen?“${ortText(e)}.` };
      return {
        art: "ruf",
        klartext: `Allgemeiner Anruf von ${wer(e.ruf, land)}${zusatz ? " – " + zusatz : ""}${ortText(e)}. ` +
          "Wer antworten möchte, ruft zurück.",
      };
    }
    // Verbindung zwischen zwei Stationen: ZIEL SENDER [ZUSATZ]
    if (t.length >= 2 && (e.ruf || /^<.*>$/.test(t[1]))) {
      const an = anWen(e.ziel), von = wer(e.ruf, land);
      const z = t.slice(2).join(" ");
      let kt;
      if (!z) kt = `${von} ruft ${an}.`;
      else if (istLocator(z)) kt = `${von} antwortet ${an} und nennt den eigenen Standort${ortText(e)}.`;
      else if (/^R\s?[A-R]{2}\d{2}$/i.test(z)) kt = `${von} bestätigt ${an} den Empfang (R) und nennt den Locator ${z.replace(/^R\s?/, "")}${ortText(e, false)}.`;
      else if (/^[+-]\d{2}$/.test(z)) kt = `${von} meldet ${an} den Rapport ${rapportText(z)}: So stark kommt ${an} dort an${ortText(e, false)}.`;
      else if (/^R[+-]\d{2}$/.test(z)) kt = `${von} bestätigt den Empfang (R = verstanden) und meldet ${an} den Rapport ${rapportText(z.slice(1))}${ortText(e, false)}.`;
      else if (z === "RRR") kt = `${von} bestätigt ${an}: alles vollständig empfangen (RRR).`;
      else if (z === "RR73") kt = `${von} hat alles bestätigt und verabschiedet sich von ${an} (RR73 = „alles erhalten, viele Grüße“). Die Verbindung ist damit abgeschlossen.`;
      else if (z === "73") kt = `${von} verabschiedet sich von ${an} – 73 bedeutet „viele Grüße“. Die Verbindung ist beendet.`;
      else kt = `${von} an ${an}: „${z}“ (Zusatzangabe, z. B. Wettbewerbs-Nummer).`;
      return { art: "info", klartext: kt };
    }
    return { art: "info", klartext: `Freitext (bis 13 Zeichen): „${e.text}“.` };
  }

  // ---------------------------------------------------------------- Erklärung einer WSPR-Meldung
  function erklaereWspr(e) {
    const von = e.ruf ? wer(e.ruf, e.land) : "mit nur verkürzt übertragenem Rufzeichen";
    const pw = e.leistung_dbm != null ? ` mit ${wattText(e.leistung_dbm)} Sendeleistung (${e.leistung_dbm} dBm)` : "";
    const ort = e.locator ? ` aus dem Locator-Feld ${e.locator}` : "";
    const km = e.entfernung_km != null ? ` (ca. ${e.entfernung_km.toLocaleString(DSP.loc())} km entfernt)` : "";
    const drift = e.drift_hz ? ` Die Frequenz wanderte um ${e.drift_hz} Hz.` : "";
    return {
      art: "info",
      klartext: `Bake ${von}${ort}${km} sendet${pw}. Empfangen mit ${zahl(e.snr)} dB Rauschabstand ` +
        `auf ${zahl(e.frequenz_khz, 4)} kHz.${drift}`,
    };
  }

  function farbe(snr) {
    if (snr >= 0) return "#22c55e";
    if (snr >= -10) return "#eab308";
    if (snr >= -18) return "#f97316";
    return "#ef4444";
  }

  // ---------------------------------------------------------------- Dekoder-Objekt (Anzeige)
  class DigiAnzeige {
    constructor(id, ausgabe) {
      this.id = id;
      this.a = ausgabe;
      this.fenster = (id === "wspr" ? 30 : 15) * 60 * 1000;   // Kartenzeit: FT8/FT4 15 min, WSPR 30 min
      this.stationen = new Map();
      this.letzterSlot = null;
      this.anzahl = null;
      this.besterSnr = null;
      this.countdown = null;
      this.text = "warte auf den Server …";
      this.jetzt = () => Date.now();
      this.a.senden({ cmd: "digimodus", modus: id });
      this._status();
    }
    audio() { /* Ton wird im Server ausgewertet */ }
    reset() {
      // Neue Frequenz: der Server verwirft den angefangenen Zeitschlitz selbst
      this.text = "neue Frequenz – warte auf den nächsten Zeitschlitz";
      this._status();
    }
    stop() { this.a.senden({ cmd: "digimodus", modus: null }); }

    serverDaten(o) {
      if (!o || o.type !== "digi" || (o.modus && o.modus !== this.id)) return;
      if (o.ereignis === "status") {
        if (o.naechster_slot_in != null) this.countdown = o.naechster_slot_in;
        if (o.text) this.text = o.text;
        this._status();
        return;
      }
      if (o.ereignis !== "ergebnis") return;
      const liste = o.eintraege || [];
      const jetzt = this.jetzt();
      this.letzterSlot = o.slot;
      this.anzahl = liste.length;
      this.besterSnr = liste.length ? Math.max(...liste.map(e => e.snr)) : null;
      // Stärkste Meldung soll oben stehen: die Oberfläche setzt jede neue Zeile oben ein -> rückwärts ausgeben
      for (const e of [...liste].sort((a, b) => a.snr - b.snr)) {
        const erk = this.id === "wspr" ? erklaereWspr(e) : erklaereFtx(e);
        const frq = this.id === "wspr" ? `${zahl(e.frequenz_khz, 4)} kHz` : `${vz(e.df_hz / 1000, 3)} kHz`;
        const zeile = `${e.zeit || o.slot}  ${vz(e.snr)} dB  ${frq}  ${e.text}`;
        this.a.zeile(zeile, { ...erk, roh: true });   // Zeile = Empfangsdaten (Zeit, SNR, Ablage, Nachricht)
        if (e.ruf && e.lat != null && e.lon != null) {
          this.stationen.set(e.ruf, { ...e, t: jetzt, slot: o.slot });
        }
      }
      this.text = liste.length ? `${liste.length} Station${liste.length === 1 ? "" : "en"} im Zeitschlitz ${o.slot} UTC`
        : `Zeitschlitz ${o.slot} UTC: nichts dekodiert`;
      this._karte();
      this._status();
    }

    _karte() {
      const jetzt = this.jetzt();
      for (const [k, s] of this.stationen) if (jetzt - s.t > this.fenster) this.stationen.delete(k);
      const punkte = [];
      for (const s of this.stationen.values()) {
        const alterMin = Math.round((jetzt - s.t) / 60000);
        const ortArt = s.ort_quelle === "locator" ? `Locator ${s.locator_bekannt || s.locator}` : "Landesmitte (kein Locator gesendet)";
        punkte.push({
          lat: s.lat, lon: s.lon, farbe: farbe(s.snr), gross: s.slot === this.letzterSlot,
          text: `${s.ruf} · ${landVon(s.ruf, s.land) || "?"} · ${vz(s.snr)} dB · ${s.slot} UTC` +
            `${alterMin > 0 ? ` (vor ${alterMin} min)` : ""} · ${ortArt}` +
            `${s.entfernung_km != null ? ` · ca. ${s.entfernung_km.toLocaleString(DSP.loc())} km` : ""}\n${s.text}`,
        });
      }
      this.a.karte(punkte);
    }

    _status() {
      const cd = this.countdown != null ? `${Math.max(0, Math.round(this.countdown))} s` : "–";
      this.a.status({
        erkannt: !!this.anzahl,
        text: this.text,
        werte: [this.anzahl == null ? "–" : String(this.anzahl), cd, this.besterSnr == null ? "–" : vz(this.besterSnr)],
      });
    }
  }

  // ---------------------------------------------------------------- Stationen (Dial-Frequenzen, Betriebsart USB)
  const st = (name, dial, info, zeiten) => ({ name, khz: dial, dial, modus: "usb", info, zeiten });
  const FT8_ST = [
    st("160 m FT8", 1840, "Nachts, im Winter beste Zeit", "abends und nachts"),
    st("80 m FT8", 3573, "Abends und nachts Europa", "abends und nachts"),
    st("40 m FT8", 7074, "Rund um die Uhr Europa, nachts weltweit", "rund um die Uhr"),
    st("30 m FT8", 10136, "Tag und Nacht", "rund um die Uhr"),
    st("20 m FT8", 14074, "Das belebteste FT8-Band, tagsüber weltweit", "tagsüber"),
    st("17 m FT8", 18100, "Tagsüber Fernverbindungen", "tagsüber"),
    st("15 m FT8", 21074, "Tagsüber, bei hoher Sonnenaktivität sehr belebt", "tagsüber"),
    st("12 m FT8", 24915, "Tagsüber, je nach Sonnenaktivität", "tagsüber"),
    st("10 m FT8", 28074, "Tagsüber, bei hoher Sonnenaktivität weltweit", "tagsüber"),
  ];
  const FT4_ST = [
    st("80 m FT4 (RW)", 3575, "Wert je nach Region unterschiedlich (RW)", "abends und nachts"),
    st("40 m FT4", 7047.5, "Abends Europa", "abends"),
    st("30 m FT4", 10140, "Wenig Betrieb", "tagsüber"),
    st("20 m FT4", 14080, "Meiste FT4-Aktivität, auch bei Funkwettbewerben", "tagsüber"),
    st("17 m FT4", 18104, "Tagsüber", "tagsüber"),
    st("15 m FT4", 21140, "Tagsüber", "tagsüber"),
    st("12 m FT4 (RW)", 24919, "Selten genutzt (RW)", "tagsüber"),
    st("10 m FT4", 28180, "Tagsüber", "tagsüber"),
  ];
  const WSPR_ST = [
    st("2200 m WSPR (RW)", 136.0, "Langwelle, Baken bei 137,4–137,6 kHz (RW)", "nachts"),
    st("630 m WSPR", 474.2, "Mittelwelle, Baken bei 475,6–475,8 kHz", "nachts"),
    st("160 m WSPR", 1836.6, "Baken bei 1838,0–1838,2 kHz", "nachts"),
    st("80 m WSPR", 3568.6, "Baken bei 3570,0–3570,2 kHz", "abends und nachts"),
    st("40 m WSPR", 7038.6, "Baken bei 7040,0–7040,2 kHz", "rund um die Uhr"),
    st("30 m WSPR", 10138.7, "Baken bei 10140,1–10140,3 kHz, sehr beliebt", "rund um die Uhr"),
    st("20 m WSPR", 14095.6, "Baken bei 14097,0–14097,2 kHz, das belebteste WSPR-Band", "tagsüber"),
    st("17 m WSPR", 18104.6, "Baken bei 18106,0–18106,2 kHz", "tagsüber"),
    st("15 m WSPR", 21094.6, "Baken bei 21096,0–21096,2 kHz", "tagsüber"),
    st("12 m WSPR (RW)", 24924.6, "Baken bei 24926,0–24926,2 kHz (RW)", "tagsüber"),
    st("10 m WSPR", 28124.6, "Baken bei 28126,0–28126,2 kHz", "tagsüber"),
  ];

  const HILFE_FT8 = "FT8 – Digitalfunk in 15-Sekunden-Takten|" +
    "FT8 ist die heute beliebteste Betriebsart im Amateurfunk. Jede Station sendet genau 12,6 Sekunden lang eine sehr kurze, " +
    "fest aufgebaute Nachricht: Rufzeichen, Standort (Locator) oder Signalbericht. Gesendet wird nur im Takt der Uhr: " +
    "zur vollen Minute und bei :15, :30, :45 Sekunden (Zeitschlitze).\n" +
    "Der Programm-Server sammelt den Ton eines Zeitschlitzes und übergibt ihn danach dem bewährten freien Dekoder ft8_lib. " +
    "Die Ergebnisse erscheinen deshalb immer kurz nach Ende eines Schlitzes – alle 15 Sekunden ein Schwung.\n" +
    "Jede Zeile: Uhrzeit (UTC) · Rauschabstand in dB (je höher, desto stärker; −20 dB ist noch lesbar!) · Tonhöhe über der " +
    "eingestellten Frequenz · Nachricht. Darunter steht, was die Nachricht bedeutet.\n" +
    "Typischer Ablauf einer Verbindung: CQ (Anruf) → Antwort mit Locator → Rapport (z. B. −12) → R−08 (bestätigt + Rapport) → " +
    "RR73 (alles erhalten, viele Grüße).\n" +
    "Die Karte zeigt alle Stationen der letzten 15 Minuten: grün = stark, gelb = gut, orange = schwach, rot = sehr schwach. " +
    "Große Punkte stammen aus dem letzten Zeitschlitz.\n" +
    "Tipp: Einen Sender aus der Liste wählen – Frequenz, Betriebsart USB und Filter werden passend eingestellt.";
  const HILFE_FT4 = "FT4 – die schnelle Schwester von FT8|" +
    "FT4 funktioniert wie FT8, ist aber doppelt so schnell: Zeitschlitze von 7,5 Sekunden, jede Sendung dauert etwa 5 Sekunden. " +
    "Dafür ist es etwas weniger empfindlich (rund 3 dB). FT4 wird gern bei Funkwettbewerben genutzt, wo viele Verbindungen in kurzer Zeit zählen.\n" +
    "Die Auswertung läuft im Programm-Server mit dem freien Dekoder ft8_lib; die Ergebnisse kommen alle 7,5 Sekunden.\n" +
    "Jede Zeile: Uhrzeit (UTC) · Rauschabstand in dB · Tonhöhe über der eingestellten Frequenz · Nachricht, darunter die Erklärung.\n" +
    "Die Karte zeigt alle Stationen der letzten 15 Minuten (Farbe nach Signalstärke, große Punkte = neu).";
  const HILFE_WSPR = "WSPR – kleine Baken, große Entfernungen|" +
    "WSPR (gesprochen „Whisper“, englisch für Flüstern) ist eine Bakenbetriebsart: Stationen senden alle paar Minuten mit sehr kleiner " +
    "Leistung (oft nur 0,2 bis 5 Watt) ihr Rufzeichen, ihren Standort (Locator) und ihre Sendeleistung. Eine Sendung dauert fast " +
    "2 Minuten und beginnt immer zu einer geraden Minute. Gespräche gibt es nicht – WSPR zeigt, wohin die Funkwellen gerade reichen.\n" +
    "Weil die Sendung so langsam ist, lässt sie sich noch tief im Rauschen lesen (bis etwa −30 dB).\n" +
    "Der Programm-Server sammelt knapp 2 Minuten Ton und wertet ihn danach mit wsprd aus dem freien Programmpaket WSJT-X aus. " +
    "Ergebnisse erscheinen daher nur alle 2 Minuten, kurz nach jeder geraden Minute.\n" +
    "Jede Zeile: Uhrzeit (UTC) · Rauschabstand in dB · genaue Frequenz · Meldung (Rufzeichen, Locator, Leistung in dBm).\n" +
    "Die Karte zeigt alle Baken der letzten 30 Minuten (Farbe nach Signalstärke, große Punkte = aus dem letzten Durchgang).";

  const gemeinsam = { art: "karte", modus: "usb", filter: [200, 3000], server: true, werte: ["Stationen", "bis Schlitz", "dB best"] };
  funkartRegistrieren({ ...gemeinsam, id: "ft8", name: "FT8 (Digitalfunk, Weltkarte)", stationen: FT8_ST, hilfe: HILFE_FT8,
    erstelle: a => new DigiAnzeige("ft8", a) });
  funkartRegistrieren({ ...gemeinsam, id: "ft4", name: "FT4 (schneller Digitalfunk, Weltkarte)", stationen: FT4_ST, hilfe: HILFE_FT4,
    erstelle: a => new DigiAnzeige("ft4", a) });
  funkartRegistrieren({ ...gemeinsam, id: "wspr", name: "WSPR (Baken, Weltkarte)", stationen: WSPR_ST, hilfe: HILFE_WSPR,
    erstelle: a => new DigiAnzeige("wspr", a) });

  // für Tests
  if (typeof window !== "undefined") window.DigiFt8Intern = { erklaereFtx, erklaereWspr, farbe, wattText };
})();
