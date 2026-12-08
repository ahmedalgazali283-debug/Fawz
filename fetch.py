#!/usr/bin/env python3
# FAWZ data fetcher — real ESPN endpoints only.
import json, os, sys, time, urllib.request, urllib.error, hashlib
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
LOGOS = os.path.join(ROOT, "assets", "logos")
RAW = "/tmp/fawz_raw"
for d in (DATA, LOGOS, RAW):
    os.makedirs(d, exist_ok=True)

UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"}

def get(url, cache=None, tries=3):
    if cache and os.path.exists(cache) and os.path.getsize(cache) > 400:
        return open(cache, "rb").read()
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=25) as r:
                b = r.read()
            if cache:
                open(cache, "wb").write(b)
            return b
        except Exception as e:
            last = e
            time.sleep(1.2 * (i + 1))
    print("  ! fail", url, last, file=sys.stderr)
    return None

def jget(url, cache):
    b = get(url, cache)
    if not b:
        return None
    try:
        return json.loads(b)
    except Exception as e:
        print("  ! json", url, e, file=sys.stderr)
        return None

# ---------------------------------------------------------------- leagues
LEAGUES = [
    ("eng.1",  "الدوري الإنجليزي الممتاز", "Premier League",          "إنجلترا",   "England",   "europe", 1),
    ("esp.1",  "الدوري الإسباني",          "LaLiga",                   "إسبانيا",   "Spain",     "europe", 1),
    ("ita.1",  "الدوري الإيطالي",          "Serie A",                  "إيطاليا",   "Italy",     "europe", 1),
    ("ger.1",  "الدوري الألماني",          "Bundesliga",               "ألمانيا",   "Germany",   "europe", 1),
    ("fra.1",  "الدوري الفرنسي",           "Ligue 1",                  "فرنسا",     "France",    "europe", 1),
    ("uefa.champions", "دوري أبطال أوروبا", "UEFA Champions League",   "أوروبا",    "Europe",    "europe", 1),
    ("uefa.europa",    "الدوري الأوروبي",   "UEFA Europa League",       "أوروبا",    "Europe",    "europe", 1),
    ("uefa.europa.conf", "دوري المؤتمر",    "UEFA Conference League",   "أوروبا",    "Europe",    "europe", 1),
    ("ned.1",  "الدوري الهولندي",          "Eredivisie",               "هولندا",    "Netherlands", "europe", 0),
    ("por.1",  "الدوري البرتغالي",         "Primeira Liga",            "البرتغال",  "Portugal",  "europe", 0),
    ("tur.1",  "الدوري التركي",            "Süper Lig",                "تركيا",     "Turkey",    "europe", 0),
    ("bel.1",  "الدوري البلجيكي",          "Pro League",               "بلجيكا",    "Belgium",   "europe", 0),
    ("sco.1",  "الدوري الاسكتلندي",        "Scottish Premiership",     "اسكتلندا",  "Scotland",  "europe", 0),
    ("gre.1",  "الدوري اليوناني",          "Super League Greece",      "اليونان",   "Greece",    "europe", 0),
    ("rus.1",  "الدوري الروسي",            "Russian Premier League",   "روسيا",     "Russia",    "europe", 0),
    ("aut.1",  "الدوري النمساوي",          "Austrian Bundesliga",      "النمسا",    "Austria",   "europe", 0),
    ("sui.1",  "الدوري السويسري",          "Swiss Super League",       "سويسرا",    "Switzerland","europe", 0),
    ("den.1",  "الدوري الدنماركي",         "Danish Superliga",         "الدنمارك",  "Denmark",   "europe", 0),
    ("nor.1",  "الدوري النرويجي",          "Eliteserien",              "النرويج",   "Norway",    "europe", 0),
    ("swe.1",  "الدوري السويدي",           "Allsvenskan",              "السويد",    "Sweden",    "europe", 0),
    ("pol.1",  "الدوري البولندي",          "Ekstraklasa",              "بولندا",    "Poland",    "europe", 0),
    ("cze.1",  "الدوري التشيكي",           "Czech First League",       "التشيك",    "Czechia",   "europe", 0),
    ("ukr.1",  "الدوري الأوكراني",         "Ukrainian Premier League", "أوكرانيا",  "Ukraine",   "europe", 0),
    ("cro.1",  "الدوري الكرواتي",          "HNL",                      "كرواتيا",   "Croatia",   "europe", 0),
    ("srb.1",  "الدوري الصربي",            "Serbian SuperLiga",        "صربيا",     "Serbia",    "europe", 0),
    ("rou.1",  "الدوري الروماني",          "Liga I",                   "رومانيا",   "Romania",   "europe", 0),
    ("eng.2",  "دوري البطولة الإنجليزية",  "EFL Championship",         "إنجلترا",   "England",   "europe", 0),
    ("esp.2",  "دوري الدرجة الثانية الإسباني", "LaLiga 2",             "إسبانيا",   "Spain",     "europe", 0),
    ("ita.2",  "دوري الدرجة الثانية الإيطالي", "Serie B",              "إيطاليا",   "Italy",     "europe", 0),
    ("ger.2",  "دوري الدرجة الثانية الألماني", "2. Bundesliga",        "ألمانيا",   "Germany",   "europe", 0),
    ("fra.2",  "دوري الدرجة الثانية الفرنسي", "Ligue 2",               "فرنسا",     "France",    "europe", 0),
    ("usa.1",  "الدوري الأمريكي",          "MLS",                      "أمريكا",    "USA",       "americas", 1),
    ("mex.1",  "الدوري المكسيكي",          "Liga MX",                  "المكسيك",   "Mexico",    "americas", 0),
    ("bra.1",  "الدوري البرازيلي",         "Brasileirão",              "البرازيل",  "Brazil",    "americas", 1),
    ("arg.1",  "الدوري الأرجنتيني",        "Liga Profesional",         "الأرجنتين", "Argentina", "americas", 0),
    ("ksa.1",  "دوري روشن السعودي",        "Saudi Pro League",         "السعودية",  "Saudi Arabia", "mena", 1),
    ("uae.1",  "الدوري الإماراتي",         "UAE Pro League",           "الإمارات",  "UAE",       "mena", 0),
    ("egy.1",  "الدوري المصري",            "Egyptian Premier League",  "مصر",       "Egypt",     "mena", 1),
    ("mar.1",  "البطولة الاحترافية",       "Botola Pro",               "المغرب",    "Morocco",   "mena", 0),
    ("qat.1",  "دوري نجوم قطر",            "Qatar Stars League",       "قطر",       "Qatar",     "mena", 0),
    ("kuw.1",  "الدوري الكويتي",           "Kuwait Premier League",    "الكويت",    "Kuwait",    "mena", 0),
    ("jpn.1",  "الدوري الياباني",          "J1 League",                "اليابان",   "Japan",     "asia", 0),
    ("kor.1",  "الدوري الكوري",            "K League 1",               "كوريا الجنوبية", "South Korea", "asia", 0),
    ("aus.1",  "الدوري الأسترالي",         "A-League",                 "أستراليا",  "Australia", "asia", 0),
]

def parse_standings(slug):
    url = f"https://site.api.espn.com/apis/v2/sports/soccer/{slug}/standings"
    d = jget(url, os.path.join(RAW, f"st_{slug.replace('.','_')}.json"))
    if not d:
        return [], None
    rows = []
    season = None
    for ch in d.get("children") or []:
        st = (ch.get("standings") or {})
        if not st.get("entries"):
            continue
        for ch2 in (st.get("children") or []) or [None]:
            pass
        season = st.get("season") or season
        for e in st["entries"]:
            t = e.get("team") or {}
            stats = {s.get("name"): s.get("value") for s in (e.get("stats") or [])}
            logo = ""
            for lg in (t.get("logos") or []):
                href = lg.get("href") or ""
                if href:
                    logo = href
                    break
            rows.append({
                "id": str(t.get("id") or ""),
                "slug": t.get("slug") or "",
                "name": t.get("displayName") or t.get("name") or "",
                "short": t.get("shortDisplayName") or t.get("abbreviation") or "",
                "abbr": t.get("abbreviation") or "",
                "logo": logo,
                "color": t.get("color"),
                "note": stats.get("note") or "",
                "gp": stats.get("gamesPlayed"), "w": stats.get("wins"), "d": stats.get("ties"),
                "l": stats.get("losses"), "gf": stats.get("pointsFor"), "ga": stats.get("pointsAgainst"),
                "gd": stats.get("pointDifferential"), "pts": stats.get("points"),
                "rank": stats.get("rank") or (len(rows) + 1),
                "form": stats.get("form") or "",
            })
        break
    return rows, season

def parse_events(date_str):
    url = f"https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard?dates={date_str}"
    d = jget(url, os.path.join(RAW, f"sb_{date_str}.json"))
    if not d:
        return []
    out = []
    for e in d.get("events") or []:
        comp = (e.get("competitions") or [{}])[0]
        cs = comp.get("competitors") or []
        if len(cs) < 2:
            continue
        home = next((c for c in cs if c.get("homeAway") == "home"), cs[0])
        away = next((c for c in cs if c.get("homeAway") == "away"), cs[1])
        lg = ((comp.get("competitions") or [{}])[0] if False else None)
        league = (e.get("season") or {})
        lid = ""
        slug = ""
        lname = ""
        lname_ar = ""
        for lref in (((e.get("links") or []) and []) or []):
            pass
        # league info lives in e["competitions"][0]["league"] or top-level
        lgobj = (comp.get("league") or {})
        slug = lgobj.get("slug") or ""
        lname = lgobj.get("name") or ""
        lid = str(lgobj.get("id") or "")
        if not slug:
            for u in (e.get("links") or []):
                href = u.get("href") or ""
                if "/soccer/" in href:
                    parts = href.split("/soccer/")[-1].split("/")
                    if parts and "." in parts[0]:
                        slug = parts[0]
                        break
        st = (comp.get("status") or {}).get("type") or {}
        def team(c):
            t = c.get("team") or {}
            return {
                "id": str(t.get("id") or ""),
                "name": t.get("displayName") or t.get("name") or "",
                "short": t.get("shortDisplayName") or "",
                "abbr": t.get("abbreviation") or "",
                "logo": (t.get("logo") or ((t.get("logos") or [{}])[0].get("href")) or ""),
                "score": c.get("score"),
                "winner": c.get("winner"),
                "form": c.get("form"),
            }
        out.append({
            "id": e.get("id"),
            "date": e.get("date"),
            "slug": slug,
            "league": lname,
            "leagueId": lid,
            "name": e.get("name") or "",
            "shortName": e.get("shortName") or "",
            "state": st.get("state") or "pre",
            "detail": st.get("detail") or "",
            "clock": st.get("displayClock") or "",
            "completed": bool(st.get("completed")),
            "home": team(home),
            "away": team(away),
            "venue": ((comp.get("venue") or {}).get("fullName") or ""),
            "city": (((comp.get("venue") or {}).get("address") or {}).get("city") or ""),
            "attendance": comp.get("attendance"),
            "broadcasts": [b.get("names", [""])[0] for b in (comp.get("broadcasts") or []) if b.get("names")],
            "link": ((e.get("links") or [{}])[0].get("href") or ""),
        })
    return out

def main():
    # 1) standings
    leagues_out = []
    teams_index = {}
    for slug, ar, en, car, cen, region, top in LEAGUES:
        print("· standings", slug)
        rows, season = parse_standings(slug)
        if not rows:
            continue
        leagues_out.append({"slug": slug, "ar": ar, "en": en, "countryAr": car, "countryEn": cen,
                            "region": region, "top": top, "season": season})
        for r in rows:
            if not r["id"]:
                continue
            t = teams_index.setdefault(r["id"], {"id": r["id"], "slug": r["slug"], "name": r["name"],
                                                 "short": r["short"], "abbr": r["abbr"], "color": r["color"],
                                                 "leagues": []})
            if slug not in t["leagues"]:
                t["leagues"].append(slug)
            if r["logo"] and not t.get("logoUrl"):
                t["logoUrl"] = r["logo"]
            t["name"] = t["name"] or r["name"]

    # 2) matches: 5 back + 6 forward
    from datetime import date, timedelta
    today = date(2026, 12, 7)
    dates = [(today + timedelta(days=o)).strftime("%Y%m%d") for o in range(-5, 7)]
    events = []
    for ds in dates:
        print("· scoreboard", ds)
        events.extend(parse_events(ds))
    events.sort(key=lambda e: (e["date"] or ""))

    # 3) news per league (top leagues only)
    news = []
    for slug, ar, en, *_ in LEAGUES:
        if not any(l["slug"] == slug and l["top"] for l in leagues_out):
            continue
        print("· news", slug)
        d = jget(f"https://site.api.espn.com/apis/site/v2/sports/soccer/{slug}/news?limit=8",
                 os.path.join(RAW, f"nw_{slug.replace('.','_')}.json"))
        if not d:
            continue
        for a in d.get("articles") or []:
            img = ""
            for im in (a.get("images") or []):
                if im.get("url"):
                    img = im["url"]
                    break
            news.append({
                "id": a.get("dataSourceIdentifier") or a.get("id") or "",
                "headline": a.get("headline") or "",
                "desc": a.get("description") or "",
                "published": a.get("published") or "",
                "image": img,
                "league": slug,
                "url": ((a.get("links") or {}).get("web") or {}).get("href") or "",
            })

    # 4) logos
    todo = [(tid, t.get("logoUrl")) for tid, t in teams_index.items() if t.get("logoUrl")]
    def dl(item):
        tid, url = item
        ext = ".png"
        h = hashlib.md5(url.encode()).hexdigest()[:8]
        fn = f"{tid}_{h}{ext}"
        path = os.path.join(LOGOS, fn)
        if not os.path.exists(path) or os.path.getsize(path) < 500:
            b = get(url, None, tries=2)
            if not b or len(b) < 500:
                return tid, None
            open(path, "wb").write(b)
        return tid, os.path.getsize(path)
    print("· logos", len(todo))
    with ThreadPoolExecutor(max_workers=12) as ex:
        for _tid, _size in ex.map(dl, todo):
            pass
    # rebuild logo path mapping deterministically
    for tid, url in todo:
        h = hashlib.md5(url.encode()).hexdigest()[:8]
        fn = f"{tid}_{h}.png"
        p = os.path.join(LOGOS, fn)
        if os.path.exists(p) and os.path.getsize(p) > 500:
            teams_index[tid]["logo"] = f"assets/logos/{fn}"
            teams_index[tid].pop("logoUrl", None)
        else:
            teams_index[tid]["logo"] = teams_index[tid].get("logoUrl") or ""
            teams_index[tid].pop("logoUrl", None)

    teams = [t for t in teams_index.values() if t["logo"]]
    print("teams", len(teams), "events", len(events), "news", len(news))

    def dump(name, obj):
        p = os.path.join(DATA, name)
        with open(p, "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
        print("wrote", name, os.path.getsize(p) // 1024, "KB")

    dump("leagues.json", leagues_out)
    dump("teams.json", teams)
    dump("matches.json", events)
    dump("news.json", news)

if __name__ == "__main__":
    main()
