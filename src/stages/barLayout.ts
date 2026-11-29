/**
 * Where things are in the bar's background, shared by the art generator
 * (tools/bar/barArt.ts) and the stage definition, so click areas always
 * match the picture.
 *
 * Art coordinates are in art pixels (512 x 192); the stage draws each as a
 * BAR_PIXEL-unit square, below the 40px action bar.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export const BAR_W = 512;
export const BAR_H = 192;
/** Game units per art pixel. */
export const BAR_PIXEL = 4;
/** First art row of the floor (the wall meets the floor just above). */
export const FLOOR_Y = 130;
/** The background is drawn this far down, under the action bar. */
export const BAR_OFFSET_Y = 40;

export interface ArtRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const BAR_LAYOUT = {
  /** The door back out to the street. */
  entrance: { x0: 18, y0: 63, x1: 44, y1: 129 },
  window: { x0: 54, y0: 36, x1: 86, y1: 90 },
  sign: { x0: 152, y0: 21, x1: 250, y1: 38 },
  backBar: { x0: 104, y0: 40, x1: 296, y1: 100 },
  /** Bottom of the stools in front of the counter (characters stand lower). */
  stoolBaseY: 146,
  counter: { x0: 96, y0: 104, x1: 304, y1: 138 },
  jukebox: { x0: 316, y0: 80, x1: 344, y1: 134 },
  bigWindow: { x0: 358, y0: 34, x1: 474, y1: 86 },
  booths: { x0: 358, y0: 96, x1: 472, y1: 134 },
  restroom: { x0: 486, y0: 66, x1: 508, y1: 129 },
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
