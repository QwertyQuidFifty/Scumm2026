/**
 * Pixel art for the delivery parcels Jake hands out: a taped cardboard box
 * seen from the front, with a coloured label saying where it goes (one
 * colour per destination). Used as the inventory icons.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";

const BASE: Record<string, PixelArtColour> = {
  o: { color: 0x1a120c, alpha: 1 }, // outline
  C: { color: 0xa87848, alpha: 1 }, // cardboard
  c: { color: 0x7c5432, alpha: 1 }, // cardboard shade
  H: { color: 0xc89a64, alpha: 1 }, // top edge highlight
  T: { color: 0xd8c89a, alpha: 1 }, // tape
  k: { color: 0x1a1a22, alpha: 1 }, // writing on the label
};

// prettier-ignore
const ROWS = [
  "..oooooooooooo..",
  ".oHHHHHTTHHHHHo.",
  "oHCCCCCTTCCCCCCo",
  "oCCCCCCTTCCCCCco",
  "oCLLLLLLLCCCCCco",
  "oCLkkkkkLCCCCCco",
  "oCLLLLLLLCCCCCco",
  "oCLkkkLLLCCCCCco",
  "oCLLLLLLLTCCCCco",
  "oCCCCCCTTCCCCcco",
  "occcccccTTccccco",
  ".oooooooooooooo.",
];

export const PARCEL_COLS = ROWS[0].length;
export const PARCEL_ROWS = ROWS.length;

/** Build a parcel with a label of the given colour. */
export function buildParcelArt(
  labelColor: number,
  pixelSize = 4,
): PixelArtImage {
  return {
    x: 0,
    y: 0,
    pixelSize,
    rows: [...ROWS],
    palette: { ...BASE, L: { color: labelColor, alpha: 1 } },
  };
}
