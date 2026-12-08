#!/usr/bin/env python3
"""Display tray for 6 blind boxes printed at 87 % in Canva (box ~5.22 x 5.22 x 6.96 cm).

Every page is A4 landscape at 1:1, so the PDF can be placed on an A4 Canva page without resizing.
All pieces are plain rectangles. Joined with glue tabs (no tape).

Sizing (card stock T ~0.3 mm; box outside ~5.25 cm incl. paper):
  inside needed: 3 x 5.25 + 4 x 0.5 = 17.75 cm wide, 2 x 5.25 + 3 x 0.5 = 12.0 cm deep
  BASE 17.8 x 12.1 cm (front wall + side glue tabs take ~1 mm of depth) -> inside ~17.8 x 12.0
  walls 7.5 cm (box 6.96 cm + ~0.5), BACK 13.5 cm (6 cm higher than the front)
Output: tray_a4.pdf (page 1 = steps + Canva sizes, pages 2-4 = pieces).
"""
import os
import zlib

from shapely.geometry import LineString, MultiLineString, box
from shapely.ops import linemerge, unary_union

from make_color_blind_boxes import Text, path_ops
from make_dielines import CM, fmt
from make_tray import to_paths, write_pages

A4 = (297, 210)
PW, PH = 29.7, 21.0
BW, BD = 17.8, 12.1        # base
HF = 7.5                   # front and side wall height
HB = 13.5                  # back wall height
TAB = 1.5                  # glue tab depth
SL = 12.15                 # side wall length (covers base depth + front/back wall thickness)
SBT = 10.4                 # side bottom tab length (stops before the back wall tab)


def page_pieces():
    """Per page: list of (name, x0, y0, x1, y1) in page cm (origin bottom-left), folds, title."""
    pages = []
    # page 2: FRONT + BASE (rotated 90 deg: FRONT on the left, BASE on the right)
    ox, oy = (PW - (HF + BD)) / 2, (PH - BW) / 2
    pages.append(dict(
        title="TRAY - PAGE 2 / 4: BASE + FRONT",
        pieces=[("FRONT", ox, oy, ox + HF, oy + BW), ("BASE", ox + HF, oy, ox + HF + BD, oy + BW)],
        folds=[((ox + HF, oy), (ox + HF, oy + BW))]))
    # page 3: BACK with bottom glue tab
    ox, oy = (PW - BW) / 2, (PH - (HB + TAB)) / 2
    pages.append(dict(
        title="TRAY - PAGE 3 / 4: BACK",
        pieces=[("BACK", ox, oy + TAB, ox + BW, oy + TAB + HB),
                ("GLUE - BACK bottom", ox + 0.1, oy, ox + BW - 0.1, oy + TAB)],
        folds=[((ox + 0.1, oy + TAB), (ox + BW - 0.1, oy + TAB))]))
    # page 4: LEFT SIDE (top) and RIGHT SIDE (bottom), each with 2 end tabs + bottom tab
    pw_, ph_, gap = SL + 2 * TAB, HF + TAB, 0.8
    ox, oy = (PW - pw_) / 2, (PH - (2 * ph_ + gap)) / 2
    pieces, folds = [], []
    for side, by in (("RIGHT SIDE", oy), ("LEFT SIDE", oy + ph_ + gap)):
        wx0, wx1, wy0, wy1 = ox + TAB, ox + TAB + SL, by + TAB, by + TAB + HF
        # seen from outside: LEFT SIDE has the front on its right end, RIGHT SIDE on its left end
        if side == "LEFT SIDE":
            tx0, tx1 = wx1 - 0.1 - SBT, wx1 - 0.1
            fl, fr = "BACK", "FRONT"
        else:
            tx0, tx1 = wx0 + 0.1, wx0 + 0.1 + SBT
            fl, fr = "FRONT", "BACK"
        pieces += [(side, wx0, wy0, wx1, wy1),
                   (f"GLUE - {side} bottom", tx0, by, tx1, wy0),
                   (f"GLUE - {side} -> {fl}", ox, wy0 + 0.1, wx0, wy1 - 0.1),
                   (f"GLUE - {side} -> {fr}", wx1, wy0 + 0.1, wx1 + TAB, wy1 - 0.1)]
        folds += [((tx0, wy0), (tx1, wy0)), ((wx0, wy0 + 0.1), (wx0, wy1 - 0.1)),
                  ((wx1, wy0 + 0.1), (wx1, wy1 - 0.1))]
    pages.append(dict(title="TRAY - PAGE 4 / 4: LEFT SIDE + RIGHT SIDE", pieces=pieces, folds=folds))
    return pages


def cut_and_fold(pg):
    edges = unary_union([box(*p[1:]).boundary for p in pg["pieces"]])
    folds = unary_union([LineString(f) for f in pg["folds"]])
    cuts = to_paths(linemerge(edges.difference(folds)))
    return cuts, to_paths(MultiLineString([list(f) for f in pg["folds"]]))


def piece_page(pg):
    cuts, folds = cut_and_fold(pg)
    s = ["0 0 0 RG 0.75 w 1 j [] 0 d " + " ".join(path_ops(p, 0, 0) + " S" for p in cuts),
         "[6 3] 0 d " + " ".join(path_ops(p, 0, 0) + " S" for p in folds)]
    t = Text(0, 0)
    for name, x0, y0, x1, y1 in pg["pieces"]:
        cx, cy, w, h = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
        if name.startswith("GLUE"):
            target = name.split(" - ", 1)[1]
            if "bottom" in target:
                txt = "GLUE - idikit sa ILALIM ng BASE"
            else:
                txt = "GLUE - sa loob ng " + target.split("-> ")[1]
            t.centre(cx, cy, 7, txt, rotate=h > w)
        elif name == "BASE":   # label sits vertically in the gap between the two rows of boxes
            t.centre(cx, cy, 10, "BASE (ilalim) - 12.10 x 17.80 cm", rotate=True)
        else:
            size = 16 if w > 10 else 12
            t.centre(cx, cy + 0.3, size, name, rotate=(name == "FRONT"))
            t.centre(cx + (0.9 if name == "FRONT" else 0), cy - (0 if name == "FRONT" else 0.5),
                     8, f"{w:.2f} x {h:.2f} cm" if name != "FRONT" else f"{h:.1f} x {w:.1f} cm",
                     bold=False, rotate=(name == "FRONT"))
    if pg["title"].endswith("BASE + FRONT"):
        # where the 6 boxes stand (light grey dots), base is rotated: depth along x, width along y
        bx0 = [p for p in pg["pieces"] if p[0] == "BASE"][0]
        s.append("0.6 G [1 3] 0 d 0.5 w")
        for i in range(3):
            for j in range(2):
                x = bx0[1] + 0.5 + j * 5.75 + 0.05
                y = bx0[2] + 0.5 + i * 5.75 + 0.025
                s.append(f"{fmt(x*CM)} {fmt(y*CM)} {fmt(5.25*CM)} {fmt(5.25*CM)} re S")
        s.append("0 G")
    t.left(1.0, PH - 0.7, 9, pg["title"] + "   |   PRINT AT 100% - A4 landscape - huwag i-resize", bold=True)
    t.left(1.0, 0.45, 7, "SOLID = gupitin   PUTOL-PUTOL = itupi   GLUE = lagyan ng pandikit", bold=False)
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


def info_page(pages):
    t = Text(0, 0)
    y = PH - 1.5
    t.left(1.5, y, 14, "TRAY PARA SA 6 BLIND BOX (BLIND BOX NA 87% SA CANVA)", bold=True)
    y -= 0.6
    for line_ in [
        "Para sa blind box na 22.71 x 20.56 cm sa Canva -> box na mga 5.22 x 5.22 x 6.96 cm.",
        f"Loob ng tray: {BW:.1f} x 12.0 cm, {HF} cm taas; BACK {HB} cm (6 cm mas mataas). Kasya ang 6 box: 3 sa harap, 3 sa likod,",
        "may 0.5 cm na puwang sa pagitan at sa gilid. 4 na page, lahat A4 landscape, 1:1 - ilagay sa A4 Canva page nang HINDI nire-resize.",
    ]:
        t.left(1.5, y, 8.5, line_)
        y -= 0.42
    y -= 0.2
    t.left(1.5, y, 10, "PAANO BUUIN (glue, walang tape):", bold=True)
    y -= 0.48
    for line_ in [
        "1. Gupitin lahat ng piraso sa SOLID na linya.",
        "2. BASE + FRONT (page 2): itupi pataas ang FRONT.",
        "3. BACK (page 3): itupi ang GLUE tab papasok. Itayo ang BACK sa likod ng BASE, idikit ang tab sa ILALIM ng BASE.",
        "4. SIDE (page 4): itupi ang 3 GLUE tab papasok. Itayo sa gilid ng BASE: idikit ang ilalim na tab sa ILALIM ng BASE,",
        "    ang tab na may 'FRONT' sa LOOB ng FRONT, at ang tab na may 'BACK' sa LOOB ng BACK. Ulitin sa kabilang SIDE.",
        "5. Hintaying matuyo ang glue, tapos ilagay ang 6 blind box.",
    ]:
        t.left(1.5, y, 8.5, line_)
        y -= 0.42
    y -= 0.3
    t.left(1.5, y, 10, "SUKAT PARA SA CANVA (A4 landscape 29.7 x 21 cm; X, Y = mula sa kaliwang-itaas ng PAGE):", bold=True)
    y -= 0.55
    cols = [1.5, 3.3, 12.0, 15.2, 18.4, 21.6]
    for c, h in zip(cols, ["PAGE", "PIRASO", "LAPAD (W)", "TAAS (H)", "X", "Y"]):
        t.left(c, y, 8.5, h, bold=True)
    s = [f"0 0 0 RG 0.5 w {fmt(1.5*CM)} {fmt((y-0.15)*CM)} m {fmt(24.5*CM)} {fmt((y-0.15)*CM)} l S"]
    y -= 0.45
    for n, pg in enumerate(pages, start=2):
        for name, x0, y0, x1, y1 in pg["pieces"]:
            vals = [str(n), name, f"{x1-x0:.2f} cm", f"{y1-y0:.2f} cm", f"{x0:.2f} cm", f"{PH-y1:.2f} cm"]
            for c, v in zip(cols, vals):
                t.left(c, y, 8, v)
            y -= 0.36
    y -= 0.15
    t.left(1.5, y, 8, "Kung saan magkadikit ang dalawang rectangle = TUPI. Gilid na walang katabi = GUPIT. "
                      "Bawat GLUE tab ay 1 mm na mas maikli para hindi umumbok.", bold=False)
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


def main():
    pages = page_pieces()
    for pg in pages:   # every piece must sit inside the A4 page with >= 1 cm margin
        for name, x0, y0, x1, y1 in pg["pieces"]:
            assert x0 >= 1.0 and y0 >= 1.0 and x1 <= PW - 1.0 and y1 <= PH - 1.0, (pg["title"], name)
    streams = [info_page(pages)] + [piece_page(pg) for pg in pages]
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tray_a4.pdf")
    write_pages(out, A4, streams)
    print(out, len(streams), "pages")


if __name__ == "__main__":
    main()
