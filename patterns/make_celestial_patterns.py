"""Celestial seamless pattern pack: 10 A5 designs in one vector PDF."""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pattern_kit import (Ink, W, H, col, setup, paint, ell, star_path, sparkle_path,
                         dot, D, scatter_mix, build)

NAVY = "#1b2340"
MIDNIGHT = "#121831"
GOLD = "#d9b45a"
LGOLD = "#f0d99a"
CREAM = "#f6efdc"
DBLUE = "#8fa3c7"
LAV = "#b9a7d9"
BLUSH = "#e9b7b0"
WHITE = "#fffaf0"

Ink.out = GOLD
Ink.lw = 1.0


# ---------- motifs ----------
def crescent(c, color=GOLD, R=12, d=5.5, r=None, line=False, face=False, cheek=BLUSH):
    r = R * 0.92 if r is None else r
    x = (R * R - r * r + d * d) / (2 * d)
    y = math.sqrt(max(R * R - x * x, 0))
    t1 = math.degrees(math.atan2(y, x))
    a1 = math.degrees(math.atan2(-y, x - d))
    a2 = math.degrees(math.atan2(y, x - d))
    p = c.beginPath()
    p.arc(-R, -R, R, R, t1, 360 - 2 * t1)
    p.arcTo(d - r, -r, d + r, r, a1, -(360 - (a2 - a1)))
    p.close()
    paint(c, p, color, line=line)
    if face:
        setup(c, None, 0.9, NAVY)
        c.arc(-R * 0.62, R * 0.05, -R * 0.32, R * 0.3, 200, 140)
        c.setFillColor(col(cheek))
        c.setFillAlpha(0.8)
        c.ellipse(-R * 0.7, -R * 0.22, -R * 0.45, -R * 0.08, stroke=0, fill=1)
        c.setFillAlpha(1)


def star(c, color=GOLD, size=6, line=False):
    paint(c, star_path(c, size), color, line=line)


def sparkle(c, color=LGOLD, size=6, line=False):
    paint(c, sparkle_path(c, size), color, line=line)


def phase(c, kind="full", R=8, lit=GOLD, dark=NAVY):
    ell(c, 0, 0, R, R, dark, line=True, lw=0.8, stroke=lit)
    if kind == "full":
        ell(c, 0, 0, R, R, lit, line=False)
        c.setFillColor(col("#c49c45"))
        for x, y, r in ((-3, 2, 1.6), (2.5, -2.5, 1.2), (3, 3, 0.8)):
            c.circle(x, y, r, stroke=0, fill=1)
    elif kind in ("waxing", "waning"):
        c.saveState()
        if kind == "waning":
            c.scale(-1, 1)
        c.setFillColor(col(lit))
        c.wedge(-R, -R, R, R, -90, 180, stroke=0, fill=1)
        c.restoreState()
    elif kind in ("gibbous", "gibbous2"):
        ell(c, 0, 0, R, R, lit, line=False)
        c.saveState()
        if kind == "gibbous2":
            c.scale(-1, 1)
        c.translate(-R * 0.1, 0)
        crescent(c, dark, R * 0.97, R * 1.3, R * 1.05)
        c.restoreState()
    elif kind in ("crescent", "crescent2"):
        c.saveState()
        if kind == "crescent2":
            c.scale(-1, 1)
        c.rotate(0)
        crescent(c, lit, R, R * 0.6, R * 0.95)
        c.restoreState()


def constellation(c, pts, links, color=LGOLD):
    setup(c, None, 0.5, color)
    c.setStrokeAlpha(0.6)
    for a, b in links:
        c.line(*pts[a], *pts[b])
    c.setStrokeAlpha(1)
    for i, (x, y) in enumerate(pts):
        c.saveState()
        c.translate(x, y)
        dot(c, color, 2.6, 0.25)
        dot(c, WHITE if i % 2 else color, 1.3)
        c.restoreState()


DIPPER = ([(-20, 4), (-12, 6), (-5, 4), (1, 0), (2, -8), (13, -9), (15, 0)],
          [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 3)])
CASSIO = ([(-16, 2), (-9, -6), (-1, 0), (7, -7), (15, 3)], [(0, 1), (1, 2), (2, 3), (3, 4)])
KITE = ([(0, 14), (-7, 2), (0, -14), (8, 0), (-1, 4)], [(0, 1), (1, 2), (2, 3), (3, 0), (1, 4), (4, 3)])


def saturn(c, planet=LGOLD, band=GOLD, ring=WHITE):
    setup(c, None, 2.2, ring)
    c.saveState(); c.rotate(-18)
    c.arc(-20, -6, 20, 6, 0, 180)
    c.restoreState()
    p = c.beginPath()
    p.circle(0, 0, 10)
    paint(c, p, planet, line=False)
    c.saveState()
    c.clipPath(p, stroke=0, fill=0)
    c.setFillColor(col(band))
    c.rotate(-18)
    c.rect(-12, 2, 24, 2.2, stroke=0, fill=1)
    c.rect(-12, -4, 24, 1.4, stroke=0, fill=1)
    c.restoreState()
    setup(c, None, 2.2, ring)
    c.saveState(); c.rotate(-18)
    c.arc(-20, -6, 20, 6, 180, 180)
    c.restoreState()


def planet(c, color=DBLUE, crater="#7186ad", R=6):
    ell(c, 0, 0, R, R, color, line=False)
    c.setFillColor(col(crater))
    for x, y, r in ((-2, 2, 1.3), (2, -1.5, 1.0), (2.5, 2.8, 0.6)):
        c.circle(x * R / 6, y * R / 6, r * R / 6, stroke=0, fill=1)


def sun(c, color=GOLD, inner=NAVY, face=True):
    for i in range(16):
        a = math.radians(i * 22.5)
        L = 20 if i % 2 == 0 else 15
        p = c.beginPath()
        p.moveTo(L * math.cos(a), L * math.sin(a))
        p.lineTo(10 * math.cos(a + 0.18), 10 * math.sin(a + 0.18))
        p.lineTo(10 * math.cos(a - 0.18), 10 * math.sin(a - 0.18))
        p.close()
        paint(c, p, color, line=False)
    ell(c, 0, 0, 10.5, 10.5, color, line=False)
    ell(c, 0, 0, 8.5, 8.5, inner, line=False)
    if face:
        setup(c, None, 0.9, color)
        c.arc(-5, 0.5, -1.5, 3.5, 200, 140)
        c.arc(1.5, 0.5, 5, 3.5, 200, 140)
        c.arc(-2, -5, 2, -1.5, 200, 140)
        c.line(-3, 3.8, -3.5, 4.8)
        c.line(3, 3.8, 3.5, 4.8)


def shooting_star(c, color=GOLD, trail=LGOLD):
    setup(c, None, 1.0, trail)
    c.setStrokeAlpha(0.8)
    for k, L in ((-3, 20), (0, 26), (3, 16)):
        c.line(-2, k * 0.8, -2 - L, k * 0.8 - L * 0.35)
    c.setStrokeAlpha(1)
    paint(c, star_path(c, 7), color, line=False)


def cloud(c, color="#f4eefc"):
    c.setFillColor(col(color))
    for x, y, rx, ry in ((-9, -2, 8, 7), (0, 4, 9, 9), (9, -2, 7, 6), (0, -4, 15, 5)):
        c.ellipse(x - rx, y - ry, x + rx, y + ry, stroke=0, fill=1)


def sleepy_moon_cloud(c):
    c.saveState(); c.translate(2, 12); c.rotate(-10)
    crescent(c, LGOLD, 13, 6, face=True)
    c.restoreState()
    c.saveState(); c.translate(4, -8); c.scale(0.85, 0.85); cloud(c); c.restoreState()
    c.setFillColor(col("#8e7bb8"))
    c.setFont("Helvetica-Bold", 4.5)
    c.drawString(14, 18, "z")
    c.setFont("Helvetica-Bold", 3.4)
    c.drawString(18, 22, "z")


# ---------- backgrounds ----------
def starfield(T, n, seed, colors=(WHITE, LGOLD), rmin=0.3, rmax=1.0, alpha=(0.5, 1.0)):
    rnd = random.Random(seed)
    return [D(dot, rnd.uniform(0, T), rnd.uniform(0, T), 1, 0,
              color=rnd.choice(colors), r=rnd.uniform(rmin, rmax), alpha=rnd.uniform(*alpha))
            for _ in range(n)]


def deco_lattice(color=GOLD, alpha=0.45):
    def f(c, T):
        step = T / 2
        setup(c, None, 0.6, color)
        c.setStrokeAlpha(alpha)
        k = -math.ceil(H / step) * step
        while k < W + H:
            c.line(k, 0, k + H, H)      # lines x - y = k
            c.line(k, 0, k - H, H)      # lines x + y = k
            k += step
        c.setStrokeAlpha(1)
    return f


def designs():
    T = 120
    phases = ["crescent", "waxing", "gibbous", "full", "gibbous2", "waning", "crescent2"]
    return [
        # 1 Moon & Stars
        (NAVY, T, starfield(T, 40, 1) + [
            D(crescent, 30, 32, 1.1, -20),
            D(crescent, 90, 92, 1.1, 25),
            D(star, 92, 30, 1.0, 10),
            D(star, 30, 92, 0.8, -10, color=LGOLD),
            D(sparkle, 60, 62, 1.0),
            D(sparkle, 0, 60, 0.7),
            D(star, 62, 4, 0.5, 0, color=LGOLD),
        ], None),
        # 2 Moon Phases
        (MIDNIGHT, 140, starfield(140, 40, 2) + [
            D(phase, 10 + 20 * i, 35 if j == 0 else 105, 1.0, 0, kind=phases[(i + 3 * j) % 7])
            for j in range(2) for i in range(7)
        ] + [D(sparkle, 70, 70, 0.8), D(star, 0, 70, 0.5, 0, color=LGOLD)], None),
        # 3 Constellations
        (MIDNIGHT, 150, starfield(150, 60, 3, rmax=0.8) + [
            D(constellation, 40, 40, 1.1, 0, pts=DIPPER[0], links=DIPPER[1]),
            D(constellation, 115, 110, 1.1, 15, pts=CASSIO[0], links=CASSIO[1]),
            D(constellation, 115, 35, 1.0, 0, pts=KITE[0], links=KITE[1]),
            D(constellation, 35, 115, 1.0, -20, pts=KITE[0], links=KITE[1]),
            D(sparkle, 75, 75, 0.8, 0, color=WHITE),
        ], None),
        # 4 Planets
        ("#1d2550", T, starfield(T, 40, 4) + [
            D(saturn, 30, 32, 1.0),
            D(saturn, 90, 92, 0.9, 0, planet="#cbbbe8", band=LAV, ring=LGOLD),
            D(planet, 92, 28, 1.0, 0, color=BLUSH, crater="#d1968f"),
            D(planet, 28, 92, 0.9, 0),
            D(star, 60, 62, 0.8, 0, color=GOLD),
            D(sparkle, 0, 60, 0.7),
            D(crescent, 62, 4, 0.4, -20, color=LGOLD),
        ], None),
        # 5 Sun & Moon
        (NAVY, T, starfield(T, 30, 5) + [
            D(sun, 30, 30, 1.0),
            D(crescent, 90, 90, 1.25, -30, face=True, cheek=GOLD),
            D(star, 92, 30, 0.8),
            D(star, 30, 92, 0.8),
            D(sparkle, 60, 60, 0.9),
            D(sparkle, 0, 60, 0.9),
        ], None),
        # 6 Starry Night
        (MIDNIGHT, T, starfield(T, 110, 6, rmax=1.1) + scatter_mix([
            (star, dict(color=GOLD, size=4)),
            (star, dict(color=LGOLD, size=3)),
            (sparkle, dict(color=WHITE, size=5)),
            (sparkle, dict(color=LGOLD, size=4)),
        ], T, 5, 6, s=(0.7, 1.2), rot=(-20, 20), jitter=0.35), None),
        # 7 Cream Celestial (inverted)
        (CREAM, T, [
            D(crescent, 30, 32, 1.1, -20, color=NAVY),
            D(crescent, 90, 92, 1.1, 25, color=GOLD),
            D(star, 92, 30, 1.0, 10, color=GOLD),
            D(star, 30, 92, 0.8, -10, color=NAVY),
            D(sparkle, 60, 62, 1.0, 0, color=GOLD),
            D(sparkle, 0, 60, 0.7, 0, color=NAVY),
            D(dot, 62, 4, 1, 0, color=GOLD, r=1.4),
            D(dot, 116, 60, 1, 0, color=NAVY, r=1.2),
        ], None),
        # 8 Shooting Stars
        ("#202a52", T, starfield(T, 45, 8) + [
            D(shooting_star, 36, 34, 1.0, 0),
            D(shooting_star, 96, 94, 1.0, 0, color=LGOLD),
            D(sparkle, 92, 30, 0.8, 0, color=WHITE),
            D(sparkle, 30, 92, 0.8, 0, color=WHITE),
            D(star, 64, 62, 0.5, 0, color=LGOLD),
        ], None),
        # 9 Dreamy Sleepy Moon
        ("#cdbde8", T, [
            D(sleepy_moon_cloud, 30, 30, 1.0),
            D(sleepy_moon_cloud, 90, 90, 1.0),
            D(star, 92, 28, 0.9, 10, color=LGOLD, line=True),
            D(star, 28, 90, 0.7, -10, color="#fff6d6"),
            D(sparkle, 60, 60, 0.8, 0, color=WHITE),
            D(sparkle, 0, 62, 0.6, 0, color=WHITE),
            D(dot, 62, 4, 1, 0, color=WHITE, r=1.4),
        ], None),
        # 10 Art Deco Stars
        (NAVY, T, [
            D(star, 0, 0, 0.9, 0, color=GOLD),
            D(star, 60, 60, 0.9, 0, color=GOLD),
            D(sparkle, 60, 0, 0.7, 0, color=LGOLD),
            D(sparkle, 0, 60, 0.7, 0, color=LGOLD),
            D(crescent, 30, 30, 0.35, -30, color=LGOLD),
            D(crescent, 90, 90, 0.35, -30, color=LGOLD),
            D(dot, 90, 30, 1, 0, color=GOLD, r=1.3),
            D(dot, 30, 90, 1, 0, color=GOLD, r=1.3),
        ], deco_lattice()),
    ]


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else "celestial_seamless_patterns_A5.pdf",
          "Celestial Seamless Patterns - A5 (10 designs)", designs())
