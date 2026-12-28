"""Membuat assets/css/shapes.css: bentuk Material 3 Expressive yang berganti setiap satu putaran.

Ukuran sudut diambil dari MaterialShapes.kt (AndroidX, lisensi Apache 2.0). Setiap bentuk diubah
menjadi poligon dengan jumlah titik yang sama supaya browser bisa mengubah satu ke yang lain dengan mulus.
Menjalankan: python tools/shapes.py   (urutan bentuk diatur di ORDER)
"""
import math
from pathlib import Path

N = 144          # titik per bentuk
SMALL = 72       # titik untuk ukuran kecil (teks berjalan), supaya ringan di ponsel
HOLD = 0.2       # bagian awal dan akhir putaran saat bentuk diam


def star(n, inner, r, turn=0.0):
    """RoundedPolygon.star: sudut luar dan dalam bergantian."""
    out = []
    for i in range(2 * n):
        a, d = math.pi * i / n + math.radians(turn), 1.0 if i % 2 == 0 else inner
        out.append((d * math.cos(a), d * math.sin(a), r))
    return out


def custom(points, reps, mirror=False, c=0.5):
    """customPolygon: potongan sudut diputar (dan dicerminkan) mengelilingi pusat."""
    pol = [(math.atan2(y - c, x - c), math.hypot(x - c, y - c), r) for x, y, r in points]
    out = []
    if not mirror:
        for k in range(reps):
            out += [(a + 2 * math.pi * k / reps, d, r) for a, d, r in pol]
    else:
        sec, last = math.pi / reps, len(pol) - 1
        for k in range(2 * reps):
            for idx in range(len(pol)):
                i = idx if k % 2 == 0 else last - idx
                if i > 0 or k % 2 == 0:
                    a, d, r = pol[i]
                    out.append((sec * k + (a if k % 2 == 0 else sec - a + 2 * pol[0][0]), d, r))
    return [(d * math.cos(a), d * math.sin(a), r) for a, d, r in out]


def outline(v):
    """Garis tepi dengan sudut membulat; radius mengecil sendiri kalau sisinya terlalu pendek."""
    n, unit, cut = len(v), [], []
    for i in range(n):
        p, a, b = v[i], v[i - 1], v[(i + 1) % n]
        la, lb = math.dist(p[:2], a[:2]), math.dist(p[:2], b[:2])
        d1, d2 = ((a[0] - p[0]) / la, (a[1] - p[1]) / la), ((b[0] - p[0]) / lb, (b[1] - p[1]) / lb)
        cos = d1[0] * d2[0] + d1[1] * d2[1]
        sin = math.sqrt(max(0.0, 1 - cos * cos))
        unit.append((d1, d2))
        cut.append(p[2] * (cos + 1) / sin if sin > 1e-3 else 0.0)
    fit = []
    for i in range(n):
        need, side = cut[i] + cut[(i + 1) % n], math.dist(v[i][:2], v[(i + 1) % n][:2])
        fit.append(side / need if need > side else 1.0)
    pts = []
    for i in range(n):
        (px, py, r), (d1, d2) = v[i], unit[i]
        c = cut[i] * min(fit[i - 1], fit[i])
        if c < 1e-4 or r < 1e-4:
            pts.append((px, py))
            continue
        rr = r * c / cut[i]
        mx, my = d1[0] + d2[0], d1[1] + d2[1]
        m, h = math.hypot(mx, my), math.hypot(rr, c)
        cx, cy = px + mx / m * h, py + my / m * h
        a0 = math.atan2(py + d1[1] * c - cy, px + d1[0] * c - cx)
        a1 = math.atan2(py + d2[1] * c - cy, px + d2[0] * c - cx)
        da = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
        pts += [(cx + rr * math.cos(a0 + da * k / 40), cy + rr * math.sin(a0 + da * k / 40)) for k in range(41)]
    return pts


def polygon(v, n=N):
    """n jari-jari pada sudut yang sama rata, dimulai dari atas, dengan jarak terjauh 50%."""
    pts, rad = outline(v), []
    for k in range(n):
        t = 2 * math.pi * k / n - math.pi / 2 + 1e-7
        ux, uy, best = math.cos(t), math.sin(t), 0.0
        for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
            s0, s1 = ux * y0 - uy * x0, ux * y1 - uy * x1
            if s0 * s1 <= 0 and s0 != s1:
                f = s0 / (s0 - s1)
                best = max(best, ux * (x0 + f * (x1 - x0)) + uy * (y0 + f * (y1 - y0)))
        rad.append(best)
    top = max(rad)
    xy = [(50 + 50 * r / top * math.sin(2 * math.pi * k / n), 50 - 50 * r / top * math.cos(2 * math.pi * k / n)) for k, r in enumerate(rad)]
    return "polygon(" + ",".join(f"{x:.1f}% {y:.1f}%".replace(".0%", "%") for x, y in xy) + ")"


SHAPES = {
    "sunny": star(8, .8, .15),
    "very-sunny": custom([(.5, 1.08, .085), (.358, .843, .085)], 8),
    "soft-burst": custom([(.193, .277, .053), (.176, .055, .053)], 10),
    "cookie-4": custom([(1.237, 1.236, .258), (.5, .918, .233)], 4),
    "cookie-6": custom([(.723, .884, .394), (.5, 1.099, .398)], 6),
    "cookie-7": star(7, .75, .5, -90),
    "cookie-9": star(9, .8, .5, -90),
    "cookie-12": star(12, .8, .5, -90),
    "clover-4": custom([(.5, .074, 0), (.725, -.099, .476)], 4, True),
    "clover-8": custom([(.5, .036, 0), (.758, -.101, .209)], 8),
    "puffy-diamond": custom([(.87, .13, .146), (.818, .357, 0), (1.0, .332, .853)], 4, True),
    "pentagon": custom([(.5, -.009, .172), (1.03, .365, .164), (.828, .97, .169)], 1, True),
}
ORDER = ["sunny", "cookie-4", "cookie-9", "clover-4", "very-sunny", "cookie-6",
         "clover-8", "pentagon", "soft-burst", "cookie-7", "puffy-diamond", "cookie-12"]


def main():
    P, n = {k: polygon(SHAPES[k]) for k in ORDER}, len(ORDER)
    pc = lambda x: f"{x * 100:.2f}".rstrip("0").rstrip(".") + "%"

    def frames(points):
        rows = []
        for i, k in enumerate(ORDER):
            at = [(i - HOLD) / n, i / n, (i + HOLD) / n] if i else [0, HOLD / n, 1 - HOLD / n, 1]
            rows.append(f"  /* {k} */ {','.join(map(pc, at))}{{clip-path:{polygon(SHAPES[k], points)}}}")
        return "\n".join(rows)

    css = f"""/* Dibuat otomatis oleh tools/shapes.py, jangan disunting langsung.
   Bentuk Material 3 Expressive (parameter dari AndroidX MaterialShapes.kt, Apache 2.0).
   .msh berputar satu kali setiap --t, dan setiap putaran berganti ke bentuk berikutnya.
   --d = mulai dari bentuk ke berapa (0-{n - 1}). */
.msh,.marquee-track span::after,.crew-i::after{{--t:3s;--d:0;display:inline-block;width:.62em;height:.62em;background:currentColor;clip-path:{P[ORDER[0]]};
  animation:msh-turn var(--t) cubic-bezier(.6,.05,.25,1) var(--o,0s) infinite,msh-morph calc(var(--t)*{n}) linear calc(var(--o,0s) - var(--d)*var(--t)) infinite}}
/* hanya bergerak selama bagiannya terlihat di layar. Di teks berjalan, fx.js mengisi --o (waktu berjalan)
   supaya dua salinan kata yang sama selalu berada di bentuk yang sama. */
.marquee-track span::after{{animation-name:msh-turn,msh-morph-s}}
.marquee-track span:not(.on)::after{{animation:none}}
.big:not(.vis) .msh,.sig:not(.vis) .msh,.crew li:not(.act) .crew-i::after{{animation-play-state:paused}}
@keyframes msh-turn{{to{{transform:rotate(360deg)}}}}
@keyframes msh-morph{{
{frames(N)}
}}
@keyframes msh-morph-s{{
{frames(SMALL)}
}}
"""
    out = Path(__file__).resolve().parent.parent / "assets/css/shapes.css"
    out.write_text(css, encoding="utf-8", newline="\n")
    print(out.name, len(css) // 1024, "KB,", n, "bentuk")


if __name__ == "__main__":
    main()
