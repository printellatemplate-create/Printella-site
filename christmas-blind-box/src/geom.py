"""
Structural engineering for the Christmas Blind Box (60 x 60 x 80 mm).

All values are millimetres.  Coordinate system: origin at the BOTTOM-LEFT of an
A4 landscape page (297 x 210), y pointing up (same as PDF user space).

Flat layout (printed side facing you):

            [ top dust ]   (seal)    [ top dust ]  [ TOP LID  ]
    [tab]   [ P1 LEFT  ] [P2 FRONT ] [ P3 RIGHT ]  [ P4 BACK  ]
            [ bot dust ] [BOT LID  ] [ bot dust ]

 * Four body panels, 60 wide x 80 high.  Panels P1..P4 = left, front, right, back.
 * Glue tab on the left edge of P1, glued to the inside of P4's right edge.
 * Top: a SQUARE 60 x 60 lid hinged on the back panel + two straight
   rectangular dust flaps (58 x 25) on the side panels.
 * Bottom: a SQUARE 60 x 60 lid hinged on the front panel + two straight
   rectangular dust flaps (58 x 25) on the side panels.
 * A separate 44 x 14 seal strip (cut out from the same sheet) closes the lid.
 * Every edge is a straight horizontal or vertical line, every corner 90 deg.
"""

PAGE_W, PAGE_H = 297.0, 210.0

BOX_W = 60.0   # front / back width
BOX_D = 60.0   # side width (depth)
BOX_H = 80.0   # height

TAB_W = 12.0           # glue tab width
TAB_INSET = 2.0        # tab is shortened 2 mm at each end (clears the flaps)
DUST_DEPTH = 25.0      # dust flap depth
DUST_INSET = 1.0       # dust flaps narrowed 1 mm each side (fold clearance)
LID = 60.0             # square lids: 60 x 60

BLEED = 2.0            # artwork bleed past exterior cut edges
GAP_BLEED = 0.5        # bleed toward a neighbour across a 1 mm cut gap
SAFE = 3.0             # keep text / key art this far inside every edge

SEAL_W, SEAL_H = 44.0, 14.0

TOTAL_W = TAB_W + 2 * BOX_W + 2 * BOX_D            # 252
TOTAL_H = LID + BOX_H + LID                         # 200
X0 = (PAGE_W - TOTAL_W) / 2.0                       # 22.5
Y_BODY = (PAGE_H - BOX_H) / 2.0                     # 65
Y_TOP = Y_BODY + BOX_H                              # 145

# body panels: name -> (x, y, w, h)
_x = X0 + TAB_W
PANELS = {}
for name, w in (("left", BOX_D), ("front", BOX_W), ("right", BOX_D), ("back", BOX_W)):
    PANELS[name] = (_x, Y_BODY, w, BOX_H)
    _x += w
BODY = (X0 + TAB_W, Y_BODY, 2 * BOX_W + 2 * BOX_D, BOX_H)

TAB = (X0, Y_BODY + TAB_INSET, TAB_W, BOX_H - 2 * TAB_INSET)

def _px(name):
    return PANELS[name][0]

TOP_LID = (_px("back"), Y_TOP, BOX_W, LID)
BOTTOM_LID = (_px("front"), Y_BODY - LID, BOX_W, LID)
TOP_DUST_L = (_px("left") + DUST_INSET, Y_TOP, BOX_D - 2 * DUST_INSET, DUST_DEPTH)
TOP_DUST_R = (_px("right") + DUST_INSET, Y_TOP, BOX_D - 2 * DUST_INSET, DUST_DEPTH)
BOT_DUST_L = (_px("left") + DUST_INSET, Y_BODY - DUST_DEPTH, BOX_D - 2 * DUST_INSET, DUST_DEPTH)
BOT_DUST_R = (_px("right") + DUST_INSET, Y_BODY - DUST_DEPTH, BOX_D - 2 * DUST_INSET, DUST_DEPTH)

_fx = _px("front") + BOX_W / 2.0
SEAL = (_fx - SEAL_W / 2.0, (Y_TOP + BLEED + PAGE_H) / 2.0 - SEAL_H / 2.0, SEAL_W, SEAL_H)

# ---------------------------------------------------------------- cut outline
def _outline():
    xl, xa, xb, xc, xe = (X0, _px("left"), _px("front"), _px("right"), _px("back"))
    xr = xe + BOX_W
    i = DUST_INSET
    yb, yt = Y_BODY, Y_TOP
    return [
        (xl, TAB[1] + TAB[3]), (xa, TAB[1] + TAB[3]), (xa, yt),
        (xa + i, yt), (xa + i, yt + DUST_DEPTH), (xb - i, yt + DUST_DEPTH), (xb - i, yt),
        (xc + i, yt), (xc + i, yt + DUST_DEPTH), (xe - i, yt + DUST_DEPTH), (xe - i, yt),
        (xe, yt), (xe, yt + LID), (xr, yt + LID), (xr, yb),
        (xe - i, yb), (xe - i, yb - DUST_DEPTH), (xc + i, yb - DUST_DEPTH), (xc + i, yb),
        (xc, yb), (xc, yb - LID), (xb, yb - LID), (xb, yb),
        (xb - i, yb), (xb - i, yb - DUST_DEPTH), (xa + i, yb - DUST_DEPTH), (xa + i, yb),
        (xa, yb), (xa, TAB[1]), (xl, TAB[1]),
    ]

OUTLINE = _outline()

# fold lines: (x1, y1, x2, y2, label)
FOLDS = [
    (_px("left"), TAB[1], _px("left"), TAB[1] + TAB[3], "tab"),
    (_px("front"), Y_BODY, _px("front"), Y_TOP, "corner"),
    (_px("right"), Y_BODY, _px("right"), Y_TOP, "corner"),
    (_px("back"), Y_BODY, _px("back"), Y_TOP, "corner"),
    (TOP_DUST_L[0], Y_TOP, TOP_DUST_L[0] + TOP_DUST_L[2], Y_TOP, "top dust"),
    (TOP_DUST_R[0], Y_TOP, TOP_DUST_R[0] + TOP_DUST_R[2], Y_TOP, "top dust"),
    (TOP_LID[0], Y_TOP, TOP_LID[0] + LID, Y_TOP, "top lid"),
    (BOT_DUST_L[0], Y_BODY, BOT_DUST_L[0] + BOT_DUST_L[2], Y_BODY, "bottom dust"),
    (BOT_DUST_R[0], Y_BODY, BOT_DUST_R[0] + BOT_DUST_R[2], Y_BODY, "bottom dust"),
    (BOTTOM_LID[0], Y_BODY, BOTTOM_LID[0] + LID, Y_BODY, "bottom lid"),
]

# ------------------------------------------------- artwork regions incl. bleed
def grow(r, l=0.0, b=0.0, rt=0.0, t=0.0):
    x, y, w, h = r
    return (x - l, y - b, w + l + rt, h + b + t)

ART = {
    # body: no bleed on the tab fold except 1 mm (hidden inside the box)
    "body": grow(BODY, l=1.0, b=BLEED, rt=BLEED, t=BLEED),
    "top_lid": grow(TOP_LID, l=GAP_BLEED, rt=BLEED, t=BLEED),
    "bottom_lid": grow(BOTTOM_LID, l=GAP_BLEED, rt=GAP_BLEED, b=BLEED),
    "top_dust_l": grow(TOP_DUST_L, l=BLEED, rt=BLEED, t=BLEED),
    "top_dust_r": grow(TOP_DUST_R, l=BLEED, rt=GAP_BLEED, t=BLEED),
    "bot_dust_l": grow(BOT_DUST_L, l=BLEED, rt=GAP_BLEED, b=BLEED),
    "bot_dust_r": grow(BOT_DUST_R, l=GAP_BLEED, rt=BLEED, b=BLEED),
    "seal": grow(SEAL, 1.5, 1.5, 1.5, 1.5),
}


# --------------------------------------------------------------- verification
def verify(verbose=True):
    """Structural audit. Raises AssertionError on any failure."""
    eps = 1e-9
    rep = []
    def ok(cond, msg):
        assert cond, "FAIL: " + msg
        rep.append("PASS  " + msg)

    for n in ("left", "right"):
        ok(abs(PANELS[n][2] - BOX_D) < eps and abs(PANELS[n][3] - BOX_H) < eps,
           f"{n} panel = {PANELS[n][2]:.1f} x {PANELS[n][3]:.1f} mm (depth x height)")
    for n in ("front", "back"):
        ok(abs(PANELS[n][2] - BOX_W) < eps and abs(PANELS[n][3] - BOX_H) < eps,
           f"{n} panel = {PANELS[n][2]:.1f} x {PANELS[n][3]:.1f} mm (width x height)")
    ok(abs(sum(PANELS[n][2] for n in PANELS) - 2 * (BOX_W + BOX_D)) < eps,
       "body perimeter = 240.0 mm = 2 x (60 + 60)")
    for nm, r in (("top lid", TOP_LID), ("bottom lid", BOTTOM_LID)):
        ok(abs(r[2] - r[3]) < eps and abs(r[2] - BOX_W) < eps,
           f"{nm} is a true square {r[2]:.1f} x {r[3]:.1f} mm = box footprint")
    ok(abs(BOX_W - BOX_D) < eps, "footprint is square (60 x 60) so square lids close exactly")
    for nm, r in (("top dust L", TOP_DUST_L), ("top dust R", TOP_DUST_R),
                  ("bottom dust L", BOT_DUST_L), ("bottom dust R", BOT_DUST_R)):
        ok(abs(r[2] - 58) < eps and abs(r[3] - 25) < eps, f"{nm} = 58.0 x 25.0 mm, 90 deg corners")
    ok(TAB[2] == 12 and TAB[3] == 76, "glue tab = 12.0 x 76.0 mm (2 mm clearance at each end)")
    # every outline segment axis aligned
    pts = OUTLINE + [OUTLINE[0]]
    for (a, b) in zip(pts, pts[1:]):
        assert abs(a[0] - b[0]) < eps or abs(a[1] - b[1]) < eps, (a, b)
    ok(True, f"cut outline: {len(OUTLINE)} straight segments, all horizontal/vertical")
    # page fit incl. bleed
    xs = [p[0] for p in OUTLINE]; ys = [p[1] for p in OUTLINE]
    ok(min(xs) - BLEED >= 0 and max(xs) + BLEED <= PAGE_W,
       f"width incl. bleed {min(xs)-BLEED:.1f}..{max(xs)+BLEED:.1f} within 0..297")
    ok(min(ys) - BLEED >= 0 and max(ys) + BLEED <= PAGE_H,
       f"height incl. bleed {min(ys)-BLEED:.1f}..{max(ys)+BLEED:.1f} within 0..210")
    ok(abs((max(xs) - min(xs)) - TOTAL_W) < eps and abs((max(ys) - min(ys)) - TOTAL_H) < eps,
       f"flat template = {TOTAL_W:.1f} x {TOTAL_H:.1f} mm")
    # no overlap between pieces (rect pairs, touching allowed only along folds)
    pieces = {"tab": TAB, "body": BODY, "top_lid": TOP_LID, "bottom_lid": BOTTOM_LID,
              "tdl": TOP_DUST_L, "tdr": TOP_DUST_R, "bdl": BOT_DUST_L, "bdr": BOT_DUST_R,
              "seal": SEAL}
    names = list(pieces)
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            a, b = pieces[names[i]], pieces[names[j]]
            ix = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
            iy = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
            assert not (ix > eps and iy > eps), f"overlap {names[i]} / {names[j]}"
    ok(True, "no two structural pieces overlap")
    # seal clearance from everything
    s = grow(SEAL, 3, 3, 3, 3)
    for n in names:
        if n == "seal":
            continue
        a = ART.get(n, pieces[n]) if n in ART else pieces[n]
        ix = min(a[0] + a[2], s[0] + s[2]) - max(a[0], s[0])
        iy = min(a[1] + a[3], s[1] + s[3]) - max(a[1], s[1])
        assert not (ix > 0 and iy > 0), f"seal too close to {n}"
    ok(True, "seal strip has >= 3 mm clearance from all pieces and their bleed")
    # bleed regions must not intrude into a different piece's trim area
    art_owner = {"top_lid": TOP_LID, "bottom_lid": BOTTOM_LID, "top_dust_l": TOP_DUST_L,
                 "top_dust_r": TOP_DUST_R, "bot_dust_l": BOT_DUST_L, "bot_dust_r": BOT_DUST_R}
    for an, ar in art_owner.items():
        for bn, br in art_owner.items():
            if an == bn:
                continue
            g = ART[an]
            ix = min(g[0] + g[2], br[0] + br[2]) - max(g[0], br[0])
            iy = min(g[1] + g[3], br[1] + br[3]) - max(g[1], br[1])
            assert not (ix > eps and iy > eps), f"bleed of {an} enters {bn}"
    ok(True, "flap/lid bleed never enters a neighbouring flap (0.5 mm bleed across 1 mm gaps)")
    ok(min(xs) >= 5 and min(ys) >= 5 and PAGE_W - max(xs) >= 5 and PAGE_H - max(ys) >= 5,
       f"trim lines >= 5 mm from paper edge (min margin {min(min(xs), min(ys), PAGE_W-max(xs), PAGE_H-max(ys)):.1f} mm)")
    if verbose:
        print("\n".join(rep))
    return rep


if __name__ == "__main__":
    verify()
    print("panels:", PANELS)
    print("seal:", SEAL)
