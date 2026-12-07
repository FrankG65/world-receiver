-- pandoc-Filter gegen unschöne Umbrüche im Fließtext (Code bleibt unverändert):
-- 1. Datumsangaben (2026-12-05) und Kürzel mit Zahl/Kürzel (GPL-3.0, NOAA-15, CC-BY-SA): geschützter Bindestrich (U+2011).
-- 2. Bereiche „7000–7040“: nach dem Halbgeviertstrich zwischen Ziffern ein Wortverbinder (U+2060), damit nicht dort umbrochen wird.
-- 3. Zahl und Einheit („7074 kHz“, „20 m“, „17:05 UTC“), „z. B.“, „d. h.“, „ca. 5“, „Nr. 1“, „Version 1.6.0“:
--    geschütztes Leerzeichen (U+00A0) statt normalem Leerzeichen.
local NBSP = "\u{00A0}"
local EINHEIT = {}
for _, e in ipairs({"Hz", "kHz", "MHz", "GHz", "mHz", "m", "km", "cm", "mm", "W", "kW", "mW", "µW", "dB", "dBm", "dBµV", "dBi", "dBd",
                    "s", "ms", "µs", "min", "h", "%", "€", "Bd", "Baud", "baud", "WpM", "wpm", "V", "mV", "µV", "A", "mA", "°", "Ω",
                    "UTC", "Uhr", "MB", "GB", "KB", "kB", "kbit/s", "bit/s", "Bit", "bit", "px", "dpi", "Tokens", "tokens", "Zeilen",
                    "lines", "Bits", "bits", "Designs", "designs", "Tage", "days", "Jahre", "years", "Std.", "Min.", "Sek."}) do
  EINHEIT[e] = true
end
local VOR = {["ca."] = true, ["Nr."] = true, ["No."] = true, ["S."] = true, ["p."] = true, ["Version"] = true, ["version"] = true,
             ["Kapitel"] = true, ["chapter"] = true, ["Design"] = true, ["design"] = true, ["Stufe"] = true, ["level"] = true,
             ["Schritt"] = true, ["step"] = true, ["approx."] = true, ["about"] = false}
local ABK = {["z."] = "B.", ["d."] = "h.", ["u."] = "a.", ["e."] = "g.", ["i."] = "e.", ["o."] = "ä."}

function Str(el)
  local t = el.text
  t = t:gsub("(%d%d%d%d)%-(%d%d)%-(%d%d)", "%1‑%2‑%3")
  t = t:gsub("(%u%u+)%-(%d)", "%1‑%2")
  t = t:gsub("(%u%u+)%-(%u%u+)", "%1‑%2")
  t = t:gsub("(%u%u+)%-(%u%u+)", "%1‑%2")   -- zweimal für CC-BY-SA
  t = t:gsub("(%d)–(%d)", "%1–\u{2060}%2")
  if t ~= el.text then return pandoc.Str(t) end
end

local function zahl_ende(s) return s:match("%d[%)]?$") ~= nil end
local function einheit_anfang(s)
  local w = s:gsub("[%.,;:%)!%?“”\"]+$", "")
  return EINHEIT[w] or EINHEIT[s]
end

function Inlines(inl)
  local i = 1
  while i <= #inl - 2 do
    local a, sp, b = inl[i], inl[i + 1], inl[i + 2]
    if a.t == "Str" and sp.t == "Space" and b.t == "Str" then
      local verbinden = (zahl_ende(a.text) and einheit_anfang(b.text))
                     or (VOR[a.text] and b.text:match("^%d"))
                     or (ABK[a.text] and b.text:sub(1, #ABK[a.text]) == ABK[a.text])
      if verbinden then
        inl[i] = pandoc.Str(a.text .. NBSP .. b.text)
        inl:remove(i + 1); inl:remove(i + 1)
        -- nicht weiterschieben: „ca. 5 kHz“ wird so in zwei Schritten zusammengefasst
      else
        i = i + 1
      end
    else
      i = i + 1
    end
  end
  return inl
end
