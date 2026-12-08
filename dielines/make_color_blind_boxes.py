#!/usr/bin/env python3
"""Blind box (6 x 6 x 8 cm) colour sheets, A3 landscape, 1:1 scale.

Page 1  : folding guide - cut line, dashed fold lines, panel names (FRONT, BACK, ...) and steps.
Page 2+ : one page per colour - net filled with flat colour (3 mm past the cut line)
          and a single solid cut line. No fold / score lines on the colour pages.
All pages use the same placement, so the guide lines up exactly with every colour page.
"""
import os
import zlib

from reportlab.pdfbase.pdfmetrics import stringWidth

from make_dielines import A3, CM, bbox, blind_box, fmt

COLOURS = [  # (name, hex)
    ("Pastel Pink", "F8C8DC"),
    ("Pastel Blue", "BFDFF5"),
    ("Pastel Mint", "C8F0D8"),
    ("Pastel Yellow", "FFF1B8"),
    ("Pastel Lavender", "DCCCF5"),
    ("Solid Red", "E53935"),
    ("Solid Blue", "1E63D6"),
    ("Solid Green", "2E9E4F"),
    ("Solid Yellow", "FFC107"),
    ("Solid Purple", "7B3FBF"),
]

# net coordinates (cm) from make_dielines.blind_box
G, W, H, LID, TUCK, DUST = 1.5, 6.0, 8.0, 6.0, 1.5, 2.0
XA, XB, XC, XD, XE = G, G + W, G + 2 * W, G + 3 * W, G + 4 * W


def path_ops(p, dx, dy):
    seg = []
    for op in p.ops:
        if op[0] in "ML":
            seg.append(f"{fmt((op[1][0]+dx)*CM)} {fmt((op[1][1]+dy)*CM)} {op[0].lower()}")
        elif op[0] == "C":
            seg.append(" ".join(f"{fmt((c[0]+dx)*CM)} {fmt((c[1]+dy)*CM)}" for c in op[1:]) + " c")
        else:
            seg.append("h")
    return " ".join(seg)


def esc(t):
    return t.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


class Text:
    def __init__(self, dx, dy):
        self.dx, self.dy, self.out = dx, dy, []

    def left(self, x, y, size, t, bold=False):
        f = "F2" if bold else "F1"
        self.out.append(f"/{f} {fmt(size)} Tf 1 0 0 1 {fmt((x+self.dx)*CM)} {fmt((y+self.dy)*CM)} Tm ({esc(t)}) Tj")

    def centre(self, x, y, size, t, bold=True, rotate=False):
        """Centre text on net point (x, y) (cm)."""
        f, font = ("F2", "Helvetica-Bold") if bold else ("F1", "Helvetica")
        wpt = stringWidth(t, font, size)
        cx, cy = (x + self.dx) * CM, (y + self.dy) * CM
        if rotate:
            self.out.append(f"/{f} {fmt(size)} Tf 0 1 -1 0 {fmt(cx + size*0.35)} {fmt(cy - wpt/2)} Tm ({esc(t)}) Tj")
        else:
            self.out.append(f"/{f} {fmt(size)} Tf 1 0 0 1 {fmt(cx - wpt/2)} {fmt(cy - size*0.35)} Tm ({esc(t)}) Tj")

    def stream(self):
        return "0 0 0 rg BT\n" + "\n".join(self.out) + "\nET"


def geometry():
    layers, bb_paths, _, _, net = blind_box()
    cut = layers[0][2][0][0][0]
    folds = layers[0][2][1][0]
    bleed = bb_paths[-1]
    x0, y0, x1, y1 = bbox([cut, bleed])
    pw, ph = A3[0] / 10, A3[1] / 10
    dx = (pw - (x1 - x0)) / 2 - x0          # centre net (incl. bleed) on the page
    dy = (ph - (y1 - y0)) / 2 - y0
    return cut, folds, bleed, net, dx, dy


def guide_page():
    cut, folds, bleed, net, dx, dy = geometry()
    s = ["0 0 0 RG 0.75 w 1 j [] 0 d " + path_ops(cut, dx, dy) + " S",
         "[6 3] 0 d " + " ".join(path_ops(f, dx, dy) + " S" for f in folds)]
    t = Text(dx, dy)
    # panel names
    t.centre(XA / 2, H / 2, 9, "GLUE", rotate=True)
    t.centre((XA + XB) / 2, H / 2 + 0.4, 16, "FRONT")
    t.centre((XA + XB) / 2, H / 2 - 0.5, 8, "(harap)", bold=False)
    t.centre((XB + XC) / 2, H / 2 + 0.4, 13, "RIGHT SIDE")
    t.centre((XB + XC) / 2, H / 2 - 0.5, 8, "(kanang gilid)", bold=False)
    t.centre((XC + XD) / 2, H / 2 + 0.4, 16, "BACK")
    t.centre((XC + XD) / 2, H / 2 - 0.5, 8, "(likod)", bold=False)
    t.centre((XD + XE) / 2, H / 2 + 0.4, 13, "LEFT SIDE")
    t.centre((XD + XE) / 2, H / 2 - 0.5, 8, "(kaliwang gilid)", bold=False)
    t.centre((XC + XD) / 2, H + LID / 2 + 0.3, 14, "TOP")
    t.centre((XC + XD) / 2, H + LID / 2 - 0.5, 8, "(takip sa itaas)", bold=False)
    t.centre((XC + XD) / 2, -LID / 2 + 0.3, 14, "BOTTOM")
    t.centre((XC + XD) / 2, -LID / 2 - 0.5, 8, "(ilalim)", bold=False)
    t.centre((XC + XD) / 2, H + LID + TUCK / 2, 8, "TUCK - isuksok sa loob ng FRONT")
    t.centre((XC + XD) / 2, -LID - TUCK / 2, 8, "TUCK - isuksok sa loob ng FRONT")
    for x in (XB, XD):
        t.centre(x + W / 2, H + DUST / 2, 8, "DUST FLAP")
        t.centre(x + W / 2, -DUST / 2, 8, "DUST FLAP")

    # legend (top-left empty area) and steps (bottom-left empty area)
    t.left(0, 15.2, 12, "FOLDING GUIDE - BLIND BOX 6 x 6 x 8 cm", bold=True)
    t.left(0, 14.6, 8, f"Actual size: net is {net[0]:.1f} x {net[1]:.1f} cm. Pareho ang puwesto sa lahat ng colored page.")
    t.left(0, 14.15, 8, "Hindi ito ipi-print sa box - gabay lang ito.")
    ly1, ly2 = 13.3, 12.6
    s.append(f"[] 0 d 0.75 w {fmt((0+dx)*CM)} {fmt((ly1+0.1+dy)*CM)} m {fmt((1.6+dx)*CM)} {fmt((ly1+0.1+dy)*CM)} l S")
    s.append(f"[6 3] 0 d {fmt((0+dx)*CM)} {fmt((ly2+0.1+dy)*CM)} m {fmt((1.6+dx)*CM)} {fmt((ly2+0.1+dy)*CM)} l S")
    t.left(1.9, ly1, 9, "SOLID na linya = GUPITIN (cut)", bold=True)
    t.left(1.9, ly2, 9, "PUTOL-PUTOL na linya = ITUPI (fold)", bold=True)

    steps = [
        ("PAANO I-FOLD:", True),
        ("1. Gupitin ang box sa black line ng colored page.", False),
        ("2. Itupi lahat ng putol-putol na linya dito sa guide, PAPASOK", False),
        ("    (nasa labas dapat ang kulay). Gumamit ng ruler para diretso.", False),
        ("    Ang bawat tupi ay mula sa isang kanto ng cut line papunta sa katapat na kanto.", False),
        ("    TUCK: sukatin 1.5 cm mula sa dulo ng TOP / BOTTOM, doon itupi.", False),
        ("3. Lagyan ng glue ang GLUE flap. Idikit sa loob ng gilid ng LEFT SIDE.", False),
        ("    Magiging square na tubo: FRONT - RIGHT SIDE - BACK - LEFT SIDE.", False),
        ("4. Ilalim: itupi papasok ang 2 DUST FLAP, saka isara ang BOTTOM", False),
        ("    at isuksok ang TUCK sa loob ng FRONT.", False),
        ("5. Ilagay ang laman, tapos gawin din sa itaas (DUST FLAP, TOP, TUCK).", False),
    ]
    y = -2.9
    for line_, bold in steps:
        t.left(0, y, 8.5 if not bold else 10, line_, bold=bold)
        y -= 0.45
    t.left(0, y - 0.2, 8, "PRINT AT 100% (Actual size), DO NOT FIT TO PAGE - A3 landscape", bold=True)
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


DF, GO = 0.1, 0.1   # dust flap front clearance, glue flap end clearance (match make_dielines)
PIECES = [  # (name, x0, y0, x1, y1) in net coordinates, cm, y up
    ("GLUE flap", 0, GO, XA, H - GO),
    ("FRONT", XA, 0, XB, H),
    ("RIGHT SIDE", XB, 0, XC, H),
    ("BACK", XC, 0, XD, H),
    ("LEFT SIDE", XD, 0, XE, H),
    ("TOP", XC, H, XD, H + LID),
    ("TOP - TUCK", XC, H + LID, XD, H + LID + TUCK),
    ("BOTTOM", XC, -LID, XD, 0),
    ("BOTTOM - TUCK", XC, -LID - TUCK, XD, -LID),
    ("DUST FLAP - right side, top", XB + DF, H, XC, H + DUST),
    ("DUST FLAP - left side, top", XD, H, XE - DF, H + DUST),
    ("DUST FLAP - right side, bottom", XB + DF, -DUST, XC, 0),
    ("DUST FLAP - left side, bottom", XD, -DUST, XE - DF, 0),
]
NET_TOP = H + LID + TUCK      # 15.5: top edge of the net


def canva_page():
    """Table of every rectangle: size and position from the net's top-left corner (Canva style)."""
    _, _, _, net, dx, dy = geometry()
    page_h = A3[1] / 10
    t = Text(0, 0)
    y = page_h - 2.0
    t.left(2, y, 16, "SUKAT PARA SA CANVA - BLIND BOX 6 x 6 x 8 cm", bold=True)
    y -= 0.8
    notes = [
        "Lahat ng piraso ay rectangle (walang pahilis). Lahat ng sukat ay sa CENTIMETERS (cm).",
        "X = layo mula sa KALIWANG gilid ng net.  Y = layo mula sa ITAAS na gilid ng net (pababa, gaya sa Canva).",
        f"Buong net: {net[0]:.1f} cm lapad x {net[1]:.1f} cm taas.",
        f"Sa A3 landscape (42 x 29.7 cm), ilagay ang kaliwang-itaas na kanto ng net sa X = {0+dx:.2f} cm, "
        f"Y = {page_h-(NET_TOP+dy):.2f} cm para naka-gitna.",
        "Magkadikit ang mga rectangle: ang gilid na pinagdudugtungan ng dalawang piraso = TUPI (fold).",
        "Ang gilid na walang katabi = GUPIT (cut).",
    ]
    for n in notes:
        t.left(2, y, 9.5, n)
        y -= 0.5
    y -= 0.5
    cols = [2, 10.5, 15, 19.5, 24]
    for c, head in zip(cols, ["PIRASO", "LAPAD (W)", "TAAS (H)", "X", "Y"]):
        t.left(c, y, 10, head, bold=True)
    s = [f"0 0 0 RG 0.5 w {fmt(2*CM)} {fmt((y-0.2)*CM)} m {fmt(28*CM)} {fmt((y-0.2)*CM)} l S"]
    y -= 0.65
    for name, x0, y0, x1, y1 in PIECES:
        vals = [name, f"{x1-x0:.1f} cm", f"{y1-y0:.1f} cm", f"{x0:.1f} cm", f"{NET_TOP-y1:.1f} cm"]
        for c, v in zip(cols, vals):
            t.left(c, y, 10, v, bold=(c == 2))
        y -= 0.55
    y -= 0.4
    extra = [
        "Bakit 5.9 cm ang DUST FLAP? 1 mm na puwang sa gilid ng FRONT para dumaan ang TUCK - walang sisingit.",
        "Bakit 7.8 cm ang GLUE flap? 1 mm na mas maikli sa itaas at ibaba para hindi tumama sa DUST FLAP.",
        "Ang TUCK ay 6.0 cm (kasing-lapad ng TOP/BOTTOM). Kung masikip isuksok, gupitan nang konti ang 2 kanto sa dulo.",
        "PRINT AT 100% (Actual size), DO NOT FIT TO PAGE.",
    ]
    for e in extra:
        t.left(2, y, 9.5, e)
        y -= 0.5
    return zlib.compress(("\n".join(s) + "\n" + t.stream()).encode("latin-1"))


def colour_page(name, hexcol):
    cut, _, bleed, net, dx, dy = geometry()
    r, g, b = (int(hexcol[i:i + 2], 16) / 255 for i in (0, 2, 4))
    t = Text(dx, dy)
    lines = [
        f"BLIND BOX - {name.upper()}",
        "Finished size: 6 x 6 x 8 cm (W x D x H)",
        f"Flat net: {net[0]:.1f} x {net[1]:.1f} cm (colour runs 3 mm past the cut line)",
        "Cut on the black line only. Fold: see page 1 (guide). Canva sizes: page 2.",
        "PRINT AT 100%, DO NOT FIT TO PAGE - A3 landscape (net does not fit A4)",
    ]
    for i, l in enumerate(lines):
        t.left(0, 15.2 - i * 0.35, 7, l)
    s = [f"{r:.4f} {g:.4f} {b:.4f} rg {path_ops(bleed, dx, dy)} f",
         f"0 0 0 RG 0.5 w 1 j [] 0 d {path_ops(cut, dx, dy)} S",
         t.stream()]
    return zlib.compress("\n".join(s).encode("latin-1"))


def main():
    Wpt, Hpt = (v / 10 * CM for v in A3)
    streams = [guide_page(), canva_page()] + [colour_page(n, h) for n, h in COLOURS]
    CAT, PAGES, F1, F2 = 1, 2, 3, 4
    objs = {CAT: f"<< /Type /Catalog /Pages {PAGES} 0 R >>",
            F1: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
            F2: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"}
    box = f"[0 0 {fmt(Wpt)} {fmt(Hpt)}]"
    kids = []
    for i, st in enumerate(streams):
        pg, ct = 5 + 2 * i, 6 + 2 * i
        objs[pg] = (f"<< /Type /Page /Parent {PAGES} 0 R /MediaBox {box} /TrimBox {box} "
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
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "blind_box_colors.pdf")
    open(path, "wb").write(out)
    print(path, f"{len(kids)} pages")


if __name__ == "__main__":
    main()
