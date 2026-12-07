/**
 * Where things are on the overworld map, in world units (the picture is
 * 288 x 192 art pixels, drawn 4x: 1152 x 768, so it scrolls sideways a
 * little). Traced from the repainted map (tools/overworld/source/), so
 * routes and click areas match the picture.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { Position } from "../types";

export const MAP_PIXEL = 4;
export const MAP_W = 288 * MAP_PIXEL;
export const MAP_H = 192 * MAP_PIXEL;

type Pt = [number, number];
const pts = (list: Pt[]): Position[] => list.map(([x, y]) => ({ x, y }));

/**
 * The outer foot of the Haven wall, from the top of the map round to the
 * east edge. Everything beyond it is the Haven.
 */
export const HAVEN_WALL: Position[] = pts([
  [790, 0],
  [812, 50],
  [846, 100],
  [884, 145],
  [915, 178],
  [950, 205],
  [1000, 232],
  [1052, 250],
  [1100, 260],
  [1152, 266],
]);

/** The gate in the Haven wall, facing south-west. */
export const HAVEN_GATE: Position = { x: 918, y: 172 };

/** Spawn Point: the neon blocks around the road from the gate. */
export const SPAWN_POINT_AREA = { x0: 740, y0: 120, x1: 900, y1: 262 };

/** Where he stands at Spawn Point: on the road down from the gate. */
export const SPAWN_POINT_SPOT: Position = { x: 840, y: 224 };

/** The scrapyard lot, south-east of the city centre. */
export const SCRAPYARD_AREA = { x0: 852, y0: 500, x1: 994, y1: 612 };

/**
 * The streets and paths he can walk along. Where a point of one route lies
 * on another, they join there (see navigation/routes.ts).
 */
export const ROUTES: Position[][] = [
  // From the gate south-west through Spawn Point to the main crossing,
  // then west over the river to the edge of the map.
  [
    [908, 184],
    [852, 215],
    [802, 248],
    [752, 274],
    [702, 300],
    [682, 310],
    [652, 325],
    [602, 350],
    [552, 374],
    [540, 396],
    [500, 404],
    [452, 409],
    [400, 411],
    [300, 414],
    [200, 416],
    [100, 418],
    [67, 419],
    [0, 421],
  ],
  // North to south down the middle to the main crossing.
  [
    [502, 0],
    [502, 85],
    [502, 152],
    [505, 200],
    [515, 250],
    [530, 320],
    [540, 396],
  ],
  // From the main crossing south-east past the scrapyard to the east edge.
  [
    [540, 396],
    [602, 449],
    [632, 467],
    [652, 476],
    [680, 490],
    [702, 504],
    [752, 534],
    [802, 559],
    [852, 584],
    [902, 604],
    [952, 624],
    [962, 627],
    [1008, 630],
    [1052, 634],
    [1152, 644],
  ],
  // South from the south-east road to the bottom edge.
  [
    [632, 467],
    [632, 509],
    [637, 614],
    [627, 734],
    [617, 768],
  ],
  [
    [962, 627],
    [947, 704],
    [937, 768],
  ],
  // The street west of the wall, down to the south-east road.
  [
    [1002, 272],
    [1005, 400],
    [1007, 494],
    [1008, 630],
  ],
  // Along the foot of the wall to the east edge.
  [
    [1002, 272],
    [1152, 276],
  ],
  // From the gate road down past the scrapyard.
  [
    [898, 189],
    [908, 300],
    [910, 494],
  ],
  // Across the south of the centre, along the scrapyard's north side.
  [
    [680, 490],
    [809, 493],
    [910, 494],
    [1007, 494],
    [1152, 494],
  ],
  [
    [807, 247],
    [809, 384],
    [809, 493],
  ],
  // Through the middle of Spawn Point, north to the cross street.
  [
    [742, 278],
    [730, 175],
    [722, 82],
  ],
  // North to south east of the middle.
  [
    [680, 0],
    [682, 85],
    [682, 155],
    [682, 310],
    [680, 490],
  ],
  // The cross streets in the north.
  [
    [502, 85],
    [600, 85],
    [682, 85],
    [722, 82],
  ],
  [
    [205, 60],
    [300, 100],
    [370, 125],
    [450, 147],
    [502, 152],
    [600, 155],
    [682, 155],
  ],
  // West of the river: a street north to south and the bridge road.
  [
    [67, 0],
    [67, 130],
    [67, 419],
  ],
  [
    [0, 135],
    [67, 130],
    [150, 124],
    [216, 128],
  ],
  [
    [216, 128],
    [216, 258],
  ],
  // The curving road from the north-west down to the main road.
  [
    [303, 100],
    [305, 190],
    [350, 240],
    [372, 266],
    [385, 280],
    [400, 320],
    [405, 380],
    [400, 411],
  ],
  // The road over the river in the middle, east to Spawn Point.
  [
    [0, 245],
    [67, 252],
    [100, 255],
    [150, 275],
    [216, 258],
    [300, 258],
    [372, 266],
    [515, 262],
    [552, 272],
    [652, 255],
    [682, 244],
    [717, 230],
    [736, 222],
  ],
  // Side streets south of the main road.
  [
    [448, 409],
    [452, 520],
    [455, 650],
  ],
  [
    [400, 411],
    [380, 459],
    [375, 534],
    [370, 594],
  ],
  [
    [552, 612],
    [637, 614],
    [800, 618],
  ],
  // The Noob lands: the footbridge and the paths to the huts.
  [
    [372, 530],
    [340, 535],
    [300, 548],
    [258, 566],
    [220, 549],
    [160, 549],
    [120, 540],
    [80, 530],
    [50, 480],
    [42, 464],
    [40, 421],
  ],
  [
    [258, 566],
    [280, 594],
    [320, 624],
    [350, 654],
    [375, 700],
    [380, 734],
  ],
  [
    [320, 624],
    [300, 660],
    [295, 684],
  ],
  [
    [120, 540],
    [105, 594],
    [75, 630],
    [50, 654],
    [75, 704],
    [100, 734],
  ],
].map((route) => pts(route as Pt[]));
