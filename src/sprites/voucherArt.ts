/**
 * Pixel art for the voucher the voice behind the cryptic door hands the
 * player: a cream ticket with a neon-pink header, a few lines of fine print
 * and three punch spots, one for each basic cybernetic it covers. A spot
 * that has been redeemed is punched clean through. Used as the inventory
 * icon.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";

export const VOUCHER_COLS = 20;
export const VOUCHER_ROWS = 13;

/** Centres (column, row) of the three punch spots, left to right. */
export const PUNCH_SPOTS: readonly [number, number][] = [
  [4, 9],
  [10, 9],
  [16, 9],
];

const PALETTE: Record<string, PixelArtColour> = {
  o: { color: 0x241a20, alpha: 1 }, // outline / punched hole rim
  P: { color: 0xff4fa0, alpha: 1 }, // neon header
  p: { color: 0xb02a6a, alpha: 1 }, // header lettering
  C: { color: 0xf2e8d0, alpha: 1 }, // card
  c: { color: 0xb8ab90, alpha: 1 }, // fine print / card shade
  g: { color: 0x8a7e6a, alpha: 1 }, // dashed punch ring
};

function pixel(x: number, y: number, punched: boolean[]): string {
  const right = VOUCHER_COLS - 1;
  const bottom = VOUCHER_ROWS - 1;
  // Clipped corners.
  const corner = (x === 0 || x === right) && (y === 0 || y === bottom);
  if (corner) return ".";
  if (x === 0 || x === right || y === 0 || y === bottom) return "o";

  // Punch spots: a dashed ring, or a hole punched through.
  for (let i = 0; i < PUNCH_SPOTS.length; i++) {
    const [cx, cy] = PUNCH_SPOTS[i];
    const dx = Math.abs(x - cx);
    const dy = Math.abs(y - cy);
    if (dx > 1 || dy > 1) continue;
    if (punched[i]) return dx === 1 && dy === 1 ? "o" : ".";
    if (dx + dy === 1) return "g";
    return "C";
  }

  // Header band with blocky "lettering".
  if (y >= 1 && y <= 3) {
    if (y === 2 && x >= 3 && x <= right - 3 && x % 3 !== 2) return "p";
    return "P";
  }
  // Fine print.
  if ((y === 5 || y === 6) && x >= 2 && x <= right - 2) {
    return (x + y) % 4 === 0 ? "C" : "c";
  }
  return "C";
}

/**
 * Build the voucher art, `pixelSize` units per art pixel, with the given
 * punch spots (left to right) punched.
 */
export function buildVoucherArt(
  punched: boolean[] = [false, false, false],
  pixelSize = 3,
): PixelArtImage {
  const rows: string[] = [];
  for (let y = 0; y < VOUCHER_ROWS; y++) {
    let row = "";
    for (let x = 0; x < VOUCHER_COLS; x++) row += pixel(x, y, punched);
    rows.push(row);
  }
  return { x: 0, y: 0, pixelSize, rows, palette: PALETTE };
}
