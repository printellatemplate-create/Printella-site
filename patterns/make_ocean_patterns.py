"""Ocean seamless pattern pack: 10 A5 designs in one vector PDF.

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
OUT = "#2f4a63"
LW = 1.0

SAND = "#f6ecd9"
SKY = "#dff1f7"
AQUA = "#bfe6e6"
OCEAN = "#7fb8d6"
DEEP = "#2f5d7c"
NAVY = "#1f3a56"
CORAL = "#f28c7a"
PEACH = "#f7b79c"
YELLOW = "#f4cf6b"
FOAM = "#9fd9c4"
LILAC = "#c9b6e4"
PINK = "#f5b3c4"
WHITE = "#fffdf8"
BLUSH = "#ff9db5"


def col(h):
    return HexColor(h)


def setup(c, fill=None, lw=LW, stroke=OUT):
    c.setStrokeColor(col(stroke))
    c.setLineWidth(lw)
    c.setLineJoin(1)
    c.setLineCap(1)
    if fill is not None:
        c.setFillColor(col(fill))


def draw(c, p, fill, lw=LW, stroke=OUT, line=True):
    setup(c, fill, lw, stroke)
    c.drawPath(p, stroke=1 if line else 0, fill=1)


def ell(c, x, y, rx, ry, fill, line=True, lw=LW, stroke=OUT):
    setup(c, fill, lw, stroke)
    c.ellipse(x - rx, y - ry, x + rx, y + ry, stroke=1 if line else 0, fill=1)


def thick(c, segs, color, w=3.6):
    """Outlined thick strokes: wide outline pass, then colour pass."""
    for lw, clr in ((w + 2 * LW, OUT), (w, color)):
        setup(c, None, lw, clr)
        for s in segs:
            if len(s) == 4:
                c.line(*s)
            else:
                c.bezier(*s)


def eye(c, x, y, r=0.9):
    c.setFillColor(col(OUT))
    c.circle(x, y, r, stroke=0, fill=1)


def blush(c, x, y, rx=1.6, ry=0.9):
    c.setFillColor(col(BLUSH))
    c.setFillAlpha(0.7)
    c.ellipse(x - rx, y - ry, x + rx, y + ry, stroke=0, fill=1)
    c.setFillAlpha(1)


def leaf(c, ang, L, w, color, line=True):
    c.saveState()
    c.rotate(ang)
    p = c.beginPath()
    p.moveTo(0, 0)
    p.curveTo(L * 0.3, w, L * 0.7, w, L, 0)
    p.curveTo(L * 0.7, -w, L * 0.3, -w, 0, 0)
    p.close()
    draw(c, p, color, line=line)
    c.restoreState()


# ---------- motifs ----------
def scallop(c, color=PEACH, rib="#e2906f"):
    p = c.beginPath()
    p.moveTo(-5, -13); p.lineTo(5, -13); p.lineTo(3, -9); p.lineTo(-3, -9)
    p.close()
    draw(c, p, color)
    cx, cy, R, n = 0, -10, 17, 7
    a0, a1 = math.radians(160), math.radians(20)
    pts = [a0 + (a1 - a0) * i / n for i in range(n + 1)]
    p = c.beginPath()
    p.moveTo(cx, cy)
    p.lineTo(cx + R * math.cos(pts[0]), cy + R * math.sin(pts[0]))
    for i in range(n):
        am = (pts[i] + pts[i + 1]) / 2
        p.curveTo(cx + (R + 3) * math.cos(pts[i]), cy + (R + 3) * math.sin(pts[i]),
                  cx + (R + 3) * math.cos(pts[i + 1]), cy + (R + 3) * math.sin(pts[i + 1]),
                  cx + R * math.cos(pts[i + 1]), cy + R * math.sin(pts[i + 1]))
    p.close()
    draw(c, p, color)
    setup(c, None, 0.8, rib)
    for i in range(1, n):
        a = pts[i]
        c.line(cx + 3 * math.cos(a), cy + 3 * math.sin(a), cx + (R - 1) * math.cos(a), cy + (R - 1) * math.sin(a))


def starfish(c, color=CORAL, dots="#fde3d6", R=14, r=6):
    tips = [(R * math.cos(math.radians(90 + 72 * i)), R * math.sin(math.radians(90 + 72 * i))) for i in range(5)]
    vals = [(r * math.cos(math.radians(126 + 72 * i)), r * math.sin(math.radians(126 + 72 * i))) for i in range(5)]
    p = c.beginPath()
    p.moveTo(*tips[0])
    for i in range(5):
        v = vals[i]
        p.curveTo(v[0], v[1], v[0], v[1], *tips[(i + 1) % 5])
    p.close()
    draw(c, p, color)
    c.setFillColor(col(dots))
    c.circle(0, 0, 1.3, stroke=0, fill=1)
    for i in range(5):
        a = math.radians(90 + 72 * i)
        for d in (4.5, 8.5):
            c.circle(d * math.cos(a), d * math.sin(a), 1.0 if d > 5 else 1.2, stroke=0, fill=1)


def turban_shell(c, color=LILAC, band="#a88fcf"):
    p = c.beginPath()
    p.moveTo(0, 15)
    p.curveTo(6, 9, 11, -2, 9, -8)
    p.curveTo(6, -13, -6, -13, -9, -8)
    p.curveTo(-11, -2, -6, 9, 0, 15)
    p.close()
    draw(c, p, color)
    setup(c, None, 0.8, band)
    c.bezier(-4.5, 8, -1, 9.5, 2, 9, 4.5, 7)
    c.bezier(-7.5, 2, -2, 5, 3, 4.5, 8, 1)
    c.bezier(-9.5, -4, -3, -1, 4, -1.5, 9.5, -5)
    ell(c, 3, -9, 4, 2.4, "#f3e9fb")


def fish(c, color=YELLOW, stripe="#ffffff", fin=None):
    fin = fin or color
    p = c.beginPath()
    p.moveTo(-8, 0); p.lineTo(-17, 6.5)
    p.curveTo(-15, 2, -15, -2, -17, -6.5)
    p.close()
    draw(c, p, fin)
    p = c.beginPath()
    p.moveTo(-2, 6); p.curveTo(0, 10, 4, 10, 6, 7)
    p.lineTo(4, 5)
    p.close()
    draw(c, p, fin)
    p = c.beginPath()
    p.moveTo(-10, 0)
    p.curveTo(-5, 8, 8, 8, 13, 0)
    p.curveTo(8, -8, -5, -8, -10, 0)
    p.close()
    draw(c, p, color)
    c.saveState()
    c.clipPath(p, stroke=0, fill=0)
    c.setFillColor(col(stripe))
    c.rect(-3, -8, 3, 16, stroke=0, fill=1)
    c.restoreState()
    setup(c)
    c.drawPath(p, stroke=1, fill=0)
    setup(c, None, 0.8)
    c.arc(1, -4, 7, 4, 120, 120)
    eye(c, 8, 1.2, 1.0)
    blush(c, 9, -2)


def whale(c, color=OCEAN, belly="#e8f4fb"):
    # spout
    setup(c, None, 1.0, OCEAN)
    c.bezier(2, 12, 1, 16, -2, 18, -5, 19)
    c.bezier(2, 12, 2, 16, 2, 18, 2, 21)
    c.bezier(2, 12, 3, 16, 6, 18, 9, 19)
    c.setFillColor(col(OCEAN))
    for x, y in ((-6, 20.5), (2, 22.8), (10, 20.5)):
        c.circle(x, y, 1.1, stroke=0, fill=1)
    # tail
    thick(c, [(-12, 2, -16, 4, -18, 7, -18, 10)], color, w=4)
    leaf(c, 145, 8, 3, color)
    c.saveState(); c.translate(-18, 10); leaf(c, 150, 8, 3, color); leaf(c, 60, 8, 3, color); c.restoreState()
    # body
    p = c.beginPath()
    p.moveTo(-14, 2)
    p.curveTo(-12, 13, 12, 13, 16, 1)
    p.curveTo(17, -6, 8, -9, 0, -9)
    p.curveTo(-8, -9, -15, -5, -14, 2)
    p.close()
    draw(c, p, color)
    c.saveState()
    c.clipPath(p, stroke=0, fill=0)
    q = c.beginPath()
    q.moveTo(-12, -6); q.curveTo(-2, -2, 8, -2, 18, -2); q.lineTo(18, -12); q.lineTo(-12, -12)
    q.close()
    c.setFillColor(col(belly))
    c.drawPath(q, stroke=0, fill=1)
    setup(c, None, 0.6, OCEAN)
    for k in range(4):
        c.line(-4 + k * 4, -4.5, -3 + k * 4, -8)
    c.restoreState()
    setup(c)
    c.drawPath(p, stroke=1, fill=0)
    eye(c, 8, 1.5, 1.1)
    blush(c, 10.5, -1)
    setup(c, None, 0.8)
    c.arc(11.5, -2.2, 14, 0, 200, 140)


def seaweed(c, color=FOAM, n=3):
    rnd = random.Random(3)
    for k in range(n):
        x0 = (k - (n - 1) / 2) * 5
        h = 26 - abs(k - (n - 1) / 2) * 6
        left, right = [], []
        for i in range(21):
            t = i / 20
            y = -14 + h * t
            w = 2.6 * (1 - 0.75 * t)
            xc = x0 + 2.5 * math.sin(t * 7 + k)
            left.append((xc - w, y))
            right.append((xc + w, y))
        p = c.beginPath()
        p.moveTo(*left[0])
        for pt in left[1:]:
            p.lineTo(*pt)
        for pt in reversed(right):
            p.lineTo(*pt)
        p.close()
        draw(c, p, color)


def bubbles(c, color=WHITE, ink=None):
    for x, y, r in ((0, 0, 3.2), (4, 6, 2), (-2, 9, 1.3)):
        setup(c, None, 0.8, ink or color)
        c.circle(x, y, r, stroke=1, fill=0)
        c.setFillColor(col(ink or color))
        c.circle(x - r * 0.4, y + r * 0.4, r * 0.22, stroke=0, fill=1)


def coral(c, color=CORAL):
    thick(c, [
        (0, -15, 0, -2), (0, -2, -7, 6), (-7, 6, -9, 13), (-7, 6, -3, 12),
        (0, -2, 6, 5), (6, 5, 10, 11), (6, 5, 4, 13), (0, -8, -6, -3), (-6, -3, -9, 1),
        (0, -10, 5, -6),
    ], color, w=3.4)


def turtle(c, shell="#8cc7a1", skin="#bfe3c8", pattern="#5f9c77"):
    for x, y, a in ((9, 7, 40), (-9, 7, 140), (8, -7, -40), (-8, -7, 220)):
        c.saveState(); c.translate(x * 0.6, y * 0.6); leaf(c, a, 11, 3.6, skin); c.restoreState()
    leaf(c, 270, 13, 2, skin)
    ell(c, 0, 15, 4.5, 5.2, skin)
    eye(c, -1.8, 16, 0.8)
    eye(c, 1.8, 16, 0.8)
    blush(c, -3, 13.8, 1.1, 0.7)
    blush(c, 3, 13.8, 1.1, 0.7)
    ell(c, 0, 0, 11, 13, shell)
    hexr = 4.2
    hp = c.beginPath()
    for i in range(6):
        a = math.radians(90 + 60 * i)
        (hp.moveTo if i == 0 else hp.lineTo)(hexr * math.cos(a), hexr * math.sin(a))
    hp.close()
    draw(c, hp, "#a8d6b6", lw=0.8, stroke=pattern)
    setup(c, None, 0.8, pattern)
    for i in range(6):
        a = math.radians(90 + 60 * i)
        c.line(hexr * math.cos(a), hexr * math.sin(a),
               10 * math.cos(a) * 1.0, 12 * math.sin(a) * 1.0)


def jellyfish(c, color=PINK, ink="#e88aa5"):
    setup(c, None, 1.1, color)
    for i, x in enumerate((-7, -3.5, 0, 3.5, 7)):
        p = c.beginPath()
        p.moveTo(x, -1)
        for k in range(1, 7):
            y = -1 - k * 3.3
            p.lineTo(x + 1.6 * math.sin(k * 1.4 + i), y)
        c.drawPath(p, stroke=1, fill=0)
    p = c.beginPath()
    p.moveTo(-11, 0)
    p.curveTo(-11, 15, 11, 15, 11, 0)
    for k in range(4):
        x1 = 11 - (k + 1) * 5.5
        p.curveTo(11 - k * 5.5 - 1, -2.5, x1 + 1, -2.5, x1, 0)
    p.close()
    draw(c, p, color)
    c.setFillColor(col(WHITE))
    c.setFillAlpha(0.6)
    c.ellipse(-8, 4, -4.5, 9.5, stroke=0, fill=1)
    c.setFillAlpha(1)
    eye(c, -3, 4.5)
    eye(c, 3, 4.5)
    blush(c, -5.5, 2.6, 1.3, 0.8)
    blush(c, 5.5, 2.6, 1.3, 0.8)
    setup(c, None, 0.8)
    c.arc(-1.3, 2.2, 1.3, 4.6, 200, 140)


def octopus(c, color=LILAC):
    segs = []
    for i in range(6):
        x0 = -8 + i * 3.2
        dx = (i - 2.5) * 3.2
        segs.append((x0, -2, x0 + dx * 0.6, -9, x0 + dx * 1.1 - 2, -13, x0 + dx * 1.3, -10))
    thick(c, segs, color, w=3.2)
    p = c.beginPath()
    p.moveTo(-11, -2)
    p.curveTo(-14, 18, 14, 18, 11, -2)
    p.curveTo(6, -4, -6, -4, -11, -2)
    p.close()
    draw(c, p, color)
    c.setFillColor(col(WHITE))
    c.setFillAlpha(0.55)
    c.ellipse(-8, 6, -4.5, 11.5, stroke=0, fill=1)
    c.setFillAlpha(1)
    eye(c, -3.5, 4, 1.1)
    eye(c, 3.5, 4, 1.1)
    blush(c, -6.5, 1.6)
    blush(c, 6.5, 1.6)
    setup(c, None, 0.9)
    c.arc(-1.5, 1, 1.5, 3.6, 200, 140)


def anchor(c, color=NAVY, ring=WHITE):
    thick(c, [(0, -14, 0, 11), (-6, 6, 6, 6),
              (-12, -6, -10, -12, -6, -15, 0, -15), (12, -6, 10, -12, 6, -15, 0, -15)], color, w=2.8)
    ell(c, 0, 14, 3.2, 3.2, ring, lw=1.2, stroke=color)
    for sx in (-1, 1):
        p = c.beginPath()
        p.moveTo(sx * 12, -2); p.lineTo(sx * 14.5, -8); p.lineTo(sx * 9.5, -7.5)
        p.close()
        draw(c, p, color, stroke=color)


def sailboat(c, hull=CORAL, sail=WHITE):
    setup(c, None, 1.1)
    c.line(0, -6, 0, 16)
    p = c.beginPath()
    p.moveTo(1, 15); p.lineTo(1, -3); p.lineTo(13, -3)
    p.close()
    draw(c, p, sail)
    p = c.beginPath()
    p.moveTo(-1, 12); p.lineTo(-1, -3); p.lineTo(-10, -3)
    p.close()
    draw(c, p, "#dcebf5")
    p = c.beginPath()
    p.moveTo(0, 16); p.lineTo(5, 14.5); p.lineTo(0, 13)
    p.close()
    draw(c, p, YELLOW)
    p = c.beginPath()
    p.moveTo(-14, -5); p.lineTo(15, -5); p.curveTo(12, -12, 6, -12, 0, -12)
    p.lineTo(-9, -12); p.curveTo(-12, -11, -13, -8, -14, -5)
    p.close()
    draw(c, p, hull)
    c.setFillColor(col(WHITE))
    c.rect(-10, -8, 22, 1.4, stroke=0, fill=1)


def lifebuoy(c):
    ell(c, 0, 0, 10, 10, WHITE)
    c.setFillColor(col(CORAL))
    for k in range(4):
        c.wedge(-10, -10, 10, 10, 45 * (2 * k) + 22.5, 45, stroke=0, fill=1)
    ell(c, 0, 0, 5, 5, "#ffffff", line=True)
    setup(c)
    c.circle(0, 0, 10, stroke=1, fill=0)


def tiny_dot(c, color=WHITE, r=1.4):
    c.setFillColor(col(color))
    c.circle(0, 0, r, stroke=0, fill=1)


# ---------- backgrounds ----------
def seigaiha(colors, R=15):
    """Japanese wave scales: rows of concentric circles, front rows drawn last."""
    def f(c, T):
        rows = int(H / (R / 2)) + 6
        for j in range(rows, -4, -1):
            y = j * R / 2
            off = R if j % 2 else 0
            x = -2 * R + off
            while x < W + 2 * R:
                for k, clr in enumerate(colors):
                    rr = R * (1 - k / len(colors))
                    c.setFillColor(col(clr))
                    c.setStrokeColor(col(WHITE))
                    c.setLineWidth(0.9)
                    c.circle(x, y, rr, stroke=1, fill=1)
                x += 2 * R
    return f


def h_stripes(color, period=20, frac=0.5):
    def f(c, T):
        c.setFillColor(col(color))
        y = 0
        while y < H:
            c.rect(0, y, W, period * frac, stroke=0, fill=1)
            y += period
    return f


def sand_specks(color="#e3cfa8", n=70, seed=4):
    rnd = random.Random(seed)
    pts = [(rnd.uniform(0, 120), rnd.uniform(0, 120), rnd.uniform(0.5, 1.1)) for _ in range(n)]
    return [D(tiny_dot, x, y, 1, 0, color=color, r=r) for x, y, r in pts]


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
    """Jittered grid inside one tile; each cell gets a random motif."""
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
        # 1 Seashell Shore
        (SAND, T, sand_specks() + [
            D(scallop, 30, 32, 1.0, -12),
            D(scallop, 90, 92, 1.0, 14, color=PINK, rib="#e38ca4"),
            D(starfish, 92, 30, 0.85, 15),
            D(turban_shell, 30, 90, 0.85, -20),
            D(starfish, 60, 62, 0.45, 0, color=YELLOW, dots="#fff3cf"),
            D(scallop, 0, 62, 0.45, 20, color=LILAC, rib="#a88fcf"),
        ], None),
        # 2 Whale Song
        (SKY, T, [
            D(whale, 32, 30, 1.05),
            D(whale, 92, 90, 1.05, 0, color="#8fb3e8", belly="#eef3fd"),
            D(bubbles, 90, 28, 1.0, 0, ink=OCEAN),
            D(bubbles, 28, 88, 1.0, 0, ink=OCEAN),
            D(tiny_dot, 60, 60, 1, 0, color=WHITE, r=2),
            D(tiny_dot, 0, 60, 1, 0, color=WHITE, r=2),
        ], None),
        # 3 Fishy School
        (AQUA, T, [
            D(fish, 25, 20, 0.95, 0, color=YELLOW),
            D(fish, 85, 20, 0.95, 0, color=CORAL),
            D(fish, 55, 60, 0.95, 0, color=PINK),
            D(fish, 115, 60, 0.95, 0, color=LILAC),
            D(fish, 25, 100, 0.95, 0, color=PEACH),
            D(fish, 85, 100, 0.95, 0, color="#ffffff", stripe=OCEAN),
            D(bubbles, 55, 22, 0.6, 0),
            D(bubbles, 115, 98, 0.6, 0),
            D(bubbles, 0, 70, 0.6, 0),
        ], None),
        # 4 Wave Scales
        (WHITE, T, [], seigaiha(["#2f5d7c", "#7fb8d6", "#bfe6e6", "#e6f6f6"])),
        # 5 Coral Reef
        (DEEP, T, [
            D(coral, 28, 30, 1.1, 0),
            D(seaweed, 90, 28, 1.0, 0, color=FOAM),
            D(coral, 90, 92, 1.0, 0, color=PINK),
            D(seaweed, 28, 90, 1.0, 0, color="#7fcfb3"),
            D(fish, 60, 62, 0.65, 0, color=YELLOW),
            D(fish, 0, 58, 0.6, 180, color=PEACH),
            D(bubbles, 60, 108, 0.7, 0, ink="#bfe6e6"),
            D(bubbles, 118, 46, 0.6, 0, ink="#bfe6e6"),
        ], None),
        # 6 Sea Turtles
        ("#cfeee6", T, [
            D(turtle, 30, 30, 1.0, -20),
            D(turtle, 90, 90, 1.0, 25),
            D(seaweed, 92, 30, 0.7, 0, color="#8cc7a1"),
            D(starfish, 30, 92, 0.55, 10, color=PEACH),
            D(bubbles, 60, 60, 0.7, 0),
            D(bubbles, 0, 62, 0.6, 0),
        ], None),
        # 7 Jellyfish Glow
        ("#2c4f73", T, [
            D(jellyfish, 30, 36, 1.05, -8),
            D(jellyfish, 90, 96, 1.05, 8, color=LILAC),
            D(jellyfish, 92, 34, 0.55, 12, color=PEACH),
            D(jellyfish, 30, 94, 0.55, -10, color=FOAM),
            D(tiny_dot, 60, 60, 1, 0, color="#bfe6e6", r=1.6),
            D(tiny_dot, 0, 64, 1, 0, color="#bfe6e6", r=1.2),
            D(tiny_dot, 62, 2, 1, 0, color="#bfe6e6", r=1.2),
        ], None),
        # 8 Octopus Friends
        ("#fde9e4", T, [
            D(octopus, 30, 32, 1.0),
            D(octopus, 90, 92, 1.0, 0, color=CORAL),
            D(starfish, 92, 30, 0.6, 15, color=YELLOW, dots="#fff3cf"),
            D(scallop, 30, 92, 0.55, -10, color=PINK, rib="#e38ca4"),
            D(bubbles, 60, 60, 0.7, 0, ink=OCEAN),
            D(bubbles, 0, 60, 0.6, 0, ink=OCEAN),
        ], None),
        # 9 Nautical
        (WHITE, T, [
            D(anchor, 30, 30, 1.05),
            D(sailboat, 90, 92, 1.05),
            D(lifebuoy, 92, 30, 0.8),
            D(starfish, 30, 92, 0.55, 0, color=YELLOW, dots="#fff3cf"),
        ], h_stripes("#e4eef6", period=20)),
        # 10 Under the Sea (tossed)
        ("#d4eef3", T, scatter_mix([
            (starfish, dict(color=CORAL)),
            (starfish, dict(color=YELLOW, dots="#fff3cf")),
            (scallop, dict(color=PEACH)),
            (scallop, dict(color=PINK, rib="#e38ca4")),
            (turban_shell, {}),
            (fish, dict(color=YELLOW)),
            (fish, dict(color=CORAL)),
            (seaweed, dict(color=FOAM)),
            (bubbles, dict(ink=OCEAN)),
        ], T, 4, 21, s=(0.55, 0.7)), None),
    ]


def main(out):
    c = canvas.Canvas(out, pagesize=A5)
    c.setTitle("Ocean Seamless Patterns - A5 (10 designs)")
    c.setAuthor("Printella")
    for bg, T, items, pre in designs():
        tile_page(c, bg, T, items, pre)
        c.showPage()
    c.save()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "ocean_seamless_patterns_A5.pdf")
