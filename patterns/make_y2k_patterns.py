"""Y2K seamless pattern pack: 10 A5 designs in one vector PDF.

Each design is a square tile repeated across the page. Every motif is drawn
in every tile copy (including copies just off the page), so pieces that
cross a tile edge continue in the next tile and the repeat is seamless.
Chrome effects are vector gradients, so the PDF prints sharp at any size.
"""
import math
import random
import sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

W, H = A5
OUT = "#3b2a5a"
LW = 1.0

HOT = "#ff4fa3"
BPINK = "#ffb6dc"
LIME = "#c6f432"
BBLUE = "#a8dcff"
PURPLE = "#b28cff"
LILAC = "#e3d3ff"
YEL = "#ffe14d"
BLACK = "#1b1424"
ORANGE = "#ff9a3c"
WHITE = "#ffffff"

CHROME = ["#ffffff", "#c9ccd6", "#8e93a6", "#eef0f6", "#a6abbd", "#ffffff"]
PINK_CHROME = ["#fff0f8", "#ff9fd0", "#e2468f", "#ffd1ea", "#ff6fb5", "#fff0f8"]
BLUE_CHROME = ["#f2fbff", "#9fd6ff", "#4c8fe0", "#d9f0ff", "#7ab8f5", "#f2fbff"]


def col(h):
    return HexColor(h)


def setup(c, fill=None, lw=LW, stroke=OUT):
    c.setStrokeColor(col(stroke))
    c.setLineWidth(lw)
    c.setLineJoin(1)
    c.setLineCap(1)
    if fill is not None:
        c.setFillColor(col(fill))


def paint(c, p, fill, lw=LW, stroke=OUT, line=True, box=None):
    """Fill a path with a flat colour, or a vertical gradient if fill is a list."""
    if isinstance(fill, list):
        x0, y0, x1, y1 = box
        c.saveState()
        c.clipPath(p, stroke=0, fill=0)
        n = len(fill)
        c.linearGradient(x0, y1, x1, y0, [col(h) for h in fill],
                         [i / (n - 1) for i in range(n)], extend=True)
        c.restoreState()
        if line:
            setup(c, None, lw, stroke)
            c.drawPath(p, stroke=1, fill=0)
    else:
        setup(c, fill, lw, stroke)
        c.drawPath(p, stroke=1 if line else 0, fill=1)


def ell_path(c, x, y, rx, ry):
    p = c.beginPath()
    p.ellipse(x - rx, y - ry, 2 * rx, 2 * ry)
    return p


# ---------- motifs ----------
def heart(c, fill=HOT, size=12, line=True, shine=True):
    s = size / 10
    p = c.beginPath()
    p.moveTo(0, -9 * s)
    p.curveTo(-6 * s, -4 * s, -11 * s, 0, -10 * s, 4.5 * s)
    p.curveTo(-9 * s, 9.5 * s, -2 * s, 10 * s, 0, 5 * s)
    p.curveTo(2 * s, 10 * s, 9 * s, 9.5 * s, 10 * s, 4.5 * s)
    p.curveTo(11 * s, 0, 6 * s, -4 * s, 0, -9 * s)
    p.close()
    paint(c, p, fill, line=line, box=(-10 * s, -9 * s, 10 * s, 9 * s))
    if shine:
        c.setFillColor(col(WHITE))
        c.setFillAlpha(0.85)
        c.ellipse(-7.5 * s, 3 * s, -4.5 * s, 7 * s, stroke=0, fill=1)
        c.circle(-3.2 * s, 7 * s, 0.8 * s, stroke=0, fill=1)
        c.setFillAlpha(1)


def star(c, fill=CHROME, size=12, line=True):
    p = c.beginPath()
    for i in range(10):
        r = size if i % 2 == 0 else size * 0.45
        a = math.pi / 2 + i * math.pi / 5
        (p.moveTo if i == 0 else p.lineTo)(r * math.cos(a), r * math.sin(a))
    p.close()
    paint(c, p, fill, line=line, box=(-size, -size, size, size))


def sparkle(c, fill=WHITE, size=7, line=False, lw=0.8):
    k = size * 0.1
    p = c.beginPath()
    p.moveTo(0, size)
    p.curveTo(k, k, k, k, size, 0)
    p.curveTo(k, -k, k, -k, 0, -size)
    p.curveTo(-k, -k, -k, -k, -size, 0)
    p.curveTo(-k, k, -k, k, 0, size)
    p.close()
    paint(c, p, fill, lw=lw, line=line, box=(-size, -size, size, size))


def butterfly(c, upper=[BPINK, HOT], lower=[LILAC, PURPLE], spot=WHITE):
    def wing(sx, top):
        p = c.beginPath()
        if top:
            p.moveTo(0, 1)
            p.curveTo(sx * 4, 14, sx * 18, 18, sx * 17, 8)
            p.curveTo(sx * 16, 2, sx * 8, -1, 0, 0)
        else:
            p.moveTo(0, -1)
            p.curveTo(sx * 10, -2, sx * 14, -8, sx * 11, -13)
            p.curveTo(sx * 8, -16, sx * 2, -10, 0, -2)
        p.close()
        return p

    for top, fill in ((False, lower), (True, upper)):
        for sx in (-1, 1):
            box = (-18, -16, 18, 18)
            paint(c, wing(sx, top), fill, box=box)
    c.setFillColor(col(spot))
    c.setFillAlpha(0.85)
    for sx in (-1, 1):
        c.circle(sx * 11, 9, 2.2, stroke=0, fill=1)
        c.circle(sx * 14.5, 11.5, 1.0, stroke=0, fill=1)
        c.circle(sx * 7.5, -7, 1.5, stroke=0, fill=1)
    c.setFillAlpha(1)
    paint(c, ell_path(c, 0, -1, 1.8, 9), OUT, line=False)
    setup(c, None, 0.9)
    c.bezier(0, 7, -1, 11, -3, 13, -5, 14)
    c.bezier(0, 7, 1, 11, 3, 13, 5, 14)
    c.setFillColor(col(OUT))
    c.circle(-5, 14, 1, stroke=0, fill=1)
    c.circle(5, 14, 1, stroke=0, fill=1)


def daisy(c, petal=WHITE, center=YEL, n=8, R=10):
    for i in range(n):
        c.saveState()
        c.rotate(360 / n * i)
        paint(c, ell_path(c, R * 0.55, 0, R * 0.5, R * 0.3), petal)
        c.restoreState()
    paint(c, ell_path(c, 0, 0, R * 0.36, R * 0.36), center)


def smiley(c, fill=YEL, R=12):
    paint(c, ell_path(c, 0, 0, R, R), fill, lw=1.2)
    c.setFillColor(col(OUT))
    for sx in (-1, 1):
        c.ellipse(sx * R * 0.33 - R * 0.08, R * 0.12, sx * R * 0.33 + R * 0.08, R * 0.45, stroke=0, fill=1)
    setup(c, None, 1.4)
    c.arc(-R * 0.55, -R * 0.65, R * 0.55, R * 0.2, 205, 130)


def flame(c, outer=[YEL, ORANGE, HOT], inner=YEL):
    p = c.beginPath()
    p.moveTo(0, -14)
    p.curveTo(-10, -14, -12, -4, -8, 4)
    p.curveTo(-7, 1, -5, 0, -4, 1)
    p.curveTo(-6, 8, -3, 14, 1, 18)
    p.curveTo(0, 12, 3, 9, 5, 8)
    p.curveTo(5, 11, 7, 12, 9, 13)
    p.curveTo(8, 8, 12, 2, 10, -6)
    p.curveTo(9, -11, 5, -14, 0, -14)
    p.close()
    paint(c, p, outer, box=(-12, -14, 12, 18))
    p = c.beginPath()
    p.moveTo(0, -11)
    p.curveTo(-6, -11, -6, -4, -3, 0)
    p.curveTo(-2, -2, -1, -2, 0, -1)
    p.curveTo(0, 2, 1, 5, 3, 6)
    p.curveTo(3, 3, 6, 0, 5, -6)
    p.curveTo(4, -9, 2, -11, 0, -11)
    p.close()
    paint(c, p, inner, line=False)


def flip_phone(c, body=BPINK, screen="#bfe9ff"):
    setup(c, None, 1.3)
    c.line(6, 10, 6, 19)
    paint(c, ell_path(c, 6, 19.5, 1.5, 1.5), HOT)
    p = c.beginPath()
    p.roundRect(-7, -16, 14, 28, 4)
    paint(c, p, [body, "#ffffff", body], box=(-7, -16, 7, 12))
    p = c.beginPath()
    p.roundRect(-5, 0, 10, 9, 1.5)
    paint(c, p, screen, lw=0.8)
    c.setFillColor(col(HOT))
    c.circle(0, 4.5, 1.6, stroke=0, fill=1)
    c.setFillColor(col(OUT))
    for r in range(3):
        for k in (-1, 0, 1):
            c.roundRect(k * 3.2 - 1.1, -6 - r * 3, 2.2, 1.6, 0.6, stroke=0, fill=1)
    # charm
    setup(c, None, 0.7)
    c.line(-6, -15, -9, -20)
    c.saveState(); c.translate(-9.5, -22); heart(c, HOT, 3, shine=False); c.restoreState()


def lip_gloss(c, tube=[BPINK, HOT, BPINK], cap=CHROME):
    p = c.beginPath()
    p.roundRect(-4.5, -16, 9, 20, 2.5)
    paint(c, p, tube, box=(-4.5, -16, 4.5, 4))
    c.setFillColor(col(WHITE))
    c.setFillAlpha(0.7)
    c.roundRect(-3, -13, 1.3, 14, 0.6, stroke=0, fill=1)
    c.setFillAlpha(1)
    p = c.beginPath()
    p.roundRect(-4, 4, 8, 13, 2)
    paint(c, p, cap, box=(-4, 4, 4, 17))
    c.saveState(); c.translate(0, -7); c.scale(0.25, 0.25); sparkle(c, WHITE, 10); c.restoreState()


def tiny_dot(c, color=WHITE, r=1.5):
    c.setFillColor(col(color))
    c.circle(0, 0, r, stroke=0, fill=1)


# ---------- backgrounds ----------
def checker(a, b, n=8):
    def f(c, T):
        s = T / n
        c.setFillColor(col(a))
        c.rect(0, 0, W, H, stroke=0, fill=1)
        c.setFillColor(col(b))
        for j in range(int(H / s) + 1):
            for i in range(int(W / s) + 1):
                if (i + j) % 2:
                    c.rect(i * s, j * s, s, s, stroke=0, fill=1)
    return f


def waves(colors, amp=6, bands_per_tile=6):
    """Wavy horizontal bands; the wave repeats once per tile width."""
    def f(c, T):
        step = T / bands_per_tile
        j = -2
        while j * step < H + step * 2:
            y0 = j * step
            p = c.beginPath()
            pts = 60
            span_x = W + T
            for i in range(pts + 1):
                x = -T / 2 + span_x * i / pts
                y = y0 + amp * math.sin(2 * math.pi * x / T)
                (p.moveTo if i == 0 else p.lineTo)(x, y)
            for i in range(pts, -1, -1):
                x = -T / 2 + span_x * i / pts
                y = y0 + step + amp * math.sin(2 * math.pi * x / T)
                p.lineTo(x, y)
            p.close()
            c.setFillColor(col(colors[j % len(colors)]))
            c.drawPath(p, stroke=0, fill=1)
            j += 1
    return f


def leopard_spot(c, rim="#7a1f52", inner="#ff8cc6", sx=1.0, sy=1.0, seed=0):
    rnd = random.Random(seed)
    c.saveState()
    c.scale(sx, sy)
    c.setFillColor(col(inner))
    p = c.beginPath()
    n = 8
    for i in range(n + 1):
        a = 2 * math.pi * i / n
        r = 4.2 + rnd.uniform(-0.8, 0.8)
        (p.moveTo if i == 0 else p.lineTo)(r * math.cos(a), r * math.sin(a))
    p.close()
    c.drawPath(p, stroke=0, fill=1)
    setup(c, None, 1.8, rim)
    start = rnd.uniform(0, 360)
    for k in range(rnd.choice((2, 3))):
        ext = rnd.uniform(60, 100)
        c.arc(-6, -6, 6, 6, start, ext)
        start += ext + rnd.uniform(20, 50)
    c.restoreState()


def tiny_leopard(c, rim="#7a1f52"):
    c.setFillColor(col(rim))
    c.ellipse(-1.6, -1.1, 1.6, 1.1, stroke=0, fill=1)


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


def scatter_mix(choices, T, n, seed, s=(0.8, 1.0), rot=(-25, 25)):
    rnd = random.Random(seed)
    out = []
    cell = T / n
    for j in range(n):
        for i in range(n):
            fn, kw = rnd.choice(choices)
            x = (i + 0.5 + rnd.uniform(-0.2, 0.2)) * cell
            y = (j + 0.5 + rnd.uniform(-0.2, 0.2)) * cell
            out.append(D(fn, x, y, rnd.uniform(*s), rnd.uniform(*rot), **kw))
    return out


def leopard_items(T, n=5, seed=8, rim="#7a1f52", inner="#ff8cc6"):
    rnd = random.Random(seed)
    out = []
    cell = T / n
    for j in range(n):
        for i in range(n):
            x = (i + 0.5 + rnd.uniform(-0.25, 0.25)) * cell
            y = (j + 0.5 + rnd.uniform(-0.25, 0.25)) * cell
            out.append(D(leopard_spot, x, y, rnd.uniform(0.9, 1.25), rnd.uniform(0, 360),
                         rim=rim, inner=inner, sx=rnd.uniform(1.0, 1.4), sy=1.0,
                         seed=rnd.randint(0, 9999)))
            out.append(D(tiny_leopard, x + cell * 0.45, y + cell * 0.4, 1, rnd.uniform(0, 180), rim=rim))
    return out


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


def designs():
    T = 120
    return [
        # 1 Butterfly Bliss
        (BBLUE, T, [
            D(butterfly, 30, 30, 1.15, -12),
            D(butterfly, 90, 90, 1.15, 12, upper=[LIME, "#7fd61a"], lower=[BPINK, HOT]),
            D(sparkle, 92, 30, 1.2, 0, fill=WHITE),
            D(sparkle, 30, 90, 1.0, 0, fill=WHITE),
            D(sparkle, 60, 60, 0.6, 0, fill=YEL),
            D(sparkle, 0, 60, 0.6, 0, fill=HOT),
            D(tiny_dot, 60, 2, 1, 0, r=1.6),
        ], None),
        # 2 Chrome Hearts
        (HOT, T, [
            D(heart, 30, 30, 1.6, -12, fill=CHROME),
            D(heart, 90, 90, 1.6, 12, fill=CHROME),
            D(sparkle, 90, 30, 1.1, 0, fill=WHITE),
            D(sparkle, 30, 90, 1.1, 0, fill=WHITE),
            D(star, 60, 60, 0.55, 10, fill=CHROME),
            D(star, 0, 60, 0.55, -10, fill=CHROME),
        ], None),
        # 3 Star Girl
        (LILAC, T, [
            D(star, 30, 30, 1.45, -10, fill=CHROME),
            D(star, 90, 90, 1.45, 12, fill=PINK_CHROME),
            D(star, 90, 30, 0.7, 20, fill=BLUE_CHROME),
            D(star, 30, 90, 0.7, -20, fill=[LIME, "#8fd61a", LIME]),
            D(sparkle, 60, 60, 1.0, 0, fill=WHITE),
            D(sparkle, 0, 60, 0.8, 0, fill=WHITE),
            D(sparkle, 60, 0, 0.8, 0, fill=WHITE),
        ], None),
        # 4 Flower Power Checker
        (BPINK, T, [
            D(daisy, 30, 30, 1.25, 10),
            D(daisy, 90, 90, 1.25, -10, center=HOT),
            D(daisy, 90, 30, 0.65, 0, petal=YEL, center=HOT),
            D(daisy, 30, 90, 0.65, 0, petal=YEL, center=HOT),
        ], checker(BPINK, LIME, 8)),
        # 5 Smiley Daze
        (HOT, T, [
            D(smiley, 30, 30, 1.25, -10),
            D(smiley, 90, 90, 1.25, 10, fill=LIME),
            D(daisy, 90, 30, 0.85, 0, center=YEL),
            D(daisy, 30, 90, 0.85, 0, center=LIME),
            D(sparkle, 60, 60, 0.8, 0, fill=WHITE),
            D(sparkle, 0, 60, 0.8, 0, fill=YEL),
        ], None),
        # 6 Hot Flames
        (BLACK, T, [
            D(flame, 30, 28, 1.2, 0),
            D(flame, 90, 88, 1.2, 0, outer=[LIME, "#5fd3ff", PURPLE], inner=LIME),
            D(star, 90, 30, 0.6, 10, fill=CHROME),
            D(star, 30, 90, 0.6, -10, fill=PINK_CHROME),
            D(sparkle, 60, 60, 0.8, 0, fill=WHITE),
            D(sparkle, 0, 60, 0.6, 0, fill=YEL),
        ], None),
        # 7 Cyber Waves
        (WHITE, T, [
            D(sparkle, 30, 36, 1.2, 0, fill=WHITE, line=True),
            D(sparkle, 90, 96, 1.2, 0, fill=WHITE, line=True),
            D(heart, 90, 36, 0.8, 0, fill=PINK_CHROME),
            D(heart, 30, 96, 0.8, 0, fill=BLUE_CHROME),
        ], waves([BBLUE, LILAC, BPINK, "#d8ffa3"], amp=6, bands_per_tile=4)),
        # 8 Pink Leopard
        ("#ffc4e1", T, leopard_items(T) + [
            D(butterfly, 60, 60, 0.6, 15),
        ], None),
        # 9 Flip Phone Era
        (LILAC, T, [
            D(flip_phone, 30, 32, 1.1, -12),
            D(lip_gloss, 90, 92, 1.1, 14),
            D(heart, 90, 30, 0.9, 10, fill=HOT),
            D(heart, 30, 92, 0.8, -10, fill=PINK_CHROME),
            D(sparkle, 60, 60, 0.9, 0, fill=WHITE),
            D(star, 0, 60, 0.45, 0, fill=CHROME),
            D(tiny_dot, 60, 4, 1, 0, color=HOT, r=1.8),
        ], None),
        # 10 Sparkle Party (tossed)
        ("#fff0fa", T, scatter_mix([
            (heart, dict(fill=HOT)),
            (heart, dict(fill=CHROME)),
            (star, dict(fill=PINK_CHROME)),
            (star, dict(fill=[LIME, "#8fd61a", LIME])),
            (sparkle, dict(fill=BBLUE, line=True)),
            (butterfly, {}),
            (daisy, dict(center=HOT)),
            (smiley, {}),
        ], T, 4, 5, s=(0.6, 0.75)), None),
    ]


def main(out):
    c = canvas.Canvas(out, pagesize=A5)
    c.setTitle("Y2K Seamless Patterns - A5 (10 designs)")
    c.setAuthor("Printella")
    for bg, T, items, pre in designs():
        tile_page(c, bg, T, items, pre)
        c.showPage()
    c.save()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "y2k_seamless_patterns_A5.pdf")
