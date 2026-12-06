"""Vintage seamless pattern pack: 10 A5 designs in one vector PDF.

Each design is a square tile repeated across the page. Every motif is drawn
in every tile copy (including copies just off the page), so pieces that
cross a tile edge continue in the next tile and the repeat is seamless.
Random layouts use a fixed seed and live inside one tile, so they repeat too.
"""
import math
import random
import sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

W, H = A5
OUT = "#6b4f3f"  # soft brown outline
LW = 0.8

CREAM = "#f4ecd8"
PARCH = "#efe3c8"
SAGE = "#9caf88"
DSAGE = "#6f8466"
MUSTARD = "#d4a64a"
DROSE = "#c98b8b"
LROSE = "#e3b7ae"
TERRA = "#b5694f"
NAVY = "#3e4a61"
TOILE = "#4f6a8f"


def col(h):
    return HexColor(h)


def setup(c, fill=None, lw=LW, stroke=OUT):
    c.setStrokeColor(col(stroke))
    c.setLineWidth(lw)
    c.setLineJoin(1)
    c.setLineCap(1)
    if fill is not None:
        c.setFillColor(col(fill))


def ell(c, x, y, rx, ry, fill, stroke=None, lw=LW):
    setup(c, fill, lw, stroke or OUT)
    c.ellipse(x - rx, y - ry, x + rx, y + ry, stroke=1 if stroke else 0, fill=1)


def mirror(c, build, fill, stroke=None, lw=LW):
    for sx in (-1, 1):
        p = c.beginPath()
        build(p, sx)
        p.close()
        setup(c, fill, lw, stroke or OUT)
        c.drawPath(p, stroke=1 if stroke else 0, fill=1)


# ---------- motifs ----------
def leaf(c, ang=0, L=9, w=3, color=SAGE, vein=None, stroke=None):
    c.saveState()
    c.rotate(ang)
    p = c.beginPath()
    p.moveTo(0, 0)
    p.curveTo(L * 0.3, w, L * 0.7, w, L, 0)
    p.curveTo(L * 0.7, -w, L * 0.3, -w, 0, 0)
    p.close()
    setup(c, color, stroke=stroke or OUT)
    c.drawPath(p, stroke=1 if stroke else 0, fill=1)
    if vein:
        setup(c, None, 0.5, vein)
        c.line(L * 0.1, 0, L * 0.85, 0)
    c.restoreState()


def ditsy(c, petal=LROSE, center=MUSTARD, n=5, R=3.2):
    c.setFillColor(col(petal))
    for i in range(n):
        a = 2 * math.pi * i / n + 0.3
        c.circle(R * 0.85 * math.cos(a), R * 0.85 * math.sin(a), R * 0.62, stroke=0, fill=1)
    c.setFillColor(col(center))
    c.circle(0, 0, R * 0.38, stroke=0, fill=1)


def tiny_leaf_pair(c, color=SAGE):
    leaf(c, 20, 5, 1.8, color)
    leaf(c, 160, 5, 1.8, color)


def cabbage_rose(c, base=DROSE, light=LROSE, dark="#a86e6e", R=11):
    for a, ang in ((210, 200), (-30, -20), (100, 95)):
        c.saveState()
        c.translate(R * 0.7 * math.cos(math.radians(a)), R * 0.7 * math.sin(math.radians(a)))
        leaf(c, ang, R * 1.1, R * 0.38, SAGE, vein=DSAGE)
        c.restoreState()
    ell(c, 0, 0, R, R * 0.95, base)
    setup(c, None, 1.0, dark)
    c.arc(-R * 0.8, -R * 0.8, R * 0.8, R * 0.7, 190, 160)
    c.setFillColor(col(light))
    c.ellipse(-R * 0.62, -R * 0.45, R * 0.62, R * 0.65, stroke=0, fill=1)
    setup(c, None, 0.9, dark)
    c.arc(-R * 0.55, -R * 0.4, R * 0.55, R * 0.55, 200, 150)
    c.arc(-R * 0.4, -R * 0.1, R * 0.45, R * 0.6, 20, 160)
    c.setFillColor(col(base))
    c.ellipse(-R * 0.25, -R * 0.05, R * 0.3, R * 0.4, stroke=0, fill=1)
    c.arc(-R * 0.2, 0, R * 0.25, R * 0.35, 0, 270)


def rosebud(c, color=DROSE, stem=DSAGE):
    setup(c, None, 0.9, stem)
    c.bezier(0, -2, 1, -7, -1, -11, 0, -15)
    c.saveState(); c.translate(0, -9); leaf(c, 30, 7, 2.4, SAGE); c.restoreState()
    p = c.beginPath()
    p.moveTo(0, 7)
    p.curveTo(4, 5, 4.5, 0, 0, -2)
    p.curveTo(-4.5, 0, -4, 5, 0, 7)
    p.close()
    setup(c, color)
    c.drawPath(p, stroke=0, fill=1)
    c.setFillColor(col(SAGE))
    p = c.beginPath()
    p.moveTo(-3.5, 1)
    p.curveTo(-2, -2, 2, -2, 3.5, 1)
    p.lineTo(0, -3)
    p.close()
    c.drawPath(p, stroke=0, fill=1)


def fern(c, color=SAGE, n=7, L=28):
    setup(c, None, 0.8, color)
    c.bezier(0, 0, 2, L * 0.3, 1, L * 0.7, -2, L)
    for i in range(1, n + 1):
        t = i / (n + 1)
        y = L * t
        x = 1.5 * math.sin(math.pi * t) - 2 * t * t
        size = 6 * (1 - t * 0.7)
        c.saveState()
        c.translate(x, y)
        leaf(c, 35, size, size * 0.32, color)
        leaf(c, 145, size, size * 0.32, color)
        c.restoreState()


def lavender(c, color="#a79bc4", stem=DSAGE):
    setup(c, None, 0.8, stem)
    c.line(0, -14, 0, 10)
    c.setFillColor(col(color))
    for i in range(6):
        y = 1 + i * 2.4
        c.ellipse(-2.6, y - 1.1, -0.2, y + 1.1, stroke=0, fill=1)
        c.ellipse(0.2, y + 0.1, 2.6, y + 2.3, stroke=0, fill=1)
    c.saveState(); c.translate(0, -8); leaf(c, 50, 7, 1.4, SAGE); c.restoreState()


def daisy(c, petal="#fbf6ea", center=MUSTARD, R=5.5, n=10):
    c.setFillColor(col(petal))
    for i in range(n):
        c.saveState()
        c.rotate(360 / n * i)
        c.ellipse(R * 0.25, -R * 0.2, R, R * 0.2, stroke=0, fill=1)
        c.restoreState()
    c.setFillColor(col(center))
    c.circle(0, 0, R * 0.3, stroke=0, fill=1)


def bellflower(c, color="#8fa3c7"):
    setup(c, None, 0.8, DSAGE)
    c.bezier(0, -12, 1, -4, 3, 2, 6, 6)
    p = c.beginPath()
    p.moveTo(4, 7)
    p.curveTo(3, 11, 9, 13, 10, 9)
    p.lineTo(9, 7)
    p.lineTo(7.5, 8.2)
    p.lineTo(6, 6.5)
    p.close()
    c.setFillColor(col(color))
    c.drawPath(p, stroke=0, fill=1)
    c.saveState(); c.translate(0.5, -6); leaf(c, 140, 7, 2, SAGE); c.restoreState()


def berries(c, color=TERRA):
    setup(c, None, 0.7, DSAGE)
    for ex, ey in ((-4, 6), (3, 7), (6, 1)):
        c.line(0, -4, ex, ey)
    c.setFillColor(col(color))
    for ex, ey in ((-4, 6), (3, 7), (6, 1)):
        c.circle(ex, ey, 1.8, stroke=0, fill=1)


def damask(c, color="#ffffff"):
    c.setFillColor(col(color))

    def fill(p):
        p.close()
        c.drawPath(p, stroke=0, fill=1)

    p = c.beginPath()
    p.moveTo(0, 24)
    p.curveTo(6, 13, 7, 5, 0, -2)
    p.curveTo(-7, 5, -6, 13, 0, 24)
    fill(p)
    for sx in (-1, 1):
        p = c.beginPath()
        p.moveTo(0, -1)
        p.curveTo(sx * 10, -2, sx * 19, 6, sx * 15, 15)
        p.curveTo(sx * 13, 19, sx * 7, 17, sx * 8, 12.5)
        p.curveTo(sx * 9, 9.5, sx * 12.5, 10.5, sx * 12, 13)
        p.curveTo(sx * 14, 6, sx * 8, 2.5, 0, 2.5)
        fill(p)
        p = c.beginPath()
        p.moveTo(0, -6)
        p.curveTo(sx * 6, -8, sx * 14, -6, sx * 17, -15)
        p.curveTo(sx * 10, -12, sx * 4, -12, 0, -10)
        fill(p)
        c.circle(sx * 17, 19, 1.6, stroke=0, fill=1)
        c.circle(sx * 19, -18, 1.4, stroke=0, fill=1)
    p = c.beginPath()
    p.moveTo(0, -4)
    p.curveTo(4, -9, 4, -15, 0, -22)
    p.curveTo(-4, -15, -4, -9, 0, -4)
    fill(p)
    c.circle(0, 27.5, 1.8, stroke=0, fill=1)
    c.circle(0, -25, 1.5, stroke=0, fill=1)


def diamond(c, color="#ffffff", size=3):
    s = size
    p = c.beginPath()
    p.moveTo(0, s); p.lineTo(s * 0.6, 0); p.lineTo(0, -s); p.lineTo(-s * 0.6, 0)
    p.close()
    c.setFillColor(col(color))
    c.drawPath(p, stroke=0, fill=1)


# ---- toile line art (stroked, one colour) ----
def toile_leaf(c, x, y, ang, L=8, ink=TOILE, bg=CREAM):
    c.saveState()
    c.translate(x, y)
    leaf(c, ang, L, L * 0.33, bg, stroke=ink)
    c.rotate(ang)
    setup(c, None, 0.5, ink)
    c.line(L * 0.1, 0, L * 0.8, 0)
    c.restoreState()


def toile_rose(c, x, y, r, ink=TOILE, bg=CREAM):
    ell(c, x, y, r, r * 0.92, bg, stroke=ink, lw=0.9)
    setup(c, None, 0.7, ink)
    c.arc(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.6, 200, 150)
    c.arc(x - r * 0.45, y - r * 0.3, x + r * 0.45, y + r * 0.55, 20, 170)
    c.arc(x - r * 0.25, y - r * 0.15, x + r * 0.25, y + r * 0.3, 0, 260)
    for k in range(3):  # engraving hatch
        yy = y - r * 0.55 + k * 1.3
        c.line(x - r * 0.35 + k, yy, x + r * 0.2 + k, yy)


def toile_bird(c, ink=TOILE, bg=CREAM):
    setup(c, None, 1.0, ink)
    c.bezier(-26, -12, -10, -8, 6, -14, 24, -9)
    c.bezier(8, -12, 12, -18, 16, -20, 20, -22)
    for x, y, a in ((-20, -11, 140), (-8, -10, 70), (14, -11, 20), (20, -10, -30), (16, -20, -100)):
        toile_leaf(c, x, y, a, 8, ink, bg)
    toile_rose(c, 22, -19, 3, ink, bg)
    p = c.beginPath()
    p.moveTo(-12, 0)
    p.curveTo(-8, 8, 4, 9, 9, 5)
    p.curveTo(11, 8, 15, 8, 16, 5)
    p.lineTo(20, 4)
    p.lineTo(16, 3)
    p.curveTo(14, -2, 8, -6, 2, -6)
    p.curveTo(-4, -6, -10, -3, -12, 0)
    p.lineTo(-21, -4)
    p.lineTo(-20, 1)
    p.lineTo(-12, 2)
    p.close()
    setup(c, bg, 1.0, ink)
    c.drawPath(p, stroke=1, fill=1)
    setup(c, None, 0.7, ink)
    c.bezier(-7, 3, -2, 6, 4, 4, 6, -1)
    c.bezier(-6, 1, -1, 3, 2, 2, 4, -2)
    for k in range(4):
        c.line(-4 + k * 2.5, -4.5, -3 + k * 2.5, -2.5)
    c.line(-18, -2, -13, 0)
    c.line(0, -6, -1, -10)
    c.line(4, -6, 4, -10)
    c.setFillColor(col(ink))
    c.circle(14, 5.5, 0.8, stroke=0, fill=1)


def toile_urn(c, ink=TOILE, bg=CREAM):
    for x, y, a in ((-14, 8, 160), (14, 9, 20), (-6, 18, 110), (7, 19, 60), (0, 3, 95)):
        toile_leaf(c, x, y, a, 9, ink, bg)
    toile_rose(c, 0, 12, 6.5, ink, bg)
    toile_rose(c, -10, 7, 4.5, ink, bg)
    toile_rose(c, 10, 8, 4.5, ink, bg)
    setup(c, None, 0.8, ink)
    for bx, by in ((-5, 22), (5, 23)):
        c.line(bx * 0.5, 16, bx, by)
        ell(c, bx, by + 1.5, 1.4, 2.2, bg, stroke=ink, lw=0.7)
    p = c.beginPath()
    p.moveTo(-6, -20)
    p.lineTo(6, -20)
    p.lineTo(4, -16)
    p.curveTo(12, -11, 12, -3, 9, 0)
    p.lineTo(-9, 0)
    p.curveTo(-12, -3, -12, -11, -4, -16)
    p.close()
    setup(c, bg, 1.0, ink)
    c.drawPath(p, stroke=1, fill=1)
    p = c.beginPath()
    p.rect(-11, 0, 22, 2.6)
    c.drawPath(p, stroke=1, fill=1)
    setup(c, None, 0.6, ink)
    for k in range(5):
        x = 3 + k * 1.4
        c.line(x, -14, x + 0.8, -3)
    c.arc(-6, -12, 6, -6, 200, 140)


# ---------- backgrounds ----------
def stripes(colors, period, alpha=1.0):
    def f(c, T):
        x = 0
        k = 0
        while x < W:
            c.setFillColor(col(colors[k % len(colors)]))
            c.setFillAlpha(alpha)
            c.rect(x, 0, period / len(colors), H, stroke=0, fill=1)
            x += period / len(colors)
            k += 1
        c.setFillAlpha(1)
    return f


def wallpaper_stripes(c, T):
    period = T / 4
    x = 0
    while x < W:
        c.setFillColor(col("#ecd9cc"))
        c.rect(x, 0, period / 2, H, stroke=0, fill=1)
        c.setFillColor(col(DROSE))
        c.setFillAlpha(0.5)
        c.rect(x + period / 2 + 2, 0, 0.5, H, stroke=0, fill=1)
        c.rect(x + period - 2.5, 0, 0.5, H, stroke=0, fill=1)
        c.setFillAlpha(1)
        x += period


def gingham(color, alpha, n=8):
    def f(c, T):
        period = T / n
        c.setFillColor(col(color))
        c.setFillAlpha(alpha)
        x = 0
        while x < W:
            c.rect(x, 0, period / 2, H, stroke=0, fill=1)
            x += period
        y = 0
        while y < H:
            c.rect(0, y, W, period / 2, stroke=0, fill=1)
            y += period
        c.setFillAlpha(1)
    return f


def quatrefoils(color=MUSTARD):
    def f(c, T):
        d = T / 8
        setup(c, None, 1.4, color)
        for j in range(-1, int(H / T) + 2):
            for i in range(-1, int(W / T) + 2):
                for cx, cy in ((0, 0), (T / 2, T / 2), (T / 2, 0), (0, T / 2)):
                    ox, oy = i * T + cx, j * T + cy
                    for k in range(4):
                        a = k * 90
                        lx = ox + d * math.cos(math.radians(a))
                        ly = oy + d * math.sin(math.radians(a))
                        c.arc(lx - d, ly - d, lx + d, ly + d, a - 90, 180)
    return f


# ---------- page machinery ----------
def place(c, fn, x, y, s=1.0, rot=0.0, **kw):
    c.saveState()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(s, s)
    fn(c, **kw)
    c.restoreState()


def D(fn, x, y, s=1.0, rot=0.0, **kw):
    return (fn, x, y, dict(s=s, rot=rot, **kw))


def scatter(fn, T, n, seed, s=(0.9, 1.2), rot=(0, 360), avoid=(), gap=0, **kw):
    """Jittered-grid scatter inside one tile (repeats seamlessly)."""
    rnd = random.Random(seed)
    out = []
    cell = T / n
    for j in range(n):
        for i in range(n):
            x = (i + 0.5) * cell + rnd.uniform(-0.3, 0.3) * cell
            y = (j + 0.5) * cell + rnd.uniform(-0.3, 0.3) * cell
            if any(math.hypot(x - ax, y - ay) < gap for ax, ay in avoid):
                continue
            kws = {k: (rnd.choice(v) if isinstance(v, list) else v) for k, v in kw.items()}
            out.append(D(fn, x, y, rnd.uniform(*s), rnd.uniform(*rot), **kws))
    return out


def grain(T, seed=7, n=140, color=OUT, alpha=0.08):
    """Fine paper speckle, laid out inside one tile."""
    rnd = random.Random(seed)
    pts = [(rnd.uniform(0, T), rnd.uniform(0, T), rnd.uniform(0.25, 0.7)) for _ in range(n)]

    def speck(c, r):
        c.setFillColor(col(color))
        c.setFillAlpha(alpha)
        c.circle(0, 0, r, stroke=0, fill=1)
        c.setFillAlpha(1)
    return [D(speck, x, y, 1, 0, r=r) for x, y, r in pts]


def tile_page(c, bg, T, items, pre=None):
    c.setFillColor(col(bg))
    c.rect(0, 0, W, H, stroke=0, fill=1)
    if pre:
        pre(c, T)
    nx = int(W // T) + 2
    ny = int(H // T) + 2
    for j in range(-1, ny):
        for i in range(-1, nx):
            for fn, x, y, kw in items:
                place(c, fn, x + i * T, y + j * T, **kw)


def bump(design, k):
    """Enlarge every motif in a design except the paper grain."""
    for fn, x, y, kw in design[2]:
        if fn.__name__ != "speck":
            kw["s"] *= k


# ---------- the 10 designs ----------
def designs():
    out = []

    # 1 Ditsy Florals
    T = 120
    out.append((CREAM, T,
        scatter(ditsy, T, 6, 1, s=(0.9, 1.3), petal=[LROSE, DROSE, "#f3d9a4", "#fbf6ea"],
                center=[MUSTARD, TERRA])
        + scatter(tiny_leaf_pair, T, 5, 2, s=(0.9, 1.2), color=[SAGE, DSAGE])
        + grain(T), None))

    # 2 Cabbage Roses on sage
    T = 140
    out.append(("#b7c4a3", T, [
        D(cabbage_rose, 35, 35, 1.3, -10),
        D(cabbage_rose, 105, 105, 1.3, 20, base="#d9a15a", light="#efcd8f", dark="#a8763c"),
        D(rosebud, 105, 35, 1.0, 20),
        D(rosebud, 35, 105, 1.0, -25, color="#d9a15a"),
        D(ditsy, 70, 70, 1.1, 0, petal="#fbf6ea"),
        D(ditsy, 0, 70, 1.0, 0, petal="#fbf6ea"),
        D(ditsy, 70, 0, 1.0, 0, petal="#fbf6ea"),
    ] + grain(T, 3), None))

    # 3 Toile de Jouy
    T = 170
    out.append(("#f6f0e2", T, [
        D(toile_bird, 45, 45, 1.35, 0),
        D(toile_urn, 128, 125, 1.35, 0),
        D(berries, 130, 40, 1.2, 15, color=TOILE),
        D(berries, 40, 135, 1.2, -20, color=TOILE),
        D(diamond, 85, 85, 1, 0, color=TOILE, size=2.2),
        D(diamond, 0, 85, 1, 0, color=TOILE, size=2.2),
        D(diamond, 85, 0, 1, 0, color=TOILE, size=2.2),
    ], None))

    # 4 Rosebud Wallpaper Stripes
    T = 120
    out.append((CREAM, T, [
        D(rosebud, 15, 25, 1.0, -10),
        D(rosebud, 45, 85, 1.0, 12, color="#d9a15a"),
        D(rosebud, 75, 25, 1.0, 8, color="#d9a15a"),
        D(rosebud, 105, 85, 1.0, -12),
        D(ditsy, 45, 30, 0.8, 0, petal="#fbf6ea"),
        D(ditsy, 105, 30, 0.8, 0, petal="#fbf6ea"),
        D(ditsy, 15, 90, 0.8, 0, petal="#fbf6ea"),
        D(ditsy, 75, 90, 0.8, 0, petal="#fbf6ea"),
    ] + grain(T, 11), wallpaper_stripes))

    # 5 Damask
    T = 120
    out.append(("#b97f7f", T, [
        D(damask, 30, 30, 0.9, 0, color="#d8a6a2"),
        D(damask, 90, 90, 0.9, 0, color="#d8a6a2"),
        D(diamond, 90, 30, 1, 0, color="#d8a6a2", size=3.5),
        D(diamond, 30, 90, 1, 0, color="#d8a6a2", size=3.5),
    ] + grain(T, 5, color="#4a2e2e", alpha=0.1), None))

    # 6 Mustard Gingham Daisies
    T = 120
    out.append(("#f6eedb", T,
        scatter(daisy, T, 4, 6, s=(0.9, 1.2), petal=["#ffffff"], center=[MUSTARD, TERRA])
        + scatter(leaf, T, 3, 9, s=(0.9, 1.1), L=7, w=2.2, color=SAGE),
        gingham(MUSTARD, 0.28)))

    # 7 Wildflower Meadow
    T = 130
    out.append((PARCH, T, [
        D(lavender, 20, 30, 1.1, 10),
        D(bellflower, 85, 20, 1.1, -10),
        D(daisy, 55, 55, 1.2, 0, petal="#fbf6ea"),
        D(lavender, 110, 75, 1.1, -15),
        D(rosebud, 30, 95, 1.0, 15, color=DROSE),
        D(daisy, 80, 110, 1.0, 20, petal="#fbf6ea", center=TERRA),
        D(berries, 0, 60, 1.1, 10),
        D(bellflower, 60, 0, 1.0, 25, color="#c4a0b8"),
        D(ditsy, 100, 45, 0.9, 0, petal=LROSE),
        D(ditsy, 10, 120, 0.9, 0, petal="#f3d9a4"),
    ] + grain(T, 13), None))
    bump(out[-1], 1.3)

    # 8 Vintage Botanical Ferns
    T = 130
    out.append((CREAM, T, [
        D(fern, 25, 10, 1.15, -15),
        D(fern, 90, 70, 1.15, 20, color=DSAGE),
        D(berries, 95, 25, 1.2, -10),
        D(berries, 30, 90, 1.2, 25, color=MUSTARD),
        D(leaf, 60, 50, 1, 0, ang=60, L=12, w=4, color=SAGE, vein=DSAGE),
        D(leaf, 120, 120, 1, 0, ang=200, L=12, w=4, color=DSAGE, vein="#4e6147"),
    ] + grain(T, 17), None))
    bump(out[-1], 1.35)

    # 9 Polka Dot Rosebuds (1940s dress print)
    T = 120
    dots = [D(lambda c: (c.setFillColor(col("#efe3c8")), c.circle(0, 0, 2.6, stroke=0, fill=1)),
              x, y) for x, y in ((0, 0), (60, 0), (30, 60), (90, 60), (0, 120), (60, 120))]
    out.append((NAVY, T, dots + [
        D(rosebud, 30, 22, 1.05, -15, color=DROSE),
        D(rosebud, 90, 82, 1.05, 15, color=LROSE),
        D(ditsy, 90, 22, 1.0, 0, petal="#efe3c8"),
        D(ditsy, 30, 85, 1.0, 0, petal="#efe3c8"),
    ], None))

    # 10 Quatrefoil Trellis
    T = 120
    flowers = []
    for x, y in ((0, 0), (60, 60), (60, 0), (0, 60)):
        flowers.append(D(ditsy, x, y, 1.0, 0, petal=DROSE))
    for x, y in ((30, 30), (90, 90), (90, 30), (30, 90)):
        flowers.append(D(tiny_leaf_pair, x, y, 1.0, 45, color=SAGE))
    out.append((CREAM, T, flowers + grain(T, 19), quatrefoils(MUSTARD)))
    return out


def main(out):
    c = canvas.Canvas(out, pagesize=A5)
    c.setTitle("Vintage Seamless Patterns - A5 (10 designs)")
    c.setAuthor("Printella")
    for bg, T, items, pre in designs():
        tile_page(c, bg, T, items, pre)
        c.showPage()
    c.save()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "vintage_seamless_patterns_A5.pdf")
