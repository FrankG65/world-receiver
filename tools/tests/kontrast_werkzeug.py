"""Hilfsfunktionen der Kontrast- und Layoutprüfung (WCAG-Kontrast gemessen am Bildschirmfoto). Von der Design-Prüfung übernommen."""
import asyncio, sys, json, io
from PIL import Image
from playwright.async_api import async_playwright
SIZES = [(1366, 768), (1920, 1080), (2560, 1440)]
COLLECT = r"""
() => {
  const sx = scrollX, sy = scrollY, res = { texte: [], ueberlauf: [], hoch: [], verdeckt: [], hscroll: document.documentElement.scrollWidth > innerWidth + 2 };
  const parse = c => { const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const effOpacity = el => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  const sichtbar = el => { const st = getComputedStyle(el); if (st.visibility === "hidden" || st.display === "none") return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  const name = el => el.id ? "#" + el.id : (el.closest("[id]") ? "#" + el.closest("[id]").id + " " : "") + el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : "");
  for (const el of document.querySelectorAll("#kopf *, #geraet *, #status *, #verbindungs-hinweis *")) {
    if (el.closest(".dialog, canvas, .tooltip, .auswahl-liste, .leaflet-container") || !sichtbar(el)) continue;
    const eigen = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
    if (eigen && !el.classList.contains("fuehrend") && !el.classList.contains("trenn") && !el.classList.contains("logo-zeichen") && effOpacity(el) > 0.55) {
      const r = el.getBoundingClientRect(), st = getComputedStyle(el);
      // nur sichtbare Zeilen: innerhalb eines scrollbaren Bereichs muss das Element im sichtbaren Ausschnitt liegen
      let imBild = true;
      for (let e2 = el.parentElement; e2 && e2 !== document.body; e2 = e2.parentElement) {
        const ov = getComputedStyle(e2).overflowY;
        if (ov === "auto" || ov === "scroll" || ov === "hidden") { const rc = e2.getBoundingClientRect(); if (r.top < rc.top - 1 || r.bottom > rc.bottom + 1) { imBild = false; break; } }
      }
      if (!imBild) continue;
      let box = null;
      for (let e2 = el; e2 && e2 !== document.body; e2 = e2.parentElement) { const s2 = getComputedStyle(e2); const bc = parse(s2.backgroundColor); if ((bc && bc[3] > 0.5) || s2.backgroundImage !== "none") { { const rb2 = e2.getBoundingClientRect(); if (e2.tagName === "BUTTON" || e2.classList.contains("taste") || e2.classList.contains("auswahl-knopf") || rb2.height < r.height * 3.2) box = e2; } break; } }
      const rb = box ? box.getBoundingClientRect() : null;
      res.texte.push({ n: name(el), t: el.textContent.trim().slice(0, 24), x: r.left + sx, y: r.top + sy, w: r.width, h: r.height, c: parse(st.color), fs: parseFloat(st.fontSize), fw: +st.fontWeight || 400, innen: rb ? [rb.left + sx, rb.top + sy, rb.width, rb.height] : null });
    }
  }
  for (const sel of ["#anzeige", ".frequenz", "#smeter-block", "#knopf-block", "#tastenfeld", "#modi", "#g-bw", "#g-vol", "#g-sq", "#g-agc", "#g-rec", "#g-rundfunk", "#g-amateur", "#g-dienste", "#jetzt-block", "#speicher-block", ".morse-werte", "#empf-info", ".kopf-knoepfe", ".wf-leiste"]) {
    const el = document.querySelector(sel); if (!el || !sichtbar(el)) continue;
    if (el.scrollWidth > el.clientWidth + 3 && getComputedStyle(el).overflowX !== "auto") res.ueberlauf.push(sel + " (" + el.scrollWidth + ">" + el.clientWidth + ")");
    const r = el.getBoundingClientRect();
    if (r.height > innerHeight * 0.9 && !["#wf-block"].includes(sel)) res.hoch.push(sel + " (" + Math.round(r.height) + " px)");
  }
  for (const sel of ["#drehknopf", "button[data-modus=usb]", "#bandbreite", "#lautstaerke", "#rauschsperre", "#btn-aufnahme", "#baender-rundfunk .taste", "#baender-amateur .taste", "#baender-dienste .taste", "#wf-zoom-ein", "#speicher-liste .sp-haupt", "#morse-kopieren", "#klartext-an", "#btn-empfaenger", "#design-wahl + .auswahl-knopf", ".schritt-wahl .auswahl-knopf"]) {
    const el = document.querySelector(sel); if (!el) { res.verdeckt.push(sel + " fehlt"); continue; }
    el.scrollIntoView({ block: "center", inline: "center" }); const r = el.getBoundingClientRect();
    const t = document.elementFromPoint(r.left + Math.min(r.width / 2, 15), r.top + r.height / 2);
    if (!t || !(t === el || el.contains(t) || t.contains(el) || t.closest("label") === el.closest("label"))) res.verdeckt.push(sel + " verdeckt von " + (t ? (t.id || t.className || t.tagName) : "nichts"));
  }
  window.scrollTo(0, 0);
  return res;
}
"""
def lum(c):
    def ch(v):
        v /= 255; return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2])
def kontrast(a, b):
    la, lb = lum(a), lum(b); hi, lo = max(la, lb), min(la, lb); return (hi + 0.05) / (lo + 0.05)
def hintergrund(img, t):
    # Schaltflächen: Hintergrund im Innenrand der Schaltfläche; sonst schmaler Ring um das Element
    if t.get("innen"):
        bx, by, bw, bh = t["innen"]
        x0, y0, x1, y1 = int(bx) + 3, int(by) + 3, int(bx + bw) - 3, int(by + bh) - 3
        x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(img.width, x1), min(img.height, y1)
        if x1 - x0 > 6 and y1 - y0 > 6:
            px = img.load(); werte = {}
            for x in range(x0, x1):
                for y in (y0, y0 + 1, y1 - 2, y1 - 1):
                    c = px[x, y][:3]; c = (c[0] // 6 * 6, c[1] // 6 * 6, c[2] // 6 * 6); werte[c] = werte.get(c, 0) + 1
            return max(werte.items(), key=lambda kv: kv[1])[0]
    x0, y0 = int(t["x"]) - 4, int(t["y"]) - 3; x1, y1 = int(t["x"] + t["w"]) + 4, int(t["y"] + t["h"]) + 3
    if x0 < 0 or y0 < 0 or x1 > img.width or y1 > img.height: return None
    px = img.load(); werte = {}
    for x in range(x0, x1):
        for y in (y0, y0 + 1, y1 - 2, y1 - 1):
            c = px[x, y][:3]; c = (c[0] // 6 * 6, c[1] // 6 * 6, c[2] // 6 * 6); werte[c] = werte.get(c, 0) + 1
    for y in range(y0, y1):
        for x in (x0, x0 + 1, x1 - 2, x1 - 1):
            c = px[x, y][:3]; c = (c[0] // 6 * 6, c[1] // 6 * 6, c[2] // 6 * 6); werte[c] = werte.get(c, 0) + 1
    if not werte: return None
    return max(werte.items(), key=lambda kv: kv[1])[0]
