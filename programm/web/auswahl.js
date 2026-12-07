// Eigene Auswahllisten im Stil des jeweiligen Designs.
// Das echte <select> bleibt (unsichtbar) erhalten, damit der übrige Programmcode unverändert funktioniert.
"use strict";

class Auswahl {
  constructor(sel) {
    this.sel = sel;
    const huelle = document.createElement("div");
    huelle.className = "auswahl";
    sel.parentNode.insertBefore(huelle, sel);
    huelle.appendChild(sel);
    sel.classList.add("auswahl-nativ");
    sel.tabIndex = -1;
    this.knopf = document.createElement("button");
    this.knopf.type = "button";
    this.knopf.className = "auswahl-knopf";
    this.knopf.setAttribute("aria-haspopup", "listbox");
    if (sel.hasAttribute("data-hilfe")) huelle.setAttribute("data-hilfe", sel.getAttribute("data-hilfe"));
    this.liste = document.createElement("div");
    this.liste.className = "auswahl-liste versteckt";
    this.liste.setAttribute("role", "listbox");
    huelle.append(this.knopf);
    document.body.appendChild(this.liste);
    this.huelle = huelle;
    this.knopf.addEventListener("click", e => { e.stopPropagation(); this.offen() ? this.zu() : this.auf(); });
    this.knopf.addEventListener("keydown", e => this._taste(e));
    document.addEventListener("mousedown", e => { if (this.offen() && !this.liste.contains(e.target) && !huelle.contains(e.target)) this.zu(); });
    window.addEventListener("resize", () => this.zu());
    sel.addEventListener("change", () => this.anzeigen());
    // Auch Änderungen per Programm (sel.value = …) sofort anzeigen
    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    const self = this;
    Object.defineProperty(sel, "value", { get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); self.anzeigen(); } });
    this.anzeigen();
    // Sprachwechsel: Knopf zeigt eine Kopie des Optionstexts – neu übernehmen, offene Liste schließen
    // Die Kopie der Hover-Hilfe an der Hülle und die aufgebaute Liste ebenfalls neu übernehmen.
    if (typeof spracheBeiWechsel === "function") spracheBeiWechsel(() => {
      if (sel.hasAttribute("data-hilfe")) huelle.setAttribute("data-hilfe", sel.getAttribute("data-hilfe"));
      this.anzeigen(); this.zu(); this.liste.innerHTML = "";
    });
  }

  offen() { return !this.liste.classList.contains("versteckt"); }

  anzeigen() {
    const o = this.sel.selectedOptions[0];
    // Kurzname für den Knopf, falls vorhanden (z. B. Designs mit langem Namen); englisch eigener Kurzname
    const kurz = o && (window.SPRACHE === "en" && o.dataset.kurzEn ? o.dataset.kurzEn : o.dataset.kurz);
    this.knopf.textContent = o ? (kurz ? (window.SPRACHE === "en" && !o.dataset.kurzEn && typeof tr === "function" ? tr(kurz) : kurz) : o.textContent) : "–";
  }

  aufbauen() {
    this.liste.innerHTML = "";
    const fuege = (o) => {
      const z = document.createElement("div");
      z.className = "auswahl-eintrag" + (o.selected ? " gewaehlt" : "");
      z.setAttribute("role", "option");
      z.textContent = o.textContent;
      if (o.title) z.title = o.title;
      z.dataset.wert = o.value;
      z.addEventListener("click", () => this.waehlen(o.value));
      this.liste.appendChild(z);
    };
    for (const k of this.sel.children) {
      if (k.tagName === "OPTGROUP") {
        const g = document.createElement("div");
        g.className = "auswahl-gruppe";
        g.textContent = k.label;
        this.liste.appendChild(g);
        for (const o of k.children) fuege(o);
      } else fuege(k);
    }
  }

  auf() {
    document.querySelectorAll(".auswahl-liste").forEach(l => l.classList.add("versteckt"));
    this.aufbauen();
    this.liste.classList.remove("versteckt");
    const r = this.knopf.getBoundingClientRect();
    const breite = Math.max(r.width, 180);
    this.liste.style.minWidth = breite + "px";
    const platzUnten = innerHeight - r.bottom - 10, platzOben = r.top - 10;
    const h = Math.min(this.liste.scrollHeight, Math.max(platzUnten, platzOben, 160));
    this.liste.style.maxHeight = h + "px";
    let x = r.left; if (x + this.liste.offsetWidth > innerWidth - 8) x = innerWidth - this.liste.offsetWidth - 8;
    this.liste.style.left = Math.max(8, x) + "px";
    this.liste.style.top = (platzUnten >= h || platzUnten >= platzOben ? r.bottom + 4 : r.top - h - 4) + "px";
    const g = this.liste.querySelector(".gewaehlt");
    if (g) g.scrollIntoView({ block: "nearest" });
    this.knopf.setAttribute("aria-expanded", "true");
  }

  zu() { this.liste.classList.add("versteckt"); this.knopf.setAttribute("aria-expanded", "false"); }

  waehlen(wert) {
    this.sel.value = wert;
    this.sel.dispatchEvent(new Event("change", { bubbles: true }));
    this.zu();
    this.knopf.focus();
  }

  _taste(e) {
    const opts = [...this.sel.options];
    let i = this.sel.selectedIndex;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); e.stopPropagation();
      i = Math.max(0, Math.min(opts.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
      this.waehlen(opts[i].value);
      if (this.offen()) this.auf();
    } else if (e.key === "Escape") { this.zu(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.offen() ? this.zu() : this.auf(); }
  }
}
