# ABC Flashcards: print files

| File | What it is |
|---|---|
| `output/ABC-Flashcards-Cards.pdf` | 6 A4 pages: Sheet 1 front, back · Sheet 2 front, back · Sheet 3 front, back. 26 cards plus one title card. |
| `output/ABC-Flashcards-Box-Artwork.pdf` | Tuck-end box artwork with 3 mm bleed and one solid cut line. It has 4 layers: ARTWORK, CUT, SCORE (hidden and non-printing) and INFO. |
| `output/ABC-Flashcards-Box-Dieline.pdf` | The cut line (spot colour `CutContour`) and score lines (spot colour `Score`), with every dimension in mm. |
| `output/ABC-Flashcards-Print-Checklist.pdf` | Print settings, paper, a one-sheet alignment test, and how to cut and assemble. |

## Specs used
- Card size 63 × 88 mm with R3 corners (use a corner punch). Each card has a 2 mm white frame so small cutting or duplex drift doesn't show, and a 4 mm safe area.
- The grid is 3 × 3 = 189 × 264 mm, centred on A4 with no gap between cards. Margins are 10.5 mm at the sides and 16.5 mm at the top and bottom.
- Back pages are mirrored horizontally for duplex printing flipped on the long edge. Front and back grids sit at the same origin.
- Crop marks are 0.25 pt, 100 K, and appear only in the margins. There are 4 registration targets on every page.
- Box inner size is 64.5 × 89.5 × 12 mm (reverse tuck end, thumb notch Ø18). The flat size is 163 × 143.5 mm.
- Everything is vector and CMYK, with the Fredoka font (SIL OFL, see `fonts/`) embedded as a subset. There are no raster images.

## Rebuild
```
pip install reportlab shapely pikepdf
python3 build.py
```
