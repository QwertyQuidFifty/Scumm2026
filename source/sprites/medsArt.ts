/**
 * Pixel art for the anti-rejection meds, the only thing the player owns at
 * the start: an amber prescription vial with a white child-proof cap, a
 * white label with a red cross, and pills showing through the glass. Used as
 * the inventory icon.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";

const PALETTE: Record<string, PixelArtColour> = {
  o: { color: 0x241410, alpha: 1 }, // outline
  W: { color: 0xf4f0e8, alpha: 1 }, // cap
  w: { color: 0xb8b0a8, alpha: 1 }, // cap shade
  H: { color: 0xffc070, alpha: 1 }, // glass highlight
  O: { color: 0xe08a28, alpha: 1 }, // amber glass
  d: { color: 0xa05a18, alpha: 1 }, // amber glass, shade
  p: { color: 0xfff0d0, alpha: 1 }, // pills through the glass
  L: { color: 0xf0ece0, alpha: 1 }, // label
  l: { color: 0xb0aaa0, alpha: 1 }, // label shade
  r: { color: 0xd03040, alpha: 1 }, // red cross
};

// prettier-ignore
const ROWS = [
  ".oooooooo.",
  "oWWWWWWWwo",
  "oWWWWWWWwo",
  "owwwwwwwwo",
  "oooooooooo",
  "oHOOOOOOdo",
  "oHOOpOOOdo",
  "oHLLLLLLlo",
  "oHLLrLLLlo",
  "oHLrrrLLlo",
  "oHLLrLLLlo",
  "oHLLLLLLlo",
  "oHOpOOpOdo",
  "oHOOOpOOdo",
  "oHOOOOOOdo",
  ".oooooooo.",
];

export const MEDS_COLS = ROWS[0].length;
export const MEDS_ROWS = ROWS.length;

/** Build the meds art, `pixelSize` units per art pixel. */
export function buildMedsArt(pixelSize = 4): PixelArtImage {
  return { x: 0, y: 0, pixelSize, rows: [...ROWS], palette: PALETTE };
}
