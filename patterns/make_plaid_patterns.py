"""Gingham & Plaid seamless pattern pack: 10 A5 designs in one vector PDF.

Each design is a woven "sett": a list of colour bands repeated across the
page in both directions. Semi-transparent bands overlap where they cross,
which gives the deeper woven squares of real gingham and tartan. A fine
diagonal twill line adds fabric texture. Everything is vector.
"""
import sys
from reportlab.lib.pagesizes import A5
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

W, H = A5


def col(h):
    return HexColor(h)


def bands_draw(c, bands, vertical):
    """bands: list of (width, colour or None, alpha). Repeats to fill page."""
    period = sum(b[0] for b in bands)
    span = W if vertical else H
    pos = 0.0
    while pos < span:
        for w, color, alpha in bands:
            if color:
                c.setFillColor(col(color))
                c.setFillAlpha(alpha)
                if vertical:
                    c.rect(pos, 0, w, H, stroke=0, fill=1)
                else:
                    c.rect(0, pos, W, w, stroke=0, fill=1)
            pos += w
    c.setFillAlpha(1)
    return period


def twill(c, color, alpha, step=2.4, lw=0.5):
    c.setStrokeColor(col(color))
    c.setStrokeAlpha(alpha)
    c.setLineWidth(lw)
    k = -H
    while k < W:
        c.line(k, 0, k + H, H)
        k += step
    c.setStrokeAlpha(1)


def page(c, bg, v, h="same", tw=("#ffffff", 0.08)):
    c.setFillColor(col(bg))
    c.rect(0, 0, W, H, stroke=0, fill=1)
    bands_draw(c, v, True)
    if h == "same":
        h = v
    if h:
        bands_draw(c, h, False)
    if tw:
        twill(c, *tw)
    c.showPage()


def B(w, color=None, a=1.0):
    return (w, color, a)


def rep(seq, n):
    return seq * n


DESIGNS = [
    # 1 Classic Pink Gingham
    dict(bg="#fffafa", v=[B(9, "#f29bb0", 0.5), B(9)], tw=("#000000", 0.03)),
    # 2 Sage Mini Gingham
    dict(bg="#fbfaf3", v=[B(5, "#8fa982", 0.45), B(5)], tw=("#000000", 0.03)),
    # 3 Buffalo Check
    dict(bg="#b8323c", v=[B(24, "#231c1d", 0.55), B(24)], tw=("#ffffff", 0.06)),
    # 4 Highland Tartan
    dict(bg="#9e2a2b", v=[
        B(16), B(7, "#1f3b2d", 0.6), B(2.5), B(7, "#1f3b2d", 0.6), B(16),
        B(11, "#1d2a44", 0.55), B(1.6, "#f2e6c9", 0.85), B(11, "#1d2a44", 0.55),
        B(6), B(1.2, "#f1c94b", 0.9), B(6),
    ], tw=("#ffffff", 0.06)),
    # 5 Pastel Madras
    dict(bg="#fff6e9", v=[
        B(11, "#f4a6b8", 0.45), B(3), B(4, "#f6d36b", 0.55), B(3),
        B(11, "#9fc3ea", 0.42), B(2), B(3, "#9ad6be", 0.6), B(5),
        B(7, "#c7b2e6", 0.42), B(4),
    ], tw=("#000000", 0.03)),
    # 6 Windowpane Check
    dict(bg="#f4ecd8", v=[B(34), B(1.2, "#8b5e3c", 0.85), B(2.2), B(1.2, "#8b5e3c", 0.85)],
         tw=("#000000", 0.035)),
    # 7 Glen Plaid
    dict(bg="#dcd8cf", v=(
        rep([B(1.6, "#4a4747", 0.5), B(1.6)], 8)
        + rep([B(3.2, "#4a4747", 0.5), B(3.2)], 4)
        + [B(1.0, "#4f6a8f", 0.9)]
        + rep([B(3.2), B(3.2, "#4a4747", 0.5)], 4)
    ), tw=("#000000", 0.04)),
    # 8 Tattersall
    dict(bg="#fbf5e6", v=[B(1.6, "#c0392b", 0.85), B(11), B(1.6, "#2e5e4e", 0.85), B(11)],
         tw=("#000000", 0.03)),
    # 9 Candy Stripes (vertical only)
    dict(bg="#ffffff", v=[
        B(9, "#f7b6c8"), B(1.2, "#f7b6c8", 0.6), B(5),
        B(9, "#bfe6d6"), B(1.2, "#bfe6d6", 0.6), B(5),
        B(9, "#fbe39b"), B(1.2, "#fbe39b", 0.6), B(5),
        B(9, "#bcd6f5"), B(1.2, "#bcd6f5", 0.6), B(5),
        B(9, "#dccbf2"), B(1.2, "#dccbf2", 0.6), B(5),
    ], h=None, tw=("#000000", 0.025)),
    # 10 Autumn Picnic Plaid
    dict(bg="#d4a64a", v=[
        B(16, "#6b3f2a", 0.55), B(4), B(2, "#f4ecd8", 0.8), B(4),
        B(16), B(6, "#9b3d2e", 0.5), B(10),
    ], tw=("#ffffff", 0.07)),
]


def main(out):
    c = canvas.Canvas(out, pagesize=A5)
    c.setTitle("Gingham & Plaid Seamless Patterns - A5 (10 designs)")
    c.setAuthor("Printella")
    for d in DESIGNS:
        page(c, d["bg"], d["v"], d.get("h", "same"), d.get("tw"))
    c.save()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "gingham_plaid_seamless_patterns_A5.pdf")
