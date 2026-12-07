/**
 * Layout of the code-drawn placeholder map (mapArt.ts), in art pixels
 * (256 x 192, drawn 4x). The game now uses the repainted map, whose layout
 * is src/stages/overworldLayout.ts; this one is kept so the placeholder can
 * still be drawn as a fallback.
 *
 * The city fills most of the map. The Haven is a walled corner in the
 * north-east and the Noob lands a wild corner in the south-west, each a
 * quarter ellipse around its map corner.
 */
export const MAP_W = 256;
export const MAP_H = 192;

type Pt = [number, number];

/** A quarter ellipse around a corner of the map. */
export interface Corner {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** The Haven: inside its wall, in the north-east corner. */
export const HAVEN: Corner = { cx: MAP_W, cy: 0, rx: 84, ry: 66 };
/** The Noob lands: woods and fields in the south-west corner. */
export const NOOB_LANDS: Corner = { cx: 0, cy: MAP_H, rx: 78, ry: 62 };

/**
 * How far (x, y) is inside a corner's edge, in art pixels, measured along
 * the line from the corner. Negative outside.
 */
export function depthInside(corner: Corner, x: number, y: number): number {
  const vx = x - corner.cx;
  const vy = y - corner.cy;
  const len = Math.hypot(vx, vy);
  if (len === 0) return Infinity;
  const s = Math.hypot(vx / corner.rx, vy / corner.ry);
  return len * (1 / s - 1);
}

/**
 * A point on a corner's edge, pushed `out` pixels further out. t runs from
 * 0 (where the edge meets the top or bottom of the map) to 1 (where it
 * meets the side).
 */
export function edgePoint(corner: Corner, t: number, out = 0): Pt {
  const a = (t * Math.PI) / 2;
  const sx = corner.cx === 0 ? 1 : -1;
  const sy = corner.cy === 0 ? 1 : -1;
  const dx = sx * corner.rx * Math.cos(a);
  const dy = sy * corner.ry * Math.sin(a);
  const k = 1 + out / Math.hypot(dx, dy);
  return [corner.cx + dx * k, corner.cy + dy * k];
}

export const MAP_LAYOUT = {
  /** The heart of Spawn Point, just outside the Haven gate. */
  spawn: { x: 182, y: 60 },
  /** The gate in the Haven wall, facing south-west. */
  gate: { x: 197, y: 47 },
  wallThickness: 4,
  hills: [
    [18, 160, 6],
    [46, 182, 5],
  ] as [number, number, number][],
  /** Down from the north as a city canal, out through the Noob woods. */
  river: [
    [36, 0],
    [42, 40],
    [30, 80],
    [44, 120],
    [34, 160],
    [22, 192],
  ] as Pt[],
  roads: [
    // From the gate south-west through Spawn Point and across the city.
    [
      [197, 47],
      [182, 60],
      [160, 74],
      [130, 90],
      [100, 100],
      [60, 110],
      [0, 116],
    ],
    // North to south across the sprawl.
    [
      [120, 0],
      [118, 60],
      [122, 100],
      [126, 150],
      [130, 192],
    ],
    // Along the south, east to the edge.
    [
      [126, 150],
      [170, 154],
      [210, 150],
      [256, 152],
    ],
    // From Spawn Point south to the scrapyard.
    [
      [168, 69],
      [176, 104],
      [182, 140],
    ],
  ] as Pt[][],
  /** Dirt tracks into the Noob lands. */
  tracks: [
    [
      [60, 110],
      [50, 138],
      [34, 152],
      [20, 168],
    ],
    [
      [50, 138],
      [62, 160],
      [56, 180],
    ],
  ] as Pt[][],
  scrapyard: { x0: 176, y0: 128, x1: 204, y1: 144 },
  huts: [
    [30, 144],
    [22, 170],
    [38, 160],
    [58, 172],
    [12, 182],
  ] as Pt[],
};
