"""Coffee & Cafe seamless pattern pack: 10 A5 designs in one vector PDF."""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pattern_kit import (Ink, W, H, col, setup, paint, ell, thick, leaf, heart_path,
                         dot, D, scatter_mix, build, stripes, gingham, combine)

ESP = "#4a2f27"
COFFEE = "#7b4b36"
LATTE = "#c89f7a"
CREAM = "#f3e6d3"
FOAM = "#fbf5ec"
CARAMEL = "#d49a5a"
SAGE = "#9caf88"
BLUSH = "#e8b4a6"
TERRA = "#c2714f"
GOLDEN = "#e6b66a"

Ink.out = ESP
Ink.lw = 1.0


# ---------- motifs ----------
def steam(c, color=None, x=0, y=0, h=10, n=3, gap=4):
    setup(c, None, 1.0, color or LATTE)
    for k in range(n):
        x0 = x + (k - (n - 1) / 2) * gap
        c.bezier(x0, y, x0 - 2.5, y + h * 0.35, x0 + 2.5, y + h * 0.65, x0, y + h)


def cup(c, body=FOAM, band=BLUSH, saucer=True, heart=True):
    if saucer:
        ell(c, 0, -11, 15, 3.2, body)
    thick(c, [(9, 2, 15, 3, 15, -6, 8, -6)], body, w=2.4)
    p = c.beginPath()
    p.moveTo(-11, 5)
    p.lineTo(11, 5)
    p.curveTo(11, -5, 7, -10, 0, -10)
    p.curveTo(-7, -10, -11, -5, -11, 5)
    p.close()
    paint(c, p, body)
    c.saveState()
    c.clipPath(p, stroke=0, fill=0)
    c.setFillColor(col(band))
    c.rect(-12, -2, 24, 3, stroke=0, fill=1)
    c.restoreState()
    setup(c)
    c.drawPath(p, stroke=1, fill=0)
    ell(c, 0, 5, 11, 2.2, COFFEE)
    if heart:
        c.saveState(); c.translate(0, 15); c.scale(0.35, 0.35)
        paint(c, heart_path(c, 1), BLUSH)
        c.restoreState()
        steam(c, x=0, y=8, h=4, n=2, gap=7)
    else:
        steam(c, x=0, y=8, h=10)


def mug(c, body=SAGE, heart=True):
    thick(c, [(8, 4, 15, 4, 15, -6, 8, -6)], body, w=2.6)
    p = c.beginPath()
    p.roundRect(-10, -11, 19, 19, 3)
    paint(c, p, body)
    ell(c, -0.5, 8, 9.5, 1.8, COFFEE)
    if heart:
        c.saveState(); c.translate(-0.5, -2); c.scale(0.38, 0.38)
        paint(c, heart_path(c, 1), FOAM, line=False)
        c.restoreState()
    steam(c, x=-0.5, y=11, h=9)


def bean(c, color=COFFEE, crease=ESP):
    ell(c, 0, 0, 5, 7, color, line=False)
    setup(c, None, 1.0, crease)
    c.bezier(0, -6, -2, -2, 2, 2, 0, 6)
    c.setFillColor(col("#ffffff"))
    c.setFillAlpha(0.18)
    c.ellipse(-3.8, 0, -1.6, 4.5, stroke=0, fill=1)
    c.setFillAlpha(1)


def croissant(c, color=GOLDEN, shade=CARAMEL):
    segs = [(-14, -2, 4.5, 4, -40), (-8, 2.5, 6, 6, -20), (0, 4, 7, 7.5, 0),
            (8, 2.5, 6, 6, 20), (14, -2, 4.5, 4, 40)]
    for i in (0, 4, 1, 3, 2):
        x, y, rx, ry, a = segs[i]
        c.saveState(); c.translate(x, y); c.rotate(a)
        ell(c, 0, 0, rx, ry, color)
        setup(c, None, 0.7, shade)
        c.arc(-rx * 0.6, -ry * 0.9, rx * 0.6, ry * 0.4, 200, 140)
        c.restoreState()
    c.setFillColor(col("#ffffff"))
    c.setFillAlpha(0.35)
    c.ellipse(-3, 6, 1, 9, stroke=0, fill=1)
    c.setFillAlpha(1)


def latte_top(c, cupc=FOAM, coffee=CARAMEL, art=FOAM):
    ell(c, 0, 0, 16, 16, cupc)
    p = c.beginPath()
    p.roundRect(12, -2.5, 9, 5, 2.5)
    paint(c, p, cupc)
    ell(c, 0, 0, 16, 16, cupc)
    ell(c, 0, 0, 11.5, 11.5, coffee, line=True, lw=0.8)
    c.saveState(); c.translate(0, 0.5); c.scale(0.55, 0.55)
    paint(c, heart_path(c, 1), art, line=False)
    c.restoreState()
    setup(c, None, 0.6, art)
    c.arc(-7, -7, 7, 7, 230, 80)


def muffin(c, wrapper=BLUSH, top=COFFEE):
    p = c.beginPath()
    p.moveTo(-10, 0); p.lineTo(10, 0); p.lineTo(7, -13); p.lineTo(-7, -13)
    p.close()
    paint(c, p, wrapper)
    setup(c, None, 0.7)
    for k in range(-2, 3):
        c.line(k * 3.6, 0, k * 2.6, -13)
    p = c.beginPath()
    p.moveTo(-12, 0)
    p.curveTo(-14, 6, -9, 12, -3, 12)
    p.curveTo(0, 15, 6, 14, 8, 11)
    p.curveTo(13, 10, 14, 4, 12, 0)
    p.close()
    paint(c, p, top)
    c.setFillColor(col(ESP))
    for x, y in ((-6, 6), (0, 9), (5, 5), (-2, 3), (8, 7)):
        c.roundRect(x - 1, y - 0.8, 2, 1.6, 0.6, stroke=0, fill=1)


def cookie(c, color=GOLDEN, chip=ESP):
    p = c.beginPath()
    for i in range(13):
        a = 2 * math.pi * i / 12
        r = 9 + (0.6 if i % 2 else -0.4)
        (p.moveTo if i == 0 else p.lineTo)(r * math.cos(a), r * math.sin(a))
    p.close()
    paint(c, p, color)
    c.setFillColor(col(chip))
    for x, y in ((-4, 3), (2, 5), (4, -2), (-2, -4), (-5, -1), (1, 0.5)):
        c.roundRect(x - 1, y - 0.8, 2, 1.6, 0.5, stroke=0, fill=1)


def cinnamon_roll(c, dough=GOLDEN, swirl=CARAMEL, icing=FOAM):
    ell(c, 0, 0, 11, 11, dough)
    setup(c, None, 1.3, swirl)
    p = c.beginPath()
    for i in range(80):
        t = i / 79 * 4.2 * math.pi
        r = 1 + t * 0.68
        (p.moveTo if i == 0 else p.lineTo)(r * math.cos(t), r * math.sin(t))
    c.drawPath(p, stroke=1, fill=0)
    setup(c, None, 1.0, icing)
    c.bezier(-8, 4, -3, 7, 1, 0, 6, 5)
    c.bezier(-6, -3, -2, 1, 3, -5, 8, -1)


def french_press(c, glass="#efe3d3", coffee=COFFEE, metal="#b9a48f"):
    thick(c, [(9, 6, 15, 6, 15, -6, 9, -6)], metal, w=2.4)
    p = c.beginPath()
    p.rect(-8, -12, 17, 22)
    paint(c, p, glass)
    c.setFillColor(col(coffee))
    c.rect(-7.5, -11.5, 16, 14, stroke=0, fill=1)
    setup(c)
    c.drawPath(p, stroke=1, fill=0)
    c.setFillColor(col("#ffffff"))
    c.setFillAlpha(0.45)
    c.rect(-6, -10, 1.6, 18, stroke=0, fill=1)
    c.setFillAlpha(1)
    p = c.beginPath()
    p.roundRect(-9, 10, 19, 3.2, 1.2)
    paint(c, p, metal)
    setup(c, None, 1.4)
    c.line(0.5, 13, 0.5, 18)
    ell(c, 0.5, 19, 2.4, 1.6, metal)
    p = c.beginPath()
    p.rect(-9, -14, 19, 2.4)
    paint(c, p, metal)


def moka_pot(c, metal="#c9c3bb", shade="#a39c94"):
    p = c.beginPath()
    p.moveTo(-8, -14); p.lineTo(8, -14); p.lineTo(6, -2); p.lineTo(-6, -2)
    p.close()
    paint(c, p, metal)
    p = c.beginPath()
    p.moveTo(-5, -2); p.lineTo(5, -2); p.lineTo(8, 11); p.lineTo(-8, 11)
    p.close()
    paint(c, p, metal)
    setup(c, None, 0.7, shade)
    for x in (-3, 3):
        c.line(x, -13, x * 0.8, -3)
        c.line(x * 0.8, -1, x * 1.3, 10)
    p = c.beginPath()
    p.moveTo(-8, 11); p.lineTo(8, 11); p.lineTo(2, 15); p.lineTo(-2, 15)
    p.close()
    paint(c, p, metal)
    ell(c, 0, 16, 1.6, 1.2, ESP)
    p = c.beginPath()
    p.moveTo(-8, 11); p.lineTo(-12, 13); p.lineTo(-7, 8)
    p.close()
    paint(c, p, metal)
    thick(c, [(7, 9, 13, 9, 13, 1, 6, 1)], ESP, w=2.4)


def iced_coffee(c, coffee=COFFEE, milk=LATTE, lid="#fdf8f1"):
    setup(c, None, 1.6, TERRA)
    c.line(2, 10, 6, 24)
    p = c.beginPath()
    p.moveTo(-9, 10); p.lineTo(9, 10); p.lineTo(7, -14); p.lineTo(-7, -14)
    p.close()
    paint(c, p, [milk, milk, coffee, coffee], box=(-9, -14, 9, 10), line=False)
    c.saveState()
    c.clipPath(p, stroke=0, fill=0)
    c.setFillColor(col("#ffffff"))
    c.setFillAlpha(0.55)
    for x, y, a in ((-4, 4, 15), (3, 1, -10), (-2, -4, 30), (4, -8, 5)):
        c.saveState(); c.translate(x, y); c.rotate(a)
        c.roundRect(-2.6, -2.6, 5.2, 5.2, 1.2, stroke=0, fill=1)
        c.restoreState()
    c.restoreState()
    setup(c)
    c.drawPath(p, stroke=1, fill=0)
    p = c.beginPath()
    p.moveTo(-10, 10); p.curveTo(-10, 16, 10, 16, 10, 10)
    p.close()
    c.setFillColor(col(lid))
    c.setFillAlpha(0.8)
    c.drawPath(p, stroke=1, fill=1)
    c.setFillAlpha(1)
    p = c.beginPath()
    p.rect(-10.5, 9, 21, 2)
    paint(c, p, lid)


def sprig(c, color=SAGE):
    setup(c, None, 0.8, color)
    c.line(0, -6, 0, 6)
    for y, a in ((-2, 40), (2, 140), (5, 60)):
        c.saveState(); c.translate(0, y); leaf(c, a, 5, 1.8, color, line=False); c.restoreState()


def heart(c, color=BLUSH, size=5):
    c.saveState(); c.scale(size / 10, size / 10)
    paint(c, heart_path(c, 1), color, line=False)
    c.restoreState()


# ---------- backgrounds ----------
def awning(c, T):
    stripes("#e9cfc2", T / 6)(c, T)


def designs():
    T = 120
    return [
        # 1 Coffee Cups
        (CREAM, T, [
            D(cup, 30, 30, 1.05, 0),
            D(cup, 90, 90, 1.05, 0, body="#f6d9cf", band=TERRA),
            D(bean, 92, 32, 0.8, 30),
            D(bean, 28, 90, 0.8, -30),
            D(heart, 60, 60, 1, 0, color=BLUSH),
            D(heart, 0, 62, 1, 0, color=LATTE),
            D(dot, 62, 4, 1, 0, color=LATTE, r=1.4),
        ], None),
        # 2 Coffee Beans
        (LATTE, T, scatter_mix([
            (bean, dict(color=COFFEE)),
            (bean, dict(color=ESP, crease="#2c1b16")),
            (bean, dict(color="#8d5a40")),
        ], T, 6, 2, s=(0.7, 0.95), rot=(0, 360), jitter=0.25), None),
        # 3 Croissants & Coffee
        (FOAM, T, [
            D(croissant, 30, 30, 1.0, -10),
            D(mug, 90, 90, 1.0, 0, body=TERRA),
            D(mug, 92, 30, 0.6, 0, body=SAGE, heart=False),
            D(croissant, 30, 92, 0.6, 15),
            D(bean, 60, 60, 0.6, 20),
            D(bean, 0, 62, 0.6, -40),
        ], None),
        # 4 Latte Art (top view)
        ("#e7d3bd", T, [
            D(latte_top, 30, 30, 1.0, 0),
            D(latte_top, 90, 90, 1.0, 180, cupc="#f6d9cf", coffee=COFFEE),
            D(bean, 90, 30, 0.7, 35),
            D(bean, 30, 90, 0.7, -35),
            D(heart, 60, 60, 1, 0, color=FOAM),
            D(heart, 0, 60, 1, 0, color=FOAM),
        ], None),
        # 5 Cafe Gingham
        (FOAM, T, [
            D(mug, 30, 30, 1.0, 0, body=FOAM),
            D(mug, 90, 90, 1.0, 0, body=BLUSH),
            D(heart, 90, 30, 1.2, 10, color=TERRA),
            D(heart, 30, 90, 1.2, -10, color=TERRA),
        ], gingham(CARAMEL, 0.3, T / 8)),
        # 6 Pastry Box
        (CREAM, T, [
            D(croissant, 30, 30, 0.9, -10),
            D(muffin, 90, 92, 1.0),
            D(cookie, 92, 28, 1.0, 20),
            D(cinnamon_roll, 28, 92, 1.0),
            D(sprig, 60, 60, 1.0, 20),
            D(heart, 0, 60, 1, 0, color=BLUSH),
        ], None),
        # 7 Brew Tools
        ("#e9dccb", T, [
            D(french_press, 30, 30, 1.05),
            D(moka_pot, 90, 90, 1.05),
            D(bean, 90, 30, 0.75, 20),
            D(bean, 30, 90, 0.75, -20),
            D(sprig, 60, 60, 0.9, -20),
            D(dot, 0, 60, 1, 0, color=LATTE, r=1.6),
        ], None),
        # 8 Iced Coffee
        ("#f5e1da", T, [
            D(iced_coffee, 30, 28, 1.0, -8),
            D(iced_coffee, 90, 88, 1.0, 8, coffee=ESP, milk=CREAM),
            D(heart, 90, 30, 1.1, 10, color=TERRA),
            D(heart, 30, 92, 1.1, -10, color=BLUSH),
            D(bean, 60, 60, 0.6, 25),
            D(bean, 0, 60, 0.6, -25),
        ], None),
        # 9 Cafe Awning Stripes
        (FOAM, T, [
            D(cup, 20, 30, 0.75, 0, heart=False),
            D(cup, 60, 90, 0.75, 0, heart=False, body="#f6d9cf", band=TERRA),
            D(cup, 100, 30, 0.75, 0, heart=False),
            D(croissant, 100, 90, 0.55, 0),
            D(croissant, 60, 30, 0.55, 0),
            D(heart, 20, 90, 1.1, 0, color=TERRA),
        ], awning),
        # 10 Cafe Mix (tossed)
        (CREAM, T, scatter_mix([
            (cup, {}),
            (mug, dict(body=SAGE)),
            (mug, dict(body=BLUSH)),
            (croissant, {}),
            (bean, {}),
            (cookie, {}),
            (latte_top, {}),
            (iced_coffee, {}),
            (cinnamon_roll, {}),
        ], T, 4, 10, s=(0.55, 0.65)), None),
    ]


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "coffee_cafe_seamless_patterns_A5.pdf",
          "Coffee & Cafe Seamless Patterns - A5 (10 designs)", designs())
