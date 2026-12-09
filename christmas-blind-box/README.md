# Merry Mystery: Christmas Blind Box Collection

Finished box 60 × 60 × 80 mm · A4 landscape · 20 designs.

| File | Contents |
|---|---|
| `output/1_Christmas_Blind_Box_Collection_ARTWORK.pdf` | 20 pages, one design per page, no cut/fold lines, no bleed (colour edge = cut line) |
| `output/2_Christmas_Blind_Box_DIELINES.pdf` | p1 technical dieline with dimensions, p2 cutting template, p3 mirrored reverse-side template |
| `output/3_Christmas_Blind_Box_ASSEMBLY_GUIDE.pdf` | p1 visual folding guide, p2–5 printing, cutting, gluing, troubleshooting |

Print at **Actual Size / 100 %**, A4, landscape, Fit to Page **off**. Cardstock 200–250 gsm.

Rebuild: `cd src && python3 build_artwork.py && python3 build_dieline.py && python3 build_guide.py && python3 qa.py`
(needs `reportlab`; `qa.py` also needs `pymupdf`). Fonts: OFL Google Fonts in `fonts/`.
