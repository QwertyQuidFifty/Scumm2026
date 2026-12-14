/**
 * Where things are on the overworld map, in world units (the picture is
 * 288 x 192 art pixels, drawn 4x: 1152 x 768, so it scrolls sideways a
 * little). Traced from the repainted map (tools/overworld/source/), so
 * routes and click areas match the picture. The tables below are in
 * picture units; they are moved down by MAP_OFFSET_Y on export, because the
 * picture is drawn that far down, under the action bar.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { Position } from "../types";
import type { MapBattleLayout } from "../effects/mapBattle";

export const MAP_PIXEL = 4;
export const MAP_W = 288 * MAP_PIXEL;
export const MAP_H = 192 * MAP_PIXEL;
/** The picture is drawn this far down, under the action bar. */
export const MAP_OFFSET_Y = 40;

type Pt = [number, number];
type Area = { x0: number; y0: number; x1: number; y1: number };
const pt = ([x, y]: Pt): Position => ({ x, y: y + MAP_OFFSET_Y });
const pts = (list: Pt[]): Position[] => list.map(pt);
const area = (a: Area): Area => ({
  ...a,
  y0: a.y0 + MAP_OFFSET_Y,
  y1: a.y1 + MAP_OFFSET_Y,
});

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
export const HAVEN_GATE: Position = pt([918, 172]);

/** Spawn Point: the neon blocks around the road from the gate. */
export const SPAWN_POINT_AREA = area({ x0: 740, y0: 120, x1: 900, y1: 262 });

/** Where he stands at Spawn Point: on the road down from the gate. */
export const SPAWN_POINT_SPOT: Position = pt([840, 224]);

/** The scrapyard lot, south-east of the city centre. */
export const SCRAPYARD_AREA = area({ x0: 852, y0: 500, x1: 994, y1: 612 });

/**
 * The siege of the scrapyard: troops on the streets round the lot, the
 * gang among the scrap.
 */
export const SCRAPYARD_SIEGE: MapBattleLayout = {
  besiegers: pts([
    [846, 572], // the road to the south-west
    [876, 590],
    [912, 600],
    [944, 612],
    [1002, 540], // the street to the east
    [1002, 580],
    [888, 496], // the street to the north
    [952, 496],
  ]),
  defenders: pts([
    [892, 548],
    [928, 540],
    [936, 572],
    [966, 556],
  ]),
  blasts: pts([
    [876, 536],
    [904, 564],
    [920, 520],
    [948, 584],
    [976, 528],
    [864, 516], // falling short, round the edges
    [988, 600],
  ]),
  fires: pts([
    [900, 544],
    [956, 564],
  ]),
};

/** Around the Haven gate, outside the wall. */
export const HAVEN_GATE_AREA = area({ x0: 876, y0: 150, x1: 930, y1: 200 });

/** The Noob starter town: the huts west of the river, in the woods. */
export const NOOB_TOWN_AREA = area({ x0: 20, y0: 570, x1: 135, y1: 690 });

/** Where he stands to go into each place: on a route beside it. */
export const PLACE_SPOTS = {
  havenGate: pt([898, 189]),
  noobTown: pt([75, 630]),
  scrapyard: pt([905, 605]),
};

/**
 * The streets and paths he can walk along: a few main roads, like the
 * paths on an adventure game map, not every street in the picture. Where a
 * point of one route lies on another, they join there (see
 * navigation/routes.ts).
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
    [652, 325],
    [602, 350],
    [552, 374],
    [540, 396],
    [500, 404],
    [400, 411],
    [300, 414],
    [200, 416],
    [100, 418],
    [40, 420],
    [0, 421],
  ],
  // North to south down the middle to the main crossing.
  [
    [502, 0],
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
    [652, 476],
    [702, 504],
    [752, 534],
    [802, 559],
    [852, 584],
    [905, 605],
    [952, 624],
    [1052, 634],
    [1152, 644],
  ],
  // The Noob lands: down from the main road to the town in the woods,
  // with the footbridge over to a hut on the far bank.
  [
    [40, 420],
    [42, 464],
    [50, 480],
    [80, 530],
    [120, 540],
    [105, 594],
    [75, 630],
    [50, 654],
  ],
  [
    [120, 540],
    [160, 549],
    [220, 549],
    [258, 566],
  ],
].map((route) => pts(route as Pt[]));

/**
 * Where other people come out onto the map and go in again: the places,
 * and the roads off the edges of the map.
 */
export const MAP_DOORS: Position[] = [
  SPAWN_POINT_SPOT,
  PLACE_SPOTS.havenGate,
  PLACE_SPOTS.noobTown,
  PLACE_SPOTS.scrapyard,
  ROUTES[0][ROUTES[0].length - 1], // west, over the river
  ROUTES[1][0], // north
  ROUTES[2][ROUTES[2].length - 1], // east
];
