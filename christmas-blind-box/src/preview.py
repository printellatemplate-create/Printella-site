import subprocess, sys, glob, os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(__file__), "..", "previews"))
for f in glob.glob("*.png"): os.remove(f)
subprocess.run(["pdftoppm", "-r", "110", "-png", "../output/1_Christmas_Blind_Box_Collection_ARTWORK.pdf", "pg"], check=True)
for i in range(1, 21, 2):
    a = Image.open(f"pg-{i:02d}.png"); b = Image.open(f"pg-{i+1:02d}.png")
    box = (80, 60, a.width - 80, a.height - 40)
    a, b = a.crop(box), b.crop(box)
    m = Image.new("RGB", (a.width, a.height * 2), "white"); m.paste(a, (0, 0)); m.paste(b, (0, a.height))
    m.save(f"pair-{i:02d}.png")
