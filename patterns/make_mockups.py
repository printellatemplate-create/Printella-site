"""A4 PNG mock-ups (300 dpi) for each seamless pattern pack.

Layout: title on top, one large design in the centre, two small designs on
each side, five along the bottom, then pack details and Printella branding.
Pages are rendered straight from each pack's vector PDF.

Fonts (SIL Open Font License, from github.com/google/fonts) are downloaded
into FONT_DIR on first run.
"""
import os
import sys
import urllib.request

import pymupdf as fitz
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, "mockups")
FONT_DIR = os.environ.get("FONT_DIR", os.path.join(HERE, ".fonts"))

FONTS = {
    "playfair": "playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf",
    "dmserif": "dmserifdisplay/DMSerifDisplay-Regular.ttf",
    "montserrat": "montserrat/Montserrat%5Bwght%5D.ttf",
    "pacifico": "pacifico/Pacifico-Regular.ttf",
    "greatvibes": "greatvibes/GreatVibes-Regular.ttf",
    "fredoka": "fredoka/Fredoka%5Bwdth,wght%5D.ttf",
    "cinzel": "cinzel/Cinzel%5Bwght%5D.ttf",
}

PW, PH = 2480, 3508  # A4 at 300 dpi


def font_path(name):
    os.makedirs(FONT_DIR, exist_ok=True)
    rel = FONTS[name]
    path = os.path.join(FONT_DIR, os.path.basename(rel).replace("%5B", "[").replace("%5D", "]"))
    if not os.path.exists(path):
        urllib.request.urlretrieve("https://raw.githubusercontent.com/google/fonts/main/ofl/" + rel, path)
    return path


def font(name, size, weight=None):
    f = ImageFont.truetype(font_path(name), size)
    if weight is not None:
        try:
            axes = f.get_variation_axes()
            f.set_variation_by_axes([weight if a.get("name", b"") in (b"Weight", "Weight") else a["default"]
                                     for a in axes])
        except Exception:
            pass
    return f


def spaced_text(draw, cx, y, text, fnt, fill, spacing):
    """Centre text at cx with extra letter spacing."""
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x = cx - total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += w + spacing


def centered(draw, cx, y, text, fnt, fill, **kw):
    w = draw.textlength(text, font=fnt)
    draw.text((cx - w / 2, y), text, font=fnt, fill=fill, **kw)


def render_pages(pdf, width_px):
    doc = fitz.open(pdf)
    pages = []
    for p in doc:
        zoom = width_px * 1.15 / p.rect.width
        pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
        pages.append(Image.frombytes("RGB", (pix.width, pix.height), pix.samples))
    return pages


def paste_sheet(canvas, img, box, border, shadow_strength=70):
    x, y, w, h = box
    sheet = img.resize((w - 2 * border, h - 2 * border), Image.LANCZOS)
    # soft drop shadow
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(sh)
    off = max(6, w // 60)
    d.rectangle([x + off, y + off * 1.5, x + w + off, y + h + off * 1.5], fill=(40, 25, 20, shadow_strength))
    sh = sh.filter(ImageFilter.GaussianBlur(max(10, w // 35)))
    canvas.alpha_composite(sh)
    paper = Image.new("RGBA", (w, h), (255, 255, 255, 255))
    paper.paste(sheet, (border, border))
    canvas.alpha_composite(paper, (x, y))


NAMES = {'cutesy': ['Berry Sweet', 'Sleepy Clouds', 'Bunny Hop', 'Daisy Days', 'Cherry Pop', 'Teddy Picnic', 'Mushroom Meadow', 'Rainbow Dreams', 'Ice Cream Party', 'Kitty Paws'], 'coquette': ['Ribbon Bows & Pearls', 'Pinstripe Bows', 'Pearl Swags', 'Cherry Bows', 'Roses & Ribbons', 'Lace Hearts', 'Red Bow Gingham', 'Love Letters', 'Swan Lake', 'Ballet & Perfume'], 'vintage': ['Ditsy Florals', 'Cabbage Roses', 'Toile', 'Rosebud Stripes', 'Damask', 'Mustard Gingham', 'Wildflower Meadow', 'Botanical Ferns', 'Polka Rosebud', 'Quatrefoil Trellis'], 'gingham_plaid': ['Classic Gingham', 'Mini Gingham', 'Buffalo Check', 'Highland Tartan', 'Pastel Madras', 'Windowpane', 'Glen Plaid', 'Tattersall', 'Candy Stripes', 'Autumn Plaid'], 'ocean': ['Seashell Shore', 'Whale Song', 'Fishy School', 'Wave Scales', 'Coral Reef', 'Sea Turtles', 'Jellyfish Glow', 'Octopus Friends', 'Nautical', 'Under the Sea'], 'y2k': ['Butterfly Bliss', 'Chrome Hearts', 'Star Girl', 'Flower Power', 'Smiley Daze', 'Hot Flames', 'Cyber Waves', 'Pink Leopard', 'Flip Phone Era', 'Sparkle Party'], 'celestial': ['Moon & Stars', 'Moon Phases', 'Constellations', 'Planets', 'Sun & Moon', 'Starry Night', 'Cream Celestial', 'Shooting Stars', 'Dreamy Moon', 'Art Deco Stars'], 'coffee_cafe': ['Coffee Cups', 'Coffee Beans', 'Croissants & Coffee', 'Latte Art', 'Café Gingham', 'Pastry Box', 'Brew Tools', 'Iced Coffee', 'Café Stripes', 'Café Mix']}

PACKS = [
    dict(pdf="cutesy_seamless_patterns_A5.pdf", out="cutesy", title="Cutesy",
         tfont=("fredoka", 330, 600), bg="#fff0f3", ink="#5b4141", accent="#ff8fab", hero=0),
    dict(pdf="coquette_seamless_patterns_A5.pdf", out="coquette", title="Coquette",
         tfont=("greatvibes", 380, None), bg="#fbeef0", ink="#9a5b68", accent="#e8a0ae", hero=0),
    dict(pdf="vintage_seamless_patterns_A5.pdf", out="vintage", title="Vintage",
         tfont=("playfair", 320, 700), bg="#efe3c8", ink="#6b4f3f", accent="#9caf88", hero=1),
    dict(pdf="gingham_plaid_seamless_patterns_A5.pdf", out="gingham_plaid", title="Gingham & Plaid",
         tfont=("dmserif", 250, None), bg="#fdf6ee", ink="#9e2a2b", accent="#f29bb0", hero=3),
    dict(pdf="ocean_seamless_patterns_A5.pdf", out="ocean", title="Ocean",
         tfont=("pacifico", 300, None), bg="#dff1f7", ink="#2f5d7c", accent="#f28c7a", hero=1),
    dict(pdf="y2k_seamless_patterns_A5.pdf", out="y2k", title="Y2K",
         tfont=("fredoka", 360, 700), bg="#ffe3f3", ink="#ff4fa3", accent="#b28cff", hero=0,
         title_stroke="#ffffff"),
    dict(pdf="celestial_seamless_patterns_A5.pdf", out="celestial", title="Celestial",
         tfont=("cinzel", 270, 600), bg="#121831", ink="#d9b45a", accent="#f0d99a", hero=0,
         sub_ink="#f0d99a", shadow=150),
    dict(pdf="coffee_cafe_seamless_patterns_A5.pdf", out="coffee_cafe", title="Coffee & Café",
         tfont=("dmserif", 250, None), bg="#f3e6d3", ink="#4a2f27", accent="#c2714f", hero=0),
]


def make(pack):
    pages = render_pages(os.path.join(HERE, pack["pdf"]), 1100)
    hero = pages[pack["hero"]]
    rest = [p for i, p in enumerate(pages) if i != pack["hero"]]

    canvas = Image.new("RGBA", (PW, PH), pack["bg"])
    draw = ImageDraw.Draw(canvas)
    ink = pack["ink"]
    sub_ink = pack.get("sub_ink", ink)

    # --- title block ---
    name, size, weight = pack["tfont"]
    tf = font(name, size, weight)
    title = pack["title"]
    while draw.textlength(title, font=tf) > PW - 300:
        size -= 10
        tf = font(name, size, weight)
    bbox = draw.textbbox((0, 0), title, font=tf)
    th = bbox[3] - bbox[1]
    ty = 150 + (420 - th) / 2 - bbox[1]
    stroke = pack.get("title_stroke")
    if stroke:
        centered(draw, PW / 2 + 10, ty + 12, title, tf, pack["accent"], stroke_width=14, stroke_fill=pack["accent"])
        centered(draw, PW / 2, ty, title, tf, ink, stroke_width=14, stroke_fill=stroke)
    else:
        centered(draw, PW / 2, ty, title, tf, ink)
    sf = font("montserrat", 54, 600)
    spaced_text(draw, PW / 2, 600, "SEAMLESS PATTERN COLLECTION", sf, sub_ink, 14)
    draw.line([(PW / 2 - 520, 700), (PW / 2 - 60, 700)], fill=pack["accent"], width=4)
    draw.line([(PW / 2 + 60, 700), (PW / 2 + 520, 700)], fill=pack["accent"], width=4)
    draw.ellipse([PW / 2 - 14, 686, PW / 2 + 14, 714], fill=pack["accent"])

    # --- sheets ---
    margin, gap = 126, 50
    top = 790
    side_w = 520
    hero_w = PW - 2 * margin - 2 * side_w - 2 * gap
    hero_h = round(hero_w * 1.4142)
    side_h = round(side_w * 1.4142)
    side_gap = hero_h - 2 * side_h
    shadow = pack.get("shadow", 70)

    slots = [
        (margin, top), (margin, top + side_h + side_gap),
        (PW - margin - side_w, top), (PW - margin - side_w, top + side_h + side_gap),
    ]
    for img, (x, y) in zip(rest[:4], slots):
        paste_sheet(canvas, img, (x, y, side_w, side_h), 10, shadow)
    paste_sheet(canvas, hero, (margin + side_w + gap, top, hero_w, hero_h), 16, shadow + 15)

    bw = 420
    bh = round(bw * 1.4142)
    bgap = (PW - 2 * margin - 5 * bw) / 4
    by = top + hero_h + 90
    for k, img in enumerate(rest[4:9]):
        paste_sheet(canvas, img, (round(margin + k * (bw + bgap)), by, bw, bh), 9, shadow)

    # --- footer ---
    draw = ImageDraw.Draw(canvas)
    fy = by + bh + 110
    df = font("montserrat", 60, 700)
    spaced_text(draw, PW / 2, fy, "10 DESIGNS  •  A5 SIZE  •  PRINTABLE PDF", df, ink, 8)
    bf = font("greatvibes", 150)
    centered(draw, PW / 2, fy + 110, "Printella", bf, sub_ink)

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, f"{pack['out']}_mockup_A4.png")
    canvas.convert("RGB").save(out, dpi=(300, 300), optimize=True)
    return out


def make_inclusions(pack):
    """A4 'What's included' sheet: all 10 designs with names, plus materials."""
    pages = render_pages(os.path.join(HERE, pack["pdf"]), 420)
    canvas = Image.new("RGBA", (PW, PH), pack["bg"])
    draw = ImageDraw.Draw(canvas)
    ink = pack["ink"]
    sub_ink = pack.get("sub_ink", ink)
    accent = pack["accent"]

    name, size, weight = pack["tfont"]
    size = int(size * 0.72)
    tf = font(name, size, weight)
    title = pack["title"]
    while draw.textlength(title, font=tf) > PW - 300:
        size -= 10
        tf = font(name, size, weight)
    bbox = draw.textbbox((0, 0), title, font=tf)
    ty = 130 + (300 - (bbox[3] - bbox[1])) / 2 - bbox[1]
    if pack.get("title_stroke"):
        centered(draw, PW / 2 + 8, ty + 10, title, tf, accent, stroke_width=11, stroke_fill=accent)
        centered(draw, PW / 2, ty, title, tf, ink, stroke_width=11, stroke_fill=pack["title_stroke"])
    else:
        centered(draw, PW / 2, ty, title, tf, ink)
    spaced_text(draw, PW / 2, 470, "SCRAPBOOK PAPER PACK", font("montserrat", 54, 600), sub_ink, 14)

    hf = font("montserrat", 92, 800)
    spaced_text(draw, PW / 2, 620, "INCLUSIONS", hf, ink, 22)
    draw.line([(PW / 2 - 560, 680), (PW / 2 - 430, 680)], fill=accent, width=5)
    draw.line([(PW / 2 + 430, 680), (PW / 2 + 560, 680)], fill=accent, width=5)

    margin, gap = 150, 60
    tw = int((PW - 2 * margin - 4 * gap) / 5)
    th = round(tw * 1.4142)
    nf = font("montserrat", 40, 600)
    numf = font("montserrat", 34, 800)
    shadow = pack.get("shadow", 70)
    for k, img in enumerate(pages):
        r, i = divmod(k, 5)
        x = margin + i * (tw + gap)
        y = 820 + r * (th + 230)
        paste_sheet(canvas, img, (x, y, tw, th), 8, shadow)
        draw = ImageDraw.Draw(canvas)
        cx = x + tw / 2
        draw.ellipse([cx - 34, y + th + 26, cx + 34, y + th + 94], fill=accent)
        centered(draw, cx, y + th + 38, str(k + 1), numf, pack["bg"])
        label = NAMES[pack["out"]][k]
        words, lines, cur = label.split(), [], ""
        for w_ in words:
            t = (cur + " " + w_).strip()
            if draw.textlength(t, font=nf) > tw + 30 and cur:
                lines.append(cur)
                cur = w_
            else:
                cur = t
        lines.append(cur)
        for li, line in enumerate(lines):
            centered(draw, cx, y + th + 112 + li * 50, line, nf, ink)

    # details box
    by = 820 + 2 * (th + 230) + 10
    box = [margin, by, PW - margin, by + 560]
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    is_dark = pack["bg"].lower() in ("#121831",)
    od.rounded_rectangle(box, radius=40, fill=(255, 255, 255, 30 if is_dark else 140),
                         outline=accent, width=5)
    canvas.alpha_composite(overlay)
    draw = ImageDraw.Draw(canvas)
    lf = font("montserrat", 46, 800)
    vf = font("montserrat", 50, 500)
    rows = [
        ("QUANTITY", "10 sheets, 10 different designs"),
        ("SIZE", "A5 (148 x 210 mm / 5.8 x 8.3 in)"),
        ("MATERIAL", "80gsm bond paper"),
        ("DESIGN", "Seamless repeating patterns"),
    ]
    for k, (lab, val) in enumerate(rows):
        yy = by + 70 + k * 115
        spaced_text(draw, margin + 330, yy + 4, lab, lf, accent if is_dark else ink, 6)
        draw.text((margin + 640, yy), val, font=vf, fill=ink)

    centered(draw, PW / 2, PH - 290, "Printella", font("greatvibes", 150), sub_ink)

    out = os.path.join(OUT_DIR, f"{pack['out']}_inclusions_A4.png")
    os.makedirs(OUT_DIR, exist_ok=True)
    canvas.convert("RGB").save(out, dpi=(300, 300), optimize=True)
    return out


if __name__ == "__main__":
    want = set(sys.argv[1:])
    for pack in PACKS:
        if not want or pack["out"] in want or "inclusions" in want:
            if "inclusions" not in want:
                print(make(pack))
            print(make_inclusions(pack))
