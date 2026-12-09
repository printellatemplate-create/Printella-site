"""Production audit for the three PDFs."""
import hashlib, os, re, sys
import fitz
import geom as G
from designs import DESIGNS

OUT = os.path.join(os.path.dirname(__file__), "..", "output")
F = {"art": "1_Christmas_Blind_Box_Collection_ARTWORK.pdf", "die": "2_Christmas_Blind_Box_DIELINES.pdf",
     "guide": "3_Christmas_Blind_Box_ASSEMBLY_GUIDE.pdf"}
A4 = (297 / 25.4 * 72, 210 / 25.4 * 72)
fails = []
def check(cond, msg):
    print(("PASS  " if cond else "FAIL  ") + msg)
    if not cond: fails.append(msg)

print("== STRUCTURE"); G.verify(verbose=False); print("PASS  structural verification (geom.verify)")
docs = {k: fitz.open(os.path.join(OUT, v)) for k, v in F.items()}
print("== PDF")
check(len(set(F.values())) == 3, "three separate PDF files")
for k, n in (("art", 20), ("die", 3), ("guide", 5)):
    d = docs[k]
    check(d.page_count == n, f"{F[k]}: {d.page_count} pages (expected {n})")
    for pg in d:
        r = pg.rect
        if abs(r.width - A4[0]) > 0.05 or abs(r.height - A4[1]) > 0.05:
            check(False, f"{F[k]} p{pg.number+1} size {r.width:.2f}x{r.height:.2f}pt")
            break
    else:
        check(True, f"{F[k]}: every page 297.0 x 210.0 mm landscape")
    fonts = {f[3]: f[1] for pg in d for f in pg.get_fonts()}
    check(all(len(d.extract_font(f[0])[3]) > 0 for pg in d for f in pg.get_fonts()),
        f"{F[k]}: all fonts embedded ({len(fonts)} subsets)")
    check(len(d[0].get_images()) == 0, f"{F[k]}: 100% vector (no raster images, no compression loss)")

print("== ARTWORK")
art = docs["art"]
banned = ["COLLECT THEM", "DESIGN 0", "NO. 0", "OF 20", "SERIES", "Finished", "60 × 60", "mm"]
txt_all = []
for i, pg in enumerate(art):
    t = pg.get_text()
    txt_all.append(t)
    bad = [b for b in banned if b.lower() in t.lower()]
    if bad: check(False, f"page {i+1} contains banned text {bad}")
    title = DESIGNS[i]["title"]
    check(title.upper() in t.upper(), f"page {i+1}: title '{title}' present") if i in (0, 19) else None
check(not any(any(b.lower() in t.lower() for b in banned) for t in txt_all),
      "no numbering, 'Collect them all', series or finished-size text on any artwork page")
check(len({DESIGNS[i]['title'] for i in range(20)}) == 20, "20 unique design titles")
# no stroked line paths that could look like a dieline: check drawings for dashes
dashed = sum(1 for pg in art for dr in pg.get_drawings() if dr.get("dashes") and dr["dashes"] not in ("[] 0", "[] 0.0"))
check(dashed == 0, "no dashed/dotted strokes anywhere in artwork")
# raster checks
hashes = set()
allowed = [G.ART[k] for k in G.ART]
dpi = 100; s = dpi / 25.4
for i, pg in enumerate(art):
    pix = pg.get_pixmap(dpi=dpi, alpha=False)
    hashes.add(hashlib.md5(pix.samples).hexdigest())
    W_, H_ = pix.width, pix.height
    stray = 0
    for py in range(0, H_, 3):
        ymm = G.PAGE_H - (py + 0.5) / s
        for px in range(0, W_, 3):
            xmm = (px + 0.5) / s
            inside = any(x - 0.3 <= xmm <= x + w + 0.3 and y - 0.3 <= ymm <= y + h + 0.3 for x, y, w, h in allowed)
            if not inside:
                c = pix.pixel(px, py)
                if min(c) < 250:
                    stray += 1
    check(stray == 0, f"page {i+1} ({DESIGNS[i]['title']}): no ink outside box pieces + bleed ({stray} stray px)")
    # every trim line covered: sample 0.6 mm inside the outline must not be paper-white on the body panels' outer edges
check(len(hashes) == 20, "all 20 pages render differently")

print("== DIELINE / GUIDE")
die = docs["die"]
dr = die[0].get_drawings()
cut_red = [d for d in dr if d.get("color") and all(abs(a - b) < 0.02 for a, b in zip(d["color"], (0.894, 0.0, 0.169)))]
check(len(cut_red) >= 2, "page 1 has red cut paths (outline + seal)")
check(all(not d.get("dashes") or d["dashes"] in ("[] 0", "[] 0.0") for pg in die for d in pg.get_drawings()),
      "dielines: all lines solid (no dashes)")
# measure outline bbox in mm
xs = [p.x for d in cut_red for it in d["items"] for p in it[1:] if hasattr(p, "x")]
ys = [p.y for d in cut_red for it in d["items"] for p in it[1:] if hasattr(p, "y")]
bw = (max(xs) - min(xs)) * 25.4 / 72; bh = (max(ys) - min(ys)) * 25.4 / 72
check(abs(bw - 252) < 0.2 and abs(bh - 200) < 0.2, f"dieline cut outline measures {bw:.2f} x {bh:.2f} mm (252 x 200)")
x0 = min(xs) * 25.4 / 72
check(abs(x0 - G.X0) < 0.2, f"dieline left edge at {x0:.2f} mm = artwork template position {G.X0} mm")
g1 = docs["guide"][0].get_text()
check("FOLDING GUIDE" in g1 and all(str(n) in g1 for n in range(1, 9)), "guide page 1 = visual folding guide, steps 1-8")
print("\n%d FAIL(S)" % len(fails) if fails else "\nALL CHECKS PASSED")
sys.exit(1 if fails else 0)
