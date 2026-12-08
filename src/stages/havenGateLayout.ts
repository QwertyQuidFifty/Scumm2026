/**
 * Where things are in the Haven gate's background (public/assets/
 * haven-gate.png), so the art, the click areas and the floor agree.
 *
 * Three screens wide, left to right: the official gate (a waiting truck,
 * the vehicle gate under THE HAVEN, the turnstiles and the intake booth),
 * a long stretch of the Haven wall with nothing but scenery, then the
 * "real" side gate (a fire in a drum, tank traps, a rusty door behind a
 * striped boom, and a sentry hut).
 *
 * Art coordinates are in art pixels (768 x 192); the stage draws each as a
 * HAVEN_PIXEL-unit square, below the 40px action bar (the same grid as the
 * bar, so barLayout's artRectPolygon and artRowBottom apply).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { ArtRect } from "./barLayout.ts";

export const HAVEN_W = 768;
export const HAVEN_H = 192;
/** Game units per art pixel. */
export const HAVEN_PIXEL = 4;
/** First art row of the ground (the wall meets it just above). */
export const HAVEN_FLOOR_Y = 142;

export const HAVEN_LAYOUT = {
  /** The road back to the map, off the left edge, with its signpost. */
  roadOut: { x0: 0, y0: 104, x1: 21, y1: 191 },
  /** An armoured truck queuing for the vehicle gate. */
  truck: { x0: 26, y0: 94, x1: 88, y1: 141 },
  /** The lintel over the gate, lettered THE HAVEN. */
  havenSign: { x0: 92, y0: 6, x1: 238, y1: 33 },
  vehicleGate: { x0: 116, y0: 36, x1: 214, y1: 141 },
  turnstiles: { x0: 242, y0: 98, x1: 279, y1: 141 },
  booth: { x0: 284, y0: 78, x1: 321, y1: 141 },
  /** The Haven's tallest towers, glowing over the wall. */
  towers: { x0: 464, y0: 4, x1: 560, y1: 38 },
  posterLeft: { x0: 348, y0: 66, x1: 383, y1: 112 },
  searchlight: { x0: 436, y0: 4, x1: 452, y1: 50 },
  posterRight: { x0: 486, y0: 66, x1: 521, y1: 112 },
  graffiti: { x0: 403, y0: 117, x1: 449, y1: 134 },
  puddle: { x0: 452, y0: 160, x1: 500, y1: 170 },
  fireDrum: { x0: 568, y0: 122, x1: 582, y1: 141 },
  tankTraps: { x0: 592, y0: 120, x1: 616, y1: 141 },
  sideDoor: { x0: 632, y0: 74, x1: 667, y1: 141 },
  /** The red-and-white boom in front of the side door, and its post. */
  boom: { x0: 620, y0: 112, x1: 692, y1: 141 },
  hut: { x0: 696, y0: 84, x1: 744, y1: 141 },
  floodlight: { x0: 752, y0: 30, x1: 762, y1: 141 },
} satisfies Record<string, ArtRect>;
