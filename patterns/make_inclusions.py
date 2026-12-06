"""One generic A4 'Inclusions' product image (300 dpi PNG) for every pack.

Usage: python3 make_inclusions.py   ->  mockups/inclusions_A4.png
Fonts come from make_mockups.font() (downloaded on first use).
"""
import os

from PIL import Image, ImageDraw, ImageFilter

from make_mockups import font, spaced_text, centered, OUT_DIR, PW, PH

BG = "#fbf6ef"
INK = "#4a3b38"
SOFT = "#8a7671"
BLUSH = "#e8a0ae"
LBLUSH = "#f6dde2"
SAGE = "#9caf88"


def sheet_img(w, h, dots=True):
    im = Image.new("RGBA", (w, h), (255, 255, 255, 255))
    d = ImageDraw.Draw(im)
    if dots:
        step = w // 9
        for j in range(-1, h // step + 2):
            for i in range(-1, 11):
                x = i * step + (step // 2 if j % 2 else 0)
                y = j * step
                d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=LBLUSH)
    d.rectangle([0, 0, w - 1, h - 1], outline="#eadfd8", width=3)
    return im


def paste_rotated(canvas, im, cx, cy, angle):
    rot = im.rotate(angle, resample=Image.BICUBIC, expand=True)
    x, y = int(cx - rot.width / 2), int(cy - rot.height / 2)
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    mask = rot.split()[3].point(lambda a: 60 if a > 0 else 0)
    shadow.paste((60, 40, 35, 255), (x + 14, y + 22), mask)
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(22)))
    canvas.alpha_composite(rot, (x, y))


def arrow(d, a, b, color, w=5, head=22):
    d.line([a, b], fill=color, width=w)
    import math
    for p, q in ((a, b), (b, a)):
        ang = math.atan2(q[1] - p[1], q[0] - p[0])
        for s in (-0.45, 0.45):
            d.line([p, (p[0] + head * math.cos(ang + s), p[1] + head * math.sin(ang + s))], fill=color, width=w)


def check(d, cx, cy, r=34):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SAGE)
    d.line([(cx - 15, cy + 1), (cx - 4, cy + 13), (cx + 17, cy - 12)], fill="white", width=8, joint="curve")


def main():
    canvas = Image.new("RGBA", (PW, PH), BG)
    d = ImageDraw.Draw(canvas)

    centered(d, PW / 2, 150, "Printella", font("greatvibes", 140), BLUSH)
    spaced_text(d, PW / 2, 360, "INCLUSIONS", font("montserrat", 150, 800), INK, 30)
    spaced_text(d, PW / 2, 580, "SCRAPBOOK PAPER PACK", font("montserrat", 56, 600), SOFT, 16)
    d.line([(PW / 2 - 520, 690), (PW / 2 - 60, 690)], fill=BLUSH, width=5)
    d.line([(PW / 2 + 60, 690), (PW / 2 + 520, 690)], fill=BLUSH, width=5)
    d.ellipse([PW / 2 - 15, 675, PW / 2 + 15, 705], fill=BLUSH)

    # stack of A5 sheets with dimensions
    sw, sh = 680, round(680 * 1.4142)
    cx, cy = PW / 2 - 40, 1390
    for ang, dx, dy in ((8, -170, 70), (-6, 160, 60)):
        paste_rotated(canvas, sheet_img(sw, sh, dots=False), cx + dx, cy + dy, ang)
    paste_rotated(canvas, sheet_img(sw, sh), cx, cy, 0)
    d = ImageDraw.Draw(canvas)
    left, top = cx - sw / 2, cy - sh / 2
    right, bottom = cx + sw / 2, cy + sh / 2
    lf = font("montserrat", 54, 700)
    arrow(d, (left, top - 80), (right, top - 80), INK)
    lab = "148 mm"
    tw = d.textlength(lab, font=lf)
    d.rectangle([cx - tw / 2 - 20, top - 115, cx + tw / 2 + 20, top - 45], fill=BG)
    centered(d, cx, top - 115, lab, lf, INK)
    ax = right + 360
    arrow(d, (ax, top), (ax, bottom), INK)
    vl = Image.new("RGBA", (400, 90), (0, 0, 0, 0))
    vd = ImageDraw.Draw(vl)
    vd.rectangle([60, 0, 340, 90], fill=BG)
    centered(vd, 200, 6, "210 mm", lf, INK)
    vl = vl.rotate(90, expand=True)
    canvas.alpha_composite(vl, (int(ax - vl.width / 2), int(cy - vl.height / 2)))
    d = ImageDraw.Draw(canvas)
    pill = "A5"
    pf = font("montserrat", 70, 800)
    pw_ = d.textlength(pill, font=pf) + 80
    d.rounded_rectangle([cx - pw_ / 2, cy - 60, cx + pw_ / 2, cy + 60], radius=60, fill=BLUSH)
    centered(d, cx, cy - 46, pill, pf, "white")

    # what's included
    items = [
        "10 sheets of scrapbook paper",
        "10 different seamless pattern designs",
        "1 design per sheet, full-page print",
    ]
    itf = font("montserrat", 64, 600)
    y = 2140
    x0 = 470
    for t in items:
        check(d, x0, y + 38)
        d.text((x0 + 75, y), t, font=itf, fill=INK)
        y += 135

    # specs card
    card = [260, 2600, PW - 260, 3060]
    d.rounded_rectangle(card, radius=50, fill="white", outline=BLUSH, width=6)
    kf = font("montserrat", 52, 800)
    vf = font("montserrat", 60, 500)
    rows = [("SIZE", "A5  (148 x 210 mm / 5.8 x 8.3 in)"),
            ("MATERIAL", "80gsm bond paper")]
    for k, (lab_, val) in enumerate(rows):
        yy = 2700 + k * 170
        spaced_text(d, 620, yy + 6, lab_, kf, BLUSH, 8)
        d.text((850, yy), val, font=vf, fill=INK)
    d.line([(330, 2830), (PW - 330, 2830)], fill="#f1e4e0", width=3)

    centered(d, PW / 2, 3200, "Colors may vary slightly due to screen and printer settings.",
             font("montserrat", 44, 400), SOFT)

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, "inclusions_A4.png")
    canvas.convert("RGB").save(out, dpi=(300, 300), optimize=True)
    print(out)


if __name__ == "__main__":
    main()
