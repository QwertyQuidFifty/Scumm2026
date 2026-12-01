/**
 * The cryptic door on the right of the street, drawn open: the player
 * stumbles out of it at the start of the game, and it shuts behind them.
 *
 * Inside is dark and dusty: deep shadow dithered a little lighter towards
 * the floor, a faint green glow far inside (whatever is in there), the
 * ornate door leaf swung back against the left of the frame, and a haze of
 * dust spilling out over the step (hence the coughing).
 *
 * Its pixels match the street background's: that picture's pixel-art
 * blocks are about 6.22 x 6.32 of its own pixels, and it is squeezed from
 * 1536 x 1024 into 1024 x 768 game units (drawn 40 units down), so in game
 * units they are about 4.15 wide and 4.74 tall. The art sits on the same
 * grid, measured around this door.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "./openDoorway.ts";
import { ditherKey } from "../sprites/dither.ts";

/** The street background's pixel grid near this door, in game units. */
export const STREET_GRID = {
  width: 6.22 / 1.5,
  height: 6.32 * 0.75,
  /** Where a column / row boundary falls (any one; the grid repeats). */
  x: 2.42 / 1.5,
  y: 40 + 2.75 * 0.75,
};
const PW = STREET_GRID.width;
const PH = STREET_GRID.height;

/** The grid line at or before v. */
const snapDown = (v: number, origin: number, step: number) =>
  origin + Math.floor((v - origin) / step) * step;

/** The open-door overlay's id. */
export const CRYPTIC_DOOR_OVERLAY_ID = "cryptic-door-open";

/** The door's outline (game coordinates), as painted in the background. */
export const CRYPTIC_DOOR = {
  left: 870,
  right: 947,
  topLeft: 431,
  topRight: 415,
  bottomLeft: 655,
  bottomRight: 670,
};

/** The door as a polygon (clockwise from top-left), for hit-testing. */
export const CRYPTIC_DOOR_POLYGON = [
  { x: CRYPTIC_DOOR.left, y: CRYPTIC_DOOR.topLeft },
  { x: CRYPTIC_DOOR.right, y: CRYPTIC_DOOR.topRight },
  { x: CRYPTIC_DOOR.right, y: CRYPTIC_DOOR.bottomRight },
  { x: CRYPTIC_DOOR.left, y: CRYPTIC_DOOR.bottomLeft },
];

/** How far the dust drifts out below the threshold. */
export const DUST_DEPTH = 28;

const PALETTE: Record<string, PixelArtColour> = {
  K: { color: 0x05040a, alpha: 1 }, // deepest shadow / frame
  d: { color: 0x0d0a16, alpha: 1 }, // shadow
  D: { color: 0x181222, alpha: 1 }, // dim interior
  f: { color: 0x261c2c, alpha: 1 }, // dusty floor inside
  g: { color: 0x1c4a36, alpha: 1 }, // faint green glow
  G: { color: 0x3c9a6a, alpha: 1 }, // the glow's heart
  L: { color: 0x302236, alpha: 1 }, // door leaf, swung in
  l: { color: 0x241a2a, alpha: 1 }, // door leaf, shadowed edge
  Y: { color: 0x9a7a3a, alpha: 1 }, // brass fitting on the leaf
  u: { color: 0x8a8090, alpha: 0.35 }, // dust haze
  U: { color: 0xa89cae, alpha: 0.5 }, // denser dust
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function edgesAt(x: number): { top: number; bottom: number } {
  const d = CRYPTIC_DOOR;
  const t = (x - d.left) / (d.right - d.left);
  return {
    top: lerp(d.topLeft, d.topRight, t),
    bottom: lerp(d.bottomLeft, d.bottomRight, t),
  };
}

/** Classify one art pixel by the game-space point at its centre. */
function pixelAt(gx: number, gy: number, c: number, r: number): string {
  const d = CRYPTIC_DOOR;
  if (gx < d.left || gx > d.right) return ".";
  const { top, bottom } = edgesAt(gx);
  const u = (gx - d.left) / (d.right - d.left); // 0 hinge side .. 1 far side

  // Dust drifting out over the step, thinning as it spreads.
  if (gy >= bottom) {
    const out = (gy - bottom) / DUST_DEPTH;
    if (out >= 1) return ".";
    const density = (1 - out) * (0.75 - Math.abs(u - 0.55) * 0.9);
    return ditherKey(density, [".", "u", "U"], c, r);
  }
  if (gy < top) return ".";

  // Frame.
  if (gy < top + PH || gx > d.right - PW) return "K";

  // The door leaf, swung in against the hinge side.
  if (u < 0.24) {
    if (u < 0.05) return "l";
    const v = (gy - top) / (bottom - top);
    if (Math.abs(v - 0.52) < 0.02 && u > 0.14) return "Y"; // fitting
    return ditherKey(0.75 - v * 0.4, ["l", "L"], c, r);
  }

  const v = (gy - top) / (bottom - top); // 0 top .. 1 threshold
  // A faint green glow far inside, upper middle.
  const du = (u - 0.64) / 0.16;
  const dv = (v - 0.36) / 0.13;
  const glow = 1 - Math.sqrt(du * du + dv * dv);
  if (glow > 0) return ditherKey(0.15 + glow * 0.6, ["D", "g", "G"], c, r);

  // Dark interior, a little lighter towards the dusty floor.
  if (v > 0.86) return ditherKey((v - 0.86) * 6, ["D", "f"], c, r);
  return ditherKey(0.25 + v * 0.5, ["K", "d", "D"], c, r);
}

/** Build the open cryptic door art, including the dust below it. */
export function buildCrypticDoorway(): PixelArtImage {
  const d = CRYPTIC_DOOR;
  const x0 = snapDown(d.left, STREET_GRID.x, PW);
  const y0 = snapDown(Math.min(d.topLeft, d.topRight), STREET_GRID.y, PH);
  const x1 = d.right + PW / 2;
  const y1 = Math.max(d.bottomLeft, d.bottomRight) + DUST_DEPTH;
  const cols = Math.ceil((x1 - x0) / PW);
  const rowsCount = Math.ceil((y1 - y0) / PH);
  const rows: string[] = [];
  for (let r = 0; r < rowsCount; r++) {
    let row = "";
    for (let c = 0; c < cols; c++) {
      row += pixelAt(x0 + c * PW + PW / 2, y0 + r * PH + PH / 2, c, r);
    }
    rows.push(row);
  }
  return {
    x: x0,
    y: y0,
    pixelSize: PW,
    pixelHeight: PH,
    rows,
    palette: PALETTE,
  };
}
