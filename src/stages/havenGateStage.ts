/**
 * The Haven gate: an outdoor scene three screens wide that scrolls with
 * the player. Reached from the Haven gate on the map; the road off the
 * left edge leads back to it.
 *
 * Left, the official gate where everyone waits; then a long walk along
 * the Haven wall; then, at the far end, the shabby side gate where things
 * really get in and out.
 *
 * Click areas come from the shared layout, so they match the background
 * (public/assets/haven-gate.png, drawn by tools/havenGate/havenGateArt.ts).
 */
import type { Stage, StageTransition } from "../Stage";
import type { InteractiveObjectData } from "../InteractiveObject";
import type { ActionType } from "../CommandPanel";
import { artRectPolygon, artRowBottom, type ArtRect } from "./barLayout.ts";
import {
  HAVEN_FLOOR_Y,
  HAVEN_H,
  HAVEN_LAYOUT,
  HAVEN_PIXEL,
  HAVEN_W,
} from "./havenGateLayout.ts";
import { PLACE_SPOTS } from "./overworldLayout.ts";
import { MAP_PLACES, OVERWORLD_STAGE_ID } from "./overworldStage.ts";

export const HAVEN_GATE_STAGE_ID = "haven-gate";

/** The road back to the map, off the left edge. */
export const HAVEN_ROAD_OUT_ID = "haven-road-out";

/** People stand on the ground in front of the wall's footing. */
export const HAVEN_FLOOR_TOP = artRowBottom(HAVEN_FLOOR_Y + 4);
export const HAVEN_FLOOR_BOTTOM = 792;

/** Where you arrive from the map: by the signpost, facing the gate. */
export const HAVEN_ARRIVAL = { x: 150, y: HAVEN_FLOOR_TOP + 40 };

const L = HAVEN_LAYOUT;

function artObject(
  id: string,
  name: string,
  rect: ArtRect,
  description: string,
  defaultAction: ActionType = "look",
): InteractiveObjectData {
  const polygon = artRectPolygon(rect);
  return {
    id,
    name,
    position: { x: polygon[0].x, y: polygon[0].y },
    width: polygon[1].x - polygon[0].x,
    height: polygon[2].y - polygon[0].y,
    description,
    defaultAction,
    polygon,
  };
}

/** The spot on the ground in front of an art rectangle. */
function infront(rect: ArtRect): { x: number; y: number } {
  return {
    x: Math.round(((rect.x0 + rect.x1 + 1) / 2) * HAVEN_PIXEL),
    y: HAVEN_FLOOR_TOP + 12,
  };
}

/** The things in the scene: id, name, layout rect, description. */
const THINGS: [string, string, ArtRect, string][] = [
  [
    "haven-truck",
    "armoured truck",
    L.truck,
    "A licensed supply truck, queuing",
  ],
  ["haven-sign", "sign", L.havenSign, "THE HAVEN. OPT IN. STAY SAFE."],
  [
    "haven-vehicle-gate",
    "vehicle gate",
    L.vehicleGate,
    "The Haven's vehicle gate",
  ],
  ["haven-turnstiles", "turnstiles", L.turnstiles, "Turnstiles in a cage"],
  ["haven-booth", "intake booth", L.booth, "The intake booth"],
  ["haven-towers", "towers", L.towers, "The Haven's towers"],
  ["haven-poster-left", "poster", L.posterLeft, "OPT IN. BE SAFE."],
  ["haven-searchlight", "searchlight", L.searchlight, "A searchlight"],
  ["haven-graffiti", "graffiti", L.graffiti, "OPT OUT, half scrubbed off"],
  ["haven-poster-right", "poster", L.posterRight, "WE CARE. OPT IN."],
  ["haven-puddle", "puddle", L.puddle, "A puddle"],
  ["haven-fire-drum", "fire drum", L.fireDrum, "A fire in an oil drum"],
  ["haven-tank-traps", "tank traps", L.tankTraps, "Rusty tank traps"],
  ["haven-side-door", "iron door", L.sideDoor, "A rusty door: POST 7"],
  ["haven-boom", "barrier", L.boom, "A red-and-white boom"],
  ["haven-hut", "sentry hut", L.hut, "A sentry hut with a lit window"],
  ["haven-floodlight", "floodlight", L.floodlight, "A sodium floodlight"],
];

export function createHavenGateStage(): Stage {
  const width = HAVEN_W * HAVEN_PIXEL; // 3072: three screens
  return {
    id: HAVEN_GATE_STAGE_ID,
    name: "The Haven Gate",
    backgroundAssetKey: "haven-gate",
    backgroundWidth: width,
    backgroundHeight: HAVEN_H * HAVEN_PIXEL,
    walkableArea: [
      { x: 16, y: HAVEN_FLOOR_TOP },
      { x: width - 16, y: HAVEN_FLOOR_TOP },
      { x: width - 16, y: HAVEN_FLOOR_BOTTOM },
      { x: 16, y: HAVEN_FLOOR_BOTTOM },
    ],
    objects: [
      artObject(
        HAVEN_ROAD_OUT_ID,
        "road to the Wilds",
        L.roadOut,
        "The road back out to the map",
        "walk",
      ),
      ...THINGS.map(([id, name, rect, description]) =>
        artObject(id, name, rect, description),
      ),
    ],
    characterStartPosition: HAVEN_ARRIVAL,
    interactionPoints: new Map([
      [HAVEN_ROAD_OUT_ID, { x: 40, y: HAVEN_ARRIVAL.y }],
      ...THINGS.map(
        ([id, , rect]) =>
          [id, infront(rect)] as [string, { x: number; y: number }],
      ),
      // The puddle is on the ground: stand just above it.
      ["haven-puddle", { x: 476 * HAVEN_PIXEL, y: HAVEN_FLOOR_TOP + 4 }],
    ]),
    perspectiveScale: {
      // Side-on, like the bar: a little smaller at the back.
      minY: HAVEN_FLOOR_TOP,
      maxY: HAVEN_FLOOR_BOTTOM,
      minScale: 232 / 144,
      maxScale: 262 / 144,
    },
    perspectiveMovement: { yMovementFactor: 0.6 },
  };
}

/** Walking to the gate on the map comes here; the road out goes back. */
export const HAVEN_GATE_TRANSITIONS: StageTransition[] = [
  {
    fromStageId: OVERWORLD_STAGE_ID,
    toStageId: HAVEN_GATE_STAGE_ID,
    triggerObjectId: MAP_PLACES.havenGate,
    targetPosition: HAVEN_ARRIVAL,
    targetFacing: "right", // towards the gate
  },
  {
    fromStageId: HAVEN_GATE_STAGE_ID,
    toStageId: OVERWORLD_STAGE_ID,
    triggerObjectId: HAVEN_ROAD_OUT_ID,
    targetPosition: PLACE_SPOTS.havenGate,
    targetFacing: "down",
  },
];

/** What the player says about the Haven gate's things, per action. */
export const HAVEN_GATE_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  [HAVEN_ROAD_OUT_ID]: {
    look: "The road back out to the Wilds. The sign points away from the Haven, which feels about right.",
  },
  "haven-truck": {
    look: "An armoured supply truck, LICENSED in big letters. It's been queuing longer than me, and it has a permit.",
    open: "Armoured, locked and licensed. Three good reasons to leave it alone.",
  },
  "haven-sign": {
    look: "THE HAVEN. OPT IN. STAY SAFE. Lit up so bright you can read it from the Wilds. I think that's the point.",
  },
  "haven-vehicle-gate": {
    look: "A gate big enough to swallow a building. Red light. Nothing's moving, and from the look of things, nothing has for a while.",
    open: "It's three storeys of steel. I'm going to need a bigger hand.",
  },
  "haven-turnstiles": {
    look: "Turnstiles in a cage. One green light out of three, and nobody's going through that one either.",
    use: "It won't budge. Apparently you have to be somebody first.",
  },
  "haven-booth": {
    look: "INTAKE. As in people, going in. The window's so bright it hurts.",
    open: "There's a slot under the window for papers. I don't have papers. I have a parcel.",
  },
  "haven-towers": {
    look: "The Haven's towers. Every window lit, all night. Does anyone in there ever just turn the light off?",
  },
  "haven-poster-left": {
    look: "OPT IN. BE SAFE. A sunrise over a wall. They've drawn the gate open, which is optimistic.",
    get: "It's glued on with something industrial. They really want it to stay up.",
  },
  "haven-searchlight": {
    look: "A searchlight, sweeping the sky. For what? Nothing out here flies, unless you count the litter.",
  },
  "haven-graffiti": {
    look: "OPT OUT, sprayed in red and half scrubbed off. Somebody out here has opinions. Somebody in there has a scrubbing brush.",
  },
  "haven-poster-right": {
    look: "WE CARE. OPT IN. The smiley face has been watching me since I got here.",
    get: "I'm not peeling it. It might report me.",
  },
  "haven-puddle": {
    look: "The Haven, reflected in a puddle. Closest most people out here will ever get.",
  },
  "haven-fire-drum": {
    look: "A fire in an oil drum. Somebody's been keeping warm down this end for a long time.",
    use: "I'm warm enough, thanks. I'd like to keep my eyebrows.",
  },
  "haven-tank-traps": {
    look: "Steel hedgehogs, rusted solid. Built to stop tanks. These days they mostly stop litter.",
  },
  "haven-side-door": {
    look: "A rusty iron door with a hatch at eye level, open a crack. POST 7. No queue here at all, which is suspicious in a good way.",
    open: "Locked from the inside. The hatch is open a crack, though.",
  },
  "haven-boom": {
    look: "A red-and-white boom with a cardboard STOP sign. It's bent, like something drove through it. More than once.",
    open: "It's down, and it looks like it likes it that way.",
  },
  "haven-hut": {
    look: "A sentry hut made of corrugated sheet. There's a samovar in the window, and a glass of tea going cold.",
    open: "It's somebody's hut. I should at least knock first.",
  },
  "haven-floodlight": {
    look: "A sodium floodlight, the colour of weak tea. It hums.",
  },
};
