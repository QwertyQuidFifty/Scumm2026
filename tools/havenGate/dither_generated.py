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

Also writes exports/haven-gate/haven-gate-dithered-2252x768.png to look at.
"""
import importlib.util
import os

from PIL import Image

SOURCE = "tools/havenGate/source/haven-gate-generated.png"
OUT = "public/assets/haven-gate.png"
EXPORT = "exports/haven-gate/haven-gate-dithered-2252x768.png"
CROP = (0, 244, 1536, 768)  # the painted band inside the letterbox
W, H = 563, 192  # art pixels (x4 in game = 2252 x 768), keeps the aspect
SUITCASE = (167, 145, 175, 152)  # x0, y0, x1, y1 art pixels (HAVEN_SUITCASE)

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


def main() -> None:
    src = Image.open(SOURCE).convert("RGB").crop(CROP)
    art = bar_dither.dither_to_grid(src, W, H)
    suitcase(art)
    art.save(OUT, optimize=True)
    os.makedirs(os.path.dirname(EXPORT), exist_ok=True)
    art.resize((W * 4, H * 4), Image.NEAREST).save(EXPORT, optimize=True)
    print(f"Wrote {OUT} ({W}x{H}) and {EXPORT}")


if __name__ == "__main__":
    main()
