"""
Draw the Haven gate's foreground: dark scenery along the bottom of the
screen, drawn in front of the characters.

    python tools/havenGate/foreground.py

Left to right (art pixels, the painting is 563x192):
  - the painted fence and rubble in the bottom-left corner stay as painted
  - a torn fence post, then THE GAP (GAP below): the way in and out
  - a run of concrete jersey barriers, low enough to leave the crowd in view
  - rubble and a stack of old tyres
  - a tall chain-link fence with barbed wire, rising towards POST 7, which
    hides the walk along the wall to the real gate
  - low rubble up to the painted fence in the bottom-right corner

Everything is a near-black silhouette with a thin rim of light along its
top edges: cold blue, warming to orange near the fire drum.

Writes public/assets/haven-gate-foreground.png (RGBA, 2252x768, drawn 1:1
over the background) and exports/haven-gate/haven-gate-with-foreground.png
to look at. Keep GAP and TALL in step with src/stages/havenGateLayout.ts.
"""
import math
import os
import random

from PIL import Image

W, H = 563, 192
PIXEL = 4
OUT = "public/assets/haven-gate-foreground.png"
BACKGROUND = "public/assets/haven-gate.png"
CITY = "public/assets/haven-gate-city.png"
EXPORT = "exports/haven-gate/haven-gate-with-foreground.png"

GAP = (80, 124)  # x0, x1: open from top to bottom (HAVEN_FOREGROUND_GAP)
BARRIERS = (134, 258)  # jersey barriers, top row BARRIER_TOP
BARRIER_TOP = 166
RUBBLE = (258, 400)
TYRES = (300, 330)
PILLAR = (236, 263)  # full height, at the first screen's right edge (HAVEN_FOREGROUND_PILLAR)
GAP_FRAME_TOP = 114  # the tall fence panels either side of the gap
TALL = (400, 506)  # the chain-link fence towards POST 7 (HAVEN_FOREGROUND_TALL)
TALL_TOP_LEFT, TALL_TOP_RIGHT = 150, 136
LOW_RUBBLE = (506, 542)

K0 = (7, 6, 18)  # deepest shadow
K1 = (15, 13, 32)  # silhouette body
K2 = (36, 33, 62)  # wire, creases
K3 = (54, 52, 86)  # faint detail
COLD_RIM = (72, 86, 140)
WARM_RIM = (150, 84, 44)
STRIPE = (46, 42, 34)  # faded hazard paint

BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


def dither(x: int, y: int, t: float) -> bool:
    """True where an ordered dither of level t (0..1) is on."""
    return (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 < t


def rim(x: int) -> tuple:
    """Rim light colour for column x: warm near the fire drum (x ~486)."""
    warm = max(0.0, 1 - abs(x - 486) / 70)
    return tuple(round(c + (w - c) * warm) for c, w in zip(COLD_RIM, WARM_RIM))


class Art:
    def __init__(self) -> None:
        self.px = {}

    def put(self, x: int, y: int, c: tuple) -> None:
        if 0 <= x < W and 0 <= y < H and not (GAP[0] <= x <= GAP[1]):
            self.px[(x, y)] = c

    def filled(self, x: int, y: int) -> bool:
        return (x, y) in self.px

    def rim_tops(self, x0: int, x1: int) -> None:
        """Light the top pixel of each column of solid silhouette."""
        for x in range(x0, x1):
            for y in range(H):
                if self.px.get((x, y)) in (K0, K1):
                    self.px[(x, y)] = rim(x)
                    break


def mound(art: Art, x0: int, x1: int, low: int, high: int, seed: int) -> None:
    """A heap of rubble whose top wanders between rows high and low."""
    rng = random.Random(seed)
    knots = [rng.uniform(high, low) for _ in range((x1 - x0) // 10 + 2)]
    x = x0
    while x < x1:
        # Broken chunks: short flat or slanted runs, a step between them.
        run = rng.randint(3, 7)
        slope = rng.choice((-1, 0, 0, 1)) * 0.5
        f = (x - x0) / 10
        i = int(f)
        t = f - i
        t = t * t * (3 - 2 * t)
        base = knots[i] + (knots[i + 1] - knots[i]) * t
        for k in range(run):
            if x + k >= x1:
                break
            top = base + slope * (k - run / 2)
            column(art, x + k, top)
        x += run


def column(art: Art, x: int, top: float) -> None:
    if True:
        for y in range(int(top), H):
            art.put(x, y, K0 if y > top + 6 or dither(x, y, 0.4) else K1)

def chunks(art: Art, x0: int, x1: int, low: int, seed: int) -> None:
    """A few lit chunk edges inside a heap."""
    rng = random.Random(seed)
    for _ in range((x1 - x0) // 6):
        x = rng.randrange(x0, x1)
        y = rng.randrange(low - 2, H - 4)
        if art.filled(x, y) and art.filled(x + 1, y):
            art.put(x, y, K2)
            art.put(x + 1, y, K2)


def post(art: Art, x: int, top: int, width: int = 3) -> None:
    for y in range(top, H):
        for dx in range(width):
            art.put(x + dx, y, K0 if dx else K1)
    for dx in range(width):
        art.put(x + dx, top - 1, K2)  # cap


def mesh(
    art: Art, x0: int, x1: int, top_at, bottom: int, torn=None, wire=K2
) -> None:
    """Chain-link diamonds between x0 and x1, from top_at(x) down."""
    for x in range(x0, x1):
        top = top_at(x)
        for y in range(top, bottom):
            if torn and torn(x, y):
                continue
            if (x + y) % 6 == 0 or (x - y) % 6 == 0:
                art.put(x, y, wire)
        art.put(x, top, K3)  # top rail
        art.put(x, top + 1, K1)


def barbed_wire(art: Art, x0: int, x1: int, top_at) -> None:
    for x in range(x0, x1):
        top = top_at(x)
        coil = int(round(1 + math.sin(x * 0.9)))
        art.put(x, top - 2 - coil, K2)
        if x % 5 == 0:
            art.put(x, top - 3 - coil, K3)  # barbs
            art.put(x, top - 1 - coil, K3)


def barriers(art: Art) -> None:
    """Concrete jersey barriers, end to end, with faded hazard stripes."""
    x = BARRIERS[0]
    while x < BARRIERS[1] - 10:
        x1 = min(x + 30, BARRIERS[1])
        top = BARRIER_TOP + (2 if (x // 30) % 2 else 0)  # not quite in line
        for bx in range(x, x1 - 1):
            for y in range(top, H):
                c = K1
                if y >= top + 12:
                    c = K0  # the splayed foot, in shadow
                elif y == top + 11:
                    c = K2  # crease where the foot splays
                elif 2 <= y - top <= 8 and ((bx - y) // 4) % 2 == 0:
                    c = STRIPE if dither(bx, y, 0.5) else K1
                art.put(bx, y, c)
        # A chipped corner and a lifting ring on top.
        art.put(x, top, (0, 0, 0, 0))
        art.put(x + 14, top - 1, K2)
        art.put(x + 15, top - 1, K2)
        x = x1 + 1


def tyres(art: Art) -> None:
    """Three old tyres stacked on the rubble."""
    cx = (TYRES[0] + TYRES[1]) / 2
    for i, cy in enumerate((184, 176, 168)):
        rx = 14 - i
        for x in range(int(cx - rx), int(cx + rx) + 1):
            for y in range(cy - 4, cy + 5):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / 4.5) ** 2
                if d <= 1:
                    inner = ((x - cx) / (rx - 6)) ** 2 + ((y - cy) / 2) ** 2
                    art.put(x, y, K0 if inner <= 1 else K1)
        for x in range(int(cx - rx) + 2, int(cx + rx) - 1):
            art.put(x, cy - 4, K3)  # tread highlight
        art.put(int(cx - rx), cy, K2)
        art.put(int(cx + rx), cy, K2)


def pillar(art: Art) -> None:
    """A concrete overpass pillar, close to the camera and taller than the
    screen, standing at the right edge of the first screen so it hides the
    way on to POST 7. Flyposters on it, lit at the edges."""
    x0, x1 = PILLAR
    for y in range(H):
        flare = 2 if y >= 182 else (1 if y >= 178 else 0)
        for x in range(x0 - flare, x1 + 1 + flare):
            c = K1 if dither(x, y // 3, 0.55) else K0
            if x <= x0 - flare + 1:
                c = COLD_RIM if x == x0 - flare else K2  # gate floodlight side
            elif x >= x1 + flare - 1:
                c = rim(1000) if x == x1 + flare else K2  # lamp side
            art.put(x, y, c)
    # Shuttering joints across it.
    for y in (46, 47, 104, 105):
        for x in range(x0 + 2, x1 - 1):
            art.put(x, y, K0 if y % 2 == 0 else K2)
    # Two torn flyposters, too far gone to read.
    for px0, py0, pw, ph in ((x0 + 4, 120, 11, 15), (x0 + 13, 128, 9, 12)):
        for y in range(py0, py0 + ph):
            for x in range(px0, px0 + pw):
                torn = y > py0 + ph - 4 and (x * 7 + y * 3) % 5 < 2
                if not torn:
                    art.put(x, y, K3 if dither(x, y, 0.5) else K2)
    for y in range(182, H):  # rubble heaped against its foot
        for x in range(x0 - 6, x1 + 7):
            if y >= 182 + abs(x - (x0 + x1) // 2) // 4 + (x % 3 == 0):
                art.put(x, y, K0)


def tall_top(x: int) -> int:
    t = (x - TALL[0]) / (TALL[1] - TALL[0])
    return round(TALL_TOP_LEFT + (TALL_TOP_RIGHT - TALL_TOP_LEFT) * min(1, t * 1.4))


def draw() -> Image.Image:
    art = Art()

    # The gap is cut through a tall fence: a high panel on each side, so
    # the opening stands out. Left: a panel from the painted corner.
    top = GAP_FRAME_TOP
    mesh(art, 56, GAP[0], lambda x: top + 2, H, torn=lambda x, y: y > 172 + (GAP[0] - x), wire=K3)
    post(art, 56, top, 3)
    post(art, GAP[0] - 4, top - 2, 4)
    # Right: a post, and the panel stepping down to the barriers.
    post(art, GAP[1] + 1, top - 2, 4)
    mesh(
        art,
        GAP[1] + 5,
        BARRIERS[0] + 2,
        lambda x: top + 2 + (x - GAP[1] - 5) * 4,
        H,
        wire=K3,
    )

    barriers(art)
    mound(art, RUBBLE[0], RUBBLE[1], 186, 172, seed=7)
    chunks(art, RUBBLE[0], RUBBLE[1], 186, seed=8)

    # The tall fence towards POST 7, on a bank of rubble.
    for x in range(TALL[0], TALL[1], 26):
        post(art, x, tall_top(x) - 2)
    post(art, TALL[1] - 3, tall_top(TALL[1] - 3) - 2)
    mesh(art, TALL[0], TALL[1], tall_top, H)
    barbed_wire(art, TALL[0], TALL[1], tall_top)
    mound(art, TALL[0] - 6, TALL[1] + 4, 186, 178, seed=11)

    mound(art, LOW_RUBBLE[0], LOW_RUBBLE[1], 186, 176, seed=13)
    # Rubble against the barriers' feet, and loose bits in the gap's mouth.
    mound(art, BARRIERS[0] - 4, BARRIERS[0] + 10, 188, 180, seed=17)
    mound(art, BARRIERS[1] - 30, BARRIERS[1] + 2, 190, 182, seed=19)

    art.rim_tops(GAP[1] + 1, LOW_RUBBLE[1])
    # Tyres go on top of the rubble, after the rim pass lit its edge.
    tyres(art)
    pillar(art)

    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for (x, y), c in art.px.items():
        img.putpixel((x, y), c if len(c) == 4 else (*c, 255))
    return img


def main() -> None:
    art = draw()
    big = art.resize((W * PIXEL, H * PIXEL), Image.NEAREST)
    big.save(OUT, optimize=True)
    background = Image.open(CITY).convert("RGBA")
    background.alpha_composite(Image.open(BACKGROUND).convert("RGBA"))
    background.alpha_composite(art)
    os.makedirs(os.path.dirname(EXPORT), exist_ok=True)
    background.resize((W * PIXEL, H * PIXEL), Image.NEAREST).save(EXPORT)
    print(f"Wrote {OUT} and {EXPORT}")


if __name__ == "__main__":
    main()
