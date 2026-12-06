"""One A4 'Inclusions' product image (300 dpi PNG) showcasing all 8 packs.

Usage: python3 make_inclusions.py   ->  mockups/inclusions_A4.png
Fonts come from make_mockups.font() (downloaded on first use).
"""
import os

from PIL import Image, ImageDraw, ImageFilter

from make_mockups import font, spaced_text, centered, OUT_DIR, PW, PH, PACKS, HERE, render_pages

BG = "#fbf6ef"
INK = "#4a3b38"
SOFT = "#8a7671"
BLUSH = "#e8a0ae"
LBLUSH = "#f6dde2"
SAGE = "#9caf88"


def paste_rotated(canvas, im, cx, cy, angle):
    rot = im.rotate(angle, resample=Image.BICUBIC, expand=True)
    x, y = int(cx - rot.width / 2), int(cy - rot.height / 2)
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    mask = rot.split()[3].point(lambda a: 60 if a > 0 else 0)
    shadow.paste((60, 40, 35, 255), (x + 14, y + 22), mask)
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(22)))
    canvas.alpha_composite(rot, (x, y))


def check(d, cx, cy, r=34):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SAGE)
    d.line([(cx - 15, cy + 1), (cx - 4, cy + 13), (cx + 17, cy - 12)], fill="white", width=8, joint="curve")


def main():
    canvas = Image.new("RGBA", (PW, PH), BG)
    d = ImageDraw.Draw(canvas)

    centered(d, PW / 2, 150, "Printella", font("greatvibes", 140), BLUSH)
    spaced_text(d, PW / 2, 360, "INCLUSIONS", font("montserrat", 150, 800), INK, 30)
    spaced_text(d, PW / 2, 575, "SCRAPBOOK PAPER PACKS  •  8 COLLECTIONS", font("montserrat", 50, 600), SOFT, 12)
    d.line([(PW / 2 - 520, 680), (PW / 2 - 60, 680)], fill=BLUSH, width=5)
    d.line([(PW / 2 + 60, 680), (PW / 2 + 520, 680)], fill=BLUSH, width=5)
    d.ellipse([PW / 2 - 15, 665, PW / 2 + 15, 695], fill=BLUSH)

    # the 8 collections: a small fan of 3 sheets from each pack
    margin = 120
    cw = (PW - 2 * margin) / 4
    sw, sh = 250, round(250 * 1.4142)
    lf = font("montserrat", 46, 700)
    for k, pack in enumerate(PACKS):
        pages = render_pages(os.path.join(HERE, pack["pdf"]), sw)
        h = pack["hero"]
        picks = [pages[(h + 3) % 10], pages[(h + 6) % 10], pages[h]]
        r, i = divmod(k, 4)
        cx = margin + cw * (i + 0.5)
        cy = 1060 + r * 640
        for img, ang, dx, dy in zip(picks, (11, -11, 0), (-62, 62, 0), (14, 14, 0)):
            sheet = Image.new("RGBA", (sw, sh), "white")
            sheet.paste(img.resize((sw - 12, sh - 12), Image.LANCZOS), (6, 6))
            paste_rotated(canvas, sheet, cx + dx, cy + dy, ang)
        d = ImageDraw.Draw(canvas)
        ly = cy + sh / 2 + 55
        centered(d, cx, ly, pack["title"], lf, INK)
        d.ellipse([cx - 9, ly + 78, cx + 9, ly + 96], fill=pack["accent"])

    # what's included
    hf = font("montserrat", 58, 800)
    spaced_text(d, PW / 2, 2240, "EACH PACK INCLUDES", hf, INK, 14)
    items = [
        "10 sheets of scrapbook paper",
        "10 different seamless pattern designs",
        "1 design per sheet, full-page print",
    ]
    itf = font("montserrat", 58, 600)
    y = 2360
    x0 = 560
    for t in items:
        check(d, x0, y + 34, 30)
        d.text((x0 + 70, y), t, font=itf, fill=INK)
        y += 112

    # specs card
    card = [260, 2740, PW - 260, 3150]
    d.rounded_rectangle(card, radius=50, fill="white", outline=BLUSH, width=6)
    kf = font("montserrat", 50, 800)
    vf = font("montserrat", 58, 500)
    rows = [("SIZE", "A5  (148 x 210 mm / 5.8 x 8.3 in)"),
            ("MATERIAL", "80gsm bond paper")]
    for k, (lab_, val) in enumerate(rows):
        yy = 2810 + k * 160
        spaced_text(d, 620, yy + 6, lab_, kf, BLUSH, 8)
        d.text((850, yy), val, font=vf, fill=INK)
    d.line([(330, 2945), (PW - 330, 2945)], fill="#f1e4e0", width=3)

    centered(d, PW / 2, 3270, "Colors may vary slightly due to screen and printer settings.",
             font("montserrat", 44, 400), SOFT)

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, "inclusions_A4.png")
    canvas.convert("RGB").save(out, dpi=(300, 300), optimize=True)
    print(out)


if __name__ == "__main__":
    main()
