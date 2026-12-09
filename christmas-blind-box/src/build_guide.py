"""PDF 3: assembly & printing guide. Page 1 = visual folding guide."""
import math
import os
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.utils import simpleSplit
import geom as G
import motifs as M
from pen import Pen, light, dark

OUT = os.path.join(os.path.dirname(__file__), "..", "output")
CUT, FOLD, GLUE, INK, SUB = "#E4002B", "#0072CE", "#C9C9C9", "#2A2320", "#6A605B"
RED, GREEN, GOLD, CREAM = "#B3122E", "#1E6B45", "#E8B64C", "#FFF8EC"
FRONT_C, SIDE_C, BACK_C, TOP_C = "#C8283F", "#A11D33", "#8E1A2E", "#D9475A"
INSIDE = "#EFE6DA"


# ------------------------------------------------------------- iso helpers
class Iso:
    def __init__(self, ox, oy, s):
        self.ox, self.oy, self.s = ox, oy, s

    def __call__(self, x, y, z):
        c30, s30 = math.cos(math.radians(30)), 0.5
        return (self.ox + (x - y) * c30 * self.s, self.oy + ((x + y) * s30 + z) * self.s)

    def face(self, p, pts3, color, alpha=None):
        p.poly([self(*q) for q in pts3], color, alpha=alpha)

    def edge(self, p, a, b, color, w=0.25):
        p.line(*self(*a), *self(*b), w, color)


def lid_pts(hinge, a, W=60, D=60, H=80):
    """square lid hinged on y=0 (front) or y=D (back) edge of the top, opened by angle a (deg)."""
    r = math.radians(a)
    if hinge == "front":
        return [(0, 0, H), (W, 0, H), (W, D * math.cos(r), H + D * math.sin(r)), (0, D * math.cos(r), H + D * math.sin(r))]
    return [(0, D, H), (W, D, H), (W, D - D * math.cos(r), H + D * math.sin(r)), (0, D - D * math.cos(r), H + D * math.sin(r))]


def tube(p, iso, W=60, D=60, H=80, front=FRONT_C, left=SIDE_C, open_top=True):
    if open_top:
        iso.face(p, [(0, D, 0), (W, D, 0), (W, D, H), (0, D, H)], "#8C7B6B")
        iso.face(p, [(W, 0, 0), (W, D, 0), (W, D, H), (W, 0, H)], "#6E5F52")
    iso.face(p, [(0, 0, 0), (W, 0, 0), (W, 0, H), (0, 0, H)], front)
    iso.face(p, [(0, 0, 0), (0, D, 0), (0, D, H), (0, 0, H)], left)
    for a, b in (((0, 0, 0), (0, 0, H)), ((0, 0, 0), (W, 0, 0)), ((0, 0, 0), (0, D, 0)),
                 ((W, 0, 0), (W, 0, H)), ((0, D, 0), (0, D, H))):
        iso.edge(p, a, b, dark(front, 0.35))
    if open_top:
        for a, b in (((0, 0, H), (W, 0, H)), ((0, 0, H), (0, D, H)), ((W, 0, H), (W, D, H)), ((0, D, H), (W, D, H))):
            iso.edge(p, a, b, "#F3E9DC", 0.5)


def arrow(p, pts, color=INK, w=0.6, head=2.2):
    p.polyline(pts, w, color)
    (x1, y1), (x2, y2) = pts[-2], pts[-1]
    a = math.atan2(y2 - y1, x2 - x1)
    p.poly([(x2 + math.cos(a) * head * 0.4, y2 + math.sin(a) * head * 0.4),
            (x2 - math.cos(a) * head + math.sin(a) * head * 0.6, y2 - math.sin(a) * head - math.cos(a) * head * 0.6),
            (x2 - math.cos(a) * head - math.sin(a) * head * 0.6, y2 - math.sin(a) * head + math.cos(a) * head * 0.6)], color)


def curve_arrow(p, cx, cy, r, a0, a1, color=INK):
    pts = [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * t / 16)),
            cy + r * math.sin(math.radians(a0 + (a1 - a0) * t / 16))) for t in range(17)]
    arrow(p, pts, color, 0.55, 2.0)


def flat_mini(p, x, y, s, mode):
    """miniature flat layout; mode: 'art' | 'cut' | 'fold'"""
    def T(px, py):
        return (x + (px - G.X0) * s, y + (py - 5) * s)
    pieces = [(G.TOP_LID, TOP_C), (G.BOTTOM_LID, TOP_C), (G.TOP_DUST_L, SIDE_C), (G.TOP_DUST_R, SIDE_C),
              (G.BOT_DUST_L, SIDE_C), (G.BOT_DUST_R, SIDE_C), (G.TAB, GLUE), (G.SEAL, GREEN)]
    for name, r in G.PANELS.items():
        pieces.append((r, {"front": FRONT_C, "back": BACK_C}.get(name, SIDE_C)))
    if mode == "art":
        for (rx, ry, rw, rh), c in pieces:
            a, b = T(rx, ry)
            p.rect(a, b, rw * s, rh * s, c)
        fx, fy = T(*G.PANELS["front"][:2])
        M.tree(p, fx + 30 * s, fy + 14 * s, 52 * s, star=GOLD)
        return
    for (rx, ry, rw, rh), c in pieces:
        a, b = T(rx, ry)
        p.rect(a, b, rw * s, rh * s, "#F4F1EC")
    p.polyline([T(*q) for q in G.OUTLINE], 0.45 if mode == "cut" else 0.25, CUT if mode == "cut" else "#9A9A9A",
               closed=True)
    sx, sy, sw, sh = G.SEAL
    a, b = T(sx, sy)
    pa = p.path(); pa.rect(a, b, sw * s, sh * s)
    p.strokep(pa, CUT if mode == "cut" else "#9A9A9A", 0.45 if mode == "cut" else 0.25)
    if mode == "fold":
        for x1, y1, x2, y2, _ in G.FOLDS:
            p.line(*T(x1, y1), *T(x2, y2), 0.55, FOLD)


def scissors(p, x, y, s=1.0, rot=0):
    with p.at(x, y, s=s, rot=rot):
        p.circle(-3, 1.6, 1.4, INK); p.circle(-3, 1.6, 0.8, "#FFFFFF")
        p.circle(-3, -1.6, 1.4, INK); p.circle(-3, -1.6, 0.8, "#FFFFFF")
        p.poly([(-1.8, 1.0), (5, -0.6), (5, -0.2), (-1.6, 1.6)], INK)
        p.poly([(-1.8, -1.0), (5, 0.6), (5, 0.2), (-1.6, -1.6)], INK)


def cell(p, x, y, w, h, n, title, caption):
    p.rect(x, y, w, h, "#FFFFFF", r=3)
    p.circle(x + 6.5, y + h - 6.5, 4.2, RED)
    p.text(x + 6.5, y + h - 8.0, str(n), "sansbold", 4.2, "#FFFFFF")
    p.text(x + 13, y + h - 8.0, title, "sansbold", 3.0, INK, align="l")
    lines = simpleSplit(caption, "sans", 2.35, w - 8)
    for i, ln in enumerate(lines):
        p.text(x + 4, y + 12.5 - i * 3.3, ln, "sans", 2.35, SUB, align="l")


def page1(p):
    p.rect(0, 0, G.PAGE_W, G.PAGE_H, "#F6EFE6")
    p.text(14, 197, "Merry Mystery", "script", 9, RED, align="l")
    p.text(70, 197.6, "VISUAL FOLDING GUIDE  ·  Christmas Blind Box 60 × 60 × 80 mm", "sansbold", 3.4, INK, align="l")
    p.line(14, 194.5, 283, 194.5, 0.3, GOLD)
    p.text(283, 197.6, "red = cut   ·   blue = fold   ·   grey = glue", "sansmed", 2.5, SUB, align="r")
    cw, ch, gx, gy = 63.5, 87, 5.0, 5.0
    x0, ytop = 14, 190
    pos = [(x0 + (i % 4) * (cw + gx), ytop - ch - (i // 4) * (ch + gy)) for i in range(8)]
    caps = [
        ("The unfolded box", "Print one design at 100 %. Four body panels in a row, square lids, dust flaps, glue tab and a seal strip."),
        ("Cut the edges", "Cut exactly along the edge of the printed colour (the red line) and around the seal strip. Never cut a fold line."),
        ("Crease the folds", "Score each blue line with a ruler and an empty ballpoint pen, then fold it with the print outside."),
        ("Fold the panels", "Fold LEFT, FRONT, RIGHT and BACK at the three body creases so they form a square tube."),
        ("Glue the tab", "Glue the grey tab and press it inside the right edge of the BACK panel. Hold 30 seconds."),
        ("Close the bottom", "Fold both bottom dust flaps in, add glue on them, then press the square bottom lid down."),
        ("Close the top", "Put your surprise inside. Fold both top dust flaps in, then fold the square top lid down."),
        ("Finished box!", "Stick the seal strip half on the lid and half on the front. Your 60 × 60 × 80 mm box is ready."),
    ]
    for i, ((x, y), (t, c)) in enumerate(zip(pos, caps)):
        cell(p, x, y, cw, ch, i + 1, t, c)
    # illustrations: area inside each cell y+18 .. y+ch-14
    def area(i):
        x, y = pos[i]
        return x + cw / 2, y + 18, y + ch - 14

    for i, mode in enumerate(("art", "cut", "fold")):
        cx, yb, yt = area(i)
        s = 0.225
        flat_mini(p, cx - G.TOTAL_W * s / 2, yb + 4, s, mode)
    cx, yb, yt = area(1)
    scissors(p, cx - 25, yb + 30, 1.3, rot=-90)
    cx, yb, yt = area(2)
    curve_arrow(p, cx - 6, yt - 6, 5, 200, 340, FOLD)

    s = 0.26
    # 4 fold the panels: half-open tube from above
    cx, yb, yt = area(3)
    iso = Iso(cx + 2, yb + 6, s)
    tube(p, iso)
    p.text(cx + 12, yb + 2, "FRONT", "sansbold", 2.0, FRONT_C)
    p.text(cx - 13, yb + 2, "LEFT", "sansbold", 2.0, SIDE_C)
    curve_arrow(p, cx + 22, yb + 26, 8, -40, 60)
    curve_arrow(p, cx - 22, yb + 26, 8, 220, 120)
    # 5 glue tab
    cx, yb, yt = area(4)
    iso = Iso(cx + 2, yb + 6, s)
    tube(p, iso)
    # tab: on left panel's back edge (x=0, y=D) folded inside along the back panel
    iso.face(p, [(1.5, 60, 2), (13.5, 60, 2), (13.5, 60, 78), (1.5, 60, 78)], GLUE)
    for k in range(5):
        a = iso(7.5, 60, 10 + k * 15)
        p.circle(a[0], a[1], 0.8, "#8A8A8A")
    arrow(p, [(cx - 24, yt - 8), (cx - 14, yt - 13)], INK)
    p.text(cx - 23, yt - 6, "glue", "sansbold", 2.2, INK, align="l")
    # 6 close the bottom (box shown upside down)
    cx, yb, yt = area(5)
    iso = Iso(cx + 2, yb + 2, s * 0.9)
    tube(p, iso, front=FRONT_C, left=SIDE_C)
    iso.face(p, [(0, 0, 80), (25, 0, 80), (25, 60, 80), (0, 60, 80)], GLUE)
    iso.face(p, [(35, 0, 80), (60, 0, 80), (60, 60, 80), (35, 60, 80)], GLUE)
    iso.face(p, lid_pts("front", 55), TOP_C)
    a, b = iso(30, 60 * math.cos(math.radians(55)), 80 + 60 * math.sin(math.radians(55))), iso(30, 36, 80)
    arrow(p, [(a[0] + 4, a[1] - 1), (b[0] + 6, b[1] + 3)], INK)
    p.text(cx + 24, yb + 2, "(box upside down)", "sans", 1.9, SUB, align="r")
    # 7 close the top
    cx, yb, yt = area(6)
    iso = Iso(cx + 2, yb + 2, s * 0.9)
    tube(p, iso)
    iso.face(p, [(0, 0, 80), (25, 0, 80), (25, 60, 80), (0, 60, 80)], light(SIDE_C, 0.25))
    iso.face(p, [(35, 0, 80), (60, 0, 80), (60, 60, 80), (35, 60, 80)], light(SIDE_C, 0.25))
    iso.face(p, lid_pts("back", 60), TOP_C)
    g = iso(30, 30, 80)
    p.star(g[0], g[1] + 0.5, 2.4, 1.0, 5, GOLD)
    a = iso(30, 60 - 60 * math.cos(math.radians(60)), 80 + 60 * math.sin(math.radians(60)))
    arrow(p, [(a[0] + 3, a[1] + 1), (a[0] + 12, a[1] - 7)], INK)
    # 8 finished box
    cx, yb, yt = area(7)
    iso = Iso(cx + 2, yb + 2, s * 0.9)
    tube(p, iso, open_top=False)
    iso.face(p, [(0, 0, 80), (60, 0, 80), (60, 60, 80), (0, 60, 80)], TOP_C)
    iso.face(p, [(22, 0, 80), (38, 0, 80), (38, 10, 80), (22, 10, 80)], GREEN)
    iso.face(p, [(22, 0, 80), (38, 0, 80), (38, 0, 70), (22, 0, 70)], GREEN)
    f = iso(30, 0, 32)
    M.tree(p, f[0] + 1, f[1] - 6, 11, star=GOLD)
    for k, (dx, dy) in enumerate(((-26, 30), (24, 34), (-22, 8))):
        p.sparkle(cx + dx, yb + dy, 1.8, GOLD)


# ------------------------------------------------------------- text pages
def text_page(p, title, sections, pageno):
    p.rect(0, 0, G.PAGE_W, G.PAGE_H, "#FFFDF9")
    p.rect(0, G.PAGE_H - 20, G.PAGE_W, 20, RED)
    p.text(14, G.PAGE_H - 13.2, "Merry Mystery", "script", 8, "#FFFFFF", align="l")
    p.text(68, G.PAGE_H - 12.4, title, "sansbold", 3.6, "#FFFFFF", align="l")
    p.text(283, G.PAGE_H - 12.4, f"Assembly & Printing Guide · page {pageno}", "sans", 2.4, "#FFE3E3", align="r")
    colw, gap = 84, 9.5
    cols = [14 + i * (colw + gap) for i in range(3)]

    def sec_h(items):
        return 7 + sum(len(simpleSplit(t, "sans", 3.1, colw - 5)) * 4.4 + 1.4 for t in items) + 4

    # greedy balance: each section goes to the currently shortest column (order kept per column)
    used = [0.0, 0.0, 0.0]
    place = []
    for head, items in sections:
        ci = min(range(3), key=lambda k: used[k]) if len(place) >= 3 else len(place)
        place.append((ci, used[ci], head, items))
        used[ci] += sec_h(items)
    assert max(used) < G.PAGE_H - 42, f"page {pageno} overflows"
    for ci, off, head, items in place:
        x, y = cols[ci], G.PAGE_H - 30 - off
        p.text(x, y, head.upper(), "sansbold", 3.3, RED, align="l", tracking=0.06)
        p.rect(x, y - 2.2, 18, 0.5, GOLD)
        y -= 7
        for t in items:
            lines = simpleSplit(t, "sans", 3.1, colw - 5)
            p.circle(x + 1, y + 0.8, 0.7, GREEN)
            for k, ln in enumerate(lines):
                p.text(x + 4, y, ln, "sans", 3.1, INK, align="l")
                y -= 4.4
            y -= 1.4


PAGES = [
    ("MATERIALS, PAPER & PRINTING", [
        ("What you need", [
            "A4 cardstock for the artwork (see paper below).",
            "Plain A4 paper for the cutting template (optional but recommended).",
            "Sharp scissors and/or a craft knife with a metal ruler and cutting mat.",
            "An empty ballpoint pen, bone folder or blunt butter knife for scoring folds.",
            "Glue: a glue stick for quick work, or tacky PVA craft glue / double-sided tape for a stronger box.",
            "Two paper clips or clothes pegs to hold glued parts while they dry.",
        ]),
        ("Recommended paper", [
            "Best: 200–250 gsm matte or silk cardstock. It folds crisply and the box keeps its shape.",
            "Most home inkjet printers accept up to 200–220 gsm; many laser printers accept 160–220 gsm. Check your printer manual.",
            "Use the rear / manual feed tray if your printer has one: the straighter paper path handles thick card better.",
            "160 gsm also works for a lighter box. Plain 80–100 gsm paper is too soft.",
        ]),
        ("Printer settings", [
            "Paper size: A4 (297 × 210 mm). Orientation: Landscape.",
            "Scale: Actual Size / 100 %. Turn OFF Fit to Page, Shrink to Fit and any automatic scaling.",
            "Paper type: Cardstock / Heavy / Matte Photo paper, Quality: High / Best.",
            "Print one-sided. Colour: on. Do not use borderless printing.",
            "PDF 1 has one design per page: print only the page(s) you want.",
        ]),
        ("Check the scale first", [
            "Print page 1 of the Dielines PDF on plain paper. The black scale bar must measure exactly 50 mm and each body panel exactly 60 mm wide.",
            "If it does not, your print dialog is still scaling. Fix the setting before printing on cardstock.",
            "The printed artwork stops exactly on the cut lines (no bleed), so the edge of the colour IS the cut line. The cut edge is at least 5 mm from the paper edge.",
        ]),
    ]),
    ("CUTTING & FOLDING", [
        ("How the three PDFs fit together", [
            "PDF 1 (artwork) and PDF 2 (dielines) use exactly the same page position for the box, so the cut lines in PDF 2 sit exactly on the artwork in PDF 1.",
            "The artwork has no printed lines, so use one of the cutting methods below.",
        ]),
        ("Easiest: cut on the colour edge", [
            "The artwork has no bleed: the edge of the printed colour is exactly the cut line. Simply cut along it.",
            "The folds are exactly where one printed area meets the next (panel to panel, panel to flap). Score there with a ruler.",
        ]),
        ("Method A: template on top", [
            "Print page 2 of the Dielines PDF on plain paper.",
            "Lay it on top of your printed artwork. Line up all four paper edges exactly and hold both sheets up to a window to check.",
            "Staple or tape the two sheets together in the white waste areas only.",
            "Cut through both sheets along the red lines, then score the blue lines through the template.",
        ]),
        ("Method B: lines on the back", [
            "After printing the artwork, feed the same sheet back in to print page 3 of the Dielines PDF (mirrored) on the reverse.",
            "Flip the sheet on its short edge. Always test with two plain sheets first: printers differ.",
            "Cut and score from the back. The scored side becomes the inside of the box.",
        ]),
        ("Cutting", [
            "Cut the long straight edges with a craft knife and metal ruler for the cleanest result.",
            "Cut the outline in one piece: glue tab, 4 body panels, 2 square lids and 4 dust flaps stay connected.",
            "Cut out the separate 44 × 14 mm seal strip.",
            "Cut exactly into each inside corner, but never past it into a fold line.",
        ]),
        ("Scoring & folding", [
            "Score every blue line before folding: run an empty ballpoint pen along a ruler with firm pressure.",
            "There are 10 straight folds: 3 body corners, the glue-tab fold, 2 lid hinges and 4 dust-flap folds.",
            "Fold every line so the printed side stays OUTSIDE. Crease sharply with your fingernail or a bone folder.",
        ]),
    ]),
    ("GLUING & FINAL ASSEMBLY", [
        ("1  Form the tube", [
            "Fold LEFT, FRONT, RIGHT and BACK into a square tube, printed side out.",
            "Apply glue to the front face of the glue tab (the narrow blank strip on the LEFT panel, same side as the artwork).",
            "Tuck the tab inside the free right-hand edge of the BACK panel. Line the edges up exactly, so the corner is straight, top and bottom are level, and the box stands square.",
            "Press for 30 seconds or clip it. Let it set for 5 minutes.",
        ]),
        ("2  Close the bottom", [
            "Turn the box upside down. Fold both bottom dust flaps inward (they are 1 mm narrower than the box, so they slide in easily).",
            "Spread glue on the outside faces of the two bottom dust flaps.",
            "Fold the square bottom lid (attached to the FRONT panel) over them and press flat. It covers the whole 60 × 60 mm base.",
            "Put a heavy book on it for a few minutes.",
        ]),
        ("3  Fill and close the top", [
            "Turn the box upright and place your surprise inside (fits 58 × 58 × 78 mm, approx.).",
            "Fold both top dust flaps inward.",
            "Fold the square top lid (attached to the BACK panel) forward over the opening. Its edge meets the top of the FRONT panel.",
        ]),
        ("4  Seal it", [
            "Fold the seal strip in half across its width. Glue one half on the top lid and the other half on the front panel, centred.",
            "To keep a box re-openable, skip glue on the top and use only the seal strip.",
            "For a fully sealed blind box, also put a little glue on the top dust flaps before closing the lid.",
        ]),
    ]),
    ("TROUBLESHOOTING", [
        ("Printing problems", [
            "Box comes out too small or panels are not 60 mm: the printer scaled the page. Choose Actual Size / 100 % and turn off Fit to Page.",
            "Edges of the lids are cut off: your printer has a large unprintable margin (more than 5 mm). Update the printer driver or use a print shop.",
            "Card jams or smears: use the rear/manual tray, set paper type to Cardstock, or step down to 160–200 gsm.",
            "Colours look dull: choose High / Best quality and Matte Photo or Cardstock paper type.",
        ]),
        ("Cutting & folding problems", [
            "White slivers at the edges: you cut slightly outside the colour edge. Trim exactly on the edge of the print.",
            "Cracked folds or white lines on corners: score before folding, and fold slowly. With thick card, fold along the grain where possible.",
            "Folds are wavy: score against a metal ruler, not freehand.",
        ]),
        ("Assembly problems", [
            "Box leans or twists: the glue tab was attached at an angle. Re-glue it flush with the BACK panel edges while the glue is still wet.",
            "Lid does not close flat: the dust flaps were not folded fully in, or a fold was not scored. Re-crease the flap hinges.",
            "Lid springs open: use the seal strip, or a dab of glue on the top dust flaps.",
            "Glue shows on the print: use less glue and keep it 2 mm from edges. A glue stick is the cleanest option.",
            "Artwork upside down on the top lid: the lid is designed to read correctly when you look down at the box from the FRONT, so this is correct.",
        ]),
        ("Specifications", [
            "Finished size: 60 × 60 × 80 mm (W × D × H). Flat template 252 × 200 mm, centred on A4 landscape.",
            "Panels 4 × (60 × 80 mm) · square lids 60 × 60 mm · dust flaps 58 × 25 mm · glue tab 12 × 76 mm · seal strip 44 × 14 mm.",
            "No bleed: artwork ends exactly on the cut and fold lines · safe zone 3 mm.",
        ]),
    ]),
]


def build(path):
    from pen import register_fonts
    register_fonts()
    c = canvas.Canvas(path, pagesize=(G.PAGE_W * mm, G.PAGE_H * mm), initialFontName="sans", initialFontSize=10)
    c.setTitle("Merry Mystery - Christmas Blind Box Assembly & Printing Guide")
    c.setAuthor("Printella")
    c.saveState(); c.scale(mm, mm); page1(Pen(c)); c.restoreState(); c.showPage()
    for i, (t, secs) in enumerate(PAGES, start=2):
        c.saveState(); c.scale(mm, mm); text_page(Pen(c), t, secs, i); c.restoreState(); c.showPage()
    c.save()


if __name__ == "__main__":
    build(os.path.join(OUT, "3_Christmas_Blind_Box_ASSEMBLY_GUIDE.pdf"))
