"""Ambil foto produk resmi untuk laptop di assets/js/catalog.js.

Sumber (tanpa akun, gratis):
  - Lenovo : PSREF (psref.lenovo.com/syspool/Sys/Image/...)
  - ASUS   : API pencarian dukungan asus.com (odinapi.asus.com)
  - Apple  : halaman spesifikasi support.apple.com (gambar cdsassets.apple.com)
  - Lainnya: tabel manual tools/photo_urls.json  {"Nama laptop": "https://...jpg"}

Hasil: assets/images/db/<slug>.webp + assets/js/photos.js (peta nama -> file).
Laptop yang sudah punya foto dilewati, jadi aman dijalankan berulang (misalnya oleh GitHub Actions).

Pakai:  pip install pillow requests
        python tools/fetch_photos.py            (semua yang belum punya foto)
        python tools/fetch_photos.py --only Lenovo
"""
import io, json, os, re, sys, time, argparse
import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAT = os.path.join(ROOT, "assets", "js", "catalog.js")
OUTDIR = os.path.join(ROOT, "assets", "images", "db")
MAP_JS = os.path.join(ROOT, "assets", "js", "photos.js")
MANUAL = os.path.join(ROOT, "tools", "photo_urls.json")
SKIP_JSON = os.path.join(ROOT, "tools", "photo_skip.json")
SRC_JSON = os.path.join(ROOT, "tools", "photo_sources.json")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
S = requests.Session(); S.headers.update(UA)


def rows():
    src = open(CAT, encoding="utf-8").read()
    body = src[src.index("const L2=[") + 9: src.index("];\n(function")] + "]"
    return json.loads(body)


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def get(url, **kw):
    for i in range(3):
        try:
            r = S.get(url, timeout=30, **kw)
            return r
        except requests.RequestException:
            time.sleep(2 + i * 3)
    return None


def is_image(r):
    return r is not None and r.status_code == 200 and r.headers.get("content-type", "").startswith("image") and len(r.content) > 8000


# ---------------- Lenovo PSREF ----------------
def lenovo(name, url):
    m = name[len("Lenovo "):]
    m = re.sub(r"\s*\(.*?\)", "", m)
    bases = {m}
    bases.add(re.sub(r"\b(\d)i\b", r"\1", m))                 # Slim 3i -> Slim 3
    bases.add(re.sub(r"\bSlim (\d)i\b", r"Slim \1", m))
    bases.add(m.replace("Gaming 3", "Gaming 3").replace("5i", "5").replace("7i", "7"))
    if m.startswith("V14"): bases.add("V14 " + m.split(" ", 1)[1])
    for b in list(bases):
        b2 = b.replace("Pro X", "ProX").replace(" Aura Edition", "")
        bases.add(b2)
        if b.startswith("IdeaPad Slim"): bases.add(b.replace("IdeaPad Slim", "IdeaPad"))   # 2020-2022: IdeaPad 3/5
        if re.search(r"\d[A-Z]{2,3}\d{1,2}$", b): bases.add(b + "H")                          # Legion 2020: ...05H
        if b.startswith(("ThinkPad", "ThinkBook")) and not b.endswith(("Intel", "AMD")):
            bases.update({b + " Intel", b + " AMD"})
    first = m.split()[0]
    folders = [first, "Lenovo", "Lenovo_V_Series"] if first.startswith("V1") else [first]
    seen = []
    for b in bases:
        key = b.replace(" ", "_").replace("-", "_")
        for fo in dict.fromkeys(folders):
            for suf in ("CT1_01", "CT1_02", "CT2_01"):
                u = f"https://psref.lenovo.com/syspool/Sys/Image/{fo}/{key}/{key}_{suf}.png"
                if u in seen: continue
                seen.append(u)
                time.sleep(0.3)   # sopan ke server PSREF (terlalu cepat -> diblokir sementara)
                r = get(u)
                if is_image(r): return r.content, u
    return None, None


# ---------------- ASUS ----------------
# gambar pengganti/umum di hasil pencarian ASUS yang bukan foto laptop
ASUS_BAD = ("a8474d45-4dd5-41af-a6bc-b7ea6e155cbb", "3f5e38ef-4a2d-4ab5-83ab-153c20d05d43",
            "a38d526c-7029-4d8f-ac8b-cf206a3a373c", "oUBZh9nl2kpCoAmV", "5id48iyxIDohtgMw", "c8XK21FBINw36Y2J")
def asus(name, url):
    # Hanya mencari dengan kode model (mis. UX3405MA). Pencarian nama bebas sering
    # mengembalikan produk lain (router, casing PC, power bank), jadi tidak dipakai.
    code = name.split()[-1]
    if not re.search(r"[A-Z]{1,3}\d{3,4}[A-Z0-9]*$", code): return None, None
    for k in [code]:
        for typ in ("support", "products"):
            r = get("https://odinapi.asus.com/recent-data/apiv2/SearchResult", params={
                "SystemCode": "asus", "WebsiteCode": "id", "SearchKey": k, "SearchType": typ, "SearchPDLine": "",
                "SearchPDLine2": "", "PDLineFilter": "", "TopicFilter": "", "CateFilter": "", "PageSize": 5, "Pages": 1,
                "LocalFlag": 0, "siteID": "www", "sitelang": ""}, headers={"Origin": "https://www.asus.com", "Referer": "https://www.asus.com/"})
            try: lst = r.json()["Result"]["List"]
            except Exception: continue
            for it in lst:
                iu = it.get("ImageUrl") or it.get("ProductImage") or ""
                nm = re.sub("<[^>]+>", "", it.get("Name", ""))
                if not iu or code.upper() not in nm.upper().replace(" ", ""):
                    continue
                if any(b in iu for b in ASUS_BAD): continue
                if iu.startswith("//"): iu = "https:" + iu
                ri = get(iu)
                if is_image(ri): return ri.content, iu
    # Cadangan: katalog global ASUS/ROG. Kartu produk memuat SalesModelName (mis. G513QM-HQ287T)
    # dan daftar gambar resmi, jadi kodenya bisa dicocokkan dengan pasti.
    r = get("https://odinapi.asus.com/recent-data/apiv2/SearchResult", params={
        "SystemCode": "asus", "WebsiteCode": "global", "SearchKey": code, "SearchType": "products", "SearchPDLine": "",
        "SearchPDLine2": "", "PDLineFilter": "", "TopicFilter": "", "CateFilter": "", "PageSize": 10, "Pages": 1,
        "LocalFlag": 0, "siteID": "www", "sitelang": ""}, headers={"Origin": "https://www.asus.com", "Referer": "https://www.asus.com/"})
    try: lst = r.json()["Result"]["List"]
    except Exception: lst = []
    for it in lst:
        sm = str(it.get("SalesModelName", "")).upper()
        fam = re.findall(r"\(([A-Z]{1,3}\d{3,4}[A-Z]{0,2})\)", re.sub("<[^>]+>", "", it.get("Name", "")).upper())
        if not (sm.startswith(code.upper()) or any(len(f) >= 5 and code.upper().startswith(f) for f in fam)):
            continue
        for img in (it.get("ImageList") or []):
            for iu in (img.get("ImageURL") or [])[:1]:
                if iu.startswith("//"): iu = "https:" + iu
                iu = re.sub(r"/w\d+$", "/w800", iu)
                if any(b in iu for b in ASUS_BAD): continue
                ri = get(iu)
                if is_image(ri): return ri.content, iu
    return None, None


# ---------------- Apple ----------------
def apple(name, url):
    m = re.search(r"support\.apple\.com/[a-z-]*/?(\d{5,6})", url or "")
    if not m: return None, None
    r = get(f"https://support.apple.com/en-us/{m.group(1)}")
    if r is None or r.status_code != 200: return None, None
    cands = re.findall(r'https://cdsassets\.apple\.com/[^"\' ]+?\.(?:png|jpg)', r.text)
    cands = [c for c in cands if "portimage" not in c and "port" not in c.rsplit("/", 1)[-1]] or cands
    for c in cands:
        ri = get(c)
        if is_image(ri): return ri.content, c
    return None, None


# ---------------- Acer (gambar model di server unduhan resmi) ----------------
def acer(name, url):
    w = name.split()[1:]; code = w[-1]; fam = w[0]
    B = "https://global-download.acer.com/Image/ModelPictures/"
    if code.startswith("TMP"):
        keys = [f"Notebook/TravelMate {code[2:]}", f"Notebook/TravelMate {code}"]
    else:
        keys = [f"Notebook/{fam} {code}", f"Notebook/{' '.join(w[:2])} {code}", f"Ultra-thin/{code}", f"Notebook/{code}"]
    for k in dict.fromkeys(keys):
        u = B + requests.utils.quote(k) + ".png"
        r = get(u)
        if is_image(r): return r.content, u
    return None, None


def manual_src(name, url, table):
    u = table.get(name)
    if not u: return None, None
    r = get(u)
    return (r.content, u) if is_image(r) else (None, None)


def save(content, path):
    im = Image.open(io.BytesIO(content))
    im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") or "transparency" in im.info else im.convert("RGB")
    bb = im.getbbox() if im.mode == "RGBA" else None
    if bb: im = im.crop(bb)
    im.thumbnail((720, 520), Image.LANCZOS)
    im.save(path, "WEBP", quality=80, method=6)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--only"); ap.add_argument("--limit", type=int, default=0)
    a = ap.parse_args()
    os.makedirs(OUTDIR, exist_ok=True)
    table = json.load(open(MANUAL, encoding="utf-8")) if os.path.exists(MANUAL) else {}
    skip = set(json.load(open(SKIP_JSON, encoding="utf-8")).get("skip", [])) if os.path.exists(SKIP_JSON) else set()
    done = {}
    if os.path.exists(MAP_JS):
        t = open(MAP_JS, encoding="utf-8").read()
        done = json.loads(t[t.index("{"): t.rindex("}") + 1])
    src = {}
    if os.path.exists(SRC_JSON):
        src = json.load(open(SRC_JSON, encoding="utf-8"))
    n_new = 0
    for r in rows():
        name, link = r[0], r[16]
        brand = name.split()[0]
        if a.only and brand != a.only: continue
        if name in done and os.path.exists(os.path.join(ROOT, done[name])): continue
        if name in skip and name not in table: continue
        fn = {"Lenovo": lenovo, "ASUS": asus, "Apple": apple, "Acer": acer}.get(brand)
        content, u = (None, None)
        if name in table: content, u = manual_src(name, link, table)
        if not content and fn: content, u = fn(name, link)
        if not content:
            print("  -", name); continue
        rel = f"assets/images/db/{slug(name)}.webp"
        try: save(content, os.path.join(ROOT, rel))
        except Exception as e:
            print("  ! gagal simpan", name, e); continue
        done[name] = rel; src[name] = u; n_new += 1
        print("  +", name)
        if a.limit and n_new >= a.limit: break
    with open(MAP_JS, "w", encoding="utf-8") as f:
        f.write("/* Peta foto produk resmi (dibuat otomatis oleh tools/fetch_photos.py) */\nconst PHOTO=" +
                json.dumps(dict(sorted(done.items())), ensure_ascii=False, indent=0) + ";\n")
    json.dump(src, open(SRC_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"selesai: {n_new} foto baru, total {len(done)}")


if __name__ == "__main__":
    main()
