// Die Gestaltungsvarianten (Designs) des Weltempfängers – derzeit 27, die Anzahl ergibt sich aus der Liste DESIGNS.
// Das Aussehen steht in style.css unter body[data-design="…"], hier nur Name, Beschreibung und Wasserfall-Farben.
// kurz / kurz_en: kürzerer Name für den geschlossenen Auswahlknopf, wenn der volle Name dort nicht hineinpasst (Liste zeigt immer den vollen).
"use strict";

const DESIGNS = [
  // ---- Klassisch: gleiche Anordnung, anderes Aussehen
  { id: "profi",    gruppe: "Klassisch", name: "1 · Profi-Kommunikationsempfänger", kurz_en: "1 · Prof. com. receiver", text: "Schwarz-graues Gerät mit grün-türkiser Anzeige, wie ein moderner Kurzwellen-Kommunikationsempfänger.", palette: "kiwi" },
  { id: "roehre",   gruppe: "Klassisch", name: "2 · Klassischer Röhren-Weltempfänger", text: "Holzgehäuse, cremefarbene Skala und warm leuchtende Anzeige wie ein Röhrenradio der 1950er.", palette: "roehre" },
  { id: "marine",   gruppe: "Klassisch", name: "3 · Militär / Marine", text: "Olivgrau, Schablonenschrift, orange Anzeige – robust wie ein Funkraum-Gerät.", palette: "marine" },
  { id: "hifi70",   gruppe: "Klassisch", name: "4 · Retro 70er Hi-Fi", text: "Gebürstetes Aluminium, blau hinterleuchtete Skala, schwarze Knöpfe wie ein Tuner der 70er-Jahre.", palette: "blau" },
  { id: "glas",     gruppe: "Klassisch", name: "5 · Glas / Dark Modern", text: "Dunkle, halbtransparente Glasflächen mit Neonfarben – wie eine moderne App.", palette: "glas" },
  { id: "labor",    gruppe: "Klassisch", name: "6 · Labor-Messgerät", text: "Hellgraues Messgeräte-Gehäuse mit blauen Akzenten und LCD-Anzeige wie ein Spektrumanalysator.", palette: "labor" },
  { id: "amber",    gruppe: "Klassisch", name: "7 · Amber-Display", text: "Schwarz mit bernsteinfarbener Einfarb-Anzeige wie ein alter Computermonitor.", palette: "bernstein" },
  { id: "hell",     gruppe: "Klassisch", name: "8 · Hell / Tageslicht", text: "Helle, freundliche Oberfläche, gut bei Tageslicht und hellen Räumen.", palette: "hell" },
  { id: "kontrast", gruppe: "Klassisch", name: "9 · Hoher Kontrast / barrierearm", text: "Schwarz-Gelb, große Schrift, dicke Rahmen – besonders gut lesbar.", palette: "kontrast" },
  { id: "minimal",  gruppe: "Klassisch", name: "10 · Minimalistisch", text: "Ruhig und flach, wenig Dekor, nur das Nötigste.", palette: "grau" },
  // ---- Futuristisch: eigene Anordnung der Bedienelemente
  { id: "hud",      gruppe: "Futuristisch", frei: true, name: "11 · HUD-Cockpit", text: "Wasserfall als großes Hauptbild in der Mitte, Bänder in einer Leiste links, Anzeige und Knopf rechts, Bedienung als Leiste unten. Türkise Linien mit Eckmarken wie ein Head-up-Display.", palette: "glas" },
  { id: "orbit",    gruppe: "Futuristisch", frei: true, name: "12 · Orbit", text: "Breite Frequenzkapsel oben, darunter ein großer runder Abstimmknopf zwischen runder Signalanzeige und Tastenfeld, runde Betriebsart-Tasten. Alles mit kreisrunden Formen, Wasserfall darunter.", palette: "kiwi" },
  { id: "bruecke",  gruppe: "Futuristisch", frei: true, name: "13 · Raumschiff-Brücke", text: "Breites Frequenzband oben über die ganze Breite, Steuerpult links, Hauptbildschirm in der Mitte. Abgeschrägte Ecken, Orange und Violett.", palette: "glas" },
  { id: "cyber",    gruppe: "Futuristisch", frei: true, name: "14 · Neon-Cyberpunk", text: "Schräg gestellte Neon-Tafeln in Magenta und Gelb, großer Wasserfall links, alle Regler gestapelt rechts.", palette: "glas" },
  { id: "touch",    gruppe: "Futuristisch", frei: true, name: "15 · Touch-Konsole", text: "Große, fingerfreundliche Kacheln wie auf einem Bedien-Tablet, Wasserfall oben, Bänder als Leiste unten.", palette: "kiwi" },
  { id: "quanten",  gruppe: "Futuristisch", frei: true, name: "16 · Weißes Labor der Zukunft", text: "Strahlend weiß mit sanftem Leuchten, Wasserfall oben über die volle Breite, darunter eine flache Konsole.", palette: "hell" },
  { id: "mars",     gruppe: "Futuristisch", frei: true, name: "17 · Mars-Station", text: "Rostrot und Sand, Sechseck-Muster, zweigeteilt: links das Gerät im 2×2-Raster, rechts der Wasserfall.", palette: "roehre" },
  { id: "holo",     gruppe: "Futuristisch", frei: true, name: "18 · Hologramm", text: "Durchscheinendes Blau mit Lichtlinien, Bedientafeln leicht nach hinten gekippt und frei schwebend um den Wasserfall.", palette: "blau" },
  { id: "schiene",  gruppe: "Futuristisch", frei: true, name: "19 · Bedienschiene", text: "Alle Bedienelemente in einer schmalen senkrechten Schiene links, rechts daneben ein sehr hoher Wasserfall.", palette: "kiwi" },
  // ---- Querschnitt durch die Epochen: eigene Anordnung
  { id: "detektor", gruppe: "Epochen", frei: true, name: "20 · 1920er Detektor/Röhrenradio", text: "Schwarze Hartgummi-Frontplatte auf Holzbrett, Messingknöpfe, großes Skalenrad links, Anzeige im kleinen Fenster.", palette: "roehre" },
  { id: "truhe",    gruppe: "Epochen", frei: true, name: "21 · 1950er Musiktruhe", text: "Nussbaum, breite Glasskala mit Goldschrift oben, großes grün leuchtendes magisches Auge mit dunkel unterlegter, gut lesbarer Zeigerskala, Betriebsarten als Klaviertasten.", palette: "roehre" },
  { id: "welt70",   gruppe: "Epochen", frei: true, name: "22 · 1970er Kurzwellen-Weltempfänger", kurz: "22 · 1970er KW-Weltempfänger", text: "Schwarz-Silber, lange Reihe von Bandschaltern oben, Zeigerinstrument und große Skala.", palette: "blau" },
  { id: "scanner",  gruppe: "Epochen", frei: true, name: "23 · 1980er Scanner mit LCD", text: "Graues Kunststoffgehäuse, grünlich-graue Flüssigkristallanzeige, großes Gummi-Tastenfeld rechts.", palette: "labor" },
  { id: "pc90",     gruppe: "Epochen", frei: true, name: "24 · 1990er PC-Software", text: "Graue Fenster mit plastischen Rändern und blauen Titelleisten, alles in einzelnen Programmfenstern.", palette: "kiwi" },
  { id: "skeuo",    gruppe: "Epochen", frei: true, name: "25 · 2000er Skeuomorph", text: "Gebürstetes Metall, glänzende Glasknöpfe und Leder – Software, die echte Gegenstände nachahmt.", palette: "blau" },
  { id: "rack",     gruppe: "Epochen", frei: true, name: "26 · 19-Zoll-Rack-Profigerät", text: "Einzelne Einschübe übereinander wie in einem Geräteschrank, mit Griffen und Schrauben.", palette: "gruen" },
  { id: "handy",    gruppe: "Epochen", frei: true, name: "27 · Smartphone-App", text: "Schmale Hochformat-Ansicht wie auf einem Handy, große Anzeige oben, Bedienung darunter.", palette: "kiwi" },
];

// Farbverläufe für den Wasserfall: Liste von Stützstellen [Position 0..1, R, G, B]
const PALETTEN = {
  kiwi:      [[0, 0, 0, 0], [0.15, 10, 10, 80], [0.35, 0, 90, 200], [0.55, 0, 220, 220], [0.75, 250, 240, 0], [0.9, 255, 90, 0], [1, 255, 255, 255]],
  roehre:    [[0, 20, 10, 4], [0.3, 90, 40, 10], [0.6, 220, 120, 30], [0.85, 255, 210, 120], [1, 255, 250, 225]],
  marine:    [[0, 8, 10, 6], [0.3, 40, 55, 25], [0.6, 150, 140, 40], [0.85, 255, 140, 20], [1, 255, 240, 200]],
  blau:      [[0, 0, 4, 16], [0.3, 0, 40, 110], [0.6, 30, 140, 255], [0.85, 170, 230, 255], [1, 255, 255, 255]],
  glas:      [[0, 6, 6, 24], [0.3, 60, 20, 120], [0.55, 150, 40, 200], [0.75, 0, 220, 255], [1, 240, 255, 255]],
  labor:     [[0, 10, 20, 60], [0.3, 0, 80, 170], [0.6, 0, 200, 200], [0.85, 255, 230, 0], [1, 255, 60, 0]],
  bernstein: [[0, 0, 0, 0], [0.35, 60, 25, 0], [0.7, 255, 150, 0], [1, 255, 230, 160]],
  hell:      [[0, 250, 252, 255], [0.3, 170, 200, 240], [0.6, 40, 90, 200], [0.85, 200, 20, 60], [1, 60, 0, 20]],
  kontrast:  [[0, 0, 0, 0], [0.4, 40, 40, 0], [0.75, 255, 255, 0], [1, 255, 255, 255]],
  gruen:     [[0, 0, 0, 0], [0.4, 0, 60, 20], [0.75, 40, 255, 90], [1, 220, 255, 220]],
  grau:      [[0, 18, 18, 20], [0.5, 110, 115, 125], [0.85, 220, 225, 235], [1, 255, 255, 255]],
};

function paletteTabelle(name) {
  const p = PALETTEN[name] || PALETTEN.kiwi;
  const t = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const x = i / 255;
    let k = 0;
    while (k < p.length - 2 && x > p[k + 1][0]) k++;
    const [x0, r0, g0, b0] = p[k], [x1, r1, g1, b1] = p[k + 1];
    const f = Math.max(0, Math.min(1, (x - x0) / (x1 - x0 || 1)));
    t[i * 3] = r0 + (r1 - r0) * f;
    t[i * 3 + 1] = g0 + (g1 - g0) * f;
    t[i * 3 + 2] = b0 + (b1 - b0) * f;
  }
  return t;
}
