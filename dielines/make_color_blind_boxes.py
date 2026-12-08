#!/usr/bin/env python3
"""Blind box (6 x 6 x 8 cm) colour sheets: one A3 page per colour, 1:1 scale.

Each page: the net filled with one flat colour (extended 3 mm past the cut line as bleed)
and a single solid cut line on top. No fold / score lines.
"""
import os
import zlib

from make_dielines import A3, CM, blind_box, fmt, place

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


def path_ops(p):
    seg = []
    for op in p.ops:
        if op[0] in "ML":
            seg.append(f"{fmt(op[1][0]*CM)} {fmt(op[1][1]*CM)} {op[0].lower()}")
        elif op[0] == "C":
            seg.append(" ".join(f"{fmt(c[0]*CM)} {fmt(c[1]*CM)}" for c in op[1:]) + " c")
        else:
            seg.append("h")
    return " ".join(seg)


def page_stream(name, hexcol):
    layers, bb_paths, _, origin, net = blind_box()
    cut = layers[0][2][0][0][0]          # outer contour (solid cut line)
    bleed = bb_paths[-1]                 # contour + 3 mm bleed
    lines = [
        f"BLIND BOX - {name.upper()}",
        "Finished size: 6 x 6 x 8 cm (W x D x H)",
        f"Flat net: {net[0]:.1f} x {net[1]:.1f} cm (colour runs 3 mm past the cut line)",
        "Cut on the black line only. Page: A3 landscape (net does not fit A4)",
        "PRINT AT 100%, DO NOT FIT TO PAGE",
    ]
    layers_all = [("x", None, [([cut, bleed], None)])]
    labels, _ = place(A3, [cut, bleed], layers_all, lines, origin)
    r, g, b = (int(hexcol[i:i + 2], 16) / 255 for i in (0, 2, 4))
    s = [
        f"{r:.4f} {g:.4f} {b:.4f} rg {path_ops(bleed)} f",
        f"0 0 0 RG 0.5 w 1 j [] 0 d {path_ops(cut)} S",
        "0 0 0 rg BT",
    ]
    for x, y, size, t in labels:
        s.append(f"/F1 {fmt(size)} Tf 1 0 0 1 {fmt(x)} {fmt(y)} Tm ({t}) Tj")
    s.append("ET")
    return zlib.compress("\n".join(s).encode("latin-1")), net


def main():
    W, H = (v / 10 * CM for v in A3)
    n = len(COLOURS)
    CAT, PAGES, FONT = 1, 2, 3
    objs = {CAT: f"<< /Type /Catalog /Pages {PAGES} 0 R >>",
            FONT: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"}
    kids = []
    box = f"[0 0 {fmt(W)} {fmt(H)}]"
    for i, (name, hexcol) in enumerate(COLOURS):
        pg, ct = 4 + 2 * i, 5 + 2 * i
        stream, net = page_stream(name, hexcol)
        objs[pg] = (f"<< /Type /Page /Parent {PAGES} 0 R /MediaBox {box} /TrimBox {box} "
                    f"/Resources << /Font << /F1 {FONT} 0 R >> >> /Contents {ct} 0 R >>")
        objs[ct] = (f"<< /Length {len(stream)} /Filter /FlateDecode >>", stream)
        kids.append(f"{pg} 0 R")
    objs[PAGES] = f"<< /Type /Pages /Kids [{' '.join(kids)}] /Count {n} >>"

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
    print(path, f"{n} pages, net {net[0]:.2f} x {net[1]:.2f} cm")


if __name__ == "__main__":
    main()
