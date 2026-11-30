/**
 * Where things are in the bar's background (public/assets/bar.png, made by
 * tools/bar/dither_generated.py from a repainted image), so click areas,
 * the floor and the arrival spot match the picture.
 *
 * Art coordinates are in art pixels (427 x 192); the stage draws each as a
 * BAR_PIXEL-unit square, below the 40px action bar.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export const BAR_W = 427;
export const BAR_H = 192;
/** Game units per art pixel. */
export const BAR_PIXEL = 4;
/** First art row of the floor (the wall meets the floor just above). */
export const FLOOR_Y = 139;
/** The background is drawn this far down, under the action bar. */
export const BAR_OFFSET_Y = 40;

export interface ArtRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const BAR_LAYOUT = {
  /** The open doorway back out to the street (with EXIT above it). */
  entrance: { x0: 9, y0: 68, x1: 45, y1: 138 },
  window: { x0: 53, y0: 47, x1: 76, y1: 96 },
  sign: { x0: 125, y0: 27, x1: 211, y1: 54 },
  backBar: { x0: 97, y0: 54, x1: 246, y1: 100 },
  /** Bottom of the stools in front of the counter (characters stand lower). */
  stoolBaseY: 145,
  counter: { x0: 72, y0: 104, x1: 254, y1: 139 },
  jukebox: { x0: 257, y0: 85, x1: 290, y1: 140 },
  bigWindow: { x0: 296, y0: 44, x1: 389, y1: 93 },
  booths: { x0: 295, y0: 98, x1: 396, y1: 140 },
  restroom: { x0: 399, y0: 72, x1: 422, y1: 139 },
} satisfies Record<string, ArtRect | number>;

/** An art rectangle as a game-space polygon (clockwise from top-left). */
export function artRectPolygon(r: ArtRect): { x: number; y: number }[] {
  const x0 = r.x0 * BAR_PIXEL;
  const x1 = (r.x1 + 1) * BAR_PIXEL;
  const y0 = BAR_OFFSET_Y + r.y0 * BAR_PIXEL;
  const y1 = BAR_OFFSET_Y + (r.y1 + 1) * BAR_PIXEL;
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

/** Game-space y of the bottom of an art row. */
export const artRowBottom = (row: number): number =>
  BAR_OFFSET_Y + (row + 1) * BAR_PIXEL;
