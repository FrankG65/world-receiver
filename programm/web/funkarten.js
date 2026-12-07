// Funkarten: gemeinsame Schnittstelle für alle Auswertungen außer Morse (Version 1.5).
// Jede Funkart liegt in einer eigenen Datei dek_<name>.js und meldet sich hier mit funkartRegistrieren({...}) an.
// Die Oberfläche (app.js) zeigt die Auswahl „Auswertung“, stellt Frequenz/Betriebsart/Filter ein, reicht den Ton
// an den Dekoder weiter und zeigt seine Ausgabe an (Text, Bild oder Karte) – im Stil des jeweiligen Designs.
"use strict";

/*
  Beschreibung einer Funkart (Objekt für funkartRegistrieren):
  {
    id: "rtty",                         // kurze Kennung (Kleinbuchstaben)
    name: "RTTY (Fernschreiben)",       // Anzeige in der Auswahl
    art: "text" | "bild" | "karte",     // Hauptausgabe: Text-Zeilen, Bild (Canvas) oder Karte (Punkte)
    modus: "usb",                       // Betriebsart, die beim Wählen eines Senders eingestellt wird
    filter: [300, 2700],                // Durchlassbereich in Hz (lo, hi) für diese Funkart
    stationen: [                        // Schnellwahl (Senderliste)
      { name: "DWD Pinneberg (DDH7)", khz: 7646, dial: 7645.0, modus: "usb", info: "Seewetter, 50 Bd, 450 Hz Shift", zeiten: "rund um die Uhr" },
    ],
    hilfe: "Titel|Text für die Hover-Hilfe der Funkart",
    werte: ["Bd", "Hz", "dB"],          // Beschriftung der drei Messwert-Kästchen
    optionen: [ { id: "baud", name: "Baud", werte: [["45.45","45,45"],["50","50"]], std: "50" } ],   // optional
    server: false,                      // true = Auswertung läuft im Programm-Server (FT8, FT4, WSPR, DRM)
    erstelle: (ausgabe) => new MeinDekoder(ausgabe),   // Dekoder-Objekt anlegen
  }

  Dekoder-Objekt (Methoden, alle optional außer audio):
    audio(f32, rate)        Tonblock (Float32Array, mono, -1..1) mit Abtastrate rate (meist 12000 Hz)
    pegel(rssi, dtMs)       Signalstärke in dBm (für Funkarten, die die Hüllkurve brauchen)
    option(id, wert)        Option geändert (z. B. Baud)
    reset()                 neu beginnen (z. B. nach Frequenzwechsel)
    stop()                  Funkart wird abgewählt
    serverDaten(obj)        Nachricht vom Server für diese Funkart (nur bei server: true)

  Ausgabe-Objekt (von der Oberfläche bereitgestellt):
    ausgabe.zeichen(text)   Fortlaufender Text (z. B. RTTY). "\n" schließt eine Zeile ab. Die Oberfläche zeigt
                            jede Zeile als eigene Zeile, die NEUESTE GANZ OBEN (Vorgabe 21), die entstehende mit Schreibmarke.
    ausgabe.zeile(text, extra)  Eine fertige Zeile/Meldung (z. B. ein FT8-Dekodat), ebenfalls oben eingefügt.
                            extra (optional): { art: "ruf"|"info"|"warn"|"stoer", klartext: "deutsche Erklärung",
                                                roh: true = der Zeilentext ist (überwiegend) empfangener Text – nicht übersetzen }
                            Texte von zeichen() sind immer empfangener Text. Programmtexte (zeile ohne roh, klartext,
                            status) bleiben deutsch im Code; die englische Oberfläche übersetzt sie über lang/en_funk.json.
    ausgabe.status({ erkannt: true|false, text: "Signal erkannt", werte: ["50", "450", "18"] })
    ausgabe.bild(canvas, titel)  Bild-Funkarten: Canvas anmelden (die Oberfläche zeigt es an und bietet „Speichern“);
                            danach zeichnet der Dekoder fortlaufend hinein und ruft ausgabe.bildNeu() nach Änderungen auf.
    ausgabe.bildNeu()       Bild hat sich geändert (Anzeige auffrischen)
    ausgabe.karte(punkte)   Karten-Funkarten: [{ lat, lon, text, farbe, gross }] (ersetzt die bisherigen Punkte)
    ausgabe.senden(obj)     Befehl an den Programm-Server (nur server: true), z. B. { cmd: "digimodus", modus: "ft8" }
    ausgabe.frequenz()      eingestellte Frequenz in kHz (Ton-Nullpunkt / Dial-Frequenz)
    ausgabe.modus()         eingestellte Betriebsart ("usb", "lsb", "cw", "am", …)
*/

const FUNKARTEN = [];
function funkartRegistrieren(f) {
  if (FUNKARTEN.some(x => x.id === f.id)) return;
  FUNKARTEN.push(f);
}

// Hilfsfunktionen für Dekoder
const DSP = {
  // Goertzel-Leistung einer Frequenz in einem Block
  goertzel(x, f, rate) {
    const w = 2 * Math.PI * f / rate, c = 2 * Math.cos(w);
    let s1 = 0, s2 = 0;
    for (let i = 0; i < x.length; i++) { const s = x[i] + c * s1 - s2; s2 = s1; s1 = s; }
    return (s1 * s1 + s2 * s2 - c * s1 * s2) / (x.length * x.length);
  },
  // Locator (Maidenhead, 4 oder 6 Stellen) -> Mittelpunkt { lat, lon }
  locator(loc) {
    const l = (loc || "").toUpperCase();
    if (!/^[A-R]{2}\d{2}([A-X]{2})?$/.test(l)) return null;
    let lon = (l.charCodeAt(0) - 65) * 20 - 180, lat = (l.charCodeAt(1) - 65) * 10 - 90;
    lon += +l[2] * 2; lat += +l[3];
    if (l.length === 6) { lon += (l.charCodeAt(4) - 65) * (2 / 24) + 1 / 24; lat += (l.charCodeAt(5) - 65) * (1 / 24) + 1 / 48; }
    else { lon += 1; lat += 0.5; }
    return { lat, lon };
  },
  utc() { return new Date().toISOString().slice(11, 19); },
  // Dezimalzeichen der eingestellten Sprache: "12.5" -> "12,5" (Deutsch) bzw. "12.5" (Englisch, siehe sprache.js)
  dz(s) { s = String(s); return (typeof SPRACHE !== "undefined" && SPRACHE === "en") ? s : s.replace(".", ","); },
  // Zahlenformat für toLocaleString (sprache.js: LOC(); ohne sprache.js Deutsch)
  loc() { return typeof LOC === "function" ? LOC() : "de-DE"; },
  // Übersetzung für Texte, die nicht durch die Oberfläche übersetzt werden (sprache.js: tr(); sonst unverändert)
  tr(s) { return typeof tr === "function" ? tr(s) : s; },
};
