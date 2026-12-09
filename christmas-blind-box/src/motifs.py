"""Christmas motif library. Each motif: f(p, x, y, h, ...) -> drawn with base-centre at (x, y),
height ~h mm. Internally drawn in a 100-unit box (x -50..50, y 0..100)."""
import math
from pen import col, mix, dark, light

WHITE = "#FFFFFF"
INK = "#2B1B17"
GOLD = "#E8B64C"
RED = "#C8102E"
GREEN = "#1E6B45"
SKIN = "#F6CDB0"
CHEEK = "#F28B8B"


def _u(p, x, y, h, flip=False):
    return p.at(x, y, sx=(-h / 100 if flip else h / 100), sy=h / 100)


def eyes(p, x1, x2, y, r=2.6, color=INK, shine=True):
    for x in (x1, x2):
        p.circle(x, y, r, color)
        if shine:
            p.circle(x + r * 0.35, y + r * 0.35, r * 0.35, WHITE)


def smile(p, x, y, w, color=INK, lw=1.6):
    p.arc(x, y + w * 0.55, w * 0.75, 235, 305, lw, color)


# ------------------------------------------------------------------ objects
def tree(p, x, y, h, green="#1F7A4D", star=GOLD, balls=(RED, GOLD, "#4FA3D9"), trunk="#7A4B2A",
         garland=None, snow=False, tiers=3, deco=True):
    with _u(p, x, y, h):
        p.rect(-6, 0, 12, 12, trunk)
        top = 92
        ys = [10, 34, 56][:tiers] if tiers == 3 else [10, 28, 46, 62][:tiers]
        ws = [80, 64, 46] if tiers == 3 else [84, 70, 56, 42]
        for i, (yb, w) in enumerate(zip(ys, ws)):
            yt = top if i == len(ys) - 1 else ys[i + 1] + (top - ys[i + 1]) * 0.55
            g = mix(green, "#FFFFFF", 0.06 * i)
            pa = p.path(); pa.moveTo(-w / 2, yb)
            pa.curveTo(-w / 4, yb - 5, w / 4, yb - 5, w / 2, yb)
            pa.lineTo(0, yt); pa.close(); p.fillp(pa, g)
            pb = p.path(); pb.moveTo(0, yb - 3.7)
            pb.curveTo(w / 4, yb - 5, w / 4, yb - 5, w / 2, yb)
            pb.lineTo(0, yt); pb.close(); p.fillp(pb, dark(green, 0.18), alpha=0.55)
            if snow:
                ps = p.path(); ps.moveTo(-w / 2, yb)
                ps.curveTo(-w / 4, yb - 5, w / 4, yb - 5, w / 2, yb)
                ps.lineTo(w / 2 - 4, yb + 4)
                for k in range(5):
                    xx = w / 2 - 4 - (k + 1) * (w - 8) / 5
                    ps.curveTo(xx + (w - 8) / 10, yb + 1, xx + (w - 8) / 10, yb + 1, xx, yb + 4)
                ps.close(); p.fillp(ps, WHITE)
        if garland:
            for yb, w in zip(ys, ws):
                pts = [(-w * 0.38 + w * 0.76 * t / 10, yb + 6 + 9 * t / 10 - 2 * math.sin(t / 10 * math.pi)) for t in range(11)]
                p.polyline(pts, 1.6, garland)
        if deco:
            spots = [(-22, 20), (8, 16), (28, 22), (-12, 40), (16, 44), (-4, 62), (10, 70), (-26, 30)]
            for i, (bx, by) in enumerate(spots[: 6 + tiers]):
                bc = balls[i % len(balls)]
                p.circle(bx, by, 4.2, bc)
                p.circle(bx - 1.3, by + 1.3, 1.3, WHITE, alpha=0.7)
        if star:
            p.star(0, top + 2, 10, 4.5, 5, star)
            p.star(0, top + 2, 5, 2.2, 5, light(star, 0.45))


def ornament(p, x, y, h, color=RED, band=GOLD, kind="round", pattern=None, cap=GOLD, string=None, shine=True):
    """y = bottom of the ball; includes cap; height h covers ball + cap."""
    with _u(p, x, y, h):
        r = 40
        cy = r
        if kind == "round":
            p.circle(0, cy, r, color)
            body = p.path(); body.circle(0, cy, r)
        elif kind == "drop":
            body = p.path(); body.moveTo(0, 0)
            body.curveTo(30, 18, 40, 40, 38, 52); body.curveTo(36, 72, 14, 82, 0, 82)
            body.curveTo(-14, 82, -36, 72, -38, 52); body.curveTo(-40, 40, -30, 18, 0, 0); body.close()
            p.fillp(body, color); cy = 50
        else:  # oval
            body = p.path(); body.ellipse(-32, 0, 64, 84); p.fillp(body, color); cy = 42
        with p.clip(body):
            if band:
                p.rect(-50, cy - 6, 100, 12, band)
                p.rect(-50, cy - 10, 100, 1.8, band)
                p.rect(-50, cy + 8.2, 100, 1.8, band)
            if pattern == "dots":
                for i in range(-3, 4):
                    for j in range(-3, 4):
                        if (i + j) % 2 == 0:
                            p.circle(i * 13, cy + j * 13 + 4, 3.2, WHITE, alpha=0.85)
            elif pattern == "stripes":
                for i in range(-6, 7):
                    p.poly([(i * 16, 0), (i * 16 + 7, 0), (i * 16 + 37, 90), (i * 16 + 30, 90)], WHITE, alpha=0.85)
            elif pattern == "zigzag":
                for yy in (cy - 22, cy + 18):
                    pts = [(-45 + k * 7.5, yy + (4 if k % 2 else -4)) for k in range(13)]
                    p.polyline(pts, 3.2, WHITE)
            elif pattern == "snow":
                from motifs import snowflake  # noqa
                snowflake(p, -14, cy + 8, 14, WHITE); snowflake(p, 16, cy - 16, 11, WHITE)
            p.circle(r * 0.75, cy - r * 0.6, r, dark(color, 0.25), alpha=0.25)
            if shine:
                p.ellipse(-16, cy + 16, 7, 11, WHITE, alpha=0.55, rot=35)
        top = {"round": 80, "drop": 82, "oval": 84}[kind]
        p.rect(-9, top - 2, 18, 10, cap, r=2)
        p.rect(-9, top + 2, 18, 1.5, dark(cap, 0.2))
        p.arc(0, top + 11, 4, -20, 200, 2.2, dark(cap, 0.25))
        if string:
            p.line(0, top + 15, 0, top + 15 + string, 1.2, string_color(string))


def string_color(_):
    return "#B8A27A"


def gift(p, x, y, h, w_ratio=1.0, box=RED, ribbon=GOLD, pattern=None, pat_col=None, bow=True):
    with _u(p, x, y, h):
        bw = 70 * w_ratio
        p.rect(-bw / 2, 0, bw, 58, box)
        p.rect(-bw / 2 - 4, 54, bw + 8, 16, light(box, 0.08))
        p.rect(bw / 2 - 12, 0, 12, 54, dark(box, 0.15), alpha=0.5)
        if pattern == "dots":
            for i in range(-4, 5):
                for j in range(5):
                    xx, yy = i * 10 + (5 if j % 2 else 0), 6 + j * 11
                    if abs(xx) < bw / 2 - 3:
                        p.circle(xx, yy, 2.4, pat_col or WHITE, alpha=0.8)
        elif pattern == "stripes":
            with p.clip_rect(-bw / 2, 0, bw, 54):
                for i in range(-8, 8):
                    p.poly([(i * 14, 0), (i * 14 + 6, 0), (i * 14 + 60, 54), (i * 14 + 54, 54)], pat_col or WHITE, alpha=0.75)
        p.rect(-6, 0, 12, 70, ribbon)
        p.rect(-bw / 2 - 4, 58, bw + 8, 7, ribbon, alpha=0.0)
        if bow:
            p.ellipse(-13, 78, 14, 9, ribbon, rot=25)
            p.ellipse(13, 78, 14, 9, ribbon, rot=-25)
            p.ellipse(-13, 78, 7, 4, dark(ribbon, 0.25), rot=25)
            p.ellipse(13, 78, 7, 4, dark(ribbon, 0.25), rot=-25)
            p.poly([(-4, 72), (-14, 60), (-8, 58), (0, 70)], dark(ribbon, 0.1))
            p.poly([(4, 72), (14, 60), (8, 58), (0, 70)], dark(ribbon, 0.1))
            p.circle(0, 73, 6, light(ribbon, 0.1))


def candy_cane(p, x, y, h, a=RED, b=WHITE, rot=0, w=13, stripe=9):
    """hook curling to the left at the top"""
    with p.at(x, y, s=h / 100, rot=rot):
        pts = []
        for i in range(30):
            pts.append((0, i * 70 / 29))
        for i in range(1, 25):
            t = math.pi * i / 24
            pts.append((-16 + 16 * math.cos(t), 70 + 16 * math.sin(t)))
        for i in range(1, 6):
            pts.append((-32, 70 - i * 2.4))
        # cumulative length
        L = [0]
        for a_, b_ in zip(pts, pts[1:]):
            L.append(L[-1] + math.dist(a_, b_))
        p.polyline(pts, w, b)
        hw = w / 2
        for i in range(len(pts) - 1):
            seg = int((L[i] + L[i + 1]) / 2 / stripe)
            if seg % 2 == 0:
                continue
            (x1, y1), (x2, y2) = pts[i], pts[i + 1]
            dx, dy = x2 - x1, y2 - y1; d = math.hypot(dx, dy) or 1
            nx, ny = -dy / d * hw, dx / d * hw
            sk = 0.35
            p.poly([(x1 - nx, y1 - ny), (x2 - nx + dx * sk, y2 - ny + dy * sk),
                    (x2 + nx + dx * 0.0, y2 + ny), (x1 + nx - dx * sk, y1 + ny - dy * sk)], a)
        p.polyline([(q[0] + w * 0.22, q[1]) for q in pts[:30]], w * 0.18, WHITE, alpha=0.35)


def holly(p, x, y, h, leaf="#1F7A4D", berry=RED, rot=0):
    with p.at(x, y, s=h / 100, rot=rot):
        for ang in (25, 155):
            with p.at(0, 0, rot=ang):
                pts = [(0, 0)]
                for k in range(1, 5):
                    pts.append((k * 12 - 6, 9))
                    pts.append((k * 12, 13))
                pts.append((54, 0))
                for k in range(4, 0, -1):
                    pts.append((k * 12, -13))
                    pts.append((k * 12 - 6, -9))
                p.poly(pts, leaf)
                p.line(4, 0, 48, 0, 1.6, light(leaf, 0.3))
        for (bx, by) in ((-7, 2), (7, 3), (0, -8)):
            p.circle(bx, by, 8.5, berry)
            p.circle(bx - 2.5, by + 2.5, 2.5, WHITE, alpha=0.7)


def snowflake(p, x, y, h, color=WHITE, lw=None, alpha=None):
    r = h / 2
    lw = lw if lw is not None else max(0.18, h * 0.07)
    for k in range(6):
        a = math.radians(90 + k * 60)
        ca, sa = math.cos(a), math.sin(a)
        p.line(x, y, x + r * ca, y + r * sa, lw, color, alpha=alpha)
        for f, bl in ((0.55, 0.32), (0.8, 0.2)):
            bx, by = x + r * f * ca, y + r * f * sa
            for s in (-1, 1):
                b = a + s * math.radians(45)
                p.line(bx, by, bx + r * bl * math.cos(b), by + r * bl * math.sin(b), lw * 0.85, color, alpha=alpha)


def gingerbread(p, x, y, h, body="#B86B34", icing=WHITE, buttons=(RED, "#2E8B57", RED), face=True, bow=None):
    with _u(p, x, y, h):
        pa = p.path()
        p.circle(0, 80, 17, body)
        p.rect(-15, 22, 30, 48, body, r=10)
        p.ellipse(-24, 56, 16, 8.5, body, rot=25)
        p.ellipse(24, 56, 16, 8.5, body, rot=-25)
        p.ellipse(-12, 14, 9, 16, body, rot=-18)
        p.ellipse(12, 14, 9, 16, body, rot=18)
        # icing squiggles on limbs
        for sx in (-1, 1):
            pts = [(sx * (30 + k * 1.4), 61 - k * 2.4 + (2 if k % 2 else -2) * 0.0) for k in range(5)]
            zig = [(sx * (31 + 0), 66), (sx * 33, 58), (sx * 35, 65), (sx * 37, 57)]
            p.polyline(zig, 2.2, icing)
            zig2 = [(sx * 9, 4), (sx * 14, 8), (sx * 12, 2), (sx * 18, 6)]
            p.polyline(zig2, 2.2, icing)
        if face:
            eyes(p, -6, 6, 84, 2.6, INK, True)
            smile(p, 0, 74, 7, icing, 2.2)
            p.circle(-10, 77, 2.8, CHEEK, alpha=0.8); p.circle(10, 77, 2.8, CHEEK, alpha=0.8)
        for i, bc in enumerate(buttons):
            p.circle(0, 56 - i * 11, 3.6, bc)
            p.circle(-1, 57 - i * 11, 1.0, WHITE, alpha=0.6)
        if bow:
            p.poly([(0, 66), (-10, 71), (-10, 61)], bow)
            p.poly([(0, 66), (10, 71), (10, 61)], bow)
            p.circle(0, 66, 2.8, dark(bow, 0.2))


def house(p, x, y, h, wall="#C97B4A", roof="#8C3B2E", snow=WHITE, window="#FFD36B", door="#7A2E2A",
          trim=WHITE, chimney=True, wreath=True, w_ratio=1.0, windows=2, icing=False, lights=None):
    with _u(p, x, y, h):
        w = 72 * w_ratio
        if chimney:
            p.rect(w * 0.18, 60, 11, 30, dark(wall, 0.2))
            p.rect(w * 0.18 - 2, 88, 15, 5, snow)
        p.rect(-w / 2, 0, w, 56, wall)
        p.rect(w / 2 - 10, 0, 10, 56, dark(wall, 0.12), alpha=0.6)
        p.poly([(-w / 2 - 8, 54), (0, 98), (w / 2 + 8, 54)], roof)
        # snow cap on roof
        n = 7
        # simpler: snow ribbon along roof eaves
        p.poly([(-w / 2 - 9, 53), (0, 99), (w / 2 + 9, 53), (w / 2 + 2, 53), (0, 88), (-w / 2 - 2, 53)], snow)
        for k in range(n):
            xx = -w / 2 - 6 + k * (w + 12) / (n - 1)
            p.circle(xx, 52, 3.6, snow)
        if icing:
            for k in range(9):
                xx = -w / 2 + 2 + k * (w - 4) / 8
                p.circle(xx, 3, 2.4, trim)
            p.polyline([(-w / 2 + 2, 44), (w / 2 - 2, 44)], 2.0, trim)
        dw = 16
        p.rect(-dw / 2, 0, dw, 28, door, r=2)
        p.circle(dw / 2 - 4, 13, 1.4, GOLD)
        if wreath:
            p.circle(0, 21, 5, "#2F7D4A"); p.circle(0, 21, 2.6, door); p.circle(0, 16.6, 1.6, RED)
        if windows:
            xs = [-w / 2 + 14, w / 2 - 14] if windows == 2 else [-w / 2 + 14]
            for wx in xs:
                p.circle(wx, 34, 12, window, alpha=0.22)
                p.rect(wx - 8, 26, 16, 16, window, r=1.5)
                p.line(wx, 26, wx, 42, 1.6, trim)
                p.line(wx - 8, 34, wx + 8, 34, 1.6, trim)
                p.rect(wx - 10, 24.5, 20, 2.4, trim)
        if lights:
            for k in range(9):
                t = k / 8
                lx, ly = -w / 2 - 4 + t * (w + 8), 54 + 3 - 3 * math.sin(t * math.pi * 4) * 0.4
                p.circle(lx, 50, 2.4, lights[k % len(lights)])


def snowman(p, x, y, h, scarf=RED, hat="#26303B", hat_band=RED, nose="#F28C28", arms="#6B4226",
            body=WHITE, shade="#D6E4F0", earmuffs=None, beanie=None, broom=False):
    with _u(p, x, y, h):
        p.circle(0, 22, 22, body); p.circle(6, 18, 18, shade, alpha=0.45); p.circle(0, 22, 0.01, body)
        p.circle(0, 54, 16, body); p.circle(5, 51, 12, shade, alpha=0.45)
        p.circle(0, 78, 13, body); p.circle(4, 76, 9, shade, alpha=0.4)
        p.polyline([(-14, 56), (-30, 66), (-36, 66)], 2.2, arms)
        p.line(-30, 66, -32, 73, 2.0, arms)
        p.polyline([(14, 56), (30, 66), (36, 64)], 2.2, arms)
        p.line(30, 66, 34, 72, 2.0, arms)
        for i in range(3):
            p.circle(0, 60 - i * 8 + (0 if i else 0), 2.2, INK)
        eyes(p, -4.5, 4.5, 81, 2.1, INK, False)
        p.poly([(0, 77), (13, 74), (0, 74.5)], nose)
        for k in range(5):
            a = math.radians(220 + k * 25)
            p.circle(7 * math.cos(a), 76 + 6 * math.sin(a) - 0.5, 1.0, INK)
        p.circle(-8, 75.5, 2.2, CHEEK, alpha=0.6); p.circle(8, 75.5, 2.2, CHEEK, alpha=0.6)
        # scarf
        p.rect(-15, 64, 30, 7, scarf, r=3.5)
        p.rect(4, 46, 8, 20, scarf, r=2)
        for k in range(3):
            p.line(5 + k * 2.6, 46, 5 + k * 2.6, 43, 1.0, scarf)
        p.rect(4, 58, 8, 2, dark(scarf, 0.2))
        if beanie:
            p.blob([(-13, 84), (-11, 96), (0, 101), (11, 96), (13, 84)], beanie)
            p.rect(-14, 83, 28, 5, light(beanie, 0.4), r=2.5)
            p.circle(0, 102, 4.5, WHITE)
        elif earmuffs:
            p.arc(0, 80, 14, 10, 170, 2.4, earmuffs)
            p.circle(-13, 80, 4.6, earmuffs); p.circle(13, 80, 4.6, earmuffs)
        else:
            p.rect(-15, 88, 30, 3, hat)
            p.rect(-10, 90, 20, 16, hat)
            p.rect(-10, 91, 20, 3.4, hat_band)
            p.circle(-6, 93, 2, "#2E8B57"); p.circle(-3.5, 94.5, 1.4, RED)
        if broom:
            p.line(32, 2, 36, 70, 2.4, "#8B5A2B")


def penguin(p, x, y, h, body="#24324A", belly=WHITE, beak="#F5A623", scarf=RED, hat=RED, hat_trim=WHITE):
    with _u(p, x, y, h):
        p.ellipse(-12, 3, 9, 4, beak); p.ellipse(12, 3, 9, 4, beak)
        p.ellipse(0, 38, 30, 36, body)
        p.ellipse(-27, 34, 7, 18, dark(body, 0.15), rot=-20)
        p.ellipse(27, 34, 7, 18, dark(body, 0.15), rot=20)
        p.ellipse(0, 32, 21, 28, belly)
        p.circle(0, 66, 22, body)
        p.blob([(-15, 70), (-8, 76), (0, 72), (8, 76), (15, 70), (16, 60), (0, 52), (-16, 60)], belly)
        eyes(p, -7, 7, 67, 3.0)
        p.poly([(-4.5, 61), (4.5, 61), (0, 55)], beak)
        p.circle(-11.5, 60, 3, CHEEK, alpha=0.7); p.circle(11.5, 60, 3, CHEEK, alpha=0.7)
        p.rect(-20, 44, 40, 8, scarf, r=4)
        p.rect(8, 26, 9, 22, scarf, r=2)
        for k in range(4):
            p.rect(-18 + k * 10, 44, 4, 8, light(scarf, 0.5), alpha=0.6)
        if hat:
            hp = p.path(); hp.moveTo(-20, 78); hp.curveTo(-16, 100, 10, 104, 28, 92)
            hp.lineTo(20, 78); hp.close(); p.fillp(hp, hat)
            p.rect(-22, 74, 44, 8, hat_trim, r=4)
            p.circle(29, 91, 6, hat_trim)


def reindeer_head(p, x, y, h, fur="#9C6B43", muzzle="#E8C9A6", nose=RED, antler="#5C3A21", scarf=None, bells=False):
    with _u(p, x, y, h):
        for s in (-1, 1):
            ant = [(s * 10, 72), (s * 18, 86), (s * 22, 98)]
            p.polyline(ant, 4.2, antler)
            p.polyline([(s * 17, 84), (s * 28, 90), (s * 34, 88)], 3.6, antler)
            p.polyline([(s * 20, 92), (s * 13, 100)], 3.2, antler)
            p.polyline([(s * 27, 89), (s * 33, 97)], 3.0, antler)
            p.ellipse(s * 26, 66, 11, 5.5, fur, rot=s * 25)
            p.ellipse(s * 26, 66, 6, 2.6, muzzle, rot=s * 25)
        p.blob([(-20, 70), (0, 78), (20, 70), (18, 46), (12, 30), (0, 26), (-12, 30), (-18, 46)], fur)
        p.ellipse(0, 36, 14, 12, muzzle)
        p.circle(0, 44, 7.5, nose); p.circle(-2.4, 46.5, 2.2, WHITE, alpha=0.7)
        eyes(p, -8, 8, 58, 3.0)
        smile(p, 0, 30, 5, INK, 1.6)
        p.circle(-14, 48, 3, CHEEK, alpha=0.6); p.circle(14, 48, 3, CHEEK, alpha=0.6)
        if scarf:
            p.rect(-17, 18, 34, 9, scarf, r=4.5)
        if bells:
            for bx in (-8, 0, 8):
                p.circle(bx, 16, 3.6, GOLD)


def bear(p, x, y, h, fur="#B07A4F", muzzle="#E9C9A3", hat=RED, gift_col="#2E8B57", ribbon=GOLD, scarf=None):
    with _u(p, x, y, h):
        p.ellipse(-16, 8, 12, 9, fur); p.ellipse(16, 8, 12, 9, fur)
        p.ellipse(-16, 7, 6, 5, muzzle); p.ellipse(16, 7, 6, 5, muzzle)
        p.ellipse(0, 28, 25, 26, fur)
        p.ellipse(0, 26, 15, 17, muzzle, alpha=0.6)
        p.circle(-19, 79, 9, fur); p.circle(19, 79, 9, fur)
        p.circle(-19, 79, 4.8, muzzle); p.circle(19, 79, 4.8, muzzle)
        p.circle(0, 64, 21, fur)
        p.ellipse(0, 57, 10, 7.5, muzzle)
        p.ellipse(0, 60, 3.6, 2.6, INK)
        smile(p, 0, 51, 4, INK, 1.5)
        eyes(p, -8, 8, 67, 2.6)
        p.circle(-13, 59, 3, CHEEK, alpha=0.6); p.circle(13, 59, 3, CHEEK, alpha=0.6)
        if scarf:
            p.rect(-17, 42, 34, 7, scarf, r=3.5)
        if hat:
            hp = p.path(); hp.moveTo(-20, 77); hp.curveTo(-14, 96, 10, 104, 30, 96)
            hp.lineTo(19, 78); hp.close(); p.fillp(hp, hat)
            p.rect(-21, 74, 42, 8, WHITE, r=4)
            p.circle(31, 95, 6, WHITE)
        if gift_col:
            gift(p, 0, 12, 30, 1.0, gift_col, ribbon)
        p.ellipse(-17, 30, 7, 10, fur, rot=-35); p.ellipse(17, 30, 7, 10, fur, rot=35)


def santa(p, x, y, h, suit=RED, trim=WHITE, belt=INK, buckle=GOLD, body=True, sack=None):
    with _u(p, x, y, h):
        if body:
            p.rect(-20, 0, 15, 10, INK, r=3); p.rect(5, 0, 15, 10, INK, r=3)
            p.blob([(-26, 8), (-30, 30), (-22, 50), (0, 56), (22, 50), (30, 30), (26, 8)], suit)
            p.rect(-27, 6, 54, 7, trim, r=3.5)
            p.rect(-27, 24, 54, 7, belt)
            p.rect(-6, 23, 12, 9, buckle, r=1.2); p.rect(-3, 25.5, 6, 4, belt)
            p.rect(-3, 31, 6, 18, trim, r=2.5)
            p.ellipse(-30, 36, 7, 13, suit, rot=-25); p.ellipse(30, 36, 7, 13, suit, rot=25)
            p.circle(-33, 25, 5, INK); p.circle(33, 25, 5, INK)
            oy = 0
        else:
            oy = -40
        with p.at(0, oy):
            p.circle(0, 70, 15, SKIN)
            beard = [(-17, 70), (-20, 60), (-15, 50), (-8, 46), (0, 44), (8, 46), (15, 50), (20, 60), (17, 70), (8, 64), (-8, 64)]
            p.blob(beard, trim)
            p.ellipse(-6, 64, 7, 3.6, trim, rot=10); p.ellipse(6, 64, 7, 3.6, trim, rot=-10)
            p.circle(0, 67, 3.2, "#F2A88B")
            eyes(p, -5.5, 5.5, 72, 2.0, INK, False)
            p.arc(-5.5, 74.5, 3, 40, 140, 1.2, INK); p.arc(5.5, 74.5, 3, 40, 140, 1.2, INK)
            p.circle(-10, 67, 2.6, CHEEK, alpha=0.7); p.circle(10, 67, 2.6, CHEEK, alpha=0.7)
            hp = p.path(); hp.moveTo(-16, 77); hp.curveTo(-12, 96, 12, 102, 28, 90)
            hp.lineTo(16, 77); hp.close(); p.fillp(hp, suit)
            p.rect(-18, 74, 36, 7, trim, r=3.5)
            p.circle(29, 89, 5.5, trim)
        if sack:
            p.blob([(28, 10), (46, 14), (52, 34), (44, 50), (34, 46), (30, 30)], sack)


def nutcracker(p, x, y, h, coat=RED, trousers="#1F3A73", hat=INK, gold=GOLD, plume=WHITE, face=SKIN):
    with _u(p, x, y, h):
        # boots / legs
        p.rect(-12, 0, 10, 6, INK, r=2); p.rect(2, 0, 10, 6, INK, r=2)
        p.rect(-11, 4, 8, 22, trousers); p.rect(3, 4, 8, 22, trousers)
        p.rect(-11, 4, 8, 8, INK); p.rect(3, 4, 8, 8, INK)
        # coat
        p.rect(-14, 24, 28, 30, coat, r=3)
        p.rect(-14, 24, 28, 5, gold)
        p.rect(-2, 29, 4, 25, light(coat, 0.15))
        for k in range(3):
            p.circle(-6, 34 + k * 7, 1.5, gold); p.circle(6, 34 + k * 7, 1.5, gold)
        p.rect(-17, 52, 34, 4, gold, r=2)  # epaulettes
        p.rect(-20, 30, 6, 24, coat, r=3); p.rect(14, 30, 6, 24, coat, r=3)
        p.rect(-20, 30, 6, 3, gold); p.rect(14, 30, 6, 3, gold)
        p.circle(-17, 28, 3.2, WHITE); p.circle(17, 28, 3.2, WHITE)
        # head
        p.rect(-11, 56, 22, 20, face, r=4)
        p.rect(-11, 56, 22, 7, WHITE, r=3)
        p.rect(-7, 61, 14, 2.2, INK)  # jaw line
        p.blob([(-9, 64), (-4, 66), (0, 64.5), (4, 66), (9, 64), (4, 63), (0, 63.5), (-4, 63)], WHITE)
        p.circle(0, 67, 2.2, "#F2A88B")
        eyes(p, -5, 5, 70, 1.7, INK, False)
        p.line(-7.5, 73, -2.5, 72.4, 1.2, INK); p.line(7.5, 73, 2.5, 72.4, 1.2, INK)
        p.circle(-8, 66, 2, CHEEK, alpha=0.7); p.circle(8, 66, 2, CHEEK, alpha=0.7)
        p.rect(-13, 60, 3, 14, WHITE, r=1.5); p.rect(10, 60, 3, 14, WHITE, r=1.5)
        # hat
        p.rect(-12, 75, 24, 20, hat, r=2)
        p.rect(-12, 75, 24, 4, gold)
        p.rect(-12, 89, 24, 1.8, gold)
        p.star(0, 84, 3.8, 1.8, 5, gold)
        p.ellipse(8, 99, 3, 6, plume, rot=-15)


def train_engine(p, x, y, h, body=RED, cab="#1F5E3B", trim=GOLD, wheel="#2B2B2B", smoke=True, flip=False):
    with _u(p, x, y, h, flip=flip):
        # facing right
        p.rect(-46, 14, 92, 6, dark(body, 0.35))
        p.rect(-46, 20, 34, 52, cab, r=2)
        p.rect(-50, 70, 42, 6, dark(cab, 0.3), r=1)
        p.rect(-40, 44, 22, 18, "#FFE9A6", r=2)
        p.line(-29, 44, -29, 62, 1.6, cab)
        p.rect(-12, 20, 50, 34, body, r=3)
        p.rect(-12, 30, 50, 3, trim); p.rect(-12, 44, 50, 3, trim)
        p.circle(40, 37, 17, dark(body, 0.15)); p.circle(40, 37, 13, light(body, 0.05))
        p.circle(40, 37, 6, trim)
        p.rect(18, 54, 10, 8, trim, r=1.5)
        p.poly([(-2, 54), (10, 54), (13, 76), (-5, 76)], INK)
        p.rect(-6, 74, 20, 5, dark(INK, 0), r=1)
        p.poly([(46, 14), (58, 2), (46, 2)], dark(body, 0.3))
        for wx, r in ((-32, 12), (-6, 10), (20, 10)):
            p.circle(wx, 12, r, wheel); p.circle(wx, 12, r * 0.55, trim); p.circle(wx, 12, r * 0.22, wheel)
        p.line(-32, 12, 20, 12, 2.6, light(wheel, 0.4))
        if smoke:
            for i, (sx, sy, r) in enumerate(((6, 86, 7), (14, 96, 9), (26, 104, 11))):
                p.circle(sx, sy, r, WHITE, alpha=0.9)


def train_car(p, x, y, h, body="#1F5E3B", trim=GOLD, wheel="#2B2B2B", cargo="gifts", cargo_cols=(RED, GOLD, "#4FA3D9")):
    with _u(p, x, y, h):
        p.rect(-40, 14, 80, 6, dark(body, 0.35))
        if cargo == "gifts":
            gift(p, -20, 42, 28, 0.8, cargo_cols[0], cargo_cols[1])
            gift(p, 4, 42, 38, 0.9, cargo_cols[2], WHITE)
            gift(p, 25, 42, 22, 0.8, cargo_cols[1], cargo_cols[0])
        elif cargo == "tree":
            tree(p, 0, 40, 62, deco=True, star=trim)
        elif cargo == "candy":
            for i, cc in enumerate(cargo_cols):
                p.circle(-22 + i * 22, 48, 10, cc); p.circle(-22 + i * 22, 48, 4, WHITE, alpha=0.6)
        p.rect(-38, 20, 76, 26, body, r=3)
        p.rect(-38, 40, 76, 4, trim)
        p.rect(-32, 24, 64, 12, light(body, 0.12), r=2)
        for wx in (-24, 24):
            p.circle(wx, 12, 10, wheel); p.circle(wx, 12, 5.5, trim); p.circle(wx, 12, 2.2, wheel)
        p.rect(-46, 22, 8, 4, INK); p.rect(38, 22, 8, 4, INK)


def cupcake(p, x, y, h, wrapper="#E8798F", frosting="#FFF4F0", cherry=RED, sprinkles=("#4FA3D9", GOLD, "#2E8B57", RED)):
    with _u(p, x, y, h):
        p.poly([(-30, 46), (30, 46), (22, 0), (-22, 0)], wrapper)
        for k in range(7):
            xx = -24 + k * 8
            p.poly([(xx, 46), (xx + 3.4, 46), (xx * 0.73 + 2.4, 0), (xx * 0.73, 0)], dark(wrapper, 0.15), alpha=0.6)
        p.blob([(-34, 48), (-30, 60), (-22, 64), (-26, 72), (-14, 80), (-12, 88), (0, 96), (12, 88), (14, 80),
                (26, 72), (22, 64), (30, 60), (34, 48), (0, 44)], frosting)
        p.blob([(-20, 64), (-6, 68), (10, 66), (20, 64)], light(frosting, 0.4), alpha=0.6)
        p.arc(-8, 60, 18, 10, 80, 2, dark(frosting, 0.08))
        p.circle(2, 98, 7, cherry); p.circle(0, 100, 2, WHITE, alpha=0.7)
        p.arc(8, 108, 8, 180, 250, 1.6, "#2E7D32")
        for i in range(10):
            sx, sy = -24 + (i * 37) % 48, 52 + (i * 23) % 36
            with p.at(sx, sy, rot=(i * 57) % 180):
                p.rect(-3, -1, 6, 2, sprinkles[i % len(sprinkles)], r=1)


def cookie_star(p, x, y, h, dough="#D9A066", icing=WHITE, dots=RED):
    with _u(p, x, y, h):
        p.star(0, 50, 50, 26, 5, dough, round_=0.25)
        p.star(0, 50, 40, 20, 5, icing, round_=0.25)
        p.star(0, 50, 34, 17, 5, dough, round_=0.25)
        p.circle(0, 50, 5, dots)


def pudding(p, x, y, h, cake="#5B2E1A", icing="#FFF8EC", leaf="#1F7A4D", berry=RED, plate=WHITE):
    with _u(p, x, y, h):
        p.ellipse(0, 4, 46, 6, plate); p.ellipse(0, 5, 38, 4, dark(plate, 0.06))
        pa = p.path(); pa.moveTo(-38, 6); pa.curveTo(-40, 50, 40, 50, 38, 6); pa.close(); p.fillp(pa, cake)
        for i in range(12):
            p.circle(-28 + (i * 19) % 56, 10 + (i * 13) % 26, 1.8, dark(cake, 0.35))
        p.blob([(-30, 30), (-24, 22), (-18, 28), (-10, 20), (-2, 27), (8, 19), (16, 27), (24, 21), (30, 30), (22, 40), (0, 44), (-22, 40)], icing)
        holly(p, 0, 44, 22, leaf, berry)


def yule_log(p, x, y, h, bark="#5A3420", inner="#E8C9A0", snow=WHITE):
    with _u(p, x, y, h):
        p.rect(-46, 0, 80, 44, bark, r=6)
        for k in range(5):
            p.polyline([(-40 + k * 15, 6), (-36 + k * 15, 22), (-41 + k * 15, 38)], 1.8, dark(bark, 0.3))
        p.ellipse(34, 22, 12, 22, inner)
        for r in (16, 11, 6):
            p.ellipse(34, 22, r * 0.55, r, dark(inner, 0.12), alpha=0.0)
        p.arc(34, 22, 6, 0, 330, 1.4, dark(inner, 0.25))
        p.arc(34, 22, 12, 0, 330, 1.4, dark(inner, 0.25))
        p.blob([(-46, 40), (-30, 50), (-10, 46), (10, 51), (30, 46), (34, 40), (0, 38)], snow)
        holly(p, -14, 48, 20)


def lollipop(p, x, y, h, a=RED, b=WHITE, stick="#F5EDE0"):
    with _u(p, x, y, h):
        p.rect(-2.5, 0, 5, 60, stick, r=2)
        p.circle(0, 72, 26, b)
        pts = []
        for i in range(120):
            t = i / 119 * math.pi * 6
            r = 2 + 22 * i / 119
            pts.append((r * math.cos(t), 72 + r * math.sin(t)))
        p.polyline(pts, 6.5, a)
        p.ellipse(-9, 82, 5, 8, WHITE, alpha=0.45, rot=40)


def wrapped_candy(p, x, y, h, color=RED, stripe=WHITE, rot=0):
    with p.at(x, y, s=h / 100, rot=rot):
        p.poly([(-24, 0), (-46, 16), (-46, -16)], dark(color, 0.1))
        p.poly([(24, 0), (46, 16), (46, -16)], dark(color, 0.1))
        p.ellipse(0, 0, 27, 20, color)
        with p.clip(p.ellipse(0, 0, 27, 20, color)):
            for k in range(-4, 5):
                p.poly([(k * 12, -22), (k * 12 + 5, -22), (k * 12 + 15, 22), (k * 12 + 10, 22)], stripe, alpha=0.85)
        p.ellipse(-8, 8, 8, 4, WHITE, alpha=0.4)


def candy_jar(p, x, y, h, glass="#DDF0F5", lid=RED, candies=(RED, "#2E8B57", GOLD, "#E8798F", "#4FA3D9"), label=None):
    with _u(p, x, y, h):
        p.rect(-30, 0, 60, 74, glass, r=14, alpha=0.85)
        for i in range(16):
            cx, cy = -20 + (i % 4) * 13.5 + (6 if (i // 4) % 2 else 0), 10 + (i // 4) * 13
            if cx > 22:
                cx -= 40
            p.circle(cx, cy, 6.2, candies[i % len(candies)])
            p.circle(cx - 2, cy + 2, 1.6, WHITE, alpha=0.7)
        p.rect(-30, 0, 60, 74, WHITE, r=14, alpha=0.18)
        p.rect(-21, 10, 6, 56, WHITE, r=3, alpha=0.45)
        p.rect(-24, 72, 48, 8, light(glass, 0.3), r=3)
        p.rect(-27, 78, 54, 12, lid, r=4)
        p.circle(0, 94, 5, dark(lid, 0.1))


def rocking_horse(p, x, y, h, body="#F2E6D0", mane="#C8102E", saddle="#1F5E3B", rocker="#8B5A2B"):
    with _u(p, x, y, h):
        p.arc(0, 52, 56, 215, 325, 6, rocker)
        for lx, ang in ((-20, -14), (20, 14)):
            with p.at(lx, 20, rot=ang):
                p.rect(-4.5, -4, 9, 30, dark(body, 0.15), r=3.5)
        for lx, ang in ((-14, -8), (14, 8)):
            with p.at(lx, 20, rot=ang):
                p.rect(-4.5, -4, 9, 30, body, r=3.5)
        p.ellipse(0, 50, 30, 14, body)
        p.rect(-12, 52, 22, 13, saddle, r=4)
        p.rect(-3, 40, 4, 12, GOLD)
        p.poly([(18, 56), (30, 82), (40, 80), (30, 52)], body)
        p.blob([(28, 78), (34, 92), (48, 92), (54, 84), (48, 78), (36, 76)], body)
        p.ellipse(32, 92, 3, 6, body, rot=-20)
        eyes(p, 40, 40, 86, 2.0, INK, False)
        p.circle(52, 84, 1.3, INK)
        p.blob([(30, 94), (24, 84), (20, 68), (18, 56), (24, 64), (28, 78)], mane)
        p.ellipse(-32, 48, 9, 4, mane, rot=30)
        p.ellipse(-34, 42, 9, 4, mane, rot=60)
        p.line(36, 80, 18, 60, 1.6, GOLD)


def drum(p, x, y, h, body=RED, rim=WHITE, cord=GOLD):
    with _u(p, x, y, h):
        p.rect(-34, 6, 68, 50, body)
        p.ellipse(0, 6, 34, 9, dark(body, 0.2))
        p.rect(-34, 6, 68, 6, rim)
        p.rect(-34, 50, 68, 6, rim)
        for k in range(5):
            x0 = -34 + k * 17
            p.polyline([(x0, 12), (x0 + 8.5, 50), (x0 + 17, 12)], 2.0, cord)
        p.ellipse(0, 56, 34, 9, light(rim, 0.0))
        p.ellipse(0, 56, 30, 7, "#F3EDE3")
        p.line(-20, 70, 6, 58, 3, "#C9A27A"); p.circle(-20, 70, 4, "#F3EDE3")
        p.line(24, 74, 4, 60, 3, "#C9A27A"); p.circle(24, 74, 4, "#F3EDE3")


def blocks(p, x, y, h, cols=(RED, "#2E8B57", "#4FA3D9"), letters="JOY", ink=WHITE):
    with _u(p, x, y, h):
        pos = [(0, 40), (-22, 0), (22, 0)]
        for (bx, by), cc, ch in zip(pos, cols, letters):
            p.rect(bx - 19, by, 38, 38, cc, r=3)
            p.rect(bx - 19, by, 38, 38, WHITE, r=3, alpha=0.0)
            p.rect(bx - 15, by + 4, 30, 30, light(cc, 0.15), r=2)
            p.text(bx, by + 9, ch, "round", 24, ink)


def stocking(p, x, y, h, body=RED, cuff=WHITE, heel=GOLD, pattern=None):
    with _u(p, x, y, h):
        pa = p.path(); pa.moveTo(-16, 86); pa.lineTo(14, 86); pa.lineTo(14, 36)
        pa.curveTo(14, 26, 40, 30, 40, 14); pa.curveTo(40, 2, 28, 0, 18, 0)
        pa.lineTo(-4, 0); pa.curveTo(-14, 0, -16, 8, -16, 18); pa.close()
        p.fillp(pa, body)
        with p.clip(pa):
            if pattern == "stripes":
                for k in range(8):
                    p.rect(-20, 8 + k * 12, 70, 5, WHITE, alpha=0.8)
            p.circle(36, 6, 13, heel); p.circle(-16, 4, 12, heel)
        p.rect(-20, 80, 38, 16, cuff, r=4)
        p.arc(-12, 102, 4, -20, 200, 1.6, GOLD)


def bell(p, x, y, h, color=GOLD, bow=RED):
    with _u(p, x, y, h):
        pa = p.path(); pa.moveTo(-32, 14); pa.curveTo(-24, 22, -24, 40, -22, 56)
        pa.curveTo(-18, 80, 18, 80, 22, 56); pa.curveTo(24, 40, 24, 22, 32, 14); pa.close()
        p.fillp(pa, color)
        p.rect(-33, 10, 66, 6, dark(color, 0.15), r=3)
        p.circle(0, 8, 7, dark(color, 0.25))
        p.ellipse(-10, 50, 4, 14, WHITE, alpha=0.4, rot=-8)
        if bow:
            p.ellipse(-12, 82, 12, 7, bow, rot=20); p.ellipse(12, 82, 12, 7, bow, rot=-20)
            p.circle(0, 80, 5, dark(bow, 0.1))


def mug(p, x, y, h, color=RED, cocoa="#6B3E26", marsh=WHITE, pattern_col=WHITE):
    with _u(p, x, y, h):
        p.arc(34, 30, 14, -90, 90, 7, color)
        p.rect(-30, 0, 62, 60, color, r=8)
        p.ellipse(1, 58, 30, 6, cocoa)
        for mx, my in ((-12, 60), (2, 62), (14, 59)):
            p.rect(mx - 5, my - 2, 10, 9, marsh, r=2)
        for k in range(3):
            p.sparkle(-14 + k * 14, 30, 6, pattern_col)
        for k in range(3):
            xx = -10 + k * 10
            p.polyline([(xx, 74), (xx + 4, 82), (xx - 2, 90), (xx + 2, 98)], 2.2, WHITE, alpha=0.7)


def wreath(p, x, y, h, green="#1F7A4D", bow=RED, berries=RED):
    with _u(p, x, y, h):
        cx, cy, R = 0, 50, 36
        for k in range(28):
            a = math.radians(k * 360 / 28)
            g = [green, dark(green, 0.2), light(green, 0.15)][k % 3]
            p.ellipse(cx + R * math.cos(a), cy + R * math.sin(a), 12, 6, g, rot=k * 360 / 28 + 60)
        for k in range(8):
            a = math.radians(k * 45 + 20)
            p.circle(cx + R * math.cos(a), cy + R * math.sin(a), 3.4, berries)
        p.ellipse(-11, 18, 12, 7, bow, rot=20); p.ellipse(11, 18, 12, 7, bow, rot=-20)
        p.poly([(-3, 14), (-12, -2), (-6, -2), (0, 12)], bow)
        p.poly([(3, 14), (12, -2), (6, -2), (0, 12)], bow)
        p.circle(0, 16, 5, dark(bow, 0.15))


def crescent(p, x, y, r, color, dx=0.42, dy=0.25, k=0.86):
    """true crescent shape (no background-coloured cut-out disc)"""
    cx2, cy2, r2 = x + r * dx, y + r * dy, r * k
    th0 = math.atan2(-(cy2 - y), -(cx2 - x))
    outer, inner = [], []
    for i in range(241):
        a = th0 - math.pi + 2 * math.pi * i / 240
        px, py = x + r * math.cos(a), y + r * math.sin(a)
        if math.hypot(px - cx2, py - cy2) > r2:
            outer.append((px, py))
        qx, qy = cx2 + r2 * math.cos(a), cy2 + r2 * math.sin(a)
        if math.hypot(qx - x, qy - y) < r:
            inner.append((qx, qy))
    if math.dist(outer[-1], inner[-1]) < math.dist(outer[-1], inner[0]):
        inner = inner[::-1]
    p.poly(outer + inner, color)


def moon(p, x, y, r, color="#FFF2C2", bg=None):
    p.circle(x, y, r * 1.6, color, alpha=0.08)
    p.circle(x, y, r * 1.25, color, alpha=0.12)
    crescent(p, x, y, r, color)


def sleigh_silhouette(p, x, y, h, color="#0E1233", deer=4):
    """flying sleigh + reindeer going right, silhouette (unit length ~ 100 + deer*28 wide)"""
    with _u(p, x, y, h):
        # sleigh
        pa = p.path(); pa.moveTo(-50, 30); pa.lineTo(-48, 62); pa.lineTo(-38, 62); pa.lineTo(-34, 44)
        pa.lineTo(-6, 44); pa.curveTo(0, 44, 2, 54, 8, 54); pa.lineTo(6, 30); pa.close()
        p.fillp(pa, color)
        p.polyline([(-54, 24), (-50, 20), (8, 20), (14, 26)], 2.6, color)
        p.line(-40, 20, -40, 30, 2.2, color); p.line(-4, 20, -4, 30, 2.2, color)
        p.blob([(-34, 44), (-30, 60), (-18, 64), (-8, 56), (-14, 44)], color)  # santa+sack
        p.circle(-26, 66, 5.2, color)
        for i in range(deer):
            dx = 32 + i * 30
            p.line(8 + (dx - 32) if i else 8, 40, dx - 10, 40, 0.9, color)
            p.blob([(dx - 12, 40), (dx - 4, 46), (dx + 8, 46), (dx + 12, 42), (dx + 4, 36), (dx - 8, 36)], color)
            p.polyline([(dx - 8, 38), (dx - 16, 30), (dx - 22, 32)], 2.0, color)
            p.polyline([(dx - 6, 38), (dx - 12, 28)], 2.0, color)
            p.polyline([(dx + 6, 38), (dx + 14, 30), (dx + 20, 32)], 2.0, color)
            p.polyline([(dx + 8, 38), (dx + 4, 28)], 2.0, color)
            p.polyline([(dx + 10, 44), (dx + 14, 52), (dx + 16, 54)], 2.6, color)
            p.ellipse(dx + 18, 54, 4.5, 3, color)
            p.polyline([(dx + 15, 57), (dx + 13, 63), (dx + 10, 65)], 1.2, color)
            p.polyline([(dx + 14, 61), (dx + 17, 64)], 1.0, color)


def pine(p, x, y, h, color="#1F5E3B", snow=None, trunk=None):
    with _u(p, x, y, h):
        if trunk:
            p.rect(-4, 0, 8, 10, trunk)
        tiers = [(8, 44, 50), (30, 36, 72), (52, 26, 96)]
        for yb, hw, yt in tiers:
            p.poly([(-hw, yb), (hw, yb), (0, yt)], color)
            if snow:
                p.poly([(-hw * 0.55, yb + (yt - yb) * 0.45), (0, yt), (hw * 0.55, yb + (yt - yb) * 0.45),
                        (hw * 0.25, yb + (yt - yb) * 0.40), (0, yb + (yt - yb) * 0.48), (-hw * 0.25, yb + (yt - yb) * 0.40)], snow)


def bow(p, x, y, h, color=RED):
    with _u(p, x, y, h):
        p.ellipse(-22, 60, 24, 14, color, rot=18); p.ellipse(22, 60, 24, 14, color, rot=-18)
        p.ellipse(-22, 60, 12, 6, dark(color, 0.25), rot=18); p.ellipse(22, 60, 12, 6, dark(color, 0.25), rot=-18)
        p.poly([(-5, 54), (-24, 4), (-14, 8), (-8, 0), (0, 50)], dark(color, 0.08))
        p.poly([(5, 54), (24, 4), (14, 8), (8, 0), (0, 50)], dark(color, 0.08))
        p.circle(0, 58, 9, light(color, 0.05))


def mitten(p, x, y, h, color=RED, cuff=WHITE, rot=0):
    with p.at(x, y, s=h / 100, rot=rot):
        p.blob([(-20, 20), (-24, 50), (-18, 76), (0, 86), (18, 76), (22, 50), (20, 20)], color)
        p.ellipse(-24, 52, 8, 14, color, rot=30)
        p.rect(-24, 0, 48, 22, cuff, r=6)
        for k in range(3):
            p.heart(-10 + k * 10, 52, 6, cuff)


def deer_figure(p, x, y, h, body="#A8724A", belly="#EBD3B3", antler="#6B4226", nose="#2B1B17", flip=False, scarf=None):
    """standing side-view reindeer, facing right"""
    with _u(p, x, y, h, flip=flip):
        for lx in (-22, -12, 14, 24):
            p.rect(lx - 3, 0, 6, 34, dark(body, 0.12 if lx in (-12, 24) else 0), r=2.5)
            p.rect(lx - 3.4, 0, 6.8, 4, INK, r=1.5)
        p.ellipse(0, 40, 32, 16, body)
        p.ellipse(2, 34, 22, 8, belly, alpha=0.8)
        p.ellipse(-31, 46, 5, 3.5, belly, rot=30)
        p.poly([(20, 44), (30, 70), (42, 66), (34, 40)], body)
        p.blob([(30, 66), (36, 76), (52, 76), (58, 70), (52, 64), (38, 62)], body)
        p.circle(58, 70, 3.4, nose)
        p.circle(44, 72, 1.8, INK)
        p.ellipse(32, 76, 6, 2.6, body, rot=30)
        p.polyline([(38, 76), (36, 88), (30, 96)], 2.6, antler)
        p.polyline([(36, 86), (44, 94)], 2.2, antler)
        p.polyline([(34, 92), (26, 92)], 2.0, antler)
        p.polyline([(42, 76), (46, 88), (52, 94)], 2.6, antler)
        p.polyline([(46, 88), (40, 94)], 2.0, antler)
        if scarf:
            p.rect(24, 56, 16, 6, scarf, r=3)
            p.rect(26, 44, 5, 14, scarf, r=2)
