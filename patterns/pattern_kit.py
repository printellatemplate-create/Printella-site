"""Shared helpers for the seamless pattern packs.

A design is a square tile of size T repeated across an A5 page. Every motif
is drawn in every tile copy (including copies just off the page), so pieces
crossing a tile edge continue in the neighbouring tile: the repeat is seamless.
"""
import math
import random
from reportlab.lib.pagesizes import A5
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

W, H = A5


def col(h):
    return HexColor(h) if isinstance(h, str) else h


class Ink:
    """Current outline colour and width, set per pack."""
    out = "#333333"
    lw = 1.0


def setup(c, fill=None, lw=None, stroke=None):
    c.setStrokeColor(col(stroke or Ink.out))
    c.setLineWidth(Ink.lw if lw is None else lw)
    c.setLineJoin(1)
    c.setLineCap(1)
    if fill is not None:
        c.setFillColor(col(fill))


def paint(c, p, fill, lw=None, stroke=None, line=True, box=None):
    """Fill a path flat, or with a vertical gradient when fill is a list."""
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


def ell(c, x, y, rx, ry, fill, line=True, lw=None, stroke=None):
    setup(c, fill, lw, stroke)
    c.ellipse(x - rx, y - ry, x + rx, y + ry, stroke=1 if line else 0, fill=1)


def thick(c, segs, color, w=3.6, outline=True):
    """Outlined thick strokes (lines or beziers): outline pass, then colour."""
    passes = ((w + 2 * Ink.lw, Ink.out), (w, color)) if outline else ((w, color),)
    for lw, clr in passes:
        setup(c, None, lw, clr)
        for s in segs:
            (c.line if len(s) == 4 else c.bezier)(*s)


def leaf(c, ang, L, w, color, line=True):
    c.saveState()
    c.rotate(ang)
    p = c.beginPath()
    p.moveTo(0, 0)
    p.curveTo(L * 0.3, w, L * 0.7, w, L, 0)
    p.curveTo(L * 0.7, -w, L * 0.3, -w, 0, 0)
    p.close()
    paint(c, p, color, line=line)
    c.restoreState()


def heart_path(c, s):
    p = c.beginPath()
    p.moveTo(0, -9 * s)
    p.curveTo(-6 * s, -4 * s, -11 * s, 0, -10 * s, 4.5 * s)
    p.curveTo(-9 * s, 9.5 * s, -2 * s, 10 * s, 0, 5 * s)
    p.curveTo(2 * s, 10 * s, 9 * s, 9.5 * s, 10 * s, 4.5 * s)
    p.curveTo(11 * s, 0, 6 * s, -4 * s, 0, -9 * s)
    p.close()
    return p


def star_path(c, R, r=None, n=5):
    r = R * 0.45 if r is None else r
    p = c.beginPath()
    for i in range(2 * n):
        rr = R if i % 2 == 0 else r
        a = math.pi / 2 + i * math.pi / n
        (p.moveTo if i == 0 else p.lineTo)(rr * math.cos(a), rr * math.sin(a))
    p.close()
    return p


def sparkle_path(c, size, k=0.1):
    k = size * k
    p = c.beginPath()
    p.moveTo(0, size)
    p.curveTo(k, k, k, k, size, 0)
    p.curveTo(k, -k, k, -k, 0, -size)
    p.curveTo(-k, -k, -k, -k, -size, 0)
    p.curveTo(-k, k, -k, k, 0, size)
    p.close()
    return p


def dot(c, color="#ffffff", r=1.5, alpha=1.0):
    c.setFillColor(col(color))
    c.setFillAlpha(alpha)
    c.circle(0, 0, r, stroke=0, fill=1)
    c.setFillAlpha(1)


# ---------- layout ----------
def place(c, fn, x, y, s=1.0, rot=0.0, **kw):
    c.saveState()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(s, s)
    fn(c, **kw)
    c.restoreState()


def D(fn, x, y, s=1.0, rot=0.0, **kw):
    return (fn, x, y, dict(s=s, rot=rot, **kw))


def scatter_mix(choices, T, n, seed, s=(0.8, 1.0), rot=(-25, 25), jitter=0.2):
    """Jittered grid inside one tile; each cell gets a random motif."""
    rnd = random.Random(seed)
    out = []
    cell = T / n
    for j in range(n):
        for i in range(n):
            fn, kw = rnd.choice(choices)
            x = (i + 0.5 + rnd.uniform(-jitter, jitter)) * cell
            y = (j + 0.5 + rnd.uniform(-jitter, jitter)) * cell
            out.append(D(fn, x, y, rnd.uniform(*s), rnd.uniform(*rot), **kw))
    return out


def tile_page(c, bg, T, items, pre=None, post=None):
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
    if post:
        post(c, T)


def build(out, title, designs):
    c = canvas.Canvas(out, pagesize=A5)
    c.setTitle(title)
    c.setAuthor("Printella")
    for d in designs:
        tile_page(c, *d)
        c.showPage()
    c.save()


# ---------- backgrounds ----------
def stripes(color, period, frac=0.5, vertical=True, alpha=1.0):
    def f(c, T):
        c.setFillColor(col(color))
        c.setFillAlpha(alpha)
        pos = 0
        while pos < (W if vertical else H):
            if vertical:
                c.rect(pos, 0, period * frac, H, stroke=0, fill=1)
            else:
                c.rect(0, pos, W, period * frac, stroke=0, fill=1)
            pos += period
        c.setFillAlpha(1)
    return f


def gingham(color, alpha, period):
    def f(c, T):
        stripes(color, period, 0.5, True, alpha)(c, T)
        stripes(color, period, 0.5, False, alpha)(c, T)
    return f


def combine(*fs):
    def f(c, T):
        for g in fs:
            g(c, T)
    return f
