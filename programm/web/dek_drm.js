// DRM (Digital Radio Mondiale): digitaler Kurzwellenrundfunk.
// Die Dekodierung läuft NICHT im Browser, sondern im KiwiSDR selbst (Erweiterung „DRM“, Dream-Dekoder).
// Der Programm-Server (drm.py) startet sie; der dekodierte Ton kommt über den normalen Tonkanal,
// Sendername, Textnachricht und Empfangsqualität als Nachricht {type:"drm", ereignis:…} -> serverDaten().
"use strict";
(function () {
  const STUFE = ["gut", "Prüfsummenfehler", "Datenfehler", "fehlt"];

  class DrmDekoder {
    constructor(ausgabe) {
      this.a = ausgabe;
      this.sender = "";
      this.text = "";
      this.letzteMeldung = 0;
      this.aktiv = false;
      this.a.status({ erkannt: false, text: "DRM wird am Empfänger gestartet …", werte: ["–", "–", "–"] });
      this.starten();
    }
    starten() {
      this.aktiv = true;
      this.a.senden({ cmd: "drm", an: true, freq: this.a.frequenz() });
      // Fairness: Solange DRM läuft, kann der Empfänger weniger andere Hörer aufnehmen -> nach 15 min automatisch beenden
      clearTimeout(this.zeitTimer);
      this.zeitTimer = setTimeout(() => {
        if (!this.aktiv) return;
        this.stop();
        this.a.zeile("DRM nach 15 Minuten automatisch beendet", { art: "info", klartext: "Aus Rücksicht auf andere Hörer: Solange DRM läuft, nimmt der Empfänger weniger weitere Hörer an. Zum Weiterhören den Sender einfach erneut wählen." });
      }, 15 * 60 * 1000);
    }
    audio(f32, rate) { /* Ton kommt bereits dekodiert vom Empfänger – hier nichts zu tun */ }
    reset() {
      // Frequenzwechsel bzw. Sender gewählt: Dekoder am Empfänger (neu) starten
      this.sender = ""; this.text = "";
      this.starten();
    }
    option(id, wert) {
      if (id === "dienst") this.a.senden({ cmd: "drm", an: true, dienst: +wert });
      if (id === "test") this.a.senden({ cmd: "drm", an: true, test: wert === "aus" ? 0 : +wert });
    }
    stop() {
      clearTimeout(this.zeitTimer);
      this.aktiv = false;
      this.a.senden({ cmd: "drm", an: false });
    }
    serverDaten(o) {
      if (!o) return;
      const e = o.ereignis;
      if (e === "fehler") {
        // dieselbe Fehlermeldung nicht mehrfach hintereinander anzeigen
        if (o.text === this.letzterFehler && Date.now() - (this.letzterFehlerZeit || 0) < 30000) return;
        this.letzterFehler = o.text; this.letzterFehlerZeit = Date.now();
        this.a.zeile(o.text || "DRM-Fehler", { art: "stoer", klartext: "Der DRM-Dekoder des Empfängers konnte nicht starten oder wurde beendet. Ton kommt dann als normales Rauschen (AM)." });
        this.a.status({ erkannt: false, text: "DRM nicht aktiv", werte: ["–", "–", "–"] });
        return;
      }
      if (e === "start" || e === "stopp") {
        this.a.zeile(o.text || "", { art: "info" });
        if (e === "stopp") this.a.status({ erkannt: false, text: "DRM beendet", werte: ["–", "–", "–"] });
        return;
      }
      if (e !== "status") return;
      const snr = (o.snr_db != null) ? o.snr_db.toFixed(1) : "–";
      const br = (o.bitrate != null) ? o.bitrate.toFixed(1) : "–";
      const q = (o.qualitaet != null) ? String(o.qualitaet) : "–";
      let t = o.qualitaet_text || "";
      if (o.sender) t = o.sender + " · " + t;
      this.a.status({ erkannt: o.qualitaet >= 70, text: t, werte: [snr, br, q] });
      // neuer Sendername -> eine Zeile mit allen Angaben
      if (o.sender && o.sender !== this.sender) {
        this.sender = o.sender;
        // Die Zeile mischt empfangene Namen (Sender, Programme) mit Programmtext: Programmtext hier schon
        // übersetzen (DSP.tr), die Zeile selbst ist als empfangener Text gekennzeichnet (roh) und wird nicht übersetzt.
        const T = DSP.tr;
        const teile = [o.sender];
        if (o.codec) teile.push(T(o.codec));
        if (o.bitrate != null) teile.push(DSP.dz(o.bitrate.toFixed(1)) + " kbit/s");
        if (o.modus) teile.push(T("Modus") + " " + T(o.modus));
        if (o.bandbreite) teile.push(DSP.dz(String(o.bandbreite).replace(",", ".")));
        if (o.kennung) teile.push(T("Kennung") + " " + o.kennung);
        const weitere = (o.dienste || []).filter(d => !d.aktuell && d.name).map(d => d.nr + ": " + d.name);
        this.a.zeile(DSP.utc() + " " + T("Sender:") + " " + teile.join(" · ") + (weitere.length ? " · " + T("weitere Programme") + " " + weitere.join(", ") : ""),
          { art: "ruf", roh: true, klartext: "Sendername und technische Angaben, die der DRM-Sender selbst mitschickt. " +
            (o.codec === "xHE-AAC" ? "xHE-AAC ist das neueste, sehr sparsame Tonformat. " : "") +
            "Sprache und Programmart überträgt der Dekoder des KiwiSDR leider nicht." });
      }
      // neue Textnachricht (Lauftext wie bei UKW-RDS)
      if (o.text && o.text !== this.text) {
        this.text = o.text;
        this.a.zeile(DSP.utc() + " Text: " + o.text, { art: "info", roh: true, klartext: "Textnachricht des Senders (ähnlich dem Lauftext im Autoradio)." });
      }
      // gelegentlich eine Qualitätszeile, wenn noch kein Ton dekodiert wird
      const jetzt = Date.now();
      if (o.qualitaet < 70 && jetzt - this.letzteMeldung > 30000) {
        this.letzteMeldung = jetzt;
        const st = o.stufen || {};
        const s = ["Zeit " + (STUFE[st.zeit] || "?"), "Rahmen " + (STUFE[st.rahmen] || "?"), "FAC " + (STUFE[st.fac] || "?"),
                   "SDC " + (STUFE[st.sdc] || "?"), "Ton (MSC) " + (STUFE[st.msc] || "?")].join(", ");
        this.a.zeile(DSP.utc() + " " + (o.qualitaet_text || "") + " (" + s + (o.snr_db != null ? ", SNR " + snr + " dB" : "") + ")",
          { art: "warn", klartext: "Der Dekoder arbeitet sich stufenweise vor: erst Zeit- und Rahmentakt, dann die Steuerdaten (FAC, SDC), zuletzt der Ton (MSC). " +
            "Bleibt alles auf „fehlt“, ist auf dieser Frequenz gerade kein DRM-Sender zu empfangen." });
      }
    }
  }

  const ROU = "Radio Rumänien International, digital aus Țiganești (laut EiBi-Sendeplan B26)";
  const M4J = "Music 4 Joy (Musik), digital aus Nauen (laut EiBi B26 und BDXC)";
  funkartRegistrieren({
    id: "drm",
    name: "DRM (Digitalradio Kurzwelle)",
    art: "text",
    modus: "am",
    filter: [-5000, 5000],
    server: true,
    werte: ["SNR dB", "kbit/s", "Qualität %"],
    hilfe: "DRM – Digitalradio auf Kurzwelle|DRM (Digital Radio Mondiale) ist digitaler Rundfunk auf Lang-, Mittel- und Kurzwelle. " +
      "Statt eines Tons überträgt der Sender ein gleichmäßiges, etwa 10 kHz breites Rauschband (im Wasserfall ein scharf begrenzter „Block“). " +
      "Darin stecken in vielen Einzelträgern (OFDM) der komprimierte Ton (AAC oder xHE-AAC), der Sendername und Textnachrichten.\n" +
      "Dekodiert wird im Internet-Empfänger (KiwiSDR) selbst – nicht auf diesem Rechner. Deshalb geht DRM nur bei Empfängern mit dem Merkmal „DRM“ " +
      "in der Empfängerliste. Pro Empfänger kann immer nur EIN Hörer gleichzeitig DRM nutzen; bei älteren Geräten blockiert DRM zusätzlich Plätze für andere Hörer. " +
      "Bitte DRM deshalb nur kurz und gezielt einschalten.\n" +
      "Ton gibt es erst, wenn das Signal gut genug ist (Anzeige „Ton wird dekodiert“, etwa ab 12–15 dB SNR). Vorher ist es still – ein schwaches DRM-Signal " +
      "kann man nicht „ein bisschen“ hören wie AM. Ohne DRM-Empfänger hört man in AM nur ein gleichmäßiges Rauschen.\n" +
      "Die meisten DRM-Sendungen für Europa laufen abends (17–23 Uhr UTC). Zeiten in der Senderliste sind UTC (Winter: deutsche Zeit = UTC + 1 Stunde).",
    optionen: [
      { id: "dienst", name: "Programm", std: "1", werte: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]],
        hilfe: "Programm (Dienst)|Ein DRM-Sender kann bis zu vier Programme gleichzeitig übertragen (z. B. zwei Sprachen). " +
          "Meist gibt es nur Programm 1. Die Namen weiterer Programme erscheinen in der Senderzeile." },
      { id: "test", name: "Testaufnahme", std: "aus", werte: [["aus", "aus"], ["1", "Kuwait"], ["2", "Delhi"]],
        hilfe: "Testaufnahme des Empfängers|Viele KiwiSDR haben zwei kurze DRM-Aufnahmen eingebaut (Kuwait 15110 kHz, All India Radio 828 kHz). " +
          "Damit lässt sich ausprobieren, ob DRM grundsätzlich funktioniert – auch wenn gerade kein Sender zu hören ist. " +
          "Nicht jeder Betreiber hat die Aufnahmen installiert; dann passiert nichts. Danach wieder „aus“ wählen." },
    ],
    stationen: [
      { name: "Radio Rumänien Int. (Deutsch)", khz: 6110, dial: 6110, modus: "am", filter: [-5000, 5000], info: ROU + ", Ziel Westeuropa", zeiten: "täglich 19:00–20:00 UTC" },
      { name: "Radio Rumänien Int. (Englisch)", khz: 9570, dial: 9570, modus: "am", filter: [-5000, 5000], info: ROU + ", Ziel Westeuropa", zeiten: "täglich 18:00–19:00 UTC" },
      { name: "Radio Rumänien Int. (Französisch)", khz: 9720, dial: 9720, modus: "am", filter: [-5000, 5000], info: ROU + ", Ziel Südeuropa", zeiten: "täglich 17:00–18:00 UTC" },
      { name: "Radio Rumänien Int. (Italienisch)", khz: 5955, dial: 5955, modus: "am", filter: [-5000, 5000], info: ROU + ", Ziel Südeuropa", zeiten: "täglich 19:00–19:30 UTC" },
      { name: "Radio France Internationale", khz: 9565, dial: 9565, modus: "am", filter: [-5000, 5000], info: "RFI auf Französisch, digital aus Issoudun (DRM.org/BDXC, EiBi B26)", zeiten: "täglich 22:00–23:00 UTC" },
      { name: "Radio France Internationale (Ostafrika)", khz: 13740, dial: 13740, modus: "am", filter: [-5000, 5000], info: "RFI, Ziel Ostafrika, in Europa oft hörbar (EiBi B26)", zeiten: "täglich 22:00–23:00 UTC" },
      { name: "Music 4 Joy (Nauen)", khz: 7225, dial: 7225, modus: "am", filter: [-5000, 5000], info: M4J, zeiten: "Di und Do 18:30–19:30 UTC" },
      { name: "Music 4 Joy (Nauen)", khz: 9810, dial: 9810, modus: "am", filter: [-5000, 5000], info: M4J, zeiten: "Di und Do 20:00–21:00 UTC" },
      { name: "Music 4 Joy (Nauen)", khz: 13650, dial: 13650, modus: "am", filter: [-5000, 5000], info: M4J, zeiten: "Di und Do 13:00–14:00 UTC" },
      { name: "Sender Waldheim / Radio SE-TA2", khz: 6195, dial: 6195, modus: "am", filter: [-5000, 5000], info: "Kleiner Sender in Sachsen, DRM nur an ausgewählten Terminen (DRM.org, EiBi B26)", zeiten: "unregelmäßig, meist 09:00–14:00 UTC (RW)" },
      { name: "funklust (Erlangen)", khz: 15785, dial: 15785, modus: "am", filter: [-5000, 5000], info: "Campusradio, sehr schwacher Versuchssender – selten hörbar (RW)", zeiten: "laut EiBi rund um die Uhr (RW)" },
      { name: "Trans World Radio (Usbekistan)", khz: 12105, dial: 12105, modus: "am", filter: [-5000, 5000], info: "Ziel Ostasien – in Europa nur über Empfänger im Osten (EiBi B26)", zeiten: "Sa 12:00–13:00 UTC" },
    ],
    erstelle: (ausgabe) => new DrmDekoder(ausgabe),
  });
})();
