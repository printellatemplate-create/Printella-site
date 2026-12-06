"""Cutesy seamless pattern pack: 10 A5 designs in one PDF.

Each design is a square tile repeated across the page. Every motif is drawn
in every tile copy (including copies just off the page), so pieces that
cross a tile edge continue in the next tile and the repeat is seamless.
"""
import math
import sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

W, H = A5
T = 120.0  # tile size in points (~42 mm)
OUT = HexColor("#5b4141")  # soft cocoa outline
LW = 1.6
WHITE = HexColor("#fffdf8")
BLUSH = HexColor("#ff9db5")


def col(h):
    return HexColor(h)


# ---------- helpers ----------
def setup(c, fill=None, lw=LW):
    c.setStrokeColor(OUT)
    c.setLineWidth(lw)
    c.setLineJoin(1)
    c.setLineCap(1)
    if fill is not None:
        c.setFillColor(fill)


def circle(c, x, y, r, fill, stroke=True):
    setup(c, fill)
    c.circle(x, y, r, stroke=1 if stroke else 0, fill=1)


def ellipse(c, x, y, rx, ry, fill, stroke=True):
    setup(c, fill)
    c.ellipse(x - rx, y - ry, x + rx, y + ry, stroke=1 if stroke else 0, fill=1)


def union(c, shapes, fill):
    """Outline a union of circles/ellipses: fat outline pass, then fill pass."""
    for kind, x, y, a, b in shapes:
        ellipse(c, x, y, a + LW / 2, b + LW / 2, OUT, stroke=False)
    for kind, x, y, a, b in shapes:
        ellipse(c, x, y, a - LW / 2, b - LW / 2, fill, stroke=False)


def face(c, x, y, k=1.0, blush=True, mouth="smile"):
    c.setFillColor(OUT)
    c.circle(x - 4 * k, y + 0.5 * k, 1.25 * k, stroke=0, fill=1)
    c.circle(x + 4 * k, y + 0.5 * k, 1.25 * k, stroke=0, fill=1)
    if blush:
        c.setFillColor(BLUSH)
        c.setFillAlpha(0.75)
        c.ellipse(x - 8 * k, y - 2.4 * k, x - 5 * k, y - 0.6 * k, stroke=0, fill=1)
        c.ellipse(x + 5 * k, y - 2.4 * k, x + 8 * k, y - 0.6 * k, stroke=0, fill=1)
        c.setFillAlpha(1)
    c.setStrokeColor(OUT)
    c.setLineWidth(1.0 * k)
    c.setLineCap(1)
    if mouth == "smile":
        c.arc(x - 1.6 * k, y - 2.6 * k, x + 1.6 * k, y + 0.2 * k, 200, 140)
    elif mouth == "cat":
        c.arc(x - 2.4 * k, y - 2.6 * k, x, y - 0.2 * k, 200, 140)
        c.arc(x, y - 2.6 * k, x + 2.4 * k, y - 0.2 * k, 200, 140)
    c.setLineWidth(LW)


# ---------- motifs (local coords, ~40pt wide at scale 1) ----------
def heart(c, color="#ff8fab", size=10):
    s = size / 10
    p = c.beginPath()
    p.moveTo(0, -9 * s)
    p.curveTo(-6 * s, -4 * s, -11 * s, 0, -10 * s, 4.5 * s)
    p.curveTo(-9 * s, 9.5 * s, -2 * s, 10 * s, 0, 5 * s)
    p.curveTo(2 * s, 10 * s, 9 * s, 9.5 * s, 10 * s, 4.5 * s)
    p.curveTo(11 * s, 0, 6 * s, -4 * s, 0, -9 * s)
    p.close()
    setup(c, col(color))
    c.drawPath(p, stroke=1, fill=1)
    c.setFillColor(WHITE)
    c.ellipse(-7 * s, 3 * s, -4.5 * s, 6.5 * s, stroke=0, fill=1)


def star(c, color="#ffe08a", size=10, face_on=False):
    p = c.beginPath()
    for i in range(10):
        r = size if i % 2 == 0 else size * 0.5
        a = math.pi / 2 + i * math.pi / 5
        (p.moveTo if i == 0 else p.lineTo)(r * math.cos(a), r * math.sin(a))
    p.close()
    setup(c, col(color), lw=LW * 1.2)
    c.drawPath(p, stroke=1, fill=1)
    if face_on:
        face(c, 0, -0.5, size / 16)


def sparkle(c, color="#ffffff", size=6):
    p = c.beginPath()
    p.moveTo(0, size)
    p.curveTo(size * 0.12, size * 0.12, size * 0.12, size * 0.12, size, 0)
    p.curveTo(size * 0.12, -size * 0.12, size * 0.12, -size * 0.12, 0, -size)
    p.curveTo(-size * 0.12, -size * 0.12, -size * 0.12, -size * 0.12, -size, 0)
    p.curveTo(-size * 0.12, size * 0.12, -size * 0.12, size * 0.12, 0, size)
    p.close()
    setup(c, col(color), lw=1.1)
    c.drawPath(p, stroke=1, fill=1)


def dot(c, color="#ffffff", r=2.2):
    c.setFillColor(col(color))
    c.circle(0, 0, r, stroke=0, fill=1)


def leaf_shape(c, x, y, ang, L, w, color):
    c.saveState()
    c.translate(x, y)
    c.rotate(ang)
    p = c.beginPath()
    p.moveTo(0, 0)
    p.curveTo(L * 0.3, w, L * 0.7, w, L, 0)
    p.curveTo(L * 0.7, -w, L * 0.3, -w, 0, 0)
    p.close()
    setup(c, col(color))
    c.drawPath(p, stroke=1, fill=1)
    c.restoreState()


def leaf(c, ang=0, L=10, w=3, color="#a8dfb5"):
    leaf_shape(c, 0, 0, ang, L, w, color)


def strawberry(c):
    p = c.beginPath()
    p.moveTo(-14, 7)
    p.curveTo(-16, -6, -5, -16, 0, -18)
    p.curveTo(5, -16, 16, -6, 14, 7)
    p.curveTo(10, 12, -10, 12, -14, 7)
    p.close()
    setup(c, col("#ff8a9e"))
    c.drawPath(p, stroke=1, fill=1)
    c.setFillColor(col("#fff3c4"))
    for sx, sy in [(-9, 2), (9, 2), (-6, -8), (6, -8), (0, -13), (-11, -3), (11, -3)]:
        c.ellipse(sx - 0.9, sy - 1.4, sx + 0.9, sy + 1.4, stroke=0, fill=1)
    for a in (160, 120, 60, 20):
        leaf_shape(c, 0, 9.5, a, 9, 3.2, "#8fd19e")
    setup(c, col("#8fd19e"))
    c.line(0, 10, 1.5, 15)
    face(c, 0, -2, 0.85)


def cloud(c, color="#ffffff", with_face=True):
    shapes = [("e", -9, -2, 9, 8), ("e", 0, 4, 10, 10), ("e", 10, -2, 8, 7), ("e", 1, -5, 16, 6)]
    union(c, shapes, col(color))
    if with_face:
        face(c, 1, -1, 0.8)


def bunny(c):
    body = col("#ffffff")
    inner = col("#ffc2d1")
    for x in (-6, 6):
        ellipse(c, x, 15, 4.5, 11, body)
        ellipse(c, x, 15, 2, 7.5, inner, stroke=False)
    ellipse(c, 0, -2, 14, 12, body)
    face(c, 0, -3, 0.85)
    # tiny flower crown dot
    c.setFillColor(col("#ffd36e"))
    c.circle(8, 7, 2, stroke=0, fill=1)


def carrot(c):
    p = c.beginPath()
    p.moveTo(-5, 6)
    p.curveTo(-4, -4, -1, -12, 0, -14)
    p.curveTo(1, -12, 4, -4, 5, 6)
    p.close()
    setup(c, col("#ffb36b"))
    c.drawPath(p, stroke=1, fill=1)
    setup(c)
    c.setLineWidth(1)
    c.line(-3, -1, -1, -1)
    c.line(1, -6, 3, -6)
    for a in (60, 90, 120):
        leaf_shape(c, 0, 6, a, 8, 2.4, "#8fd19e")


def flower(c, petal="#ffffff", center="#ffd36e", n=6, R=11, with_face=False):
    for i in range(n):
        a = 360 / n * i
        c.saveState()
        c.rotate(a)
        ellipse(c, R * 0.55, 0, R * 0.55, R * 0.33, col(petal))
        c.restoreState()
    circle(c, 0, 0, R * 0.42 if not with_face else R * 0.5, col(center))
    if with_face:
        face(c, 0, -0.3, R / 22)


def cherries(c):
    setup(c, col("#7cc48e"))
    c.setLineWidth(1.6)
    c.bezier(-7, -6, -6, 4, -1, 10, 2, 14)
    c.bezier(8, -4, 8, 4, 5, 10, 2, 14)
    leaf_shape(c, 2, 14, 15, 11, 3.5, "#8fd19e")
    circle(c, -8, -9, 7.5, col("#ff6f8e"))
    circle(c, 8, -7, 7.5, col("#ff6f8e"))
    c.setFillColor(WHITE)
    for x, y in [(-10.5, -6.5), (5.5, -4.5)]:
        c.ellipse(x - 1.5, y - 1.0, x + 1.5, y + 1.6, stroke=0, fill=1)
    face(c, -8, -10, 0.55)
    face(c, 8, -8, 0.55)


def bear(c):
    fur = col("#e8c3a0")
    union(c, [("e", -11, 10, 5.5, 5.5), ("e", 11, 10, 5.5, 5.5), ("e", 0, 0, 15, 13)], fur)
    ellipse(c, -11, 10, 2.8, 2.8, col("#ffc2d1"), stroke=False)
    ellipse(c, 11, 10, 2.8, 2.8, col("#ffc2d1"), stroke=False)
    ellipse(c, 0, -4, 6, 4.5, col("#fff1e0"), stroke=False)
    c.setFillColor(OUT)
    c.ellipse(-1.6, -2.6, 1.6, -0.4, stroke=0, fill=1)
    c.circle(-5.5, 2.5, 1.3, stroke=0, fill=1)
    c.circle(5.5, 2.5, 1.3, stroke=0, fill=1)
    c.setStrokeColor(OUT)
    c.setLineWidth(1)
    c.arc(-2.2, -6.2, 0, -3.2, 200, 140)
    c.arc(0, -6.2, 2.2, -3.2, 200, 140)
    c.setFillColor(BLUSH)
    c.setFillAlpha(0.75)
    c.ellipse(-11, -3, -7.5, -1, stroke=0, fill=1)
    c.ellipse(7.5, -3, 11, -1, stroke=0, fill=1)
    c.setFillAlpha(1)


def mushroom(c, cap="#ff8a8a"):
    # stem
    p = c.beginPath()
    p.moveTo(-6, 0)
    p.curveTo(-7, -8, -7, -13, -5, -14)
    p.lineTo(5, -14)
    p.curveTo(7, -13, 7, -8, 6, 0)
    p.close()
    setup(c, col("#fff3e0"))
    c.drawPath(p, stroke=1, fill=1)
    face(c, 0, -6, 0.6)
    # cap
    p = c.beginPath()
    p.moveTo(-16, 0)
    p.curveTo(-16, 14, 16, 14, 16, 0)
    p.curveTo(10, -2, -10, -2, -16, 0)
    p.close()
    setup(c, col(cap))
    c.drawPath(p, stroke=1, fill=1)
    c.setFillColor(WHITE)
    for x, y, r in [(-8, 5, 2.4), (2, 8, 2.8), (10, 3.5, 1.8), (-2, 2, 1.4)]:
        c.circle(x, y, r, stroke=0, fill=1)


def rainbow(c):
    colors = ["#ff9aa2", "#ffd59a", "#fff3a8", "#b5ead7", "#a7c7ff"]
    c.setLineCap(0)
    for i, h in enumerate(colors):
        r = 16 - i * 2.6
        c.setStrokeColor(col(h))
        c.setLineWidth(2.8)
        c.arc(-r, -r, r, r, 0, 180)
    c.setLineCap(1)
    for x in (-13, 13):
        c.saveState()
        c.translate(x, -1)
        c.scale(0.45, 0.45)
        cloud(c, with_face=False)
        c.restoreState()


def ice_cream(c, scoop="#ffc2d1"):
    # cone
    p = c.beginPath()
    p.moveTo(-9, 0)
    p.lineTo(0, -20)
    p.lineTo(9, 0)
    p.close()
    setup(c, col("#f2c98d"))
    c.drawPath(p, stroke=1, fill=1)
    c.saveState()
    c.clipPath(p, stroke=0, fill=0)
    c.setStrokeColor(col("#d9a866"))
    c.setLineWidth(0.9)
    for k in range(-20, 20, 5):
        c.line(k - 10, -20, k + 10, 0)
        c.line(k + 10, -20, k - 10, 0)
    c.restoreState()
    setup(c)
    c.drawPath(p, stroke=1, fill=0)
    # scoop with drips
    p = c.beginPath()
    p.moveTo(-11, 1)
    p.curveTo(-14, 16, 14, 16, 11, 1)
    p.curveTo(9, -2, 7, -4, 5, -1)
    p.curveTo(3, 1, 1, -4, -2, -1)
    p.curveTo(-4, 1, -7, -4, -9, -1)
    p.close()
    setup(c, col(scoop))
    c.drawPath(p, stroke=1, fill=1)
    face(c, 0, 4, 0.7)
    circle(c, 1, 14.5, 3, col("#ff6f8e"))
    setup(c)
    c.bezier(1, 17.5, 1.5, 20, 3, 21, 4.5, 21.5)


def sprinkle(c, color="#ff8fab"):
    c.setStrokeColor(col(color))
    c.setLineWidth(2.4)
    c.setLineCap(1)
    c.line(-3, 0, 3, 0)


def kitty(c, fur="#ffffff"):
    for sx in (-1, 1):
        p = c.beginPath()
        p.moveTo(sx * 13, 4)
        p.lineTo(sx * 12, 17)
        p.lineTo(sx * 3, 9)
        p.close()
        setup(c, col(fur))
        c.drawPath(p, stroke=1, fill=1)
        p = c.beginPath()
        p.moveTo(sx * 11.3, 7)
        p.lineTo(sx * 11, 13.5)
        p.lineTo(sx * 6, 9.5)
        p.close()
        c.setFillColor(col("#ffc2d1"))
        c.drawPath(p, stroke=0, fill=1)
    ellipse(c, 0, -1, 15, 12, col(fur))
    # re-fill ear inner overlap cleanly
    face(c, 0, -2, 0.85, mouth="cat")
    c.setStrokeColor(OUT)
    c.setLineWidth(0.8)
    for sx in (-1, 1):
        c.line(sx * 10, -2, sx * 17, -1)
        c.line(sx * 10, -4, sx * 17, -5.5)


def paw(c, color="#ffb3c6"):
    c.setFillColor(col(color))
    c.ellipse(-6, -7, 6, 2, stroke=0, fill=1)
    for x, y in [(-7, 5), (-2.5, 8.5), (2.5, 8.5), (7, 5)]:
        c.ellipse(x - 2.4, y - 2.9, x + 2.4, y + 2.9, stroke=0, fill=1)


def sun(c):
    c.setStrokeColor(col("#ffb84d"))
    c.setLineWidth(2.2)
    for i in range(8):
        a = i * math.pi / 4
        c.line(14 * math.cos(a), 14 * math.sin(a), 18 * math.cos(a), 18 * math.sin(a))
    circle(c, 0, 0, 11, col("#ffe08a"))
    face(c, 0, -0.5, 0.75)


# ---------- page drawing ----------
def place(c, fn, x, y, s=1.0, r=0.0, **kw):
    c.saveState()
    c.translate(x, y)
    c.rotate(r)
    c.scale(s, s)
    fn(c, **kw)
    c.restoreState()


def gingham(c, color, alpha, period=T / 4):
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


def stripes(c, color, alpha, period=T / 6):
    c.setFillColor(col(color))
    c.setFillAlpha(alpha)
    x = 0
    while x < W:
        c.rect(x, 0, period / 2, H, stroke=0, fill=1)
        x += period
    c.setFillAlpha(1)


def polka(c, color, alpha=1.0, r=2.0, n=6):
    c.setFillColor(col(color))
    c.setFillAlpha(alpha)
    step = T / n
    for j in range(int(H / step) + 2):
        for i in range(int(W / step) + 2):
            off = step / 2 if j % 2 else 0
            c.circle(i * step + off, j * step, r, stroke=0, fill=1)
    c.setFillAlpha(1)


def tile_page(c, bg, items, pre=None):
    c.setFillColor(col(bg))
    c.rect(0, 0, W, H, stroke=0, fill=1)
    if pre:
        pre(c)
    nx = int(W // T) + 2
    ny = int(H // T) + 2
    for j in range(-1, ny):
        for i in range(-1, nx):
            for it in items:
                fn, x, y = it[0], it[1], it[2]
                kw = it[3] if len(it) > 3 else {}
                place(c, fn, x + i * T, y + j * T, **kw)


# ---------- the 10 designs ----------
def D(fn, x, y, s=1.0, r=0.0, **kw):
    return (fn, x, y, dict(s=s, r=r, **kw))


DESIGNS = [
    # 1 Berry Sweet
    ("#fff0f3", [
        D(strawberry, 30, 32, 1.0, -12),
        D(strawberry, 90, 92, 1.0, 12),
        D(heart, 92, 30, 0.75, 15, color="#ffb3c6"),
        D(heart, 30, 92, 0.75, -15, color="#ffb3c6"),
        D(dot, 60, 60, color="#ffc2d1", r=2.5),
        D(dot, 0, 60, color="#ffc2d1", r=2.5),
        D(dot, 60, 0, color="#ffc2d1", r=2.5),
        D(sparkle, 62, 108, 0.9, color="#ffffff"),
        D(sparkle, 2, 48, 0.9, color="#ffffff"),
    ], None),
    # 2 Sleepy Clouds
    ("#d8ecff", [
        D(cloud, 32, 30, 1.0),
        D(cloud, 92, 90, 1.0),
        D(star, 92, 28, 0.75, 12, color="#ffe08a", face_on=True),
        D(star, 30, 90, 0.6, -10, color="#fff3a8"),
        D(sparkle, 62, 60, 1.0, color="#ffffff"),
        D(sparkle, 2, 60, 0.7, color="#fff3a8"),
        D(dot, 62, 4, color="#ffffff", r=1.8),
        D(dot, 114, 56, color="#ffffff", r=1.8),
    ], None),
    # 3 Bunny Hop
    ("#e3f6ec", [
        D(bunny, 30, 30, 0.95),
        D(bunny, 90, 90, 0.95),
        D(carrot, 90, 30, 0.85, -25),
        D(carrot, 30, 90, 0.85, 25),
        D(flower, 60, 60, 0.45, petal="#ffc2d1"),
        D(flower, 0, 60, 0.45, petal="#ffffff"),
        D(dot, 60, 2, color="#ffffff", r=2),
        D(dot, 118, 60, color="#ffd36e", r=1.6),
    ], lambda c: polka(c, "#ffffff", 0.5, 1.2, 8)),
    # 4 Daisy Days
    ("#fff6d6", [
        D(flower, 30, 30, 1.3, 0, with_face=True),
        D(flower, 90, 90, 1.3, 15, with_face=True),
        D(flower, 90, 30, 0.6, 10, petal="#ffc2d1", center="#ffe08a"),
        D(flower, 30, 90, 0.6, 10, petal="#cfe3ff", center="#ffe08a"),
        D(leaf, 55, 62, 1, 0, ang=30, L=10, w=3, color="#a8dfb5"),
        D(leaf, -5, 58, 1, 0, ang=200, L=10, w=3, color="#a8dfb5"),
        D(dot, 60, 0, color="#ffffff", r=2.2),
    ], None),
    # 5 Cherry Pop
    ("#ffe4ea", [
        D(cherries, 30, 30, 1.0, -8),
        D(cherries, 90, 90, 1.0, 10),
        D(heart, 90, 28, 0.55, 12, color="#ffffff"),
        D(heart, 28, 92, 0.55, -12, color="#ffffff"),
        D(sparkle, 60, 60, 0.8, color="#ffffff"),
        D(sparkle, 0, 60, 0.8, color="#ffffff"),
    ], lambda c: polka(c, "#ffffff", 0.55, 1.6, 6)),
    # 6 Teddy Picnic
    ("#f6efe6", [
        D(bear, 30, 30, 1.0),
        D(bear, 90, 90, 1.0),
        D(heart, 90, 30, 0.6, 10, color="#ffb3c6"),
        D(heart, 30, 90, 0.6, -10, color="#ffb3c6"),
    ], lambda c: gingham(c, "#ffc2d1", 0.28)),
    # 7 Mushroom Meadow
    ("#ffeedd", [
        D(mushroom, 30, 30, 1.0, -6, cap="#ff9a9a"),
        D(mushroom, 90, 90, 1.0, 6, cap="#c9a7ff"),
        D(flower, 90, 30, 0.5, 0, petal="#ffffff", center="#ffd36e"),
        D(flower, 30, 92, 0.5, 0, petal="#ffffff", center="#ffd36e"),
        D(sparkle, 60, 60, 0.9, color="#fff3a8"),
        D(sparkle, 0, 62, 0.7, color="#ffffff"),
        D(dot, 60, 4, color="#ffd1b3", r=2.2),
        D(dot, 116, 58, color="#ffd1b3", r=2.2),
    ], None),
    # 8 Rainbow Dreams
    ("#efe6ff", [
        D(rainbow, 30, 28, 1.25),
        D(rainbow, 90, 88, 1.25),
        D(star, 90, 30, 0.55, 10, color="#fff3a8"),
        D(star, 30, 92, 0.55, -10, color="#ffc2d1"),
        D(sparkle, 60, 60, 0.9, color="#ffffff"),
        D(sparkle, 0, 58, 0.7, color="#ffffff"),
        D(sun, 60, 2, 0.45),
    ], None),
    # 9 Ice Cream Party
    ("#e6fbf6", [
        D(ice_cream, 30, 34, 0.95, -8, scoop="#ffc2d1"),
        D(ice_cream, 90, 94, 0.95, 8, scoop="#c9a7ff"),
        D(sprinkle, 88, 30, 1, 30, color="#ff8fab"),
        D(sprinkle, 98, 22, 1, -40, color="#ffd36e"),
        D(sprinkle, 82, 18, 1, 80, color="#a7c7ff"),
        D(sprinkle, 28, 84, 1, -30, color="#ffd36e"),
        D(sprinkle, 38, 94, 1, 50, color="#ff8fab"),
        D(sprinkle, 20, 96, 1, 10, color="#b5ead7"),
        D(sprinkle, 60, 62, 1, -60, color="#c9a7ff"),
        D(sprinkle, 2, 62, 1, 20, color="#ff8fab"),
        D(sprinkle, 60, 4, 1, 70, color="#ffd36e"),
        D(heart, 58, 112, 0.4, 0, color="#ffb3c6"),
    ], None),
    # 10 Kitty Paws
    ("#e9f0ff", [
        D(kitty, 30, 30, 1.0, -6, fur="#ffffff"),
        D(kitty, 90, 90, 1.0, 6, fur="#ffe3c2"),
        D(paw, 90, 30, 0.7, 20, color="#ffc2d1"),
        D(paw, 30, 90, 0.7, -20, color="#c9d8ff"),
        D(heart, 60, 60, 0.45, 0, color="#ffb3c6"),
        D(heart, 0, 60, 0.45, 0, color="#ffffff"),
        D(dot, 60, 2, color="#ffffff", r=2),
    ], lambda c: stripes(c, "#ffffff", 0.45)),
]


def main(out):
    c = canvas.Canvas(out, pagesize=A5)
    c.setTitle("Cutesy Seamless Patterns - A5 (10 designs)")
    c.setAuthor("Printella")
    for bg, items, pre in DESIGNS:
        tile_page(c, bg, items, pre)
        c.showPage()
    c.save()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "cutesy_seamless_patterns_A5.pdf")
