#!/usr/bin/env python3
"""Generate vector PDF dielines (1:1 scale) for the Printella blind box and display tray.

Writes raw PDF by hand so we control every operator:
  * optional-content layer "DIELINE" (plus LABEL / BLEED / SAFE helper layers)
  * spot colour /Dieline (Separation, alternate 100% K), 0.25 pt, stroke only, overprint
  * solid = cut, dashed = fold, no fills anywhere, no page background (transparent)
All geometry below is in centimetres; y axis points up.
"""
import math
import os
import zlib

from shapely.geometry import Polygon
from shapely.ops import unary_union

CM = 72 / 2.54          # points per cm
MM = CM / 10
K = 0.5522847498         # cubic bezier circle constant

A4 = (297, 210)
A3 = (420, 297)
A2 = (594, 420)


# --------------------------------------------------------------------------- path helpers
class Path:
    """Ops: ('M',p) ('L',p) ('C',c1,c2,p) ('Z',)."""

    def __init__(self, start):
        self.ops = [("M", start)]
        self.cur = start

    def L(self, *pts):
        for p in pts:
            self.ops.append(("L", p))
            self.cur = p
        return self

    def C(self, c1, c2, p):
        self.ops.append(("C", c1, c2, p))
        self.cur = p
        return self

    def corner(self, corner, nxt, r):
        """Line toward `corner`, round it with radius r, finishing on the way to `nxt` (90 deg corners)."""
        if r <= 0:
            return self.L(corner)
        cx, cy = corner
        px, py = self.cur
        d_in = _unit(px - cx, py - cy)
        d_out = _unit(nxt[0] - cx, nxt[1] - cy)
        a = (cx + d_in[0] * r, cy + d_in[1] * r)
        b = (cx + d_out[0] * r, cy + d_out[1] * r)
        self.L(a)
        self.C((a[0] - d_in[0] * r * K, a[1] - d_in[1] * r * K),
               (b[0] - d_out[0] * r * K, b[1] - d_out[1] * r * K), b)
        return self

    def Z(self):
        self.ops.append(("Z",))
        return self

    def sample(self, step=0.02):
        pts = []
        cur = None
        for op in self.ops:
            if op[0] in "ML":
                cur = op[1]
                pts.append(cur)
            elif op[0] == "C":
                p0, c1, c2, p3 = cur, op[1], op[2], op[3]
                n = max(4, int(_dist(p0, p3) / step))
                for i in range(1, n + 1):
                    t = i / n
                    mt = 1 - t
                    pts.append((
                        mt**3 * p0[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t**3 * p3[0],
                        mt**3 * p0[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t**3 * p3[1]))
                cur = p3
        return pts


def _unit(x, y):
    d = math.hypot(x, y)
    return (x / d, y / d)


def _dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def poly_path(pts, closed=True):
    p = Path(pts[0])
    p.L(*pts[1:])
    if closed:
        p.Z()
    return p


def line(a, b):
    return poly_path([a, b], closed=False)


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def shapely_to_paths(geom):
    geoms = getattr(geom, "geoms", [geom])
    out = []
    for g in geoms:
        if g.is_empty:
            continue
        out.append(poly_path(list(g.exterior.coords)[:-1]))
        for ring in g.interiors:
            out.append(poly_path(list(ring.coords)[:-1]))
    return out


def bbox(paths):
    xs, ys = [], []
    for p in paths:
        for x, y in p.sample():
            xs.append(x)
            ys.append(y)
    return min(xs), min(ys), max(xs), max(ys)


# --------------------------------------------------------------------------- PDF writer
def fmt(v):
    s = f"{v:.3f}".rstrip("0").rstrip(".")
    return s if s not in ("-0", "") else "0"


def write_pdf(filename, page_mm, layers, labels):
    """layers: list of (name, colour, [(paths, dash)]) ; colour 'spot' or a CMYK tuple.
    labels: list of (x_pt, y_pt, size, text) drawn on the LABEL layer."""
    W, H = page_mm[0] * MM, page_mm[1] * MM
    content = []
    layer_names = [l[0] for l in layers] + (["LABEL"] if labels else [])

    content.append("/GS0 gs")
    for i, (name, colour, groups) in enumerate(layers):
        content.append(f"/OC /oc{i} BDC q")
        if colour == "spot":
            content.append("/CS0 CS 1 SCN")
        else:
            content.append("{} {} {} {} K".format(*colour))
        content.append("0.25 w 0 J 0 j 4 M")
        for paths, dash in groups:
            content.append(f"[{' '.join(fmt(d) for d in dash)}] 0 d" if dash else "[] 0 d")
            for p in paths:
                seg = []
                for op in p.ops:
                    if op[0] == "M":
                        seg.append(f"{fmt(op[1][0]*CM)} {fmt(op[1][1]*CM)} m")
                    elif op[0] == "L":
                        seg.append(f"{fmt(op[1][0]*CM)} {fmt(op[1][1]*CM)} l")
                    elif op[0] == "C":
                        seg.append(" ".join(f"{fmt(c[0]*CM)} {fmt(c[1]*CM)}" for c in op[1:]) + " c")
                    elif op[0] == "Z":
                        seg.append("h")
                seg.append("S")
                content.append(" ".join(seg))
        content.append("Q EMC")
    if labels:
        i = len(layers)
        content.append(f"/OC /oc{i} BDC q 0 0 0 1 k BT")
        for x, y, size, text in labels:
            t = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            content.append(f"/F1 {fmt(size)} Tf 1 0 0 1 {fmt(x)} {fmt(y)} Tm ({t}) Tj")
        content.append("ET Q EMC")

    stream = zlib.compress("\n".join(content).encode("latin-1"))

    objs = {}
    n_layers = len(layer_names)
    # object numbering
    CAT, PAGES, PAGE, CONT, FONT, FUNC, GS = 1, 2, 3, 4, 5, 6, 7
    OCG0 = 8
    oc_refs = [OCG0 + i for i in range(n_layers)]
    refs = " ".join(f"{r} 0 R" for r in oc_refs)
    objs[CAT] = (f"<< /Type /Catalog /Pages {PAGES} 0 R /OCProperties << /OCGs [{refs}] "
                 f"/D << /Name (Layers) /Order [{refs}] /ON [{refs}] /OFF [] >> >> >>")
    objs[PAGES] = f"<< /Type /Pages /Kids [{PAGE} 0 R] /Count 1 >>"
    props = " ".join(f"/oc{i} {r} 0 R" for i, r in enumerate(oc_refs))
    box = f"[0 0 {fmt(W)} {fmt(H)}]"
    objs[PAGE] = (f"<< /Type /Page /Parent {PAGES} 0 R /MediaBox {box} /TrimBox {box} /CropBox {box} "
                  f"/Resources << /Font << /F1 {FONT} 0 R >> "
                  f"/ColorSpace << /CS0 [/Separation /Dieline /DeviceCMYK {FUNC} 0 R] >> "
                  f"/ExtGState << /GS0 {GS} 0 R >> /Properties << {props} >> >> "
                  f"/Contents {CONT} 0 R >>")
    objs[CONT] = (f"<< /Length {len(stream)} /Filter /FlateDecode >>", stream)
    objs[FONT] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
    objs[FUNC] = "<< /FunctionType 2 /Domain [0 1] /C0 [0 0 0 0] /C1 [0 0 0 1] /N 1 >>"
    objs[GS] = "<< /Type /ExtGState /OP true /op true /OPM 1 >>"
    for i, name in enumerate(layer_names):
        objs[OCG0 + i] = f"<< /Type /OCG /Name ({name}) >>"

    out = bytearray(b"%PDF-1.6\n%\xe2\xe3\xcf\xd3\n")
    offsets = {}
    for num in sorted(objs):
        offsets[num] = len(out)
        body = objs[num]
        out += f"{num} 0 obj\n".encode()
        if isinstance(body, tuple):
            out += body[0].encode() + b"\nstream\n" + body[1] + b"\nendstream"
        else:
            out += body.encode()
        out += b"\nendobj\n"
    xref = len(out)
    total = max(objs) + 1
    out += f"xref\n0 {total}\n0000000000 65535 f \n".encode()
    for num in range(1, total):
        out += f"{offsets[num]:010d} 00000 n \n".encode()
    out += (f"trailer\n<< /Size {total} /Root {CAT} 0 R >>\nstartxref\n{xref}\n%%EOF\n").encode()
    with open(filename, "wb") as f:
        f.write(out)


def place(page_mm, paths_for_bbox, layers, label_lines, label_origin_cm, size=7):
    """Translate everything so the net's bbox is centred on the page."""
    x0, y0, x1, y1 = bbox(paths_for_bbox)
    pw, ph = page_mm[0] / 10, page_mm[1] / 10
    dx = (pw - (x1 - x0)) / 2 - x0
    dy = (ph - (y1 - y0)) / 2 - y0
    for _, _, groups in layers:
        for paths, _ in groups:
            for p in paths:
                p.ops = [(op[0],) + tuple((q[0] + dx, q[1] + dy) for q in op[1:]) for op in p.ops]
    lx, ly = (label_origin_cm[0] + dx) * CM, (label_origin_cm[1] + dy) * CM
    labels = [(lx, ly - i * size * 1.35, size, t) for i, t in enumerate(label_lines)]
    margins = ((x0 + dx) * 10, (pw - (x1 + dx)) * 10, (y0 + dy) * 10, (ph - (y1 + dy)) * 10)
    return labels, margins


# --------------------------------------------------------------------------- ITEM 1: blind box
def blind_box():
    """Straight tuck end, 6 x 6 x 8 cm. Fold-to-fold panel sizes are the finished size.

    Fit allowances for ~0.3 mm card stock (T = board thickness):
      * tuck flap: full 6.0 cm at its fold (snug = friction hold), sides taper straight to
        5.7 cm at the tip so it slides down inside the front wall (inside width ~5.94 cm).
      * dust flaps: 1 mm narrower on the FRONT side so the tuck can pass between the dust flap
        and the front wall; back side shares one straight slit with the end flap.
      * dust flaps: back edge slants 1 mm at the tip so it clears the back wall thickness.
      * glue flap: starts 0.5 mm in from top/bottom and tapers 4 mm, so it never blocks the
        folded dust flaps or end flaps.
    """
    g = 1.5            # glue flap
    w = 6.0            # panel width (W = D = 6)
    h = 8.0            # body height
    lid = 6.0          # end flap depth
    tuck = 1.5         # tuck flap depth
    dust = 2.0         # dust flap depth (rectangles)
    df = 0.1           # dust flap clearance on the front side (2 x T + play)
    tt = 0.15          # tuck taper per side at the tip
    taper = 0.4        # glue flap taper (about 15 deg)
    go = 0.05          # glue flap set 0.5 mm in from top/bottom at its fold (clears folded dust flaps)
    db = 0.1           # dust flap back edge slants 1 mm at the tip (clears back wall thickness)

    xA, xB, xC, xD, xE = g, g + w, g + 2 * w, g + 3 * w, g + 4 * w   # 1.5 7.5 13.5 19.5 25.5

    def tuck_out(p, x0, x1, y_fold, sign):
        """Continue path p (at (x0, y_fold)) around a tuck flap ending at (x1, y_fold)."""
        yt = y_fold + sign * tuck
        d = 1 if x1 > x0 else -1
        p.L((x0 + d * tt, yt), (x1 - d * tt, yt), (x1, y_fold))

    # outer contour, one closed path (counter-clockwise from glue flap bottom)
    # panels: A = FRONT, B = RIGHT SIDE, C = BACK (carries both end flaps), D = LEFT SIDE
    p = Path((xA, 0))
    p.L((xA, go), (0, go + taper), (0, h - go - taper), (xA, h - go), (xA, h))  # glue flap
    p.L((xB + df, h))                                           # FRONT top (cut) + 1 mm clearance
    p.L((xB + df, h + dust), (xC - db, h + dust), (xC, h))           # dust flap on RIGHT SIDE (top)
    p.L((xC, h + lid))                                          # top end flap on BACK
    tuck_out(p, xC, xD, h + lid, +1)
    p.L((xD, h))
    p.L((xD + db, h + dust), (xE - df, h + dust), (xE - df, h))      # dust flap on LEFT SIDE (top)
    p.L((xE, h), (xE, 0), (xE - df, 0))                         # LEFT SIDE free edge
    p.L((xE - df, -dust), (xD + db, -dust), (xD, 0))                 # dust flap on LEFT SIDE (bottom)
    p.L((xD, -lid))                                             # bottom end flap on BACK
    tuck_out(p, xD, xC, -lid, -1)
    p.L((xC, 0))
    p.L((xC - db, -dust), (xB + df, -dust), (xB + df, 0))            # dust flap on RIGHT SIDE (bottom)
    p.L((xA, 0))                                                # FRONT bottom (cut)
    p.Z()
    cuts = [p]

    folds = [line((xA, go), (xA, h - go))] + [line((x, 0), (x, h)) for x in (xB, xC, xD)]
    folds += [line((xB + df, h), (xE - df, h)), line((xB + df, 0), (xE - df, 0))]
    folds += [line((xC, h + lid), (xD, h + lid)), line((xC, -lid), (xD, -lid))]

    def tuck_poly(y_fold, sign):
        yt = y_fold + sign * tuck
        return Polygon([(xC, y_fold), (xC + tt, yt), (xD - tt, yt), (xD, y_fold)])

    glue = Polygon([(xA, go), (0, go + taper), (0, h - go - taper), (xA, h - go)])
    printable = [Polygon(rect(x, 0, x + w, h)) for x in (xA, xB, xC, xD)]
    printable += [Polygon(rect(xC, h, xD, h + lid)), Polygon(rect(xC, -lid, xD, 0))]
    printable += [tuck_poly(h + lid, +1), tuck_poly(-lid, -1)]
    printable += [Polygon([(xB + df, h), (xC, h), (xC - db, h + dust), (xB + df, h + dust)]),
                  Polygon([(xB + df, 0), (xB + df, -dust), (xC - db, -dust), (xC, 0)]),
                  Polygon([(xD, h), (xE - df, h), (xE - df, h + dust), (xD + db, h + dust)]),
                  Polygon([(xD, 0), (xD + db, -dust), (xE - df, -dust), (xE - df, 0)])]

    bleed = unary_union(printable + [glue]).buffer(0.3, join_style=2, mitre_limit=3)
    safe = [pp.buffer(-0.3, join_style=2) for pp in printable]   # glue flap stays unprinted

    layers = [
        ("DIELINE", "spot", [(cuts, None), (folds, [6, 3])]),
        ("BLEED 3mm", (0, 1, 0, 0), [(shapely_to_paths(bleed), None)]),
        ("SAFE 3mm", (1, 0, 0, 0), [(sum((shapely_to_paths(s) for s in safe), []), [1.5, 1.5])]),
    ]
    x0, y0, x1, y1 = bbox(cuts)
    net = (x1 - x0, y1 - y0)
    b = bleed.bounds
    label = [
        "BLIND BOX - straight-tuck end, glued side seam",
        "Finished size: 6 x 6 x 8 cm (W x D x H)",
        f"Flat net: {net[0]:.1f} x {net[1]:.1f} cm (with 3 mm bleed {b[2]-b[0]:.1f} x {b[3]-b[1]:.1f} cm)",
        "Net exceeds A4 landscape (29.7 x 21 cm): not scaled,",
        "page is A3 landscape (42 x 29.7 cm)",
        "PRINT AT 100%, DO NOT FIT TO PAGE",
    ]
    # label sits in the empty area above glue flap / panel A, clear of the bleed line
    return layers, cuts + [poly_path(list(bleed.exterior.coords)[:-1])], label, (0.2, 14.9), net


# --------------------------------------------------------------------------- ITEM 2: display tray
def display_box():
    W, D, Hw = 19.0, 13.0, 8.5     # interior footprint and wall height
    back_h = Hw + 6.0              # raised back panel (shoulders)
    arch = 1.5                     # arch rise above shoulders, centred
    arch_x0, arch_x1 = 3.0, 16.0
    r_top = 0.5                    # back panel top corner radius
    inner = 8.3                    # inner (fold-down) side wall, 2 mm shorter than outer
    inner_taper = 0.3
    tab_y0, tab_y1, tab_d, tab_t = 5.0, 8.0, 1.0, 0.3   # locking tab on inner side wall
    cf_w, cf_t = 4.5, 0.5          # corner flap width and taper
    slot_off, slot_w, slot_pad = 0.05, 0.25, 0.15

    xl_o, xl_i, xl_t = -Hw, -Hw - inner, -Hw - inner - tab_d       # -8.5, -16.8, -17.8
    xr_o, xr_i, xr_t = W + Hw, W + Hw + inner, W + Hw + inner + tab_d
    yb = D + back_h                                                # 27.5 shoulders
    mid = W / 2

    p = Path((0, -Hw))
    p.L((W, -Hw))                                                  # front wall top edge
    # right front corner flap
    p.L((W + 0.3, -Hw), (W + cf_w, -Hw + 0.3), (W + cf_w, -cf_t), (W, 0))
    # right side wall outer + inner (with locking tab)
    p.L((xr_o, 0), (xr_i, inner_taper), (xr_i, tab_y0), (xr_t, tab_y0 + tab_t),
        (xr_t, tab_y1 - tab_t), (xr_i, tab_y1), (xr_i, D - inner_taper), (xr_o, D), (W, D))
    # right back corner flap
    p.L((W + cf_w, D + cf_t), (W + cf_w, D + Hw - 0.3), (W + 0.3, D + Hw), (W, D + Hw))
    # back panel with arch
    p.corner((W, yb), (0, yb), r_top)
    p.L((arch_x1, yb))
    span = (arch_x1 - arch_x0) / 2
    p.C((arch_x1 - span * 0.4, yb), (mid + span * 0.45, yb + arch), (mid, yb + arch))
    p.C((mid - span * 0.45, yb + arch), (arch_x0 + span * 0.4, yb), (arch_x0, yb))
    p.corner((0, yb), (0, D), r_top)
    p.L((0, D + Hw))
    # left back corner flap
    p.L((-0.3, D + Hw), (-cf_w, D + Hw - 0.3), (-cf_w, D + cf_t), (0, D))
    # left side wall outer + inner (with locking tab)
    p.L((xl_o, D), (xl_i, D - inner_taper), (xl_i, tab_y1), (xl_t, tab_y1 - tab_t),
        (xl_t, tab_y0 + tab_t), (xl_i, tab_y0), (xl_i, inner_taper), (xl_o, 0), (0, 0))
    # left front corner flap
    p.L((-cf_w, -cf_t), (-cf_w, -Hw + 0.3), (-0.3, -Hw))
    p.Z()

    slots = [poly_path(rect(slot_off, tab_y0 - slot_pad, slot_off + slot_w, tab_y1 + slot_pad)),
             poly_path(rect(W - slot_off - slot_w, tab_y0 - slot_pad, W - slot_off, tab_y1 + slot_pad))]
    cuts = [p] + slots

    folds = [
        line((0, 0), (W, 0)), line((0, D), (W, D)),               # base / front, base / back
        line((0, 0), (0, D)), line((W, 0), (W, D)),               # base / sides
        line((xl_o, 0), (xl_o, D)), line((xr_o, 0), (xr_o, D)),   # outer / inner side walls
        line((xl_i, tab_y0), (xl_i, tab_y1)), line((xr_i, tab_y0), (xr_i, tab_y1)),  # tabs
        line((0, -Hw), (0, 0)), line((W, -Hw), (W, 0)),           # front corner flaps
        line((0, D), (0, D + Hw)), line((W, D), (W, D + Hw)),     # back corner flaps
    ]
    layers = [("DIELINE", "spot", [(cuts, None), (folds, [6, 3])])]
    x0, y0, x1, y1 = bbox(cuts)
    net = (x1 - x0, y1 - y0)
    label = [
        "DISPLAY BOX FOR 6 BLIND BOXES - open-top tray, raised arched back",
        f"Finished interior: 19 x 13 x 8.5 cm (W x D x H); back panel {back_h:.1f} cm + {arch:.1f} cm arch",
        "Grid: 3 x 2 cells for 6 x 6 cm boxes; tape-free (tab locks + corner flaps)",
        f"Flat net: {net[0]:.1f} x {net[1]:.1f} cm",
        "NET EXCEEDS A4 LANDSCAPE (29.7 x 21 cm): NOT SCALED,",
        "page is A2 landscape (59.4 x 42 cm)",
        "PRINT AT 100%, DO NOT FIT TO PAGE",
    ]
    # label in the empty area above the left side walls
    return layers, cuts, label, (-17.6, 28.6), net


def main():
    out_dir = os.path.dirname(os.path.abspath(__file__))
    for fname, builder, page in (("blind_box_dieline.pdf", blind_box, A3),
                                 ("display_box_dieline.pdf", display_box, A2)):
        layers, bb_paths, label, origin, net = builder()
        labels, margins = place(page, bb_paths, layers, label, origin)
        write_pdf(os.path.join(out_dir, fname), page, layers, labels)
        print(f"{fname}: net {net[0]:.2f} x {net[1]:.2f} cm, page {page[0]}x{page[1]} mm, "
              f"margins L/R/B/T mm = {', '.join(f'{m:.1f}' for m in margins)}")


if __name__ == "__main__":
    main()
