/**
 * Where things are in the Haven gate's background (public/assets/
 * haven-gate.png, made by tools/havenGate/dither_generated.py from a
 * repainted image), so click areas, the floor and where people stand
 * match the picture.
 *
 * A little over two screens wide, left to right: the official gate (the
 * WILDS sign, a waiting truck, the vehicle gate under THE HAVEN, the
 * turnstiles and the intake booth), a long stretch of the Haven wall with
 * nothing but scenery, then the "real" side gate (a fire in a drum, tank
 * traps, POST 7 behind a striped boom, and a sentry hut).
 *
 * Art coordinates are in art pixels (563 x 192); the stage draws each as a
 * HAVEN_PIXEL-unit square, below the 40px action bar (the same grid as the
 * bar, so barLayout's artRectPolygon and artRowBottom apply).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { ArtRect } from "./barLayout.ts";

export const HAVEN_W = 563;
export const HAVEN_H = 192;
/** Game units per art pixel. */
export const HAVEN_PIXEL = 4;
/**
 * How fast the city over the wall pans next to the wall (parallax). The
 * dither script fills in behind the gate only as far as this lets you see
 * (tools/havenGate/dither_generated.py).
 */
export const HAVEN_CITY_SPEED = 0.8;
/** First art row of the ground (the wall meets it just above). */
export const HAVEN_FLOOR_Y = 130;

export const HAVEN_LAYOUT = {
  /** The way back to the map: the gap in the foreground fence. */
  roadOut: { x0: 82, y0: 166, x1: 122, y1: 191 },
  /** An armoured truck queuing for the vehicle gate. */
  truck: { x0: 4, y0: 104, x1: 32, y1: 130 },
  /** The lintel over the gate, lettered THE HAVEN, and its floodlights. */
  havenSign: { x0: 26, y0: 14, x1: 90, y1: 57 },
  vehicleGate: { x0: 36, y0: 58, x1: 80, y1: 127 },
  turnstiles: { x0: 90, y0: 93, x1: 106, y1: 128 },
  booth: { x0: 107, y0: 84, x1: 124, y1: 129 },
  /** The Haven's towers, glowing over the wall. */
  towers: { x0: 172, y0: 8, x1: 350, y1: 54 },
  posterLeft: { x0: 132, y0: 79, x1: 149, y1: 109 },
  /** A watchtower behind the wall, sweeping searchlights over the sky. */
  searchlight: { x0: 354, y0: 16, x1: 369, y1: 57 },
  posterRight: { x0: 328, y0: 78, x1: 347, y1: 109 },
  /** A dead streetlight, bent over the wall, its lamp still just on. */
  streetlight: { x0: 422, y0: 72, x1: 436, y1: 125 },
  graffiti: { x0: 438, y0: 99, x1: 470, y1: 114 },
  /** A tipped-over bin and its spilled rubbish. */
  bin: { x0: 444, y0: 119, x1: 476, y1: 131 },
  puddle: { x0: 328, y0: 145, x1: 385, y1: 153 },
  fireDrum: { x0: 480, y0: 113, x1: 491, y1: 130 },
  tankTraps: { x0: 492, y0: 116, x1: 504, y1: 131 },
  sideDoor: { x0: 509, y0: 80, x1: 525, y1: 130 },
  /** The red-and-white boom across the side door. */
  boom: { x0: 502, y0: 110, x1: 533, y1: 117 },
  hut: { x0: 534, y0: 90, x1: 559, y1: 131 },
  /** The hut's lit window, where its keeper's shadow shows. */
  hutWindow: { x0: 541, y0: 107, x1: 549, y1: 116 },
  floodlight: { x0: 551, y0: 47, x1: 560, y1: 89 },
} satisfies Record<string, ArtRect>;

/**
 * The suitcase of the woman waiting by the wall. It isn't in the painting,
 * so the dither script paints it in (tools/havenGate/dither_generated.py).
 */
export const HAVEN_SUITCASE: ArtRect = { x0: 167, y0: 145, x1: 175, y1: 152 };

/**
 * The foreground drawn in front of everyone along the bottom of the screen
 * (public/assets/haven-gate-foreground.png, made by
 * tools/havenGate/foreground.py; keep the two in step), in art columns:
 * the gap you come in and leave through, facing the official gate, framed
 * by tall fence panels; an overpass pillar at the first screen's right edge
 * that hides there's more to the right; and the tall fence that hides the
 * walk to POST 7.
 */
export const HAVEN_FOREGROUND_GAP = { x0: 80, x1: 124 };
export const HAVEN_FOREGROUND_TALL = { x0: 400, x1: 506 };
/** A pillar taller than the screen at the first screen's right edge. */
export const HAVEN_FOREGROUND_PILLAR = { x0: 236, x1: 263 };
