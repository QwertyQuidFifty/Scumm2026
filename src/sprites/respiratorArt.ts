/**
 * Pixel art for the respirator K-7 hands over for the first punch on the
 * voucher: a grey half-mask seen from the front, with a grille over the
 * mouth, two filter canisters with cyan-glowing vents, and a strap. Used as
 * the inventory icon (it isn't fitted yet).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";

const PALETTE: Record<string, PixelArtColour> = {
  o: { color: 0x14161c, alpha: 1 }, // outline
  M: { color: 0x7a8496, alpha: 1 }, // mask
  m: { color: 0x4e5666, alpha: 1 }, // mask shade
  H: { color: 0xaab4c4, alpha: 1 }, // mask highlight
  g: { color: 0x2a2e38, alpha: 1 }, // grille slots
  F: { color: 0x3a3f4c, alpha: 1 }, // filter canister
  V: { color: 0x45e6e6, alpha: 1 }, // glowing vent
  s: { color: 0x5a3a2a, alpha: 1 }, // strap
};

// The left half; the right half is its mirror image, in shadow (lit from
// the top-left).
// prettier-ignore
const LEFT = [
  "ss......",
  ".ss...oo",
  "..ssooHM",
  "....oHMM",
  "...oHMgM",
  "..ooMMMM",
  "oFFoMgMg",
  "oVFoMMMM",
  "oFFooMgM",
  "oVFo.oMM",
  "oFFo..oo",
  ".oo.....",
];

const SHADE: Record<string, string> = { H: "m", M: "m" };
const ROWS = LEFT.map((left) => {
  const right = [...left]
    .reverse()
    .map((c, i) => (i < 2 ? c : (SHADE[c] ?? c)))
    .join("");
  return left + right;
});

export const RESPIRATOR_COLS = ROWS[0].length;
export const RESPIRATOR_ROWS = ROWS.length;

/** Build the respirator art, `pixelSize` units per art pixel. */
export function buildRespiratorArt(pixelSize = 4): PixelArtImage {
  return { x: 0, y: 0, pixelSize, rows: [...ROWS], palette: PALETTE };
}
