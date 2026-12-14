"""
Turn the image-generator's scrapyard overpass painting into the game's art.

    python tools/scrapyard/dither_generated.py

Reads tools/scrapyard/source/scrapyard-generated.png (1536x1024: the siege
in the top half and the same overpass after the siege in the bottom half,
with a black bar between). Crops the two halves to the same band, so they
line up exactly, shrinks each to 591x192 art pixels (drawn 4x in the game,
2364x768) and cuts it into three layers, which pan at different speeds:

- scrapyard-{overpass,after}.png: the overpass and all that stands on it.
- scrapyard-{siege,after}-yard.png: the yard below.
- scrapyard-{siege,after}-skyline.png: the city and the sky.

What the overpass hid is filled in: from the other half of the painting
where that shows it, otherwise from the yard and sky round about.

Dithering is the bar's (tools/bar/dither_generated.py). Positions in
src/stages/scrapyardLayout.ts were measured on this output.

Also writes exports/scrapyard/layers-{siege,after}.png to look at: each
half's backdrop alone, then the overpass on magenta.
"""
import importlib.util
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SOURCE = "tools/scrapyard/source/scrapyard-generated.png"
ASSETS = "public/assets/scrapyard-{}.png"
NEAR_NAME = {"siege": "overpass", "after": "after"}
# The halves are the same picture 509 rows apart (found by matching the
# skyline); the after half starts at row 514, so both start 5 rows in.
CROP = {
    "siege": (0, 5, 1536, 504),
    "after": (0, 514, 1536, 1013),
}
PW, PH = 1536, 499  # a half, in the painting's own pixels
W, H = 591, 192  # art pixels (x4 in game = 2364 x 768), keeps the aspect

# Everything below is in the painting's pixels, within a half.
WALL_TOP = 287  # the parapet's top edge: all below it is the overpass

LAMP = [
    [(75, 290), (75, 203), (79, 193), (88, 188), (108, 185), (109, 180),
     (142, 177), (147, 183), (146, 198), (113, 200), (109, 192), (92, 195),
     (85, 203), (84, 290)],
]  # fmt: skip
LAMP_BEAM = [(110, 197), (146, 197), (168, 236), (88, 236)]
POLE = [[(880, 290), (880, 178), (886, 178), (886, 290)]]
POLE_HEAD = (853, 223, 884, 236)
CRANE = [
    [(1514, 290), (1514, 56), (1536, 56), (1536, 290)],  # tower
    [(1455, 33), (1493, 33), (1489, 50), (1460, 50)],  # trolley
    [(1466, 48), (1482, 48), (1482, 124), (1466, 124)],  # chains
    [(1457, 121), (1492, 121), (1492, 145), (1457, 145)],
    [(1430, 142), (1518, 142), (1518, 248), (1430, 248)],  # cab
    [(1434, 244), (1447, 244), (1447, 290), (1434, 290)],
    [(1443, 242), (1520, 242), (1520, 290), (1476, 290), (1443, 264)],
]
# Over the sky, the crane is whatever isn't the sky's blue.
CRANE_ON_SKY = [
    [(1185, 14), (1204, 12), (1218, 2), (1238, 9), (1345, 0), (1536, 0),
     (1536, 60), (1500, 60), (1496, 40), (1240, 36), (1237, 42), (1220, 40),
     (1216, 34), (1185, 34)],
]  # fmt: skip

SIEGE = [
    [(294, 290), (294, 280), (348, 280), (348, 290)],  # blast shields
    [(557, 290), (557, 280), (618, 280), (618, 290)],
    [(930, 310), (955, 269), (1015, 274), (1102, 269), (1127, 310)],  # tent
    [(1096, 273), (1096, 247), (1107, 247), (1107, 273)],
    [(882, 257), (882, 243), (909, 243), (909, 257)],  # floodlight
    [(897, 290), (897, 255), (902, 255), (908, 290)],
    [(346, 290), (346, 95), (353, 95), (353, 290)],  # the mast's uprights
    [(350, 98), (350, 72), (355, 72), (355, 98)],
    [(366, 150), (366, 52), (373, 73), (373, 150)],
    [(368, 290), (368, 145), (376, 205), (378, 290)],
    [(347, 56), (347, 75), (368, 75), (368, 54)],
]
DISH = (325, 18, 377, 57)
MAST_INSIDE = (350, 72, 372, 288)
MAST_LIGHTS = [(376, 102), (375, 159), (379, 229), (348, 257)]
AFTER = [[(338, 290), (338, 250), (350, 244), (383, 244), (383, 290)]]
AFTER_WIRES = (343, 212, 382, 250)
AFTER_CHAIN = [[(1483, 50), (1494, 50), (1494, 130), (1483, 130)]]

# Filled from the other half, which shows what was behind.
FROM_AFTER = [
    (320, 10, 386, 210),
    (292, 272, 338, 290),
    (552, 272, 622, 290),
    (886, 236, 914, 290),
    (926, 264, 1095, 290),
    (1108, 264, 1130, 290),
]

spec = importlib.util.spec_from_file_location(
    "bar_dither", os.path.join("tools", "bar", "dither_generated.py")
)
bar_dither = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bar_dither)


def polygons(shapes) -> np.ndarray:
    mask = Image.new("L", (PW, PH), 0)
    draw = ImageDraw.Draw(mask)
    for shape in shapes:
        draw.polygon(shape, fill=255)
    return np.asarray(mask) > 0


def box(b) -> np.ndarray:
    mask = np.zeros((PH, PW), bool)
    mask[b[1] : b[3], b[0] : b[2]] = True
    return mask


def overpass_mask(state: str, p: np.ndarray) -> np.ndarray:
    """Which of a half's pixels are the overpass and what stands on it."""
    r, g, b = (p[..., i].astype(int) for i in range(3))
    light = (r + g + b) / 3
    yy, xx = np.mgrid[0:PH, 0:PW]
    mask = yy >= WALL_TOP
    mask |= polygons(LAMP + POLE + CRANE)
    mask |= polygons(CRANE_ON_SKY) & ((r > b - 4) | (np.maximum(r, b) < 30))
    if state == "siege":
        mask |= polygons(SIEGE)
        x0, y0, x1, y1 = DISH
        mask |= ((xx - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2 + (
            (yy - (y0 + y1) / 2) / ((y1 - y0) / 2)
        ) ** 2 <= 1
        for x, y in MAST_LIGHTS:
            near = (xx - x) ** 2 + (yy - y) ** 2 <= 36
            mask |= near & (r > 110) & (g < 110)
    else:
        mask |= polygons(AFTER + AFTER_CHAIN)
        mask |= box(AFTER_WIRES) & (r > 85)
    return mask


def thin_mask(state: str, p: np.ndarray) -> np.ndarray:
    """Things on the overpass narrower than an art pixel: the yard lamp's
    arm, and the mast's struts (paler than what shows between them)."""
    r, b = p[..., 0].astype(int), p[..., 2].astype(int)
    light = p.astype(int).mean(-1)
    mask = box(POLE_HEAD) & (light > 60)
    if state == "siege":
        mask |= box(MAST_INSIDE) & (light > 66) & (b > r * 0.75)
    return mask


def to_art(mask: np.ndarray) -> np.ndarray:
    """Share of each art pixel a mask covers."""
    img = Image.fromarray(mask.astype(np.uint8) * 255)
    return np.asarray(img.resize((W, H), Image.BOX), dtype=float) / 255


def grow(mask: np.ndarray, by: int) -> np.ndarray:
    img = Image.fromarray(mask.astype(np.uint8) * 255)
    return np.asarray(img.filter(ImageFilter.MaxFilter(by * 2 + 1))) > 0


def copy_over(to: np.ndarray, other: np.ndarray, hole: np.ndarray, b) -> None:
    """Fill the hole inside a box from the other half, shifted row by row to
    the colours at the box's two sides so the join doesn't show."""
    x0, x1 = (round(v * W / PW) for v in (b[0], b[2]))
    y0, y1 = (round(v * H / PH) for v in (b[1], b[3]))
    diff = to - other

    def side(x: int) -> np.ndarray:
        edge = np.median(diff[:, max(0, x - 3) : x + 3], axis=1)
        pad = np.pad(edge, ((6, 6), (0, 0)), mode="edge")
        return np.stack([pad[i : i + 13].mean(0) for i in range(H)])

    left, right = side(x0 - 3), side(x1 + 3)
    k = np.linspace(0, 1, x1 - x0)[None, :, None]
    shift = left[y0:y1, None] * (1 - k) + right[y0:y1, None] * k
    part = hole[y0:y1, x0:x1]
    to[y0:y1, x0:x1][part] = (other[y0:y1, x0:x1] + shift)[part]
    hole[y0:y1, x0:x1] = False


def fill_holes(img: np.ndarray, hole: np.ndarray, bad: np.ndarray) -> None:
    """Fill what's left a pixel at a time from the outside in, each from the
    best-matching patch at about the same height (so dirt stays dirt and
    sky stays sky). `bad` pixels are never copied from."""
    R, DX, DY = 3, 46, 2
    hole = hole.copy()
    while hole.any():
        known = ~hole
        pad = np.pad(known, 1)
        count = sum(
            pad[1 + dy : H + 1 + dy, 1 + dx : W + 1 + dx].astype(int)
            for dy in (-1, 0, 1)
            for dx in (-1, 0, 1)
        )
        ys, xs = np.nonzero(hole & (count >= 3))
        if len(ys) == 0:
            ys, xs = np.nonzero(hole & (count >= 1))
        filled = []
        for y, x in zip(ys, xs):
            y0, y1 = max(0, y - R), min(H, y + R + 1)
            x0, x1 = max(0, x - R), min(W, x + R + 1)
            have = known[y0:y1, x0:x1]
            want = img[y0:y1, x0:x1]
            best, pick = np.inf, None
            for dy in range(-DY, DY + 1):
                if y0 + dy < 0 or y1 + dy > H:
                    continue
                for dx in range(-DX, DX + 1):
                    if x0 + dx < 0 or x1 + dx > W or bad[y + dy, x + dx]:
                        continue
                    from_bad = bad[y0 + dy : y1 + dy, x0 + dx : x1 + dx]
                    use = have & ~from_bad
                    if use.sum() < have.sum() * 0.7:
                        continue
                    d = want - img[y0 + dy : y1 + dy, x0 + dx : x1 + dx]
                    cost = (d[use] ** 2).sum() / use.sum()
                    cost += abs(dx) * 0.5 + abs(dy) * 20
                    if cost < best:
                        best, pick = cost, img[y + dy, x + dx].copy()
            filled.append((y, x, pick))
        for y, x, pick in filled:
            if pick is None:
                pick = img[y, max(0, x - 1)]
            img[y, x] = pick
            hole[y, x] = False


def ridge_of(backdrop: np.ndarray) -> np.ndarray:
    """For each column, the first row of the yard: where the skyline's
    purple gives way to the brown of the heaps."""
    purple = backdrop[..., 2] - backdrop[..., 0] * 1.05
    rows = np.arange(45, 55)
    score = np.stack(
        [
            np.median(purple[y - 4 : y], axis=0) - np.median(purple[y : y + 4], axis=0)
            for y in rows
        ]
    )
    ridge = rows[score.argmax(0)].astype(float)
    pad = np.pad(ridge, 4, mode="edge")
    return np.array([np.median(pad[i : i + 9]) for i in range(W)]).astype(int)


def rgba(rgb: np.ndarray, alpha: np.ndarray) -> Image.Image:
    a = (np.clip(alpha, 0, 1) * 255).round().astype(np.uint8)
    out = np.dstack([rgb, a])
    out[a == 0] = 0
    return Image.fromarray(out, "RGBA")


def main() -> None:
    painting = Image.open(SOURCE).convert("RGB")
    halves = {s: painting.crop(c) for s, c in CROP.items()}
    small = {
        s: np.asarray(h.resize((W, H), Image.LANCZOS), dtype=float)
        for s, h in halves.items()
    }
    cover = {s: to_art(overpass_mask(s, np.asarray(h))) for s, h in halves.items()}
    thin = {s: to_art(thin_mask(s, np.asarray(h))) for s, h in halves.items()}
    os.makedirs("exports/scrapyard", exist_ok=True)
    yy, _ = np.mgrid[0:H, 0:W]
    beam = to_art(polygons([LAMP_BEAM]))
    top, bottom = LAMP_BEAM[0][1] * H / PH, LAMP_BEAM[2][1] * H / PH
    beam = beam * np.clip((bottom - yy) / (bottom - top), 0, 1)

    for state, half in halves.items():
        near = (cover[state] >= 0.45) | (thin[state] >= 0.22)

        # The backdrop: the painting with the overpass taken out.
        back = small[state].copy()
        hole = grow((cover[state] > 0.04) | (thin[state] > 0.1), 1)
        bad = hole.copy()
        if state == "siege":
            for b in FROM_AFTER:
                copy_over(back, small["after"], hole, b)
        # Hidden by the parapet, or past where the backdrop ever pans to.
        wall = int(WALL_TOP * H / PH)
        hole[wall:] = False
        hole[:, round(1420 * W / PW) :] = False
        # The lamp's light goes with the lamp.
        back *= (1 - 0.5 * beam)[..., None] ** np.array([1.25, 1.0, 0.4])
        fill_holes(back, hole, bad)
        back[wall - 1 :] = back[wall - 2]

        ridge = ridge_of(back)
        yard = yy >= ridge[None, :]
        # Dithered along with both halves, so it has all their colours (the
        # towers' white and the bus's lights are too few to earn their own)
        # and the towers are the same colour before and after.
        pile = np.clip(np.vstack([back, small["siege"], small["after"]]), 0, 255)
        pic = Image.fromarray(pile.astype(np.uint8), "RGB")
        back = np.asarray(bar_dither.dither_to_grid(pic, W, H * 3, 56, 40))
        back = back[:H].copy()
        sky = back.copy()
        for x in range(W):  # the city goes on a little behind the heaps
            r = ridge[x]
            sky[r : r + 12, x] = sky[r - 4, x]
        rgba(back, yard & (yy <= wall + 2)).save(
            ASSETS.format(f"{state}-yard"), optimize=True
        )
        rgba(sky, yy < ridge[None, :] + 10).save(
            ASSETS.format(f"{state}-skyline"), optimize=True
        )

        art = np.asarray(bar_dither.dither_to_grid(half, W, H)).copy()
        alpha = near.astype(float)
        lit = ~near & (beam > 0.02)
        art[lit] = (214, 122, 40)
        alpha[lit] = beam[lit] * 0.34
        overpass = rgba(art, alpha)
        overpass.save(ASSETS.format(NEAR_NAME[state]), optimize=True)

        sheet = Image.new("RGB", (W * 3, H * 6), (255, 0, 255))
        sheet.paste(Image.fromarray(back).resize((W * 3, H * 3), Image.NEAREST))
        big = overpass.resize((W * 3, H * 3), Image.NEAREST)
        sheet.paste(big, (0, H * 3), big)
        sheet.save(f"exports/scrapyard/layers-{state}.png")
        print(f"Wrote the {state} layers ({W}x{H})")


if __name__ == "__main__":
    main()
