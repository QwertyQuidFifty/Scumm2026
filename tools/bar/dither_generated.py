"""
Turn the image-generator's Jake's Bar painting into the game's background.

    python tools/bar/dither_generated.py

Reads tools/bar/source/jakes-bar-generated.webp (1536x1024, the picture in a
band with black bars above and below) and writes public/assets/bar.png:

1. Crop to the picture (rows 166-856).
2. Scale to the game's pixel grid: 427x192 art pixels, drawn 4x in the game
   (1708x768), with a light sharpen so edges survive the shrink.
3. Reduce to a 72-colour palette: 48 colours for the whole picture plus 24
   taken only from bright, saturated pixels, so the neon stays vivid.
4. Map each pixel to the palette with 4x4 ordered (Bayer) dithering, the
   same pattern as the game's own generated art (src/sprites/dither.ts).

Needs Pillow and numpy. Deterministic: the same source gives the same file.
Steps 2-4 are `dither_to_grid()`, also used for the overworld map
(tools/overworld/dither_generated.py).
"""
import numpy as np
from PIL import Image, ImageFilter

SOURCE = "tools/bar/source/jakes-bar-generated.webp"
OUT = "public/assets/bar.png"
CROP = (0, 166, 1536, 857)  # the painted band inside the letterbox
W, H = 427, 192  # art pixels (x4 in game = 1708 x 768)
BASE_COLOURS = 48
NEON_COLOURS = 24
DITHER_SPREAD = 22  # how far (in RGB units) the dither pattern nudges colours

BAYER = np.array(
    [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dtype=float
)


def palette_of(img: Image.Image, colours: int) -> np.ndarray:
    q = img.quantize(
        colors=colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE
    )
    return np.array(q.getpalette()[: colours * 3], dtype=float).reshape(-1, 3)


def dither_to_grid(
    src: Image.Image,
    W: int,
    H: int,
    base_colours: int = BASE_COLOURS,
    neon_colours: int = NEON_COLOURS,
) -> Image.Image:
    """Shrink a painting to W x H art pixels and dither it to a palette."""
    small = src.resize((W, H), Image.LANCZOS).filter(
        ImageFilter.UnsharpMask(radius=1, percent=60, threshold=2)
    )
    a = np.asarray(small, dtype=float)

    # Base palette, plus one from the neon only (bright and saturated).
    hi, lo = a.max(-1), a.min(-1)
    neon_mask = ((hi - lo) / np.maximum(hi, 1) > 0.45) & (hi > 150)
    neon = Image.fromarray(a[neon_mask].astype(np.uint8).reshape(1, -1, 3), "RGB")
    pal = np.vstack([palette_of(small, base_colours), palette_of(neon, neon_colours)])

    # Ordered dithering: nudge each pixel by its Bayer threshold, then take
    # the nearest palette colour.
    yy, xx = np.mgrid[0:H, 0:W]
    threshold = (BAYER[yy % 4, xx % 4] + 0.5) / 16 - 0.5
    nudged = a + threshold[..., None] * DITHER_SPREAD
    dist = ((nudged[:, :, None, :] - pal[None, None, :, :]) ** 2).sum(-1)
    out = pal[dist.argmin(-1)].astype(np.uint8)
    return Image.fromarray(out, "RGB")


def main() -> None:
    src = Image.open(SOURCE).convert("RGB").crop(CROP)
    dither_to_grid(src, W, H).save(OUT, optimize=True)
    print(f"Wrote {OUT} ({W}x{H}, {BASE_COLOURS + NEON_COLOURS} colours)")


if __name__ == "__main__":
    main()
