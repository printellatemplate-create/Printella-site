#!/usr/bin/env python3
"""One-piece display tray on A3 landscape for 6 blind boxes printed at 87 % in Canva
(blind box element 22.71 x 20.56 cm -> box ~5.22 x 5.22 x 6.96 cm). 1:1 scale, rectangles only.

  inside needed: 3 x 5.25 + 4 x 0.5 = 17.75 wide, 2 x 5.25 + 3 x 0.5 = 12.0 deep  (5.25 = box + paper)
  BASE 17.8 x 12.1 (end glue tabs + walls take ~0.3 mm each side) -> inside ~17.75 x 12.0
  FRONT + SIDES 7.5 cm, BACK 8.0 cm (the tallest back that still fits A3 in one piece with 1 cm margin)
Corners: FRONT and BACK have glue tabs at both ends that are glued INSIDE the side walls.
Output: tray_a3.pdf (page 1 guide, page 2 Canva sizes, pages 3-12 colours).
"""
import os
import zlib

from shapely.geometry import LineString, MultiLineString, Polygon, box
from shapely.ops import linemerge, unary_union

from make_color_blind_boxes import COLOURS, Text, path_ops
from make_dielines import A3, CM, Path, fmt
from make_tray import to_paths, write_pages

BW, BD = 17.8, 12.1
HF, HS, HB = 7.5, 7.5, 8.0
TAB, TI = 1.5, 0.1          # glue tab width, inset from top/bottom
PIECES = [
    ("BASE", 0, 0, BW, BD),
    ("FRONT", 0, -HF, BW, 0),
    ("BACK", 0, BD, BW, BD + HB),
    ("LEFT SIDE", -HS, 0, 0, BD),
    ("RIGHT SIDE", BW, 0, BW + HS, BD),
    ("GLUE - FRONT left", -TAB, -HF + TI, 0, -TI),
    ("GLUE - FRONT right", BW, -HF + TI, BW + TAB, -TI),
    ("GLUE - BACK left", -TAB, BD + TI, 0, BD + HS - TI),
    ("GLUE - BACK right", BW, BD + TI, BW + TAB, BD + HS - TI),
]
FOLDS = [((0, 0), (BW, 0)), ((0, BD), (BW, BD)), ((0, 0), (0, BD)), ((BW, 0), (BW, BD)),
         ((0, -HF + TI), (0, -TI)), ((BW, -HF + TI), (BW, -TI)),
         ((0, BD + TI), (0, BD + HS - TI)), ((BW, BD + TI), (BW, BD + HS - TI))]
NET_X0, NET_X1, NET_Y0, NET_Y1 = -HS, BW + HS, -HF, BD + HB
NET_W, NET_H = NET_X1 - NET_X0, NET_Y1 - NET_Y0


def geometry():
    edges = unary_union([box(*p[1:]).boundary for p in PIECES])
    folds = unary_union([LineString(f) for f in FOLDS])
    cuts = to_paths(linemerge(edges.difference(folds)))
    fold_paths = to_paths(MultiLineString([list(f) for f in FOLDS]))
    solid = unary_union([box(*p[1:]) for p in PIECES]).buffer(1e-4, join_style=2)
    bleed = solid.buffer(0.3 - 1e-4, join_style=2, mitre_limit=3)
    bp = to_paths(Polygon(bleed.exterior))[0]
    bp.Z()
    pw, ph = A3[0] / 10, A3[1] / 10
    dx = (pw - NET_W) / 2 - NET_X0
    dy = (ph - NET_H) / 2 - NET_Y0
    return cuts, fold_paths, bp, dx, dy


def guide_page():
    cuts, folds, _, dx, dy = geometry()
    s = ["0 0 0 RG 0.75 w 1 j [] 0 d " + " ".join(path_ops(p, dx, dy) + " S" for p in cuts),
         "[6 3] 0 d " + " ".join(path_ops(p, dx, dy) + " S" for p in folds)]
    t = Text(dx, dy)
    for name, x0, y0, x1, y1 in PIECES:
        cx, cy, w, h = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
        if name.startswith("GLUE"):
            t.centre(cx, cy, 7, "GLUE - sa LOOB ng SIDE", rotate=True)
        elif name == "BASE":
            t.centre(cx, cy, 10, "BASE (ilalim)")
        else:
            sub = {"FRONT": "(harap)", "BACK": "(likod)", "LEFT SIDE": "(kaliwa)", "RIGHT SIDE": "(kanan)"}[name]
            t.centre(cx, cy + 0.4, 15, name)
            t.centre(cx, cy - 0.4, 9, f"{sub} {w:.1f} x {h:.1f} cm", bold=False)
    # where the 6 boxes stand (grey dots, not cut / not fold)
    s.append("0.6 G [1 3] 0 d 0.5 w")
    for i in range(3):
        for j in range(2):
            x = 0.025 + 0.5 + i * 5.75
            y = 0.05 + 0.5 + j * 5.75
            s.append(f"{fmt((x+dx)*CM)} {fmt((y+dy)*CM)} {fmt(5.25*CM)} {fmt(5.25*CM)} re S")
    s.append("0 G")
    x, y = NET_X0 - 3.8, NET_Y1 - 0.2
    t.left(x, y, 12, "FOLDING GUIDE - TRAY (1 PIRASO)", bold=True)
    for i, l in enumerate([
            f"Net: {NET_W:.1f} x {NET_H:.1f} cm, A3 landscape, 1:1.",
            "Para sa blind box na 22.71 x 20.56 cm sa Canva",
            "(box mga 5.22 x 5.22 x 6.96 cm).",
            f"Loob: 17.8 x 12.0 cm, taas {HF} cm, likod {HB} cm.",
            "Gray na tuldok = puwesto ng 6 box (hindi gupit/tupi).",
            "SOLID = GUPITIN    PUTOL-PUTOL = ITUPI"]):
        t.left(x, y - 0.55 - i * 0.42, 8.5, l, bold=(i == 5))
    x, y = BW + TAB + 0.4, NET_Y1 - 0.2
    t.left(x, y, 12, "PAANO BUUIN:", bold=True)
    for i, l in enumerate([
            "1. Gupitin sa SOLID na linya.",
            "2. Itupi pataas ang FRONT, BACK at",
            "    2 SIDE (lahat ng putol-putol).",
            "3. Itupi papasok ang 4 GLUE tab.",
            "4. Lagyan ng glue ang tab, idikit sa",
            "    LOOB ng LEFT/RIGHT SIDE.",
            "5. Patuyuin, tapos ilagay ang 6 box:",
            "    3 sa harap, 3 sa likod.",
            "PRINT AT 100% - DO NOT FIT TO PAGE"]):
        t.left(x, y - 0.55 - i * 0.42, 8.5, l, bold=(i == 8))
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


def canva_page():
    _, _, _, dx, dy = geometry()
    ph = A3[1] / 10
    t = Text(0, 0)
    y = ph - 2.0
    t.left(2, y, 16, "SUKAT PARA SA CANVA - TRAY (1 PIRASO, A3)", bold=True)
    y -= 0.8
    for n in ["Lahat ng piraso ay rectangle. Lahat ng sukat ay sa cm. Canva page: A3 landscape, 42 x 29.7 cm.",
              "X, Y = layo mula sa KALIWANG-ITAAS na kanto ng PAGE (gaya sa Canva Position).",
              f"Buong net: {NET_W:.1f} x {NET_H:.1f} cm, naka-gitna sa page.",
              "Magkadikit ang dalawang rectangle = TUPI.  Gilid na walang katabi = GUPIT."]:
        t.left(2, y, 9.5, n)
        y -= 0.5
    y -= 0.4
    cols = [2, 10, 14.5, 19, 23.5]
    for c, h in zip(cols, ["PIRASO", "LAPAD (W)", "TAAS (H)", "X", "Y"]):
        t.left(c, y, 10, h, bold=True)
    s = [f"0 0 0 RG 0.5 w {fmt(2*CM)} {fmt((y-0.2)*CM)} m {fmt(27*CM)} {fmt((y-0.2)*CM)} l S"]
    y -= 0.65
    for name, x0, y0, x1, y1 in PIECES:
        vals = [name, f"{x1-x0:.2f} cm", f"{y1-y0:.2f} cm", f"{x0+dx:.2f} cm", f"{ph-(y1+dy):.2f} cm"]
        for c, v in zip(cols, vals):
            t.left(c, y, 10, v, bold=(c == 2))
        y -= 0.55
    y -= 0.4
    for e in ["Bakit 17.8 x 12.1 cm ang BASE? Loob = 3 box x 5.25 cm + 4 x 0.5 cm puwang, at 2 x 5.25 + 3 x 0.5 (5.25 = box + kapal ng papel).",
              "Bakit 7.3 cm ang GLUE tab? 1 mm na mas maikli sa itaas at ibaba para hindi sumilip o umumbok.",
              "Bakit 8 cm lang ang BACK? Ito na ang pinakamataas na kasya sa A3 nang buo (isang piraso) na may 1 cm na margin.",
              "PRINT AT 100% (Actual size), DO NOT FIT TO PAGE."]:
        t.left(2, y, 9.5, e)
        y -= 0.5
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


def colour_page(name, hexcol):
    cuts, _, bleed, dx, dy = geometry()
    r, g, b = (int(hexcol[i:i + 2], 16) / 255 for i in (0, 2, 4))
    t = Text(dx, dy)
    for i, l in enumerate([f"TRAY (1 PIRASO) - {name.upper()}",
                           f"Net {NET_W:.1f} x {NET_H:.1f} cm. Loob 17.8 x 12 x 7.5 cm, likod 8 cm.",
                           "Para sa blind box na 22.71 x 20.56 cm sa Canva.",
                           "Gupitin sa black line. Fold: page 1. Canva sizes: page 2.",
                           "PRINT AT 100%, DO NOT FIT TO PAGE - A3 landscape"]):
        t.left(NET_X0 - 3.8, NET_Y1 - 0.2 - i * 0.35, 7, l)
    s = [f"{r:.4f} {g:.4f} {b:.4f} rg {path_ops(bleed, dx, dy)} f",
         "0 0 0 RG 0.5 w 1 j [] 0 d " + " ".join(path_ops(p, dx, dy) + " S" for p in cuts),
         t.stream()]
    return zlib.compress("\n".join(s).encode("latin-1"))


def main():
    _, _, _, dx, dy = geometry()
    pw, ph = A3[0] / 10, A3[1] / 10
    assert NET_X0 + dx >= 1 and NET_X1 + dx <= pw - 1 and NET_Y0 + dy >= 1 and NET_Y1 + dy <= ph - 1
    streams = [guide_page(), canva_page()] + [colour_page(n, h) for n, h in COLOURS]
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tray_a3.pdf")
    write_pages(out, A3, streams)
    print(out, len(streams), "pages", f"net {NET_W:.2f} x {NET_H:.2f}")


if __name__ == "__main__":
    main()
