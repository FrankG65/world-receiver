// Klartext (Englisch): englische Erklärtexte für die Klartext-Spalte (Weltempfänger, 06.12.2026).
// Wird nach klartext.js geladen. klartext.js nimmt diese Tabellen, wenn SPRACHE === "en" ist (bei jedem Aufruf neu geprüft).
// Die Erkennung (welche Wörter bekannt sind, Arten wie abk/q/ruf) bleibt dieselbe – hier stehen nur die Texte.
// Schlüssel wie in klartext.js / woerterbuch.js; fehlt ein englischer Eintrag, wird der deutsche Text verwendet
// (tools/tests prüft, dass zu jedem deutschen Schlüssel ein englischer existiert).
"use strict";
(function () {
  // Eigene Abkürzungen aus klartext.js (ABKUERZUNGEN)
  const ABK = {
    CQ: "general call to all stations", DE: "this is / from", K: "over (go ahead)", KN: "over, only the station called",
    R: "received (roger)", RR: "received", BK: "break / back to you", AR: "end of message", SK: "end of contact",
    "<SK>": "end of contact", "<AR>": "end of message", "<KA>": "start of message", "<AS>": "please wait", "<SN>": "understood", "<FEHLER>": "error, I repeat",
    "=": "separator (new paragraph)", "+": "end of message (AR)", "?": "question / please repeat", "/": "slash (callsign suffix)",
    "73": "best regards", "88": "love and kisses (greeting to a female operator)", "55": "good luck", "33": "greetings between female operators", "72": "best regards (QRP operators)",
    TU: "thank you", TNX: "thanks", TKS: "thanks", TX: "transmitter / I transmit", RX: "receiver", FB: "fine business (excellent)",
    GM: "good morning", GA: "good afternoon", GE: "good evening", GN: "good night", GD: "good day", GL: "good luck", GB: "goodbye",
    OM: "old man (fellow operator)", YL: "young lady (female operator)", XYL: "wife", OP: "operator / operator's name", NAME: "name", NAM: "name", CALL: "callsign / call",
    ES: "and", ABT: "about", AGN: "again", ALL: "all", ANT: "antenna", BEST: "best", BCNU: "be seeing you", B4: "before",
    CFM: "confirm(ed)", CL: "closing down the station", CONDX: "propagation conditions", CPY: "copy (receive)", CUAGN: "see you again", CUL: "see you later", CU: "see you",
    DR: "dear", DX: "long distance / distant station", ENUF: "enough", FER: "for", FOR: "for", FM: "from", GUD: "good", GOOD: "good", HI: "laughter 😀", HPE: "hope",
    HR: "here", HERE: "here", HW: "how (did you copy me?)", "HW?": "how do you copy me?", INFO: "information", LID: "poor operator", MNI: "many", MSG: "message",
    NR: "number", NW: "now", OB: "old boy (fellow operator)", OK: "okay", OT: "old timer (experienced operator)", PSE: "please", PWR: "power", RIG: "radio (transceiver)",
    RPT: "report / repeat", SIGS: "signals", SRI: "sorry", TEMP: "temperature", TEST: "contest", UR: "your / you are",
    VY: "very", WID: "with", WX: "weather", WKD: "worked (had a contact)", WRK: "work", W: "watts", YRS: "years", RST: "report (readability, strength, tone)",
    QRPP: "very low power", BURO: "via the QSL bureau", DIRECT: "direct by mail", LOTW: "Logbook of the World (online confirmation)", EQSL: "electronic QSL card",
    ZONE: "zone", CQWW: "CQ World Wide contest", UP: "listening higher (split operation)", QRL: "is the frequency in use?", "QRL?": "is the frequency in use?",
    NIL: "nothing", TIL: "until", AS: "please wait", AGE: "age", ADR: "address", BTU: "back to you", CUD: "could", WUD: "would", SN: "soon", SUM: "some",
    TMW: "tomorrow",
    "599": "report 599: perfectly readable, very strong, pure tone", "5NN": "report 599: perfectly readable, very strong, pure tone (short form)",
  };

  // Abkürzungen aus woerterbuch.js (WOERTERBUCH.abkuerzungen)
  const WB_ABK = {
    AA: "all after … (repeat reference)", AB: "all before … (repeat reference)", ABT: "about, approximately", AC: "alternating current; hum",
    ADR: "address", ADS: "address", ADRS: "address", AER: "aerial (antenna)", AF: "audio frequency", AFSK: "audio frequency-shift keying",
    AFU: "amateur radio (German)", AGBP: "always good brass pounding (AGCW greeting)", AGC: "automatic gain control", AGN: "again",
    ALC: "automatic level control", AM: "morning; amplitude modulation", ANI: "any, anyone", ANR: "another", ANS: "answer",
    ANT: "antenna", ARND: "around, about", ARRL: "American Radio Relay League (US association)", ATT: "attenuator",
    ATU: "antenna tuning unit", ATV: "amateur television", AWARD: "amateur radio award", AWDH: "goodbye (German, “until we hear again”)",
    AWH: "goodbye (German, “until we hear again”)", AWDS: "goodbye (German, “until we meet again”)", AWS: "goodbye (German, “until we meet again”)",
    AY: "anybody", B4: "before", BC: "broadcast", BCI: "broadcast interference", BCL: "broadcast listener",
    BCNU: "be seeing you", BCUZ: "because", BD: "bad", BFO: "beat frequency oscillator", BJR: "good day (French: bonjour)",
    BK: "break; back to you", BLV: "I believe", BN: "all between …; been", BPM: "letters per minute", BRGDS: "best regards",
    BSR: "good evening (French: bonsoir)", BT: "but", BTE: "please (German)", BTH: "both", BTR: "better",
    BTU: "back to you", BTW: "by the way", BTWN: "between", BUG: "semi-automatic key", BURO: "QSL bureau", BW: "bandwidth",
    C: "yes, correct, affirmative", CBA: "callbook address", CFM: "confirm, confirmation", CHEERIO: "cheerio (greeting)",
    CK: "check", CKT: "circuit", CL: "closing down my station", CLD: "called", CLG: "calling", CLR: "clear",
    CN: "can", CNT: "cannot", COL: "collate, read back", CONDS: "propagation conditions", CONDX: "(DX) propagation conditions",
    CONGRATS: "congratulations", CP: "call to several specific stations", CPI: "copy (receive)", CPY: "copy (receive)",
    CQ: "general call to all", CQD: "old distress call to all (obsolete)", CRD: "(QSL) card", CS: "callsign; calling station",
    CU: "see you", CUAGN: "see you again", CUD: "could", CUL: "see you later", CUM: "come, go ahead",
    CW: "Morse telegraphy (continuous wave)", CWFE: "CW forever (farewell greeting)", DA: "day", DB: "decibel", DC: "direct current",
    DE: "from, this is", DIFF: "difference", DK: "thanks (German: danke)", DKS: "thanks very much (German)", DS: "thanks very much (German)",
    DL: "Germany", DLD: "delivered", DLVD: "delivered", DN: "down, lower", DOK: "DARC district and local club code",
    DP: "dipole", DR: "dear", DSW: "goodbye (Russian)", DUPE: "duplicate contact (contest)", DWN: "down, lower frequency",
    DX: "long distance contact", EL: "(antenna) elements", ELBUG: "electronic keyer", EME: "Earth–Moon–Earth", EMRG: "emergency",
    ENUF: "enough", ERE: "here", ERP: "effective radiated power", ES: "and", ESB: "single sideband", EU: "Europe",
    EVE: "evening", EX: "ex, formerly", EXCUS: "excuse me", FB: "fine business (excellent)", FD: "Field Day",
    FER: "for", FF: "merry Christmas (German: Frohes Fest)", FM: "from; frequency modulation", FONE: "telephony (voice)",
    FR: "for", FRD: "friend", FREQ: "frequency", FQ: "frequency", FRM: "from", FSK: "frequency-shift keying",
    FWD: "forward", GA: "go ahead; good afternoon", GB: "goodbye", GD: "good; good day", GE: "good evening",
    GESS: "guess", GG: "going", GL: "good luck", GLD: "glad", GM: "good morning", GMT: "Greenwich Mean Time (UTC)",
    GN: "good night", GND: "ground, earth", GP: "ground-plane antenna", GR: "group", GRT: "great", GT: "good day",
    GUD: "good", GUHOR: "going unable to hear (no more reception)", GV: "give", GVG: "giving", HAM: "radio amateur",
    HBU: "how about you?", HF: "high frequency; shortwave", HFE: "I hope", HI: "laughter", HLO: "hello",
    HNY: "happy new year", HPE: "I hope", HQ: "headquarters, club station", HR: "here; hear", HRD: "heard",
    HRS: "hours", HT: "high tension (high voltage)", HV: "have", HVG: "having", HVY: "heavy",
    HW: "how (do you copy)?", HWS: "how is", HWSAT: "how is that?", HZL: "cordially (German: herzlich)", I: "I",
    IARU: "International Amateur Radio Union", IF: "intermediate frequency", II: "I repeat", IK: "I (Dutch: ik)",
    INFO: "information", INPT: "input power", INV: "inverted (e.g. inverted vee)", IR: "your (German: Ihr)",
    IRC: "international reply coupon", IRPT: "I repeat", ITU: "International Telecommunication Union",
    K: "over (invitation to transmit)", KEY: "Morse key", KNW: "know", KW: "kilowatt", KY: "Morse key",
    LB: "dear (German: lieber)", LBR: "dear (German: lieber)", LF: "low frequency, longwave", LID: "poor operator",
    LIL: "little", LIS: "licensed", LNG: "long", LOC: "locator", LOG: "station log, logbook",
    LP: "long path; log-periodic antenna", LR: "last received", LS: "last sent", LSB: "lower sideband",
    LSN: "listen", LST: "last", LT: "local time", LTR: "letter; later", LUF: "lowest usable frequency",
    LV: "leave", LVG: "leaving", LW: "long wire antenna; low", MA: "milliampere", MCI: "thanks (French: merci)",
    MEZ: "Central European Time", MESZ: "Central European Summer Time", MGR: "(QSL) manager", MI: "my",
    MIN: "minute(s)", MINS: "minutes", MK: "make", MM: "maritime mobile; Moin moin (northern German greeting)",
    MNI: "many", MNY: "many", MO: "more; month", MOD: "modulation", MOM: "moment", MRI: "merry",
    MSG: "message, telegram", MST: "must", MTR: "meter (instrument); metres", MUF: "maximum usable frequency",
    MULT: "multiplier (contest)", MX: "merry Christmas", MY: "my", N: "no; digit 9", NA: "good evening (German: 'n Abend)",
    NCS: "net control station", ND: "nothing doing", NEG: "negative, no", NET: "radio net", NF: "audio frequency (German: NF)",
    NG: "no good", NIL: "nothing (heard), nothing for you", NIT: "not (German: nit)", NITE: "night", NIX: "nothing",
    NM: "no more", NO: "no; number", NR: "number; near", NW: "now", OB: "old boy (friendly address)",
    OC: "old chap (friendly address)", OK: "okay", OM: "old man, operator (address)", ONLI: "only",
    OP: "operator; name", OPR: "operator", OSC: "oscillator", OT: "old timer (long-time radio amateur)",
    OUTPT: "output power", OUTPUT: "output power", OVC: "overcast (weather)", OW: "old woman (female operator, wife)",
    P: "portable", PA: "power amplifier", PBL: "preamble of a telegram", PEP: "peak envelope power",
    PFX: "prefix (callsign)", PKG: "package", PLS: "please", PM: "afternoon", PO: "power output", PORT: "portable",
    POS: "positive", PPR: "paper", PR: "for (French/Italian/Spanish)", PROB: "problem", PSE: "please", PSED: "pleased",
    PT: "point", PWR: "power", PX: "prefix; press message", R: "received, roger; decimal point",
    RC: "ragchew (long chat)", RCD: "received", RCV: "receive", RCVD: "received", RCVR: "receiver",
    RE: "regarding", REF: "reference", RF: "radio frequency", RFI: "radio frequency interference",
    RIG: "radio (transceiver)", RIT: "receiver incremental tuning", RPRT: "report", RPT: "repeat; report",
    RQ: "request", RRR: "distress call received and understood", RSN: "readability, strength, noise (report)",
    RST: "report: readability, strength, tone", RT: "right", RTN: "return", RTTY: "radioteletype",
    RU: "are you?", RX: "receiver; receive", SA: "say", SAE: "self-addressed envelope",
    SASE: "self-addressed stamped envelope", SED: "said", SEZ: "says", SFR: "so far", SFX: "suffix (callsign)",
    SGD: "signed", SHUD: "should", SIG: "signal; signature", SIGS: "signals", SINE: "operator's personal sign, nickname",
    SK: "silent key (deceased radio amateur)", SKED: "schedule (arranged contact)", SMG: "something", SN: "soon",
    SND: "send", SNW: "snow", SP: "short path; pause", SPK: "speak", SRI: "sorry", SRY: "sorry",
    SS: "Sweepstakes; sideswiper key", SSB: "single sideband", STN: "station", STRT: "straight (straight key)",
    SU: "see you", SUM: "some, a little", SURE: "sure", SVC: "service, service message", SVP: "please (French)",
    SWL: "shortwave listener", SWR: "standing wave ratio", T: "digit 0 (cut number)", TCVR: "transceiver",
    TDY: "today", TEMP: "temperature", TEST: "test; contest call", TFC: "traffic (messages)", THRU: "through",
    THX: "thanks", TIL: "until", TK: "take", TKS: "thanks", TMW: "tomorrow", TNX: "thanks", TR: "there; transmit/receive",
    TRBL: "trouble", TRCVR: "transceiver", TRUB: "trouble, interference", TRX: "transceiver", TS: "this", TT: "that",
    TTFN: "ta-ta for now", TU: "thank you", TVI: "television interference", TX: "transmitter; transmit", TXT: "text",
    U: "you; digit 2", UFB: "ultra fine business (excellent)", UHF: "ultra high frequency", UL: "you will",
    UNLIS: "unlicensed (pirate)", UP: "up (higher frequency)", UR: "your; you are", URS: "yours (your family)",
    USB: "upper sideband", UTC: "Coordinated Universal Time", V: "digit 3 (cut number); test series",
    VERT: "vertical antenna", VFB: "very fine business (very good)", VFO: "variable frequency oscillator",
    VHF: "very high frequency", VL: "much (German: viel)", VLN: "many (German: vielen)", VOL: "volume", VY: "very",
    W: "watts; word", WA: "word after …", WATSA: "what say?", WB: "word before …", WC: "will comply (wilco)",
    WD: "word", WDH: "goodbye (German)", WDR: "again (German: wieder)", WDS: "goodbye (German); words",
    WEN: "when", WID: "with", WK: "week; weak; work", WKD: "worked (had a contact)", WKG: "working",
    WKND: "weekend", WL: "will; well", WPM: "words per minute", WRD: "word", WRK: "work", WTTS: "watts",
    WUD: "would", WVL: "wavelength", WW: "worldwide", WX: "weather, weather report", XCUS: "excuse me",
    XCVR: "transceiver", XMAS: "Christmas", XMSN: "transmission", XMTR: "transmitter", XPECT: "expect",
    XTAL: "crystal", XXX: "urgency signal", XYL: "wife", Y: "yes", YDAY: "yesterday", YF: "wife",
    YL: "young lady (female operator)", YR: "year; your", YRS: "years; yours", Z: "UTC (Zulu time)",
    ZONE: "CQ/ITU zone (contest exchange)", "2": "to, too", "2NITE": "tonight", "4": "for",
    "5NN": "report 599 (contest short form)", "599": "best report (telegraphy)", EE: "bye, final farewell (dit dit)",
    A: "digit 1 (cut number)", E: "digit 5 (cut number)", D: "digit 8 (cut number)", B: "digit 7 (cut number)",
    QAZ: "station closed down due to thunderstorm", QQQ: "must end contact immediately", QRRR: "amateur land distress signal",
    QRMER: "interfering station", QSLL: "I will send QSL after receiving yours", QSLN: "I do not want QSL cards",
    QTHR: "location as in the callbook", QSUF: "call me by telephone", QHL: "searching the band from top to bottom",
    QLH: "searching the band from bottom to top", QLZ: "nothing doing, too lazy (joke)", ZAP: "please acknowledge",
    ZUT: "CW forever", "11": "greeting of COTA operators", "33": "greeting between female operators (YL to YL)",
    "44": "greeting of WFF operators", "55": "good luck", "71": "greeting of QRPP operators", "72": "best regards (QRP operators)",
    "73": "best regards", "75": "derogatory for an unpopular operator (USA)", "76": "God bless (Conveniat greeting)",
    "77": "long live CW; DIG greeting", "88": "love and kisses", "99": "get lost!", "128": "73 plus 55 (short greeting)",
    "161": "73 plus 88 (regards and kisses)", "30": "end, finish (92 code)", "600R": "telephone", "600": "telephone, landline",
  };

  // Prosigns aus woerterbuch.js (WOERTERBUCH.prosigns)
  const WB_PROSIGN = {
    AA: "new line (addresses in ARRL telegrams)", AR: "end of message (= +)", AS: "please wait", BK: "break; handover to the other station",
    BT: "separator, new section (=)", CL: "closing down my station", CT: "start of message, attention (= KA)",
    KA: "start of message, start of transmission", K: "over (invitation to transmit to anyone)", KN: "over, only the named station",
    SK: "end of contact", VA: "end of work (= SK)", SN: "understood (= VE)", VE: "understood", HH: "error (eight dots)",
    II: "I repeat (also correction)", IMI: "question mark; please repeat", INT: "question prosign (query)",
    SOS: "international distress signal", DDD: "relay of a distress signal", TTT: "safety signal, hazard warning",
    XXX: "urgency signal", RRR: "distress call received and understood", HM: "silence due to distress traffic",
    DO: "switch to Japanese Wabun code", NJ: "switch to Wabun code (= DO)", CQ: "general call to all stations",
    CQD: "old distress call to all (obsolete)", CP: "call to several named stations", DE: "from, this is",
    AU: "a fraction follows (US)", IE: "clear the frequency (maritime, historic)",
  };

  // Abkürzungen zusammenführen – gleiche Reihenfolge wie in klartext.js (eigene Einträge haben Vorrang)
  const ABKUERZUNGEN_EN = { ...ABK };
  for (const [k, v] of Object.entries(WB_ABK)) if (!(k in ABKUERZUNGEN_EN)) ABKUERZUNGEN_EN[k] = v;
  for (const [k, v] of Object.entries(WB_PROSIGN)) {
    if (!(("<" + k + ">") in ABKUERZUNGEN_EN)) ABKUERZUNGEN_EN["<" + k + ">"] = v;
    if (!(k in ABKUERZUNGEN_EN)) ABKUERZUNGEN_EN[k] = v;
  }

  const WETTBEWERBE_EN = {
    CWT: "CWops mini contest (CW Test, weekly)", SST: "slow speed CW contest (Slow Speed Test)",
    MST: "medium speed CW contest (Medium Speed Test)", WPX: "worldwide prefix contest (CQ WPX)",
    IARU: "contest of the International Amateur Radio Union (IARU)", ARRL: "contest of the US amateur radio association ARRL",
    RDXC: "Russian DX Contest", WAE: "Worked All Europe contest", WAG: "Worked All Germany contest (DARC)",
    PACC: "Dutch PACC contest", OKDX: "Czech DX contest", YODX: "Romanian DX contest",
    LZDX: "Bulgarian DX contest", SPDX: "Polish DX contest", HADX: "Hungarian DX contest",
    UBA: "contest of the Belgian amateur radio association UBA", AGCW: "contest of the German CW club AGCW",
    HSC: "High Speed Club contest", NAQP: "North American QSO Party", SKCC: "Straight Key Century Club activity (straight key)",
    EUHFC: "European HF Championship",
  };

  // Q-Gruppen: [Aussage, Frage]
  const QGRUPPEN_EN = {
    QRA: ["The name of my station is …", "What is the name of your station?"], QRB: ["The distance is about … km", "How far are you from me?"],
    QRD: ["I am bound for … from …", "Where are you bound for and from where?"],
    QRG: ["Your exact frequency is … kHz", "What is my exact frequency?"], QRH: ["Your frequency varies", "Does my frequency vary?"],
    QRI: ["The tone of your transmission is … (1 good – 3 bad)", "How is the tone of my transmission?"],
    QRJ: ["I want … radiotelephone contacts", "How many radiotelephone contacts do you want?"],
    QRK: ["The readability of your signals is … (1–5)", "How readable are my signals?"],
    QRL: ["I am busy / the frequency is in use", "Are you busy? / Is the frequency in use?"],
    QRM: ["I am being interfered with (1–5)", "Are you being interfered with?"],
    QRN: ["I am troubled by static (1–5)", "Are you troubled by static?"],
    QRO: ["Increase power", "Shall I increase power?"], QRP: ["Decrease power / I am running low power", "Shall I decrease power?"],
    QRQ: ["Send faster (… WPM)", "Shall I send faster?"], QRR: ["I am ready for automatic operation", "Are you ready for automatic operation?"],
    QRS: ["Send more slowly (… WPM)", "Shall I send more slowly?"], QRT: ["I am closing down / stop sending", "Shall I stop sending?"],
    QRU: ["I have nothing for you", "Have you anything for me?"], QRV: ["I am ready", "Are you ready?"],
    QRW: ["Please tell … that I am calling him on … kHz", "Shall I tell … that you are calling him on … kHz?"],
    QRX: ["Please wait, I will call you again (at … on … kHz)", "When will you call me again?"],
    QRY: ["Your turn is number …", "What is my turn?"], QRZ: ["You are being called by … (on … kHz)", "Who is calling me?"],
    QSA: ["The strength of your signals is … (1–5)", "What is the strength of my signals?"],
    QSB: ["Your signals are fading", "Are my signals fading?"], QSD: ["Your keying is defective", "Is my keying defective?"],
    QSG: ["Send … telegrams at a time", "Shall I send … telegrams at a time?"],
    QSK: ["I can hear you between my signals; break in", "Can you hear me between your signals; may I break in?"],
    QSL: ["I acknowledge receipt / confirmation card", "Can you acknowledge receipt?"],
    QSM: ["Repeat the last message you sent", "Shall I repeat the last message I sent?"],
    QSN: ["I heard you (or …) on … kHz", "Did you hear me (or …) on … kHz?"],
    QSO: ["Radio contact / I can communicate with … directly", "Can you communicate with … directly or by relay?"],
    QSP: ["I will relay the message (to …)", "Will you relay a message (to …)?"],
    QSR: ["Please repeat your call, I did not hear you", "Shall I repeat my call?"],
    QSS: ["I will use the working frequency … kHz", "What working frequency will you use?"],
    QST: ["Here follows a broadcast to all radio amateurs", "Shall I pass the previous message to all radio amateurs?"],
    QSU: ["Send or reply on this frequency (or on … kHz)", "Shall I send or reply on this frequency (or on … kHz)?"],
    QSV: ["Send a series of Vs (for tuning)", "Shall I send a series of Vs?"],
    QSW: ["I am going to send on this frequency (or on … kHz)", "Will you send on this frequency (or on … kHz)?"],
    QSX: ["I am listening on … kHz", "On which frequency are you listening?"],
    QSY: ["I am changing frequency (to … kHz)", "Shall I change to another frequency?"],
    QSZ: ["Send each word twice (or … times)", "Shall I send each word more than once?"],
    QTA: ["Cancel message no. … as if it had not been sent", "Shall I cancel message no. …?"],
    QTB: ["I do not agree with your word count; I will repeat the first letters", "Do you agree with my word count?"],
    QTC: ["I have … messages for you", "Have you any messages for me?"],
    QTH: ["My location is …", "What is your location?"],
    QTQ: ["I will communicate with you using the International Code of Signals", "Can you communicate with me using the International Code of Signals?"],
    QTR: ["The exact time is … (UTC)", "What is the exact time?"],
    QTU: ["My station is open from … to … hours", "At what times is your station open?"],
    QTV: ["Stand guard for me on … kHz (from … to … hours)", "Shall I stand guard for you on … kHz?"],
    QTX: ["I will keep my station open for you", "Will you keep your station open for me?"],
    QUA: ["Here is news of …", "Have you news of …?"],
    QUC: ["The number of the last message from you (or …) is …", "What is the number of the last message you received from me (or …)?"],
    QUD: ["I have received the urgency signal from … at … hours", "Have you received the urgency signal from …?"],
    QUE: ["I can speak in … (language) on … kHz", "Can you speak in … (language), and on which frequencies?"],
    QUF: ["I have received the distress signal from … at … hours", "Have you received the distress signal from …?"],
    QUM: ["Normal working may be resumed", "May I resume normal working?"],
    QAM: ["The weather report for … at … hours is …", "What is the weather report?"],
    QLF: ["I am sending with my left foot (joke)", "Are you sending with your left foot? (joke)"],
    QRAR: ["My callbook address is correct", "Is your callbook address correct?"],
  };

  const CQ_ZUSATZ_EN = {
    DX: "general call for long-distance (DX) stations", TEST: "call in a contest", POTA: "call from a park (Parks on the Air)",
    SOTA: "call from a summit (Summits on the Air)", WWFF: "call from a nature reserve (WWFF)", IOTA: "call from an island (Islands on the Air)",
    EU: "general call to stations in Europe", NA: "general call to stations in North America", SA: "general call to stations in South America",
    AS: "general call to stations in Asia", AF: "general call to stations in Africa", OC: "general call to stations in Oceania",
    JA: "general call to stations in Japan", QRP: "general call to low-power (QRP) stations", FD: "Field Day call",
  };

  // Ländernamen (Präfixtabelle in klartext.js, cty.dat vom Server, Kennungen) deutsch → englisch;
  // Namen, die schon englisch sind, fehlen hier und bleiben unverändert.
  const LAENDER_EN = {
    "Deutschland": "Germany", "Österreich": "Austria", "Schweiz": "Switzerland", "Frankreich": "France", "Schottland": "Scotland",
    "Nordirland": "Northern Ireland", "Irland": "Ireland", "Niederlande": "Netherlands", "Belgien": "Belgium", "Luxemburg": "Luxembourg",
    "Dänemark": "Denmark", "Färöer": "Faroe Islands", "Grönland": "Greenland", "Norwegen": "Norway", "Spitzbergen": "Svalbard",
    "Schweden": "Sweden", "Åland (Finnland)": "Åland (Finland)", "Åland-Inseln": "Åland Islands", "Märket-Riff": "Market Reef",
    "Finnland": "Finland", "Estland": "Estonia", "Lettland": "Latvia", "Litauen": "Lithuania", "Polen": "Poland",
    "Tschechien": "Czechia", "Slowakei": "Slovakia", "Ungarn": "Hungary", "Slowenien": "Slovenia", "Kroatien": "Croatia",
    "Bosnien-Herzegowina": "Bosnia-Herzegovina", "Serbien": "Serbia", "Nordmazedonien": "North Macedonia", "Albanien": "Albania",
    "Griechenland": "Greece", "Kreta": "Crete", "Bulgarien": "Bulgaria", "Rumänien": "Romania", "Moldau": "Moldova",
    "Russland": "Russia", "Russland (asiatischer Teil)": "Russia (Asian part)", "Russland (europäischer Teil)": "Russia (European part)",
    "Kaliningrad (Russland)": "Kaliningrad (Russia)", "Italien": "Italy", "Sardinien (Italien)": "Sardinia (Italy)", "Sardinien": "Sardinia",
    "Sizilien (Italien)": "Sicily (Italy)", "Sizilien": "Sicily", "Lampedusa (Italien)": "Lampedusa (Italy)",
    "Balearen (Spanien)": "Balearic Islands (Spain)", "Balearen": "Balearic Islands", "Kanarische Inseln (Spanien)": "Canary Islands (Spain)",
    "Kanarische Inseln": "Canary Islands", "Ceuta/Melilla (Spanien)": "Ceuta/Melilla (Spain)", "Ceuta und Melilla": "Ceuta and Melilla",
    "Spanien": "Spain", "Madeira (Portugal)": "Madeira (Portugal)", "Azoren (Portugal)": "Azores (Portugal)", "Azoren": "Azores",
    "Zypern": "Cyprus", "Britische Basen auf Zypern": "British bases on Cyprus", "Türkei": "Turkey", "Türkei (europäischer Teil)": "Turkey (European part)",
    "Island": "Iceland", "Vatikan": "Vatican", "Georgien": "Georgia", "Armenien": "Armenia", "Aserbaidschan": "Azerbaijan",
    "Kasachstan": "Kazakhstan", "Kanada": "Canada", "Kanada (Neufundland/Labrador)": "Canada (Newfoundland/Labrador)", "Mexiko": "Mexico",
    "Brasilien": "Brazil", "Argentinien": "Argentina", "Kolumbien": "Colombia", "Kuba": "Cuba", "Dominikanische Republik": "Dominican Republic",
    "Jamaika": "Jamaica", "China": "China", "Südkorea": "South Korea", "Nordkorea": "North Korea", "Indien": "India",
    "Bangladesch": "Bangladesh", "Malaysia (West)": "Malaysia (West)", "Malaysia (Ost)": "Malaysia (East)", "Singapur": "Singapore",
    "Indonesien": "Indonesia", "Philippinen": "Philippines", "Australien": "Australia", "Neuseeland": "New Zealand",
    "Neukaledonien": "New Caledonia", "Südafrika": "South Africa", "Ägypten": "Egypt", "Marokko": "Morocco", "Algerien": "Algeria",
    "Tunesien": "Tunisia", "Libyen": "Libya", "Äthiopien": "Ethiopia", "Kenia": "Kenya", "Tansania": "Tanzania", "Sambia": "Zambia",
    "Simbabwe": "Zimbabwe", "Elfenbeinküste": "Côte d'Ivoire", "Gabun": "Gabon", "Kamerun": "Cameroon", "Mosambik": "Mozambique",
    "Madagaskar": "Madagascar", "Réunion (Frankreich)": "Réunion (France)", "Saudi-Arabien": "Saudi Arabia",
    "Vereinigte Arabische Emirate": "United Arab Emirates", "Katar": "Qatar", "Irak": "Iraq", "Syrien": "Syria", "Libanon": "Lebanon",
    "Jordanien": "Jordan", "Kirgisistan": "Kyrgyzstan", "Tadschikistan": "Tajikistan", "Usbekistan": "Uzbekistan", "Mongolei": "Mongolia",
    "Antarktis": "Antarctica", "Amerikanische Jungferninseln": "US Virgin Islands", "Berg Athos": "Mount Athos", "Bolivien": "Bolivia",
    "Bouvet": "Bouvet Island", "Bäreninsel": "Bear Island", "Demokratische Republik Kongo": "Democratic Republic of the Congo", "Republik Kongo": "Republic of the Congo",
    "Dodekanes": "Dodecanese", "Dschibuti": "Djibouti", "Falklandinseln": "Falkland Islands", "Fidschi": "Fiji",
    "Franz-Josef-Land": "Franz Josef Land", "Französisch-Guayana": "French Guiana", "Französisch-Polynesien": "French Polynesia",
    "Galápagos-Inseln": "Galápagos Islands", "Hongkong": "Hong Kong", "ITU-Hauptquartier": "ITU headquarters", "Jemen": "Yemen",
    "Kambodscha": "Cambodia", "Kap Verde": "Cabo Verde", "Komoren": "Comoros", "Korsika (Frankreich)": "Corsica (France)",
    "Malediven": "Maldives", "Malteserorden": "Sovereign Order of Malta", "Mauretanien": "Mauritania",
    "Osterinsel": "Easter Island", "Osttimor": "Timor-Leste", "Palästina": "Palestine", "Papua-Neuguinea": "Papua New Guinea",
    "Ruanda": "Rwanda", "Salomonen": "Solomon Islands", "Seychellen": "Seychelles", "Shetlandinseln": "Shetland Islands",
    "São Tomé und Príncipe": "São Tomé and Príncipe", "Südsudan": "South Sudan", "Trinidad und Tobago": "Trinidad and Tobago",
    "Tschad": "Chad", "UNO-Hauptquartier": "UN headquarters", "Westsahara": "Western Sahara", "Zentralafrikanische Republik": "Central African Republic",
    "Äquatorialguinea": "Equatorial Guinea", "Großbritannien": "United Kingdom", "Hawaii (USA)": "Hawaii (USA)", "Alaska (USA)": "Alaska (USA)",
  };

  // Englische Klartextwörter: kurze Erklärung bei Funkjargon (sonst steht nur das Wort selbst da)
  const JARGON_EN = {
    ANTENNA: "antenna", WIRE: "wire (antenna)", DIPOLE: "dipole antenna", VERTICAL: "vertical antenna", BEAM: "beam (directional antenna)",
    YAGI: "Yagi beam antenna", LOOP: "loop antenna", STATION: "radio station", RADIO: "radio", COPY: "copy (received / write down)",
    POWER: "transmit power", OUTPUT: "output power", BAND: "band (frequency range)", CONDITIONS: "propagation conditions",
    NOISE: "noise (interference)", CALL: "callsign / call", HAM: "radio amateur", RIG: "radio (transceiver)", KEY: "Morse key",
    PADDLE: "paddle (Morse key)", BUG: "bug (semi-automatic key)", CONTEST: "contest (radio competition)", LOG: "logbook",
    CARD: "(QSL) card", BUREAU: "QSL bureau", DIRECT: "direct (by mail)", DEG: "degrees", SIGNAL: "signal", SIGNALS: "signals",
    TRANSCEIVER: "transceiver", AMPLIFIER: "amplifier (linear)", AMP: "amplifier", TUNER: "antenna tuner", FREQUENCY: "frequency",
    PROPAGATION: "propagation", QRP: "low power",
    // gleich geschriebene deutsche Wörter (würden sonst wie Deutsch aussehen)
    DIE: "English: to pass away; German: the (article)",
  };

  // Häufige deutsche Wörter im Funkverkehr (Schlüssel wie in daten/de_woerter.json, Umlaute als AE/OE/UE)
  const DE_EN = {
    ICH: "I", DU: "you", SIE: "you / she / they", WIR: "we", ER: "he", ES: "it", UND: "and", ODER: "or", ABER: "but", NICHT: "not",
    IST: "is", SIND: "are", BIN: "am", HABE: "have", HAT: "has", HABEN: "have", WAR: "was", WIRD: "will be", KANN: "can",
    DER: "the", DIE: "the", DAS: "the / that", DEN: "the", DEM: "the", EIN: "a", EINE: "a", EINEN: "a", MIT: "with", FUER: "for",
    VON: "from / of", AUS: "from / out of", AUF: "on", IN: "in", IM: "in the", ZU: "to", NACH: "to / after", BEI: "at / near",
    HIER: "here", DORT: "there", JETZT: "now", HEUTE: "today", MORGEN: "tomorrow / morning", ABEND: "evening", NACHT: "night",
    TAG: "day", WOCHE: "week", JAHR: "year", JAHRE: "years", ZEIT: "time", UHR: "o'clock", MINUTEN: "minutes",
    JA: "yes", NEIN: "no", BITTE: "please", DANKE: "thanks", VIELEN: "many", DANK: "thanks", GUT: "good", SEHR: "very",
    SCHOEN: "nice", PRIMA: "great", TOLL: "great", GRUSS: "greeting", GRUESSE: "greetings", HERZLICHE: "warm", HERZLICH: "warmly",
    LIEBE: "dear / love", LIEBER: "dear", VIEL: "much", VIELE: "many", ERFOLG: "success", GLUECK: "luck", ALLES: "everything",
    GUTE: "good", GUTEN: "good", WIEDERHOEREN: "goodbye (until we hear again)", WIEDERSEHEN: "goodbye", TSCHUESS: "bye", HALLO: "hello",
    NAME: "name", HEISSE: "my name is", WOHNE: "I live", STANDORT: "location", NAEHE: "near", STADT: "town", DORF: "village",
    WETTER: "weather", SONNE: "sun", SONNIG: "sunny", REGEN: "rain", SCHNEE: "snow", WOLKEN: "clouds", BEWOELKT: "cloudy",
    NEBEL: "fog", WIND: "wind", KALT: "cold", WARM: "warm", HEISS: "hot", GRAD: "degrees", TEMPERATUR: "temperature",
    ANTENNE: "antenna", SENDER: "transmitter", EMPFAENGER: "receiver", LEISTUNG: "power", FUNKGERAET: "radio",
    TASTE: "key", FREQUENZ: "frequency", BAND: "band", SIGNAL: "signal", SIGNALE: "signals", STARK: "strong", SCHWACH: "weak",
    LAUT: "loud", LEISE: "quiet", STOERUNGEN: "interference", RAUSCHEN: "noise", BEDINGUNGEN: "conditions", KARTE: "card",
    BUERO: "bureau", VERBINDUNG: "contact", FUNK: "radio", FUNKER: "operator", FUNKAMATEUR: "radio amateur", RUFZEICHEN: "callsign",
    BERICHT: "report", RAPPORT: "report", ALT: "old", NEU: "new", FROHE: "merry", WEIHNACHTEN: "Christmas", FROHES: "happy",
    NEUES: "new", ZURUECK: "back", WIEDER: "again", NOCH: "still", MAL: "time(s)", SCHON: "already", AUCH: "also", NUR: "only",
    WIE: "how", WAS: "what", WO: "where", WANN: "when", WER: "who", WARUM: "why", MEIN: "my", MEINE: "my", DEIN: "your",
    DEINE: "your", IHR: "your / you", UNS: "us", DIR: "you", DICH: "you", MIR: "me", MICH: "me", HOEREN: "hear", HOERE: "hear",
    SCHREIBEN: "write", SENDEN: "send", MACHEN: "make", ARBEIT: "work", RENTNER: "retired", ENDE: "end", SCHLUSS: "end",
  };

  // Kennungen (Funkfeuer, Baken, Sendeplan) kommen vom Server auf Deutsch – hier ins Englische
  function kennung(t) {
    let m = t.match(/^Funkfeuer \(NDB\) (.+), ([^,]+), ([\d.,]+) kHz, ca\. ([\d.,]+) km entfernt$/);
    if (m) return `radio beacon (NDB) ${m[1]}, ${LAENDER_EN[m[2]] || m[2]}, ${m[3]} kHz, approx. ${m[4]} km away`;
    if (/^Bake des weltweiten NCDXF-Bakennetzes/.test(t)) return "beacon of the worldwide NCDXF beacon network (18 beacons take turns, 10 s each)";
    m = t.match(/^Kennung von „(.+)“ \(laut Sendeplan EiBi, ([\d.,]+) kHz\)$/);
    if (m) return `identifier of “${m[1]}” (per EiBi schedule, ${m[2]} kHz)`;
    return t;
  }

  // Beim Umschalten der Sprache die Klartext-Spalte neu erklären lassen (Texte entstehen hier, nicht im Übersetzer)
  if (typeof window.spracheBeiWechsel === "function")
    window.spracheBeiWechsel(() => { try { if (typeof app !== "undefined" && app && typeof app._klartextAlleNeu === "function") app._klartextAlleNeu(); } catch (e) { /* egal */ } });

  window.KLARTEXT_EN = { abk: ABKUERZUNGEN_EN, wettbewerbe: WETTBEWERBE_EN, q: QGRUPPEN_EN, cqZusatz: CQ_ZUSATZ_EN,
    laender: LAENDER_EN, jargon: JARGON_EN, de: DE_EN, kennung };
})();
