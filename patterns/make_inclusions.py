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

    centered(d, PW / 2, 130, "Printella", font("greatvibes", 140), BLUSH)
    spaced_text(d, PW / 2, 360, "SCRAPBOOK PAPER PACKS", font("montserrat", 112, 800), INK, 16)
    spaced_text(d, PW / 2, 530, "8 COLLECTIONS", font("montserrat", 66, 700), BLUSH, 24)
    d.line([(PW / 2 - 520, 660), (PW / 2 - 60, 660)], fill=BLUSH, width=5)
    d.line([(PW / 2 + 60, 660), (PW / 2 + 520, 660)], fill=BLUSH, width=5)
    d.ellipse([PW / 2 - 15, 645, PW / 2 + 15, 675], fill=BLUSH)

    # the 8 collections: a small fan of 3 sheets from each pack
    margin = 110
    cw = (PW - 2 * margin) / 4
    sw, sh = 300, round(300 * 1.4142)
    lf = font("montserrat", 50, 700)
    for k, pack in enumerate(PACKS):
        pages = render_pages(os.path.join(HERE, pack["pdf"]), sw)
        h = pack["hero"]
        picks = [pages[(h + 3) % 10], pages[(h + 6) % 10], pages[h]]
        r, i = divmod(k, 4)
        cx = margin + cw * (i + 0.5)
        cy = 1060 + r * 760
        for img, ang, dx, dy in zip(picks, (11, -11, 0), (-72, 72, 0), (16, 16, 0)):
            sheet = Image.new("RGBA", (sw, sh), "white")
            sheet.paste(img.resize((sw - 14, sh - 14), Image.LANCZOS), (7, 7))
            paste_rotated(canvas, sheet, cx + dx, cy + dy, ang)
        d = ImageDraw.Draw(canvas)
        ly = cy + sh / 2 + 60
        centered(d, cx, ly, pack["title"], lf, INK)
        d.ellipse([cx - 10, ly + 84, cx + 10, ly + 104], fill=pack["accent"])

    # inclusions
    hy = 2390
    spaced_text(d, PW / 2, hy, "INCLUSIONS", font("montserrat", 96, 800), INK, 26)
    d.line([(PW / 2 - 760, hy + 62), (PW / 2 - 520, hy + 62)], fill=BLUSH, width=5)
    d.line([(PW / 2 + 520, hy + 62), (PW / 2 + 760, hy + 62)], fill=BLUSH, width=5)
    spaced_text(d, PW / 2, hy + 150, "EACH PACK INCLUDES", font("montserrat", 48, 600), SOFT, 12)
    items = [
        "10 sheets of scrapbook paper",
        "10 different seamless pattern designs",
        "1 design per sheet, full-page print",
    ]
    itf = font("montserrat", 62, 600)
    tw = max(d.textlength(t, font=itf) for t in items) + 75
    x0 = PW / 2 - tw / 2 + 34
    y = hy + 270
    for t in items:
        check(d, x0, y + 37, 32)
        d.text((x0 + 75, y), t, font=itf, fill=INK)
        y += 125

    centered(d, PW / 2, 3290, "Colors may vary slightly due to screen and printer settings.",
             font("montserrat", 44, 400), SOFT)

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, "inclusions_A4.png")
    canvas.convert("RGB").save(out, dpi=(300, 300), optimize=True)
    print(out)


if __name__ == "__main__":
    main()
