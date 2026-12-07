"""
Turn the image-generator's overworld painting into the game's map picture.

    python tools/overworld/dither_generated.py

Reads tools/overworld/source/overworld-generated.webp (1536x1024, the whole
picture is used) and writes public/assets/overworld.png at 288x192 art
pixels, drawn 4x in the game (1152x768, so the map scrolls sideways a
little). Shrinking and dithering are the bar's (tools/bar/dither_generated.py).

Also writes exports/overworld/overworld-dithered-1152x768.png to look at.
"""
import importlib.util
import os

from PIL import Image

SOURCE = "tools/overworld/source/overworld-generated.webp"
OUT = "public/assets/overworld.png"
EXPORT = "exports/overworld/overworld-dithered-1152x768.png"
W, H = 288, 192  # art pixels (x4 in game = 1152 x 768)

spec = importlib.util.spec_from_file_location(
    "bar_dither", os.path.join("tools", "bar", "dither_generated.py")
)
bar_dither = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bar_dither)


def main() -> None:
    src = Image.open(SOURCE).convert("RGB")
    art = bar_dither.dither_to_grid(src, W, H)
    art.save(OUT, optimize=True)
    os.makedirs(os.path.dirname(EXPORT), exist_ok=True)
    art.resize((W * 4, H * 4), Image.NEAREST).save(EXPORT, optimize=True)
    print(f"Wrote {OUT} ({W}x{H}) and {EXPORT}")


if __name__ == "__main__":
    main()
