"""PDF 1: 20 print-ready artwork pages (A4 landscape, no cut/fold lines)."""
import os, sys
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
import geom as G
from pen import Pen
from layout import render
from designs import DESIGNS

OUT = os.path.join(os.path.dirname(__file__), "..", "output")

def build(path, only=None):
    from pen import register_fonts
    register_fonts()
    c = canvas.Canvas(path, pagesize=(G.PAGE_W * mm, G.PAGE_H * mm), initialFontName="sans", initialFontSize=10, pageCompression=1)
    c.setTitle("Merry Mystery - Christmas Blind Box Collection (20 designs)")
    c.setAuthor("Printella"); c.setSubject("A4 landscape print-ready artwork, print at 100% / Actual Size")
    for d in DESIGNS:
        if only and d["num"] not in only:
            continue
        c.saveState(); c.scale(mm, mm)
        render(Pen(c), d)
        c.restoreState(); c.showPage()
    c.save()

if __name__ == "__main__":
    G.verify(verbose=False)
    only = [int(a) for a in sys.argv[1:]] or None
    build(os.path.join(OUT, "1_Christmas_Blind_Box_Collection_ARTWORK.pdf" if not only else "_test.pdf"), only)
