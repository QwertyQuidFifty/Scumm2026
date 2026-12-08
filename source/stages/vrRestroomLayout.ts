/**
 * Where things are in the virtual restroom's background
 * (public/assets/vr-restroom.png, drawn by tools/vrRestroom/vrArt.ts), so
 * click areas, the floor and the arrival spot match the picture.
 *
 * Art coordinates are in art pixels (256 x 192); the stage draws each as a
 * VR_PIXEL-unit square, below the 40px action bar.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export const VR_W = 256;
export const VR_H = 192;
/** Game units per art pixel. */
export const VR_PIXEL = 4;
/** First art row of the floor (the wall meets the floor just above). */
export const VR_FLOOR_Y = 140;
/** The background is drawn this far down, under the action bar. */
export const VR_OFFSET_Y = 40;

export interface VrRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const VR_LAYOUT = {
  /** The glowing LOG OUT door, back to the bar. */
  logOut: { x0: 8, y0: 62, x1: 37, y1: 139 },
  /** WELCOME TO THE LOOV, floating up by the ceiling. */
  banner: { x0: 62, y0: 6, x1: 193, y1: 22 },
  /** The light switch, by the LOG OUT door. */
  lightSwitch: { x0: 41, y0: 88, x1: 46, y1: 99 },
  mirror: { x0: 51, y0: 48, x1: 93, y1: 82 },
  sinks: { x0: 49, y0: 92, x1: 95, y1: 110 },
  /** The air freshener, above the hand dryer. */
  freshener: { x0: 103, y0: 52, x1: 113, y1: 66 },
  dryer: { x0: 101, y0: 76, x1: 115, y1: 96 },
  /** The NUKE console: a big red button under glass. */
  nuke: { x0: 122, y0: 54, x1: 141, y1: 104 },
  stallOne: { x0: 146, y0: 40, x1: 193, y1: 139 },
  /** Filth on the floor, as the LooV shows it: smiley shapes. */
  puddle: { x0: 58, y0: 158, x1: 68, y1: 168 },
  towel: { x0: 166, y0: 172, x1: 178, y1: 182 },
  mess: { x0: 106, y0: 149, x1: 116, y1: 159 },
  stallTwo: { x0: 200, y0: 40, x1: 247, y1: 139 },
} satisfies Record<string, VrRect>;

/** An art rectangle as a game-space polygon (clockwise from top-left). */
export function vrRectPolygon(r: VrRect): { x: number; y: number }[] {
  const x0 = r.x0 * VR_PIXEL;
  const x1 = (r.x1 + 1) * VR_PIXEL;
  const y0 = VR_OFFSET_Y + r.y0 * VR_PIXEL;
  const y1 = VR_OFFSET_Y + (r.y1 + 1) * VR_PIXEL;
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

/** Game-space y of the bottom of an art row. */
export const vrRowBottom = (row: number): number =>
  VR_OFFSET_Y + (row + 1) * VR_PIXEL;

/** Game-space x of the middle of an art rectangle. */
export const vrMidX = (r: VrRect): number =>
  Math.round(((r.x0 + r.x1 + 1) / 2) * VR_PIXEL);
