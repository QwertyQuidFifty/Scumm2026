/**
 * Pixel art for the sealed package the voice behind the cryptic door hands
 * the player at the start ("Give this to the unit in the shop"), used as its
 * inventory icon.
 *
 * A small box seen a little from above: a lighter lid, a shaded front and
 * side, wrapped in grey plastic and taped shut with a strip of yellow tape
 * over the lid and down the front, outlined in near-black and shaded with
 * ordered dithering like the key.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";
import { ditherKey } from "./dither.ts";

/** Art grid size (including the outline). */
export const PACKAGE_COLS = 16;
export const PACKAGE_ROWS = 13;

const PALETTE: Record<string, PixelArtColour> = {
  o: { color: 0x0c0a12, alpha: 1 }, // outline
  "1": { color: 0x34343e, alpha: 1 }, // wrap, shadow
  "2": { color: 0x55555f, alpha: 1 }, // wrap
  "3": { color: 0x7c7c88, alpha: 1 }, // wrap, lit
  "4": { color: 0xa6a6b2, alpha: 1 }, // wrap, highlight
  t: { color: 0x9a7a10, alpha: 1 }, // tape, shadow
  T: { color: 0xe0b830, alpha: 1 }, // tape
};

const WRAP = ["1", "2", "3", "4"] as const;

/** The box's faces: the lid (top), the front and the right side. */
type Face = "lid" | "front" | "side" | null;

// An oblique box: the front face (x 1..11, y 4..11), the lid above it
// receding up and to the right (3 rows deep), and the right side face
// receding the same way.
const DEPTH = 3;
function faceAt(x: number, y: number): Face {
  if (y >= 4 && y <= 11 && x >= 1 && x <= 11) return "front";
  if (y >= 4 - DEPTH && y <= 3) {
    const shift = 4 - y;
    if (x >= 1 + shift && x <= 11 + shift) return "lid";
  }
  if (x >= 12 && x <= 11 + DEPTH) {
    const shift = x - 11;
    if (y >= 4 - shift && y <= 11 - shift) return "side";
  }
  return null;
}

function packagePixel(x: number, y: number): string {
  const face = faceAt(x, y);
  if (!face) {
    const touches =
      faceAt(x - 1, y) ||
      faceAt(x + 1, y) ||
      faceAt(x, y - 1) ||
      faceAt(x, y + 1);
    return touches ? "o" : ".";
  }
  // The tape: across the middle of the lid and down the front.
  if (face === "lid" && x - (4 - y) >= 5 && x - (4 - y) <= 6) return "T";
  if (face === "front" && x >= 5 && x <= 6) return y === 4 ? "T" : "t";

  // Lit from the top-left: the lid brightest, the side darkest.
  let shade =
    face === "lid" ? 0.85 : face === "front" ? 0.55 - (y - 4) * 0.03 : 0.22;
  shade -= x * 0.012;
  return ditherKey(shade, WRAP, x, y);
}

/** Build the package art, `pixelSize` units per art pixel. */
export function buildPackageArt(pixelSize = 3): PixelArtImage {
  const rows: string[] = [];
  for (let y = 0; y < PACKAGE_ROWS; y++) {
    let row = "";
    for (let x = 0; x < PACKAGE_COLS; x++) row += packagePixel(x, y);
    rows.push(row);
  }
  return { x: 0, y: 0, pixelSize, rows, palette: PALETTE };
}
