"""PDF 2: technical dielines (solid lines only). Same coordinates as the artwork PDF."""
import os
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
import geom as G
from pen import Pen

OUT = os.path.join(os.path.dirname(__file__), "..", "output")
CUT, FOLD, GLUE, DIM, INK = "#E4002B", "#0072CE", "#D9D9D9", "#555555", "#222222"
LW = 0.25


def outline(p, mirror=False):
    pts = [(G.PAGE_W - x, y) if mirror else (x, y) for x, y in G.OUTLINE]
    p.polyline(pts, LW, CUT, cap=0, closed=True)
    x, y, w, h = G.SEAL
    if mirror:
        x = G.PAGE_W - x - w
    pa = p.path(); pa.rect(x, y, w, h); p.strokep(pa, CUT, LW, cap=0, join=0)


def folds(p, mirror=False):
    for x1, y1, x2, y2, _ in G.FOLDS:
        if mirror:
            x1, x2 = G.PAGE_W - x1, G.PAGE_W - x2
        p.line(x1, y1, x2, y2, LW, FOLD, cap=0)


def arrow_dim(p, x1, y1, x2, y2, label, off=(0, 1.0), size=2.2, color=DIM):
    import math
    p.line(x1, y1, x2, y2, 0.18, color, cap=0)
    a = math.atan2(y2 - y1, x2 - x1)
    for (x, y, s) in ((x1, y1, 1), (x2, y2, -1)):
        ca, sa = math.cos(a) * s, math.sin(a) * s
        p.poly([(x, y), (x + 1.6 * ca - 0.6 * sa, y + 1.6 * sa + 0.6 * ca),
                (x + 1.6 * ca + 0.6 * sa, y + 1.6 * sa - 0.6 * ca)], color)
    mx, my = (x1 + x2) / 2 + off[0], (y1 + y2) / 2 + off[1]
    if abs(x2 - x1) < 1e-6:   # vertical
        with p.at(mx, my, rot=90):
            p.text(0, 0, label, "sanssemi", size, color)
    else:
        p.text(mx, my, label, "sanssemi", size, color)


def page_technical(p):
    # glue areas (light fill, no outline)
    p.rect(*G.TAB, GLUE)
    for r in (G.BOT_DUST_L, G.BOT_DUST_R):
        p.rect(*r, GLUE)
    outline(p); folds(p)
    # piece names
    for name, (x, y, w, h) in G.PANELS.items():
        p.text(x + w / 2, y + h / 2 + 2, name.upper(), "sansbold", 3.6, INK)
        p.text(x + w / 2, y + h / 2 - 3, f"{w:.0f} × {h:.0f} mm", "sans", 2.4, DIM)
    lbl = [(G.TOP_LID, "TOP LID", "60 × 60 mm (square)"), (G.BOTTOM_LID, "BOTTOM LID", "60 × 60 mm (square)"),
           (G.TOP_DUST_L, "TOP DUST FLAP", "60 × 25 mm"), (G.TOP_DUST_R, "TOP DUST FLAP", "60 × 25 mm"),
           (G.BOT_DUST_L, "BOTTOM DUST FLAP · GLUE", "60 × 25 mm"),
           (G.BOT_DUST_R, "BOTTOM DUST FLAP · GLUE", "60 × 25 mm"), (G.SEAL, "SEAL STRIP", "44 × 14 mm")]
    for (x, y, w, h), a, b in lbl:
        p.text(x + w / 2, y + h / 2 + 0.6, a, "sansbold", 2.4, INK)
        p.text(x + w / 2, y + h / 2 - 3.0, b, "sans", 2.1, DIM)
    tx, ty, tw, th = G.TAB
    with p.at(tx + tw / 2 + 0.8, ty + th / 2, rot=90):
        p.text(0, 0, "GLUE TAB  12 × 76 mm", "sansbold", 2.2, INK)
    # dimensions
    yb = G.Y_TOP - 6
    for name, (x, y, w, h) in G.PANELS.items():
        arrow_dim(p, x + 1, yb, x + w - 1, yb, f"{w:.0f}", off=(0, 0.9))
    xr = G.PANELS["back"][0] + G.BOX_W + 5
    arrow_dim(p, xr, G.Y_BODY, xr, G.Y_TOP, "80", off=(-0.9, 0))
    arrow_dim(p, xr, G.Y_TOP, xr, G.Y_TOP + G.LID, "60", off=(-0.9, 0))
    for y0, y1 in ((G.Y_BODY, G.Y_TOP),):
        for yy in (y0, y1, G.Y_TOP + G.LID):
            p.line(xr - 4, yy, xr + 1.5, yy, 0.15, DIM)
    bx = G.BOTTOM_LID[0] + G.BOX_W - 6
    arrow_dim(p, bx, G.BOTTOM_LID[1], bx, G.Y_BODY, "60", off=(-0.9, 0))
    dx = G.TOP_DUST_L[0] + 6
    arrow_dim(p, dx, G.Y_TOP, dx, G.Y_TOP + G.DUST_DEPTH, "25", off=(-0.9, 0))
    arrow_dim(p, G.TAB[0], G.TAB[1] - 3, G.TAB[0] + G.TAB[2], G.TAB[1] - 3, "12", off=(0, -3.2))
    # overall size
    arrow_dim(p, G.X0, 2.6, G.X0 + G.TOTAL_W, 2.6, "", off=(0, 0))
    p.text(G.X0 + 40, 3.3, f"overall flat size {G.TOTAL_W:.0f} × {G.TOTAL_H:.0f} mm", "sans", 1.9, DIM)
    # legend (empty area under the back panel)
    lx, ly = G.PANELS["back"][0] + 2, G.Y_BODY - 8
    p.text(lx, ly, "CHRISTMAS BLIND BOX — DIELINE", "sansbold", 2.6, INK, align="l")
    p.text(lx, ly - 4, "Finished box 60 × 60 × 80 mm (W × D × H)", "sans", 2.1, INK, align="l")
    rows = [(CUT, "line", "CUT line — cut along it"),
            (FOLD, "line", "FOLD line — printed side stays outside"),
            (GLUE, "box", "GLUE area"),
            ]
    for i, (c, kind, t) in enumerate(rows):
        yy = ly - 10 - i * 5
        if kind == "line":
            p.line(lx, yy + 0.7, lx + 8, yy + 0.7, 0.6, c, cap=0)
        else:
            p.rect(lx, yy - 0.6, 8, 2.6, c)
        p.text(lx + 10, yy, t, "sans", 2.0, INK, align="l")
    yy = ly - 28
    p.text(lx, yy, "SCALE CHECK — this bar must measure 50 mm:", "sanssemi", 2.0, INK, align="l")
    p.rect(lx, yy - 5, 50, 2.2, INK)
    for k in range(6):
        p.rect(lx + k * 10 - 0.1, yy - 6.2, 0.2, 1.2, INK)
    p.text(lx, yy - 10, "Print at 100% / Actual Size on A4 landscape.", "sans", 2.0, INK, align="l")
    p.text(lx, yy - 13.4, "Never use Fit to Page or Shrink to fit.", "sans", 2.0, INK, align="l")
    p.text(lx, yy - 18, "All lines are solid. Red = cut, blue = fold.", "sans", 2.0, DIM, align="l")
    # page title
    p.text(G.X0, G.PAGE_H - 9, "PAGE 1 · TECHNICAL DIELINE (measurements in mm)", "sansbold", 2.6, INK, align="l")


def page_template(p):
    outline(p); folds(p)
    p.text(G.X0, G.PAGE_H - 9, "PAGE 2 · CUTTING TEMPLATE", "sansbold", 2.6, INK, align="l")
    for i, t in enumerate(("Print on plain paper at 100%.",
                           "Lay it on top of the printed",
                           "artwork, line up the paper",
                           "edges and staple in the waste",
                           "areas. Cut through both sheets.")):
        p.text(G.X0, G.PAGE_H - 14 - i * 3.6, t, "sans", 2.1, DIM, align="l")


def page_mirror(p):
    outline(p, True); folds(p, True)
    x = G.PAGE_W - G.X0
    p.text(x, G.PAGE_H - 9, "PAGE 3 · REVERSE-SIDE TEMPLATE (MIRRORED)", "sansbold", 2.6, INK, align="r")
    for i, t in enumerate(("Optional: print on the BACK of the",
                           "artwork sheet, flipped on the SHORT",
                           "edge. Test on plain paper first and",
                           "hold to a window to check alignment.")):
        p.text(x, G.PAGE_H - 14 - i * 3.6, t, "sans", 2.1, DIM, align="r")


def build(path):
    from pen import register_fonts
    register_fonts()
    c = canvas.Canvas(path, pagesize=(G.PAGE_W * mm, G.PAGE_H * mm), initialFontName="sans", initialFontSize=10)
    c.setTitle("Merry Mystery - Christmas Blind Box Dielines (60 x 60 x 80 mm)")
    c.setAuthor("Printella")
    for fn in (page_technical, page_template, page_mirror):
        c.saveState(); c.scale(mm, mm)
        fn(Pen(c))
        c.restoreState(); c.showPage()
    c.save()


if __name__ == "__main__":
    G.verify(verbose=False)
    build(os.path.join(OUT, "2_Christmas_Blind_Box_DIELINES.pdf"))
