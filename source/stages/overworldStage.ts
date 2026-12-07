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
import {
  HAVEN_GATE,
  HAVEN_WALL,
  MAP_H,
  MAP_W,
  ROUTES,
  SPAWN_POINT_AREA,
  SPAWN_POINT_SPOT,
} from "./overworldLayout.ts";

export const OVERWORLD_STAGE_ID = "overworld";
/** Set by the story when the player may leave Spawn Point. */
export const TRAVEL_FLAG = "travel_unlocked";
/** The street's far end, where the road leads out (an existing object). */
export const ROAD_OUT_ID = "city-in-distance";
export const MAP_SPAWN_POINT_ID = "map-spawn-point";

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

/**
 * The floor: the whole picture except the Haven, behind its wall. He keeps
 * to the routes on it; this decides which clicks are walks at all.
 */
export function mapWalkableArea(): Position[] {
  return [
    { x: 0, y: 0 },
    ...HAVEN_WALL,
    { x: MAP_W, y: MAP_H },
    { x: 0, y: MAP_H },
  ];
}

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
        position: { x: HAVEN_WALL[0].x, y: 0 },
        width: MAP_W - HAVEN_WALL[0].x,
        height: HAVEN_WALL[HAVEN_WALL.length - 1].y,
        description: "The Haven, behind its wall",
        defaultAction: "look",
        polygon: [...HAVEN_WALL, { x: MAP_W, y: 0 }],
      },
    ],
    characterStartPosition: MAP_SPAWN_SPOT,
    interactionPoints: new Map([
      [MAP_SPAWN_POINT_ID, MAP_SPAWN_SPOT],
      ["map-haven", { x: HAVEN_GATE.x - 14, y: HAVEN_GATE.y + 10 }],
    ]),
    perspectiveScale: {
      minY: 0,
      maxY: MAP_H,
      minScale: MAP_SCALE,
      maxScale: MAP_SCALE,
    },
    perspectiveMovement: { yMovementFactor: 1 },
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
};
