"""Thin drawing layer over reportlab: millimetre units, colours, shapes, text."""
import math
import os
from contextlib import contextmanager

from reportlab.lib.colors import Color, HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

FONT_DIR = os.path.join(os.path.dirname(__file__), "..", "fonts")
FONTS = {
    "script": "GreatVibes-Regular.ttf",
    "title": "PlayfairDisplaySC-Bold.ttf",
    "titlereg": "PlayfairDisplaySC-Regular.ttf",
    "sans": "Poppins-Regular.ttf",
    "sansmed": "Poppins-Medium.ttf",
    "sanssemi": "Poppins-SemiBold.ttf",
    "sansbold": "Poppins-Bold.ttf",
    "round": "LilitaOne-Regular.ttf",
    "deco": "CinzelDecorative-Bold.ttf",
    "swash": "BerkshireSwash-Regular.ttf",
}
_registered = False


def register_fonts():
    global _registered
    if _registered:
        return
    for k, f in FONTS.items():
        pdfmetrics.registerFont(TTFont(k, os.path.join(FONT_DIR, f)))
    _registered = True


def col(c, a=None):
    if isinstance(c, Color):
        cc = c
    else:
        cc = HexColor(c)
    if a is not None:
        cc = Color(cc.red, cc.green, cc.blue, alpha=a)
    return cc


def mix(c1, c2, t):
    a, b = col(c1), col(c2)
    return Color(a.red + (b.red - a.red) * t, a.green + (b.green - a.green) * t,
                 a.blue + (b.blue - a.blue) * t)


def dark(c, t=0.2):
    return mix(c, "#000000", t)


def light(c, t=0.2):
    return mix(c, "#FFFFFF", t)


class Pen:
    def __init__(self, canvas):
        self.c = canvas
        register_fonts()

    # ---------------------------------------------------------------- state
    @contextmanager
    def at(self, x=0, y=0, s=1.0, rot=0.0, sx=None, sy=None):
        self.c.saveState()
        self.c.translate(x, y)
        if rot:
            self.c.rotate(rot)
        if sx is not None or sy is not None:
            self.c.scale(sx if sx is not None else s, sy if sy is not None else s)
        elif s != 1.0:
            self.c.scale(s, s)
        try:
            yield self
        finally:
            self.c.restoreState()

    @contextmanager
    def clip_rect(self, x, y, w, h):
        self.c.saveState()
        p = self.c.beginPath()
        p.rect(x, y, w, h)
        self.c.clipPath(p, stroke=0, fill=0)
        try:
            yield self
        finally:
            self.c.restoreState()

    @contextmanager
    def clip(self, path):
        self.c.saveState()
        self.c.clipPath(path, stroke=0, fill=0)
        try:
            yield self
        finally:
            self.c.restoreState()

    def alpha(self, a):
        self.c.setFillAlpha(a)
        self.c.setStrokeAlpha(a)

    # --------------------------------------------------------------- shapes
    def path(self):
        return self.c.beginPath()

    def fillp(self, p, color, alpha=None):
        if alpha is not None:
            self.c.saveState()
        self.c.setFillColor(col(color))
        if alpha is not None:
            self.alpha(alpha)
        self.c.drawPath(p, fill=1, stroke=0)
        if alpha is not None:
            self.c.restoreState()

    def strokep(self, p, color, w, cap=1, join=1, alpha=None):
        if alpha is not None:
            self.c.saveState()
        self.c.setStrokeColor(col(color))
        if alpha is not None:
            self.alpha(alpha)
        self.c.setLineWidth(w)
        self.c.setLineCap(cap)
        self.c.setLineJoin(join)
        self.c.setDash()
        self.c.drawPath(p, fill=0, stroke=1)
        if alpha is not None:
            self.c.restoreState()

    def rect(self, x, y, w, h, color, r=0, alpha=None):
        p = self.path()
        if r:
            p.roundRect(x, y, w, h, r)
        else:
            p.rect(x, y, w, h)
        self.fillp(p, color, alpha)
        return p

    def circle(self, x, y, r, color, alpha=None):
        p = self.path(); p.circle(x, y, r)
        self.fillp(p, color, alpha)
        return p

    def ellipse(self, cx, cy, rx, ry, color, alpha=None, rot=0):
        if rot:
            with self.at(cx, cy, rot=rot):
                return self.ellipse(0, 0, rx, ry, color, alpha)
        p = self.path(); p.ellipse(cx - rx, cy - ry, 2 * rx, 2 * ry)
        self.fillp(p, color, alpha)
        return p

    def poly(self, pts, color, alpha=None):
        p = self.path()
        p.moveTo(*pts[0])
        for q in pts[1:]:
            p.lineTo(*q)
        p.close()
        self.fillp(p, color, alpha)
        return p

    def line(self, x1, y1, x2, y2, w, color, cap=1, alpha=None):
        p = self.path(); p.moveTo(x1, y1); p.lineTo(x2, y2)
        self.strokep(p, color, w, cap=cap, alpha=alpha)

    def polyline(self, pts, w, color, cap=1, alpha=None, closed=False):
        p = self.path(); p.moveTo(*pts[0])
        for q in pts[1:]:
            p.lineTo(*q)
        if closed:
            p.close()
        self.strokep(p, color, w, cap=cap, alpha=alpha)

    def arc(self, cx, cy, r, a0, a1, w, color, cap=1, alpha=None):
        pts = [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
               for a in _lin(a0, a1, max(8, int(abs(a1 - a0) / 6)))]
        self.polyline(pts, w, color, cap=cap, alpha=alpha)

    def smooth(self, pts, closed=True, tension=0.5):
        """Catmull-Rom spline through pts -> bezier path."""
        p = self.path()
        n = len(pts)
        P = pts
        p.moveTo(*P[0])
        rng = range(n) if closed else range(n - 1)
        for i in rng:
            p0 = P[(i - 1) % n] if (closed or i > 0) else P[i]
            p1 = P[i]
            p2 = P[(i + 1) % n]
            p3 = P[(i + 2) % n] if (closed or i + 2 < n) else p2
            k = tension / 3.0 * 2
            c1 = (p1[0] + (p2[0] - p0[0]) * k / 2, p1[1] + (p2[1] - p0[1]) * k / 2)
            c2 = (p2[0] - (p3[0] - p1[0]) * k / 2, p2[1] - (p3[1] - p1[1]) * k / 2)
            p.curveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1])
        if closed:
            p.close()
        return p

    def blob(self, pts, color, alpha=None, tension=0.5):
        p = self.smooth(pts, True, tension)
        self.fillp(p, color, alpha)
        return p

    def star(self, cx, cy, ro, ri=None, n=5, color="#FFD54F", rot=90, alpha=None, round_=0):
        ri = ri if ri is not None else ro * 0.45
        pts = []
        for i in range(2 * n):
            r = ro if i % 2 == 0 else ri
            a = math.radians(rot + i * 180.0 / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
        if round_:
            return self.blob(pts, color, alpha, tension=round_)
        return self.poly(pts, color, alpha)

    def sparkle(self, cx, cy, r, color, alpha=None):
        """four-point twinkle star with concave sides"""
        p = self.path()
        p.moveTo(cx, cy + r)
        k = r * 0.18
        p.curveTo(cx + k, cy + k, cx + k, cy + k, cx + r, cy)
        p.curveTo(cx + k, cy - k, cx + k, cy - k, cx, cy - r)
        p.curveTo(cx - k, cy - k, cx - k, cy - k, cx - r, cy)
        p.curveTo(cx - k, cy + k, cx - k, cy + k, cx, cy + r)
        p.close()
        self.fillp(p, color, alpha)

    def heart(self, cx, cy, s, color, alpha=None):
        p = self.path()
        p.moveTo(cx, cy - s * 0.5)
        p.curveTo(cx - s * 1.1, cy + s * 0.15, cx - s * 0.45, cy + s * 0.95, cx, cy + s * 0.45)
        p.curveTo(cx + s * 0.45, cy + s * 0.95, cx + s * 1.1, cy + s * 0.15, cx, cy - s * 0.5)
        p.close()
        self.fillp(p, color, alpha)

    def linear(self, x0, y0, x1, y1, colors, positions=None):
        self.c.linearGradient(x0, y0, x1, y1, [col(c) for c in colors], positions, extend=True)

    def radial(self, x, y, r, colors, positions=None):
        self.c.radialGradient(x, y, r, [col(c) for c in colors], positions, extend=True)

    def grad_rect(self, x, y, w, h, colors, vertical=True, positions=None):
        with self.clip_rect(x, y, w, h):
            if vertical:
                self.linear(x, y, x, y + h, colors, positions)
            else:
                self.linear(x, y, x + w, y, colors, positions)

    # ---------------------------------------------------------------- text
    def width(self, s, font, size, tracking=0.0):
        return pdfmetrics.stringWidth(s, font, size) + tracking * size * max(0, len(s) - 1)

    def text(self, x, y, s, font, size, color, align="c", tracking=0.0, alpha=None):
        """size in mm (font em). tracking in em units."""
        c = self.c
        c.saveState()
        c.setFillColor(col(color))
        if alpha is not None:
            self.alpha(alpha)
        w = self.width(s, font, size, tracking)
        if align == "c":
            x0 = x - w / 2
        elif align == "r":
            x0 = x - w
        else:
            x0 = x
        t = c.beginText()
        t.setTextOrigin(x0, y)
        t.setFont(font, size)
        t.setCharSpace(tracking * size)
        t.textOut(s)
        c.drawText(t)
        c.restoreState()
        return w

    def fit_text(self, x, y, s, font, size, color, maxw, align="c", tracking=0.0, alpha=None):
        w = self.width(s, font, size, tracking)
        if w > maxw:
            size = size * maxw / w
        self.text(x, y, s, font, size, color, align, tracking, alpha)
        return size

    def outlined_text(self, x, y, s, font, size, fill, outline, ow, align="c", tracking=0.0):
        c = self.c
        w = self.width(s, font, size, tracking)
        x0 = x - w / 2 if align == "c" else (x - w if align == "r" else x)
        c.saveState()
        t = c.beginText(); t.setTextOrigin(x0, y); t.setFont(font, size)
        t.setCharSpace(tracking * size)
        t.setTextRenderMode(1)
        c.setStrokeColor(col(outline)); c.setLineWidth(ow); c.setLineJoin(1)
        t.textOut(s); c.drawText(t)
        t = c.beginText(); t.setTextOrigin(x0, y); t.setFont(font, size)
        t.setCharSpace(tracking * size)
        c.setFillColor(col(fill))
        t.textOut(s); c.drawText(t)
        c.restoreState()

    def arc_text(self, cx, cy, r, s, font, size, color, center_deg=90, tracking=0.05, inside=False):
        """Text along a circle; reads left->right across the top (or bottom if inside=True)."""
        widths = [pdfmetrics.stringWidth(ch, font, size) + tracking * size for ch in s]
        total = sum(widths) - tracking * size
        ang_total = total / r * 180 / math.pi
        if not inside:
            a = center_deg + ang_total / 2
            for ch, w in zip(s, widths):
                da = w / r * 180 / math.pi
                cw = pdfmetrics.stringWidth(ch, font, size)
                am = a - (cw / 2) / r * 180 / math.pi
                with self.at(cx + r * math.cos(math.radians(am)), cy + r * math.sin(math.radians(am)),
                             rot=am - 90):
                    self.text(0, 0, ch, font, size, color, "c")
                a -= da
        else:
            a = center_deg - ang_total / 2
            for ch, w in zip(s, widths):
                da = w / r * 180 / math.pi
                cw = pdfmetrics.stringWidth(ch, font, size)
                am = a + (cw / 2) / r * 180 / math.pi
                rr = r + size * 0.7
                with self.at(cx + rr * math.cos(math.radians(am)), cy + rr * math.sin(math.radians(am)),
                             rot=am + 90):
                    self.text(0, 0, ch, font, size, color, "c")
                a += da


def _lin(a, b, n):
    return [a + (b - a) * i / n for i in range(n + 1)]
