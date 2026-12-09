"""The 20 Christmas designs. Scene coords: body-local x -1..242 (panels at 0/60/120/180:
left, front, right, back), y -2..82.  Front coords: front-panel local 0..60 x 0..80.
Front keep-clear: header y > 66, title plaque y < 20."""
import math
import random

import motifs as M
from pen import col, mix, dark, light

W = M.WHITE
SIDE = (0, 120, 180)          # x0 of left, right, back panels
ALL = (0, 60, 120, 180)


def P(**kw):
    base = dict(hdr="#FFFFFF", hdr2="#FFFFFF", frame="#E8B64C", plaque="#FFFFFF", ptext="#7A0F1F",
                psub="#7A0F1F", card="#FFFDF7", ctext="#3A2320", script="#B3122E", accent="#B3122E")
    base.update(kw)
    return base


# ---------------------------------------------------------------- helpers
def bg(p, c1, c2=None):
    if c2 is None:
        p.rect(-3, -4, 248, 90, c1)
    else:
        p.grad_rect(-3, -4, 248, 90, [c1, c2])


def wave(p, base, amps, color, top=False, alpha=None):
    pts = []
    for i in range(0, 123):
        x = -2 + i * 2
        y = base + sum(a * math.sin(2 * math.pi * k * x / 240 + ph) for k, a, ph in amps)
        pts.append((x, y))
    if top:
        poly = pts + [(244, 84), (-2, 84)]
    else:
        poly = pts + [(244, -4), (-2, -4)]
    p.poly(poly, color, alpha=alpha)


def dots(p, n, color, seed, y0=-2, y1=82, r0=0.25, r1=0.7, alpha=None, xs=(-2, 242)):
    rnd = random.Random(seed)
    for _ in range(n):
        p.circle(rnd.uniform(*xs), rnd.uniform(y0, y1), rnd.uniform(r0, r1), color, alpha=alpha)


def twinkles(p, n, color, seed, y0=0, y1=80, s0=0.6, s1=1.6, xs=(0, 240)):
    rnd = random.Random(seed)
    for _ in range(n):
        x, y, s = rnd.uniform(*xs), rnd.uniform(y0, y1), rnd.uniform(s0, s1)
        if rnd.random() < 0.5:
            p.sparkle(x, y, s, color)
        else:
            p.star(x, y, s * 0.8, None, 5, color, rot=rnd.uniform(0, 72))


def lights(p, x0, x1, y, wire, cols, sag=3.0, n=6):
    pts = [(x0 + (x1 - x0) * t / 30, y - sag * math.sin(math.pi * t / 30)) for t in range(31)]
    p.polyline(pts, 0.35, wire)
    for k in range(n):
        t = (k + 0.5) / n
        bx, by = x0 + (x1 - x0) * t, y - sag * math.sin(math.pi * t)
        c = cols[k % len(cols)]
        p.circle(bx, by - 2.2, 2.2, c, alpha=0.25)
        p.rect(bx - 0.6, by - 1.1, 1.2, 1.1, "#555555")
        p.ellipse(bx, by - 2.4, 0.95, 1.4, c)


def bunting(p, x0, x1, y, cols, n=5, depth=6.0, rope="#7A5A3A", sag=2.0):
    p.polyline([(x0 + (x1 - x0) * t / 20, y - sag * math.sin(math.pi * t / 20)) for t in range(21)], 0.35, rope)
    w = (x1 - x0) / n
    for k in range(n):
        xa = x0 + k * w + 0.6
        xb = xa + w - 1.2
        ya = y - sag * math.sin(math.pi * (xa - x0) / (x1 - x0))
        yb = y - sag * math.sin(math.pi * (xb - x0) / (x1 - x0))
        p.poly([(xa, ya), (xb, yb), ((xa + xb) / 2, (ya + yb) / 2 - depth)], cols[k % len(cols)])


def icicles(p, x0, x1, y, color, seed=3):
    rnd = random.Random(seed)
    p.rect(x0, y, x1 - x0, 82 - y, color)
    x = x0
    while x < x1:
        w = rnd.uniform(2.0, 3.4)
        p.poly([(x, y + 0.1), (x + w, y + 0.1), (x + w / 2, y - rnd.uniform(2.5, 7))], color)
        x += w


def scallop(p, x0, x1, y, color, r=2.5, down=True):
    p.rect(x0, y, x1 - x0, 84 - y, color) if down else p.rect(x0, -4, x1 - x0, y + 4, color)
    n = int((x1 - x0) / (2 * r)) + 1
    for k in range(n):
        p.circle(x0 + r + k * 2 * r, y, r, color)


def garland(p, x0, x1, y, green, balls, sag=4.0):
    pts = [(x0 + (x1 - x0) * t / 40, y - sag * math.sin(math.pi * t / 40)) for t in range(41)]
    for i, (gx, gy) in enumerate(pts):
        p.ellipse(gx, gy, 2.0, 1.1, green if i % 2 else dark(green, 0.2), rot=(i * 47) % 180)
    for k, t in enumerate((0.25, 0.5, 0.75)):
        bx, by = x0 + (x1 - x0) * t, y - sag * math.sin(math.pi * t)
        p.line(bx, by, bx, by - 3, 0.3, "#C9A54B")
        p.circle(bx, by - 4.6, 1.8, balls[k % len(balls)])
        p.circle(bx - 0.6, by - 4.0, 0.5, W, alpha=0.7)


def top_band(p, color, y=77.0, accent=None):
    """solid band from y to past the top fold so hanging decorations never sit on the fold"""
    for x0 in SIDE:
        p.rect(x0, y, 63 if x0 == 180 else 60, 7, color)
        if accent:
            p.rect(x0, y, 63 if x0 == 180 else 60, 0.6, accent)


def side_corners(p, fn, xs=(0, 120)):
    for x0 in xs:
        fn(p, x0)


# ======================================================== 01 Classic Christmas
def d01():
    red, deep, green, gold, cream = "#B3122E", "#8E0C22", "#1E6B45", "#E8B64C", "#FFF8EC"

    def scene(p):
        bg(p, red, deep)
        dots(p, 140, W, 101, alpha=0.18, r0=0.2, r1=0.6)
        top_band(p, green, 77.5)
        for x0 in SIDE:
            garland(p, x0 - 1, x0 + 61, 77.5, green, (gold, cream, gold), sag=2.5)
        p.rect(-3, -4, 248, 7.5, green)
        for k in range(48):
            M.holly(p, k * 5.0 + 2.5, 3.6, 4.2, "#2F8A5A", gold) if k % 2 else p.circle(k * 5 + 2.5, 3.6, 0.7, gold)

    def front(p):
        p.circle(30, 44, 25, light(red, 0.08), alpha=0.6)
        M.gift(p, 12, 20, 11, 1.0, green, gold)
        M.gift(p, 48, 20, 9, 1.1, gold, red)
        M.tree(p, 30, 20, 45, green="#1E7A4D", balls=(red, gold, cream), garland=cream)
        twinkles(p, 7, gold, 12, 24, 64, xs=(4, 56))

    def icon(p, x, y, h):
        M.ornament(p, x, y, h, red, gold, "round", pattern="zigzag")

    return dict(title="Classic Christmas", scene=scene, front=front, icon=icon,
                pattern=("stripes", red, deep),
                pal=P(hdr=cream, hdr2=gold, frame=gold, plaque=cream, ptext=deep, psub=green,
                      card=cream, ctext="#3A1E1A", script=red, accent=green))


# ======================================================== 02 Pastel Noel
def d02():
    pink, mint, lilac, peach, cream = "#F7C9D9", "#BFE8DA", "#D9C8F2", "#FFD8BE", "#FFFBF6"
    ink = "#7A5C8C"

    def scene(p):
        bg(p, mint, pink)
        dots(p, 90, W, 202, alpha=0.6, r0=0.4, r1=1.1)
        top_band(p, lilac, 77.0)
        for x0 in SIDE:
            bunting(p, x0 + 1, x0 + 59, 76.6, (pink, lilac, peach, mint), n=6, depth=5.5, rope=ink, sag=1.2)
        wave(p, 6, [(2, 1.2, 0), (5, 0.8, 1)], W)
        rnd = random.Random(5)
        for k in range(16):
            x = k * 15 + 4
            M.pine(p, x, 2.5, rnd.uniform(7, 10), [mint, lilac, pink][k % 3], snow=W)

    def front(p):
        p.circle(30, 44, 22, W, alpha=0.55)
        M.gift(p, 30, 20, 20, 1.15, lilac, pink, pattern="dots")
        M.gift(p, 30, 36.2, 16, 1.0, pink, mint, pattern="stripes")
        M.gift(p, 30, 49, 13, 0.9, mint, lilac, pattern="dots", pat_col=W)
        for (x, y, s) in ((9, 52, 2.4), (51, 46, 2.0), (12, 30, 1.6), (49, 60, 1.5), (47, 28, 1.6)):
            p.sparkle(x, y, s, "#FFFFFF")
            p.sparkle(x, y, s * 0.55, peach)

    def icon(p, x, y, h):
        M.gift(p, x, y, h * 0.8, 1.0, pink, mint, pattern="dots")

    return dict(title="Pastel Noel", scene=scene, front=front, icon=icon,
                pattern=("dots", lilac, W),
                pal=P(hdr=ink, hdr2=ink, frame="#B9A3E0", plaque=cream, ptext=ink, psub="#C46A93",
                      card=cream, ctext=ink, script="#C46A93", accent="#C46A93"))


# ======================================================== 03 Merry Friends (penguin)
def d03():
    sky, sky2, ice, navy, red = "#A9D8F2", "#E8F6FD", "#FFFFFF", "#24324A", "#D7263D"

    def scene(p):
        bg(p, sky2, sky)
        wave(p, 14, [(2, 2.0, 0), (3, 1.4, 2), (6, 0.6, 1)], "#DDF0FA")
        wave(p, 7, [(1, 1.5, 1), (4, 1.0, 0)], ice)
        for k in range(24):
            M.snowflake(p, (k * 10.3) % 240 + 3, 22 + (k * 37) % 58, 2.2 + (k % 3), W, alpha=0.9)
        top_band(p, navy, 77.0)
        for x0 in SIDE:
            lights(p, x0, x0 + 60, 77.0, navy, (red, "#F5B700", "#2E9E5B", "#3D7DD8"), n=6, sag=1.5)

    def front(p):
        p.ellipse(30, 21.5, 20, 2.2, "#BFE3F5")
        M.penguin(p, 30, 21, 42, navy, W, "#F5A623", red, red)
        M.gift(p, 49, 21, 9, 1.0, "#2E9E5B", "#F5B700")
        for (x, y) in ((8, 60), (52, 56), (10, 36), (50, 40)):
            M.snowflake(p, x, y, 4, W)

    def icon(p, x, y, h):
        M.penguin(p, x, y, h, navy, W, "#F5A623", red, red)

    return dict(title="Merry Friends", scene=scene, front=front, icon=icon,
                pattern=("snow", "#7FC1E6", W),
                pal=P(hdr=navy, hdr2=red, frame=navy, plaque=W, ptext=navy, psub=red, card=W,
                      ctext=navy, script=red, accent=red))


# ======================================================== 04 Gingerbread Village
def d04():
    sky, sky2, dough, roof, icing = "#2B4C7E", "#16294A", "#B86B34", "#7A3B22", "#FFFFFF"

    def scene(p):
        bg(p, sky2, sky)
        dots(p, 120, W, 404, y0=20, alpha=0.8)
        wave(p, 9, [(2, 1.5, 0), (5, 0.8, 2)], W)
        cols = [(dough, "#E3A35B"), ("#C9814A", "#D7263D"), ("#A85E2C", "#2E9E5B")]
        for x0 in SIDE:
            p.rect(x0, 76, 60, 6, "#E9D2B4")
            for k in range(12):
                p.circle(x0 + 2.5 + k * 5, 76, 2.5, "#E9D2B4")
                p.circle(x0 + 2.5 + k * 5, 78.6, 0.8, ["#D7263D", "#2E9E5B", "#F5B700"][k % 3])

    def front(p):
        M.house(p, 15, 22, 24, "#C9814A", roof, W, "#FFD36B", "#5A2A1A", icing, w_ratio=0.9, icing=True,
                lights=("#D7263D", "#2E9E5B", "#F5B700"))
        M.house(p, 44, 22, 30, dough, "#8A3A22", W, "#FFD36B", "#5A2A1A", icing, icing=True, w_ratio=0.85,
                windows=2)
        M.gingerbread(p, 29, 20.5, 19, "#A85E2C", icing, ("#D7263D", "#2E9E5B", "#D7263D"))
        M.candy_cane(p, 4.5, 20.5, 16, "#D7263D")
        twinkles(p, 5, "#FFE9A6", 44, 52, 64, xs=(4, 56))

    def icon(p, x, y, h):
        M.gingerbread(p, x, y, h, "#B86B34", W, ("#D7263D", "#2E9E5B", "#D7263D"), bow="#D7263D")

    return dict(title="Gingerbread Village", scene=scene, front=front, icon=icon,
                pattern=("check", "#C98A52", "#E9D2B4"),
                pal=P(hdr=W, hdr2="#F2C58A", frame="#B86B34", plaque="#FFF3E2", ptext="#6B3518",
                      psub="#D7263D", card="#FFF3E2", ctext="#5A2A14", script="#B5482A", accent="#D7263D"))


# ======================================================== 05 Christmas Bakery
def d05():
    cream, rose, mint, choc, berry = "#FFF1E0", "#F4A6B5", "#9ED9C3", "#6B3E26", "#C8102E"

    def scene(p):
        bg(p, cream)
        # vertical wallpaper stripes
        for k in range(0, 80):
            p.rect(-2 + k * 6, -4, 3, 90, "#FCE3CC")
        for x0 in SIDE:
            # awning
            for k in range(6):
                p.rect(x0 + k * 10, 71, 10, 11, rose if k % 2 == 0 else W)
                p.circle(x0 + k * 10 + 5, 71, 5, rose if k % 2 == 0 else W)
        # counter
        p.rect(-3, -4, 248, 9, choc)
        p.rect(-3, 4.2, 248, 1.4, light(choc, 0.3))
        for k in range(24):
            M.cookie_star(p, k * 10 + 5, 0.4, 3.4, "#D9A066", W, berry) if k % 3 == 0 else None

    def front(p):
        # awning on front too (under header)
        p.rect(0, 64, 60, 18, choc)
        for k in range(6):
            p.rect(k * 10, 58, 10, 7, rose if k % 2 == 0 else W)
            p.circle(k * 10 + 5, 58, 5, rose if k % 2 == 0 else W)
        p.rect(4, 20.5, 52, 2.2, light(choc, 0.2))
        M.cupcake(p, 30, 22.5, 30, "#E8798F", "#FFF4F0", berry)
        M.cupcake(p, 12, 22.5, 18, mint, "#FFF4F0", berry)
        M.cupcake(p, 48, 22.5, 18, "#F5C26B", "#FCE6EE", berry)

    def icon(p, x, y, h):
        M.cupcake(p, x, y, h * 0.85, "#E8798F", "#F9C9D3", berry)

    return dict(title="Christmas Bakery", scene=scene, front=front, icon=icon,
                pattern=("stripes", rose, W), hdr_band=None,
                pal=P(hdr=W, hdr2="#F9C9D3", frame=choc, plaque="#FFF8F0", ptext=choc, psub=berry,
                      card="#FFF8F0", ctext=choc, script="#C7536C", accent=berry))


# ======================================================== 06 Santa's Workshop
def d06():
    wood, wood2, red, green, gold = "#9A5B34", "#7E4626", "#C8102E", "#1E6B45", "#E8B64C"

    def scene(p):
        bg(p, wood)
        for k in range(18):
            p.rect(-3, -4 + k * 5, 248, 0.5, wood2)
        rnd = random.Random(6)
        for k in range(60):
            y = -4 + rnd.randint(0, 17) * 5
            x = rnd.uniform(0, 240)
            p.rect(x, y, 0.4, 5, wood2)
        top_band(p, "#5A3018", 77.0)
        for x0 in SIDE:
            bunting(p, x0 + 1, x0 + 59, 76.6, (red, green, gold), n=6, depth=6, rope="#3E2414", sag=1.2)
        p.rect(-3, -4, 248, 8, "#5A3018")
        for k in range(10):
            M.gift(p, k * 24 + 8, 2.5, 6, 1.0, [red, green, gold][k % 3], [gold, red, green][k % 3])

    def front(p):
        p.circle(30, 43, 23, "#FFDFA6", alpha=0.25)
        M.santa(p, 28, 20.5, 44, red, W, "#2B1B17", gold, sack="#B07A4F")
        M.gift(p, 49, 20.5, 10, 1.0, green, gold)
        M.drum(p, 9, 20.5, 9, red, W, gold)

    def icon(p, x, y, h):
        M.santa(p, x, y - h * 0.15, h * 1.25, red, W, body=False)

    return dict(title="Santa's Workshop", scene=scene, front=front, icon=icon,
                pattern=("check", red, "#E33A4D"),
                pal=P(hdr="#FFF3DC", hdr2=gold, frame=gold, plaque="#FFF6E6", ptext=red, psub=green,
                      card="#FFF6E6", ctext="#3E2414", script=red, accent=green))


# ======================================================== 07 Winter Wonderland
def d07():
    n1, n2, ice, pine = "#0E2A52", "#3C78B5", "#EAF6FF", "#16496B"

    def scene(p):
        bg(p, n1, n2)
        wave(p, 26, [(3, 3, 0), (2, 2, 1)], "#2E5F92")
        rnd = random.Random(7)
        for k in range(26):
            M.pine(p, k * 9.3 + rnd.uniform(-2, 2), 14 + rnd.uniform(0, 6), rnd.uniform(14, 22), pine, snow=ice)
        wave(p, 11, [(2, 1.6, 1), (4, 1.0, 0)], ice)
        for k in range(40):
            M.snowflake(p, rnd.uniform(0, 240), rnd.uniform(30, 80), rnd.uniform(1.6, 3.6), W, alpha=0.85)
        for x0 in SIDE:
            icicles(p, x0, x0 + 60, 79.5, ice, seed=int(x0) + 1)

    def front(p):
        p.circle(30, 44, 21, W, alpha=0.10)
        p.circle(30, 44, 17, W, alpha=0.12)
        M.snowflake(p, 30, 44, 34, W, lw=1.3)
        M.snowflake(p, 30, 44, 14, "#BFE3FF", lw=0.8)
        M.deer_figure(p, 47, 21, 14, "#A8724A", "#EBD3B3", flip=True)
        M.pine(p, 9, 20, 16, pine, snow=ice)

    def icon(p, x, y, h):
        M.snowflake(p, x, y + h * 0.5, h * 0.9, "#3C78B5", lw=h * 0.05)

    return dict(title="Winter Wonderland", scene=scene, front=front, icon=icon,
                pattern=("snow", "#1D4E86", "#CFE8FF"),
                pal=P(hdr=W, hdr2="#BFE3FF", frame="#9FCBF0", plaque="#F4FAFF", ptext=n1, psub="#3C78B5",
                      card="#F4FAFF", ctext=n1, script="#2C6AA8", accent="#2C6AA8"))


# ======================================================== 08 Candy Shop
def d08():
    pink, red, mint, cream, choc = "#FFB3CB", "#E0263F", "#74D3AE", "#FFF6EC", "#4A2A22"

    def scene(p):
        bg(p, pink)
        for k in range(-20, 60):
            p.poly([(k * 8, -4), (k * 8 + 3, -4), (k * 8 + 3 + 90, 86), (k * 8 + 90, 86)], "#FFC6D8")
        for x0 in SIDE:
            scallop(p, x0, x0 + 60, 76, mint, r=3.0)
            for k in range(10):
                p.circle(x0 + 3 + k * 6, 79.5, 0.8, W)
        # shelf
        p.rect(-3, -4, 248, 8.5, choc)
        for k in range(30):
            M.wrapped_candy(p, k * 8 + 4, 1.0, 5, [red, mint, "#F5B700", "#9B6BD6"][k % 4], W)

    def front(p):
        p.rect(0, 60, 60, 22, mint)
        scallop(p, 0, 60, 60, mint, r=3.0)
        M.candy_jar(p, 30, 20.5, 32, "#E6F7F9", red)
        M.lollipop(p, 9, 20.5, 26, red, W)
        M.lollipop(p, 51, 20.5, 22, "#2EA07A", W)
        M.wrapped_candy(p, 49, 23, 8, "#F5B700", W, rot=20)

    def icon(p, x, y, h):
        M.lollipop(p, x, y, h, red, W)

    return dict(title="Candy Shop", scene=scene, front=front, icon=icon,
                pattern=("candy", W, red, mint),
                pal=P(hdr=choc, hdr2=red, frame=red, plaque=cream, ptext=red, psub=choc,
                      card=cream, ctext=choc, script=red, accent="#1E9C70"))


# ======================================================== 09 The Nutcracker
def d09():
    royal, royal2, red, gold, cream = "#1E2F6B", "#2E4A9A", "#C8102E", "#E2B451", "#FFF8EA"

    def scene(p):
        bg(p, royal, royal2)
        # damask-like diamonds
        for i in range(25):
            for j in range(9):
                cx, cy = i * 10 + (5 if j % 2 else 0), j * 10
                p.poly([(cx, cy - 3), (cx + 2, cy), (cx, cy + 3), (cx - 2, cy)], gold, alpha=0.22)
        # theatre curtain on sides
        for x0 in SIDE:
            p.rect(x0, 72, 60, 10, red)
            for k in range(6):
                p.circle(x0 + 5 + k * 10, 72, 5, red)
                p.rect(x0 + k * 10 + 4.6, 72, 0.8, 10, dark(red, 0.25))
            p.rect(x0, 80.5, 60, 1.5, gold)
            for k in range(12):
                p.circle(x0 + 2.5 + k * 5, 67.2, 0.7, gold)
        p.rect(-3, -4, 248, 7, "#7A0F1F")
        p.rect(-3, 3, 248, 0.8, gold)

    def front(p):
        # stage curtains
        p.rect(0, 60, 60, 22, red)
        for k in range(6):
            p.circle(5 + k * 10, 60, 5, red)
        p.poly([(0, 60), (11, 60), (0, 22)], red)
        p.poly([(60, 60), (49, 60), (60, 22)], red)
        p.circle(30, 40, 16, gold, alpha=0.25)
        M.nutcracker(p, 30, 20.5, 40, red, royal, "#1A1A1A", gold, W)
        twinkles(p, 6, gold, 99, 24, 56, xs=(10, 50))

    def icon(p, x, y, h):
        M.nutcracker(p, x, y, h, red, royal, "#1A1A1A", gold, W)

    return dict(title="The Nutcracker", scene=scene, front=front, icon=icon,
                pattern=("argyle", royal, gold, red),
                pal=P(hdr=gold, hdr2=cream, frame=gold, plaque=cream, ptext=royal, psub=red, card=cream,
                      ctext=royal, script=red, accent=red))


# ======================================================== 10 Cozy Cottage
def d10():
    dusk, dusk2, snow, wall = "#3E2C5C", "#8C5E8C", "#FBF7FF", "#E7D2B8"

    def scene(p):
        bg(p, dusk, dusk2)
        dots(p, 150, W, 1010, y0=30, alpha=0.75)
        wave(p, 18, [(1, 3, 0), (3, 1.5, 2)], "#DCD3EC")
        rnd = random.Random(10)
        for k in range(14):
            M.pine(p, k * 17.5 + 4, 12, rnd.uniform(12, 18), "#2D4A43", snow=snow)
        wave(p, 9, [(2, 1.2, 0), (5, 0.6, 1)], snow)
        top_band(p, "#2B2238", 77.0)
        for x0 in SIDE:
            lights(p, x0, x0 + 60, 77.0, "#2B2238", ("#FFD36B", "#FF8A65", "#FFF3B0"), sag=1.5, n=6)

    def front(p):
        # smoke curl
        for k, (sx, sy, r) in enumerate(((44, 58, 2.5), (46, 62, 3.2), (43.5, 66, 3.6))):
            p.circle(sx, sy, r, W, alpha=0.5)
        p.circle(30, 34, 22, "#FFD36B", alpha=0.10)
        M.house(p, 30, 21, 38, wall, "#7E3B3B", snow, "#FFC94D", "#6B2A2A", W, w_ratio=1.15, windows=2)
        M.pine(p, 6, 20, 18, "#2D4A43", snow=snow)
        M.pine(p, 55, 20, 14, "#2D4A43", snow=snow)
        p.rect(0, 15, 60, 6.5, snow)

    def icon(p, x, y, h):
        M.mug(p, x, y, h * 0.75, "#B03A48", "#6B3E26", W, W)

    return dict(title="Cozy Cottage", scene=scene, front=front, icon=icon,
                pattern=("check", "#7E3B3B", "#B5656A"),
                pal=P(hdr=W, hdr2="#FFD9A0", frame="#C79B6B", plaque="#FFF8EE", ptext="#5A2A3A",
                      psub="#B03A48", card="#FFF8EE", ctext="#4A2A3A", script="#B03A48", accent="#B03A48"))


# ======================================================== 11 Reindeer Games
def d11():
    green, green2, tan, red, cream = "#2F5D3A", "#3F7A4C", "#A8724A", "#C8102E", "#FFF6E8"

    def scene(p):
        bg(p, green2, green)
        # fair-isle bands
        for yb in (4, 74):
            p.rect(-3, yb - 4, 248, 9 if yb == 4 else 12, cream)
            for k in range(60):
                x = k * 4 + 2
                p.poly([(x, yb - 1.6), (x + 1.6, yb), (x, yb + 1.6), (x - 1.6, yb)], red)
            for k in range(120):
                p.rect(k * 2, yb + 2.6, 1, 1, green if k % 2 else red)
                p.rect(k * 2 + 1, yb - 3.6, 1, 1, green if k % 2 else red)
        rnd = random.Random(11)
        for k in range(30):
            M.snowflake(p, rnd.uniform(0, 240), rnd.uniform(12, 66), rnd.uniform(1.8, 3.0), W, alpha=0.5)

    def front(p):
        p.rect(0, 70, 60, 12, green)
        p.circle(30, 42, 21, cream, alpha=0.18)
        M.reindeer_head(p, 30, 19, 46, tan, "#EBD3B3", red, "#5C3A21", scarf=red)

    def icon(p, x, y, h):
        M.reindeer_head(p, x, y, h, tan, "#EBD3B3", red, "#5C3A21")

    return dict(title="Reindeer Games", scene=scene, front=front, icon=icon,
                pattern=("argyle", green, red, cream),
                pal=P(hdr=cream, hdr2="#F3C76B", frame="#E8B64C", plaque=cream, ptext=green, psub=red,
                      card=cream, ctext="#2A3A2A", script=red, accent=red))


# ======================================================== 12 Teddy Bear Christmas
def d12():
    blush, blush2, fur, green, red = "#F6D7CC", "#EDB8A8", "#B07A4F", "#2E7D5B", "#C8102E"

    def scene(p):
        bg(p, blush, blush2)
        for i in range(25):
            for j in range(9):
                p.heart(i * 10 + (5 if j % 2 else 0), j * 10, 1.0, W, alpha=0.45)
        for x0 in SIDE:
            p.rect(x0, 74, 60, 8, green)
            for k in range(12):
                p.poly([(x0 + k * 5, 74), (x0 + k * 5 + 5, 74), (x0 + k * 5 + 2.5, 71)], green)
                p.circle(x0 + k * 5 + 2.5, 77.5, 0.8, "#F5E7C8")
        p.rect(-3, -4, 248, 8, "#8C5A3C")
        for k in range(40):
            p.rect(k * 6, 3.2, 3, 0.8, "#A9724F")

    def front(p):
        p.circle(30, 43, 22, W, alpha=0.4)
        M.bear(p, 30, 20.5, 42, fur, "#EBCBA6", red, green, "#E8B64C", scarf=None)
        M.stocking(p, 8, 22, 12, red, W, "#E8B64C")
        M.mitten(p, 52, 22, 10, green, W, rot=-10)

    def icon(p, x, y, h):
        M.bear(p, x, y, h, fur, "#EBCBA6", red, None)

    return dict(title="Teddy Bear Christmas", scene=scene, front=front, icon=icon,
                pattern=("check", "#E7A08E", W),
                pal=P(hdr="#7A3E2A", hdr2=red, frame="#B07A4F", plaque="#FFF8F2", ptext="#6B3A22",
                      psub=green, card="#FFF8F2", ctext="#5A3220", script=red, accent=green))


# ======================================================== 13 Ornament Collection
def d13():
    teal, teal2, gold, cream = "#0F4C4C", "#1C6B6B", "#E2B451", "#FFF7E6"
    cols = ("#D9485F", gold, "#7EC8C8", "#F28C6B", "#B9A3E0")

    def scene(p):
        bg(p, teal2, teal)
        for k in range(50):
            p.rect(k * 5, -4, 0.25, 90, gold, alpha=0.25)
        rnd = random.Random(13)
        kinds = ("round", "drop", "oval")
        for x0 in SIDE:
            for k, xx in enumerate((6, 54)):
                L = rnd.uniform(4, 10)
                p.line(x0 + xx, 78, x0 + xx, 76 - L, 0.3, gold)
                M.ornament(p, x0 + xx, 66 - L, 10, cols[(k + int(x0)) % 5], gold, kinds[k % 3], pattern="dots")
        p.rect(-3, -4, 248, 6.5, gold)
        p.rect(-3, 2.5, 248, 0.6, cream)
        top_band(p, gold, 78.0)

    def front(p):
        p.rect(0, 80.5, 60, 2, gold)
        spec = [(10, 54, 13, 0, "drop", "stripes"), (30, 32, 26, 1, "round", "zigzag"),
                (50, 48, 14, 2, "oval", "dots"), (17, 24, 9, 3, "round", "dots"), (46, 25, 9, 4, "drop", None)]
        for (x, y, h, ci, kind, pat) in spec:
            p.line(x, 66, x, y + h, 0.35, gold)
        for (x, y, h, ci, kind, pat) in spec:
            M.ornament(p, x, y, h, cols[ci], gold if ci != 1 else "#D9485F", kind, pattern=pat)
        twinkles(p, 6, gold, 131, 22, 64, xs=(4, 56))

    def icon(p, x, y, h):
        M.ornament(p, x, y, h, "#D9485F", gold, "drop", pattern="stripes")

    return dict(title="Ornament Collection", scene=scene, front=front, icon=icon,
                pattern=("deco", teal, gold),
                pal=P(hdr=cream, hdr2=gold, frame=gold, plaque=cream, ptext=teal, psub="#C0394F",
                      card=cream, ctext=teal, script="#C0394F", accent="#C0394F"))


# ======================================================== 14 Toy Shop
def d14():
    sky, navy, red, yellow, green = "#FBE7B5", "#22356B", "#D7263D", "#F5B700", "#2E9E5B"

    def scene(p):
        bg(p, sky)
        for i in range(25):
            for j in range(9):
                if (i + j) % 2 == 0:
                    p.star(i * 10, j * 10, 1.3, None, 5, "#F2D38A")
        for x0 in SIDE:
            p.rect(x0, 72, 60, 10, navy)
            for k in range(6):
                p.poly([(x0 + k * 10, 72), (x0 + k * 10 + 10, 72), (x0 + k * 10 + 5, 66)],
                       [red, yellow, green][k % 3])
        p.rect(-3, -4, 248, 8, navy)
        for k in range(40):
            p.circle(k * 6 + 3, 1.5, 1.1, [red, yellow, green, W][k % 4])

    def front(p):
        p.rect(0, 64, 60, 18, navy)
        for k in range(6):
            p.poly([(k * 10, 64), (k * 10 + 10, 64), (k * 10 + 5, 58)], [red, yellow, green][k % 3])
        p.circle(30, 40, 20, W, alpha=0.45)
        M.rocking_horse(p, 22, 20.5, 32, "#C8102E", "#F6EAD3", navy, "#8B5A2B")
        M.blocks(p, 48, 20.5, 16, (red, green, "#3D7DD8"), "ABC")
        M.drum(p, 47, 37.2, 11, "#3D7DD8", W, yellow)
        p.star(10, 54, 3, 1.3, 5, yellow)
        p.star(52, 56, 2, 0.9, 5, red)

    def icon(p, x, y, h):
        M.blocks(p, x, y, h * 0.8, (red, green, "#3D7DD8"), "ABC")

    return dict(title="Toy Shop", scene=scene, front=front, icon=icon,
                pattern=("check", navy, "#3A4F8C"),
                pal=P(hdr=W, hdr2=yellow, frame=navy, plaque="#FFFDF5", ptext=navy, psub=red,
                      card="#FFFDF5", ctext=navy, script=red, accent=red))


# ======================================================== 15 Christmas Express (train wraps around)
def d15():
    night, night2, red, green, gold = "#132042", "#2D3F7A", "#C8102E", "#1E6B45", "#E8B64C"

    def scene(p):
        bg(p, night, night2)
        dots(p, 160, W, 1515, y0=24, alpha=0.8)
        wave(p, 13, [(2, 2.2, 0), (3, 1.0, 2)], "#CFE0F2")
        # rails all around
        p.rect(-3, 5, 248, 1.2, "#6B5A4A")
        for k in range(61):
            p.rect(k * 4, 3.2, 2.0, 2.0, "#4A3A2E")
        p.rect(-3, -4, 248, 7.2, "#E9F1FA")
        top_band(p, "#0B1330", 77.0)
        for x0 in SIDE:
            lights(p, x0, x0 + 60, 77.0, "#0B1330", (gold, red, "#62C370", W), n=6, sag=1.5)

    def front(p):
        M.moon(p, 11, 56, 4.2, "#FFF2C2")
        M.train_engine(p, 30, 21, 34, red, green, gold, smoke=True)
        p.rect(0, 20.2, 60, 1.0, "#6B5A4A")

    def icon(p, x, y, h):
        M.train_engine(p, x, y, h * 0.8, red, green, gold, smoke=False)

    return dict(title="Christmas Express", scene=scene, front=front, icon=icon,
                pattern=("stars", night, gold),
                pal=P(hdr=W, hdr2=gold, frame=gold, plaque="#FFF8EA", ptext=night, psub=red,
                      card="#FFF8EA", ctext=night, script=red, accent=red))


# ======================================================== 16 Festive Desserts
def d16():
    plum, plum2, cream, gold, red = "#5A1F3A", "#7C2C50", "#FFF4E4", "#E2B451", "#C8102E"

    def scene(p):
        bg(p, plum2, plum)
        for i in range(25):
            for j in range(9):
                p.circle(i * 10 + (5 if j % 2 else 0), j * 10, 0.6, gold, alpha=0.5)
        for x0 in SIDE:
            p.rect(x0, 73, 60, 9, cream)
            for k in range(15):
                p.circle(x0 + 2 + k * 4, 73, 2, cream)
                p.poly([(x0 + k * 4, 73), (x0 + k * 4 + 4, 73), (x0 + k * 4 + 2, 69.6)], cream)
        # tablecloth gingham
        p.rect(-3, -4, 248, 8, red)
        for k in range(62):
            p.rect(k * 4, -4, 2, 8, W, alpha=0.35)
        p.rect(-3, -2, 248, 2, W, alpha=0.35)

    def front(p):
        p.rect(0, 64, 60, 18, cream)
        for k in range(15):
            p.poly([(k * 4, 64), (k * 4 + 4, 64), (k * 4 + 2, 60.5)], cream)
        p.circle(30, 38, 21, cream, alpha=0.12)
        p.rect(3, 20.2, 54, 1.6, gold, r=0.8)
        M.pudding(p, 18, 21, 26, "#5B2E1A", cream)
        M.yule_log(p, 45, 21.6, 15, "#5A3420", "#F1D3A8")
        M.cookie_star(p, 41, 39, 12, "#D9A066", W, red)
        M.cookie_star(p, 52, 50, 8, "#C98A52", W, "#2E7D5B")
        M.cookie_star(p, 10, 47, 7, "#D9A066", W, "#2E7D5B")

    def icon(p, x, y, h):
        M.pudding(p, x, y, h, "#5B2E1A", cream)

    return dict(title="Festive Desserts", scene=scene, front=front, icon=icon,
                pattern=("dots", plum, gold),
                pal=P(hdr=plum, hdr2=red, frame=gold, plaque=cream, ptext=plum, psub=red, card=cream,
                      ctext="#4A1A30", script="#9C2A55", accent=red))


# ======================================================== 17 Snowman Collection
def d17():
    sky, sky2, snow, red, blue = "#7FB7E3", "#CDE6F7", "#FFFFFF", "#D7263D", "#2B5FA8"

    def scene(p):
        bg(p, sky, sky2)
        wave(p, 20, [(2, 2.5, 0.5), (4, 1.0, 0)], "#E8F4FC")
        wave(p, 10, [(1, 2.0, 0), (3, 1.2, 1)], snow)
        rnd = random.Random(17)
        for k in range(70):
            p.circle(rnd.uniform(0, 240), rnd.uniform(10, 80), rnd.uniform(0.4, 1.1), W, alpha=0.9)
        for x0 in SIDE:
            p.rect(x0, 77, 60, 5, blue)
            for k in range(15):
                p.circle(x0 + 2 + k * 4, 77, 2, blue)

    def front(p):
        p.rect(0, 64, 60, 18, blue)
        for k in range(15):
            p.circle(2 + k * 4, 64, 2, blue)
        M.snowman(p, 19, 20.5, 40, red, "#26303B", red)
        M.snowman(p, 45, 20.5, 26, blue, "#26303B", blue, beanie=blue)
        p.ellipse(30, 21, 30, 2.6, snow)

    def icon(p, x, y, h):
        M.snowman(p, x, y, h, red, "#26303B", red)

    return dict(title="Snowman Collection", scene=scene, front=front, icon=icon,
                pattern=("dots", blue, W),
                pal=P(hdr=W, hdr2="#FFD3DA", frame=blue, plaque=W, ptext=blue, psub=red, card=W,
                      ctext="#1E3A66", script=red, accent=red))


# ======================================================== 18 Golden Noel (elegant)
def d18():
    emer, emer2, gold, gold2, ivory = "#0B3B2E", "#0F5240", "#D4AF5A", "#F3DFA2", "#FBF6EA"

    def scene(p):
        bg(p, emer2, emer)
        # art-deco fans
        for i in range(-1, 26):
            for j in range(-1, 10):
                cx, cy = i * 10 + (5 if j % 2 else 0), j * 9
                for r in (4.6, 3.2, 1.8):
                    p.arc(cx, cy, r, 0, 180, 0.22, gold, alpha=0.4)
        for x0 in SIDE:
            p.rect(x0, 78, 60, 4, gold)
            p.rect(x0, 76.4, 60, 0.4, gold)
        p.rect(-3, -4, 248, 7, gold)
        p.rect(-3, 4, 248, 0.4, gold)

    def front(p):
        p.rect(0, 78, 60, 4, gold)
        # deco sunburst
        cx, cy = 30, 43
        for k in range(36):
            a = math.radians(k * 10)
            p.poly([(cx, cy), (cx + 30 * math.cos(a - 0.04), cy + 30 * math.sin(a - 0.04)),
                    (cx + 30 * math.cos(a + 0.04), cy + 30 * math.sin(a + 0.04))], gold, alpha=0.25)
        p.circle(cx, cy, 14, emer)
        p.circle(cx, cy, 13.2, gold, alpha=0.18)
        p.star(cx, cy, 13, 5.2, 5, gold)
        p.star(cx, cy, 7, 2.8, 5, gold2)
        M.holly(p, 12, 26, 9, "#2C7A5C", "#B3122E", rot=10)
        M.holly(p, 48, 26, 9, "#2C7A5C", "#B3122E", rot=-10)
        M.bell(p, 13, 54, 9, gold, "#B3122E")
        M.bell(p, 47, 54, 9, gold, "#B3122E")

    def icon(p, x, y, h):
        p.star(x, y + h * 0.48, h * 0.48, h * 0.2, 5, gold)
        p.star(x, y + h * 0.48, h * 0.25, h * 0.1, 5, gold2)

    return dict(title="Golden Noel", scene=scene, front=front, icon=icon,
                pattern=("deco", emer, gold),
                pal=P(hdr=gold2, hdr2=gold, frame=gold, plaque=ivory, ptext=emer, psub="#8A6A2A",
                      card=ivory, ctext=emer, script="#9A7A30", accent="#0F5240"))


# ======================================================== 19 Candy Cane Lane
def d19():
    red, cream, mint, green = "#D2142C", "#FFF8F0", "#BDEBD6", "#1E7A4D"

    def scene(p):
        bg(p, cream)
        for k in range(-30, 60):
            x0 = k * 9
            p.poly([(x0, -4), (x0 + 4.5, -4), (x0 + 4.5 + 86, 86), (x0 + 86, 86)], red)
        for x0 in SIDE:
            p.rect(x0, 74, 60, 8, green)
            for k in range(10):
                M.candy_cane(p, x0 + 6 + k * 5.5, 69.5, 7, red, W, w=14)
        p.rect(-3, -4, 248, 7, green)

    def front(p):
        p.circle(30, 43, 23, cream)
        p.circle(30, 43, 21.6, mint)
        M.candy_cane(p, 25, 24, 38, red, W, rot=-8)
        M.candy_cane(p, 37, 24, 38, "#1E9C70", W, rot=8, w=13)
        M.bow(p, 31, 33, 14, red)
        p.rect(0, 64.5, 60, 18, green)

    def icon(p, x, y, h):
        M.candy_cane(p, x + h * 0.12, y, h, red, W)

    return dict(title="Candy Cane Lane", scene=scene, front=front, icon=icon,
                pattern=("candy", W, red),
                pal=P(hdr=cream, hdr2="#FFD3DA", frame=green, plaque=cream, ptext=red, psub=green,
                      card=cream, ctext="#2A2A2A", script=red, accent=green))


# ======================================================== 20 Magical Night
def d20():
    n1, n2, n3, gold = "#140F33", "#2B1F5E", "#5A3E8C", "#F3D27A"

    def scene(p):
        bg(p, n1, n3)
        dots(p, 220, W, 2020, y0=6, alpha=0.9, r0=0.15, r1=0.55)
        twinkles(p, 30, gold, 2021, 20, 80)
        wave(p, 10, [(2, 3, 0), (3, 1.5, 1)], "#251A50")
        rnd = random.Random(20)
        for k in range(30):
            M.pine(p, k * 8.2 + rnd.uniform(-2, 2), 6, rnd.uniform(10, 16), "#120C2A")
        wave(p, 3.5, [(4, 0.6, 0)], "#120C2A")
        for x0 in SIDE:
            for k in range(4):
                M.moon(p, x0 + 52, 72, 3.2, "#FFF2C2", n1) if k == 0 and x0 == 120 else None
            p.rect(x0, 78, 63 if x0 == 180 else 60, 6, gold)
            for k in range(12):
                p.line(x0 + 2.5 + k * 5, 78, x0 + 2.5 + k * 5, 78 - (3 + (k * 7) % 5), 0.25, gold)
                p.star(x0 + 2.5 + k * 5, 78 - (3 + (k * 7) % 5) - 1, 0.9, None, 5, gold)

    def front(p):
        M.moon(p, 30, 47, 12, "#FFF2C2", n2)
        M.sleigh_silhouette(p, 12, 36, 14, "#0B0820", deer=3)
        twinkles(p, 8, gold, 202, 24, 64, xs=(4, 56))

    def icon(p, x, y, h):
        M.crescent(p, x, y + h * 0.5, h * 0.42, gold)
        p.star(x + h * 0.12, y + h * 0.55, h * 0.1, None, 5, gold)

    return dict(title="Magical Night", scene=scene, front=front, icon=icon,
                pattern=("stars", n2, gold),
                pal=P(hdr=gold, hdr2="#E3D8FF", frame=gold, plaque="#FFFDF5", ptext=n2, psub="#7A4FB8",
                      card="#FFFDF5", ctext=n1, script="#5B3A9E", accent="#5B3A9E"))


R, G_, GD = "#C8102E", "#1E6B45", "#E8B64C"
BACK = {
    1: lambda p: (M.wreath(p, 30, 14, 46, "#1E7A4D", R, GD)),
    2: lambda p: (M.ornament(p, 20, 30, 22, "#F7C9D9", "#BFE8DA", "drop", pattern="dots"),
                  M.ornament(p, 40, 22, 26, "#D9C8F2", "#F7C9D9", "round", pattern="stripes"),
                  p.line(20, 52, 20, 66, 0.35, "#B9A3E0"), p.line(40, 48, 40, 66, 0.35, "#B9A3E0"),
                  [p.sparkle(x, y, 2, "#FFFFFF") for x, y in ((10, 20), (50, 56), (30, 60))]),
    3: lambda p: (M.snowman(p, 30, 12, 44, "#D7263D", "#24324A", "#D7263D", beanie="#3D7DD8"),
                  M.gift(p, 48, 12, 9, 1.0, "#D7263D", "#F5B700")),
    4: lambda p: (M.house(p, 30, 13, 42, "#B86B34", "#7A3B22", W, "#FFD36B", "#5A2A1A", W, icing=True,
                          lights=("#D7263D", "#2E9E5B", "#F5B700")),
                  M.candy_cane(p, 8, 12, 18, "#D7263D"), M.candy_cane(p, 54, 12, 18, "#D7263D")),
    5: lambda p: (M.mug(p, 28, 13, 30, "#C7536C", "#6B3E26", W, W),
                  M.cookie_star(p, 12, 13, 10, "#D9A066", W, R), M.cookie_star(p, 49, 13, 9, "#C98A52", W, "#2E7D5B")),
    6: lambda p: (M.gift(p, 30, 12, 20, 1.2, R, GD, pattern="dots"), M.gift(p, 30, 32, 16, 1.0, G_, R),
                  M.gift(p, 30, 47.6, 13, 0.9, GD, G_, pattern="stripes"),
                  M.stocking(p, 10, 26, 18, R, W, GD), M.stocking(p, 51, 28, 16, G_, W, R)),
    7: lambda p: (M.pine(p, 16, 12, 30, "#16496B", snow="#EAF6FF"), M.pine(p, 44, 12, 38, "#16496B", snow="#EAF6FF"),
                  M.deer_figure(p, 30, 10, 16, "#A8724A", "#EBD3B3", scarf="#D7263D")),
    8: lambda p: (M.candy_cane(p, 34, 13, 44, "#E0263F", W),
                  M.wrapped_candy(p, 16, 20, 12, "#74D3AE", W, rot=25), M.wrapped_candy(p, 44, 16, 12, "#F5B700", W, rot=-15),
                  M.wrapped_candy(p, 15, 44, 10, "#9B6BD6", W, rot=-30)),
    9: lambda p: (M.drum(p, 30, 13, 26, "#1E2F6B", W, "#E2B451"),
                  p.star(30, 56, 8, 3.4, 5, "#E2B451"),
                  M.holly(p, 12, 16, 10, "#2F7D4A", R), M.holly(p, 48, 16, 10, "#2F7D4A", R)),
    10: lambda p: (M.stocking(p, 20, 18, 34, "#B03A48", W, "#C79B6B", pattern="stripes"),
                   M.stocking(p, 44, 22, 28, "#2D4A43", W, "#B03A48"),
                   p.rect(4, 60, 52, 2.2, "#6B4226"), p.line(20, 52, 20, 60, 0.4, "#C79B6B"), p.line(42, 51, 42, 60, 0.4, "#C79B6B")),
    11: lambda p: (M.deer_figure(p, 26, 12, 40, "#A8724A", "#EBD3B3", scarf=R),
                   M.pine(p, 52, 12, 22, "#2F5D3A", snow=W)),
    12: lambda p: (M.mitten(p, 21, 18, 30, "#C8102E", W, rot=12), M.mitten(p, 39, 18, 30, "#2E7D5B", W, rot=-12),
                   p.heart(30, 56, 3.4, "#C8102E")),
    13: lambda p: (p.line(30, 66, 30, 58, 0.4, "#E2B451"),
                   M.ornament(p, 30, 14, 44, "#7EC8C8", "#E2B451", "round", pattern="snow")),
    14: lambda p: (M.train_engine(p, 30, 12, 30, "#D7263D", "#2E9E5B", "#F5B700"),
                   p.star(12, 52, 3, 1.3, 5, "#F5B700"), p.star(50, 58, 2.2, 1.0, 5, "#D7263D")),
    15: lambda p: (M.moon(p, 42, 54, 7, "#FFF2C2", "#2D3F7A"),
                   M.train_car(p, 30, 12, 26, "#1E6B45", "#E8B64C", cargo="tree")),
    16: lambda p: (M.cupcake(p, 30, 13, 34, "#9C2A55", "#FFF4E4", R),
                   M.cookie_star(p, 11, 14, 11, "#D9A066", W, R), M.cookie_star(p, 50, 14, 11, "#C98A52", W, "#2E7D5B")),
    17: lambda p: (M.snowman(p, 30, 11, 48, "#2E9E5B", "#26303B", "#2E9E5B", earmuffs="#D7263D", broom=True),),
    18: lambda p: (M.wreath(p, 30, 15, 44, "#0F5240", "#D4AF5A", "#D4AF5A"),
                   p.star(30, 37, 7, 2.8, 5, "#D4AF5A")),
    19: lambda p: (M.lollipop(p, 22, 13, 40, "#D2142C", W), M.lollipop(p, 41, 13, 32, "#1E9C70", W),
                   M.wrapped_candy(p, 30, 16, 10, "#D2142C", W, rot=10)),
    20: lambda p: (M.tree(p, 30, 12, 48, green="#1B3A3A", balls=("#F3D27A", "#E3D8FF", "#F3D27A"), garland="#F3D27A",
                          star="#F3D27A"),),
}

DESIGNS = []
for i, f in enumerate((d01, d02, d03, d04, d05, d06, d07, d08, d09, d10, d11, d12, d13, d14, d15, d16,
                       d17, d18, d19, d20), start=1):
    d = f()
    d["num"] = i
    d["back_art"] = BACK[i]
    DESIGNS.append(d)
