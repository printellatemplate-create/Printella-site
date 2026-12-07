#!/usr/bin/env python3
"""
ABC Flashcards — print-production generator.

Builds (all 100 % vector, CMYK, fonts embedded):
  output/ABC-Flashcards-Cards.pdf        6 pages, A4, duplex (flip on long edge)
  output/ABC-Flashcards-Box-Artwork.pdf  A4, box artwork + 3 mm bleed + one cut line
                                         (layers: ARTWORK, CUT, SCORE [hidden], INFO)
  output/ABC-Flashcards-Box-Dieline.pdf  A4, cut + score lines with every dimension
  output/ABC-Flashcards-Print-Checklist.pdf

All geometry is in millimetres (the canvas is scaled 1 unit = 1 mm).
Run:  python3 build.py
"""
import math
import os
import random

import pikepdf
from reportlab.lib.colors import CMYKColor, CMYKColorSep
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from shapely import affinity
from shapely.geometry import MultiPolygon, Point, Polygon, box as sbox
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "output")
os.makedirs(OUT, exist_ok=True)

pdfmetrics.registerFont(TTFont("Fredoka", os.path.join(HERE, "fonts", "Fredoka-700.ttf")))
pdfmetrics.registerFont(TTFont("Fredoka-SB", os.path.join(HERE, "fonts", "Fredoka-600.ttf")))
BOLD, SEMI = "Fredoka", "Fredoka-SB"

PT = 1 / 2.834645669  # 1 pt in mm

# ---------------------------------------------------------------- specs
A4_W, A4_H = 210.0, 297.0
CARD_W, CARD_H, CARD_R = 63.0, 88.0, 3.0
SAFE = 4.0
COLS, ROWS = 3, 3
GRID_W, GRID_H = COLS * CARD_W, ROWS * CARD_H          # 189 x 264
GX, GY = (A4_W - GRID_W) / 2, (A4_H - GRID_H) / 2      # 10.5, 16.5
FRAME = 2.0   # white frame inside each card (hides cut / duplex drift)

BOX_W, BOX_H, BOX_D = 64.5, 89.5, 12.0
GLUE, LID_T, TUCK, DUST = 10.0, BOX_D, 15.0, 10.0
NOTCH_R = 9.0
BLEED = 3.0


# ---------------------------------------------------------------- colour
def K(c, m, y, k):
    return CMYKColor(c / 100, m / 100, y / 100, k / 100)


def tint(col, f):
    return CMYKColor(col.cyan * f, col.magenta * f, col.yellow * f, col.black * f)


def darker(col, k_add=0.45):
    return CMYKColor(min(1, col.cyan * 1.05), min(1, col.magenta * 1.05),
                     min(1, col.yellow * 1.05), min(1, col.black + k_add))


WHITE = K(0, 0, 0, 0)
INK = K(90, 80, 30, 35)        # deep navy outline / text colour
REG = K(0, 0, 0, 100)          # crop & registration marks (100 K, 0.25 pt)
SW = 0.45                      # illustration outline width (mm)

# vivid, CMYK-safe theme colour per letter (all dark enough for a white letter)
THEMES = {
    "A": (0, 90, 80, 0), "B": (85, 50, 0, 0), "C": (0, 70, 100, 0), "D": (65, 85, 0, 0),
    "E": (80, 0, 100, 5), "F": (85, 10, 40, 0), "G": (0, 95, 20, 0), "H": (95, 75, 0, 0),
    "I": (0, 55, 100, 0), "J": (80, 20, 0, 0), "K": (70, 0, 100, 15), "L": (0, 78, 62, 0),
    "M": (58, 78, 0, 0), "N": (85, 20, 100, 8), "O": (0, 62, 100, 0), "P": (0, 82, 8, 0),
    "Q": (90, 85, 0, 0), "R": (0, 88, 100, 0), "S": (90, 30, 0, 0), "T": (90, 0, 60, 5),
    "U": (10, 100, 40, 0), "V": (75, 95, 0, 0), "W": (85, 0, 75, 5), "X": (100, 55, 10, 0),
    "Y": (0, 58, 100, 0), "Z": (45, 90, 0, 0),
}
THEME = {k: K(*v) for k, v in THEMES.items()}

WORDS = {
    "A": "Apple", "B": "Ball", "C": "Cat", "D": "Donut", "E": "Egg", "F": "Fish",
    "G": "Grapes", "H": "House", "I": "Ice cream", "J": "Jellyfish", "K": "Kite",
    "L": "Lemon", "M": "Moon", "N": "Nest", "O": "Owl", "P": "Pizza", "Q": "Queen",
    "R": "Rainbow", "S": "Sun", "T": "Tree", "U": "Umbrella", "V": "Volcano",
    "W": "Watermelon", "X": "Xylophone", "Y": "Yo-yo", "Z": "Zebra",
}

# object colours for illustrations
RED, ORANGE, YELLOW = K(0, 90, 85, 0), K(0, 60, 100, 0), K(0, 12, 92, 0)
GREEN, LGREEN, BLUE = K(75, 0, 100, 0), K(45, 0, 80, 0), K(80, 35, 0, 0)
LBLUE, PURPLE, PINK = K(40, 0, 5, 0), K(65, 90, 0, 0), K(0, 55, 5, 0)
BROWN, TAN, CREAM = K(30, 65, 90, 20), K(5, 30, 60, 0), K(0, 4, 18, 0)
GOLD, GREY, BLACKISH = K(0, 28, 95, 0), K(10, 5, 5, 15), K(70, 65, 60, 75)
RAINBOW = [RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE]


# ---------------------------------------------------------------- geometry helpers
def circ(x, y, r):
    return Point(x, y).buffer(r, quad_segs=64)


def ell(x, y, rx, ry, rot=0):
    g = affinity.scale(Point(0, 0).buffer(1, quad_segs=64), rx, ry, origin=(0, 0))
    if rot:
        g = affinity.rotate(g, rot, origin=(0, 0))
    return affinity.translate(g, x, y)


def poly(*pts):
    return Polygon(pts)


def rrect(x, y, w, h, r):
    return sbox(x + r, y + r, x + w - r, y + h - r).buffer(r, quad_segs=32)


def _ring(p, coords):
    coords = list(coords)
    p.moveTo(*coords[0])
    for pt in coords[1:]:
        p.lineTo(*pt)
    p.close()


def shape(c, g, fill=None, stroke=INK, sw=SW):
    """Draw a shapely (Multi)Polygon with even-odd fill and round-joined outline."""
    if g.is_empty:
        return
    geoms = g.geoms if isinstance(g, MultiPolygon) else [g]
    p = c.beginPath()
    for gg in geoms:
        _ring(p, gg.exterior.coords)
        for i in gg.interiors:
            _ring(p, i.coords)
    if fill is not None:
        c.setFillColor(fill)
    if stroke is not None:
        c.setStrokeColor(stroke)
        c.setLineWidth(sw)
    c.setLineJoin(1)
    c.setLineCap(1)
    c.drawPath(p, fill=1 if fill is not None else 0, stroke=1 if stroke is not None else 0,
               fillMode=0)  # 0 = even-odd


def line(c, pts, col=INK, w=SW):
    p = c.beginPath()
    p.moveTo(*pts[0])
    for pt in pts[1:]:
        p.lineTo(*pt)
    c.setStrokeColor(col)
    c.setLineWidth(w)
    c.setLineCap(1)
    c.setLineJoin(1)
    c.drawPath(p, fill=0, stroke=1)


def arc_pts(cx, cy, r, a0, a1, n=48):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def star(cx, cy, r, n=5, inner=0.45, rot=90):
    pts = []
    for i in range(2 * n):
        rr = r if i % 2 == 0 else r * inner
        a = math.radians(rot + i * 180 / n)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return Polygon(pts)


def clip_to(c, g):
    geoms = g.geoms if isinstance(g, MultiPolygon) else [g]
    p = c.beginPath()
    for gg in geoms:
        _ring(p, gg.exterior.coords)
        for i in gg.interiors:
            _ring(p, i.coords)
    c.clipPath(p, stroke=0, fill=0, fillMode=0)


def text_c(c, s, x, y, font, size, col):
    c.setFont(font, size)
    c.setFillColor(col)
    c.drawCentredString(x, y, s)


def text_shadow(c, s, x, y, font, size, col, shadow=INK, off=0.7):
    text_c(c, s, x + off, y - off, font, size, shadow)
    text_c(c, s, x, y, font, size, col)


def fit_size(s, font, size, max_w):
    w = pdfmetrics.stringWidth(s, font, size)
    return size if w <= max_w else size * max_w / w


# ---------------------------------------------------------------- illustrations
# each draws centred on (0,0) inside roughly +-18 x +-17 mm
def il_apple(c):
    p = c.beginPath()
    p.moveTo(0, 8)
    p.curveTo(6, 13, 15, 10, 14, 0)
    p.curveTo(13, -10, 7, -15, 2, -13)
    p.curveTo(1, -12.5, -1, -12.5, -2, -13)
    p.curveTo(-7, -15, -13, -10, -14, 0)
    p.curveTo(-15, 10, -6, 13, 0, 8)
    p.close()
    line(c, [(0, 8), (0.8, 14.5)], BROWN, 1.3)
    shape(c, ell(5.5, 13, 4.5, 2, 25), GREEN)
    c.setFillColor(RED); c.setStrokeColor(INK); c.setLineWidth(SW); c.setLineJoin(1)
    c.drawPath(p, fill=1, stroke=1)
    shape(c, ell(-8, 3, 1.6, 3.2, -20), WHITE, None)


def il_ball(c):
    g = circ(0, 0, 15)
    c.saveState(); clip_to(c, g)
    cols = [RED, WHITE, BLUE, WHITE, YELLOW, WHITE]
    for i, col in enumerate(cols):
        a0, a1 = i * 60 + 15, (i + 1) * 60 + 15
        shape(c, Polygon([(0, 0)] + arc_pts(0, 0, 20, a0, a1, 16)), col, INK, 0.3)
    c.restoreState()
    shape(c, g, None)
    shape(c, circ(0, 0, 3), WHITE)
    shape(c, ell(-7, 7, 2.2, 1.2, 40), WHITE, None)


def il_cat(c):
    ears = unary_union([poly((-12, 2), (-10.5, 14), (-3, 8)), poly((12, 2), (10.5, 14), (3, 8))])
    head = unary_union([ears, ell(0, -1, 13.5, 11.5)])
    shape(c, head, ORANGE)
    shape(c, poly((-10.2, 7), (-9.6, 11.5), (-6, 8.5)), PINK, None)
    shape(c, poly((10.2, 7), (9.6, 11.5), (6, 8.5)), PINK, None)
    for sx in (-1, 1):
        shape(c, ell(sx * 5, 1, 1.7, 2.5), INK, None)
        shape(c, circ(sx * 5 + 0.6, 2, 0.6), WHITE, None)
        line(c, [(sx * 6, -4), (sx * 15, -2.5)], INK, 0.3)
        line(c, [(sx * 6, -5.5), (sx * 15, -6.5)], INK, 0.3)
    shape(c, poly((-1.6, -2.6), (1.6, -2.6), (0, -4.4)), PINK)
    line(c, arc_pts(-1.6, -4.6, 1.6, 200, 340, 12))
    line(c, arc_pts(1.6, -4.6, 1.6, 200, 340, 12))
    shape(c, ell(-8.5, -4.5, 2, 1.2), K(0, 40, 15, 0), None)
    shape(c, ell(8.5, -4.5, 2, 1.2), K(0, 40, 15, 0), None)


def il_donut(c):
    shape(c, circ(0, 0, 15).difference(circ(0, 0, 4.5)), TAN)
    pts = []
    for i in range(361):
        a = math.radians(i)
        r = 12.6 + 0.9 * math.sin(a * 9)
        pts.append((r * math.cos(a), r * math.sin(a)))
    icing = Polygon(pts).difference(circ(0, 0, 6))
    shape(c, icing, PINK)
    rnd = random.Random(4)
    cols = [YELLOW, BLUE, GREEN, WHITE, PURPLE]
    for i in range(16):
        a = math.radians(i * 22.5 + rnd.uniform(-6, 6))
        r = rnd.uniform(7.5, 11)
        x, y = r * math.cos(a), r * math.sin(a)
        t = rnd.uniform(0, math.pi)
        line(c, [(x - 1.1 * math.cos(t), y - 1.1 * math.sin(t)),
                 (x + 1.1 * math.cos(t), y + 1.1 * math.sin(t))], cols[i % 5], 0.9)


def il_egg(c):
    cup = unary_union([Polygon([(-9.5, -4)] + arc_pts(0, -4, 9.5, 180, 360, 32)[1:]),
                       rrect(-6, -16, 12, 4, 1.2), sbox(-2.5, -13.5, 2.5, -10)])
    pts = []
    for i in range(181):
        t = math.radians(i * 2)
        pts.append((9.5 * math.cos(t) * (1 - 0.13 * math.sin(t)), 3 + 13 * math.sin(t)))
    shape(c, Polygon(pts), CREAM)
    shape(c, ell(-4, 8, 1.4, 3, -15), WHITE, None)
    shape(c, cup, BLUE)
    for x in (-5, 0, 5):
        shape(c, circ(x, -8, 1.1), WHITE, None)


def il_fish(c):
    shape(c, poly((-10, 0), (-18, 7.5), (-16, 0), (-18, -7.5)), ORANGE)
    shape(c, poly((-4, 6), (2, 11), (5, 6)), ORANGE)
    body = ell(0, 0, 12.5, 8.5)
    shape(c, body, YELLOW)
    c.saveState(); clip_to(c, body)
    for x in (-5, 0):
        shape(c, ell(x, 0, 1.6, 10), ORANGE, None)
    c.restoreState()
    shape(c, body, None)
    shape(c, circ(6, 2, 2.4), WHITE)
    shape(c, circ(6.6, 2, 1.1), INK, None)
    line(c, arc_pts(9.5, -2.5, 1.6, 200, 300, 10))
    for (x, y, r) in ((14, 9, 1.4), (16.5, 13.5, 1.0), (13.5, 15.5, 0.7)):
        shape(c, circ(x, y, r), LBLUE, INK, 0.3)


def il_grapes(c):
    line(c, [(0, 11), (1, 16)], BROWN, 1.2)
    shape(c, ell(5.5, 14.5, 4.5, 2.2, -15), GREEN)
    rows = [(9, 4), (3, 3), (-3, 3), (-9, 2), (-14.5, 1)]
    for y, n in rows:
        xs = [(i - (n - 1) / 2) * 6.6 for i in range(n)]
        for x in xs:
            shape(c, circ(x, y, 3.6), PURPLE)
            shape(c, circ(x - 1.2, y + 1.2, 0.8), WHITE, None)


def il_house(c):
    shape(c, sbox(6, 5, 10, 15), RED)
    shape(c, sbox(-12, -16, 12, 4), YELLOW)
    shape(c, poly((-15.5, 3), (15.5, 3), (0, 15.5)), RED)
    shape(c, rrect(-3.2, -16, 6.4, 10.5, 1.2), BLUE)
    shape(c, circ(1.6, -11, 0.6), YELLOW, None)
    for x in (-10, 5):
        shape(c, sbox(x, -4.5, x + 5, 0.5), LBLUE)
        line(c, [(x + 2.5, -4.5), (x + 2.5, 0.5)], INK, 0.3)
        line(c, [(x, -2), (x + 5, -2)], INK, 0.3)
    line(c, [(-17, -16), (17, -16)], GREEN, 0.9)


def il_icecream(c):
    cone = poly((-7.5, -1), (7.5, -1), (0, -17))
    shape(c, cone, TAN)
    c.saveState(); clip_to(c, cone)
    for i in range(-4, 5):
        line(c, [(i * 3.5 - 10, -18), (i * 3.5 + 10, 2)], BROWN, 0.25)
        line(c, [(i * 3.5 + 10, -18), (i * 3.5 - 10, 2)], BROWN, 0.25)
    c.restoreState()
    shape(c, cone, None)
    shape(c, circ(0, 2, 8), LGREEN)
    shape(c, circ(0, 10, 6.5), PINK)
    line(c, [(1, 16), (3, 18)], BROWN, 0.6)
    shape(c, circ(0, 16, 2), RED)
    for (x, y) in ((-3, 3), (3, 0), (-1, 9), (2.5, 12)):
        shape(c, circ(x, y, 0.5), WHITE, None)


def il_jellyfish(c):
    for x in (-8, -3, 2, 7):
        pts = [(x + 1.6 * math.sin(i / 2.2), 1 - i * 0.9) for i in range(19)]
        line(c, pts, PURPLE, 1.1)
    pts = arc_pts(0, 0, 1, 0, 180, 60)
    dome = [(13 * x, 1 + 13 * y) for x, y in pts]
    edge = [(-13 + i * 26 / 40, 1 - 1.2 * abs(math.sin(i * math.pi / 5))) for i in range(41)]
    shape(c, Polygon(dome + edge), PINK)
    for sx in (-1, 1):
        shape(c, circ(sx * 4, 6, 1.3), INK, None)
        shape(c, circ(sx * 4 + 0.4, 6.5, 0.4), WHITE, None)
        shape(c, ell(sx * 7.5, 3.8, 1.6, 0.9), K(0, 75, 20, 0), None)
    line(c, arc_pts(0, 4.6, 2, 210, 330, 12), INK, 0.4)
    shape(c, ell(-6, 10.5, 2, 1, 30), WHITE, None)


def il_kite(c):
    pts = [(0, -9)] + [(1.5 * math.sin(i / 1.4) + i * 0.25, -9 - i * 0.6) for i in range(1, 15)]
    line(c, pts, INK, 0.4)
    for (x, y) in ((pts[4]), (pts[9]), (pts[13])):
        shape(c, poly((x - 2, y + 1), (x + 2, y - 1), (x - 2, y - 1), (x + 2, y + 1)), RED, INK, 0.3)
    T, R, B, L, M = (0, 16), (11, 4), (0, -9), (-11, 4), (0, 4)
    for tri, col in (((T, R, M), RED), ((R, B, M), YELLOW), ((B, L, M), BLUE), ((L, T, M), GREEN)):
        shape(c, Polygon(tri), col, INK, 0.3)
    shape(c, Polygon([T, R, B, L]), None)


def il_lemon(c):
    g = unary_union([ell(0, -2, 13.5, 9.5, 15), ell(-13.3, -5.6, 2.2, 1.6, 15), ell(13.3, 1.6, 2.2, 1.6, 15)])
    shape(c, ell(3, 10, 5, 2.2, 20), GREEN)
    line(c, [(-1, 9), (7, 11)], K(75, 0, 100, 30), 0.35)
    shape(c, g, YELLOW)
    shape(c, ell(-4, 1.5, 4, 1.4, 15), WHITE, None)
    for (x, y) in ((3, -4), (6, -1), (-2, -7)):
        shape(c, circ(x, y, 0.4), ORANGE, None)


def il_moon(c):
    g = circ(-2, 0, 14).difference(circ(5, 4, 11.5))
    shape(c, g, YELLOW)
    shape(c, circ(-9, -2, 1.4), GOLD, None)
    shape(c, circ(-6, -9, 1.0), GOLD, None)
    for (x, y, r) in ((10, -6, 3.2), (13, 9, 2.2), (4, 13, 1.6), (-12, 14, 1.8)):
        shape(c, star(x, y, r), YELLOW)
    shape(c, circ(-8, 4.5, 0.6), INK, None)


def il_nest(c):
    for (x, y, rot) in ((-6, 0, 10), (0, 2, 0), (6, 0, -10)):
        shape(c, ell(x, y, 4.2, 5.6, rot), LBLUE)
        shape(c, circ(x - 1.3, y + 2, 0.5), WHITE, None)
    bowl = affinity.scale(Polygon(arc_pts(0, 0, 1, 180, 360, 48)), 16, 12, origin=(0, 0))
    bowl = affinity.translate(bowl, 0, -1)
    shape(c, bowl, BROWN)
    shape(c, ell(0, -1, 16, 2.6), TAN)
    for i in range(5):
        y = -4 - i * 2
        w = math.sqrt(max(0, 1 - ((y + 1) / 12) ** 2)) * 14
        line(c, [(-w, y + 0.6), (-w / 3, y - 0.6), (w / 3, y + 0.6), (w, y - 0.6)], TAN, 0.4)


def il_owl(c):
    line(c, [(-17, -14), (17, -14)], BROWN, 1.6)
    body = unary_union([ell(0, -1, 11.5, 13.5), poly((-10, 6), (-9, 14), (-4, 10)),
                        poly((10, 6), (9, 14), (4, 10))])
    shape(c, body, BROWN)
    shape(c, ell(0, -6, 7, 7.5), TAN)
    for y in (-3, -6, -9):
        for x in (-3, 0, 3):
            line(c, arc_pts(x, y + 0.6, 1.1, 200, 340, 8), BROWN, 0.3)
    for sx in (-1, 1):
        shape(c, ell(sx * 10, -3, 3, 7, sx * -10), K(30, 65, 90, 40))
        shape(c, circ(sx * 4.6, 4.5, 4.6), WHITE)
        shape(c, circ(sx * 4.6, 4.5, 2.2), INK, None)
        shape(c, circ(sx * 4.6 + 0.7, 5.3, 0.6), WHITE, None)
        shape(c, poly((sx * 3, -14.2), (sx * 5, -14.2), (sx * 4, -12)), ORANGE, INK, 0.3)
    shape(c, poly((-1.6, 2), (1.6, 2), (0, -1.6)), ORANGE)


def il_pizza(c):
    slice_ = poly((0, -17), (-13.5, 9), (13.5, 9))
    shape(c, slice_, YELLOW)
    shape(c, rrect(-15, 8, 30, 6.5, 3.2), TAN)
    for (x, y) in ((-4, 3), (4.5, 1), (0, -6), (1, -11.5)):
        shape(c, circ(x, y, 2.6 if y > -10 else 1.6), RED)
        shape(c, circ(x - 0.7, y + 0.5, 0.4), K(0, 60, 50, 20), None)
    for (x, y) in ((6.5, 5.5), (-6.5, -1.5), (3, -4)):
        shape(c, circ(x, y, 1.1).difference(circ(x, y, 0.45)), BLACKISH, None)
    shape(c, poly((-6, 7), (-4, 7), (-5, 4.5)), K(0, 5, 70, 0), None)


def il_crown(c):
    pts = [(-14, -8), (14, -8), (15.5, 9), (8, 2), (0, 12), (-8, 2), (-15.5, 9)]
    shape(c, Polygon(pts), GOLD)
    for (x, y) in ((15.5, 9), (0, 12), (-15.5, 9)):
        shape(c, circ(x, y, 2), RED)
    shape(c, rrect(-14.5, -13, 29, 6, 1.5), K(0, 45, 100, 5))
    for x, col in ((-8, BLUE), (0, RED), (8, GREEN)):
        shape(c, ell(x, -10, 2.4, 1.8), col, INK, 0.3)
    shape(c, star(0, 2.5, 3.2), WHITE, INK, 0.3)


def il_rainbow(c):
    cy = -5
    for i, col in enumerate(RAINBOW):
        ro, ri = 17 - i * 1.7, 17 - (i + 1) * 1.7
        outer = arc_pts(0, cy, ro, 0, 180, 72)
        inner = arc_pts(0, cy, ri, 180, 0, 72)
        shape(c, Polygon(outer + inner), col, INK, 0.3)
    for sx in (-1, 1):
        cloud = unary_union([circ(sx * 12.5, cy - 1, 3.8), circ(sx * 9, cy - 3, 3.2),
                             circ(sx * 16, cy - 3.2, 3), rrect(sx * 12.5 - 8, cy - 6.5, 16, 4, 2)])
        shape(c, cloud, WHITE)


def il_sun(c):
    for i in range(12):
        a = math.radians(i * 30)
        r0, r1, w = 11, 17, math.radians(9)
        shape(c, Polygon([(r0 * math.cos(a - w), r0 * math.sin(a - w)), (r1 * math.cos(a), r1 * math.sin(a)),
                          (r0 * math.cos(a + w), r0 * math.sin(a + w))]), ORANGE)
    shape(c, circ(0, 0, 11), YELLOW)
    for sx in (-1, 1):
        shape(c, circ(sx * 3.8, 2.5, 1.3), INK, None)
        shape(c, ell(sx * 6.5, -2, 1.8, 1.1), K(0, 50, 30, 0), None)
    line(c, arc_pts(0, 0, 4.8, 215, 325, 16), INK, 0.6)


def il_tree(c):
    shape(c, poly((-3, -17), (3, -17), (2.2, -4), (-2.2, -4)), BROWN)
    top = unary_union([circ(0, 7, 9.5), circ(-8, 1, 7), circ(8, 1, 7), circ(-5, 12, 6), circ(5, 12, 6),
                       circ(0, -1, 7)])
    shape(c, top, GREEN)
    for (x, y) in ((-7, 3), (5, 9), (2, 0), (-3, 12), (9, -1)):
        shape(c, circ(x, y, 1.5), RED, INK, 0.3)
    line(c, [(-17, -17), (17, -17)], LGREEN, 1.0)


def il_umbrella(c):
    line(c, [(0, 1), (0, -14)] + arc_pts(2.5, -14, 2.5, 180, 360, 24), INK, 1.1)
    canopy = Polygon(arc_pts(0, 0, 16, 0, 180, 96))
    for x in (-12, -4, 4, 12):
        canopy = canopy.difference(circ(x, 0, 4))
    c.saveState(); clip_to(c, canopy)
    for i, col in enumerate([RED, YELLOW, RED, YELLOW]):
        x0 = -16 + i * 8
        shape(c, Polygon([(0, 16), (x0, 0), (x0 + 8, 0)]), col, INK, 0.3)
    c.restoreState()
    shape(c, canopy, None)
    line(c, [(0, 16), (0, 18.5)], INK, 0.9)


def il_volcano(c):
    for (x, y, r) in ((-3, 12, 3), (2, 14, 3.5), (6, 11, 2.6)):
        shape(c, circ(x, y, r), GREY)
    mount = poly((-17, -16), (17, -16), (5, 6), (-5, 6))
    shape(c, mount, BROWN)
    lava = Polygon([(-5, 6), (5, 6), (6.2, 3.5), (5, 0), (3.8, 3), (2.5, -3), (1, 3), (-1, 1),
                    (-2.5, -6), (-3.8, 2.5), (-5.5, 0.5), (-6.2, 3.5)])
    shape(c, lava, ORANGE)
    for (x, y, r) in ((-2.5, 9, 1.6), (3, 9.5, 1.3), (0, 8, 1.4)):
        shape(c, circ(x, y, r), RED)
    for (x, y) in ((-9, -10), (8, -12), (-3, -13)):
        shape(c, ell(x, y, 1.6, 0.8), K(30, 65, 90, 45), None)


def il_watermelon(c):
    cy = 6
    shape(c, Polygon(arc_pts(0, cy, 17, 180, 360, 96)), K(80, 10, 100, 10))
    shape(c, Polygon(arc_pts(0, cy, 15.4, 180, 360, 96)), K(30, 0, 50, 0), None)
    shape(c, Polygon(arc_pts(0, cy, 14, 180, 360, 96)), RED, INK, 0.3)
    for (x, y) in ((-8, 2), (-3, -2), (3, -2), (8, 2), (0, -7), (-5, -6), (5, -6), (0, 3)):
        shape(c, ell(x, y, 0.65, 1.15), BLACKISH, None)
    shape(c, Polygon(arc_pts(0, cy, 17, 180, 360, 96)), None)


def il_xylophone(c):
    line(c, [(-16, 5.5), (12, 2.5)], BROWN, 1.3)
    line(c, [(-16, -5.5), (12, -2.5)], BROWN, 1.3)
    for i, col in enumerate(RAINBOW):
        x = -14 + i * 4.6
        h = 26 - i * 2.6
        shape(c, rrect(x - 1.8, -h / 2, 3.6, h, 1.2), col)
        shape(c, circ(x, h / 2 - 2, 0.5), WHITE, None)
        shape(c, circ(x, -h / 2 + 2, 0.5), WHITE, None)
    line(c, [(5, -16), (15, -6)], TAN, 0.9)
    line(c, [(9, -17), (17, -9.5)], TAN, 0.9)
    shape(c, circ(15.3, -5.7, 1.9), RED)
    shape(c, circ(17.3, -9.2, 1.9), BLUE)


def il_yoyo(c):
    line(c, [(0, -3), (-1, 5), (1, 10), (0, 14)], INK, 0.45)
    shape(c, circ(0, 15.8, 1.8).difference(circ(0, 15.8, 0.9)), INK, None)
    shape(c, circ(0, -3, 13), RED)
    shape(c, circ(0, -3, 9.5), K(0, 90, 85, 25))
    shape(c, circ(0, -3, 9), None, WHITE, 0.4)
    shape(c, circ(0, -3, 3.2), YELLOW)
    shape(c, ell(-6, 3, 2.4, 1.2, 35), WHITE, None)


def il_zebra(c):
    body = ell(-3, -2, 11, 6.8)
    legs = [rrect(x, -17, 3.2, 12, 1) for x in (-12, -7, 0.5, 5)]
    neck = poly((2.5, 1), (6, 13.5), (11, 13), (9, -3))
    head = ell(12.5, 9.5, 7.2, 3.9, -58)
    ears = unary_union([poly((7.6, 13.6), (7.4, 18.6), (10.2, 14.6)), poly((10.2, 14.2), (11.4, 18.8), (12.6, 13.6))])
    whole = unary_union([body, neck, head, ears] + legs)
    # mane (behind the outline, so only the spiky edge shows)
    mane = [(2.6, 1.5)]
    for i in range(9):
        t = (i + 0.5) / 9
        ex, ey = 2.6 + 3.6 * t, 1.5 + 13 * t
        mane.append((ex - (2.6 if i % 2 == 0 else 1.4), ey + 0.3))
    mane += [(7.2, 16.0), (7.6, 13.6), (3.8, 2)]
    shape(c, Polygon(mane), BLACKISH, INK, 0.3)
    line(c, [(-13.5, 0), (-16, -6)], INK, 0.6)
    shape(c, ell(-16.3, -7.2, 1.1, 1.9, 15), BLACKISH, None)
    shape(c, whole, WHITE)
    c.saveState(); clip_to(c, unary_union([body] + legs))
    for x in (-11, -6.8, -2.6, 1.6, 5.8):
        pts = [(x + 1.1 * math.sin(y / 2.6), y) for y in [i * 0.5 - 18 for i in range(44)]]
        line(c, pts, BLACKISH, 1.2)
    c.restoreState()
    c.saveState(); clip_to(c, neck.difference(body))
    for y in (3.2, 6.6, 10):
        line(c, [(1, y + 1), (12, y - 1.2)], BLACKISH, 1.2)
    c.restoreState()
    c.saveState(); clip_to(c, head)
    ax, ay = math.cos(math.radians(-58)), math.sin(math.radians(-58))
    for t in (-3.5, -0.5):
        cx, cy = 12.5 + ax * t, 9.5 + ay * t
        line(c, [(cx - ay * -6, cy + ax * 6), (cx + ay * -6, cy - ax * 6)], BLACKISH, 1.0)
    c.restoreState()
    c.saveState(); clip_to(c, unary_union(legs))
    for x in (-12, -7, 0.5, 5):
        shape(c, sbox(x - 1, -18, x + 4.2, -15.2), BLACKISH, None)
    c.restoreState()
    shape(c, whole, None)
    shape(c, ell(15.9, 4.3, 2.4, 1.9, -58), K(20, 20, 20, 50))
    shape(c, circ(16.3, 3.6, 0.45), INK, None)
    shape(c, circ(11.4, 11.0, 0.85), INK, None)
    shape(c, circ(11.7, 11.3, 0.3), WHITE, None)


ILLUS = {
    "A": il_apple, "B": il_ball, "C": il_cat, "D": il_donut, "E": il_egg, "F": il_fish,
    "G": il_grapes, "H": il_house, "I": il_icecream, "J": il_jellyfish, "K": il_kite,
    "L": il_lemon, "M": il_moon, "N": il_nest, "O": il_owl, "P": il_pizza, "Q": il_crown,
    "R": il_rainbow, "S": il_sun, "T": il_tree, "U": il_umbrella, "V": il_volcano,
    "W": il_watermelon, "X": il_xylophone, "Y": il_yoyo, "Z": il_zebra,
}


def draw_illus(c, letter, x, y, s=1.0):
    c.saveState()
    c.translate(x, y)
    c.scale(s, s)
    ILLUS[letter](c)
    c.restoreState()


# ---------------------------------------------------------------- cards
PANEL = (FRAME, FRAME, CARD_W - 2 * FRAME, CARD_H - 2 * FRAME)


def panel_bg(c, col, pattern):
    g = rrect(*PANEL, 2.5)
    shape(c, g, col, None)
    c.saveState(); clip_to(c, g)
    lt = tint(col, 0.72)
    if pattern == "dots":
        for j in range(14):
            for i in range(10):
                x = 1 + i * 7 + (3.5 if j % 2 else 0)
                shape(c, circ(x, 1 + j * 6.5, 1.0), lt, None)
    else:  # diagonal stripes
        for i in range(-14, 14):
            line(c, [(i * 7, -2), (i * 7 + 92, 90)], lt, 2.2)
    c.restoreState()


def card_front(c, L):
    col = THEME[L]
    dk = darker(col)
    panel_bg(c, col, "dots")
    # big letter pair
    s = "%s%s" % (L, L.lower())
    size = fit_size(s, BOLD, 22.0, 50)
    text_shadow(c, s, CARD_W / 2, 66.3, BOLD, size, WHITE, INK, 0.8)
    # illustration window
    shape(c, rrect(7, 19, 49, 38.5, 4.5), WHITE, dk, 0.6)
    draw_illus(c, L, CARD_W / 2, 38.25, 0.97)
    # word pill
    shape(c, rrect(7, 6.5, 49, 10, 5), WHITE, dk, 0.6)
    word = WORDS[L]
    size = fit_size(word, BOLD, 6.6, 43)
    w = pdfmetrics.stringWidth(word, BOLD, size)
    x0 = CARD_W / 2 - w / 2
    c.setFont(BOLD, size)
    c.setFillColor(dk)
    c.drawString(x0, 9.3, word[0])
    c.setFillColor(INK)
    c.drawString(x0 + pdfmetrics.stringWidth(word[0], BOLD, size), 9.3, word[1:])


def card_back(c, L):
    col = THEME[L]
    dk = darker(col)
    panel_bg(c, col, "stripes")
    shape(c, circ(CARD_W / 2, 50, 22.5), WHITE, dk, 1.0)
    text_shadow(c, L, CARD_W / 2, 50 - 13, BOLD, 37, col, INK, 0.9)
    shape(c, circ(CARD_W / 2, 16, 8), WHITE, dk, 0.8)
    text_c(c, L.lower(), CARD_W / 2, 12.6, BOLD, 11, dk)
    for (x, y) in ((10, 78), (53, 78)):
        shape(c, star(x, y, 3.2), WHITE, None)


def title_front(c):
    nv = K(95, 85, 25, 30)
    g = rrect(*PANEL, 2.5)
    shape(c, g, nv, None)
    c.saveState(); clip_to(c, g)
    rnd = random.Random(7)
    pal = list(THEME.values())
    for _ in range(70):
        shape(c, circ(rnd.uniform(0, 63), rnd.uniform(0, 88), rnd.uniform(0.5, 1.3)), rnd.choice(pal), None)
    c.restoreState()
    for i, (L, col) in enumerate((("A", THEME["A"]), ("B", THEME["B"]), ("C", THEME["E"]))):
        x = 9 + i * 15.6
        shape(c, rrect(x, 52 - i * 2 + 2, 14, 14, 3), col, WHITE, 0.6)
        text_c(c, L, x + 7, 52 - i * 2 + 2 + 3.4, BOLD, 11, WHITE)
    text_c(c, "Flashcards", CARD_W / 2, 38, BOLD, fit_size("Flashcards", BOLD, 8.5, 50), WHITE)
    text_c(c, "A – Z  ·  26 cards", CARD_W / 2, 30, SEMI, 4.2, YELLOW)
    draw_illus(c, "A", 17, 15, 0.38)
    draw_illus(c, "B", CARD_W / 2, 15, 0.38)
    draw_illus(c, "C", 46, 15, 0.38)


def title_back(c):
    g = rrect(*PANEL, 2.5)
    c.saveState(); clip_to(c, g)
    for i, col in enumerate(RAINBOW * 3):
        shape(c, sbox(i * 5.3 - 2, -2, i * 5.3 + 3.4, 90), col, None)
    c.restoreState()
    shape(c, circ(CARD_W / 2, CARD_H / 2, 21), WHITE, INK, 0.8)
    x = CARD_W / 2 - pdfmetrics.stringWidth("ABC", BOLD, 15) / 2
    for L, col in zip("ABC", (THEME["A"], THEME["B"], THEME["E"])):
        c.setFont(BOLD, 15); c.setFillColor(col)
        c.drawString(x, CARD_H / 2 - 2, L)
        x += pdfmetrics.stringWidth(L, BOLD, 15)
    text_c(c, "Flashcards", CARD_W / 2, CARD_H / 2 - 9, BOLD, 5.2, INK)


# ---------------------------------------------------------------- sheet marks
def crop_marks(c):
    c.setStrokeColor(REG)
    c.setLineWidth(0.25 * PT)
    xs = [GX + i * CARD_W for i in range(COLS + 1)]
    ys = [GY + j * CARD_H for j in range(ROWS + 1)]
    for x in xs:  # top / bottom margins (16.5 mm)
        c.line(x, GY - 2, x, GY - 10)
        c.line(x, GY + GRID_H + 2, x, GY + GRID_H + 10)
    for y in ys:  # side margins (10.5 mm)
        c.line(GX - 1.5, y, GX - 6.5, y)
        c.line(GX + GRID_W + 1.5, y, GX + GRID_W + 6.5, y)


def reg_mark(c, x, y, r=2.0):
    c.setStrokeColor(REG)
    c.setLineWidth(0.25 * PT)
    c.circle(x, y, r, stroke=1, fill=0)
    c.circle(x, y, r * 0.45, stroke=1, fill=0)
    c.line(x - r * 1.6, y, x + r * 1.6, y)
    c.line(x, y - r * 1.6, x, y + r * 1.6)


# centred in each margin, symmetric about the vertical axis -> identical on mirrored backs
REG_POS = [(A4_W / 2, GY + GRID_H + GY / 2), (A4_W / 2, GY / 2),
           (GX / 2, A4_H / 2), (A4_W - GX / 2, A4_H / 2)]


def sheet_marks(c, label):
    crop_marks(c)
    for (x, y) in REG_POS:
        reg_mark(c, x, y)
    c.setFillColor(REG)
    c.setFont(SEMI, 6 * PT)
    c.drawString(14, A4_H - 4.6, "Print 100% / Actual size · Double-sided · Flip on long edge")
    c.drawRightString(A4_W - 14, A4_H - 4.6, label)


def begin_page(c):
    c.saveState()
    c.scale(mm, mm)


def build_cards():
    path = os.path.join(OUT, "ABC-Flashcards-Cards.pdf")
    c = canvas.Canvas(path, pagesize=(A4_W * mm, A4_H * mm), pageCompression=1, initialFontName=SEMI)
    c.setTitle("ABC Flashcards – A to Z – print sheets")
    c.setAuthor("Printella")
    c.setSubject("63 x 88 mm cards, 9-up on A4, duplex flip on long edge, print at 100%")
    letters = [chr(65 + i) for i in range(26)] + ["TITLE"]
    for sheet in range(3):
        items = letters[sheet * 9:(sheet + 1) * 9]
        for side in ("FRONT", "BACK"):
            begin_page(c)
            for idx, L in enumerate(items):
                r, col = divmod(idx, COLS)
                if side == "BACK":
                    col = COLS - 1 - col          # mirror horizontally (long-edge flip)
                x = GX + col * CARD_W
                y = GY + GRID_H - (r + 1) * CARD_H
                c.saveState()
                c.translate(x, y)
                if L == "TITLE":
                    (title_front if side == "FRONT" else title_back)(c)
                elif side == "FRONT":
                    card_front(c, L)
                else:
                    card_back(c, L)
                c.restoreState()
            sheet_marks(c, "ABC Flashcards · Sheet %d of 3 · %s" % (sheet + 1, side))
            c.restoreState()
            c.showPage()
    c.save()
    return path


# ---------------------------------------------------------------- box geometry
def box_geom():
    total_w = GLUE + 2 * BOX_W + 2 * BOX_D
    total_h = 2 * (TUCK + LID_T) + BOX_H
    x0 = (A4_W - total_w) / 2
    yb = (A4_H - total_h) / 2 + TUCK + LID_T + 8   # nudged up to leave room for notes below
    g = dict(x0=x0, xb=x0 + GLUE)
    g["xs1"] = g["xb"] + BOX_W
    g["xf"] = g["xs1"] + BOX_D
    g["xs2"] = g["xf"] + BOX_W
    g["xe"] = g["xs2"] + BOX_D
    g["yb"], g["yt"] = yb, yb + BOX_H
    g["total_w"], g["total_h"] = total_w, total_h
    return g


def tuck_pts(xa, xb_, y0, direction, inset=1.0, r=6.0):
    """Tuck tongue starting at hinge y0 going up (+1) or down (-1)."""
    d = direction
    yy = y0 + d * TUCK
    pts = [(xa, y0), (xa + inset, y0)]
    pts += [(xa + inset, yy - d * r)]
    pts += [(xa + inset + r + r * math.cos(math.radians(a)), yy - d * r + d * r * math.sin(math.radians(a)))
            for a in [180 - i * 90 / 24 for i in range(25)]]
    pts += [(xb_ - inset - r + r * math.cos(math.radians(a)), yy - d * r + d * r * math.sin(math.radians(a)))
            for a in [90 - i * 90 / 24 for i in range(25)]]
    pts += [(xb_ - inset, y0), (xb_, y0)]
    return pts


def cut_outline(g):
    xb, xs1, xf, xs2, xe, x0 = g["xb"], g["xs1"], g["xf"], g["xs2"], g["xe"], g["x0"]
    yb, yt = g["yb"], g["yt"]
    P = [(xb, yb), (x0, yb + 5), (x0, yt - 5), (xb, yt)]                 # glue flap
    P += [(xb, yt + LID_T)] + tuck_pts(xb, xs1, yt + LID_T, +1)[1:-1] + [(xs1, yt + LID_T)]  # top lid+tuck
    P += [(xs1, yt), (xs1 + 0.5, yt + DUST), (xf - 4, yt + DUST), (xf, yt + 3), (xf, yt)]  # dust flap L
    cx = (xf + xs2) / 2                                                   # thumb notch
    P += [(cx + NOTCH_R * math.cos(math.radians(a)), yt + NOTCH_R * math.sin(math.radians(a)))
          for a in [180 + i * 180 / 90 for i in range(91)]]
    P += [(xs2, yt), (xs2, yt + 3), (xs2 + 4, yt + DUST), (xe - 0.5, yt + DUST), (xe, yt)]  # dust flap R
    P += [(xe, yb), (xe - 0.5, yb - DUST), (xs2 + 4, yb - DUST), (xs2, yb - 3), (xs2, yb)]  # dust R bottom
    tp = tuck_pts(xf, xs2, yb - LID_T, -1)
    P += [(xs2, yb - LID_T)] + list(reversed(tp[1:-1])) + [(xf, yb - LID_T)]               # bottom lid+tuck
    P += [(xf, yb), (xf, yb - 3), (xf - 4, yb - DUST), (xs1 + 0.5, yb - DUST), (xs1, yb)]  # dust L bottom
    return P


def score_lines(g):
    xb, xs1, xf, xs2, xe = g["xb"], g["xs1"], g["xf"], g["xs2"], g["xe"]
    yb, yt = g["yb"], g["yt"]
    return [
        [(x, yb), (x, yt)] for x in (xb, xs1, xf, xs2)
    ] + [
        [(xb, yt), (xs1, yt)],                              # top lid hinge
        [(xb + 1, yt + LID_T), (xs1 - 1, yt + LID_T)],      # top tuck hinge
        [(xs1, yt), (xf, yt)], [(xs2, yt), (xe, yt)],       # top dust flaps
        [(xf, yb), (xs2, yb)],                              # bottom lid hinge
        [(xf + 1, yb - LID_T), (xs2 - 1, yb - LID_T)],      # bottom tuck hinge
        [(xs1, yb), (xf, yb)], [(xs2, yb), (xe, yb)],       # bottom dust flaps
    ]


def oc_begin(c, tag):
    c._code.append("/OC /%s BDC" % tag)


def oc_end(c):
    c._code.append("EMC")


def box_art(c, g):
    xb, xs1, xf, xs2, xe = g["xb"], g["xs1"], g["xf"], g["xs2"], g["xe"]
    yb, yt = g["yb"], g["yt"]
    cut = Polygon(cut_outline(g))
    bleed = cut.buffer(BLEED, join_style=2, mitre_limit=3.0)
    art_area = bleed.difference(sbox(0, 0, xb, A4_H))     # glue flap left unprinted
    BASE = K(0, 8, 78, 0)
    c.saveState()
    clip_to(c, art_area)
    shape(c, sbox(0, 0, A4_W, A4_H), BASE, None)
    # continuous confetti across every panel and fold
    rnd = random.Random(26)
    pal = list(THEME.values())
    keep_clear = [sbox(xs1 + 1, yb + 15, xf - 1, yt - 15), sbox(xs2 + 1, yb + 15, xe - 1, yt - 15),
                  sbox(xb + 10, yt + 1, xs1 - 10, yt + LID_T - 1), sbox(xf + 10, yb - LID_T + 1, xs2 - 10, yb - 1)]
    for _ in range(420):
        x, y = rnd.uniform(xb - 5, xe + 5), rnd.uniform(yb - 35, yt + 35)
        if any(k.buffer(1.5).contains(Point(x, y)) for k in keep_clear):
            continue
        colr = rnd.choice(pal)
        if rnd.random() < 0.3:
            shape(c, star(x, y, rnd.uniform(1.0, 1.8), rot=rnd.uniform(0, 72)), colr, None)
        else:
            shape(c, circ(x, y, rnd.uniform(0.5, 1.2)), colr, None)
    # rainbow stripes on the tuck tongues (they sit inside the box)
    for (y0, d, xa, xz) in ((yt + LID_T, 1, xb, xs1), (yb - LID_T, -1, xf, xs2)):
        for i, col in enumerate(RAINBOW):
            ya = y0 + d * i * (TUCK + 3) / 6
            shape(c, sbox(xa - 3, min(ya, ya + d * (TUCK + 3) / 6), xz + 3, max(ya, ya + d * (TUCK + 3) / 6)), col, None)
    c.restoreState()

    # FRONT panel
    fx0, fy0, fw, fh = xf + 4, yb + 4, BOX_W - 8, BOX_H - 4 - (NOTCH_R + 4)
    shape(c, rrect(fx0, fy0, fw, fh, 4), WHITE, INK, 0.5)
    for i, (L, col) in enumerate((("A", THEME["A"]), ("B", THEME["B"]), ("C", THEME["E"]))):
        x = fx0 + 5 + i * 16
        y = fy0 + fh - 19 + (2 if i == 1 else 0)
        shape(c, rrect(x, y, 14, 14, 3), col, INK, 0.5)
        text_shadow(c, L, x + 7 + 0.3, y + 3.4, BOLD, 11, WHITE, INK, 0.5)
    text_c(c, "Flashcards", xf + BOX_W / 2, fy0 + fh - 29, BOLD, fit_size("Flashcards", BOLD, 8.5, 48), INK)
    text_c(c, "Learn A to Z!", xf + BOX_W / 2, fy0 + fh - 35.5, SEMI, 4.0, THEME["G"])
    for i, L in enumerate("ABC"):
        draw_illus(c, L, fx0 + 9 + i * 19.25, fy0 + 13, 0.42)
    text_c(c, "26 cards · 63 × 88 mm", xf + BOX_W / 2, fy0 + 3, SEMI, 3.0, INK)

    # BACK panel: all 26 sample letters
    bx0, by0, bw, bh = xb + 4, yb + 4, BOX_W - 8, BOX_H - 8
    shape(c, rrect(bx0, by0, bw, bh, 4), WHITE, INK, 0.5)
    text_c(c, "A to Z", xb + BOX_W / 2, by0 + bh - 11, BOLD, 7.5, INK)
    tile, gap = 7.6, 1.2
    for i in range(26):
        r, cc = divmod(i, 6)
        n_in_row = 6 if r < 4 else 2
        x = xb + BOX_W / 2 - (n_in_row * tile + (n_in_row - 1) * gap) / 2 + cc * (tile + gap)
        y = by0 + bh - 23 - r * (tile + gap)
        L = chr(65 + i)
        shape(c, rrect(x, y, tile, tile, 1.6), THEME[L], INK, 0.35)
        text_c(c, L, x + tile / 2, y + 1.9, BOLD, 5.2, WHITE)
    text_c(c, "One big letter, one picture, one word.", xb + BOX_W / 2, by0 + 6, SEMI, 2.6, INK)

    # SIDES: rotated title
    for xs in (xs1, xs2):
        c.saveState()
        c.translate(xs + BOX_D / 2 + 1.8, yb + BOX_H / 2)
        c.rotate(90)
        text_c(c, "ABC Flashcards", 0, 0, BOLD, 5.0, INK)
        c.restoreState()
    # LIDS
    text_c(c, "ABC Flashcards", xb + BOX_W / 2, yt + LID_T / 2 - 1.5, BOLD, 4.3, INK)
    c.saveState()
    c.translate(xf + BOX_W / 2, yb - LID_T / 2 + 1.2)
    c.rotate(180)
    text_c(c, "26 cards · A – Z", 0, 0, BOLD, 4.0, INK)
    c.restoreState()


def build_box():
    g = box_geom()
    cut = cut_outline(g)
    scores = score_lines(g)

    # ---------------- artwork file (layers via optional content)
    tmp = os.path.join(OUT, "_box_tmp.pdf")
    c = canvas.Canvas(tmp, pagesize=(A4_W * mm, A4_H * mm), pageCompression=1, initialFontName=SEMI)
    c.setTitle("ABC Flashcards – Box artwork (tuck end)")
    c.setAuthor("Printella")
    begin_page(c)
    oc_begin(c, "L_ART")
    box_art(c, g)
    oc_end(c)
    oc_begin(c, "L_CUT")
    shape(c, Polygon(cut), None, REG, 0.25 * PT)
    oc_end(c)
    oc_begin(c, "L_SCORE")
    for s in scores:
        line(c, s, CMYKColorSep(1, 0, 0, 0, spotName="Score"), 0.25 * PT)
    oc_end(c)
    oc_begin(c, "L_INFO")
    c.setFillColor(REG)
    c.setFont(SEMI, 6 * PT)
    c.drawString(14, 12, "ABC Flashcards box · tuck end · inner 64.5 × 89.5 × 12 mm · holds 26 cards (300 gsm)")
    c.drawString(14, 9, "Print 100% / Actual size · cut on the solid outline only · fold at panel edges "
                         "(score positions: separate Dieline PDF / hidden SCORE layer) · glue flap unprinted")
    oc_end(c)
    c.restoreState()
    c.showPage()
    c.save()

    art = os.path.join(OUT, "ABC-Flashcards-Box-Artwork.pdf")
    with pikepdf.open(tmp) as pdf:
        names = [("L_ART", "ARTWORK", True), ("L_CUT", "CUT", True),
                 ("L_SCORE", "SCORE", False), ("L_INFO", "INFO", True)]
        ocgs = {}
        for tag, nm, on in names:
            d = pikepdf.Dictionary(Type=pikepdf.Name.OCG, Name=pikepdf.String(nm))
            if not on:
                d.Usage = pikepdf.Dictionary(
                    Print=pikepdf.Dictionary(PrintState=pikepdf.Name.OFF),
                    View=pikepdf.Dictionary(ViewState=pikepdf.Name.OFF))
            ocgs[tag] = pdf.make_indirect(d)
        page = pdf.pages[0]
        res = page.obj.Resources
        res.Properties = pikepdf.Dictionary({"/" + t: o for t, o in ocgs.items()})
        allg = pikepdf.Array([ocgs[t] for t, _, _ in names])
        pdf.Root.OCProperties = pikepdf.Dictionary(
            OCGs=allg,
            D=pikepdf.Dictionary(Name=pikepdf.String("Default"), Order=allg,
                                 OFF=pikepdf.Array([ocgs["L_SCORE"]]),
                                 AS=pikepdf.Array([
                                     pikepdf.Dictionary(Event=pikepdf.Name.Print, Category=pikepdf.Array([pikepdf.Name.Print]), OCGs=allg),
                                     pikepdf.Dictionary(Event=pikepdf.Name.View, Category=pikepdf.Array([pikepdf.Name.View]), OCGs=allg)])))
        # trim = cut bounding box, bleed = +3 mm
        xs = [p[0] for p in cut]; ys = [p[1] for p in cut]
        k = mm
        page.obj.TrimBox = pikepdf.Array([min(xs) * k, min(ys) * k, max(xs) * k, max(ys) * k])
        page.obj.BleedBox = pikepdf.Array([(min(xs) - 3) * k, (min(ys) - 3) * k, (max(xs) + 3) * k, (max(ys) + 3) * k])
        pdf.save(art)
    os.remove(tmp)

    # ---------------- cut / score technical file
    die = os.path.join(OUT, "ABC-Flashcards-Box-Dieline.pdf")
    c = canvas.Canvas(die, pagesize=(A4_W * mm, A4_H * mm), pageCompression=1, initialFontName=SEMI)
    c.setTitle("ABC Flashcards – Box dieline (cut + score)")
    begin_page(c)
    CUTC = CMYKColorSep(0, 1, 0, 0, spotName="CutContour")
    SCOREC = CMYKColorSep(1, 0, 0, 0, spotName="Score")
    shape(c, Polygon(cut), None, CUTC, 0.25 * PT)
    for s in scores:
        line(c, s, SCOREC, 0.25 * PT)
    dims(c, g)
    c.setFillColor(K(0, 0, 0, 100))
    c.setFont(BOLD, 4.5)
    c.drawString(14, A4_H - 14, "ABC Flashcards box — tuck end — CUT + SCORE (1:1, A4)")
    c.setFont(SEMI, 2.8)
    lines_ = [
        "Inner size 64.5 W × 89.5 H × 12 D mm  (card 63 × 88 + 0.75 mm each side; 26 × 0.35 mm = 9.1 mm stack + 2.9 mm).",
        "Magenta solid = CUT (spot 'CutContour').  Cyan solid = SCORE / fold (spot 'Score').  Grey = dimensions (do not print).",
        "Flat size 163 × 143.5 mm.  Thumb notch R9 (Ø18 mm) on front panel.  Tuck tongues inset 1 mm per side, corners R6.",
        "Glue flap glues to the inside of the right side panel.  Reverse tuck: top lid on back panel, bottom lid on front panel.",
    ]
    for i, t in enumerate(lines_):
        c.drawString(14, A4_H - 20 - i * 4, t)
    c.restoreState()
    c.showPage()
    c.save()
    return art, die


def dim_h(c, x1, x2, y, label, ext_from=None):
    col = K(0, 0, 0, 65)
    c.setStrokeColor(col); c.setFillColor(col); c.setLineWidth(0.2 * PT)
    c.line(x1, y, x2, y)
    for x, d in ((x1, 1), (x2, -1)):
        p = c.beginPath(); p.moveTo(x, y); p.lineTo(x + d * 1.4, y + 0.5); p.lineTo(x + d * 1.4, y - 0.5); p.close()
        c.drawPath(p, fill=1, stroke=0)
        if ext_from is not None:
            c.line(x, ext_from, x, y + (1 if y > ext_from else -1))
    c.setFont(SEMI, 2.5)
    c.drawCentredString((x1 + x2) / 2, y + 0.8, label)


def dim_v(c, y1, y2, x, label, ext_from=None):
    col = K(0, 0, 0, 65)
    c.setStrokeColor(col); c.setFillColor(col); c.setLineWidth(0.2 * PT)
    c.line(x, y1, x, y2)
    for y, d in ((y1, 1), (y2, -1)):
        p = c.beginPath(); p.moveTo(x, y); p.lineTo(x + 0.5, y + d * 1.4); p.lineTo(x - 0.5, y + d * 1.4); p.close()
        c.drawPath(p, fill=1, stroke=0)
        if ext_from is not None:
            c.line(ext_from, y, x + (1 if x > ext_from else -1), y)
    c.saveState(); c.translate(x - 0.8, (y1 + y2) / 2); c.rotate(90)
    c.setFont(SEMI, 2.5); c.drawCentredString(0, 0, label)
    c.restoreState()


def dims(c, g):
    xb, xs1, xf, xs2, xe, x0 = g["xb"], g["xs1"], g["xf"], g["xs2"], g["xe"], g["x0"]
    yb, yt = g["yb"], g["yt"]
    top = yt + LID_T + TUCK
    bot = yb - LID_T - TUCK
    # chain across the top
    yy = top + 6
    for a, b, lab in ((x0, xb, "10 glue"), (xb, xs1, "64.5 back"), (xs1, xf, "12"), (xf, xs2, "64.5 front"),
                      (xs2, xe, "12")):
        dim_h(c, a, b, yy, lab)
    dim_h(c, x0, xe, top + 13, "163 overall width")
    c.setStrokeColor(K(0, 0, 0, 30)); c.setLineWidth(0.15 * PT)
    for x in (x0, xb, xs1, xf, xs2, xe):
        c.line(x, top + 1, x, top + 14)
    # chain down the right side
    xx = xe + 7
    for a, b, lab in ((bot, yb - LID_T, "15 tuck"), (yb - LID_T, yb, "12 lid"), (yb, yt, "89.5 height"),
                      (yt, yt + LID_T, "12 lid"), (yt + LID_T, top, "15 tuck")):
        dim_v(c, a, b, xx, lab)
    dim_v(c, bot, top, xe + 15, "143.5 overall height")
    c.setStrokeColor(K(0, 0, 0, 30)); c.setLineWidth(0.15 * PT)
    for y in (bot, yb - LID_T, yb, yt, yt + LID_T, top):
        c.line(xe + 1, y, xe + 16, y)
    # dust flap, notch, glue taper, tuck details
    dim_v(c, yt, yt + DUST, xs1 + 3, "10")
    dim_v(c, yb - DUST, yb, xs2 + 3, "10")
    c.setFillColor(K(0, 0, 0, 65)); c.setFont(SEMI, 2.5)
    cx = (xf + xs2) / 2
    dim_h(c, cx - NOTCH_R, cx + NOTCH_R, yt - NOTCH_R - 3, "Ø18 thumb notch (R9)")
    c.drawCentredString((x0 + xb) / 2, yb - 4, "5 taper")
    c.drawString(xb + 2, top - 4, "R6")
    c.drawString(xf + 2, bot + 2, "R6")
    c.drawString(xb + 2, yt + LID_T + 1.2, "1 inset")
    c.drawString(xf + 2, yb - LID_T - 3.6, "1 inset")
    c.saveState(); c.translate(xs1 + BOX_D / 2 + 1, yb + 30); c.rotate(90)
    c.drawCentredString(0, 0, "side 12 (depth)"); c.restoreState()
    c.saveState(); c.translate(xs2 + BOX_D / 2 + 1, yb + 30); c.rotate(90)
    c.drawCentredString(0, 0, "side 12 (depth)"); c.restoreState()
    c.saveState(); c.translate((x0 + xb) / 2 + 1, yb + BOX_H / 2); c.rotate(90)
    c.drawCentredString(0, 0, "GLUE FLAP 10"); c.restoreState()
    c.setFont(BOLD, 3.5)
    c.drawCentredString((xb + xs1) / 2, yb + BOX_H / 2, "BACK 64.5 × 89.5")
    c.drawCentredString((xf + xs2) / 2, yb + BOX_H / 2, "FRONT 64.5 × 89.5")
    c.drawCentredString((xb + xs1) / 2, yt + LID_T / 2 - 1, "TOP LID 64.5 × 12")
    c.drawCentredString((xf + xs2) / 2, yb - LID_T / 2 - 1, "BOTTOM LID 64.5 × 12")
    c.drawCentredString((xb + xs1) / 2, yt + LID_T + 7, "TUCK 15")
    c.drawCentredString((xf + xs2) / 2, yb - LID_T - 9, "TUCK 15")
    c.setFont(SEMI, 2.2)
    c.drawCentredString((xs1 + xf) / 2 + 1.8, yt + 4, "DUST")
    c.drawCentredString((xs2 + xe) / 2, yt + 4, "DUST")
    c.drawCentredString((xs1 + xf) / 2, yb - 6, "DUST")
    c.drawCentredString((xs2 + xe) / 2 + 1.8, yb - 6, "DUST")


# ---------------------------------------------------------------- checklist
def build_checklist():
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer
    path = os.path.join(OUT, "ABC-Flashcards-Print-Checklist.pdf")
    doc = SimpleDocTemplate(path, pagesize=(A4_W * mm, A4_H * mm), leftMargin=18 * mm, rightMargin=18 * mm,
                            topMargin=16 * mm, bottomMargin=16 * mm, title="ABC Flashcards – print checklist")
    h1 = ParagraphStyle("h1", fontName=BOLD, fontSize=20, leading=24, textColor=INK, spaceAfter=4)
    h2 = ParagraphStyle("h2", fontName=BOLD, fontSize=12.5, leading=16, textColor=THEME["G"], spaceBefore=8, spaceAfter=3)
    b = ParagraphStyle("b", fontName=SEMI, fontSize=10, leading=14, textColor=INK, leftIndent=12, bulletIndent=2,
                       bulletFontName=SEMI)
    body = ParagraphStyle("p", fontName=SEMI, fontSize=10, leading=14, textColor=INK)
    S = []
    S.append(Paragraph("ABC Flashcards — print checklist", h1))
    S.append(Paragraph("Files: <b>ABC-Flashcards-Cards.pdf</b> (6 pages: Sheet 1 front/back, Sheet 2 front/back, "
                       "Sheet 3 front/back) · <b>ABC-Flashcards-Box-Artwork.pdf</b> · <b>ABC-Flashcards-Box-Dieline.pdf</b> (cut + score).", body))
    sections = [
        ("1 · Printer settings (every file)", [
            "Scale: <b>Actual size / 100 %</b>. Turn OFF “Fit to page”, “Shrink oversized pages”, “Borderless” and any auto-rotate/centre.",
            "Paper size: <b>A4</b> (210 × 297 mm), portrait. Tray set to the same paper size.",
            "Quality: <b>Best / Highest</b>, colour. Media type: “Heavy matte” / “Cardstock” (or the closest your printer offers).",
            "Cards: <b>Double-sided</b>, <b>flip on long edge</b> (a.k.a. “Long-edge binding”). Box: single-sided.",
            "Colour management: leave colours as in the file (CMYK); no “vivid/saturation boost” modes.",
        ]),
        ("2 · Paper", [
            "Cards: <b>300 gsm</b> card stock, matte or silk (about 0.35 mm per card). Check your printer accepts 300 gsm duplex; "
            "if it doesn't, use the manual-duplex method below.",
            "Box: 300–350 gsm card stock (same stock as the cards is fine).",
        ]),
        ("3 · One-sheet draft test (do this first, on plain 80 gsm paper)", [
            "Print <b>pages 1–2 only</b> (Sheet 1 front + back) double-sided, flip on long edge.",
            "Measure: the grid between the outer crop marks must be <b>189 mm × 264 mm</b>; one card 63 × 88 mm. "
            "If it measures smaller, scaling is still on — fix the setting.",
            "Hold the sheet up to a window/light: the 4 <b>registration targets</b> (top, bottom, left, right) should sit on top of "
            "each other. Note any shift in mm.",
            "Check the back is right-side-up behind the front: card A's back (big “A”) must be behind card A.",
            "If backs are upside-down, switch to <b>short-edge</b> flip once and re-test (some printers label it the other way round).",
            "A shift of up to ~1.5 mm is absorbed by the 2 mm white frame around each card. If the shift is bigger, use the "
            "printer's duplex offset/alignment setting, or print fronts, re-insert the stack and print backs (manual duplex).",
        ]),
        ("4 · Cutting the cards", [
            "Cut along the crop marks with a guillotine or a metal ruler + craft knife: 4 vertical and 4 horizontal cuts per sheet "
            "(cards touch edge-to-edge, so there are no gutters to remove).",
            "Round the corners with a <b>3 mm corner-rounder punch</b> (R3).",
        ]),
        ("5 · Box", [
            "Print the Box Artwork single-sided at 100 %. The thin solid outline is the only cut line; folds are at the panel edges.",
            "The Dieline PDF shows every score position (cyan) and dimension; for hand making, lay it over the print (light box) "
            "or measure, and score the folds lightly with a bone folder or blunt knife on a ruler before folding.",
            "Cut out the thumb notch (Ø18 mm) on the front panel. Glue the 10 mm glue flap (unprinted) to the inside of the right side panel.",
            "For a print shop/die-cutter: hide the CUT layer if they use their own die; SCORE layer (hidden, non-printing) and "
            "the Dieline PDF hold spot colours “CutContour” and “Score”.",
            "Fit check: 26 cards (about 9.1 mm) in a 12 mm-deep box — slides in and out with a finger, no rattle.",
        ]),
        ("6 · Preflight facts", [
            "All artwork is vector (shapes + embedded Fredoka font, OFL licence). No raster images anywhere — sharp at any zoom.",
            "All colours are CMYK (max ink about 235 %); crop/registration marks are 100 K, 0.25 pt, only in the outer margin.",
            "Important text stays at least 4 mm inside every cut edge.",
        ]),
    ]
    for title, items in sections:
        S.append(Paragraph(title, h2))
        for it in items:
            S.append(Paragraph(it, b, bulletText="•"))
    S.append(Spacer(1, 6))
    doc.initialFontName = SEMI
    doc.build(S)
    return path


if __name__ == "__main__":
    for p in (build_cards(), *build_box(), build_checklist()):
        print("wrote", os.path.relpath(p, HERE))
