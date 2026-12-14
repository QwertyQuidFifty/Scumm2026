/**
 * The scrapyard overpass, in game coordinates (the background is drawn at
 * y = 40, so its top edge is y 40 and its bottom y 808). A little over two
 * screens wide, panning: the deck the brush walks on is a shallow strip
 * across the bottom, between the parapet (with the siege's sandbags in
 * front of it) and the guardrail; the yard below is the painted backdrop.
 *
 * Measured on the generated painting as dithered by
 * tools/scrapyard/dither_generated.py (591 x 192 art pixels, drawn 4x).
 * Shared by the stage (floor, obstacles, click areas) and its tests.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { Position } from "../types";

/** Art pixels across and down (scrapyard-overpass.png). */
export const SCRAPYARD_ART_W = 591;
export const SCRAPYARD_ART_H = 192;
export const SCRAPYARD_PIXEL = 4;
export const SCRAPYARD_W = SCRAPYARD_ART_W * SCRAPYARD_PIXEL; // 2364
export const SCRAPYARD_H = SCRAPYARD_ART_H * SCRAPYARD_PIXEL; // 768
/** Where the background's top edge is in the game. */
export const SCRAPYARD_TOP = 40;

/** Set once the siege is over: the props go and the deck opens up. */
export const SIEGE_OVER_FLAG = "scrapyard_siege_over";

export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const rectPolygon = (r: Rect): Position[] => [
  { x: r.x0, y: r.y0 },
  { x: r.x1, y: r.y0 },
  { x: r.x1, y: r.y1 },
  { x: r.x0, y: r.y1 },
];

/**
 * Back edge of the floor: the foot of the sandbags during the siege, then
 * the foot of the parapet.
 */
export const FLOOR_TOP = { siege: 622, after: 610 } as const;
/** Front edge of the floor, at the guardrail. */
export const FLOOR_BOTTOM = 722;
/** The deck runs out at the crane's leg on the right. */
export const DECK_END_X = 2235;

/**
 * The deck's left end, broken off: its edge runs down to the right from
 * the screen's edge, and beyond it is the way back down to the road.
 */
const LEFT_EDGE = { y: 655, x: 150 } as const;

const floor = (top: number): Position[] => [
  { x: 0, y: top },
  { x: DECK_END_X, y: top },
  { x: DECK_END_X, y: FLOOR_BOTTOM },
  { x: LEFT_EDGE.x, y: FLOOR_BOTTOM },
  { x: 0, y: LEFT_EDGE.y },
];

export const SIEGE_FLOOR = floor(FLOOR_TOP.siege);
export const AFTER_FLOOR = floor(FLOOR_TOP.after);

/** The way out, at the deck's left end. */
export const RAMP: Rect = { x0: 0, y0: 590, x1: 60, y1: 700 };

/**
 * The siege's props, as drawn (click area) and as blocked (footprint).
 * Every footprint reaches back to the sandbags, so he only ever passes in
 * front of them.
 */
export const SIEGE = {
  /** Sandbags along the parapet, with two blast shields. */
  sandbags: { x0: 140, y0: 495, x1: 1430, y1: 622 },
  /** Command tent, flap lit from inside. */
  tent: { x0: 1380, y0: 450, x1: 1725, y1: 660 },
  tentFootprint: { x0: 1395, y0: 600, x1: 1715, y1: 660 },
  /** Targeting relay mast: a lattice with a dish, on a box at its foot. */
  mast: { x0: 500, y0: 60, x1: 600, y1: 632 },
  mastFootprint: { x0: 515, y0: 600, x1: 595, y1: 632 },
  /** Mortar on tracks, aimed over the parapet. */
  mortar: { x0: 940, y0: 495, x1: 1150, y1: 690 },
  mortarFootprint: { x0: 945, y0: 600, x1: 1110, y1: 688 },
  /** Supply crates, stacked by the drone pad. */
  crates: { x0: 1900, y0: 500, x1: 2120, y1: 658 },
  cratesFootprint: { x0: 1905, y0: 600, x1: 2115, y1: 658 },
  /** Drone pad, painted on the deck: flat, walkable. */
  dronePad: { x0: 1895, y0: 682, x1: 2215, y1: 740 },
} as const;

export const SIEGE_OBSTACLES: Position[][] = [
  SIEGE.tentFootprint,
  SIEGE.mastFootprint,
  SIEGE.mortarFootprint,
  SIEGE.cratesFootprint,
].map(rectPolygon);

/** What's left once the siege is over, all against the parapet. */
export const AFTER = {
  mastStump: { x0: 505, y0: 485, x1: 600, y1: 632 },
  mastStumpFootprint: { x0: 510, y0: 595, x1: 595, y1: 632 },
  /** The biggest heap of sandbags, mid-deck. */
  sandbagPile: { x0: 1030, y0: 540, x1: 1240, y1: 628 },
  sandbagPileFootprint: { x0: 1030, y0: 595, x1: 1240, y1: 628 },
  /** Smaller heaps, and the collapsed tent: in the way, nothing to say. */
  leftPileFootprint: { x0: 195, y0: 595, x1: 330, y1: 625 },
  tentRemainsFootprint: { x0: 1470, y0: 595, x1: 1690, y1: 628 },
  rightPileFootprint: { x0: 1760, y0: 595, x1: 1950, y1: 628 },
} as const;

export const AFTER_OBSTACLES: Position[][] = [
  AFTER.mastStumpFootprint,
  AFTER.sandbagPileFootprint,
  AFTER.leftPileFootprint,
  AFTER.tentRemainsFootprint,
  AFTER.rightPileFootprint,
].map(rectPolygon);

/** The crane cab hanging over the yard at the right: the way down, later. */
export const CRANE_CAB: Rect = { x0: 2195, y0: 250, x1: 2330, y1: 420 };
/** The yard below, seen over the parapet. */
export const YARD: Rect = { x0: 0, y0: 160, x1: SCRAPYARD_W, y1: 485 };
/** The parapet as a lookout (after the siege). */
export const PARAPET: Rect = { x0: 140, y0: 480, x1: DECK_END_X, y1: 610 };

/** Where the brush stands to use things. */
export const SPOTS = {
  arrival: { x: 90, y: 640 },
  /** Coming in from off the left edge. */
  walkInFrom: { x: -60, y: 640 },
  rampOut: { x: 25, y: 640 },
  sandbags: { x: 380, y: 655 },
  mast: { x: 555, y: 665 },
  mortar: { x: 1030, y: 708 },
  tent: { x: 1555, y: 692 },
  crates: { x: 2010, y: 690 },
  dronePad: { x: 2055, y: 705 },
  craneSiege: { x: 2200, y: 665 },
  craneAfter: { x: 2200, y: 650 },
  yardSiege: { x: 800, y: 655 },
  sandbagPile: { x: 1135, y: 665 },
  lookout: { x: 1300, y: 640 },
} as const;

/**
 * Where the siege's people stand. Their gunfire starts from here too, so a
 * new painting only needs these points moved.
 */
export const TROOPS = {
  /** Firing over the sandbags, backs to us. */
  troopers: [
    { x: 330, y: 632 },
    { x: 745, y: 630 },
    { x: 1260, y: 632 },
  ],
  gunner: { x: 900, y: 668 },
  commander: { x: 1810, y: 668 },
} as const;

/**
 * How fast the distance pans next to the deck. The backdrops are patched
 * only as far right as these let you see (tools/scrapyard), so anything
 * faster needs more of them painted.
 */
export const SPEEDS = { yard: 0.85, skyline: 0.7 } as const;

/** The battle's own points (see effects/siegeBattle). */
export const BATTLE = {
  /** A trooper's muzzle, from where they stand. */
  muzzle: { dx: 24, dy: -92 },
  /** The mouth of the mortar's barrel. */
  mortar: { x: 1140, y: 504 },
  /** What the troops hit, out in the yard. */
  targets: [
    { x: 230, y: 400 },
    { x: 350, y: 440 },
    { x: 450, y: 360 },
    { x: 690, y: 430 },
    { x: 800, y: 350 },
    { x: 960, y: 420 },
    { x: 1080, y: 340 },
    { x: 1200, y: 430 },
    { x: 1310, y: 370 },
    { x: 1480, y: 410 },
    { x: 1630, y: 340 },
    { x: 1880, y: 440 },
    { x: 2050, y: 360 },
  ],
  /** Where the defenders shoot back from. */
  nests: [
    { x: 260, y: 440 },
    { x: 860, y: 400 },
    { x: 1170, y: 440 },
    { x: 1765, y: 390 },
    { x: 2000, y: 420 },
  ],
  /** Where their shots land: along the parapet's top edge. */
  parapetY: 488,
  hits: [190, 290, 420, 650, 720, 850, 1010, 1230, 1300, 1780, 1870, 2130],
  /** Painted things nearer than the yard: no fire is drawn across them. */
  near: [
    { x0: 115, y0: 280, x1: 230, y1: 610 }, // the lamp
    { x0: 495, y0: 60, x1: 605, y1: 632 }, // the mast
    { x0: 1350, y0: 410, x1: 1400, y1: 610 }, // the floodlight pole
    { x0: 1400, y0: 425, x1: 1730, y1: 660 }, // the tent
    { x0: 2190, y0: 60, x1: 2364, y1: 722 }, // the crane and its cab
  ],
} as const;
