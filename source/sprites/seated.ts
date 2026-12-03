/**
 * People sitting with their backs to us. They never turn round or walk, so
 * one view is drawn and used for every direction.
 *
 * The stool itself is part of the background: the rows where its seat shows
 * are left empty, between the hips (over the seat's top edge) and the shins
 * (below it).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import {
  Canvas,
  FRAME_NAMES,
  grid,
  type FrameName,
  type PixelFrame,
  type SpriteDirection,
} from "./compositor.ts";

export interface SeatedDesign {
  palette: Record<string, number>;
  frames: Record<SpriteDirection, PixelFrame[]>;
}

/** Last row of the hip plate, over the top edge of the stool's seat. */
export const PLATE_BOTTOM_ROW = 33;
/** First row of the shins, under the seat. */
export const SHIN_TOP_ROW = 37;

/** The stool regular: sealed helmet, heavy plate, lit spine and hoses. */
const REGULAR_PALETTE: Record<string, number> = {
  K: 0x0c0e14, // outline / gaps between plates
  W: 0xb4c0cc, // plate highlight
  G: 0x7c8a9a, // plate
  g: 0x4c5868, // plate shade
  d: 0x2c3442, // dark joints
  O: 0xf08a28, // hazard orange
  o: 0xa4541a,
  N: 0x52f0ff, // lit vents and spine
  n: 0x1f8a9c,
  H: 0xd83a4e, // coolant hoses
  h: 0x8a1f34,
  L: 0xe8f8ff, // glass
  D: 0x9cff3c, // whatever they drink
};

const HEAD = [
  "...........W..",
  "...........g..",
  "....WGddGg.g..",
  "...WGGddGGgg..",
  "..WGGGddGGGgg.",
  "..WGGGddGGGgg.",
  "..GGGGGGGGGgg.",
  ".dGGGGddGGGgd.",
  ".NGGddddddGgN.",
  ".dGGddddddGgd.",
  "..GGGGGGGGgg..",
  "...HggggggH...",
  "...HddddddH...",
];

const PLATE = [
  "....HddddddH....",
  "...WHGGGGGGHg...",
  ".WGGHGddddGHGgg.",
  "WGGGGGdNNdGGGGgg",
  "GGGGGGddddGGGGgg",
  "KKKKKKdNNdKKKKKK",
  "WGGGGGddddGGGGgg",
  ".GGGGGdNNdGGGgg.",
  ".GGGGGddddGGGgg.",
  ".KKKKKdnndKKKKK.",
  "..OKOKOKOKOKoK..",
  "..dddddddddddd..",
  ".WGGGGGddGGGGgg.",
  "GGGGGGgddgGGGggg",
];

/** Elbow out, forearm hidden in front of them on the counter. */
const LEFT_ARM = [
  "..WGG.",
  ".WGGGg",
  "WGGGGg",
  "OOOOOo",
  ".gGGg.",
  ".dddd.",
  "WGGg..",
  "GGg...",
];
const RIGHT_ARM = [
  ".GGg..",
  "GGGGg.",
  "GGGGgg",
  "OOOOoo",
  ".GGgg.",
  ".dddd.",
  "..GGgg",
  "...Ggg",
];

/** Forearm up, bringing the glass to the helmet. */
const RAISED_ARM = [
  "..dddd",
  "..GGgg",
  "..GGgg",
  "..OOoo",
  ".GGGgg",
  "GGGGg.",
  "GGGg..",
  ".dd...",
];

const GLASS = ["L.L", "LDL", "DDD", "LLL"];

const SHIN = [
  "dddd",
  "WGGg",
  "GGGg",
  "OOOo",
  "GGGg",
  "dddd",
  "WGGg",
  "GGgg",
  "gggg",
];

interface SeatedPose {
  headUp: boolean;
  slump: boolean;
  drinking: boolean;
}

function poseFor(name: FrameName): SeatedPose {
  return {
    headUp: name === "talk1" || name === "talk2", // nods along to the words
    slump: name === "sigh",
    drinking: name === "talk2" || name === "talk3", // also the idle sip
  };
}

function drawRegular(pose: SeatedPose): string[] {
  const down = pose.slump ? 1 : 0;
  const canvas = new Canvas();
  canvas.stamp(grid(SHIN, 9, SHIN_TOP_ROW));
  canvas.stamp(grid(SHIN, 19, SHIN_TOP_ROW));
  canvas.stamp(
    pose.drinking ? grid(GLASS, 25, 12 + down) : grid(GLASS, 25, 16),
  );
  // Slumping lowers the shoulders; the hips stay put.
  const plateTop = PLATE_BOTTOM_ROW - PLATE.length + 1;
  const plate = pose.slump ? PLATE.filter((_, i) => i !== 5) : PLATE;
  canvas.stamp(grid(plate, 8, plateTop + down));
  canvas.stamp(grid(LEFT_ARM, 4, 22 + down));
  canvas.stamp(
    pose.drinking
      ? grid(RAISED_ARM, 22, 17 + down)
      : grid(RIGHT_ARM, 22, 22 + down),
  );
  canvas.stamp(grid(HEAD, 9, 6 + down - (pose.headUp ? 1 : 0)));
  return canvas.rows();
}

function seatedFrames(
  draw: (pose: SeatedPose) => string[],
): Record<SpriteDirection, PixelFrame[]> {
  const view = FRAME_NAMES.map((name) => ({ name, data: draw(poseFor(name)) }));
  return { up: view, down: view, left: view, right: view };
}

/** Seated people by NPC sprite type. */
export const SEATED_DESIGNS: Record<string, SeatedDesign> = {
  stoolRegular: {
    palette: REGULAR_PALETTE,
    frames: seatedFrames(drawRegular),
  },
};
