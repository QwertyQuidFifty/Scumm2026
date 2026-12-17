"""
Turn the image-generator's Haven gate painting into the game's background.

    python tools/havenGate/dither_generated.py

Reads tools/havenGate/source/haven-gate-generated.png (1536x1024, the
picture in a band with black bars above and below), crops to the band and
writes public/assets/haven-gate.png at 563x192 art pixels, drawn 4x in the
game (2252x768: a little over two screens). Shrinking and dithering are the
bar's (tools/bar/dither_generated.py).

The woman waiting with her suitcase stands where the painting has none, so
a small strapped suitcase is painted in at HAVEN_SUITCASE (see
src/stages/havenGateLayout.ts; keep the two in step).

It is then cut at the wall's top edge, so the city behind can pan more
slowly (parallax): the city goes to public/assets/haven-gate-city.png,
opaque, with what the gate and the far-right buildings hid filled in from
city further along; haven-gate.png keeps the wall and everything in front
of it, transparent where the city shows.

Also writes exports/haven-gate/haven-gate-dithered-2252x768.png to look at.
"""
import importlib.util
import os

import numpy as np

from PIL import Image

SOURCE = "tools/havenGate/source/haven-gate-generated.png"
OUT = "public/assets/haven-gate.png"
CITY = "public/assets/haven-gate-city.png"
EXPORT = "exports/haven-gate/haven-gate-dithered-2252x768.png"
CROP = (0, 244, 1536, 768)  # the painted band inside the letterbox
W, H = 563, 192  # art pixels (x4 in game = 2252 x 768), keeps the aspect
SUITCASE = (167, 145, 175, 152)  # x0, y0, x1, y1 art pixels (HAVEN_SUITCASE)
# The way out: the gap in the foreground (HAVEN_FOREGROUND_GAP, with a few
# columns either side under its posts). The painting has rubble there.
GAP_FLOOR = (74, 130)  # x0, x1 art pixels
GAP_FLOOR_TOP = 164  # rows from here down get the floor continued
GAP_FLOOR_SHIFT = 18  # copied from this many rows higher up

# The wall's top edge: this row and below are the wall, in front.
WALL_TOP = 58
# Standing up in front of the city, in art pixels (x0, y0, x1, y1).
GATE = [
    (25, 36, 37, 57),  # the pillars
    (79, 36, 92, 57),
    (37, 41, 79, 57),  # the lintel lettered THE HAVEN
]
# The floodlights on the pillars and their cones of light: (head x0, x1,
# its row; foot x0, x1, its row).
CONES = [(33, 44, 15, 24, 49, 37), (77, 87, 15, 71, 96, 37)]
# Cables from the pillars down to the wall: (from x, y; to x, y).
CABLES = [(25, 44, 12, 57), (92, 44, 105, 57)]
# Over POST 7 the wall is broken down lower, with razor wire strung in the
# gap (x0, x1, top row, the lower wall's top row): only the wire's dark
# coils are in front. And the post the wall broke off at (x0, x1, top row).
WIRE = (481, 528, 58, 64)
WIRE_DARK = 50  # a pixel this dark or darker is wire
BROKEN_POST = (475, 480, 53)
# The buildings at the far right, on this side of the wall, stepping up
# from the left: (from x, roof row).
# Along the top few rows of each step only the dark roof is in front; the
# city's towers show above it.
RIGHT = [(531, 46), (548, 40)]
ROOF_EDGE = 4  # rows
ROOF_DARK = 40
# Where to take the city from to fill behind them: this many columns along.
FILL_FROM = 172


def near_mask(rgb: np.ndarray) -> np.ndarray:
    """How solid what's in front of the city is, 0 to 1: the wall and
    below, and what stands up from it. The floodlights' cones are only as
    solid as they are bright, so the city shows through where they're
    faint."""
    h, w, _ = rgb.shape
    yy, xx = np.mgrid[0:h, 0:w]
    light = rgb.astype(int).mean(-1)
    near = yy >= WALL_TOP
    wx0, wx1, wy0, wy1 = WIRE
    gap = (xx >= wx0) & (xx <= wx1) & (yy >= wy0) & (yy < wy1)
    near &= ~gap | (light <= WIRE_DARK)
    px0, px1, py = BROKEN_POST
    near |= (xx >= px0) & (xx <= px1) & (yy >= py)
    for x0, y0, x1, y1 in GATE:
        near |= (xx >= x0) & (xx <= x1) & (yy >= y0) & (yy <= y1)
    for hx0, hx1, hy, fx0, fx1, fy in CONES:
        k = np.clip((yy - hy) / (fy - hy), 0, 1)
        left = hx0 + (fx0 - hx0) * k
        right = hx1 + (fx1 - hx1) * k
        cone = (yy >= hy) & (yy <= fy) & (xx >= left) & (xx <= right)
        head = cone & (yy <= hy + 5)
        near |= head
        lit = cone & ~head & (light > 85)
        near |= lit
    for x0, y0, x1, y1 in CABLES:
        k = np.clip((yy - y0) / (y1 - y0), 0, 1)
        on = np.abs(xx - (x0 + (x1 - x0) * k)) <= 1.0
        near |= on & (yy >= y0) & (yy <= y1)
    # The lamps on the wall's top edge stick up a little.
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    lamp = (r > b + 40) & (r > 120)
    near |= lamp & (yy >= WALL_TOP - 4)
    for x0, roof in RIGHT:
        edge = yy < roof + ROOF_EDGE
        near |= (xx >= x0) & (yy >= roof) & (~edge | (light < ROOF_DARK))
    return near


def split(art: Image.Image) -> tuple[Image.Image, Image.Image]:
    """The wall and what's in front (transparent where the city shows), and
    the city on its own, filled in where things in front hid it."""
    rgb = np.asarray(art.convert("RGB"))
    light = rgb.astype(int).mean(-1)
    near = near_mask(rgb)
    city = rgb.copy()
    w = rgb.shape[1]
    for x in range(w):
        src = x + FILL_FROM if x + FILL_FROM < w else x - FILL_FROM
        rows = near[:WALL_TOP, x] & ~near[:WALL_TOP, src]
        city[:WALL_TOP, x][rows] = rgb[:WALL_TOP, src][rows]
    # Behind the wire: the city, carried down from just above where the
    # wire hides it.
    wx0, wx1, wy0, wy1 = WIRE
    for y in range(wy0, wy1):
        for x in range(wx0, wx1 + 1):
            if near[y, x]:
                city[y, x] = city[y - (wy1 - wy0), x]
    alpha = np.where(near, 255, 0).astype(np.uint8)
    front = Image.fromarray(np.dstack([rgb, alpha]), "RGBA")
    return front, Image.fromarray(city, "RGB")


spec = importlib.util.spec_from_file_location(
    "bar_dither", os.path.join("tools", "bar", "dither_generated.py")
)
bar_dither = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bar_dither)


def suitcase(art: Image.Image) -> None:
    """A battered brown suitcase, strapped shut, with a bundle on top."""
    x0, y0, x1, y1 = SUITCASE
    px = art.load()
    for y in range(y0 + 2, y1 + 1):
        for x in range(x0, x1 + 1):
            edge = y == y0 + 2 or x in (x0, x1)
            px[x, y] = (122, 78, 44) if edge else (92, 56, 32)
            if x in (x0 + 2, x1 - 2):
                px[x, y] = (40, 26, 20)  # straps
    for x in range(x0 + 3, x1 - 2):
        px[x, y0 + 1] = (40, 26, 20)  # handle
    for x in range(x0, x0 + 4):
        for y in range(y0, y0 + 2):
            px[x, y] = (34, 92, 96)  # a bundle tied on top
    for x in range(x0, x1 + 2):
        px[x, y1 + 1] = (14, 12, 18)  # its shadow


def clear_gap(art: Image.Image) -> None:
    """Carry the wet ground on down through the gap, over the painted rubble,
    so the way out reads as open floor. Each row copies the ground from
    GAP_FLOOR_SHIFT rows up (keeping the lamps' streaks running down it),
    a little darker towards the bottom, faded in at the top and sides."""
    x0, x1 = GAP_FLOOR
    px = art.load()
    src = art.copy().load()
    for y in range(GAP_FLOOR_TOP, H):
        dim = 1 - 0.12 * (y - GAP_FLOOR_TOP) / (H - GAP_FLOOR_TOP)
        fade_y = min(1.0, (y - GAP_FLOOR_TOP + 1) / 5)
        for x in range(x0, x1 + 1):
            fade = fade_y * min(1.0, (x - x0 + 1) / 5, (x1 - x + 1) / 5)
            floor = src[x, y - GAP_FLOOR_SHIFT]
            old = src[x, y]
            px[x, y] = tuple(
                round(o + (f * dim - o) * fade) for o, f in zip(old, floor)
            )


def main() -> None:
    src = Image.open(SOURCE).convert("RGB").crop(CROP)
    art = bar_dither.dither_to_grid(src, W, H)
    suitcase(art)
    clear_gap(art)
    front, city = split(art)
    front.save(OUT, optimize=True)
    city.save(CITY, optimize=True)
    os.makedirs(os.path.dirname(EXPORT), exist_ok=True)
    art.resize((W * 4, H * 4), Image.NEAREST).save(EXPORT, optimize=True)
    print(f"Wrote {OUT} and {CITY} ({W}x{H}) and {EXPORT}")


if __name__ == "__main__":
    main()
