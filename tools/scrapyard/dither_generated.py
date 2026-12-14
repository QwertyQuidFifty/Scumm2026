"""
Turn the image-generator's scrapyard overpass painting into the game's art.

    python tools/scrapyard/dither_generated.py

Reads tools/scrapyard/source/scrapyard-generated.png (1536x1024: the siege
in the top half and the same overpass after the siege in the bottom half,
with a black bar between). Crops the two halves to the same band, so they
line up exactly, and writes, at 591x192 art pixels drawn 4x in the game
(2364x768: a little over two screens):

- public/assets/scrapyard-overpass.png: the siege, the stage's background.
- public/assets/scrapyard-after.png: after the siege, laid over it once
  the siege is over (see SCRAPYARD_OVERLAYS in src/stages/scrapyardStage.ts).

Shrinking and dithering are the bar's (tools/bar/dither_generated.py).
Positions in src/stages/scrapyardLayout.ts were measured on this output.

Also writes exports/scrapyard/scrapyard-{siege,after}-dithered-2364x768.png
to look at.
"""
import importlib.util
import os

from PIL import Image

SOURCE = "tools/scrapyard/source/scrapyard-generated.png"
OUT = {
    "siege": "public/assets/scrapyard-overpass.png",
    "after": "public/assets/scrapyard-after.png",
}
EXPORT = "exports/scrapyard/scrapyard-{}-dithered-2364x768.png"
# The halves are the same picture 509 rows apart (found by matching the
# skyline); the after half starts at row 514, so both start 5 rows in.
CROP = {
    "siege": (0, 5, 1536, 504),
    "after": (0, 514, 1536, 1013),
}
W, H = 591, 192  # art pixels (x4 in game = 2364 x 768), keeps the aspect

spec = importlib.util.spec_from_file_location(
    "bar_dither", os.path.join("tools", "bar", "dither_generated.py")
)
bar_dither = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bar_dither)


def main() -> None:
    painting = Image.open(SOURCE).convert("RGB")
    os.makedirs("exports/scrapyard", exist_ok=True)
    for state, crop in CROP.items():
        art = bar_dither.dither_to_grid(painting.crop(crop), W, H)
        art.save(OUT[state], optimize=True)
        export = EXPORT.format(state)
        art.resize((W * 4, H * 4), Image.NEAREST).save(export, optimize=True)
        print(f"Wrote {OUT[state]} ({W}x{H}) and {export}")


if __name__ == "__main__":
    main()
