"""Empfängerverzeichnis (KiwiSDR-Liste) und Sendeplan (EiBi), jeweils zwischengespeichert."""
import asyncio
import csv
import datetime as dt
import io
import json
import math
import os
import re
import time

import aiohttp

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "daten")


def _beschreibbar(ordner):
    try:
        os.makedirs(ordner, exist_ok=True)
        probe = os.path.join(ordner, ".schreibprobe")
        with open(probe, "w", encoding="utf-8") as f: f.write("x")
        os.remove(probe)
        return True
    except OSError:
        return False


# Einstellungen, Protokoll und Zwischenspeicher: im Programmordner; ist der schreibgeschützt (z. B. Windows „C:\Programme“),
# dann im Benutzerordner (%APPDATA%\Weltempfaenger bzw. ~/.local/share/weltempfaenger)
if _beschreibbar(DATA):
    SCHREIB = DATA
else:
    SCHREIB = os.path.join(os.environ.get("APPDATA") or os.path.join(os.path.expanduser("~"), ".local", "share"),
                           "Weltempfaenger" if os.name == "nt" else "weltempfaenger")
    os.makedirs(SCHREIB, exist_ok=True)
CACHE = os.path.join(SCHREIB, "cache")
os.makedirs(CACHE, exist_ok=True)

KIWI_URL = "http://rx.linkfanel.net/kiwisdr_com.js"
KIWI_MAX_AGE = 6 * 3600          # Verzeichnis höchstens alle 6 Stunden neu laden
EIBI_MAX_AGE = 7 * 24 * 3600     # Sendeplan höchstens wöchentlich neu laden
UA = {"User-Agent": "Weltempfaenger/1.0 (privates Hobbyprojekt)"}


def season_code(now=None):
    """EiBi-Saison: A = Sommerzeit (letzter So im März bis letzter So im Oktober), B = Winter."""
    now = now or dt.datetime.now(dt.timezone.utc)
    y = now.year

    def last_sunday(month):
        d = dt.datetime(y, month + 1, 1, tzinfo=dt.timezone.utc) - dt.timedelta(days=1)
        return d - dt.timedelta(days=(d.weekday() + 1) % 7)
    a_start, b_start = last_sunday(3), last_sunday(10)
    if now < a_start:
        return "b%02d" % ((y - 1) % 100)
    if now < b_start:
        return "a%02d" % (y % 100)
    return "b%02d" % (y % 100)


def haversine(lat1, lon1, lat2, lon2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


async def _download(url, path, max_age, binary=False):
    """Lädt url nach path, wenn die Datei fehlt oder älter als max_age ist. Liefert (Pfad, Alter, Fehler)."""
    err = None
    fresh = os.path.exists(path) and time.time() - os.path.getmtime(path) < max_age
    if not fresh:
        try:
            async with aiohttp.ClientSession(headers=UA, timeout=aiohttp.ClientTimeout(total=60)) as s:
                async with s.get(url) as r:
                    if r.status != 200:
                        raise RuntimeError(f"HTTP {r.status}")
                    data = await r.read()
            tmp = path + ".tmp"
            with open(tmp, "wb") as f:
                f.write(data)
            os.replace(tmp, path)
        except Exception as e:
            err = f"{e.__class__.__name__}: {e}"
    if not os.path.exists(path):
        return None, None, err or "nicht vorhanden"
    return path, time.time() - os.path.getmtime(path), err


class Verzeichnis:
    def __init__(self):
        self.lock = asyncio.Lock()
        self.kiwi = []
        self.kiwi_mtime = 0
        self.kiwi_error = None
        self.eibi = []
        self.eibi_mtime = 0
        self.eibi_error = None
        self.eibi_season = None

    # --------------------------------------------------------------- KiwiSDR
    async def kiwi_list(self):
        async with self.lock:
            path, age, err = await _download(KIWI_URL, os.path.join(CACHE, "kiwisdr_com.js"), KIWI_MAX_AGE)
            self.kiwi_error = err
            if path and os.path.getmtime(path) != self.kiwi_mtime:
                self.kiwi = self._parse_kiwi(path)
                self.kiwi_mtime = os.path.getmtime(path)
            return {"receivers": self.kiwi, "age_s": age, "error": err}

    @staticmethod
    def _parse_kiwi(path):
        with open(path, encoding="utf-8", errors="replace") as f:
            txt = f.read()
        start = txt.index("[")
        end = txt.rindex("]")
        body = re.sub(r",\s*\]$", "]", txt[start:end + 1].strip())
        body = re.sub(r",\s*}", "}", body)
        raw = json.loads(body)
        out = []
        for r in raw:
            if r.get("offline") == "yes" or r.get("status") != "active":
                continue
            m = re.match(r"\(?\s*([-\d.]+)\s*,\s*([-\d.]+)", r.get("gps", ""))
            if not m:
                continue
            lat, lon = float(m.group(1)), float(m.group(2))
            url = r.get("url", "")
            hm = re.match(r"https?://([^:/]+)(?::(\d+))?", url)
            if not hm:
                continue
            host, port = hm.group(1), int(hm.group(2) or 80)
            bands = []
            for part in r.get("bands", "0-30000000").split(","):
                try:
                    a, b = part.split("-")
                    bands.append([int(float(a)) / 1000, int(float(b)) / 1000])
                except ValueError:
                    pass
            hw = r.get("sdr_hw", "")
            def num(k, d=0):
                try:
                    return int(r.get(k, d))
                except (TypeError, ValueError):
                    return d
            snr = r.get("snr", "")
            try:
                snr_v = max(int(x) for x in snr.split(",") if x.strip())
            except ValueError:
                snr_v = None
            out.append({
                "id": r.get("id", url),
                "name": r.get("name", "?"),
                "loc": r.get("loc", ""),
                "lat": lat, "lon": lon,
                "host": host, "port": port, "url": url,
                "users": num("users"), "users_max": num("users_max", 4),
                "ext_api": num("ext_api", 0),
                "limits": "Limits" in hw,
                "drm": "DRM" in hw,
                "gps": "GPS" in hw,
                "antenna": r.get("antenna", ""),
                "bands": bands,
                "snr": snr_v,
                "asl": num("asl"),
                "grid": r.get("grid", ""),
                "hw": "KiwiSDR 2" if "KiwiSDR 2" in hw else "KiwiSDR",
            })
        return out

    # --------------------------------------------------------------- EiBi
    async def eibi_load(self):
        async with self.lock:
            season = season_code()
            path = os.path.join(CACHE, f"sked-{season}.csv")
            url = f"http://www.eibispace.de/dx/sked-{season}.csv"
            p, age, err = await _download(url, path, EIBI_MAX_AGE)
            if p is None:
                # Notfall: irgendeine vorhandene ältere Liste verwenden
                old = sorted(f for f in os.listdir(CACHE) if f.startswith("sked-") and f.endswith(".csv"))
                if old:
                    p = os.path.join(CACHE, old[-1])
            self.eibi_error = err
            if p and (os.path.getmtime(p) != self.eibi_mtime or self.eibi_season != p):
                self.eibi = self._parse_eibi(p)
                self.eibi_mtime = os.path.getmtime(p)
                self.eibi_season = p
            return len(self.eibi)

    @staticmethod
    def _parse_eibi(path):
        with open(path, "rb") as f:
            txt = f.read().decode("latin-1")
        rows = []
        reader = csv.reader(io.StringIO(txt), delimiter=";")
        next(reader, None)
        for r in reader:
            if len(r) < 9:
                continue
            try:
                khz = float(r[0])
            except ValueError:
                continue
            t = r[1].split("-")
            try:
                t0, t1 = int(t[0]), int(t[1])
            except (ValueError, IndexError):
                t0, t1 = 0, 2400
            rows.append({
                "khz": khz, "t0": t0, "t1": t1, "days": r[2].strip(),
                "itu": r[3].strip(), "station": r[4].strip(), "lng": r[5].strip(),
                "target": r[6].strip(), "remarks": r[7].strip(),
                "start": r[9].strip() if len(r) > 9 else "",
                "stop": r[10].strip() if len(r) > 10 else "",
            })
        return rows

    def eibi_query(self, f_from, f_to, only_now=True, now=None):
        now = now or dt.datetime.now(dt.timezone.utc)
        hhmm = now.hour * 100 + now.minute
        out = []
        for e in self.eibi:
            if e["khz"] < f_from or e["khz"] > f_to:
                continue
            active = _time_active(e, hhmm) and _day_active(e["days"], now) and _date_active(e, now)
            if only_now and not active:
                continue
            d = dict(e)
            d["active"] = active
            d["lng_name"] = lang_name(e["lng"])
            d["itu_name"] = ITU.get(e["itu"], e["itu"])
            out.append(d)
        out.sort(key=lambda x: (x["khz"], x["t0"]))
        return out


def _time_active(e, hhmm):
    t0, t1 = e["t0"], e["t1"]
    if t1 == 2400 and t0 == 0:
        return True
    if t0 <= t1:
        return t0 <= hhmm < t1
    return hhmm >= t0 or hhmm < t1


DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]


def _day_active(spec, now):
    if not spec or spec in ("irr", "alt"):
        return True
    wd = now.weekday()
    if re.fullmatch(r"\d+[A-Z][a-z]{2}", spec):     # einzelnes Datum, z. B. 24Dec
        try:
            d = dt.datetime.strptime(spec + str(now.year), "%d%b%Y")
            return d.month == now.month and d.day == now.day
        except ValueError:
            return True
    if re.fullmatch(r"[1-7]+", spec):
        return str(wd + 1) in spec
    for part in spec.split(","):
        part = part.strip()
        m = re.fullmatch(r"(\d)\.([A-Z][a-z])", part)      # z. B. 2.Su = zweiter Sonntag im Monat
        if m and m.group(2) in DAYS:
            if DAYS.index(m.group(2)) == wd and (now.day - 1) // 7 + 1 == int(m.group(1)):
                return True
            continue
        m = re.fullmatch(r"([A-Z][a-z])-([A-Z][a-z])", part)
        if m and m.group(1) in DAYS and m.group(2) in DAYS:
            a, b = DAYS.index(m.group(1)), DAYS.index(m.group(2))
            if (a <= b and a <= wd <= b) or (a > b and (wd >= a or wd <= b)):
                return True
            continue
        for i in range(0, len(part), 2):
            if part[i:i + 2] == DAYS[wd]:
                return True
    return False


def _date_active(e, now):
    def parse(s):
        if not re.fullmatch(r"\d{4}", s or ""):
            return None
        try:
            return dt.date(now.year, int(s[2:]), int(s[:2]))
        except ValueError:
            return None
    a, b = parse(e["start"]), parse(e["stop"])
    today = now.date()
    if a and today < a and not (b and b < a):
        return False
    if b and today > b and not (a and b < a):
        return False
    return True


LANG = {
    "D": "Deutsch", "E": "Englisch", "F": "Französisch", "S": "Spanisch", "R": "Russisch",
    "A": "Arabisch", "M": "Chinesisch (Mandarin)", "C": "Chinesisch", "K": "Koreanisch",
    "J": "Japanisch", "P": "Portugiesisch", "I": "Italienisch", "NL": "Niederländisch",
    "VN": "Vietnamesisch", "TB": "Tibetisch", "HA": "Hausa", "HI": "Hindi", "UK": "Ukrainisch",
    "T": "Thai", "TU": "Türkisch", "FS": "Farsi", "PS": "Paschtu", "DR": "Dari", "UI": "Uigurisch",
    "CA": "Kantonesisch", "AM": "Amharisch", "MO": "Mongolisch", "NO": "Norwegisch",
    "SR": "Serbisch", "ARO": "Aromunisch", "HU": "Ungarisch", "PL": "Polnisch", "RO": "Rumänisch",
    "CZ": "Tschechisch", "GR": "Griechisch", "SWE": "Schwedisch", "FI": "Finnisch",
    "B": "Birmanisch", "IN": "Indonesisch", "KH": "Khmer", "BE": "Bengali", "UR": "Urdu",
    "SWA": "Suaheli", "ML": "Malaiisch", "TAG": "Tagalog", "HB": "Hebräisch",
    "-CW": "Morsezeichen", "-TS": "Zeitzeichen", "-HF": "Funkfernschreiben/HF-Daten",
    "-TY": "Fernschreiben (RTTY)", "-MX": "Musik", "-FX": "Wetterfax", "-EC": "leere Trägerwelle",
}


def lang_name(code):
    if not code:
        return ""
    parts = [p.strip() for p in code.split(",")]
    return ", ".join(LANG.get(p, p) for p in parts)


ITU = {
    "D": "Deutschland", "AUT": "Österreich", "SUI": "Schweiz", "F": "Frankreich", "G": "Großbritannien",
    "I": "Italien", "E": "Spanien", "POR": "Portugal", "HOL": "Niederlande", "BEL": "Belgien",
    "LUX": "Luxemburg", "DNK": "Dänemark", "NOR": "Norwegen", "S": "Schweden", "FIN": "Finnland",
    "POL": "Polen", "CZE": "Tschechien", "SVK": "Slowakei", "HNG": "Ungarn", "ROU": "Rumänien",
    "BUL": "Bulgarien", "GRC": "Griechenland", "TUR": "Türkei", "RUS": "Russland", "UKR": "Ukraine",
    "BLR": "Belarus", "USA": "USA", "CAN": "Kanada", "MEX": "Mexiko", "CUB": "Kuba", "B": "Brasilien",
    "ARG": "Argentinien", "CHN": "China", "TWN": "Taiwan", "J": "Japan", "KOR": "Südkorea",
    "KRE": "Nordkorea", "IND": "Indien", "PAK": "Pakistan", "IRN": "Iran", "ARS": "Saudi-Arabien",
    "EGY": "Ägypten", "MRC": "Marokko", "ALG": "Algerien", "TUN": "Tunesien", "NIG": "Nigeria",
    "AFS": "Südafrika", "AUS": "Australien", "NZL": "Neuseeland", "VTN": "Vietnam", "THA": "Thailand",
    "INS": "Indonesien", "PHL": "Philippinen", "MLA": "Malaysia", "SNG": "Singapur", "ISR": "Israel",
    "IRL": "Irland", "ISL": "Island", "EST": "Estland", "LVA": "Lettland", "LTU": "Litauen",
    "MDA": "Moldau", "SRB": "Serbien", "HRV": "Kroatien", "SVN": "Slowenien", "BIH": "Bosnien",
    "ALB": "Albanien", "MKD": "Nordmazedonien", "ARM": "Armenien", "GEO": "Georgien", "AZE": "Aserbaidschan",
    "KAZ": "Kasachstan", "UZB": "Usbekistan", "MNG": "Mongolei", "ETH": "Äthiopien", "KEN": "Kenia",
    "MDG": "Madagaskar", "ASC": "Ascension", "GUF": "Franz.-Guayana", "CLN": "Sri Lanka", "BGD": "Bangladesch",
    "NPL": "Nepal", "AFG": "Afghanistan", "IRQ": "Irak", "SYR": "Syrien", "JOR": "Jordanien",
    "KWT": "Kuwait", "UAE": "Ver. Arab. Emirate", "OMA": "Oman", "QAT": "Katar", "YEM": "Jemen",
    "VAT": "Vatikan", "MCO": "Monaco", "MLT": "Malta", "CYP": "Zypern", "PRU": "Peru", "CLM": "Kolumbien",
    "VEN": "Venezuela", "EQA": "Ecuador", "BOL": "Bolivien", "CHL": "Chile", "URG": "Uruguay", "PRG": "Paraguay",
}


# ---------------------------------------------------------------- Rufzeichen-Präfixe (cty.dat)
CTY_URL = "https://www.country-files.com/cty/cty.dat"
CTY_MAX_AGE = 30 * 24 * 3600

LAENDER_DE = {
    "Fed. Rep. of Germany": "Deutschland", "Austria": "Österreich", "Switzerland": "Schweiz", "Liechtenstein": "Liechtenstein",
    "France": "Frankreich", "Corsica": "Korsika (Frankreich)", "England": "England", "Scotland": "Schottland", "Wales": "Wales",
    "Northern Ireland": "Nordirland", "Isle of Man": "Isle of Man", "Jersey": "Jersey", "Guernsey": "Guernsey", "Shetland Islands": "Shetlandinseln",
    "Ireland": "Irland", "Netherlands": "Niederlande", "Belgium": "Belgien", "Luxembourg": "Luxemburg", "Denmark": "Dänemark",
    "Faroe Islands": "Färöer", "Greenland": "Grönland", "Norway": "Norwegen", "Svalbard": "Spitzbergen", "Jan Mayen": "Jan Mayen",
    "Bear Island": "Bäreninsel", "Sweden": "Schweden", "Finland": "Finnland", "Aland Islands": "Åland-Inseln", "Market Reef": "Märket-Riff",
    "Estonia": "Estland", "Latvia": "Lettland", "Lithuania": "Litauen", "Poland": "Polen", "Czech Republic": "Tschechien",
    "Slovak Republic": "Slowakei", "Hungary": "Ungarn", "Slovenia": "Slowenien", "Croatia": "Kroatien", "Bosnia-Herzegovina": "Bosnien-Herzegowina",
    "Serbia": "Serbien", "Montenegro": "Montenegro", "North Macedonia": "Nordmazedonien", "Republic of Kosovo": "Kosovo", "Albania": "Albanien",
    "Greece": "Griechenland", "Crete": "Kreta", "Dodecanese": "Dodekanes", "Mount Athos": "Berg Athos", "Bulgaria": "Bulgarien",
    "Romania": "Rumänien", "Moldova": "Moldau", "Ukraine": "Ukraine", "Belarus": "Belarus", "European Russia": "Russland (europäischer Teil)",
    "Asiatic Russia": "Russland (asiatischer Teil)", "Kaliningrad": "Kaliningrad (Russland)", "Franz Josef Land": "Franz-Josef-Land",
    "Italy": "Italien", "Sardinia": "Sardinien", "Sicily": "Sizilien", "African Italy": "Lampedusa (Italien)", "Vatican City": "Vatikan",
    "San Marino": "San Marino", "Malta": "Malta", "Spain": "Spanien", "Balearic Islands": "Balearen", "Canary Islands": "Kanarische Inseln",
    "Ceuta & Melilla": "Ceuta und Melilla", "Portugal": "Portugal", "Madeira Islands": "Madeira", "Azores": "Azoren", "Andorra": "Andorra",
    "Monaco": "Monaco", "Gibraltar": "Gibraltar", "Iceland": "Island", "Cyprus": "Zypern", "UK Base Areas on Cyprus": "Britische Basen auf Zypern",
    "European Turkey": "Türkei (europäischer Teil)", "Asiatic Turkey": "Türkei", "Georgia": "Georgien", "Armenia": "Armenien",
    "Azerbaijan": "Aserbaidschan", "Kazakhstan": "Kasachstan", "Uzbekistan": "Usbekistan", "Kyrgyzstan": "Kirgisistan", "Tajikistan": "Tadschikistan",
    "Turkmenistan": "Turkmenistan", "Israel": "Israel", "Palestine": "Palästina", "Lebanon": "Libanon", "Syria": "Syrien", "Jordan": "Jordanien",
    "Iraq": "Irak", "Iran": "Iran", "Saudi Arabia": "Saudi-Arabien", "Kuwait": "Kuwait", "Bahrain": "Bahrain", "Qatar": "Katar",
    "United Arab Emirates": "Vereinigte Arabische Emirate", "Oman": "Oman", "Yemen": "Jemen", "Afghanistan": "Afghanistan", "Pakistan": "Pakistan",
    "India": "Indien", "Sri Lanka": "Sri Lanka", "Nepal": "Nepal", "Bhutan": "Bhutan", "Bangladesh": "Bangladesch", "Maldives": "Malediven",
    "China": "China", "Hong Kong": "Hongkong", "Macao": "Macau", "Taiwan": "Taiwan", "Mongolia": "Mongolei", "Japan": "Japan",
    "Republic of Korea": "Südkorea", "DPR of Korea": "Nordkorea", "Vietnam": "Vietnam", "Laos": "Laos", "Cambodia": "Kambodscha",
    "Thailand": "Thailand", "Myanmar": "Myanmar", "West Malaysia": "Malaysia (West)", "East Malaysia": "Malaysia (Ost)", "Singapore": "Singapur",
    "Indonesia": "Indonesien", "Philippines": "Philippinen", "Brunei Darussalam": "Brunei", "Timor - Leste": "Osttimor",
    "Australia": "Australien", "New Zealand": "Neuseeland", "Papua New Guinea": "Papua-Neuguinea", "Fiji": "Fidschi", "Samoa": "Samoa",
    "Tonga": "Tonga", "Vanuatu": "Vanuatu", "Solomon Islands": "Salomonen", "New Caledonia": "Neukaledonien", "French Polynesia": "Französisch-Polynesien",
    "Hawaii": "Hawaii (USA)", "Alaska": "Alaska (USA)", "Guam": "Guam (USA)", "United States": "USA", "Canada": "Kanada", "Mexico": "Mexiko",
    "Puerto Rico": "Puerto Rico (USA)", "US Virgin Islands": "Amerikanische Jungferninseln", "Cuba": "Kuba", "Jamaica": "Jamaika",
    "Haiti": "Haiti", "Dominican Republic": "Dominikanische Republik", "Bahamas": "Bahamas", "Bermuda": "Bermuda", "Guatemala": "Guatemala",
    "Belize": "Belize", "Honduras": "Honduras", "El Salvador": "El Salvador", "Nicaragua": "Nicaragua", "Costa Rica": "Costa Rica", "Panama": "Panama",
    "Colombia": "Kolumbien", "Venezuela": "Venezuela", "Ecuador": "Ecuador", "Galapagos Islands": "Galápagos-Inseln", "Peru": "Peru",
    "Bolivia": "Bolivien", "Brazil": "Brasilien", "Paraguay": "Paraguay", "Uruguay": "Uruguay", "Argentina": "Argentinien", "Chile": "Chile",
    "Easter Island": "Osterinsel", "Falkland Islands": "Falklandinseln", "Antarctica": "Antarktis", "Guyana": "Guyana", "Suriname": "Suriname",
    "French Guiana": "Französisch-Guayana", "Trinidad & Tobago": "Trinidad und Tobago", "Barbados": "Barbados", "Martinique": "Martinique",
    "Guadeloupe": "Guadeloupe", "Aruba": "Aruba", "Curacao": "Curaçao", "Bonaire": "Bonaire", "Egypt": "Ägypten", "Libya": "Libyen",
    "Tunisia": "Tunesien", "Algeria": "Algerien", "Morocco": "Marokko", "Western Sahara": "Westsahara", "Sudan": "Sudan",
    "Republic of South Sudan": "Südsudan", "Ethiopia": "Äthiopien", "Eritrea": "Eritrea", "Djibouti": "Dschibuti", "Somalia": "Somalia",
    "Kenya": "Kenia", "Uganda": "Uganda", "Tanzania": "Tansania", "Rwanda": "Ruanda", "Burundi": "Burundi", "Dem. Rep. of the Congo": "Demokratische Republik Kongo",
    "Republic of the Congo": "Republik Kongo", "Gabon": "Gabun", "Cameroon": "Kamerun", "Nigeria": "Nigeria", "Niger": "Niger", "Chad": "Tschad",
    "Central African Republic": "Zentralafrikanische Republik", "Ghana": "Ghana", "Togo": "Togo", "Benin": "Benin", "Cote d'Ivoire": "Elfenbeinküste",
    "Liberia": "Liberia", "Sierra Leone": "Sierra Leone", "Guinea": "Guinea", "Guinea-Bissau": "Guinea-Bissau", "Senegal": "Senegal",
    "The Gambia": "Gambia", "Mali": "Mali", "Burkina Faso": "Burkina Faso", "Mauritania": "Mauretanien", "Cabo Verde": "Kap Verde",
    "Angola": "Angola", "Zambia": "Sambia", "Zimbabwe": "Simbabwe", "Malawi": "Malawi", "Mozambique": "Mosambik", "Botswana": "Botswana",
    "Namibia": "Namibia", "South Africa": "Südafrika", "Lesotho": "Lesotho", "Kingdom of Eswatini": "Eswatini", "Madagascar": "Madagaskar",
    "Mauritius": "Mauritius", "Reunion Island": "Réunion", "Seychelles": "Seychellen", "Comoros": "Komoren", "Mayotte": "Mayotte",
    "Equatorial Guinea": "Äquatorialguinea", "Sao Tome & Principe": "São Tomé und Príncipe", "St. Helena": "St. Helena", "Ascension Island": "Ascension",
    "Canary Is.": "Kanarische Inseln", "Sov Mil Order of Malta": "Malteserorden", "United Nations HQ": "UNO-Hauptquartier", "ITU HQ": "ITU-Hauptquartier",
}


async def cty_laden(verz):
    path = os.path.join(CACHE, "cty.dat")
    p, age, err = await _download(CTY_URL, path, CTY_MAX_AGE)
    if not p:
        return {"praefixe": {}, "rufzeichen": {}, "fehler": err}
    with open(p, encoding="latin-1") as f:
        txt = f.read()
    praefixe, exakt = {}, {}
    for block in txt.split(";"):
        block = block.strip()
        if not block:
            continue
        kopf, _, rest = block.partition("\n")
        teile = [t.strip() for t in kopf.split(":")]
        if len(teile) < 8:
            continue
        land = teile[0]
        name = LAENDER_DE.get(land, land)
        haupt = teile[7].lstrip("*")
        praefixe.setdefault(haupt, name)
        for eintrag in rest.replace("\n", " ").split(","):
            e = re.sub(r"[\(\[\{<~].*$", "", eintrag.strip())
            if not e:
                continue
            if e.startswith("="):
                exakt[e[1:]] = name
            else:
                praefixe[e] = name
    return {"praefixe": praefixe, "rufzeichen": exakt, "fehler": err, "quelle": "country-files.com cty.dat"}


# ---------------------------------------------------------------- DX-Cluster-Spots (HamQTH, öffentlich)
SPOT_URL = "https://www.hamqth.com/dxc_csv.php?limit=500"
_spots = {"zeit": 0, "liste": [], "fehler": None}


async def spots_holen():
    """Holt höchstens einmal pro Minute die letzten 500 öffentlichen DX-Cluster-Spots."""
    if time.time() - _spots["zeit"] < 60:
        return _spots
    _spots["zeit"] = time.time()
    try:
        async with aiohttp.ClientSession(headers=UA, timeout=aiohttp.ClientTimeout(total=20)) as s:
            async with s.get(SPOT_URL) as r:
                txt = await r.text(errors="replace")
        liste = []
        for z in txt.splitlines():
            f = z.split("^")
            if len(f) < 10:
                continue
            try:
                khz = float(f[1])
            except ValueError:
                continue
            liste.append({"ruf": f[2].strip().upper(), "khz": khz, "spotter": f[0].strip(), "kommentar": f[3].strip(),
                          "zeit": f[4].strip(), "land": f[9].strip(), "band": f[8].strip()})
        _spots["liste"] = liste
        _spots["fehler"] = None
    except Exception as e:
        _spots["fehler"] = f"{e.__class__.__name__}: {e}"
    return _spots
