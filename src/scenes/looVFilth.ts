/**
 * Stepping on the LooV's filth. The smiley shapes on the floor are the real
 * restroom's mess, and walking over one makes him say something, virtual or
 * not.
 *
 * No runtime dependencies, so it can be checked in Node.
 */
import {
  VR_LAYOUT,
  VR_OFFSET_Y,
  VR_PIXEL,
  type VrRect,
} from "../stages/vrRestroomLayout.ts";
import { VR_FILTH } from "../stages/vrRestroomStage.ts";

/** What he says stepping in it, in turn. */
export const FILTH_STEP_LINES = [
  "Gross. I mean, I know it's virtual, but...",
  "Ew. Ew ew ew. It's just pixels. Smiling pixels.",
  "I stepped in it. It smiled at me while I did.",
] as const;

/** How far past a shape's edge his feet still count as on it. */
const FOOT_MARGIN = 8;

const FILTH: Array<[string, VrRect]> = [
  [VR_FILTH.puddle, VR_LAYOUT.puddle],
  [VR_FILTH.towel, VR_LAYOUT.towel],
  [VR_FILTH.mess, VR_LAYOUT.mess],
];

/** The filth his feet are on at (x, y), if any. */
export function filthUnderfoot(x: number, y: number): string | undefined {
  for (const [id, r] of FILTH) {
    const x0 = r.x0 * VR_PIXEL - FOOT_MARGIN;
    const x1 = (r.x1 + 1) * VR_PIXEL + FOOT_MARGIN;
    const y0 = VR_OFFSET_Y + r.y0 * VR_PIXEL;
    const y1 = VR_OFFSET_Y + (r.y1 + 1) * VR_PIXEL + FOOT_MARGIN;
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return id;
  }
  return undefined;
}

/**
 * Tracks his feet: says a line each time he steps onto a shape (not while
 * he stands on it, or walks within the same one).
 */
export class FilthSteps {
  private on: string | undefined;
  private next = 0;

  /** His feet are at (x, y): the line to say, if he just stepped in it. */
  step(x: number, y: number): string | undefined {
    const under = filthUnderfoot(x, y);
    const stepped = under !== undefined && under !== this.on;
    this.on = under;
    if (!stepped) return undefined;
    const line = FILTH_STEP_LINES[this.next % FILTH_STEP_LINES.length];
    this.next++;
    return line;
  }

  /** Forget where he was (e.g. on arriving in the room). */
  reset(): void {
    this.on = undefined;
  }
}
