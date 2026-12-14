/**
 * The overworld map: the Wilds around Spawn Point, seen from above. A tiny
 * version of the player walks along the streets between places, Monkey
 * Island style; walking to a place goes there. Reached from the far end of
 * the street once travel is unlocked.
 *
 * The picture is the repainted map, dithered onto the game's pixel grid
 * (tools/overworld/dither_generated.py). It is a little wider than the
 * screen, so the map scrolls sideways. Positions and routes are traced
 * from it in overworldLayout.ts.
 *
 * Places can be locked behind a story flag (`requiresFlag`): a locked place
 * isn't on the map at all until the flag is set. Spawn Point is the only
 * place so far.
 */
import type { Stage } from "../Stage";
import type { ActionType } from "../CommandPanel";
import type { Position } from "../types";
import { DELIVERY_JOB_FLAG } from "../items/parcels.ts";
import {
  HAVEN_GATE,
  HAVEN_GATE_AREA,
  HAVEN_WALL,
  MAP_DOORS,
  MAP_H,
  MAP_OFFSET_Y,
  MAP_PIXEL,
  MAP_W,
  NOOB_TOWN_AREA,
  PLACE_SPOTS,
  ROUTES,
  SCRAPYARD_AREA,
  SCRAPYARD_SIEGE,
  SPAWN_POINT_AREA,
  SPAWN_POINT_SPOT,
} from "./overworldLayout.ts";
import { SIEGE_OVER_FLAG } from "./scrapyardLayout.ts";

export const OVERWORLD_STAGE_ID = "overworld";
/** Set by the story when the player may leave Spawn Point. */
export const TRAVEL_FLAG = "travel_unlocked";
/** The street's far end, where the road leads out (an existing object). */
export const ROAD_OUT_ID = "city-in-distance";
export const MAP_SPAWN_POINT_ID = "map-spawn-point";

/** The job's three drops, on the map once Jake has handed out the job. */
export const MAP_PLACES = {
  havenGate: "map-haven-gate",
  noobTown: "map-noob-town",
  scrapyard: "map-scrapyard",
} as const;

/**
 * The Haven, once the gate is open to him: clicking anywhere on it walks to
 * the gate, as there's no way inside yet. It lies over the plain Haven
 * (which only gets looked at) and under the gate itself. Remove it when
 * the inside of the Haven can be reached.
 */
export const MAP_HAVEN_TO_GATE_ID = "map-haven-to-gate";

/** What he says at the far end of the street before he has a reason to go. */
export const NOT_LEAVING_LINE =
  "I'm not wandering off into the Wilds without a reason. Or a map.";

/** He is drawn this big on the map (a sprite is 144 units tall): a few
 * dots, about 6 art pixels tall. */
export const MAP_SCALE = 24 / 144;

/** Where he stands at Spawn Point on the map. */
export const MAP_SPAWN_SPOT: Position = SPAWN_POINT_SPOT;

/** Back on the street: at its far end, facing into the street. */
export const STREET_FAR_END = { x: 478, y: 618 };
/** Coming back from the map, he walks in from the far end to here. */
export const STREET_WALK_IN_TO = { x: 478, y: 664 };

/**
 * The floor: the whole picture except the Haven, behind its wall. He keeps
 * to the routes on it; this decides which clicks are walks at all.
 */
export function mapWalkableArea(): Position[] {
  return [
    { x: 0, y: MAP_OFFSET_Y },
    ...HAVEN_WALL,
    { x: MAP_W, y: MAP_OFFSET_Y + MAP_H },
    { x: 0, y: MAP_OFFSET_Y + MAP_H },
  ];
}

type Area = { x0: number; y0: number; x1: number; y1: number };
const placeAt = (a: Area) => ({
  position: { x: a.x0, y: a.y0 },
  width: a.x1 - a.x0,
  height: a.y1 - a.y0,
});

export function createOverworldStage(): Stage {
  const a = SPAWN_POINT_AREA;
  return {
    id: OVERWORLD_STAGE_ID,
    name: "The Wilds",
    backgroundAssetKey: "overworld",
    backgroundWidth: MAP_W,
    backgroundHeight: MAP_H,
    walkableArea: mapWalkableArea(),
    routes: ROUTES,
    mapAmbience: true,
    mapBattle: {
      layout: SCRAPYARD_SIEGE,
      pixel: MAP_PIXEL,
      goneWithFlag: SIEGE_OVER_FLAG,
    },
    mapWalkers: { doors: MAP_DOORS },
    placeNamesAtCursor: true,
    objects: [
      {
        id: MAP_SPAWN_POINT_ID,
        name: "Spawn Point",
        position: { x: a.x0, y: a.y0 },
        width: a.x1 - a.x0,
        height: a.y1 - a.y0,
        description: "Spawn Point: the bar, the shop, the street",
        defaultAction: "walk",
      },
      {
        id: "map-haven",
        name: "the Haven",
        position: HAVEN_WALL[0],
        width: MAP_W - HAVEN_WALL[0].x,
        height: HAVEN_WALL[HAVEN_WALL.length - 1].y - HAVEN_WALL[0].y,
        description: "The Haven, behind its wall",
        defaultAction: "look",
        polygon: [...HAVEN_WALL, { x: MAP_W, y: MAP_OFFSET_Y }],
      },
      {
        id: MAP_HAVEN_TO_GATE_ID,
        name: "the Haven",
        position: HAVEN_WALL[0],
        width: MAP_W - HAVEN_WALL[0].x,
        height: HAVEN_WALL[HAVEN_WALL.length - 1].y - HAVEN_WALL[0].y,
        description: "The Haven: the way in is the gate",
        defaultAction: "walk",
        polygon: [...HAVEN_WALL, { x: MAP_W, y: MAP_OFFSET_Y }],
        requiresFlag: DELIVERY_JOB_FLAG,
      },
      {
        id: MAP_PLACES.havenGate,
        name: "the Haven gate",
        ...placeAt(HAVEN_GATE_AREA),
        description: "The Haven gate, where the first parcel goes",
        defaultAction: "walk",
        requiresFlag: DELIVERY_JOB_FLAG,
      },
      {
        id: MAP_PLACES.noobTown,
        name: "the Noob town",
        ...placeAt(NOOB_TOWN_AREA),
        description: "A Noob starter town, out in the woods",
        defaultAction: "look",
        requiresFlag: DELIVERY_JOB_FLAG,
      },
      {
        id: MAP_PLACES.scrapyard,
        name: "the scrapyard",
        ...placeAt(SCRAPYARD_AREA),
        description: "The gang's scrapyard",
        defaultAction: "look",
        requiresFlag: DELIVERY_JOB_FLAG,
      },
    ],
    characterStartPosition: MAP_SPAWN_SPOT,
    interactionPoints: new Map([
      [MAP_SPAWN_POINT_ID, MAP_SPAWN_SPOT],
      ["map-haven", { x: HAVEN_GATE.x - 14, y: HAVEN_GATE.y + 10 }],
      [MAP_HAVEN_TO_GATE_ID, PLACE_SPOTS.havenGate],
      [MAP_PLACES.havenGate, PLACE_SPOTS.havenGate],
      [MAP_PLACES.noobTown, PLACE_SPOTS.noobTown],
      [MAP_PLACES.scrapyard, PLACE_SPOTS.scrapyard],
    ]),
    perspectiveScale: {
      minY: MAP_OFFSET_Y,
      maxY: MAP_OFFSET_Y + MAP_H,
      minScale: MAP_SCALE,
      maxScale: MAP_SCALE,
    },
    perspectiveMovement: { yMovementFactor: 1 },
    // The figure is tiny up here: a slower walk reads as covering ground.
    walkSpeed: 90,
  };
}

/** What the player says about things on the map. */
export const OVERWORLD_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  [MAP_SPAWN_POINT_ID]: {
    look: "Spawn Point. The brightest, grubbiest bit of the Wilds. Home, apparently.",
  },
  "map-haven": {
    look: "The Haven. A wall all the way round, and everything inside it lit like a hospital.",
    open: "There's a gate, but I don't think it opens for people like me. Or out.",
    use: "I'm not opting in. Probably.",
  },
  [MAP_HAVEN_TO_GATE_ID]: {
    look: "The Haven. A wall all the way round, and everything inside it lit like a hospital.",
    open: "There's a gate, but I don't think it opens for people like me. Or out.",
    use: "I'm not opting in. Probably.",
  },
  [MAP_PLACES.havenGate]: {
    look: "The Haven gate. One parcel goes in there, apparently. Parcels go in. People opt in.",
    open: "It opens for parcels. Let's see if it opens for couriers.",
  },
  [MAP_PLACES.noobTown]: {
    look: "A Noob starter town, out in the trees. Lamplight, woodsmoke, no wi-fi. One of the parcels is for them.",
  },
  [MAP_PLACES.scrapyard]: {
    look: "The scrapyard. A gang lives in the rust. They're getting the heavy parcel that clinks.",
  },
};
