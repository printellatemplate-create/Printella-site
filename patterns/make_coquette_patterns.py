"""Coquette seamless pattern pack: 10 A5 designs in one vector PDF.

Each design is a square tile repeated across the page. Every motif is drawn
in every tile copy (including copies just off the page), so pieces that
cross a tile edge continue in the next tile and the repeat is seamless.
All shapes are vectors, so the PDF prints sharp at any size.
"""
import math
import sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

W, H = A5
T = 120.0  # tile size in points (~42 mm)
OUT = HexColor("#9a5b68")  # dusty rose outline
LW = 1.1
CREAM = "#fff8f2"
PEARL = "#fffaf5"


def col(h):
    return HexColor(h) if isinstance(h, str) else h


def setup(c, fill=None, lw=LW, stroke=None):
    c.setStrokeColor(col(stroke) if stroke else OUT)
    c.setLineWidth(lw)
    c.setLineJoin(1)
    c.setLineCap(1)
    if fill is not None:
        c.setFillColor(col(fill))


def ellipse(c, x, y, rx, ry, fill, stroke=True, outline=None, lw=LW):
    setup(c, fill, lw=lw, stroke=outline)
    c.ellipse(x - rx, y - ry, x + rx, y + ry, stroke=1 if stroke else 0, fill=1)


def mirror_path(c, pts_fn, fill, outline=None, lw=LW):
    """Draw a path and its left/right mirror image."""
    for sx in (-1, 1):
        p = c.beginPath()
        pts_fn(p, sx)
        p.close()
        setup(c, fill, lw=lw, stroke=outline)
        c.drawPath(p, stroke=1, fill=1)


# ---------- motifs ----------
def bow(c, color="#f4b6c2", shade="#e793a5", outline=None, tails=True):
    if tails:
        def tail(p, sx):
            p.moveTo(sx * 1.5, -1)
            p.curveTo(sx * 4, -7, sx * 7, -13, sx * 10, -20)
            p.lineTo(sx * 7, -17)
            p.lineTo(sx * 4.2, -19.5)
            p.curveTo(sx * 3, -12, sx * 0, -6, sx * -1, -2)
        mirror_path(c, tail, color, outline)

    def loop(p, sx):
        p.moveTo(0, 0)
        p.curveTo(sx * 5, 9, sx * 19, 12, sx * 19, 3)
        p.curveTo(sx * 19, -5, sx * 6, -5, 0, 0)
    mirror_path(c, loop, color, outline)
    # inner fold shading
    for sx in (-1, 1):
        p = c.beginPath()
        p.moveTo(sx * 3, 0.5)
        p.curveTo(sx * 8, 6, sx * 14, 7, sx * 16, 3.5)
        p.curveTo(sx * 13, 3, sx * 8, 1.5, sx * 3, 0.5)
        p.close()
        c.setFillColor(col(shade))
        c.drawPath(p, stroke=0, fill=1)
    ellipse(c, 0, 0, 3.6, 4.2, shade, outline=outline)


def pearl(c, r=4.0):
    ellipse(c, 0, 0, r, r, PEARL, outline="#d8bcbc", lw=0.7)
    c.setFillColor(col("#f1e1de"))
    c.ellipse(-r * 0.2, -r * 0.85, r * 0.85, r * 0.2, stroke=0, fill=1)
    c.setFillColor(col("#ffffff"))
    c.ellipse(-r * 0.55, r * 0.1, -r * 0.05, r * 0.6, stroke=0, fill=1)


def heart_path(c, s):
    p = c.beginPath()
    p.moveTo(0, -9 * s)
    p.curveTo(-6 * s, -4 * s, -11 * s, 0, -10 * s, 4.5 * s)
    p.curveTo(-9 * s, 9.5 * s, -2 * s, 10 * s, 0, 5 * s)
    p.curveTo(2 * s, 10 * s, 9 * s, 9.5 * s, 10 * s, 4.5 * s)
    p.curveTo(11 * s, 0, 6 * s, -4 * s, 0, -9 * s)
    p.close()
    return p


def heart(c, color="#f4b6c2", size=10, outline=None, line=True):
    p = heart_path(c, size / 10)
    setup(c, color, stroke=outline)
    c.drawPath(p, stroke=1 if line else 0, fill=1)


def heart_pt(t, s):
    x = 16 * math.sin(t) ** 3
    y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
    return x * s, y * s


def lace_heart(c, bg="#f7d6dc", lace="#ffffff", s=0.9):
    n = 26
    pts = [heart_pt(2 * math.pi * i / n, s) for i in range(n)]
    for x, y in pts:  # scalloped edge
        ellipse(c, x, y, 2.4, 2.4, lace, outline="#d9a5b0", lw=0.6)
    p = c.beginPath()
    for i in range(80):
        x, y = heart_pt(2 * math.pi * i / 80, s)
        (p.moveTo if i == 0 else p.lineTo)(x, y)
    p.close()
    c.setFillColor(col(lace))
    c.drawPath(p, stroke=0, fill=1)
    c.setFillColor(col(bg))  # eyelets
    for i in range(18):
        x, y = heart_pt(2 * math.pi * i / 18, s * 0.72)
        c.circle(x, y, 1.0, stroke=0, fill=1)
    setup(c, None, lw=0.6, stroke="#d9a5b0")
    p = c.beginPath()
    for i in range(80):
        x, y = heart_pt(2 * math.pi * i / 80, s * 0.5)
        (p.moveTo if i == 0 else p.lineTo)(x, y)
    p.close()
    c.drawPath(p, stroke=1, fill=0)
    c.setFillColor(col("#f4b6c2"))
    c.circle(0, -1 * s, 2.2, stroke=0, fill=1)


def sparkle(c, color="#ffffff", size=5, outline=None):
    k = size * 0.12
    p = c.beginPath()
    p.moveTo(0, size)
    p.curveTo(k, k, k, k, size, 0)
    p.curveTo(k, -k, k, -k, 0, -size)
    p.curveTo(-k, -k, -k, -k, -size, 0)
    p.curveTo(-k, k, -k, k, 0, size)
    p.close()
    setup(c, color, lw=0.7, stroke=outline)
    c.drawPath(p, stroke=1, fill=1)


def leaf(c, ang=0, L=9, w=3, color="#b9cfa9"):
    c.saveState()
    c.rotate(ang)
    p = c.beginPath()
    p.moveTo(0, 0)
    p.curveTo(L * 0.3, w, L * 0.7, w, L, 0)
    p.curveTo(L * 0.7, -w, L * 0.3, -w, 0, 0)
    p.close()
    setup(c, color)
    c.drawPath(p, stroke=1, fill=1)
    c.restoreState()


def rose(c, color="#f2a7b6", shade="#e08597", leaves=True):
    if leaves:
        c.saveState(); c.translate(-6, -5); leaf(c, 210, 9, 3); c.restoreState()
        c.saveState(); c.translate(6, -5); leaf(c, -30, 9, 3); c.restoreState()
    ellipse(c, 0, 0, 9, 8.5, color)
    setup(c, None, lw=0.9, stroke=shade)
    c.arc(-6.5, -6.5, 6.5, 6, 200, 230)
    c.arc(-4.5, -3.5, 4.5, 5, 20, 250)
    c.arc(-2.5, -2, 3, 3, 200, 230)
    c.setStrokeColor(OUT)
    c.setLineWidth(0.8)
    c.arc(-1.2, -0.5, 1.4, 1.8, 0, 270)


def cherries_bow(c):
    setup(c, None, lw=1.4, stroke="#7f9c6f")
    c.bezier(-7, -8, -6, 0, -2, 8, 0, 12)
    c.bezier(7, -8, 6, 0, 2, 8, 0, 12)
    for x in (-7.5, 7.5):
        ellipse(c, x, -11, 6.5, 6.2, "#c8344f", outline="#7d2133")
        c.setFillColor(col("#ffffff"))
        c.setFillAlpha(0.8)
        c.ellipse(x - 3.8, -9.8, x - 1.6, -7.2, stroke=0, fill=1)
        c.setFillAlpha(1)
    c.saveState()
    c.translate(0, 12)
    c.scale(0.42, 0.42)
    bow(c, "#f4b6c2", "#e793a5")
    c.restoreState()


def envelope(c):
    p = c.beginPath()
    p.rect(-14, -9, 28, 18)
    setup(c, "#fffaf5")
    c.drawPath(p, stroke=1, fill=1)
    setup(c, None, lw=0.9)
    c.line(-14, -9, -2, 1)
    c.line(14, -9, 2, 1)
    p = c.beginPath()
    p.moveTo(-14, 9)
    p.lineTo(0, -2)
    p.lineTo(14, 9)
    setup(c, "#f7e3e6")
    c.drawPath(p, stroke=1, fill=1)
    c.saveState()
    c.translate(0, -2)
    heart(c, "#c8344f", 4.2, outline="#7d2133")
    c.restoreState()


def swan(c):
    # neck outline
    neck = c.beginPath()
    neck.moveTo(-5, -2)
    neck.curveTo(-15, 5, -1, 10, -7, 17)
    c.setStrokeColor(OUT)
    c.setLineWidth(5.6)
    c.setLineCap(1)
    c.drawPath(neck, stroke=1, fill=0)
    ellipse(c, -7.5, 17.5, 3.4, 3.0, "#ffffff")
    # body
    p = c.beginPath()
    p.moveTo(-9, -4)
    p.curveTo(-10, -12, 8, -13, 15, -5)
    p.curveTo(17, -1, 16, 4, 13, 7)
    p.curveTo(12, 2, 9, 0, 5, 0)
    p.curveTo(0, 0, -6, 1, -9, -4)
    p.close()
    setup(c, "#ffffff")
    c.drawPath(p, stroke=1, fill=1)
    # wing
    setup(c, None, lw=0.8)
    c.bezier(-3, -3, 2, -8, 8, -7, 12, -2)
    c.bezier(0, -5, 4, -6, 7, -5, 9, -3)
    # neck fill
    c.setStrokeColor(col("#ffffff"))
    c.setLineWidth(3.4)
    c.drawPath(neck, stroke=1, fill=0)
    c.setFillColor(col("#ffffff"))
    c.ellipse(-10.4, 15, -4.6, 20, stroke=0, fill=1)
    # beak + eye
    p = c.beginPath()
    p.moveTo(-10.5, 18.5)
    p.lineTo(-15, 16.5)
    p.lineTo(-10.2, 16.2)
    p.close()
    setup(c, "#f3a98a")
    c.drawPath(p, stroke=1, fill=1)
    c.setFillColor(OUT)
    c.circle(-8.2, 18.2, 0.7, stroke=0, fill=1)
    # little bow at neck
    c.saveState()
    c.translate(-7, 3)
    c.rotate(-15)
    c.scale(0.3, 0.3)
    bow(c)
    c.restoreState()


def slipper(c):
    # ribbons
    setup(c, None, lw=1.6, stroke="#e793a5")
    c.bezier(-5, 4, -14, 2, -6, -10, -14, -18)
    c.bezier(5, 4, 14, 2, 6, -10, 14, -18)
    ellipse(c, 0, 0, 6.5, 16, "#f4b6c2")
    ellipse(c, 0, 4.5, 4.2, 8, "#fbe3e8", lw=0.8)
    c.setFillColor(col("#ffffff"))
    c.setFillAlpha(0.6)
    c.ellipse(-4.5, -12, -2.5, -4, stroke=0, fill=1)
    c.setFillAlpha(1)
    c.saveState()
    c.translate(0, -3.5)
    c.scale(0.22, 0.22)
    bow(c, tails=False)
    c.restoreState()


def perfume(c):
    p = c.beginPath()
    p.roundRect(-10, -14, 20, 18, 5)
    setup(c, "#fbe3e8")
    c.drawPath(p, stroke=1, fill=1)
    c.setFillColor(col("#ffffff"))
    c.setFillAlpha(0.7)
    c.roundRect(-7, -11, 3, 11, 1.5, stroke=0, fill=1)
    c.setFillAlpha(1)
    p = c.beginPath()
    p.rect(-3.5, 4, 7, 4)
    setup(c, "#f0d48a")
    c.drawPath(p, stroke=1, fill=1)
    ellipse(c, 0, 12, 4.5, 4, "#f4b6c2")
    c.saveState()
    c.translate(0, 4)
    c.scale(0.33, 0.33)
    bow(c)
    c.restoreState()


def dot(c, color="#ffffff", r=1.6):
    c.setFillColor(col(color))
    c.circle(0, 0, r, stroke=0, fill=1)


# ---------- backgrounds (all repeat evenly inside one tile) ----------
def gingham(color, alpha, period=T / 6):
    def f(c):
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


def pinstripe(color, period=T / 8, w=0.9):
    def f(c):
        c.setFillColor(col(color))
        x = period / 2
        while x < W:
            c.rect(x - w / 2, 0, w, H, stroke=0, fill=1)
            x += period
    return f


def wide_stripes(color, alpha=1.0, period=T / 4):
    def f(c):
        c.setFillColor(col(color))
        c.setFillAlpha(alpha)
        x = 0
        while x < W:
            c.rect(x, 0, period / 2, H, stroke=0, fill=1)
            x += period
        c.setFillAlpha(1)
    return f


def lace_rows(color="#ffffff", edge="#e5b9c2", row=T / 2):
    """Horizontal scalloped lace bands with eyelets."""
    def f(c):
        sc = T / 12
        y = row / 2
        while y < H + row:
            c.setFillColor(col(color))
            c.rect(0, y - 6, W, 12, stroke=0, fill=1)
            x = sc / 2
            while x < W + sc:
                for yy, start in ((y + 6, 0), (y - 6, 180)):
                    c.setFillColor(col(color))
                    c.wedge(x - sc / 2, yy - sc / 2, x + sc / 2, yy + sc / 2, start, 180, stroke=0, fill=1)
                    c.setStrokeColor(col(edge))
                    c.setLineWidth(0.6)
                    c.arc(x - sc / 2, yy - sc / 2, x + sc / 2, yy + sc / 2, start, 180)
                c.setFillColor(col(edge))
                c.circle(x, y, 1.1, stroke=0, fill=1)
                c.circle(x, y + 7.5, 0.7, stroke=0, fill=1)
                c.circle(x, y - 7.5, 0.7, stroke=0, fill=1)
                x += sc
            y += row
    return f


# ---------- page drawing ----------
def place(c, fn, x, y, s=1.0, rot=0.0, **kw):
    c.saveState()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(s, s)
    fn(c, **kw)
    c.restoreState()


def D(fn, x, y, s=1.0, rot=0.0, **kw):
    return (fn, x, y, dict(s=s, rot=rot, **kw))


def pearl_swag(y0=T / 2, depth=14, n=11, r=2.6):
    """Draped pearl strand spanning one tile width (ends meet the next tile)."""
    items = []
    for i in range(n):
        x = T * i / n
        y = y0 - depth * math.sin(math.pi * x / T)
        items.append(D(pearl, x, y, 1, 0, r=r))
    return items


def tile_page(c, bg, items, pre=None):
    c.setFillColor(col(bg))
    c.rect(0, 0, W, H, stroke=0, fill=1)
    if pre:
        pre(c)
    nx = int(W // T) + 2
    ny = int(H // T) + 2
    for j in range(-1, ny):
        for i in range(-1, nx):
            for fn, x, y, kw in items:
                place(c, fn, x + i * T, y + j * T, **kw)


RED = dict(color="#c8344f", shade="#a3233c", outline="#6e2234")

DESIGNS = [
    # 1 Ribbon Bows & Pearls
    (CREAM, [
        D(bow, 30, 32, 1.0, -8),
        D(bow, 90, 92, 1.0, 8),
        D(pearl, 92, 30, 1, 0, r=3.2), D(pearl, 99, 36, 1, 0, r=2.2), D(pearl, 85, 24, 1, 0, r=1.8),
        D(pearl, 28, 90, 1, 0, r=3.2), D(pearl, 21, 96, 1, 0, r=2.2), D(pearl, 35, 84, 1, 0, r=1.8),
        D(sparkle, 60, 62, 1, 0, color="#f7d6dc", outline="#e5b9c2"),
        D(sparkle, 0, 60, 1, 0, color="#f7d6dc", outline="#e5b9c2"),
    ], None),
    # 2 Pinstripe Bows
    ("#fdf0f2", [
        D(bow, 30, 30, 0.75, -6, color="#e8a0ae", shade="#d4818f"),
        D(bow, 90, 90, 0.75, 6, color="#e8a0ae", shade="#d4818f"),
        D(heart, 90, 30, 0.5, 10, color="#fff8f2"),
        D(heart, 30, 90, 0.5, -10, color="#fff8f2"),
    ], pinstripe("#f2c4cd")),
    # 3 Pearl Swags
    ("#f9e6ea",
     pearl_swag(y0=T * 0.85, depth=16) + pearl_swag(y0=T * 0.35, depth=16) + [
        D(bow, 0, T * 0.85, 0.6, 0),
        D(bow, 0, T * 0.35, 0.6, 0),
        D(heart, 60, 95, 0.45, 0, color="#ffffff"),
        D(heart, 60, 45, 0.45, 0, color="#ffffff"),
    ], None),
    # 4 Cherry Bows
    (CREAM, [
        D(cherries_bow, 30, 30, 1.05, -8),
        D(cherries_bow, 90, 90, 1.05, 8),
        D(heart, 90, 28, 0.45, 12, color="#f4b6c2"),
        D(heart, 28, 92, 0.45, -12, color="#f4b6c2"),
        D(dot, 60, 60, 1, 0, color="#f2c4cd", r=1.8),
        D(dot, 0, 60, 1, 0, color="#f2c4cd", r=1.8),
        D(dot, 60, 0, 1, 0, color="#f2c4cd", r=1.8),
    ], None),
    # 5 Roses & Ribbons
    ("#fbeef0", [
        D(rose, 30, 30, 1.15),
        D(rose, 90, 90, 1.15, 0, color="#fbe3e8", shade="#eab3bf"),
        D(bow, 90, 30, 0.55, 10, color="#f7d6dc", shade="#e8a0ae"),
        D(bow, 30, 90, 0.55, -10, color="#f7d6dc", shade="#e8a0ae"),
        D(pearl, 60, 60, 1, 0, r=2.2), D(pearl, 0, 60, 1, 0, r=2.2), D(pearl, 60, 0, 1, 0, r=2.2),
    ], None),
    # 6 Lace Hearts
    ("#f7d6dc", [
        D(lace_heart, 30, 30, 1.0, 0, bg="#f7d6dc"),
        D(lace_heart, 90, 90, 1.0, 0, bg="#f7d6dc"),
        D(bow, 90, 30, 0.5, 0, color="#fff8f2", shade="#f2dce0"),
        D(bow, 30, 90, 0.5, 0, color="#fff8f2", shade="#f2dce0"),
        D(pearl, 60, 60, 1, 0, r=2), D(pearl, 0, 60, 1, 0, r=2),
    ], None),
    # 7 Red Bow Gingham
    ("#fff4f5", [
        D(bow, 30, 30, 0.85, -6, **RED),
        D(bow, 90, 90, 0.85, 6, **RED),
        D(heart, 90, 30, 0.42, 0, color="#c8344f", outline="#6e2234"),
        D(heart, 30, 90, 0.42, 0, color="#c8344f", outline="#6e2234"),
    ], gingham("#f2a7b6", 0.35)),
    # 8 Love Letters
    ("#fbeef0", [
        D(envelope, 30, 30, 1.0, -8),
        D(envelope, 90, 90, 1.0, 8),
        D(rose, 90, 30, 0.55, 0, leaves=False),
        D(rose, 30, 90, 0.55, 0, leaves=False, color="#fbe3e8", shade="#eab3bf"),
        D(heart, 60, 60, 0.4, 0, color="#c8344f", outline="#6e2234"),
        D(heart, 0, 60, 0.4, 0, color="#f4b6c2"),
        D(sparkle, 60, 2, 0.9, 0, color="#ffffff", outline="#e5b9c2"),
    ], None),
    # 9 Swan Lake
    ("#f3e9ef", [
        D(swan, 30, 30, 1.05),
        D(swan, 90, 90, 1.05, 0),
        D(pearl, 92, 34, 1, 0, r=2.6), D(pearl, 86, 28, 1, 0, r=1.8),
        D(pearl, 28, 94, 1, 0, r=2.6), D(pearl, 34, 88, 1, 0, r=1.8),
        D(sparkle, 60, 60, 1, 0, color="#ffffff", outline="#d8bcd0"),
        D(heart, 0, 60, 0.35, 0, color="#f4b6c2"),
    ], wide_stripes("#ffffff", 0.35)),
    # 10 Ballet & Perfume
    (CREAM, [
        D(slipper, 30, 30, 1.0, -20),
        D(perfume, 90, 90, 1.0, 6),
        D(bow, 90, 30, 0.45, 10),
        D(pearl, 30, 90, 1, 0, r=2.8), D(pearl, 24, 96, 1, 0, r=2), D(pearl, 37, 85, 1, 0, r=1.6),
        D(heart, 60, 60, 0.38, 0, color="#f7d6dc"),
        D(heart, 0, 60, 0.38, 0, color="#f7d6dc"),
    ], lace_rows("#fbe7eb", "#efc6cf", row=T)),
]


def main(out):
    c = canvas.Canvas(out, pagesize=A5)
    c.setTitle("Coquette Seamless Patterns - A5 (10 designs)")
    c.setAuthor("Printella")
    for bg, items, pre in DESIGNS:
        tile_page(c, bg, items, pre)
        c.showPage()
    c.save()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "coquette_seamless_patterns_A5.pdf")
