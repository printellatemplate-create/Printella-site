#!/usr/bin/env python3
"""Display tray for 6 blind boxes (3 across x 2 deep), A2 landscape, 1:1 scale.

Every piece is a plain rectangle (straight, square lines only) so it can be rebuilt in Canva.
Tape-free: double side walls fold down inside and their TAB locks into a SLOT in the base;
the front/back CORNER FLAPS are trapped inside the double side walls.

Sizing (card stock T ~ 0.3 mm, blind box outside ~6.03 cm):
  inside needed  = 3 x 6 + 4 x 0.5 = 20.0 cm wide,  2 x 6 + 3 x 0.5 = 13.5 cm deep
  base           = 20.2 x 13.6 cm (double side walls + corner flaps take ~1 mm per side,
                   front/back walls ~0.3 mm each) -> inside stays 20.0 x 13.5 cm
Outputs: tray_colors.pdf (guide, Canva sizes, 10 colours) and display_box_dieline.pdf (DIELINE layer).
"""
import os
import zlib

from shapely.geometry import LineString, MultiLineString, Polygon, box
from shapely.ops import linemerge, unary_union

from make_color_blind_boxes import COLOURS, Text, path_ops
from make_dielines import A2, CM, Path, fmt, write_pdf

BW, BD = 20.2, 13.6        # base (fold to fold)
HW = 8.5                   # front + side wall height
HB = HW + 6.0              # back wall height (6 cm higher than the front)
INNER = 8.3                # inner side wall (2 mm shorter so its tab reaches the base)
IN_END = 0.1               # inner side wall 1 mm short at each end
TAB_W, TAB_D = 3.0, 1.0    # locking tab
SLOT_W, SLOT_L, SLOT_OFF = 0.25, 3.2, 0.05
CF_W, CF_H = 4.5, 8.4      # corner flaps (1 mm shorter than the wall)

XL_O, XL_I, XL_T = -HW, -HW - INNER, -HW - INNER - TAB_D          # -8.5, -16.8, -17.8
XR_O, XR_I, XR_T = BW + HW, BW + HW + INNER, BW + HW + INNER + TAB_D
TY0, TY1 = BD / 2 - TAB_W / 2, BD / 2 + TAB_W / 2
SY0, SY1 = BD / 2 - SLOT_L / 2, BD / 2 + SLOT_L / 2

PIECES = [  # name, x0, y0, x1, y1  (net coordinates, cm, y up; base bottom-left = 0,0)
    ("BASE", 0, 0, BW, BD),
    ("FRONT", 0, -HW, BW, 0),
    ("BACK", 0, BD, BW, BD + HB),
    ("LEFT SIDE - labas", XL_O, 0, 0, BD),
    ("LEFT SIDE - loob", XL_I, IN_END, XL_O, BD - IN_END),
    ("LEFT TAB", XL_T, TY0, XL_I, TY1),
    ("RIGHT SIDE - labas", BW, 0, XR_O, BD),
    ("RIGHT SIDE - loob", XR_O, IN_END, XR_I, BD - IN_END),
    ("RIGHT TAB", XR_I, TY0, XR_T, TY1),
    ("CORNER FLAP - front left", -CF_W, -CF_H, 0, 0),
    ("CORNER FLAP - front right", BW, -CF_H, BW + CF_W, 0),
    ("CORNER FLAP - back left", -CF_W, BD, 0, BD + CF_H),
    ("CORNER FLAP - back right", BW, BD, BW + CF_W, BD + CF_H),
]
SLOTS = [("SLOT - left (butas)", SLOT_OFF, SY0, SLOT_OFF + SLOT_W, SY1),
         ("SLOT - right (butas)", BW - SLOT_OFF - SLOT_W, SY0, BW - SLOT_OFF, SY1)]
FOLDS = [
    ((0, 0), (BW, 0)), ((0, BD), (BW, BD)), ((0, 0), (0, BD)), ((BW, 0), (BW, BD)),
    ((XL_O, IN_END), (XL_O, BD - IN_END)), ((XR_O, IN_END), (XR_O, BD - IN_END)),
    ((XL_I, TY0), (XL_I, TY1)), ((XR_I, TY0), (XR_I, TY1)),
    ((0, -CF_H), (0, 0)), ((BW, -CF_H), (BW, 0)), ((0, BD), (0, BD + CF_H)), ((BW, BD), (BW, BD + CF_H)),
]
NET_X0, NET_Y1 = XL_T, BD + HB          # net left edge and top edge
NET_W, NET_H = XR_T - XL_T, BD + HB + HW


def to_paths(geom):
    geoms = getattr(geom, "geoms", [geom])
    out = []
    for g in geoms:
        coords = list(g.coords) if g.geom_type == "LineString" else list(g.exterior.coords)
        p = Path(coords[0])
        p.L(*coords[1:])
        out.append(p)
    return out


def geometry():
    """Cut lines = every rectangle edge that is not a hinge (shared non-hinge edges become one slit)."""
    edges = unary_union([box(*r[1:]).boundary for r in PIECES])
    folds = unary_union([LineString(f) for f in FOLDS])
    cut = linemerge(edges.difference(folds))
    slots = [box(*s[1:]) for s in SLOTS]
    cuts = to_paths(cut) + to_paths(MultiLineString([list(s.exterior.coords) for s in slots]))
    fold_paths = to_paths(MultiLineString([list(f) for f in FOLDS]))
    solid = unary_union([box(*r[1:]) for r in PIECES]).buffer(1e-4, join_style=2)
    bleed = solid.buffer(0.3 - 1e-4, join_style=2, mitre_limit=3)
    bleed_path = to_paths(Polygon(bleed.exterior))[0]
    bleed_path.Z()
    pw, ph = A2[0] / 10, A2[1] / 10
    bx0, by0, bx1, by1 = bleed.bounds
    dx = (pw - (bx1 - bx0)) / 2 - bx0
    dy = (ph - (by1 - by0)) / 2 - by0
    return cuts, fold_paths, bleed_path, dx, dy


def guide_page():
    cuts, folds, _, dx, dy = geometry()
    s = ["0 0 0 RG 0.75 w 1 j [] 0 d " + " ".join(path_ops(p, dx, dy) + " S" for p in cuts),
         "[6 3] 0 d " + " ".join(path_ops(p, dx, dy) + " S" for p in folds)]
    t = Text(dx, dy)
    big = {"BASE": ("BASE", "(ilalim - gray na tuldok = puwesto ng 6 blind box, hindi gupit/tupi)"),
           "FRONT": ("FRONT", "(harap - 8.5 cm)"),
           "BACK": ("BACK", "(likod - 14.5 cm, mas mataas ng 6 cm)")}
    for name, x0, y0, x1, y1 in PIECES:
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        if name == "BASE":
            t.centre(cx, cy, 11, "BASE (ilalim)")
        elif name in big:
            t.centre(cx, cy + 0.4, 18, big[name][0])
            t.centre(cx, cy - 0.6, 10, big[name][1], bold=False)
        elif "TAB" in name:
            t.centre(cx, cy, 8, "TAB", rotate=True)
        elif "CORNER" in name:
            t.centre(cx, cy + 0.3, 9, "CORNER")
            t.centre(cx, cy - 0.3, 9, "FLAP")
        else:
            side, layer = name.split(" - ")
            t.centre(cx, cy + 0.4, 12, side)
            t.centre(cx, cy - 0.5, 9, "(" + layer + ")", bold=False)
    # base grid hint: where the 6 boxes stand
    s.append("0.6 G [1 3] 0 d 0.5 w")
    for i in range(3):
        for j in range(2):
            x0 = 0.1 + 0.5 + i * 6.5
            y0 = 0.05 + 0.5 + j * 6.5
            s.append(path_ops(Path((x0, y0)).L((x0 + 6, y0), (x0 + 6, y0 + 6), (x0, y0 + 6)).Z(), dx, dy) + " S")
    s.append("0 G")
    t.centre(0.18, SY0 - 0.5, 7, "SLOT", bold=True)
    t.centre(BW - 0.18, SY0 - 0.5, 7, "SLOT", bold=True)

    x, y = XL_T, BD + HB - 0.3
    t.left(x, y, 14, "FOLDING GUIDE - TRAY PARA SA 6 BLIND BOX", bold=True)
    y -= 0.7
    for line_ in [f"Actual size: net {NET_W:.1f} x {NET_H:.1f} cm. Loob ng tray: 20 x 13.5 cm, 8.5 cm taas.",
                  "Kasya ang 6 blind box (6 x 6 x 8 cm): 3 sa harap, 3 sa likod,",
                  "may 0.5 cm na puwang sa pagitan at sa gilid. Walang tape o glue.",
                  "Gray na tuldok sa BASE = puwesto ng 6 blind box (hindi gupit/tupi).",
                  "Hindi ito ipi-print sa tray - gabay lang ito."]:
        t.left(x, y, 9, line_)
        y -= 0.45
    y -= 0.3
    s.append(f"[] 0 d 0.75 w {fmt((x+dx)*CM)} {fmt((y+0.12+dy)*CM)} m {fmt((x+1.6+dx)*CM)} {fmt((y+0.12+dy)*CM)} l S")
    t.left(x + 1.9, y, 10, "SOLID = GUPITIN (cut) - pati ang 2 SLOT sa BASE", bold=True)
    y -= 0.6
    s.append(f"[6 3] 0 d {fmt((x+dx)*CM)} {fmt((y+0.12+dy)*CM)} m {fmt((x+1.6+dx)*CM)} {fmt((y+0.12+dy)*CM)} l S")
    t.left(x + 1.9, y, 10, "PUTOL-PUTOL = ITUPI (fold)", bold=True)

    steps = [
        ("PAANO I-FOLD:", True),
        ("1. Gupitin sa black line. Gupitin din ang 2 manipis na SLOT sa BASE.", False),
        ("2. Itupi pataas ang FRONT at BACK.", False),
        ("3. Itupi papasok ang 4 CORNER FLAP (papunta sa gilid).", False),
        ("4. Itupi pataas ang LEFT SIDE (labas) - nasa labas nito", False),
        ("    ang 2 corner flap.", False),
        ("5. Itupi pababa ang LEFT SIDE (loob) papasok sa tray,", False),
        ("    para natatakpan ang 2 corner flap.", False),
        ("6. Isuksok ang TAB sa SLOT sa BASE. Lock na - walang tape.", False),
        ("7. Gawin din sa RIGHT SIDE.", False),
        ("8. Ilagay ang 6 blind box: 3 sa harap, 3 sa likod.", False),
    ]
    x, y = BW + CF_W + 0.6, BD + HB - 0.3
    for line_, bold in steps:
        t.left(x, y, 11 if bold else 9, line_, bold=bold)
        y -= 0.5
    t.left(x, y - 0.3, 9, "PRINT AT 100% (Actual size), DO NOT FIT TO PAGE", bold=True)
    t.left(x, y - 0.8, 9, "Page: A2 landscape (59.4 x 42 cm) - hindi kasya sa A4/A3", bold=True)
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


def canva_page():
    _, _, _, dx, dy = geometry()
    page_h = A2[1] / 10
    t = Text(0, 0)
    y = page_h - 2.5
    t.left(2.5, y, 20, "SUKAT PARA SA CANVA - TRAY PARA SA 6 BLIND BOX", bold=True)
    y -= 1.0
    notes = [
        "Lahat ng piraso ay rectangle (walang pahilis). Lahat ng sukat ay sa CENTIMETERS (cm).",
        "X = layo mula sa KALIWANG gilid ng net.  Y = layo mula sa ITAAS na gilid ng net (pababa, gaya sa Canva).",
        f"Buong net: {NET_W:.1f} cm lapad x {NET_H:.1f} cm taas.  Canva page: A2 landscape, 59.4 x 42 cm.",
        f"Para naka-gitna: ilagay ang kaliwang-itaas na kanto ng net sa X = {NET_X0+dx:.2f} cm, "
        f"Y = {page_h-(NET_Y1+dy):.2f} cm ng page.",
        "Magkadikit ang dalawang rectangle = TUPI (fold).  Gilid na walang katabi = GUPIT (cut).",
        "Exception: CORNER FLAP at SIDE (labas) ay magkadikit pero GUGUPITIN ang pagitan nila (hiwalay sila).",
    ]
    for n in notes:
        t.left(2.5, y, 12, n)
        y -= 0.65
    y -= 0.6
    cols = [2.5, 14, 20, 26, 32]
    for c, head in zip(cols, ["PIRASO", "LAPAD (W)", "TAAS (H)", "X", "Y"]):
        t.left(c, y, 13, head, bold=True)
    s = [f"0 0 0 RG 0.75 w {fmt(2.5*CM)} {fmt((y-0.25)*CM)} m {fmt(37*CM)} {fmt((y-0.25)*CM)} l S"]
    y -= 0.85
    for name, x0, y0, x1, y1 in PIECES + SLOTS:
        vals = [name, f"{x1-x0:.2f} cm", f"{y1-y0:.2f} cm", f"{x0-NET_X0:.2f} cm", f"{NET_Y1-y1:.2f} cm"]
        for c, v in zip(cols, vals):
            t.left(c, y, 12, v, bold=(c == 2.5))
        y -= 0.7
    y -= 0.5
    for e in [
        "Bakit 20.2 x 13.6 cm ang BASE? Ang double na side wall at corner flaps ay kumakain ng ~1 mm bawat gilid,",
        "    kaya ang LOOB ng tray ay eksaktong 20 x 13.5 cm = 3 box x 6 cm + 4 x 0.5 cm puwang (lapad),",
        "    2 box x 6 cm + 3 x 0.5 cm puwang (lalim).",
        "Bakit 8.3 cm ang SIDE (loob)? 2 mm na mas maikli para umabot ang TAB sa SLOT nang hindi umuumbok.",
        "Bakit 8.4 cm ang CORNER FLAP? 1 mm na mas maikli para hindi sumilip sa ibabaw ng side wall.",
        "Ang SLOT ay butas (gugupitin ang 4 na gilid at tatanggalin ang loob).",
        "PRINT AT 100% (Actual size), DO NOT FIT TO PAGE.",
    ]:
        t.left(2.5, y, 12, e)
        y -= 0.6
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


def colour_page(name, hexcol):
    cuts, _, bleed, dx, dy = geometry()
    r, g, b = (int(hexcol[i:i + 2], 16) / 255 for i in (0, 2, 4))
    t = Text(dx, dy)
    lines = [f"TRAY PARA SA 6 BLIND BOX - {name.upper()}",
             "Loob: 20 x 13.5 x 8.5 cm, likod 14.5 cm. Kasya ang 6 blind box (6 x 6 x 8 cm).",
             f"Flat net: {NET_W:.1f} x {NET_H:.1f} cm (colour runs 3 mm past the cut line)",
             "Cut on the black line only, pati ang 2 SLOT. Fold: see page 1. Canva sizes: page 2.",
             "PRINT AT 100%, DO NOT FIT TO PAGE - A2 landscape"]
    for i, l in enumerate(lines):
        t.left(XL_T, BD + HB - 0.3 - i * 0.45, 9, l)
    s = [f"{r:.4f} {g:.4f} {b:.4f} rg {path_ops(bleed, dx, dy)} f",
         "0 0 0 RG 0.5 w 1 j [] 0 d " + " ".join(path_ops(p, dx, dy) + " S" for p in cuts),
         t.stream()]
    return zlib.compress("\n".join(s).encode("latin-1"))


def write_pages(path, page_mm, streams):
    Wpt, Hpt = page_mm[0] * CM / 10, page_mm[1] * CM / 10
    CAT, PAGES, F1, F2 = 1, 2, 3, 4
    objs = {CAT: f"<< /Type /Catalog /Pages {PAGES} 0 R >>",
            F1: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
            F2: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"}
    bx = f"[0 0 {fmt(Wpt)} {fmt(Hpt)}]"
    kids = []
    for i, st in enumerate(streams):
        pg, ct = 5 + 2 * i, 6 + 2 * i
        objs[pg] = (f"<< /Type /Page /Parent {PAGES} 0 R /MediaBox {bx} /TrimBox {bx} "
                    f"/Resources << /Font << /F1 {F1} 0 R /F2 {F2} 0 R >> >> /Contents {ct} 0 R >>")
        objs[ct] = (f"<< /Length {len(st)} /Filter /FlateDecode >>", st)
        kids.append(f"{pg} 0 R")
    objs[PAGES] = f"<< /Type /Pages /Kids [{' '.join(kids)}] /Count {len(kids)} >>"
    out = bytearray(b"%PDF-1.6\n%\xe2\xe3\xcf\xd3\n")
    offs = {}
    for k in sorted(objs):
        offs[k] = len(out)
        body = objs[k]
        out += f"{k} 0 obj\n".encode()
        out += (body[0].encode() + b"\nstream\n" + body[1] + b"\nendstream") if isinstance(body, tuple) else body.encode()
        out += b"\nendobj\n"
    xref, total = len(out), max(objs) + 1
    out += f"xref\n0 {total}\n0000000000 65535 f \n".encode()
    out += b"".join(f"{offs[k]:010d} 00000 n \n".encode() for k in range(1, total))
    out += f"trailer\n<< /Size {total} /Root {CAT} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    open(path, "wb").write(out)


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    streams = [guide_page(), canva_page()] + [colour_page(n, h) for n, h in COLOURS]
    write_pages(os.path.join(here, "tray_colors.pdf"), A2, streams)

    # plain dieline file (DIELINE layer, spot colour, 0.25 pt) for print shops
    cuts, folds, _, dx, dy = geometry()
    for p in cuts + folds:
        p.ops = [(op[0],) + tuple((q[0] + dx, q[1] + dy) for q in op[1:]) for op in p.ops]
    lx, ly = (XL_T + dx) * CM, (BD + HB - 0.3 + dy) * CM
    label = ["DISPLAY TRAY FOR 6 BLIND BOXES (3 x 2), open top, raised back",
             "Finished inside: 20 x 13.5 x 8.5 cm (W x D x H); back panel 14.5 cm",
             f"Flat net: {NET_W:.1f} x {NET_H:.1f} cm",
             "NET EXCEEDS A4 LANDSCAPE (29.7 x 21 cm): NOT SCALED, page is A2 landscape",
             "PRINT AT 100%, DO NOT FIT TO PAGE"]
    write_pdf(os.path.join(here, "display_box_dieline.pdf"), A2,
              [("DIELINE", "spot", [(cuts, None), (folds, [6, 3])])],
              [(lx, ly - i * 9.5, 7, l) for i, l in enumerate(label)])
    print(f"net {NET_W:.2f} x {NET_H:.2f} cm; {len(streams)} pages")


if __name__ == "__main__":
    main()
