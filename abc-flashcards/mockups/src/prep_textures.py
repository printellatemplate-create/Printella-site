"""Turn the finished print PDFs into textures for the 3D mockups (artwork is NOT altered:
cards are cropped exactly on the 63x88 mm grid, box art is masked exactly on the cut line)."""
import json, os, subprocess, sys, tempfile
import pikepdf
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))
import build  # geometry source of truth

OUTPDF = os.path.join(os.path.dirname(__file__), "..", "..", "output")
DST = sys.argv[1]
os.makedirs(DST, exist_ok=True)
DPI = 600
PPM = DPI / 25.4
tmp = tempfile.mkdtemp()

def render(pdf, page, name):
    subprocess.run(["pdftoppm", "-r", str(DPI), "-f", str(page), "-l", str(page), "-png", "-singlefile",
                    pdf, os.path.join(tmp, name)], check=True)
    return Image.open(os.path.join(tmp, name + ".png")).convert("RGB")

def round_mask(w, h, r, ss=4):
    m = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], r * ss, fill=255)
    return m.resize((w, h), Image.LANCZOS)

# ---- cards
letters = [chr(65 + i) for i in range(26)] + ["TITLE"]
cw, ch = round(build.CARD_W * PPM), round(build.CARD_H * PPM)
mask = round_mask(cw, ch, build.CARD_R * PPM)
cards_pdf = os.path.join(OUTPDF, "ABC-Flashcards-Cards.pdf")
for sheet in range(3):
    pages = {s: render(cards_pdf, sheet * 2 + i + 1, "s%d%s" % (sheet, s)) for i, s in enumerate(("front", "back"))}
    for idx, L in enumerate(letters[sheet * 9:(sheet + 1) * 9]):
        r, c = divmod(idx, 3)
        for side, col in (("front", c), ("back", 2 - c)):
            x = round((build.GX + col * build.CARD_W) * PPM)
            y = round((build.GY + r * build.CARD_H) * PPM)   # margins are symmetric top/bottom
            im = pages[side].crop((x, y, x + cw, y + ch)).convert("RGBA")
            im.putalpha(mask)
            im.save(os.path.join(DST, "%s_%s.png" % (L, side)))
            im.resize((cw // 2, ch // 2), Image.LANCZOS).save(os.path.join(DST, "%s_%s_lo.png" % (L, side)))
print("cards", cw, ch)

# ---- box: hide CUT / SCORE / INFO layers, render, mask exactly on the cut outline
src = os.path.join(OUTPDF, "ABC-Flashcards-Box-Artwork.pdf")
art_only = os.path.join(tmp, "box_art_only.pdf")
with pikepdf.open(src) as pdf:
    ocp = pdf.Root.OCProperties
    ocp.D.OFF = pikepdf.Array([o for o in ocp.OCGs if str(o.Name) != "ARTWORK"])
    pdf.save(art_only)
img = render(art_only, 1, "box")
g = build.box_geom()
cut = build.cut_outline(g)
fx0, fx1 = g["x0"] - 0.5, g["xe"] + 0.5
fy0, fy1 = g["yb"] - build.LID_T - build.TUCK - 0.5, g["yt"] + build.LID_T + build.TUCK + 0.5
box = (round(fx0 * PPM), round((build.A4_H - fy1) * PPM), round(fx1 * PPM), round((build.A4_H - fy0) * PPM))
crop = img.crop(box)
ss = 3
m = Image.new("L", (crop.width * ss, crop.height * ss), 0)
pts = [((x * PPM - box[0]) * ss, ((build.A4_H - y) * PPM - box[1]) * ss) for x, y in cut]
ImageDraw.Draw(m).polygon(pts, fill=255)
m = m.resize(crop.size, Image.LANCZOS)
out = crop.convert("RGBA"); out.putalpha(m); out.save(os.path.join(DST, "box_art.png"))
inner = Image.new("RGBA", crop.size, (242, 239, 232, 255)); inner.putalpha(m); inner.save(os.path.join(DST, "box_inner.png"))
meta = dict(crop=[box[0] / PPM, build.A4_H - box[3] / PPM, (box[2] - box[0]) / PPM, (box[3] - box[1]) / PPM],
            **{k: g[k] for k in ("x0", "xb", "xs1", "xf", "xs2", "xe", "yb", "yt")},
            W=build.BOX_W, H=build.BOX_H, D=build.BOX_D, LID=build.LID_T, TUCK=build.TUCK, DUST=build.DUST,
            CW=build.CARD_W, CH=build.CARD_H, CR=build.CARD_R, words=build.WORDS)
json.dump(meta, open(os.path.join(DST, "meta.json"), "w"), indent=1)
print("box", crop.size, meta["crop"])
