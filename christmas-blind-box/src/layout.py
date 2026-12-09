"""Places one design onto the flat template (no cut / fold lines are ever drawn)."""
import math
import random

import geom as G
import motifs as M
from pen import col, mix, dark, light

BRAND = "Merry Mystery"


# ------------------------------------------------------------------ patterns
def pattern(p, x, y, w, h, kind, c1, c2, c3=None, seed=1):
    p.rect(x, y, w, h, c1)
    rnd = random.Random(seed)
    with p.clip_rect(x, y, w, h):
        if kind == "dots":
            s = 6.0
            for i in range(int(w / s) + 2):
                for j in range(int(h / s) + 2):
                    p.circle(x + i * s + (s / 2 if j % 2 else 0), y + j * s, 0.9, c2)
        elif kind == "stripes":
            for i in range(-int(h / 5) - 2, int(w / 5) + 2):
                x0 = x + i * 7
                p.poly([(x0, y), (x0 + 3.5, y), (x0 + 3.5 + h, y + h), (x0 + h, y + h)], c2)
        elif kind == "snow":
            for i in range(int(w * h / 55)):
                M.snowflake(p, x + rnd.uniform(0, w), y + rnd.uniform(0, h), rnd.uniform(2.2, 4.2), c2, alpha=0.9)
        elif kind == "stars":
            for i in range(int(w * h / 45)):
                p.star(x + rnd.uniform(0, w), y + rnd.uniform(0, h), rnd.uniform(0.8, 1.8), None, 5, c2,
                       rot=rnd.uniform(0, 72))
        elif kind == "check":
            s = 5.0
            for i in range(int(w / s) + 1):
                p.rect(x + i * s, y, s / 2, h, c2, alpha=0.45)
            for j in range(int(h / s) + 1):
                p.rect(x, y + j * s, w, s / 2, c2, alpha=0.45)
        elif kind == "argyle":
            s = 6.0
            for i in range(int(w / s) + 2):
                for j in range(int(h / (s * 0.7)) + 2):
                    cx, cy = x + i * s + (s / 2 if j % 2 else 0), y + j * s * 0.7
                    p.poly([(cx, cy - s * 0.7), (cx + s / 2, cy), (cx, cy + s * 0.7), (cx - s / 2, cy)],
                           c2 if (i + j) % 2 else (c3 or c2), alpha=0.35)
        elif kind == "candy":
            for i in range(-int(h / 4) - 2, int(w / 4) + 2):
                x0 = x + i * 8
                p.poly([(x0, y), (x0 + 4, y), (x0 + 4 + h * 0.8, y + h), (x0 + h * 0.8, y + h)], c2)
                if c3:
                    p.poly([(x0 + 4.6, y), (x0 + 5.4, y), (x0 + 5.4 + h * 0.8, y + h), (x0 + 4.6 + h * 0.8, y + h)], c3)
        elif kind == "holly":
            for i in range(int(w / 12) + 2):
                for j in range(int(h / 12) + 2):
                    M.holly(p, x + i * 12 + (6 if j % 2 else 0), y + j * 12, 6, c2, c3 or M.RED)
        elif kind == "deco":
            s = 8.0
            for i in range(int(w / s) + 2):
                for j in range(int(h / s) + 2):
                    cx, cy = x + i * s, y + j * s
                    p.arc(cx, cy, s / 2, 0, 180, 0.35, c2)
                    p.arc(cx, cy, s / 4, 0, 180, 0.35, c2)
        elif kind == "plain":
            pass


def fill_region(p, r, d, seed=1, kind=None, c=None):
    kind = kind or d["pattern"][0]
    c1, c2 = d["pattern"][1], d["pattern"][2]
    c3 = d["pattern"][3] if len(d["pattern"]) > 3 else None
    pattern(p, r[0], r[1], r[2], r[3], kind, c1, c2, c3, seed)


# ---------------------------------------------------------------- branding
def header(p, d, cx, top):
    pal = d["pal"]
    p.text(cx, top - 5.4, BRAND, "script", 7.0, pal["hdr"])
    p.text(cx, top - 10.2, "CHRISTMAS  BLIND  BOX", "sanssemi", 1.5, pal["hdr2"], tracking=0.28)


def plaque(p, d, x, y, w, h):
    pal = d["pal"]
    p.rect(x - 0.9, y - 0.9, w + 1.8, h + 1.8, pal["frame"], r=2.6)
    p.rect(x, y, w, h, pal["plaque"], r=2.0)
    for sx in (x + 2.6, x + w - 2.6):
        p.star(sx, y + h - 2.6, 1.1, 0.45, 5, pal["frame"])
    p.fit_text(x + w / 2, y + h - 6.6, d["title"].upper() if d.get("caps", True) else d["title"], "title",
               4.3, pal["ptext"], w - 9)
    p.text(x + w / 2, y + 2.3, "CHRISTMAS  COLLECTION", "sansmed", 1.55, pal["psub"], tracking=0.18)


def card(p, d, x, y, w, h, r=2.5):
    pal = d["pal"]
    p.rect(x - 0.7, y - 0.7, w + 1.4, h + 1.4, pal["frame"], r=r + 0.6)
    p.rect(x, y, w, h, pal["card"], r=r)


def front_panel(p, d):
    pal = d["pal"]
    d["front"](p)                       # design illustration (0..60 x 0..80 local)
    if d.get("hdr_band"):
        p.rect(0, 66.5, 60, 14, d["hdr_band"], alpha=d.get("hdr_band_alpha", 1))
    header(p, d, 30, 77.0)
    plaque(p, d, 5.5, 5.0, 49, 14.0)


def left_panel(p, d):
    pal = d["pal"]
    d["side_l"](p) if d.get("side_l") else None
    # mystery ornament
    cx, cy = 30, 46
    p.line(cx, cy + 17, cx, 80.5, 0.5, pal["frame"])
    p.circle(cx, cy, 18.5, pal["frame"])
    p.circle(cx, cy, 17.2, pal["card"])
    p.rect(cx - 4, cy + 16.5, 8, 4.2, pal["frame"], r=1)
    for k in range(8):
        a = math.radians(k * 45 + 22.5)
        p.circle(cx + 14.6 * math.cos(a), cy + 14.6 * math.sin(a), 0.8, pal["accent"])
    p.text(cx + 0.4, cy - 7.6, "?", "title", 22, pal["accent"])
    card(p, d, 7, 8, 46, 17)
    p.text(30, 17.4, "What's inside?", "script", 5.6, pal["script"])
    p.text(30, 12.0, "ONE CHRISTMAS SURPRISE", "sanssemi", 1.45, pal["ctext"], tracking=0.16)


def right_panel(p, d):
    pal = d["pal"]
    d["side_r"](p) if d.get("side_r") else None
    card(p, d, 7, 8, 46, 22)
    p.text(30, 21.2, "Merry Christmas", "script", 5.8, pal["script"])
    p.text(30, 15.6, "& A HAPPY NEW YEAR", "sanssemi", 1.45, pal["ctext"], tracking=0.2)
    p.text(30, 11.0, "OPEN WITH JOY", "sansmed", 1.3, pal["accent"], tracking=0.3)
    d["icon"](p, 30, 36, 30)


def back_panel(p, d):
    """decorative back artwork only (no text) - content to be supplied by the client later"""
    pal = d["pal"]
    d["back"](p) if d.get("back") else None
    p.circle(30, 38, 25, pal["card"], alpha=0.22)
    p.circle(30, 38, 21, pal["card"], alpha=0.22)
    d["back_art"](p)

def top_lid(p, d):
    """drawn in lid-local coords 0..60; caller rotates 180 deg"""
    pal = d["pal"]
    fill_region(p, (-2, -1, 64, 63), d, seed=d["num"] * 7)
    cx, cy = 30, 30
    p.circle(cx, cy, 24, pal["frame"])
    p.circle(cx, cy, 22.8, pal["card"])
    p.circle(cx, cy, 16.0, pal["frame"], alpha=0.25)
    p.circle(cx, cy, 15.4, pal["card"])
    p.arc_text(cx, cy, 18.0, BRAND.upper(), "sanssemi", 2.4, pal["ctext"], 90, tracking=0.22)
    p.arc_text(cx, cy, 18.0, "CHRISTMAS", "sanssemi", 2.2, pal["accent"], 270,
               tracking=0.22, inside=True)
    for a in (0, 180):
        p.star(cx + 19.6 * math.cos(math.radians(a)), cy + 19.6 * math.sin(math.radians(a)), 1.5, 0.6, 5,
               pal["accent"])
    d["icon"](p, cx, cy - 11.5, 22)


def bottom_lid(p, d):
    pal = d["pal"]
    fill_region(p, (-1, -2, 62, 63), d, seed=d["num"] * 11)
    card(p, d, 7, 9, 46, 42)
    p.text(30, 43.0, BRAND, "script", 6.0, pal["script"])
    p.text(30, 38.4, "CHRISTMAS BLIND BOX COLLECTION", "sanssemi", 1.4, pal["ctext"], tracking=0.12)
    p.rect(18, 35.6, 24, 0.35, pal["frame"])
    p.fit_text(30, 28.4, d["title"], "titlereg", 3.2, pal["accent"], 40)
    p.rect(18, 22.2, 24, 0.35, pal["frame"])
    p.text(30, 15.4, "Handmade with Christmas cheer", "sans", 1.5, pal["ctext"])


def seal(p, d):
    pal = d["pal"]
    x, y, w, h = G.ART["seal"]
    p.rect(x, y, w, h, pal["accent"])
    sx, sy, sw, sh = G.SEAL
    p.text(sx + sw / 2, sy + 4.4, "Open on Christmas", "script", 5.4, "#FFFFFF")
    for xx in (sx + 4.2, sx + sw - 4.2):
        p.star(xx, sy + sh / 2, 1.6, 0.65, 5, light(pal["accent"], 0.6))


# ------------------------------------------------------------------- page
def render(p, d):
    bx, by, bw, bh = G.BODY
    ax, ay, aw, ah = G.ART["body"]
    with p.clip_rect(ax, ay, aw, ah):
        with p.at(bx, by):
            d["scene"](p)
        # wrap-around bleed: the strip beyond each end shows what continues around the corner
        with p.clip_rect(bx + bw, ay, 3, ah):
            with p.at(bx + bw, by):
                d["scene"](p)
        with p.clip_rect(ax, ay, bx - ax, ah):
            with p.at(bx - bw, by):
                d["scene"](p)
        with p.at(bx, by):
            for i, fn in enumerate((left_panel, front_panel, right_panel, back_panel)):
                with p.at(i * 60, 0):
                    fn(p, d)
    # top lid (rotated 180 so it reads correctly when viewed from the front)
    r = G.ART["top_lid"]
    with p.clip_rect(*r):
        lx, ly = G.TOP_LID[0], G.TOP_LID[1]
        with p.at(lx + 60, ly + 60, rot=180):
            top_lid(p, d)
    r = G.ART["bottom_lid"]
    with p.clip_rect(*r):
        with p.at(G.BOTTOM_LID[0], G.BOTTOM_LID[1]):
            bottom_lid(p, d)
    for i, k in enumerate(("top_dust_l", "top_dust_r", "bot_dust_l", "bot_dust_r")):
        r = G.ART[k]
        with p.clip_rect(*r):
            fill_region(p, r, d, seed=13 * i + d["num"])
    seal(p, d)
    # glue tab: plain solid tint (no illustration) so its edge is visible for cutting
    p.rect(*G.TAB, light(d["pal"]["frame"], 0.45))
