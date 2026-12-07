// Empfängerauswahl: Weltkarte, Liste, Filter, Favoriten, Standort, Linkliste
"use strict";

class Empfaengerwahl {
  constructor(app) {
    this.app = app;
    this.dlg = document.getElementById("dlg-empfaenger");
    this.liste = [];
    this.sort = { feld: "dist", auf: true };
    this.karte = null;
    this.marker = null;
    this.geladen = 0;
    this._init();
  }

  _init() {
    const d = this.dlg;
    d.querySelector(".schliessen").onclick = () => this.zu();
    d.addEventListener("mousedown", e => { if (e.target === d) this.zu(); });
    d.querySelectorAll("[data-etab]").forEach(b => {
      if (b.tagName === "BUTTON") b.onclick = () => this.tab(b.dataset.etab);
    });
    for (const id of ["f-suche", "f-dist", "f-frei", "f-ohnelimit", "f-fav"]) {
      document.getElementById(id).addEventListener("input", () => this.zeigen());
    }
    d.querySelectorAll("#empf-tabelle th[data-sort]").forEach(th => {
      th.onclick = () => {
        const f = th.dataset.sort;
        this.sort = { feld: f, auf: this.sort.feld === f ? !this.sort.auf : f !== "snr" && f !== "frei" };
        this.zeigen();
      };
    });
    document.getElementById("st-speichern").onclick = () => this._standortSpeichern();
  }

  async auf() {
    this.dlg.classList.remove("versteckt");
    this.tab("kiwi");
    const st = this.app.einst.standort;
    document.getElementById("st-name").value = st.name;
    const dez = SPRACHE === "en" ? "." : ",";   // Eingabe akzeptiert beides (siehe _standortSpeichern)
    document.getElementById("st-lat").value = String(st.lat).replace(".", dez);
    document.getElementById("st-lon").value = String(st.lon).replace(".", dez);
    if (!this.karte) this._karte();
    setTimeout(() => this.karte.invalidateSize(), 50);
    if (Date.now() - this.geladen > 10 * 60 * 1000) await this.laden();
    else this.zeigen();
    this._links();
  }

  zu() { this.dlg.classList.add("versteckt"); }

  tab(name) {
    this.dlg.querySelectorAll("button[data-etab]").forEach(b => b.classList.toggle("aktiv", b.dataset.etab === name));
    this.dlg.querySelectorAll("div.etab").forEach(t => t.classList.toggle("versteckt", t.dataset.etab !== name));
    if (name === "kiwi" && this.karte) setTimeout(() => this.karte.invalidateSize(), 30);
  }

  async laden() {
    document.getElementById("f-anzahl").textContent = "lade Verzeichnis …";
    try {
      const r = await fetch("/api/empfaenger");
      const j = await r.json();
      this.liste = j.receivers || [];
      this.geladen = Date.now();
      if (j.error && !this.liste.length) this.app.meldung("Empfängerverzeichnis konnte nicht geladen werden: " + j.error, true);
    } catch (e) {
      this.app.meldung("Empfängerverzeichnis nicht erreichbar: " + e, true);
    }
    this.zeigen();
  }

  _entfernungen() {
    const st = this.app.einst.standort;
    const rad = Math.PI / 180;
    for (const r of this.liste) {
      const dp = (r.lat - st.lat) * rad, dl = (r.lon - st.lon) * rad;
      const a = Math.sin(dp / 2) ** 2 + Math.cos(st.lat * rad) * Math.cos(r.lat * rad) * Math.sin(dl / 2) ** 2;
      r.dist = 2 * 6371 * Math.asin(Math.sqrt(a));
      r.frei = Math.max(0, r.users_max - r.users);
      // ext_api = wie viele „Fremdprogramme“ (alles außer der Kiwi-Webseite, also auch der Weltempfänger) der Betreiber zulässt
      r.gesperrt = r.ext_api === 0;
    }
  }

  gefiltert() {
    this._entfernungen();
    const q = document.getElementById("f-suche").value.trim().toLowerCase();
    const maxd = +document.getElementById("f-dist").value;
    const frei = document.getElementById("f-frei").checked;
    const ohne = document.getElementById("f-ohnelimit").checked;
    const fav = document.getElementById("f-fav").checked;
    document.getElementById("f-dist-wert").textContent = maxd >= 20000 ? "alle" : maxd.toLocaleString(LOC());
    const favs = new Set(this.app.einst.favoriten || []);
    let l = this.liste.filter(r => {
      if (q && !(r.name + " " + r.loc + " " + r.grid + " " + r.antenna).toLowerCase().includes(q)) return false;
      if (maxd < 20000 && r.dist > maxd) return false;
      if (frei && (r.frei <= 0 || r.gesperrt)) return false;
      if (ohne && r.limits) return false;
      if (fav && !favs.has(r.host + ":" + r.port)) return false;
      return true;
    });
    const { feld, auf } = this.sort;
    const v = r => feld === "name" ? r.name.toLowerCase() : feld === "dist" ? r.dist : feld === "frei" ? r.frei : (r.snr ?? -1);
    l.sort((a, b) => (v(a) < v(b) ? -1 : v(a) > v(b) ? 1 : 0) * (auf ? 1 : -1));
    return l;
  }

  zeigen() {
    const l = this.gefiltert();
    document.getElementById("f-anzahl").textContent = `${l.length} von ${this.liste.length} Empfängern`;
    const favs = new Set(this.app.einst.favoriten || []);
    const akt = this.app.empf ? this.app.empf.host + ":" + this.app.empf.port : "";
    const tb = this.dlg.querySelector("#empf-tabelle tbody");
    tb.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const r of l.slice(0, 400)) {
      const key = r.host + ":" + r.port;
      const tr = document.createElement("tr");
      if (key === akt) tr.className = "aktuell";
      const bereich = r.bands.map(b => `${fmtMhz(b[0])}–${fmtMhz(b[1])} MHz`).join(", ");
      tr.innerHTML = `
        <td><span class="fav ${favs.has(key) ? "an" : ""}" title="">★</span></td>
        <td><b data-roh>${esc(r.name)}</b><small><span data-roh>${esc(r.loc)}</span> · ${esc(bereich)}${r.antenna ? ` · <span>Antenne:</span> <span data-roh>${esc(r.antenna)}</span>` : ""}${r.limits ? " · <span>⏳ Zeitlimit</span>" : ""}${r.gesperrt ? " · <span>⛔ lässt keine Fremdprogramme zu (nur über seine eigene Webseite nutzbar)</span>" : r.ext_api ? ` · <span>für Programme wie dieses: ${r.ext_api} Plätze</span>` : ""}</small></td>
        <td class="mono">${Math.round(r.dist).toLocaleString(LOC())}</td>
        <td class="mono ${r.frei <= 0 ? "voll" : ""}">${r.users}/${r.users_max}</td>
        <td class="mono">${r.snr ?? "–"}</td>
        <td><button class="taste klein"${r.gesperrt ? ' disabled data-hilfe="Gesperrt|Der Betreiber dieses Empfängers lässt keine Fremdprogramme zu (Einstellung „ext_api“ = 0). Der Weltempfänger würde nach 10 Sekunden getrennt. Bitte einen anderen Empfänger wählen."' : ""}>${r.gesperrt ? "gesperrt" : "Verbinden"}</button></td>`;
      tr.querySelector(".fav").onclick = ev => { ev.stopPropagation(); this.app.favorit(key); this.zeigen(); };
      tr.querySelector("button").onclick = () => this.waehlen(r);
      tr.onclick = ev => { if (ev.target.tagName !== "BUTTON" && !ev.target.classList.contains("fav")) this.karte.setView([r.lat, r.lon], 7); };
      frag.appendChild(tr);
    }
    tb.appendChild(frag);
    this._markerSetzen(l);
  }

  waehlen(r) {
    this.zu();
    this.app.verbinden({ host: r.host, port: r.port, name: r.name, loc: r.loc, users_max: r.users_max, bands: r.bands, limits: r.limits });
  }

  _karte() {
    if (typeof L === "undefined") {
      document.getElementById("karte").innerHTML = '<p class="hinweis" style="padding:20px">Die Karte konnte nicht geladen werden (keine Verbindung zum Kartendienst). Die Liste rechts funktioniert trotzdem.</p>';
      this.karte = { invalidateSize() {}, setView() {} };
      return;
    }
    const st = this.app.einst.standort;
    this.karte = L.map("karte", { worldCopyJump: true }).setView([st.lat, st.lon], 4);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 12, attribution: "© OpenStreetMap-Mitwirkende",
    }).addTo(this.karte);
    this.marker = L.layerGroup().addTo(this.karte);
    this.ich = L.circleMarker([st.lat, st.lon], { radius: 8, color: "#fff", weight: 2, fillColor: "#1e6fff", fillOpacity: 1 })
      .bindTooltip("Mein Standort").addTo(this.karte);
  }

  _markerSetzen(l) {
    if (!this.marker) return;
    this.marker.clearLayers();
    const st = this.app.einst.standort;
    if (this.ich) this.ich.setLatLng([st.lat, st.lon]);
    for (const r of l) {
      const farbe = r.frei <= 0 ? "#e53935" : r.frei <= 1 ? "#fb8c00" : "#2e9d4f";
      const m = L.circleMarker([r.lat, r.lon], { radius: 5, color: "#000", weight: 1, fillColor: farbe, fillOpacity: .9 });
      const div = document.createElement("div");
      // Name, Ort, Antenne: Eigennamen (data-roh); die übrigen Zeilen werden übersetzt
      div.innerHTML = `<b data-roh>${esc(r.name)}</b><br><span data-roh>${esc(r.loc)}</span><br>Entfernung: ${Math.round(r.dist).toLocaleString(LOC())} km<br>Plätze belegt: ${r.users} von ${r.users_max}${r.limits ? "<br>⏳ mit Zeitlimit" : ""}${r.antenna ? `<br><span>Antenne:</span> <span data-roh>${esc(r.antenna)}</span>` : ""}<br>`;
      const b = document.createElement("button");
      b.textContent = r.frei > 0 ? "Verbinden" : "Voll – trotzdem versuchen";
      b.onclick = () => this.waehlen(r);
      div.appendChild(b);
      m.bindPopup(div);
      m.bindTooltip(() => { const t = document.createElement("span"); t.setAttribute("data-roh", ""); t.textContent = r.name; return t; });
      this.marker.addLayer(m);
    }
  }

  async _links() {
    const box = document.getElementById("link-liste");
    if (box.childElementCount) return;
    try {
      const l = await (await fetch("/api/websdr")).json();
      for (const e of l) {
        const d = document.createElement("div");
        d.className = "eintrag";
        d.setAttribute("data-hilfe", `${e.name}|Klicken: öffnet ${e.url} in einem neuen Browserfenster.\n${e.info}`);
        d.innerHTML = `<div><b>${esc(e.name)}</b><br><small>${esc(e.info)}</small></div><div class="mono">${esc(e.bereich)}</div>`;
        d.onclick = () => window.open(e.url, "_blank", "noopener");
        box.appendChild(d);
      }
    } catch (e) { box.textContent = "Liste nicht verfügbar."; }
  }

  _standortSpeichern() {
    const lat = parseFloat(document.getElementById("st-lat").value.replace(",", "."));
    const lon = parseFloat(document.getElementById("st-lon").value.replace(",", "."));
    if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180)) {
      this.app.meldung("Ungültige Koordinaten. Beispiel: Breite 51,16  Länge 10,45", true);
      return;
    }
    this.app.einst.standort = { name: document.getElementById("st-name").value || "Standort", lat, lon };
    this.app.speichern();
    this.app.meldung("Standort übernommen. Entfernungen werden neu berechnet.");
    this.tab("kiwi");
    if (this.karte && this.karte.setView) this.karte.setView([lat, lon], 5);
    this.zeigen();
  }
}

function fmtMhz(khz) { return (khz / 1000).toLocaleString(LOC(), { maximumFractionDigits: 1 }); }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
