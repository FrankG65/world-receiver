// Klartext (Deutsch): übersetzt dekodierten Morsetext offline in verständliches Deutsch.
// Funkverkehr besteht fast nur aus Abkürzungen, Q-Gruppen, Rufzeichen und Rapporten.
// Englischer Modus (SPRACHE === "en"): gleiche Erkennung, aber englische Texte aus klartext_en.js (KLARTEXT_EN).
"use strict";

// Englische Texttabellen, wenn die Oberfläche englisch ist (wird bei jedem Aufruf neu geprüft, Umschalten zur Laufzeit)
function ktEn() { return window.SPRACHE === "en" && window.KLARTEXT_EN ? window.KLARTEXT_EN : null; }
// Text aus der englischen Tabelle (falls vorhanden), sonst der deutsche
function ktTab(tab, k, de) { const E = ktEn(); return E && E[tab] && E[tab][k] !== undefined ? E[tab][k] : de; }

// Häufige Abkürzungen im Morsefunk (überwiegend aus dem Englischen)
const ABKUERZUNGEN = {
  CQ: "Allgemeiner Anruf an alle Stationen", DE: "hier ist / von", K: "bitte kommen", KN: "bitte kommen, nur die gerufene Station",
  R: "verstanden (Roger)", RR: "verstanden", BK: "Unterbrechung / zurück an dich", AR: "Ende der Nachricht", SK: "Ende der Verbindung",
  "<SK>": "Ende der Verbindung", "<AR>": "Ende der Nachricht", "<KA>": "Spruchanfang", "<AS>": "bitte warten", "<SN>": "verstanden", "<FEHLER>": "Fehler, ich wiederhole",
  "=": "Trennzeichen (neuer Absatz)", "+": "Ende der Nachricht (AR)", "?": "Frage / bitte wiederholen", "/": "Schrägstrich (Zusatz zum Rufzeichen)",
  "73": "viele Grüße", "88": "Liebe und Küsse (Gruß an eine Funkerin)", "55": "viel Erfolg", "33": "Grüße unter Funkerinnen", "72": "viele Grüße (Kleinleistungsfunker)",
  TU: "danke", TNX: "danke", TKS: "danke", TX: "Sender / ich sende", RX: "Empfänger", FB: "ausgezeichnet (fine business)",
  GM: "guten Morgen", GA: "guten Tag (Nachmittag)", GE: "guten Abend", GN: "gute Nacht", GD: "guten Tag", GL: "viel Glück", GB: "auf Wiederhören",
  OM: "Funkfreund (alter Mann)", YL: "Funkerin (junge Dame)", XYL: "Ehefrau", OP: "Funker / Name des Funkers", NAME: "Name", NAM: "Name", CALL: "Rufzeichen / Anruf",
  ES: "und", ABT: "ungefähr", AGN: "nochmals", ALL: "alles", ANT: "Antenne", BEST: "beste", BCNU: "hoffe, dich wiederzuhören", B4: "vorher",
  CFM: "bestätigt", CL: "ich schließe die Station", CONDX: "Ausbreitungsbedingungen", CPY: "mitschreiben / aufnehmen", CUAGN: "bis zum nächsten Mal", CUL: "bis bald", CU: "wir hören uns",
  DR: "lieber", DX: "Fernverbindung / weit entfernte Station", ENUF: "genug", FER: "für", FOR: "für", FM: "von", GUD: "gut", GOOD: "gut", HI: "Lachen 😀", HPE: "hoffe",
  HR: "hier", HERE: "hier", HW: "wie (hast du mich verstanden?)", "HW?": "wie hast du mich verstanden?", INFO: "Information", LID: "schlechter Funker", MNI: "viele", MSG: "Nachricht",
  NR: "Nummer", NW: "jetzt", OB: "alter Junge (Funkfreund)", OK: "in Ordnung", OT: "alter Hase (erfahrener Funker)", PSE: "bitte", PWR: "Sendeleistung", RIG: "Funkgerät",
  RPT: "Rapport / wiederholen", SIGS: "Signale", SRI: "Entschuldigung", TEMP: "Temperatur", TEST: "Funkwettbewerb (Contest)", UR: "dein / du bist",
  VY: "sehr", WID: "mit", WX: "Wetter", WKD: "gearbeitet (Verbindung gehabt)", WRK: "arbeiten", W: "Watt", YRS: "Jahre", RST: "Rapport (Lesbarkeit, Stärke, Ton)",
  QRPP: "sehr kleine Sendeleistung", BURO: "über das QSL-Büro", DIRECT: "direkt per Post", LOTW: "Logbook of the World (Online-Bestätigung)", EQSL: "elektronische QSL-Karte",
  ZONE: "Zone", CQWW: "Weltweiter CQ-Wettbewerb", UP: "ich höre höher (Split-Betrieb)", QRL: "ist die Frequenz belegt?", "QRL?": "ist die Frequenz belegt?",
  NIL: "nichts", TIL: "bis", AS: "bitte warten", AGE: "Alter", ADR: "Adresse", BTU: "zurück zu dir", CUD: "könnte", WUD: "würde", SN: "bald", SUM: "etwas", TMW: "morgen",
  "599": "Rapport 599: perfekt lesbar, sehr stark, reiner Ton", "5NN": "Rapport 599: perfekt lesbar, sehr stark, reiner Ton (Kurzform)",
};

// Kurznamen bekannter Funkwettbewerbe (stehen oft hinter „CQ“ oder „TEST“, z. B. „CQ CWT“, „TEST WAE“)
const WETTBEWERBE = {
  CWT: "CWops-Kurzwettbewerb (CW Test, jede Woche)", SST: "Wettbewerb für langsames Morsen (Slow Speed Test)",
  MST: "Wettbewerb für mittleres Morsetempo (Medium Speed Test)", WPX: "Weltweiter Präfix-Wettbewerb (CQ WPX)",
  IARU: "Wettbewerb der Internationalen Amateurfunk-Union (IARU)", ARRL: "Wettbewerb des US-Amateurfunkverbands ARRL",
  RDXC: "Russischer DX-Wettbewerb", WAE: "Wettbewerb „Worked All Europe“", WAG: "Wettbewerb „Worked All Germany“ (DARC)",
  PACC: "Niederländischer PACC-Wettbewerb", OKDX: "Tschechischer DX-Wettbewerb", YODX: "Rumänischer DX-Wettbewerb",
  LZDX: "Bulgarischer DX-Wettbewerb", SPDX: "Polnischer DX-Wettbewerb", HADX: "Ungarischer DX-Wettbewerb",
  UBA: "Wettbewerb des belgischen Amateurfunkverbands UBA", AGCW: "Wettbewerb der Arbeitsgemeinschaft Telegrafie (AGCW)",
  HSC: "Wettbewerb des High Speed Clubs", NAQP: "Nordamerikanische QSO-Party", SKCC: "Treffen der Straight Key Century Club-Mitglieder (Handtaste)",
  EUHFC: "Europäische KW-Meisterschaft",
};

// Q-Gruppen: Bedeutung als Aussage; mit „?“ als Frage
const QGRUPPEN = {
  QRA: ["Der Name meiner Station ist …", "Wie heißt deine Station?"], QRB: ["Die Entfernung beträgt …", "Wie weit sind wir entfernt?"],
  QRG: ["Deine genaue Frequenz ist …", "Wie ist meine genaue Frequenz?"], QRH: ["Deine Frequenz schwankt", "Schwankt meine Frequenz?"],
  QRI: ["Dein Ton ist …", "Wie ist mein Ton?"], QRK: ["Die Lesbarkeit deiner Signale ist …", "Wie gut kannst du mich lesen?"],
  QRL: ["Ich bin beschäftigt / Frequenz belegt", "Ist die Frequenz belegt?"], QRM: ["Ich werde durch andere Sender gestört", "Wirst du durch andere Sender gestört?"],
  QRN: ["Ich habe atmosphärische Störungen", "Hast du atmosphärische Störungen?"], QRO: ["Erhöhe die Sendeleistung", "Soll ich die Leistung erhöhen?"],
  QRP: ["Verringere die Leistung / ich sende mit kleiner Leistung", "Soll ich die Leistung verringern?"], QRQ: ["Gib schneller", "Soll ich schneller geben?"],
  QRS: ["Gib langsamer", "Soll ich langsamer geben?"], QRT: ["Ich stelle den Funkbetrieb ein", "Soll ich den Betrieb einstellen?"],
  QRU: ["Ich habe nichts mehr für dich", "Hast du noch etwas für mich?"], QRV: ["Ich bin bereit", "Bist du bereit?"],
  QRX: ["Bitte warten, ich rufe dich wieder", "Wann rufst du mich wieder?"], QRZ: ["Du wirst gerufen von …", "Wer ruft mich?"],
  QSA: ["Deine Signalstärke ist …", "Wie stark sind meine Signale?"], QSB: ["Deine Signale schwanken (Schwund)", "Schwanken meine Signale?"],
  QSD: ["Deine Tastung ist fehlerhaft", "Ist meine Tastung fehlerhaft?"], QSK: ["Ich kann zwischen meinen Zeichen hören", "Kannst du zwischen deinen Zeichen hören?"],
  QSL: ["Ich bestätige den Empfang / Bestätigungskarte", "Kannst du den Empfang bestätigen?"], QSO: ["Funkverbindung", "Kannst du mit … verbinden?"],
  QSP: ["Ich leite die Nachricht weiter", "Kannst du eine Nachricht weiterleiten?"], QSY: ["Ich wechsle die Frequenz", "Soll ich die Frequenz wechseln?"],
  QSX: ["Ich höre auf Frequenz …", "Auf welcher Frequenz hörst du?"], QTC: ["Ich habe Nachrichten für dich", "Hast du Nachrichten für mich?"],
  QTH: ["Mein Standort ist …", "Wo ist dein Standort?"], QTR: ["Die genaue Uhrzeit ist …", "Wie spät ist es?"], QRR: ["Ich bin bereit für automatischen Betrieb", "Bist du bereit für automatischen Betrieb?"],
  QSS: ["Ich verwende die Arbeitsfrequenz …", "Welche Arbeitsfrequenz verwendest du?"], QSV: ["Sende eine Reihe V zum Abstimmen", "Soll ich eine Reihe V senden?"],
  QSZ: ["Gib jedes Wort zweimal", "Soll ich jedes Wort zweimal geben?"], QTA: ["Streiche die Nachricht Nr. …", "Soll ich die Nachricht streichen?"],
  QTX: ["Ich bleibe empfangsbereit", "Bleibst du empfangsbereit?"], QUA: ["Hier sind Nachrichten von …", "Hast du Nachrichten von …?"],
};

// Erweitertes Wörterbuch aus Internetquellen einmischen (eigene Einträge haben Vorrang)
if (typeof WOERTERBUCH !== "undefined") {
  for (const [k, v] of Object.entries(WOERTERBUCH.abkuerzungen || {})) if (!(k in ABKUERZUNGEN)) ABKUERZUNGEN[k] = v;
  for (const [k, v] of Object.entries(WOERTERBUCH.prosigns || {})) { if (!(("<" + k + ">") in ABKUERZUNGEN)) ABKUERZUNGEN["<" + k + ">"] = v; if (!(k in ABKUERZUNGEN)) ABKUERZUNGEN[k] = v; }
  for (const [k, v] of Object.entries(WOERTERBUCH.qgruppen || {})) if (!(k in QGRUPPEN) && Array.isArray(v)) QGRUPPEN[k] = v;
}

// Rufzeichen-Präfixe (Auswahl, längste Übereinstimmung gewinnt)
const PRAEFIXE = [
  ["DA", "Deutschland"], ["DB", "Deutschland"], ["DC", "Deutschland"], ["DD", "Deutschland"], ["DE", "Deutschland"], ["DF", "Deutschland"], ["DG", "Deutschland"],
  ["DH", "Deutschland"], ["DJ", "Deutschland"], ["DK", "Deutschland"], ["DL", "Deutschland"], ["DM", "Deutschland"], ["DN", "Deutschland"], ["DO", "Deutschland"],
  ["DP", "Deutschland"], ["DQ", "Deutschland"], ["DR", "Deutschland"], ["OE", "Österreich"], ["HB0", "Liechtenstein"], ["HB", "Schweiz"],
  ["F", "Frankreich"], ["TM", "Frankreich"], ["G", "England"], ["M", "England"], ["2E", "England"], ["GM", "Schottland"], ["MM", "Schottland"], ["GW", "Wales"], ["MW", "Wales"],
  ["GI", "Nordirland"], ["MI", "Nordirland"], ["GD", "Isle of Man"], ["GJ", "Jersey"], ["GU", "Guernsey"], ["EI", "Irland"], ["EJ", "Irland"],
  ["PA", "Niederlande"], ["PB", "Niederlande"], ["PC", "Niederlande"], ["PD", "Niederlande"], ["PE", "Niederlande"], ["PF", "Niederlande"], ["PG", "Niederlande"], ["PH", "Niederlande"], ["PI", "Niederlande"],
  ["ON", "Belgien"], ["OO", "Belgien"], ["OP", "Belgien"], ["OQ", "Belgien"], ["OR", "Belgien"], ["OS", "Belgien"], ["OT", "Belgien"], ["LX", "Luxemburg"],
  ["OZ", "Dänemark"], ["5P", "Dänemark"], ["5Q", "Dänemark"], ["OY", "Färöer"], ["OX", "Grönland"],
  ["LA", "Norwegen"], ["LB", "Norwegen"], ["LC", "Norwegen"], ["LD", "Norwegen"], ["LE", "Norwegen"], ["LF", "Norwegen"], ["LG", "Norwegen"], ["LH", "Norwegen"], ["LI", "Norwegen"],
  ["LJ", "Norwegen"], ["LK", "Norwegen"], ["LL", "Norwegen"], ["LM", "Norwegen"], ["LN", "Norwegen"], ["JW", "Spitzbergen"], ["JX", "Jan Mayen"],
  ["SA", "Schweden"], ["SB", "Schweden"], ["SC", "Schweden"], ["SD", "Schweden"], ["SE", "Schweden"], ["SF", "Schweden"], ["SG", "Schweden"], ["SH", "Schweden"], ["SI", "Schweden"],
  ["SJ", "Schweden"], ["SK", "Schweden"], ["SL", "Schweden"], ["SM", "Schweden"], ["7S", "Schweden"], ["8S", "Schweden"],
  ["OH0", "Åland (Finnland)"], ["OJ0", "Märket-Riff"], ["OH", "Finnland"], ["OF", "Finnland"], ["OG", "Finnland"], ["OI", "Finnland"],
  ["ES", "Estland"], ["YL", "Lettland"], ["LY", "Litauen"], ["SP", "Polen"], ["SN", "Polen"], ["SO", "Polen"], ["SQ", "Polen"], ["SR", "Polen"], ["3Z", "Polen"], ["HF", "Polen"],
  ["OK", "Tschechien"], ["OL", "Tschechien"], ["OM", "Slowakei"], ["HA", "Ungarn"], ["HG", "Ungarn"], ["S5", "Slowenien"], ["9A", "Kroatien"], ["E7", "Bosnien-Herzegowina"],
  ["YT", "Serbien"], ["YU", "Serbien"], ["4O", "Montenegro"], ["Z3", "Nordmazedonien"], ["ZA", "Albanien"], ["SV", "Griechenland"], ["SW", "Griechenland"], ["SX", "Griechenland"],
  ["SY", "Griechenland"], ["SZ", "Griechenland"], ["J4", "Griechenland"], ["SV9", "Kreta"], ["LZ", "Bulgarien"], ["YO", "Rumänien"], ["YP", "Rumänien"], ["YQ", "Rumänien"], ["YR", "Rumänien"],
  ["ER", "Moldau"], ["UR", "Ukraine"], ["US", "Ukraine"], ["UT", "Ukraine"], ["UU", "Ukraine"], ["UV", "Ukraine"], ["UW", "Ukraine"], ["UX", "Ukraine"], ["UY", "Ukraine"], ["UZ", "Ukraine"],
  ["EM", "Ukraine"], ["EN", "Ukraine"], ["EO", "Ukraine"], ["EU", "Belarus"], ["EV", "Belarus"], ["EW", "Belarus"],
  ["R", "Russland"], ["UA", "Russland"], ["UB", "Russland"], ["UC", "Russland"], ["UD", "Russland"], ["UE", "Russland"], ["UF", "Russland"], ["UG", "Russland"], ["UH", "Russland"], ["UI", "Russland"],
  ["I", "Italien"], ["IS0", "Sardinien (Italien)"], ["IT9", "Sizilien (Italien)"], ["EA6", "Balearen (Spanien)"], ["EA8", "Kanarische Inseln (Spanien)"], ["EA9", "Ceuta/Melilla (Spanien)"],
  ["EA", "Spanien"], ["EB", "Spanien"], ["EC", "Spanien"], ["ED", "Spanien"], ["EE", "Spanien"], ["EF", "Spanien"], ["EG", "Spanien"], ["EH", "Spanien"],
  ["CT3", "Madeira (Portugal)"], ["CU", "Azoren (Portugal)"], ["CT", "Portugal"], ["CS", "Portugal"], ["CR", "Portugal"], ["9H", "Malta"], ["5B", "Zypern"], ["C4", "Zypern"], ["H2", "Zypern"],
  ["TA", "Türkei"], ["TB", "Türkei"], ["TC", "Türkei"], ["YM", "Türkei"], ["4X", "Israel"], ["4Z", "Israel"], ["TF", "Island"], ["C3", "Andorra"], ["3A", "Monaco"], ["T7", "San Marino"],
  ["HV", "Vatikan"], ["ZB", "Gibraltar"], ["4L", "Georgien"], ["EK", "Armenien"], ["4J", "Aserbaidschan"], ["4K", "Aserbaidschan"], ["UN", "Kasachstan"], ["UP", "Kasachstan"], ["UQ", "Kasachstan"],
  ["KH6", "Hawaii (USA)"], ["KL7", "Alaska (USA)"], ["KP4", "Puerto Rico (USA)"], ["K", "USA"], ["N", "USA"], ["W", "USA"], ["AA", "USA"], ["AB", "USA"], ["AC", "USA"], ["AD", "USA"], ["AE", "USA"],
  ["AF", "USA"], ["AG", "USA"], ["AI", "USA"], ["AJ", "USA"], ["AK", "USA"], ["AL", "Alaska (USA)"],
  ["VE", "Kanada"], ["VA", "Kanada"], ["VO", "Kanada (Neufundland/Labrador)"], ["VY", "Kanada"], ["CY", "Kanada"], ["XE", "Mexiko"], ["XA", "Mexiko"], ["4A", "Mexiko"],
  ["PY", "Brasilien"], ["PP", "Brasilien"], ["PQ", "Brasilien"], ["PR", "Brasilien"], ["PS", "Brasilien"], ["PT", "Brasilien"], ["PU", "Brasilien"], ["PV", "Brasilien"], ["PW", "Brasilien"],
  ["ZV", "Brasilien"], ["ZW", "Brasilien"], ["ZX", "Brasilien"], ["ZY", "Brasilien"], ["ZZ", "Brasilien"], ["LU", "Argentinien"], ["LW", "Argentinien"], ["LO", "Argentinien"], ["AY", "Argentinien"],
  ["CE", "Chile"], ["CA", "Chile"], ["CB", "Chile"], ["XQ", "Chile"], ["CX", "Uruguay"], ["ZP", "Paraguay"], ["OA", "Peru"], ["HC", "Ecuador"], ["HK", "Kolumbien"], ["YV", "Venezuela"],
  ["CO", "Kuba"], ["CM", "Kuba"], ["CL", "Kuba"], ["HI", "Dominikanische Republik"], ["TI", "Costa Rica"], ["HP", "Panama"], ["6Y", "Jamaika"], ["J3", "Grenada"], ["8P", "Barbados"],
  ["JA", "Japan"], ["JE", "Japan"], ["JF", "Japan"], ["JG", "Japan"], ["JH", "Japan"], ["JI", "Japan"], ["JJ", "Japan"], ["JK", "Japan"], ["JL", "Japan"], ["JM", "Japan"], ["JN", "Japan"],
  ["JO", "Japan"], ["JP", "Japan"], ["JQ", "Japan"], ["JR", "Japan"], ["JS", "Japan"], ["7J", "Japan"], ["7K", "Japan"], ["7L", "Japan"], ["7M", "Japan"], ["7N", "Japan"], ["8J", "Japan"],
  ["BA", "China"], ["BD", "China"], ["BG", "China"], ["BH", "China"], ["BI", "China"], ["BY", "China"], ["BV", "Taiwan"], ["BX", "Taiwan"], ["BU", "Taiwan"], ["HL", "Südkorea"], ["DS", "Südkorea"],
  ["6K", "Südkorea"], ["6L", "Südkorea"], ["P5", "Nordkorea"], ["VU", "Indien"], ["AP", "Pakistan"], ["4S", "Sri Lanka"], ["9N", "Nepal"], ["S2", "Bangladesch"], ["HS", "Thailand"], ["E2", "Thailand"],
  ["XV", "Vietnam"], ["3W", "Vietnam"], ["9M2", "Malaysia (West)"], ["9M6", "Malaysia (Ost)"], ["9M8", "Malaysia (Ost)"], ["9V", "Singapur"], ["YB", "Indonesien"], ["YC", "Indonesien"],
  ["YD", "Indonesien"], ["YE", "Indonesien"], ["YF", "Indonesien"], ["YG", "Indonesien"], ["YH", "Indonesien"], ["DU", "Philippinen"], ["DV", "Philippinen"], ["DW", "Philippinen"], ["DX", "Philippinen"],
  ["DY", "Philippinen"], ["DZ", "Philippinen"], ["4F", "Philippinen"], ["VK", "Australien"], ["AX", "Australien"], ["ZL", "Neuseeland"], ["ZM", "Neuseeland"], ["KH2", "Guam (USA)"], ["FK", "Neukaledonien"],
  ["ZS", "Südafrika"], ["ZR", "Südafrika"], ["ZT", "Südafrika"], ["ZU", "Südafrika"], ["SU", "Ägypten"], ["CN", "Marokko"], ["7X", "Algerien"], ["3V", "Tunesien"], ["5A", "Libyen"], ["ST", "Sudan"],
  ["ET", "Äthiopien"], ["5Z", "Kenia"], ["5H", "Tansania"], ["5X", "Uganda"], ["9J", "Sambia"], ["Z2", "Simbabwe"], ["A2", "Botswana"], ["V5", "Namibia"], ["5N", "Nigeria"], ["9G", "Ghana"],
  ["6W", "Senegal"], ["TU", "Elfenbeinküste"], ["TR", "Gabun"], ["TJ", "Kamerun"], ["D2", "Angola"], ["C9", "Mosambik"], ["5R", "Madagaskar"], ["3B8", "Mauritius"], ["FR", "Réunion (Frankreich)"],
  ["7Z", "Saudi-Arabien"], ["HZ", "Saudi-Arabien"], ["A6", "Vereinigte Arabische Emirate"], ["A7", "Katar"], ["A9", "Bahrain"], ["9K", "Kuwait"], ["A4", "Oman"], ["EP", "Iran"], ["EQ", "Iran"],
  ["YI", "Irak"], ["YK", "Syrien"], ["OD", "Libanon"], ["JY", "Jordanien"], ["EX", "Kirgisistan"], ["EY", "Tadschikistan"], ["EZ", "Turkmenistan"], ["UK", "Usbekistan"], ["JT", "Mongolei"],
].sort((a, b) => b[0].length - a[0].length);

const RUSSLAND_ASIEN = /^(R[A-Z]?|U[A-I])[089]/;

// Vollständige Präfixtabelle (country-files.com cty.dat), vom Server geladen
let CTY = null;
fetch("/api/praefixe").then(r => r.json()).then(j => { if (j.praefixe && Object.keys(j.praefixe).length) CTY = j; }).catch(() => {});

function landVonRufzeichen(rz) {
  const l = landVonRufzeichenDe(rz);
  return l ? ktTab("laender", l, l) : l;
}

function landVonRufzeichenDe(rz) {
  if (CTY) {
    const teile = rz.split("/");
    if (CTY.rufzeichen[rz]) return CTY.rufzeichen[rz];
    // „Land/Rufzeichen“ (z. B. EA8/DK0TE): kürzerer Teil vor dem Schrägstrich ist das Gastland
    const kandidaten = teile.length > 1 && teile[0].length < teile[1].length ? [teile[0], teile[1]] : [teile[0]];
    for (const t of kandidaten) {
      if (CTY.rufzeichen[t]) return CTY.rufzeichen[t];
      for (let n = t.length; n > 0; n--) { const l = CTY.praefixe[t.slice(0, n)]; if (l) return l; }
    }
  }
  return landVonRufzeichenIntern(rz);
}

function landVonRufzeichenIntern(rz) {
  const basis = rz.split("/").sort((a, b) => b.length - a.length)[0];
  // „Land/Rufzeichen“ (z. B. EA8/DL1ABC) hat Vorrang
  const teile = rz.split("/");
  for (const t of [teile[0], basis]) {
    if (!t) continue;
    if (RUSSLAND_ASIEN.test(t)) return "Russland (asiatischer Teil)";
    for (const [p, land] of PRAEFIXE) if (t.startsWith(p)) return land;
  }
  return null;
}

// Häufige Vornamen (im Funkbetrieb nach „NAME“/„OP“ üblich) und Klartextwörter
const NAMEN = new Set("ANDY ANDREAS ALEX ALBERT ALFRED BERND BERT BOB BILL BRUNO CARL CHARLY CHRIS DAN DANIEL DAVE DAVID DIETER DON ED EDDY ERIC ERWIN PETER FRANZ FRED FRITZ GARY GEORG GEORGE GERD GERHARD GUENTER GUY HANS HARRY HEINZ HELMUT HERBERT HORST IAN IGOR IVAN JAN JIM JOE JOHN JOSE JUAN JUERGEN KARL KLAUS KURT LARS LEO LUC LUIS MANFRED MARC MARIO MARK MARTIN MAX MICHAEL MIKE NICK NICO OLAF OLEG OTTO PAUL PETER PETE PHIL RALF RAY RICH RICK ROB ROBERT ROLF RON SAM SERGEJ SERGEI STEFAN STEVE THOMAS TOM TONY UWE VLAD VALERY VIKTOR WALTER WERNER WILLI WOLF WOLFGANG YURI".split(" "));
const WOERTER = new Set("THE AND FOR YOU YOUR NAME QTH RIG ANT HERE THERE THANKS THANK GOOD NIGHT MORNING EVENING DAY WEATHER SUNNY CLOUDY RAIN SNOW COLD WARM HOT WIND TEMP WATTS WATT DIPOLE YAGI VERTICAL LOOP WIRE BEAM STATION CALL CALLS COPY SOLID SIGNAL SIGNALS REPORT POWER LOW HIGH NICE MEET AGAIN SOON BEST WISHES HAPPY MERRY CHRISTMAS NEW YEAR CONTEST TEST NEAR CITY HAM RADIO HOME OLD RETIRED WORKING WORK FROM WITH ALSO VERY MUCH SORRY PLEASE BAND BANDS CONDITIONS CONDX NOISE QRM QSB PROPAGATION LONDON BERLIN PARIS MOSCOW MOSKVA ROMA ROME WIEN VIENNA MADRID PRAHA PRAGUE WARSZAWA BUDAPEST HELSINKI STOCKHOLM OSLO KOBENHAVN AMSTERDAM BRUSSEL ZURICH BERN MUNICH MUENCHEN HAMBURG KOELN FRANKFURT STUTTGART".split(" "));

// Aussprechbar? (echtes Wort) – grobe Prüfung über Vokalanteil und Konsonantenfolgen
function aussprechbar(w) {
  if (!/^[A-Z]{4,}$/.test(w)) return false;
  const v = (w.match(/[AEIOUY]/g) || []).length / w.length;
  return v >= 0.25 && v <= 0.65 && !/[^AEIOUY]{4,}/.test(w) && !/(.)\1\1/.test(w);
}

// Gekürzte Zahlen in Rapporten: N = 9, T = 0, A = 1, U = 2, V = 3, E = 5
const KURZZAHL = { N: "9", T: "0", A: "1", U: "2", V: "3", E: "5" };
function rapport(w) {
  if (!/^[1-5][1-9NAUVE][1-9NAUVE]$/.test(w)) return null;
  const z = w.replace(/[NTAUVE]/g, c => KURZZAHL[c]);
  if (!/^[1-5][1-9][1-9]$/.test(z)) return null;
  if (ktEn()) {
    const R = ["", "unreadable", "barely readable", "readable with difficulty", "readable with almost no difficulty", "perfectly readable"][+z[0]];
    const S = ["", "faint, barely perceptible", "very weak", "weak", "fair", "fairly good", "good", "moderately strong", "strong", "very strong"][+z[1]];
    const T = +z[2] >= 9 ? "pure tone" : +z[2] >= 7 ? "nearly pure tone" : "rough tone";
    return `report ${z}: ${R}, ${S}, ${T}`;
  }
  const R = ["", "unlesbar", "kaum lesbar", "mit Mühe lesbar", "fast ohne Mühe lesbar", "perfekt lesbar"][+z[0]];
  const S = ["", "kaum hörbar", "sehr schwach", "schwach", "ziemlich schwach", "mittel", "gut", "ziemlich stark", "stark", "sehr stark"][+z[1]];
  const T = +z[2] >= 9 ? "reiner Ton" : +z[2] >= 7 ? "fast reiner Ton" : "unsauberer Ton";
  return `Rapport ${z}: ${R}, ${S}, ${T}`;
}

const RUFZEICHEN = /^(?:[A-Z0-9]{1,4}\/)?(?:[A-Z]{1,2}|[0-9][A-Z]|[A-Z][0-9])[0-9][A-Z0-9]*[A-Z](?:\/[A-Z0-9]{1,4})?$/;

// Nächstes gültiges Morsezeichen zu einem ungültigen Muster (eine Abweichung)
function vorschlag(code) {
  const c = code.replace(/·/g, ".").replace(/−/g, "-");
  const treffer = [];
  for (const k in MORSE) {
    if (Math.abs(k.length - c.length) > 1) continue;
    let d;
    if (k.length === c.length) { d = 0; for (let i = 0; i < k.length; i++) if (k[i] !== c[i]) d++; }
    else { const [kurz, lang] = k.length < c.length ? [k, c] : [c, k]; d = 1; let ok = false;
      for (let i = 0; i < lang.length; i++) if (lang.slice(0, i) + lang.slice(i + 1) === kurz) ok = true; if (!ok) d = 9; }
    if (d === 1) treffer.push(MORSE[k]);
  }
  return treffer.slice(0, 4);
}

// ---------------------------------------------------------------- weitere Quellen (werden beim Start geladen)
// EN_DE: Ding-Wörterbuch (TU Chemnitz) für die 15 000 häufigsten englischen Wörter, DE_WOERTER: häufige deutsche Wörter.
// KENNUNGEN: Kennungen auf der eingestellten Frequenz (Funkfeuer, Baken, Sendeplan), vom Server je Frequenz geliefert.
let EN_RANG = null;
// Feste Übersetzungen häufiger Funkverkehrs-Wörter (gehen dem allgemeinen Wörterbuch vor)
const EN_FEST = {
  IS: "ist", ARE: "sind", THE: "der/die/das", AND: "und", ANTENNA: "Antenne", WIRE: "Draht(antenne)", WEATHER: "Wetter",
  NICE: "schön, nett", FINE: "gut, schön", GOOD: "gut", VERY: "sehr", MANY: "viele", MUCH: "viel", MY: "mein", YOUR: "dein",
  YOU: "du", ME: "mich, mir", HERE: "hier", THERE: "dort", NOW: "jetzt", TODAY: "heute", TONIGHT: "heute Nacht",
  TOMORROW: "morgen", AGAIN: "wieder, nochmal", SOON: "bald", HOPE: "hoffe(n)", WISH: "wünsche(n)", LUCK: "Glück",
  SIGNAL: "Signal", SIGNALS: "Signale", STRONG: "stark", WEAK: "schwach", LOUD: "laut", CLEAR: "klar", COPY: "verstanden / mitschreiben",
  POWER: "Leistung", OUTPUT: "Ausgangsleistung", DIPOLE: "Dipol(antenne)", VERTICAL: "Vertikalantenne", BEAM: "Richtantenne",
  YAGI: "Yagi-Richtantenne", LOOP: "Rahmen-/Schleifenantenne", STATION: "Funkstation", RADIO: "Funk, Radio", OLD: "alt",
  YEARS: "Jahre", AGE: "Alter", JOB: "Beruf", RETIRED: "im Ruhestand", WORKING: "arbeite(nd)", WORK: "Arbeit / arbeiten",
  SUNNY: "sonnig", CLOUDY: "bewölkt", RAIN: "Regen", SNOW: "Schnee", COLD: "kalt", WARM: "warm", HOT: "heiß", WIND: "Wind",
  FOG: "Nebel", DEG: "Grad", DEGREES: "Grad", BAND: "Band (Frequenzbereich)", CONDITIONS: "Ausbreitungsbedingungen",
  NOISE: "Störgeräusch, Rauschen", TO: "zu, nach", FROM: "von, aus", WITH: "mit", FOR: "für", OF: "von", IN: "in", ON: "auf, an",
  AT: "bei, um", NOT: "nicht", NO: "nein", YES: "ja", OK: "in Ordnung", ALL: "alle", BEST: "beste", HAPPY: "frohes, glücklich",
  MERRY: "fröhliche", CHRISTMAS: "Weihnachten", NEW: "neu", YEAR: "Jahr", MEET: "treffen", NEXT: "nächste(s)", TIME: "Zeit, Mal",
  CALL: "Rufzeichen / rufen", NAME: "Name", HAM: "Funkamateur", RIG: "Funkgerät", KEY: "Morsetaste", PADDLE: "Morsetaste (Paddle)",
  BUG: "halbautomatische Morsetaste", CONTEST: "Funkwettbewerb", LOG: "Logbuch", CARD: "(QSL-)Karte", BUREAU: "QSL-Büro",
  DIRECT: "direkt (per Post)", EMAIL: "E-Mail", SORRY: "Entschuldigung", PLEASE: "bitte", THANKS: "danke", THANK: "danke",
  GREAT: "großartig", NIGHT: "Nacht", MORNING: "Morgen", EVENING: "Abend", DAY: "Tag", WEEK: "Woche", HOME: "Zuhause",
};
function englisch(w) {
  if (EN_FEST[w]) return EN_FEST[w];
  const d = window.EN_DE;
  if (!d || !d[w]) return null;
  if (!EN_RANG) { EN_RANG = new Map(); Object.keys(d).forEach((k, i) => EN_RANG.set(k, i)); }
  // sehr kurze Wörter nur, wenn sie sehr häufig sind (sonst zu viele Zufallstreffer bei Lesefehlern)
  if (w.length <= 2 && EN_RANG.get(w) > 150) return null;
  if (w.length === 3 && EN_RANG.get(w) > 4000) return null;
  return d[w].split("; ").slice(0, 2).join("; ");
}

// Morse-Ähnlichkeit: Lesefehler entstehen meist, weil eine Zeichengrenze verrutscht (z. B. „TKS“ statt „TNX“ hat andere
// Grenzen) oder ein Punkt als Strich gelesen wird. Gesucht wird ein bekanntes Wort mit gleicher Punkt-Strich-Folge
// bzw. mit genau einer Abweichung. Nur eindeutige Treffer werden angezeigt.
let AEHNLICH_INDEX = null;
const ZU_MORSE = {};
function morseFolge(w) {
  if (!Object.keys(ZU_MORSE).length && typeof MORSE !== "undefined") for (const [code, z] of Object.entries(MORSE)) if (z.length === 1 && !(z in ZU_MORSE)) ZU_MORSE[z] = code;
  let s = "";
  for (const c of w) { const m = ZU_MORSE[c]; if (!m) return null; s += m; }
  return s;
}
function aehnlichIndex() {
  if (AEHNLICH_INDEX) return AEHNLICH_INDEX;
  const idx = new Map();
  const dazu = (w) => { if (!/^[A-Z0-9]{2,}$/.test(w)) return; const f = morseFolge(w); if (f && !idx.has(f)) idx.set(f, w); };
  // nur der Kernwortschatz des Funkverkehrs (je größer die Liste, desto mehr Zufallstreffer)
  Object.keys(ABKUERZUNGEN).filter(k => k.length >= 3).forEach(dazu); Object.keys(QGRUPPEN).forEach(dazu);
  Object.keys(EN_FEST).filter(k => k.length >= 4).forEach(dazu);
  AEHNLICH_INDEX = idx;
  return idx;
}
function morseAehnlich(w) {
  if (w.length < 2 || !/^[A-Z0-9]+$/.test(w)) return null;
  const f = morseFolge(w);
  if (!f || f.length < 8 || w.length < 3) return null;
  const idx = aehnlichIndex();
  const passt = k => k && k !== w && Math.abs(k.length - w.length) <= 1;
  const erklaere = (k, grund) => {
    const e = wortErklaeren(k, true);
    if (!e || ["lesefehler", "wort", "stoer"].includes(e.art)) return null;
    return { art: "vermutet", text: ktEn() ? `perhaps “${k}” (${grund}): ${e.text}` : `vielleicht „${k}“ (${grund}): ${e.text}`, vermutet: k };
  };
  const gleich = idx.get(f);
  if (passt(gleich)) return erklaere(gleich, ktEn() ? "same dot-dash sequence, character boundaries shifted" : "gleiche Punkt-Strich-Folge, Zeichengrenzen verrutscht");
  if (f.length < 10) return null;
  const treffer = new Set();
  for (let i = 0; i < f.length; i++) {
    const k = idx.get(f.slice(0, i) + (f[i] === "." ? "-" : ".") + f.slice(i + 1));
    if (passt(k)) treffer.add(k);
  }
  if (treffer.size === 1) return erklaere([...treffer][0], ktEn() ? "one dot/dash different" : "ein Punkt/Strich anders");
  return null;
}

function wortErklaeren(w, ohneAehnlich) {
  if (!w) return null;
  const E = ktEn();   // null = deutsche Texte
  const um = w.match(/^\[([·−]+)\]$/);
  if (um) {
    const v = vorschlag(um[1]);
    return { art: "stoer", text: E ? `invalid sequence ${um[1]} – probably interference${v.length ? "; perhaps meant: " + v.join(", ") : ""}`
      : `ungültige Zeichenfolge ${um[1]} – vermutlich Störung${v.length ? "; gemeint war vielleicht: " + v.join(", ") : ""}` };
  }
  if (/^[ETI]{1,4}$/.test(w) && !["TEST", "TT"].includes(w) && w !== "I")
    return { art: "stoer", text: E ? "illegible / interference" : "unleserlich / Störung" };
  // Kennung eines Senders auf genau dieser Frequenz (Funkfeuer, Bake, Sendeplan) – stärkster Hinweis
  if (window.KENNUNGEN && window.KENNUNGEN[w]) return { art: "kennung", text: E ? E.kennung(window.KENNUNGEN[w]) : window.KENNUNGEN[w] };
  if (ABKUERZUNGEN[w]) return { art: "abk", text: ktTab("abk", w, ABKUERZUNGEN[w]) };
  if (WETTBEWERBE[w]) return { art: "abk", text: E ? "Contest: " + ktTab("wettbewerbe", w, WETTBEWERBE[w]) : "Funkwettbewerb: " + WETTBEWERBE[w] };
  const q = w.match(/^(Q[A-Z]{2})(\?)?$/);
  if (q && QGRUPPEN[q[1]]) { const t = ktTab("q", q[1], QGRUPPEN[q[1]]); return { art: "q", text: q[2] ? t[1] : t[0] }; }
  const rp = rapport(w);
  if (rp) return { art: "zahl", text: rp };
  if (RUFZEICHEN.test(w) && /\d/.test(w)) {
    const land = landVonRufzeichen(w);
    let zus = "";
    if (E) {
      if (/\/P$/.test(w)) zus = ", portable"; else if (/\/M$/.test(w)) zus = ", mobile (in a vehicle)";
      else if (/\/MM$/.test(w)) zus = ", maritime mobile (at sea)"; else if (/\/QRP$/.test(w)) zus = ", low power";
      return { art: "ruf", text: land ? `radio amateur from ${land}${zus}` : `callsign${zus}` };
    }
    if (/\/P$/.test(w)) zus = ", tragbar (portabel)"; else if (/\/M$/.test(w)) zus = ", im Fahrzeug (mobil)";
    else if (/\/MM$/.test(w)) zus = ", auf See (maritim mobil)"; else if (/\/QRP$/.test(w)) zus = ", mit kleiner Leistung";
    return { art: "ruf", text: land ? `Funkamateur aus ${land}${zus}` : `Rufzeichen${zus}` };
  }
  if (/^\d+$/.test(w)) {
    const n = +w;
    if (w.length === 4 && n <= 2359 && n % 100 < 60)
      return { art: "zahl", text: E ? `number ${w} (possibly time ${w.slice(0, 2)}:${w.slice(2)} UTC)` : `Zahl ${w} (evtl. Uhrzeit ${w.slice(0, 2)}:${w.slice(2)} UTC)` };
    return { art: "zahl", text: E ? `number ${w}` : `Zahl ${w}` };
  }
  const wa = w.match(/^(\d+)W$/);
  if (wa) return { art: "zahl", text: E ? `${wa[1]} watts output power` : `${wa[1]} Watt Sendeleistung` };
  if (/^[A-R]{2}\d{2}([A-X]{2})?$/.test(w)) return { art: "zahl", text: E ? "locator (Maidenhead grid square)" : "Locator (Standort-Planquadrat)" };
  if (NAMEN.has(w)) return { art: "abk", text: E ? "first name (e.g. the operator's)" : "Vorname (z. B. des Funkers)" };
  const en = englisch(w);
  // Im englischen Modus wird ein englisches Wort nicht übersetzt: Funkjargon kurz erklärt, sonst das Wort selbst
  if (en) {
    if (!E) return { art: "uebersetzt", text: `englisch „${w.toLowerCase()}“ = ${en}` };
    // Ortsnamen (z. B. BERLIN) groß geschrieben, sonst das Wort in Kleinbuchstaben
    const gross = w[0] + w.slice(1).toLowerCase();
    return { art: "uebersetzt", text: E.jargon[w] || (WOERTER.has(w) && en === gross ? gross : w.toLowerCase()) };
  }
  if (WOERTER.has(w)) return { art: "abk", text: E ? "place name or plain-language word" : "Ortsname oder Klartextwort" };
  if (w.length >= 3 && window.DE_WOERTER && window.DE_WOERTER[w])
    return { art: "uebersetzt", text: E ? (E.de[w] ? `German: ${E.de[w]}` : "German word") : `deutsches Wort „${window.DE_WOERTER[w]}“` };
  if (!ohneAehnlich) { const v = morseAehnlich(w); if (v) return v; }
  if (aussprechbar(w)) return { art: "wort", text: E ? "unknown word – probably a name, place or reading error" : "unbekanntes Wort – vermutlich Name, Ort oder Lesefehler" };
  return { art: "lesefehler", text: E ? "probably a reading error" : "vermutlich Lesefehler" };
}

// Zusammengelaufene Wörter (fehlende Wortabstände) in bekannte Teile zerlegen, z. B. 73GDDXESGL -> 73 GD DX ES GL
const BEKANNT = new Set([...Object.keys(ABKUERZUNGEN).filter(k => /^[A-Z0-9]{2,}$/.test(k)), ...Object.keys(QGRUPPEN)]);
function zerlegen(w) {
  if (w.length < 4 || w.length > 30) return null;
  const n = w.length, best = new Array(n + 1).fill(null);
  best[0] = { kosten: 0, teile: [] };
  for (let i = 0; i < n; i++) {
    if (!best[i]) continue;
    const weiter = (j, teil, k) => {
      const c = best[i].kosten + k;
      if (!best[j] || c < best[j].kosten) best[j] = { kosten: c, teile: [...best[i].teile, teil] };
    };
    for (let j = i + 2; j <= Math.min(n, i + 6); j++) {
      const t = w.slice(i, j);
      if (BEKANNT.has(t) || rapport(t)) weiter(j, t, 0.01);
    }
    if (BEKANNT.has(w[i]) && w[i] !== "K" && w[i] !== "R") weiter(i + 1, w[i], 0.3);
    weiter(i + 1, w[i], 1);   // unbekanntes Zeichen
  }
  const b = best[n];
  const unbekannt = b.teile.filter(t => !(BEKANNT.has(t) || rapport(t))).length;
  if (b.teile.length < 2 || unbekannt > 1 || unbekannt >= b.teile.length / 2) return null;
  return b.teile;
}

// Ähnlichkeit für Rufzeichen-Abgleich: höchstens eine Abweichung, mindestens 4 Zeichen
function aehnlich(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...new Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n] <= 1;
}

// Ganzen Text übersetzen: Liste von {wort, art, text, anzahl}
const CQ_ZUSATZ = {
  DX: "Allgemeiner Anruf an Fernverbindungen (DX)", TEST: "Anruf im Funkwettbewerb (Contest)", POTA: "Anruf aus einem Naturpark (Parks on the Air)",
  SOTA: "Anruf von einem Berggipfel (Summits on the Air)", WWFF: "Anruf aus einem Naturschutzgebiet (WWFF)", IOTA: "Anruf von einer Insel (Islands on the Air)",
  EU: "Allgemeiner Anruf an Stationen in Europa", NA: "Allgemeiner Anruf an Stationen in Nordamerika", SA: "Allgemeiner Anruf an Stationen in Südamerika",
  AS: "Allgemeiner Anruf an Stationen in Asien", AF: "Allgemeiner Anruf an Stationen in Afrika", OC: "Allgemeiner Anruf an Stationen in Ozeanien",
  JA: "Allgemeiner Anruf an Stationen in Japan", QRP: "Allgemeiner Anruf an Stationen mit kleiner Leistung", FD: "Anruf zum Fieldday",
};

// Auseinandergerissene Wörter wieder zusammensetzen, z. B. „U A 4 A N V“ -> UA4ANV, „C QDX“ -> CQ DX
function zusammensetzen(woerter, extra) {
  const aussen = new Set(Object.keys(ABKUERZUNGEN).filter(k => k.length >= 2));
  // Rufzeichen, die im Text bereits vollständig vorkommen, werden beim Zusammensetzen bevorzugt
  const bekannteRufe = new Set([...woerter.filter(w => RUFZEICHEN.test(w) && /\d/.test(w)), ...(window.SPOT_RUFE || []), ...(extra || [])]);
  const out = [], idx = [], bis = [];
  out.idx = idx; out.bis = bis;
  const push = (w, von, nach) => { out.push(w); idx.push(von); bis.push(nach); };
  let i = 0;
  while (i < woerter.length) {
    const w = woerter[i];
    if (aussen.has(w) || /^\[/.test(w) || /^[ETI]{2,}$/.test(w) || w.startsWith("<")) { push(w, i, i + 1); i++; continue; }
    let best = null;
    for (let j = i + 2; j <= Math.min(woerter.length, i + 7); j++) {
      const z = woerter.slice(i, j).join("");
      if (bekannteRufe.has(z) && !woerter.slice(i, j).some(t => aussen.has(t))) { best = { j, z }; break; }
    }
    if (!best) for (let j = Math.min(woerter.length, i + 7); j > i + 1; j--) {
      const teil = woerter.slice(i, j);
      if (teil.some(t => aussen.has(t) || t.startsWith("[") || t.startsWith("<") || t.length > 3)) continue;
      if (teil.some(t => ["ruf", "q", "zahl"].includes(wortErklaeren(t).art) && t.length > 1)) continue;
      const z = teil.join("");
      const e = wortErklaeren(z);
      if (e.art === "ruf" && z.replace(/\/.*/, "").length > 7) continue;   // Rufzeichen sind selten länger als 7 Zeichen
      if (e.art === "ruf" || (["lesefehler", "wort"].includes(e.art) && zerlegen(z))) { best = { j, z }; break; }
    }
    if (best) { push(best.z, i, best.j); i = best.j; } else { push(w, i, i + 1); i++; }
  }
  return out;
}

// Häufigstes Rufzeichen bestimmen: Kandidaten aus dem ersten Durchgang, gezählt im Text ohne Leerzeichen
function dominanteRufe(roh, kandidaten) {
  const ganz = roh.replace(/\s+/g, "");
  const gez = [...new Set(kandidaten)].filter(c => c.length >= 4 && c.length <= 7).map(c => [c, ganz.split(c).length - 1]);
  gez.sort((a, b) => (b[1] * b[0].length) - (a[1] * a[0].length) || a[0].length - b[0].length);
  return gez.filter(g => g[1] >= 2).slice(0, 2).map(g => g[0]);
}

function klartextUebersetzen(roh) {
  const roheWoerter = roh.replace(/</g, " <").replace(/>/g, "> ").split(/\s+/).map(w => w.trim()).filter(Boolean);
  return uebersetzenKern(roheWoerter, false);
}

// Kern: Liste von {wort, art, text, anzahl, teile, idx, bis}; idx/bis = betroffene Rohwörter (bis ausschließlich).
// einzeln = true: Wiederholungen und Lesefehler werden nicht zusammengefasst (für die Zeile-pro-Wort-Anzeige).
// Kontext aus dem ganzen Text: Rufzeichen, die mehrfach vollständig vorkommen (plus DX-Cluster-Spots dieser Frequenz),
// und unbekannte Zusätze, die mehrfach direkt hinter „CQ“ oder „TEST“ stehen (Kurzname eines Funkwettbewerbs).
function kontextAus(woerter) {
  const zahl = new Map(), zusatz = new Map();
  woerter.forEach((w, i) => {
    if (RUFZEICHEN.test(w) && /\d/.test(w)) zahl.set(w, (zahl.get(w) || 0) + 1);
    const n = woerter[i + 1];
    if ((w === "CQ" || w === "TEST") && n && /^[A-Z]{2,6}$/.test(n) && ["lesefehler", "wort"].includes(wortErklaeren(n, true).art))
      zusatz.set(n, (zusatz.get(n) || 0) + 1);
  });
  const rufe = new Set([...zahl].filter(([, n]) => n >= 2).map(([w]) => w));
  for (const r of window.SPOT_RUFE || []) rufe.add(r);
  return { rufe: [...rufe], zusatz: new Set([...zusatz].filter(([, n]) => n >= 2).map(([w]) => w)) };
}

// Lesefehler, der zu einem Rufzeichen aus dem Kontext passt: gleiche Punkt-Strich-Folge (nur die Zeichengrenzen
// sind verrutscht, z. B. „NMP5A“ = „YP5A“), bei langen Folgen auch genau ein Punkt/Strich anders.
// Nur eindeutige Treffer, sonst null.
function rufAusKontext(w, rufe) {
  if (!rufe.length || !/^[A-Z0-9]{2,}$/.test(w)) return null;
  const f = morseFolge(w);
  if (!f) return null;
  const gleich = rufe.filter(r => r !== w && morseFolge(r) === f);
  const E = ktEn();
  if (gleich.length === 1) return { ruf: gleich[0], grund: E ? "same dot-dash sequence as the callsign in the text, only the character boundaries are shifted" : "gleiche Punkt-Strich-Folge wie das Rufzeichen im Text, nur die Zeichengrenzen sind verrutscht" };
  if (gleich.length > 1) return null;
  if (f.length >= 10) {
    const eins = rufe.filter(r => { const g = morseFolge(r); if (!g || g.length !== f.length) return false;
      let d = 0; for (let i = 0; i < f.length; i++) if (f[i] !== g[i]) d++; return d === 1; });
    if (eins.length === 1) return { ruf: eins[0], grund: E ? "one dot/dash different from the callsign in the text" : "ein Punkt/Strich anders als das Rufzeichen im Text" };
  }
  // Bruchstück: Anfang oder Ende genau eines Rufzeichens aus dem Kontext (Rest nicht lesbar), mindestens 2 Zeichen
  if (w.length >= 2 && /\d|^[A-Z]{2}$/.test(w)) {
    const teil = rufe.filter(r => r.length > w.length && (r.startsWith(w) || r.endsWith(w)));
    if (teil.length === 1) return { ruf: teil[0], grund: E ? (teil[0].startsWith(w) ? "start" : "end") + " of the callsign in the text, the rest was not readable"
      : (teil[0].startsWith(w) ? "Anfang" : "Ende") + " des Rufzeichens im Text, der Rest war nicht lesbar" };
  }
  return null;
}

function uebersetzenKern(roheWoerter, einzeln, ohneZusammensetzen) {
  const roh = roheWoerter.join(" ");
  let woerter;
  if (ohneZusammensetzen) {
    // sauber getrennter Text (RTTY, NAVTEX, PSK31): Wörter nicht zu „Rufzeichen“ zusammenkleben (z. B. „SW 5 TO 6“)
    woerter = [...roheWoerter]; woerter.idx = roheWoerter.map((_, i) => i); woerter.bis = roheWoerter.map((_, i) => i + 1);
  } else {
    woerter = zusammensetzen(roheWoerter);
    const dom = dominanteRufe(roh, woerter.filter(w => RUFZEICHEN.test(w) && /\d/.test(w)));
    if (dom.length) woerter = zusammensetzen(roheWoerter, dom);
  }
  const out = [];
  const E = ktEn();
  const cqZusatz = z => ktTab("cqZusatz", z, CQ_ZUSATZ[z]);
  const add = (w, e, teile, von, nach) => {
    const letztes = out[out.length - 1];
    if (!einzeln && e.art === "lesefehler" && letztes && letztes.art === "lesefehler") { letztes.wort += " " + w; letztes.bis = nach; return; }
    // Abgleich mit DX-Cluster-Spots: ähnliches Rufzeichen auf dieser Frequenz?
    if (["lesefehler", "wort", "ruf"].includes(e.art) && window.SPOT_RUFE) {
      for (const sr of window.SPOT_RUFE) {
        if (sr !== w && aehnlich(w, sr)) { e = { art: "ruf", text: E ? `probably ${sr} – ${landVonRufzeichen(sr) || "callsign"} (per DX cluster spot)` : `vermutlich ${sr} – ${landVonRufzeichen(sr) || "Rufzeichen"} (laut DX-Cluster-Spot)` }; break; }
        if (sr === w) { e = { art: "ruf", text: e.text + (E ? " (confirmed by DX cluster spot)" : " (bestätigt durch DX-Cluster-Spot)") }; break; }
      }
    }
    // Morse: Lesefehler mit derselben Punkt-Strich-Folge wie ein Rufzeichen aus dem Kontext
    if (kontext && ["lesefehler", "wort"].includes(e.art)) {
      const r = rufAusKontext(w, kontext.rufe);
      if (r) e = { art: "vermutet", vermutet: r.ruf, text: E ? `perhaps “${r.ruf}” (${r.grund}): ${landVonRufzeichen(r.ruf) ? "radio amateur from " + landVonRufzeichen(r.ruf) : "callsign"}`
        : `vielleicht „${r.ruf}“ (${r.grund}): ${landVonRufzeichen(r.ruf) ? "Funkamateur aus " + landVonRufzeichen(r.ruf) : "Rufzeichen"}` };
    }
    if (!einzeln && letztes && letztes.wort === w && !teile) { letztes.anzahl++; letztes.bis = nach; return; }
    out.push({ wort: w, anzahl: 1, ...e, teile, idx: von, bis: nach });
  };
  const kontext = ohneZusammensetzen ? null : kontextAus(woerter);
  for (let i = 0; i < woerter.length; i++) {
    const w = woerter[i], von = woerter.idx[i], nach = woerter.bis[i];
    if (w === "CQ" && CQ_ZUSATZ[woerter[i + 1]]) { add("CQ " + woerter[i + 1], { art: "abk", text: cqZusatz(woerter[i + 1]) }, undefined, von, woerter.bis[i + 1]); i++; continue; }
    let e = wortErklaeren(w);
    // unbekannter Zusatz, der mehrfach hinter „CQ“/„TEST“ steht (auch an anderer Stelle): Kurzname des Funkwettbewerbs
    // Contest-Austausch: Zahl direkt nach dem Rapport (5NN/599) ist die laufende Nummer (oder Zone/Mitgliedsnummer);
    // abgekürzte Ziffern (T = 0, N = 9, A = 1 …) werden umgerechnet
    const vor = woerter[i - 1];
    if ((vor === "5NN" || vor === "599") && /^[0-9TNAEUVO]{1,5}$/.test(w) && /\d/.test(w)) {
      const z = w.replace(/[TO]/g, "0").replace(/N/g, "9").replace(/A/g, "1").replace(/U/g, "2").replace(/V/g, "3").replace(/E/g, "5");
      e = { art: "zahl", text: E ? `contest exchange after the report: number ${z}${z !== w ? " (cut numbers)" : ""} – usually the serial number of the contact, depending on the contest also zone or member number`
        : `Contest-Austausch nach dem Rapport: Nummer ${z}${z !== w ? " (abgekürzte Ziffern)" : ""} – meist die laufende Nummer der Verbindung, je nach Wettbewerb auch Zone oder Mitgliedsnummer` };
    }
    if (kontext && kontext.zusatz.has(w))
      e = { art: "abk", text: E ? "addition to the call (appears repeatedly after CQ/TEST): probably the short name of a contest" : "Zusatz zum Anruf (steht mehrfach hinter CQ/TEST): vermutlich Kurzname eines Funkwettbewerbs" };
    if (e.art === "lesefehler" || e.art === "wort") {
      const z = zerlegen(w);
      if (z) {
        for (let k = 0; k < z.length; k++) {
          const t = z[k];
          if (t === "CQ" && CQ_ZUSATZ[z[k + 1]]) { add("CQ " + z[k + 1], { art: "abk", text: cqZusatz(z[k + 1]) }, k === 0 ? z : undefined, von, nach); k++; continue; }
          const et = wortErklaeren(t);
          add(t, et.art === "stoer" || (["lesefehler", "wort"].includes(et.art) && t.length === 1) ? { art: "stoer", text: E ? "illegible / interference" : "unleserlich / Störung" } : et, k === 0 ? z : undefined, von, nach);
        }
        continue;
      }
    }
    add(w, e, undefined, von, nach);
  }
  return out;
}

// Für die Anzeige „eine Zeile pro Morsewort“: Ergebnis je Wort (gleiche Länge wie woerter).
// Jedes Element: { eintraege: [...], teilVon: "UA4ANV" | null }
function klartextJeWort(woerter, ohneZusammensetzen) {
  const tok = [], tokWort = [];
  woerter.forEach((w, i) => w.replace(/</g, " <").replace(/>/g, "> ").split(/\s+/).filter(Boolean).forEach(t => { tok.push(t); tokWort.push(i); }));
  const erg = woerter.map(() => ({ eintraege: [], teilVon: null }));
  if (!tok.length) return erg;
  for (const e of uebersetzenKern(tok, true, ohneZusammensetzen)) {
    const a = tokWort[e.idx], b = tokWort[e.bis - 1];
    erg[a].eintraege.push(e);
    for (let k = a + 1; k <= b; k++) if (!erg[k].eintraege.length) erg[k].teilVon = e.wort;
  }
  return erg;
}
