/**
 * Where things are in the Haven gate's background (public/assets/
 * haven-gate.png), so the art, the click areas and the floor agree.
 *
 * Four screens wide, left to right: the official gate (a waiting truck,
 * the vehicle gate under THE HAVEN, the turnstiles and the intake booth),
 * a long stretch of the Haven wall (two screens) with nothing but scenery, then the
 * "real" side gate (a fire in a drum, tank traps, a rusty door behind a
 * striped boom, and a sentry hut).
 *
 * Art coordinates are in art pixels (1024 x 192); the stage draws each as a
 * HAVEN_PIXEL-unit square, below the 40px action bar (the same grid as the
 * bar, so barLayout's artRectPolygon and artRowBottom apply).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { ArtRect } from "./barLayout.ts";

export const HAVEN_W = 1024;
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
  towers: { x0: 560, y0: 4, x1: 720, y1: 38 },
  posterLeft: { x0: 348, y0: 66, x1: 383, y1: 112 },
  searchlight: { x0: 520, y0: 4, x1: 536, y1: 50 },
  posterRight: { x0: 600, y0: 66, x1: 635, y1: 112 },
  /** A dead streetlight: its post, and the lamp arm reaching left. */
  streetlight: { x0: 686, y0: 64, x1: 701, y1: 141 },
  /** A tipped-over bin and its spilled rubbish. */
  bin: { x0: 776, y0: 133, x1: 798, y1: 141 },
  /** The suitcase of the woman waiting by the wall, on the ground. */
  suitcase: { x0: 364, y0: 151, x1: 376, y1: 161 },
  graffiti: { x0: 712, y0: 117, x1: 758, y1: 134 },
  puddle: { x0: 640, y0: 160, x1: 688, y1: 170 },
  fireDrum: { x0: 824, y0: 122, x1: 838, y1: 141 },
  tankTraps: { x0: 848, y0: 120, x1: 872, y1: 141 },
  sideDoor: { x0: 888, y0: 74, x1: 923, y1: 141 },
  /** The red-and-white boom in front of the side door, and its post. */
  boom: { x0: 876, y0: 112, x1: 948, y1: 141 },
  hut: { x0: 952, y0: 84, x1: 1000, y1: 141 },
  floodlight: { x0: 1008, y0: 30, x1: 1018, y1: 141 },
} satisfies Record<string, ArtRect>;
