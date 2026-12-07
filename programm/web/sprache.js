// Sprachumschaltung Deutsch / Englisch (Weltempfänger, 06.12.2026)
// Prinzip: Das Programm ist deutsch geschrieben. Im englischen Modus übersetzt diese Datei jeden sichtbaren Text,
// jede Hover-Hilfe (data-hilfe), jedes title/placeholder/aria-label/alt – auch alles, was das Programm später
// einfügt (MutationObserver). Grundlage ist das Wörterbuch lang/en.js (aus lang/en_*.json gebaut mit
// tools/sprache_bauen.py): "texte" = genaue deutsche Texte → Englisch, "muster" = reguläre Ausdrücke für Texte mit Zahlen/Namen.
// Im Ersetzungstext eines Musters steht $1 für die unveränderte Gruppe, {1} für die übersetzte Gruppe.
// Nicht übersetzt werden Bereiche mit dem Attribut data-roh (z. B. empfangener Morse-/Funktext, Sendernamen).
// Im Programmcode: tr("deutscher Text") liefert die Übersetzung (für Canvas-Beschriftungen, Meldungen usw.),
// LOC() liefert das Zahlenformat ("de-DE" bzw. "en-GB"), SPRACHE ist "de" oder "en".
(function () {
  "use strict";
  const SCHLUESSEL = "weltempfaenger_sprache";
  let gespeichert = null;
  try { gespeichert = localStorage.getItem(SCHLUESSEL); } catch (e) { /* privat */ }
  const url = new URLSearchParams(location.search).get("lang");
  let sprache = (url === "en" || url === "de") ? url
    : (gespeichert === "en" || gespeichert === "de") ? gespeichert
    : ((navigator.language || "de").toLowerCase().startsWith("de") ? "de" : "en");
  window.SPRACHE = sprache;

  const W = window.SPRACHE_EN || { texte: {}, muster: [] };
  const texte = W.texte || {};
  const muster = (W.muster || []).map(([r, e]) => { try { return [new RegExp(r), e]; } catch (x) { console.warn("Sprachmuster fehlerhaft:", r); return null; } }).filter(Boolean);
  const cache = new Map();
  const fehlt = new Set();
  window.SPRACHE_FEHLT = fehlt;   // für Tests: deutsche Texte ohne Übersetzung

  const BUCHSTABE = /[A-Za-zÄÖÜäöüß]/;
  const DEUTSCH = /[äöüÄÖÜß]|\b(der|die|das|und|nicht|ist|sind|ein|eine|einen|mit|auf|für|von|zum|zur|wird|werden|oder|noch|nur|bei|aus|hier|dem|den|des|im|ins|wenn|kein|keine|Sender|Empfänger|Klicken|wählen|Stärke|bitte|erkannt|gerade)\b/;
  window.siehtDeutschAus = s => DEUTSCH.test(s);

  function ersetze(kern, r, e) {
    const m = kern.match(r);
    return e.replace(/\$(\d)|\{(\d)\}/g, (_, roh, ueb) => {
      if (roh) return m[+roh] == null ? "" : m[+roh];
      const g = m[+ueb]; return g == null ? "" : uebersetze(g, true);
    });
  }

  // still = fehlende Übersetzung nicht melden (Teilstücke, Namen)
  function uebersetze(s, still) {
    if (!s || !BUCHSTABE.test(s)) return s;
    const c = cache.get(s); if (c !== undefined) return c;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); const kern = m[2];
    let e = texte[kern];
    if (e === undefined) for (const [r, ers] of muster) { if (r.test(kern)) { e = ersetze(kern, r, ers); break; } }
    if (e === undefined && /\||\\n|\n/.test(kern)) {   // Hover-Hilfe „Titel|Zeile\nZeile“: Stück für Stück
      e = kern.split(/(\||\\n|\n)/).map(t => /^(\||\\n|\n)$/.test(t) ? t : uebersetze(t, still)).join("");
    }
    if (e === undefined && /[.!?:;]\s+\S/.test(kern)) {   // mehrere Sätze: Satz für Satz
      const teile = kern.split(/(?<=[.!?:;])(\s+)/);
      if (teile.length > 1) e = teile.map(t => /^\s+$/.test(t) ? t : uebersetze(t, still)).join("");
    }
    if (e === undefined) { e = kern; if (!still && DEUTSCH.test(kern)) fehlt.add(kern); }
    const erg = m[1] + e + m[3];
    if (cache.size > 30000) cache.clear();
    cache.set(s, erg);
    return erg;
  }

  window.tr = s => (sprache === "en" ? uebersetze(String(s)) : s);
  window.LOC = () => (sprache === "en" ? "en-GB" : "de-DE");

  // ---------- DOM ----------
  const ATTRIBUTE = ["data-hilfe", "title", "placeholder", "aria-label", "alt"];
  const roh = el => !!(el && el.closest && el.closest("[data-roh], script, style, textarea, code, pre"));
  const ORIG = Symbol("de"), GESETZT = Symbol("en");

  function textKnoten(n) {
    const v = n.nodeValue;
    if (n[GESETZT] === v) return;                    // unsere eigene Übersetzung
    n[ORIG] = v;
    const e = sprache === "en" && !roh(n.parentElement) ? uebersetze(v) : v;
    n[GESETZT] = e;
    if (e !== v) n.nodeValue = e;
  }
  function attribut(el, a) {
    const v = el.getAttribute(a); if (v == null) return;
    el[GESETZT] = el[GESETZT] || {}; el[ORIG] = el[ORIG] || {};
    if (el[GESETZT][a] === v) return;
    el[ORIG][a] = v;
    const e = sprache === "en" && !roh(el) ? uebersetze(v) : v;
    el[GESETZT][a] = e;
    if (e !== v) el.setAttribute(a, e);
  }
  function baum(wurzel) {
    if (!wurzel) return;
    if (wurzel.nodeType === 3) { textKnoten(wurzel); return; }
    if (wurzel.nodeType !== 1 && wurzel.nodeType !== 9 && wurzel.nodeType !== 11) return;
    if (wurzel.nodeType === 1) { if (roh(wurzel)) return; for (const a of ATTRIBUTE) if (wurzel.hasAttribute(a)) attribut(wurzel, a); }
    const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.nodeType === 1 && (n.hasAttribute("data-roh") || /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE)$/.test(n.tagName))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) textKnoten(n);
      else for (const a of ATTRIBUTE) if (n.hasAttribute(a)) attribut(n, a);
    }
  }
  function zurueck(wurzel) {   // alles wieder deutsch
    const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) {
        if (n[ORIG] !== undefined && n.nodeValue === n[GESETZT] && n[ORIG] !== n.nodeValue) n.nodeValue = n[ORIG];
        n[GESETZT] = undefined;
      } else if (n[ORIG]) {
        for (const a of Object.keys(n[ORIG])) if (n.getAttribute(a) === n[GESETZT][a] && n[ORIG][a] !== n[GESETZT][a]) n.setAttribute(a, n[ORIG][a]);
        n[GESETZT] = {};
      }
    }
  }

  const TITEL = { de: "Weltempfänger", en: "World Receiver" };
  function kopf() {
    document.documentElement.lang = sprache;
    if (document.title === TITEL.de || document.title === TITEL.en) document.title = TITEL[sprache];
    document.body && document.body.setAttribute("data-sprache", sprache);
    // ein Umschalter: zeigt die jeweils ANDERE Sprache („🌐 EN“ im deutschen Modus, „🌐 DE“ im englischen)
    document.querySelectorAll("[data-sprache-wahl]").forEach(b => {
      const ziel = sprache === "de" ? "en" : "de";
      b.dataset.spracheWahl = ziel; b.textContent = "🌐 " + ziel.toUpperCase();
      b.setAttribute("aria-label", ziel === "en" ? "English" : "Deutsch");
      b.setAttribute("lang", ziel);
    });
  }

  let beobachter = null;
  function beobachten() {
    beobachter = new MutationObserver(liste => {
      if (sprache !== "en") return;
      for (const m of liste) {
        if (m.type === "childList") m.addedNodes.forEach(baum);
        else if (m.type === "characterData") { if (!roh(m.target.parentElement)) textKnoten(m.target); }
        else if (m.type === "attributes" && !roh(m.target)) attribut(m.target, m.attributeName);
      }
    });
    beobachter.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTE });
  }

  const zuhoerer = [];
  window.spracheBeiWechsel = f => zuhoerer.push(f);
  window.spracheSetzen = neu => {
    if (neu !== "de" && neu !== "en") return;
    if (neu === sprache) { kopf(); return; }
    sprache = neu; window.SPRACHE = neu;
    try { localStorage.setItem(SCHLUESSEL, neu); } catch (e) { /* privat */ }
    if (neu === "en") baum(document.body); else zurueck(document.body);
    kopf();
    for (const f of zuhoerer) { try { f(neu); } catch (e) { console.error(e); } }
  };

  function start() {
    kopf();
    if (sprache === "en") baum(document.body);
    beobachten();
    document.addEventListener("click", ev => {
      const b = ev.target.closest && ev.target.closest("[data-sprache-wahl]");
      if (b) { ev.preventDefault(); window.spracheSetzen(b.dataset.spracheWahl); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
